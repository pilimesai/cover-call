import { DurableObject } from "cloudflare:workers";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const INTRADAY_CACHE_MS = 4_000;
const INTRADAY_SWR_MS = 25_000;
const FIN_CACHE_TTL_MS = 3 * 24 * 3600_000;
const NEWS_CACHE_TTL_MS = 30 * 60_000;
const ROSTER_PERSIST_MS = 6 * 3600_000;
const GH_META_URL = "https://pilimesai.github.io/cover-call/industry/data/meta_companies.json";
const GH_AUTO_THEMES_URL = "https://pilimesai.github.io/cover-call/industry/data/auto_themes.json";

function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function toNum(raw) {
  if (raw === null || raw === undefined) return 0;
  const s = String(raw).replace(/,/g, "").trim();
  if (!s || s === "-" || s === "--") return 0;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function taipeiNow() {
  const d = new Date(Date.now() + 8 * 3600_000);
  const pad = (n) => String(n).padStart(2, "0");
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
    hm: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    weekday: d.getUTCDay(),
  };
}

function intradayMarketState(tradeDate) {
  const now = taipeiNow();
  const isWeekday = now.weekday >= 1 && now.weekday <= 5;
  if (tradeDate && tradeDate === now.date) {
    if (now.time < "09:00:00") return { state: "盤前", isLive: false };
    if (now.time <= "13:35:00") return { state: "盤中即時", isLive: true };
    return { state: "已收盤", isLive: false };
  }
  if (isWeekday && now.time < "09:00:00") return { state: "盤前", isLive: false };
  return { state: "非交易時段", isLive: false };
}

function sanitizeSpace(raw) {
  const s = String(raw || "main").trim();
  return /^[a-zA-Z0-9_-]{1,32}$/.test(s) ? s : "main";
}

function sanitizeCode(raw) {
  const s = String(raw || "").trim();
  return /^[0-9A-Za-z]{4,6}$/.test(s) ? s : "";
}

function emptyUserState() {
  return {
    starredIndustries: [],
    starredCompanies: [],
    starredThemes: [],
    industryNotes: {},
    themeNotes: {},
    companyNotes: {},
    customThemes: [],
    themeOverrides: {},
    deletedThemes: [],
    removedThemeMembers: {},
    updatedAt: "",
    rev: 0,
  };
}

async function fetchMisChunk(chunk) {
  const exCh = chunk
    .map(([code, mkt]) => `${mkt === "O" ? "otc" : "tse"}_${code}.tw`)
    .join("|");
  const url = `https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${encodeURIComponent(exCh)}&json=1&delay=0`;
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": BROWSER_UA, Referer: "https://mis.twse.com.tw/stock/fibest.jsp" },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`MIS HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.rtcode === "0000" && Array.isArray(data.msgArray)) {
        return data.msgArray;
      }
      throw new Error("MIS invalid payload");
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastErr || new Error("MIS fetch failed");
}

function aggregateIntradayCodes(codes, quoteByCode, marketAmount, nameByCode, maxMembers = 8) {
  let amount = 0;
  let weighted = 0;
  let eqSum = 0;
  let eqCnt = 0;
  let up = 0;
  let down = 0;
  let flat = 0;
  const members = [];
  for (const code of codes) {
    const q = quoteByCode.get(code);
    if (!q) continue;
    amount += q.amount;
    let chgPct = 0;
    if (q.price > 0 && q.prevClose > 0) {
      chgPct = ((q.price - q.prevClose) / q.prevClose) * 100;
      weighted += q.amount * chgPct;
      eqSum += chgPct;
      eqCnt += 1;
      if (q.price > q.prevClose) up += 1;
      else if (q.price < q.prevClose) down += 1;
      else flat += 1;
    }
    if (q.amount > 0) {
      members.push({
        code,
        name: nameByCode.get(code) || code,
        amount: q.amount,
        price: q.price,
        changePct: Math.round(chgPct * 100) / 100,
      });
    }
  }
  members.sort((a, b) => b.amount - a.amount);
  const out = {
    amount,
    share: marketAmount > 0 ? Math.round((amount / marketAmount) * 10000) / 100 : 0,
    wtdChange: amount > 0 ? Math.round((weighted / amount) * 100) / 100 : 0,
    eqChange: eqCnt > 0 ? Math.round((eqSum / eqCnt) * 100) / 100 : 0,
    up,
    down,
    flat,
    topMembers: members.slice(0, 8),
  };
  if (maxMembers > 8) {
    out.members = members.slice(0, maxMembers);
  }
  return out;
}

