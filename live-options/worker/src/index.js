import { DurableObject } from "cloudflare:workers";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
    },
  });
}

export class QuoteRelayDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.snapshot = null;
    this.pushedAt = 0;
    this.lastPersistAt = 0;
    this.pendingCmd = null;

    ctx.blockConcurrencyWhile(async () => {
      try {
        this.ctx.storage.sql.exec(`
          CREATE TABLE IF NOT EXISTS kv_state (
            k TEXT PRIMARY KEY,
            v TEXT NOT NULL,
            ts INTEGER NOT NULL
          )
        `);
        const rows = this.ctx.storage.sql
          .exec("SELECT v, ts FROM kv_state WHERE k = 'latest_quote'")
          .toArray();
        if (rows.length > 0) {
          this.snapshot = JSON.parse(rows[0].v);
          this.pushedAt = Number(rows[0].ts) || 0;
          this.lastPersistAt = this.pushedAt;
        }
      } catch (_) {}
    });
  }

  async pushQuote(payload) {
    const now = Date.now();
    this.snapshot = payload;
    this.pushedAt = now;
    // Only persist to SQLite at most once every 60s (cuts DO SQLite writes by 60x, stays <2% of free tier)
    if (now - this.lastPersistAt >= 60000) {
      this.lastPersistAt = now;
      try {
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO kv_state (k, v, ts) VALUES ('latest_quote', ?, ?)",
          JSON.stringify(payload),
          now
        );
      } catch (_) {}
    }
    const cmd = this.pendingCmd;
    this.pendingCmd = null;
    return { ok: true, pushed_at: now, cmd };
  }

  async getQuote() {
    const now = Date.now();
    const ageSec = this.pushedAt > 0 ? Math.max(0, Math.round((now - this.pushedAt) / 1000)) : null;
    return {
      ok: true,
      has_data: this.snapshot !== null,
      pushed_at: this.pushedAt,
      age_sec: ageSec,
      is_live: ageSec !== null && ageSec <= 20,
      data: this.snapshot,
    };
  }

  async queueCommand(cmdObj) {
    this.pendingCmd = { ...cmdObj, ts: Date.now() };
    return { ok: true, queued: this.pendingCmd };
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const stub = env.QUOTE_RELAY.getByName("txo-main");

    if (request.method === "GET" && (url.pathname === "/api/quote" || url.pathname === "/")) {
      const result = await stub.getQuote();
      return jsonResp(result, 200);
    }

    const auth = request.headers.get("Authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
    const expected = (env.RELAY_TOKEN || "").trim();

    if (request.method === "POST" && url.pathname === "/api/push") {
      if (!expected || token !== expected) {
        return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      }
      let payload;
      try {
        payload = await request.json();
      } catch (_) {
        return jsonResp({ ok: false, error: "Invalid JSON" }, 400);
      }
      const res = await stub.pushQuote(payload);
      return jsonResp(res, 200);
    }

    if (request.method === "POST" && url.pathname === "/api/cmd") {
      if (!expected || token !== expected) {
        return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      }
      let cmdObj;
      try {
        cmdObj = await request.json();
      } catch (_) {
        return jsonResp({ ok: false, error: "Invalid JSON" }, 400);
      }
      const res = await stub.queueCommand(cmdObj);
      return jsonResp(res, 200);
    }

    return jsonResp({ ok: false, error: "Not found" }, 404);
  },
};