async function fetchFinMindCompany(code) {
  const now = new Date();
  const revStart = `${now.getUTCFullYear() - 3}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-01`;
  const isStart = `${now.getUTCFullYear() - 3}-01-01`;
  const divStart = `${now.getUTCFullYear() - 6}-01-01`;

  const getDs = async (dataset, startDate) => {
    const url = `https://api.finmindtrade.com/api/v4/data?dataset=${dataset}&data_id=${encodeURIComponent(code)}&start_date=${startDate}`;
    const res = await fetch(url, {
      headers: { "User-Agent": BROWSER_UA },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`FinMind ${dataset} HTTP ${res.status}`);
    const obj = await res.json();
    if (obj.status !== 200 || !Array.isArray(obj.data)) {
      throw new Error(`FinMind ${dataset} status ${obj.status}`);
    }
    return obj.data;
  };

  const [revRows, isRows, divRows] = await Promise.all([
    getDs("TaiwanStockMonthRevenue", revStart),
    getDs("TaiwanStockFinancialStatements", isStart),
    getDs("TaiwanStockDividend", divStart),
  ]);

  // 1) Monthly revenue (compute exact YoY across 24 latest months)
  const revByYm = new Map();
  for (const r of revRows) {
    const y = Number(r.revenue_year);
    const m = Number(r.revenue_month);
    const v = Number(r.revenue);
    if (!y || !m || !Number.isFinite(v)) continue;
    const ym = `${y}-${String(m).padStart(2, "0")}`;
    revByYm.set(ym, Math.round(v / 1000)); // NT$ thousands
  }
  const allYms = [...revByYm.keys()].sort();
  const monthlyRev = allYms.slice(-24).map((ym) => {
    const [ys, ms] = ym.split("-");
    const prevYm = `${Number(ys) - 1}-${ms}`;
    const cur = revByYm.get(ym);
    const prev = revByYm.get(prevYm);
    const yoy = prev && prev > 0 ? Math.round(((cur - prev) / prev) * 10000) / 100 : null;
    return { ym, revK: cur, yoy };
  });

  // 2) Quarterly Income Statement (single-quarter Revenue, Gross, Op, Net, EPS + 3 margins)
  const qMap = new Map();
  for (const r of isRows) {
    const dt = String(r.date || "");
    if (dt.length < 7) continue;
    const y = Number(dt.slice(0, 4));
    const m = Number(dt.slice(5, 7));
    const q = m <= 3 ? 1 : m <= 6 ? 2 : m <= 9 ? 3 : 4;
    const period = `${y}Q${q}`;
    let rec = qMap.get(period);
    if (!rec) {
      rec = { period, revK: null, grossK: null, opK: null, netK: null, eps: null };
      qMap.set(period, rec);
    }
    const tp = r.type;
    const val = Number(r.value);
    if (!Number.isFinite(val)) continue;
    if (tp === "Revenue") rec.revK = Math.round(val / 1000);
    else if (tp === "GrossProfit") rec.grossK = Math.round(val / 1000);
    else if (tp === "OperatingIncome") rec.opK = Math.round(val / 1000);
    else if (tp === "IncomeAfterTaxes" || tp === "TotalConsolidatedProfitForThePeriod") {
      if (rec.netK === null || tp === "IncomeAfterTaxes") rec.netK = Math.round(val / 1000);
    } else if (tp === "EPS") rec.eps = Math.round(val * 100) / 100;
  }
  const quarters = [...qMap.values()]
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-10)
    .map((q) => {
      const gm = q.revK && q.revK > 0 && q.grossK !== null ? Math.round((q.grossK / q.revK) * 10000) / 100 : null;
      const om = q.revK && q.revK > 0 && q.opK !== null ? Math.round((q.opK / q.revK) * 10000) / 100 : null;
      const nm = q.revK && q.revK > 0 && q.netK !== null ? Math.round((q.netK / q.revK) * 10000) / 100 : null;
      return { ...q, gm, om, nm };
    });

  // 3) Annual aggregated Dividends (handle quarterly dividend payers like 2330 cleanly!)
  const divByYear = new Map();
  for (const r of divRows) {
    const dt = String(r.CashExDividendTradingDate || r.StockExDividendTradingDate || r.date || "");
    const yr = dt.slice(0, 4);
    if (!/^\d{4}$/.test(yr)) continue;
    const cash =
      (Number(r.CashEarningsDistribution) || 0) + (Number(r.CashStatutorySurplus) || 0);
    const stock =
      (Number(r.StockEarningsDistribution) || 0) + (Number(r.StockStatutorySurplus) || 0);
    const cur = divByYear.get(yr) || { year: yr, cash: 0, stock: 0, count: 0 };
    cur.cash = Math.round((cur.cash + cash) * 1000) / 1000;
    cur.stock = Math.round((cur.stock + stock) * 1000) / 1000;
    cur.count += 1;
    divByYear.set(yr, cur);
  }
  const dividends = [...divByYear.values()]
    .sort((a, b) => b.year.localeCompare(a.year))
    .slice(0, 6);

  return {
    code,
    source: "FinMind/MOPS",
    fetchedAt: new Date().toISOString(),
    monthlyRev,
    quarters,
    dividends,
  };
}

function parseRssItems(xml, defaultSource) {
  const out = [];
  const matches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const m of matches) {
    const block = m[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1] || "";
    const link = (block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/) || [])[1] || "";
    const pub = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || "";
    const src = (block.match(/<source[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/source>/) || [])[1] || defaultSource;
    const cleanTitle = title
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .trim();
    const cleanLink = link.trim();
    if (!cleanTitle || !cleanLink) continue;
    let dateStr = "";
    try {
      const d = new Date(pub);
      if (!Number.isNaN(d.getTime())) dateStr = new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 10);
    } catch (_) {}
    out.push({ title: cleanTitle, url: cleanLink, sourceName: src.trim() || defaultSource, publishedAt: dateStr, codes: [] });
  }
  return out;
}

async function fetchFinanceThemeNews() {
  const items = [];
  const seen = new Set();
  const pushItem = (it) => {
    if (!it || !it.title || !it.url || seen.has(it.title)) return;
    seen.add(it.title);
    items.push(it);
  };

  // 1) 鉅亨網 cnyes 台股新聞 JSON API (fast, structured, includes tagged stock codes)
  try {
    const res = await fetch("https://api.cnyes.com/media/api/v1/newslist/category/tw_stock?limit=25", {
      headers: { "User-Agent": BROWSER_UA, Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (res.ok) {
      const data = await res.json();
      const rows = data?.items?.data || [];
      for (const r of rows) {
        const nid = r.newsId;
        const title = String(r.title || "").trim();
        if (!nid || !title) continue;
        const ts = Number(r.publishAt) || 0;
        const dateStr = ts > 0 ? new Date(ts * 1000 + 8 * 3600_000).toISOString().slice(0, 10) : "";
        const codes = Array.isArray(r.market)
          ? r.market
              .map((m) => String(m?.code || "").replace(/^TWS:/, "").replace(/:STOCK$/, ""))
              .filter((c) => /^\d{4}$/.test(c))
              .slice(0, 6)
          : [];
        pushItem({
          title,
          url: `https://news.cnyes.com/news/id/${nid}`,
          sourceName: "鉅亨網",
          publishedAt: dateStr,
          codes,
        });
      }
    }
  } catch (_) {}

  // 2) Yahoo 奇摩股市 & 經濟日報 RSS supplement
  const rssSources = [
    ["https://tw.stock.yahoo.com/rss?category=tw-market", "Yahoo奇摩股市"],
    ["https://money.udn.com/rssfeed/news/1001/5590/5607?ch=money", "經濟日報"],
  ];
  await Promise.all(
    rssSources.map(async ([url, label]) => {
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": BROWSER_UA },
          signal: AbortSignal.timeout(8_000),
        });
        if (!res.ok) return;
        const xml = await res.text();
        for (const it of parseRssItems(xml, label).slice(0, 12)) {
          pushItem(it);
        }
      } catch (_) {}
    })
  );

  return items.slice(0, 36);
}

function firstBookPrice(raw) {
  if (!raw) return 0;
  const parts = String(raw).split("_");
  for (const p of parts) {
    const v = toNum(p);
    if (v > 0) return v;
  }
  return 0;
}

async function fetchFallbackRosterFromPages() {
  const [mRes, aRes] = await Promise.all([
    fetch(GH_META_URL, { headers: { "User-Agent": BROWSER_UA }, signal: AbortSignal.timeout(12_000) }),
    fetch(GH_AUTO_THEMES_URL, { headers: { "User-Agent": BROWSER_UA }, signal: AbortSignal.timeout(12_000) }).catch(() => null),
  ]);
  if (!mRes.ok) throw new Error(`GH meta HTTP ${mRes.status}`);
  const meta = await mRes.json();
  const auto = aRes && aRes.ok ? await aRes.json().catch(() => null) : null;
  const companies = (meta.companies || []).map((c) => [c.c, c.m, c.ic, c.n]);
  const builtinAdds = auto?.builtin_additions || {};
  const themes = [];
  for (const bt of meta.builtin_themes || []) {
    const codes = new Set((bt.members || []).map((m) => m.code));
    for (const am of builtinAdds[bt.id] || []) {
      if (am?.code) codes.add(am.code);
    }
    themes.push({ id: bt.id, codes: [...codes] });
  }
  for (const at of auto?.themes || []) {
    if (at?.id) themes.push({ id: at.id, codes: (at.members || []).map((m) => m.code) });
  }
  return { companies, themes };
}

export class IndustrySpaceDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.intradayCache = null;
    this.intradayFetchedAt = 0;
    this.intradayInFlight = null;
    this.intradaySnaps = {}; // date -> [{time, ind:{code:[amt,share,wtd]}, thm:{id:[amt,share,wtd]}}]
    this.lastSnapPersistAt = 0;
    this.rosterCache = null;
    this.lastRosterPersistAt = 0;
    this.newsCache = null;
    this.newsFetchedAt = 0;

    ctx.blockConcurrencyWhile(async () => {
      try {
        this.ctx.storage.sql.exec(`
          CREATE TABLE IF NOT EXISTS user_state (
            space TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            rev INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS fin_cache (
            code TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            fetched_ts INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS kv_blob (
            k TEXT PRIMARY KEY,
            v TEXT NOT NULL,
            ts INTEGER NOT NULL
          );
        `);
        const kvRows = this.ctx.storage.sql
          .exec("SELECT k, v, ts FROM kv_blob WHERE k IN ('intraday_snaps', 'intraday_roster', 'intraday_latest')")
          .toArray();
        for (const r of kvRows) {
          try {
            if (r.k === "intraday_snaps") this.intradaySnaps = JSON.parse(r.v) || {};
            else if (r.k === "intraday_roster") {
              this.rosterCache = JSON.parse(r.v) || null;
              this.lastRosterPersistAt = Number(r.ts) || 0;
            } else if (r.k === "intraday_latest") {
              this.intradayCache = JSON.parse(r.v) || null;
              this.intradayFetchedAt = Number(r.ts) || 0;
            }
          } catch (_) {}
        }
      } catch (err) {
        console.log(JSON.stringify({ level: "error", op: "do_init", msg: String(err) }));
      }
    });
  }

  async getState(space) {
    const rows = this.ctx.storage.sql
      .exec("SELECT payload, rev, updated_at FROM user_state WHERE space = ?", space)
      .toArray();
    if (rows.length === 0) {
      return { ok: true, space, state: emptyUserState() };
    }
    const parsed = JSON.parse(rows[0].payload);
    return {
      ok: true,
      space,
      state: { ...emptyUserState(), ...parsed, rev: Number(rows[0].rev) || 1, updatedAt: rows[0].updated_at },
    };
  }

  async putState(space, body) {
    const curRows = this.ctx.storage.sql
      .exec("SELECT rev FROM user_state WHERE space = ?", space)
      .toArray();
    const nextRev = (curRows.length > 0 ? Number(curRows[0].rev) || 0 : 0) + 1;
    const nowIso = new Date().toISOString();
    const clean = {
      starredIndustries: Array.isArray(body.starredIndustries) ? body.starredIndustries.slice(0, 100) : [],
      starredCompanies: Array.isArray(body.starredCompanies) ? body.starredCompanies.slice(0, 500) : [],
      starredThemes: Array.isArray(body.starredThemes) ? body.starredThemes.slice(0, 200) : [],
      industryNotes: body.industryNotes && typeof body.industryNotes === "object" ? body.industryNotes : {},
      themeNotes: body.themeNotes && typeof body.themeNotes === "object" ? body.themeNotes : {},
      companyNotes: body.companyNotes && typeof body.companyNotes === "object" ? body.companyNotes : {},
      customThemes: Array.isArray(body.customThemes) ? body.customThemes.slice(0, 80) : [],
      themeOverrides: body.themeOverrides && typeof body.themeOverrides === "object" ? body.themeOverrides : {},
      deletedThemes: Array.isArray(body.deletedThemes) ? body.deletedThemes.slice(0, 80) : [],
      removedThemeMembers: body.removedThemeMembers && typeof body.removedThemeMembers === "object" ? body.removedThemeMembers : {},
      updatedAt: nowIso,
      rev: nextRev,
    };
    const serialized = JSON.stringify(clean);
    if (serialized.length > 260_000) {
      return { ok: false, error: "State payload exceeds 256KB limit" };
    }
    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO user_state (space, payload, rev, updated_at) VALUES (?, ?, ?, ?)",
      space,
      serialized,
      nextRev,
      nowIso
    );
    return { ok: true, space, rev: nextRev, updatedAt: nowIso, state: clean };
  }

  async getIntraday(body, force = false) {
    const now = Date.now();
    // Accept roster update from POST and cache it for zero-body GET polls + background Cron!
    if (Array.isArray(body?.companies) && body.companies.length >= 100) {
      this.rosterCache = {
        companies: body.companies,
        themes: Array.isArray(body.themes) ? body.themes : [],
      };
      if (now - this.lastRosterPersistAt >= ROSTER_PERSIST_MS) {
        this.lastRosterPersistAt = now;
        try {
          this.ctx.storage.sql.exec(
            "INSERT OR REPLACE INTO kv_blob (k, v, ts) VALUES ('intraday_roster', ?, ?)",
            JSON.stringify(this.rosterCache),
            now
          );
        } catch (_) {}
      }
    }

    const cacheAge = this.intradayCache ? now - this.intradayFetchedAt : Infinity;
    if (!force && this.intradayCache && cacheAge < INTRADAY_CACHE_MS) {
      return {
        ...this.intradayCache,
        cached: true,
        cachedAgeSec: Math.round(cacheAge / 1000),
      };
    }

    let companies = Array.isArray(body?.companies) && body.companies.length >= 100
      ? body.companies
      : this.rosterCache?.companies || [];
    let themes = Array.isArray(body?.themes) && body.themes.length > 0
      ? body.themes
      : this.rosterCache?.themes || [];

    if (companies.length < 100) {
      try {
        const fb = await fetchFallbackRosterFromPages();
        if (fb.companies.length >= 100) {
          this.rosterCache = fb;
          companies = fb.companies;
          themes = fb.themes;
          this.lastRosterPersistAt = now;
          try {
            this.ctx.storage.sql.exec(
              "INSERT OR REPLACE INTO kv_blob (k, v, ts) VALUES ('intraday_roster', ?, ?)",
              JSON.stringify(this.rosterCache),
              now
            );
          } catch (_) {}
        }
      } catch (err) {
        console.log(JSON.stringify({ level: "warn", op: "roster_fallback", msg: String(err) }));
      }
    }

    if (companies.length < 100) {
      if (this.intradayCache) {
        return {
          ...this.intradayCache,
          cached: true,
          cachedAgeSec: Math.round(cacheAge / 1000),
        };
      }
      return { ok: false, needRoster: true, error: "No company roster provided for intraday scan" };
    }

    // Stale-While-Revalidate (4s~25s): return instantly (<150ms) and refresh TWSE MIS in background via waitUntil
    if (!force && this.intradayCache && cacheAge < INTRADAY_SWR_MS) {
      if (!this.intradayInFlight) {
        const bg = this._scanMisIntraday(companies, themes).finally(() => {
          this.intradayInFlight = null;
        });
        this.intradayInFlight = bg;
        this.ctx.waitUntil(bg.catch(() => {}));
      }
      return {
        ...this.intradayCache,
        cached: true,
        refreshing: true,
        cachedAgeSec: Math.round(cacheAge / 1000),
      };
    }

    // Deduplicate concurrent scans so multiple open tabs share one in-flight MIS scan
    if (this.intradayInFlight) {
      return this.intradayInFlight;
    }

    this.intradayInFlight = this._scanMisIntraday(companies, themes).finally(() => {
      this.intradayInFlight = null;
    });
    return this.intradayInFlight;
  }

  async runScheduledIntraday() {
    const tNow = taipeiNow();
    const isWeekday = tNow.weekday >= 1 && tNow.weekday <= 5;
    if (!isWeekday || tNow.time < "09:00:00" || tNow.time > "13:36:00") {
      return { ok: true, skipped: true, reason: "outside_twse_hours", now: tNow };
    }
    const res = await this.getIntraday({}, true);
    console.log(
      JSON.stringify({
        level: "info",
        op: "cron_intraday",
        ok: Boolean(res?.ok),
        tradeDate: res?.tradeDate || "",
        quoteTime: res?.quoteTime || "",
        quoteCount: res?.quoteCount || 0,
        snaps: (res?.snapshots || []).length,
      })
    );
    return res;
  }

  async _scanMisIntraday(companies, themes) {
    const now = Date.now();
    // Batch into 150-code chunks (14 subrequests for 2,005 stocks) with 6 concurrent workers (~1.5-2s total!)
    const chunks = [];
    for (let i = 0; i < companies.length; i += 150) {
      chunks.push(companies.slice(i, i + 150));
    }

    const results = new Array(chunks.length);
    let nextIdx = 0;
    const workers = Array.from({ length: Math.min(6, chunks.length) }, async () => {
      while (nextIdx < chunks.length) {
        const idx = nextIdx++;
        try {
          results[idx] = await fetchMisChunk(chunks[idx]);
        } catch (err) {
          console.log(JSON.stringify({ level: "warn", op: "mis_chunk", idx, msg: String(err) }));
          results[idx] = [];
        }
      }
    });
    await Promise.all(workers);

    const rosterSet = new Set();
    const nameByCode = new Map();
    const byIndustry = new Map();
    for (const row of companies) {
      const [code, mkt, ic, name] = row;
      rosterSet.add(code);
      if (name) nameByCode.set(code, name);
      let s = byIndustry.get(ic);
      if (!s) {
        s = [];
        byIndustry.set(ic, s);
      }
      s.push(code);
    }

    const quoteByCode = new Map();
    const dateCounts = new Map();
    let quoteTime = "";
    let marketAmount = 0;
    let mUp = 0;
    let mDown = 0;
    let mFlat = 0;

    for (const arr of results) {
      for (const m of arr || []) {
        const code = String(m.c || "").trim();
        if (!code || !rosterSet.has(code)) continue;
        const prevClose = toNum(m.y);
        const volumeLots = Math.round(toNum(m.v));
        let price = [m.z, m.oz, m.pz].map(toNum).find((v) => v > 0) || 0;
        if (price <= 0 && volumeLots > 0) {
          const b1 = firstBookPrice(m.b);
          const a1 = firstBookPrice(m.a);
          if (b1 > 0 && a1 > 0) price = (b1 + a1) / 2;
          else price = b1 || a1 || prevClose;
        }
        const amount = Math.round(price * volumeLots * 1000);
        const rawDate = String(m.d || "").trim();
        const date = /^\d{8}$/.test(rawDate)
          ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`
          : "";
        const time = String(m.t || "").trim();
        quoteByCode.set(code, { code, date, time, price, prevClose, volumeLots, amount });
        marketAmount += amount;
        if (price > 0 && prevClose > 0) {
          if (price > prevClose) mUp += 1;
          else if (price < prevClose) mDown += 1;
          else mFlat += 1;
        }
        if (date) dateCounts.set(date, (dateCounts.get(date) || 0) + 1);
        if (volumeLots > 0 && time > quoteTime) quoteTime = time;
      }
    }

    if (quoteByCode.size < 800) {
      if (this.intradayCache) {
        return {
          ...this.intradayCache,
          cached: true,
          cachedAgeSec: Math.round((now - this.intradayFetchedAt) / 1000),
          staleWarn: `MIS 部分回應 (${quoteByCode.size} 筆)，先沿用快取`,
        };
      }
      return { ok: false, error: `MIS 回應筆數不足 (${quoteByCode.size})` };
    }

    const tradeDate = [...dateCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
    const mktState = intradayMarketState(tradeDate);

    const industries = {};
    for (const [ic, codes] of byIndustry.entries()) {
      industries[ic] = aggregateIntradayCodes(codes, quoteByCode, marketAmount, nameByCode, 16);
    }

    const themesOut = {};
    for (const th of themes) {
      if (!th || !th.id || !Array.isArray(th.codes)) continue;
      themesOut[th.id] = aggregateIntradayCodes(th.codes, quoteByCode, marketAmount, nameByCode, 40);
    }

    const shouldPersist = now - this.lastSnapPersistAt >= 120_000;
    // Record intraday timeline point (2-min buckets = up to 140 buckets covering entire 09:00-13:35 session)
    if (tradeDate && quoteTime) {
      const hmParts = quoteTime.split(":");
      const hh = Number(hmParts[0]) || 0;
      const mm = Number(hmParts[1]) || 0;
      const bucketMin = Math.floor(mm / 2) * 2;
      const bucketHm = `${String(hh).padStart(2, "0")}:${String(bucketMin).padStart(2, "0")}`;
      const list = this.intradaySnaps[tradeDate] || [];
      const indSnap = {};
      for (const [ic, v] of Object.entries(industries)) {
        indSnap[ic] = [Math.round(v.amount / 1e6), v.share, v.wtdChange]; // [百萬, 比重%, 加權漲跌%]
      }
      const thmSnap = {};
      for (const [tid, v] of Object.entries(themesOut)) {
        thmSnap[tid] = [Math.round(v.amount / 1e6), v.share, v.wtdChange];
      }
      const snapPoint = { time: bucketHm, exactTime: quoteTime.slice(0, 5), ind: indSnap, thm: thmSnap };
      const last = list[list.length - 1];
      if (!last || last.time !== bucketHm) {
        list.push(snapPoint);
        if (list.length > 140) list.splice(0, list.length - 140);
      } else {
        list[list.length - 1] = snapPoint;
      }
      this.intradaySnaps[tradeDate] = list;
      // Keep only latest 2 trade dates
      const allD = Object.keys(this.intradaySnaps).sort();
      while (allD.length > 2) {
        delete this.intradaySnaps[allD.shift()];
      }
    }

    const payload = {
      ok: true,
      tradeDate,
      quoteTime,
      marketState: mktState.state,
      isLive: mktState.isLive,
      marketAmount,
      marketBreadth: { up: mUp, down: mDown, flat: mFlat },
      quoteCount: quoteByCode.size,
      scanMs: Date.now() - now,
      fetchedAt: new Date(Date.now()).toISOString(),
      industries,
      themes: themesOut,
      snapshots: (this.intradaySnaps[tradeDate] || []).slice(-140),
    };
    this.intradayCache = payload;
    this.intradayFetchedAt = Date.now();

    if (shouldPersist) {
      this.lastSnapPersistAt = this.intradayFetchedAt;
      try {
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO kv_blob (k, v, ts) VALUES ('intraday_snaps', ?, ?)",
          JSON.stringify(this.intradaySnaps),
          this.intradayFetchedAt
        );
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO kv_blob (k, v, ts) VALUES ('intraday_latest', ?, ?)",
          JSON.stringify(payload),
          this.intradayFetchedAt
        );
      } catch (_) {}
    }

    return { ...payload, cached: false, cachedAgeSec: 0 };
  }

  async getCompanyFin(code, force = false) {
    const now = Date.now();
    if (!force) {
      const rows = this.ctx.storage.sql
        .exec("SELECT payload, fetched_ts FROM fin_cache WHERE code = ?", code)
        .toArray();
      if (rows.length > 0 && now - Number(rows[0].fetched_ts) < FIN_CACHE_TTL_MS) {
        return { ok: true, cached: true, data: JSON.parse(rows[0].payload) };
      }
    }
    try {
      const data = await fetchFinMindCompany(code);
      this.ctx.storage.sql.exec(
        "INSERT OR REPLACE INTO fin_cache (code, payload, fetched_ts) VALUES (?, ?, ?)",
        code,
        JSON.stringify(data),
        now
      );
      return { ok: true, cached: false, data };
    } catch (err) {
      console.log(JSON.stringify({ level: "warn", op: "company_fin", code, msg: String(err) }));
      // Return stale cache if available
      const rows = this.ctx.storage.sql
        .exec("SELECT payload FROM fin_cache WHERE code = ?", code)
        .toArray();
      if (rows.length > 0) {
        return { ok: true, cached: true, stale: true, data: JSON.parse(rows[0].payload) };
      }
      return { ok: false, error: `無法取得 ${code} 歷史財報：${String(err.message || err)}` };
    }
  }

  async getThemeNews(force = false) {
    const now = Date.now();
    if (!force && this.newsCache && now - this.newsFetchedAt < NEWS_CACHE_TTL_MS) {
      return { ok: true, cached: true, items: this.newsCache };
    }
    const items = await fetchFinanceThemeNews();
    if (items.length > 0) {
      this.newsCache = items;
      this.newsFetchedAt = now;
    }
    return { ok: true, cached: false, items: this.newsCache || [] };
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);
    const space = sanitizeSpace(url.searchParams.get("space"));
    const stub = env.INDUSTRY_SPACE.getByName("taiwan-industry-main");

    try {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/api/health")) {
        return jsonResp({ ok: true, service: "industry-research-api", now: taipeiNow() });
      }
      if (request.method === "GET" && url.pathname === "/api/state") {
        return jsonResp(await stub.getState(space));
      }
      if (request.method === "PUT" && url.pathname === "/api/state") {
        const body = await request.json().catch(() => null);
        if (!body || typeof body !== "object") {
          return jsonResp({ ok: false, error: "Invalid JSON body" }, 400);
        }
        return jsonResp(await stub.putState(space, body));
      }
      if ((request.method === "POST" || request.method === "GET") && url.pathname === "/api/intraday") {
        const force = url.searchParams.get("force") === "1";
        const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
        return jsonResp(await stub.getIntraday(body, force));
      }
      if (request.method === "GET" && url.pathname === "/api/company-fin") {
        const code = sanitizeCode(url.searchParams.get("code"));
        if (!code) return jsonResp({ ok: false, error: "Invalid stock code" }, 400);
        const force = url.searchParams.get("force") === "1";
        return jsonResp(await stub.getCompanyFin(code, force));
      }
      if (request.method === "GET" && url.pathname === "/api/news") {
        const force = url.searchParams.get("force") === "1";
        return jsonResp(await stub.getThemeNews(force));
      }
      return jsonResp({ ok: false, error: "Not found" }, 404);
    } catch (err) {
      console.log(JSON.stringify({ level: "error", path: url.pathname, msg: String(err) }));
      return jsonResp({ ok: false, error: String(err.message || err) }, 500);
    }
  },

  async scheduled(controller, env, ctx) {
    const stub = env.INDUSTRY_SPACE.getByName("taiwan-industry-main");
    ctx.waitUntil(
      stub.runScheduledIntraday().catch((err) => {
        console.log(JSON.stringify({ level: "error", op: "scheduled", msg: String(err) }));
      })
    );
  },
};
