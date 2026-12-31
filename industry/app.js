(function () {
  "use strict";

  const API_BASE = "https://industry-research-api.pilimesai.workers.dev";
  const CLUSTER_ORDER = ["電子科技", "傳產製造", "金融·地產·運輸", "生活服務"];
  const QUAD_META = {
    surge: { key: "surge", label: "漲潮", desc: "買超加速", color: "#f43f5e", bg: "rgba(244,63,94,0.14)", badge: "bg-rose-500/20 border-rose-400/50 text-rose-200" },
    rotate: { key: "rotate", label: "輪動", desc: "買超趨緩", color: "#f59e0b", bg: "rgba(245,158,11,0.12)", badge: "bg-amber-500/20 border-amber-400/50 text-amber-200" },
    watch: { key: "watch", label: "觀望", desc: "賣壓收斂", color: "#38bdf8", bg: "rgba(56,189,248,0.12)", badge: "bg-sky-500/20 border-sky-400/50 text-sky-200" },
    ebb: { key: "ebb", label: "退潮", desc: "賣超加速", color: "#10b981", bg: "rgba(16,185,129,0.12)", badge: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200" },
  };
  const INTRA_QUAD_META = {
    inflow: { key: "inflow", label: "強勢吸金", desc: "量增價漲・主力拉抬", color: "#f43f5e", badge: "bg-rose-500/20 border-rose-400/50 text-rose-200" },
    light_up: { key: "light_up", label: "量縮上漲", desc: "籌碼輕緩漲", color: "#f59e0b", badge: "bg-amber-500/20 border-amber-400/50 text-amber-200" },
    heavy_dn: { key: "heavy_dn", label: "爆量承壓", desc: "爆量換手／急殺承接", color: "#38bdf8", badge: "bg-sky-500/20 border-sky-400/50 text-sky-200" },
    outflow: { key: "outflow", label: "降溫走弱", desc: "量縮走跌・資金撤出", color: "#10b981", badge: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200" },
  };
  const INV_LABELS = {
    total: "三大法人合計",
    foreign: "外資",
    trust: "投信",
    dealer: "自營商",
  };
  const POPULAR_CODES = ["2330", "2308", "2317", "2454", "2049", "4576", "2395", "3081", "2382", "1519"];

  // ── Core Application State ───────────────────────────────────
  const app = {
    meta: null,
    flow: null,
    autoThemes: null,
    industryByCode: new Map(),
    companyByCode: new Map(),
    companiesByInd: new Map(),
    // Navigation & UI state
    view: "map", // 'map' | 'themes' | 'flow' | 'company'
    selectedInd: null,
    selectedThemeId: null,
    selectedCompany: "2330",
    // Map view filters
    mapSearch: "",
    mapMarket: "ALL", // 'ALL' | 'L' | 'O'
    mapStarOnly: false,
    mapSort: "code", // 'code' | 'flow5' | 'count' | 'star'
    indCompSearch: "",
    indCompMarket: "ALL",
    indCompStarOnly: false,
    indCompSort: "flow5", // 'flow5' | 'flow20' | 'close' | 'pe' | 'yoy' | 'cap'
    // Themes view filters
    themeCat: "ALL",
    themeStarOnly: false,
    themeAutoOnly: false,
    themeMemberFilter: "ALL", // 'ALL' | 'core' | 'sub' | 'auto'
    autoLogOpen: false,
    newsOpen: false,
    newsLoading: false,
    newsItems: null,
    newsError: null,
    // Flow view state
    flowMode: "eod", // 'eod' | 'intraday'
    flowScope: "industry", // 'industry' | 'theme' | 'stock' | 'heat' | 'radar'
    flowInv: "total", // 'total' | 'foreign' | 'trust' | 'dealer'
    flowQuad: "ALL", // 'ALL' | 'surge' | 'rotate' | 'watch' | 'ebb'
    flowAsOf: 19,
    flowScale: "focus", // 'focus' | 'linear'
    flowSpeed: 1, // 0.5 | 1 | 2
    flowShowTrails: true,
    flowSort: "net5", // 'net5' | 'momentum' | 'net20' | 'net1' | 'tv'
    flowSelectedKey: null,
    flowThemePureOnly: true, // default ON: exclude subsidiary/auto-news/cross-theme mega-caps
    flowThemeMemberMode: "heat", // 'heat' | 'flow' for selected sector/theme member bubble chart
    flowStockDir: "both", // 'both' | 'inflow' | 'outflow'
    flowStockCount: 15, // 10 | 15 | 20
    flowStockMarket: "ALL", // 'ALL' | 'L' | 'O'
    flowStockTheme: "ALL", // 'ALL' | 'ANY_THEME' | theme.id
    flowStockSelected: null,
    flowHeatRank: "amount", // 'amount' | 'surge' | 'share'
    radarSubtab: "groups", // 'groups' | 'stocks'
    radarFilter: "golden", // 'golden' | 'accel' | 'lurk' | 'all'
    radarStrict: true, // true = strict high-signal default
    radarGroupKind: "theme", // 'theme' | 'industry' | 'all' (5Y backtest: pure-core themes 10D WR 68.7% PF 3.67)
    radarMinWeeks: 2, // 2 | 3 | 4
    radarMinVol: 1.45,
    radarTrustOnly: false,
    radarSort: "score",
    radarSearch: "",
    radarLowRet5: true,
    radarPureTheme: true,
    taiexMa21ByDate: new Map(),
    flowSignalsOpen: false,
    flowSignalIdx: 0,
    flowPlaying: false,
    flowPlayTimer: null,
    _stockPriceCache: new Map(),
    _stockSignalCache: new Map(),
    _stockDayRankCache: new Map(),
    _radarCache: new Map(),
    // Intraday state
    intraday: null,
    intradayLoading: false,
    intradayError: null,
    intradayScope: "industry",
    intradayThemePureOnly: true,
    intradayXMode: "wtd", // 'wtd' | 'breadth'
    intradaySort: "amount", // 'amount' | 'relShare' | 'wtdChange' | 'breadth'
    intradayQuad: "ALL", // 'ALL' | 'inflow' | 'light_up' | 'heavy_dn' | 'outflow'
    intradayYMode: "rel20", // 'rel20' | 'delta'
    intradayScale: "focus", // 'focus' | 'linear'
    intradayShowTrails: true,
    intradaySnapIdx: null, // null = latest
    intradayPlaying: false,
    intradayPlayTimer: null,
    intradaySelectedKey: null,
    intradayAuto: true,
    intradayAutoTimer: null,
    intradayFetchedLocalAt: 0,
    intradayRosterSynced: false,
    _stockPctCache: new Map(),
    // Company view state
    compFlowInv: "total",
    finCache: new Map(), // code -> { loading, error, data, cached }
    // Cloud-synced user state
    space: "main",
    syncStatus: "init", // 'init' | 'syncing' | 'synced' | 'offline'
    syncMessage: "",
    syncTimer: null,
    user: emptyUserState(),
  };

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

  // ── Utilities ────────────────────────────────────────────────
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return "https://" + s;
    return "";
  }

  function fmtYi(wanVal, digits = 1, signed = true) {
    if (wanVal === null || wanVal === undefined || !Number.isFinite(wanVal)) return "無資料";
    const yi = wanVal / 10000;
    const sign = signed && yi > 0 ? "+" : "";
    if (Math.abs(yi) >= 100) return `${sign}${yi.toFixed(0)}億`;
    if (Math.abs(yi) >= 1) return `${sign}${yi.toFixed(digits)}億`;
    const baiwan = wanVal / 100;
    if (Math.abs(baiwan) >= 1) return `${sign}${baiwan.toFixed(1)}百萬`;
    return `${sign}${Math.round(wanVal)}萬`;
  }

  function fmtAmtNtdYi(ntd, digits = 1) {
    if (ntd === null || ntd === undefined || !Number.isFinite(ntd)) return "無資料";
    const yi = ntd / 1e8;
    if (yi >= 100) return `${yi.toFixed(0)}億`;
    if (yi >= 1) return `${yi.toFixed(digits)}億`;
    return `${(ntd / 1e6).toFixed(1)}百萬`;
  }

  function fmtRevKToYi(revK) {
    if (revK === null || revK === undefined || !Number.isFinite(revK)) return "無資料";
    const yi = revK / 100000;
    if (Math.abs(yi) >= 100) return `${yi.toFixed(1)}億`;
    if (Math.abs(yi) >= 1) return `${yi.toFixed(2)}億`;
    return `${(revK / 1000).toFixed(1)}百萬`;
  }

  function fmtNum(v, digits = 2, suffix = "") {
    if (v === null || v === undefined || !Number.isFinite(v)) return "無資料";
    return `${Number(v).toFixed(digits)}${suffix}`;
  }

  function fmtSignedPct(v, digits = 2) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "無資料";
    const sign = v > 0 ? "+" : "";
    return `${sign}${Number(v).toFixed(digits)}%`;
  }

  function twColor(v) {
    if (v === null || v === undefined || !Number.isFinite(v) || v === 0) return "text-slate-300";
    return v > 0 ? "text-rose-400" : "text-emerald-400";
  }

  function twBadge(v) {
    if (v === null || v === undefined || !Number.isFinite(v) || v === 0) {
      return "bg-slate-800 border-slate-700 text-slate-300";
    }
    return v > 0
      ? "bg-rose-500/15 border-rose-400/45 text-rose-300"
      : "bg-emerald-500/15 border-emerald-400/45 text-emerald-300";
  }

  function debounce(fn, ms) {
    let t = null;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // ── Cloud Sync & LocalStorage ────────────────────────────────
  function lsKey(space) {
    return `tw_industry_state_v1_${space}`;
  }

  function loadLocalSpace() {
    try {
      const savedSpace = localStorage.getItem("tw_industry_space_id");
      if (savedSpace && /^[a-zA-Z0-9_-]{1,32}$/.test(savedSpace)) app.space = savedSpace;
    } catch (_) {}
    loadLocalStateForSpace(app.space);
  }

  function loadLocalStateForSpace(space) {
    try {
      const raw = localStorage.getItem(lsKey(space));
      if (raw) {
        const parsed = JSON.parse(raw);
        app.user = { ...emptyUserState(), ...parsed };
      } else {
        app.user = emptyUserState();
      }
    } catch (_) {
      app.user = emptyUserState();
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem("tw_industry_space_id", app.space);
      localStorage.setItem(lsKey(app.space), JSON.stringify(app.user));
    } catch (_) {}
  }

  function updateSyncBadge() {
    const dot = document.getElementById("sync-status-dot");
    const txt = document.getElementById("sync-status-text");
    const box = document.getElementById("sync-meta-box");
    const inp = document.getElementById("sync-space-input");
    if (inp && document.activeElement !== inp) inp.value = app.space;
    if (dot && txt) {
      dot.className = "pulse-dot";
      if (app.syncStatus === "synced") {
        dot.classList.add("bg-emerald-400");
        txt.textContent = `☁️ 已同步 (${app.space})`;
      } else if (app.syncStatus === "syncing") {
        dot.classList.add("bg-sky-400");
        txt.textContent = "⏳ 同步中...";
      } else if (app.syncStatus === "offline") {
        dot.classList.add("bg-amber-400");
        txt.textContent = `⚠️ 本機暫存 (${app.space})`;
      } else {
        dot.classList.add("bg-slate-400");
        txt.textContent = "☁️ 連線中...";
      }
    }
    if (box) {
      const u = app.user;
      const t = u.updatedAt ? new Date(u.updatedAt).toLocaleString("zh-TW", { hour12: false }) : "尚未同步";
      box.innerHTML =
        `<div>空間代碼：<span class="text-sky-300">${esc(app.space)}</span> ｜ 版本 rev：<span class="text-amber-300">${u.rev || 0}</span></div>` +
        `<div>最近同步：${esc(t)}</div>` +
        `<div>星號統計：產業 ${u.starredIndustries.length} ・ 題材 ${u.starredThemes.length} ・ 個股 ${u.starredCompanies.length}</div>` +
        `<div>筆記統計：產業 ${Object.keys(u.industryNotes).filter((k) => u.industryNotes[k]).length} ・ 題材 ${Object.keys(u.themeNotes).filter((k) => u.themeNotes[k]).length} ・ 個股 ${Object.keys(u.companyNotes).filter((k) => u.companyNotes[k]).length}</div>` +
        `<div>自訂題材：${u.customThemes.length} 個 ${app.syncMessage ? `｜ <span class="text-emerald-300">${esc(app.syncMessage)}</span>` : ""}</div>`;
    }
  }

  async function pullCloudState(forceAdopt = false) {
    app.syncStatus = "syncing";
    updateSyncBadge();
    try {
      const res = await fetch(`${API_BASE}/api/state?space=${encodeURIComponent(app.space)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.ok && json.state) {
        const cloudRev = Number(json.state.rev || 0);
        const localRev = Number(app.user.rev || 0);
        const localHasData =
          app.user.starredIndustries.length > 0 ||
          app.user.starredCompanies.length > 0 ||
          app.user.starredThemes.length > 0 ||
          app.user.customThemes.length > 0 ||
          Object.keys(app.user.companyNotes).length > 0 ||
          Object.keys(app.user.industryNotes).length > 0 ||
          Object.keys(app.user.themeNotes).length > 0;
        if (forceAdopt || cloudRev > localRev || (cloudRev > 0 && !localHasData)) {
          app.user = { ...emptyUserState(), ...json.state };
          saveLocalState();
        } else if (cloudRev === 0 && localHasData) {
          // Push local initial data up to empty cloud space
          await pushCloudState();
          return;
        }
        app.syncStatus = "synced";
        app.syncMessage = forceAdopt ? "已從雲端拉取最新" : "雲端已連線";
      } else {
        throw new Error(json.error || "Unknown state response");
      }
    } catch (err) {
      app.syncStatus = "offline";
      app.syncMessage = String(err.message || err);
    }
    updateSyncBadge();
    updateNavCounts();
    render();
  }

  async function pushCloudState() {
    app.syncStatus = "syncing";
    updateSyncBadge();
    try {
      const res = await fetch(`${API_BASE}/api/state?space=${encodeURIComponent(app.space)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(app.user),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.ok && json.state) {
        app.user.rev = json.rev || json.state.rev || app.user.rev;
        app.user.updatedAt = json.updatedAt || json.state.updatedAt || new Date().toISOString();
        saveLocalState();
        app.syncStatus = "synced";
        app.syncMessage = "已同步雲端";
      } else {
        throw new Error(json.error || "Push failed");
      }
    } catch (err) {
      app.syncStatus = "offline";
      app.syncMessage = `同步失敗（已存本機）：${err.message || err}`;
    }
    updateSyncBadge();
  }

  function mutateUser(mutator, immediatePush = false) {
    mutator(app.user);
    app.user.updatedAt = new Date().toISOString();
    saveLocalState();
    clearTimeout(app.syncTimer);
    if (immediatePush) {
      pushCloudState();
    } else {
      app.syncStatus = "syncing";
      updateSyncBadge();
      app.syncTimer = setTimeout(pushCloudState, 650);
    }
  }

  function toggleStar(bucket, id) {
    mutateUser((u) => {
      const arr = u[bucket];
      const idx = arr.indexOf(id);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(id);
    }, true);
  }

  function isStarred(bucket, id) {
    return app.user[bucket].includes(id);
  }

  // ── Theme Resolution (Built-in + Auto-Discovered + Overrides + Custom - Deleted) ──
  function isManagedThemeId(id) {
    if ((app.meta?.builtin_themes || []).some((b) => b.id === id)) return true;
    if ((app.autoThemes?.themes || []).some((a) => a.id === id)) return true;
    return false;
  }

  function mergeThemeMembers(themeId, baseList, extraAutoList, ov, removedMap) {
    const blocked = new Set((removedMap && removedMap[themeId]) || []);
    const start = ov && Array.isArray(ov.members) ? ov.members : baseList || [];
    const out = [];
    const seen = new Set();
    for (const m of start) {
      if (!m || !m.code || seen.has(m.code) || blocked.has(m.code)) continue;
      seen.add(m.code);
      out.push(m);
    }
    for (const am of extraAutoList || []) {
      if (!am || !am.code || seen.has(am.code) || blocked.has(am.code)) continue;
      seen.add(am.code);
      out.push(am);
    }
    return out;
  }

  function getResolvedThemes() {
    if (!app.meta) return [];
    const deleted = new Set(app.user.deletedThemes || []);
    const overrides = app.user.themeOverrides || {};
    const removedMap = app.user.removedThemeMembers || {};
    const builtinAdds = app.autoThemes?.builtin_additions || {};
    const out = [];
    const seen = new Set();

    for (const bt of app.meta.builtin_themes || []) {
      if (deleted.has(bt.id) || seen.has(bt.id)) continue;
      seen.add(bt.id);
      const ov = overrides[bt.id];
      const members = mergeThemeMembers(bt.id, bt.members, builtinAdds[bt.id], ov, removedMap);
      out.push(
        ov
          ? {
              ...bt,
              ...ov,
              id: bt.id,
              isBuiltin: true,
              isAutoDiscovered: false,
              isCustomized: true,
              members,
            }
          : { ...bt, isBuiltin: true, isAutoDiscovered: false, isCustomized: false, members }
      );
    }

    for (const at of app.autoThemes?.themes || []) {
      if (!at || !at.id || deleted.has(at.id) || seen.has(at.id)) continue;
      seen.add(at.id);
      const ov = overrides[at.id];
      const members = mergeThemeMembers(at.id, at.members, at.members, ov, removedMap);
      out.push(
        ov
          ? {
              ...at,
              ...ov,
              id: at.id,
              isBuiltin: false,
              isAutoDiscovered: true,
              isCustomized: true,
              members,
            }
          : { ...at, isBuiltin: false, isAutoDiscovered: true, isCustomized: false, members }
      );
    }

    for (const ct of app.user.customThemes || []) {
      if (!ct || !ct.id || deleted.has(ct.id) || seen.has(ct.id)) continue;
      seen.add(ct.id);
      out.push({
        ...ct,
        isBuiltin: false,
        isAutoDiscovered: false,
        isCustomized: true,
        members: Array.isArray(ct.members) ? ct.members : [],
      });
    }
    return out;
  }

  function getThemesForCompany(code) {
    const out = [];
    for (const th of getResolvedThemes()) {
      const m = (th.members || []).find((x) => x.code === code);
      if (m) out.push({ theme: th, stage: m.stage || "", role: m.role || "" });
    }
    return out;
  }

  // Cross-theme mega-cap set (market cap >= 1兆 NTD & appears in >= 2 themes)
  // Prevents giants like 台積電/鴻海/台達電/廣達/聯發科 from diluting pure mid/small-cap theme flow
  function getCrossMegaCapSet() {
    const themes = getResolvedThemes();
    const themeCounts = new Map();
    for (const th of themes) {
      const seen = new Set();
      for (const m of th.members || []) {
        if (!m?.code || seen.has(m.code)) continue;
        seen.add(m.code);
        themeCounts.set(m.code, (themeCounts.get(m.code) || 0) + 1);
      }
    }
    const mega = new Set();
    for (const [code, cnt] of themeCounts.entries()) {
      if (cnt < 2) continue;
      const comp = app.companyByCode.get(code);
      if (!comp) continue;
      const cap = comp.cap || 0; // 億元
      const close = comp.f?.[18] || 0;
      const mcapYi = (cap * close) / 10; // 總市值（億元）
      if (mcapYi >= 10000) mega.add(code);
    }
    return mega;
  }

  function classifyThemeMember(m, megaSet = null) {
    const stage = String(m?.stage || "");
    const isSub = m?.autoKind === "subsidiary" || /母以子貴|轉投資/.test(stage);
    const isAuto = Boolean(m?.autoAdded) || /新聞點名/.test(stage);
    const isMega = megaSet ? megaSet.has(m?.code) : false;
    const isCore = !isSub && !isAuto;
    const isPureCore = isCore && !isMega;
    return { isSub, isAuto, isMega, isCore, isPureCore };
  }

  function getThemeFilteredMembers(theme, pureOnly = false, megaSet = null) {
    const raw = [];
    const seen = new Set();
    for (const m of theme?.members || []) {
      if (!m?.code || seen.has(m.code)) continue;
      seen.add(m.code);
      raw.push(m);
    }
    if (!pureOnly) {
      return { members: raw, excludedCount: 0, excludedNames: [] };
    }
    const ms = megaSet || getCrossMegaCapSet();
    let kept = raw.filter((m) => classifyThemeMember(m, ms).isPureCore);
    if (kept.length < 3) kept = raw.filter((m) => classifyThemeMember(m, ms).isCore);
    if (kept.length < 3) kept = raw.filter((m) => !ms.has(m.code));
    if (kept.length === 0) kept = raw;
    const keptSet = new Set(kept.map((m) => m.code));
    const excluded = raw.filter((m) => !keptSet.has(m.code));
    const excludedNames = excluded
      .map((m) => app.companyByCode.get(m.code)?.n || m.code)
      .slice(0, 5);
    return { members: kept, excludedCount: excluded.length, excludedNames };
  }

  function getStockThemeAllowedSet(themeFilter, pureOnly = false) {
    if (!themeFilter || themeFilter === "ALL") return null;
    const themes = getResolvedThemes();
    const megaSet = pureOnly ? getCrossMegaCapSet() : null;
    const allowed = new Set();
    if (themeFilter === "ANY_THEME") {
      for (const th of themes) {
        const { members } = getThemeFilteredMembers(th, pureOnly, megaSet);
        for (const m of members) allowed.add(m.code);
      }
      return allowed;
    }
    const target = themes.find((t) => t.id === themeFilter);
    if (!target) return null;
    const { members } = getThemeFilteredMembers(target, pureOnly, megaSet);
    for (const m of members) allowed.add(m.code);
    return allowed;
  }

  function renderThemeFilterSelect(selectedId, extraCls = "") {
    const themes = getResolvedThemes();
    const builtins = themes.filter((t) => t.isBuiltin);
    const autos = themes.filter((t) => t.isAutoDiscovered);
    const customs = themes.filter((t) => !t.isBuiltin && !t.isAutoDiscovered);
    const opt = (t) =>
      `<option value="${esc(t.id)}" ${selectedId === t.id ? "selected" : ""}>${esc(t.name)} (${(t.members || []).length})</option>`;
    return `
      <select id="flow-stock-theme-select" class="px-2.5 py-1.5 rounded-lg bg-slate-950 border ${selectedId !== "ALL" ? "border-amber-400/70 text-amber-200 font-bold" : "border-slate-700 text-slate-200"} text-xs cursor-pointer ${extraCls}" title="篩選特定新題材或全部題材成分股">
        <option value="ALL" ${selectedId === "ALL" ? "selected" : ""}>全部市場（不限題材）</option>
        <option value="ANY_THEME" ${selectedId === "ANY_THEME" ? "selected" : ""}>🚀 全部題材股 (${themes.length} 題材)</option>
        ${builtins.length ? `<optgroup label="內建核心題材 (${builtins.length})">${builtins.map(opt).join("")}</optgroup>` : ""}
        ${autos.length ? `<optgroup label="新聞自動偵測題材 (${autos.length})">${autos.map(opt).join("")}</optgroup>` : ""}
        ${customs.length ? `<optgroup label="自訂題材 (${customs.length})">${customs.map(opt).join("")}</optgroup>` : ""}
      </select>`;
  }

  // ── Flow & Fundamentals Computation Helpers ──────────────────
  function parseCompanySnap(comp) {
    const f = comp.f || [];
    const rym = f[0] || null;
    const revK = f[1] ?? null;
    const ryoy = f[2] ?? null;
    const rcum = f[3] ?? null;
    const isPeriod = f[4] || null;
    const epsYtd = f[5] ?? null;
    const revYtdK = f[6] ?? null;
    const grossYtdK = f[7] ?? null;
    const opYtdK = f[8] ?? null;
    const netYtdK = f[9] ?? null;
    const bsPeriod = f[10] || null;
    const assetsK = f[11] ?? null;
    const liabK = f[12] ?? null;
    const equityK = f[13] ?? null;
    const curAssetsK = f[14] ?? null;
    const curLiabK = f[15] ?? null;
    const bvps = f[16] ?? null;
    const valDate = f[17] || null;
    const close = f[18] ?? null;
    const pe = f[19] ?? null;
    const pb = f[20] ?? null;
    const yieldPct = f[21] ?? null;
    const dps = f[22] ?? null;

    const gm = revYtdK && revYtdK > 0 && grossYtdK !== null ? (grossYtdK / revYtdK) * 100 : null;
    const om = revYtdK && revYtdK > 0 && opYtdK !== null ? (opYtdK / revYtdK) * 100 : null;
    const nm = revYtdK && revYtdK > 0 && netYtdK !== null ? (netYtdK / revYtdK) * 100 : null;
    const debtRatio = assetsK && assetsK > 0 && liabK !== null ? (liabK / assetsK) * 100 : null;
    const curRatio = curLiabK && curLiabK > 0 && curAssetsK !== null ? (curAssetsK / curLiabK) * 100 : null;

    let annFactor = null;
    if (typeof isPeriod === "string") {
      const m = isPeriod.match(/Q([1-4])$/);
      if (m) annFactor = 4 / Number(m[1]);
    }
    const annRoe =
      annFactor && equityK && equityK > 0 && netYtdK !== null ? ((netYtdK * annFactor) / equityK) * 100 : null;

    return {
      rym, revK, ryoy, rcum,
      isPeriod, epsYtd, revYtdK, grossYtdK, opYtdK, netYtdK,
      bsPeriod, assetsK, liabK, equityK, curAssetsK, curLiabK, bvps,
      valDate, close, pe, pb, yieldPct, dps,
      gm, om, nm, debtRatio, curRatio, annRoe,
    };
  }

  function stockValAt(st, inv, i) {
    if (!st) return 0;
    if (inv === "foreign") return st.f[i] || 0;
    if (inv === "trust") return st.t[i] || 0;
    if (inv === "dealer") return (st.n[i] || 0) - (st.f[i] || 0) - (st.t[i] || 0);
    return st.n[i] || 0;
  }

  function indValAt(arr, inv, i) {
    if (!arr || !arr[i]) return 0;
    if (inv === "foreign") return arr[i][1] || 0;
    if (inv === "trust") return arr[i][2] || 0;
    if (inv === "dealer") return arr[i][3] || 0;
    return arr[i][0] || 0;
  }

  function computeWindowStats(series, asOf) {
    const start5 = Math.max(0, asOf - 4);
    const startPrev = Math.max(0, asOf - 9);
    const endPrev = asOf - 5;
    let net5 = 0;
    for (let i = start5; i <= asOf; i++) net5 += series[i] || 0;
    let prev5 = 0;
    for (let i = startPrev; i <= endPrev; i++) prev5 += series[i] || 0;
    let net20 = 0;
    let gross20 = 0;
    for (let i = 0; i <= asOf; i++) {
      const v = series[i] || 0;
      net20 += v;
      gross20 += Math.abs(v);
    }
    const net1 = series[asOf] || 0;
    const momentum = (net5 - prev5) / 5;
    const quad =
      net5 >= 0
        ? momentum >= 0
          ? "surge"
          : "rotate"
        : momentum >= 0
        ? "watch"
        : "ebb";
    return { net1, net5, prev5, momentum, net20, gross20, quad };
  }

  function computeStreak(series, asOf) {
    const last = series[asOf] || 0;
    if (last === 0) return { dir: 0, days: 0 };
    const dir = last > 0 ? 1 : -1;
    let days = 0;
    for (let i = asOf; i >= 0; i--) {
      const v = series[i] || 0;
      if ((dir > 0 && v > 0) || (dir < 0 && v < 0)) days++;
      else break;
    }
    return { dir, days };
  }

  function getStockFlowSummary(code, inv = "total", asOf = null) {
    const st = app.flow?.stocks?.[code];
    const idx = asOf !== null ? asOf : (app.flow?.dates?.length || 1) - 1;
    if (!st) return { net1: 0, net5: 0, net20: 0, tv1: 0, streak: { dir: 0, days: 0 }, hasFlow: false };
    const series = [];
    for (let i = 0; i <= idx; i++) series.push(stockValAt(st, inv, i));
    const stats = computeWindowStats(series, idx);
    return {
      ...stats,
      tv1: st.tv?.[idx] || 0,
      chg1: st.ch?.[idx] != null ? st.ch[idx] / 100 : null,
      streak: computeStreak(series, idx),
      hasFlow: true,
    };
  }

  function getIndustryFlowStats(ic, inv = "total", asOf = null) {
    const arr = app.flow?.industries?.[ic];
    const idx = asOf !== null ? asOf : (app.flow?.dates?.length || 1) - 1;
    if (!arr) return { net1: 0, net5: 0, prev5: 0, momentum: 0, net20: 0, gross20: 0, tv1: 0, up: 0, dn: 0, fl: 0, quad: "watch" };
    const series = [];
    for (let i = 0; i <= idx; i++) series.push(indValAt(arr, inv, i));
    const st = computeWindowStats(series, idx);
    const row = arr[idx] || [0, 0, 0, 0, 0, 0, 0, 0];
    return { ...st, tv1: row[4] || 0, up: row[5] || 0, dn: row[6] || 0, fl: row[7] || 0 };
  }

  function getThemeFlowStats(theme, inv = "total", asOf = null, pureOnly = false, megaSet = null) {
    const idx = asOf !== null ? asOf : (app.flow?.dates?.length || 1) - 1;
    const series = new Array(idx + 1).fill(0);
    let tv1 = 0;
    let up = 0;
    let dn = 0;
    let fl = 0;
    const { members, excludedCount, excludedNames } = getThemeFilteredMembers(theme, pureOnly, megaSet);
    for (const m of members) {
      const st = app.flow?.stocks?.[m.code];
      if (!st) continue;
      for (let i = 0; i <= idx; i++) series[i] += stockValAt(st, inv, i);
      tv1 += st.tv?.[idx] || 0;
      const ch = st.ch?.[idx] || 0;
      if (ch > 0) up++;
      else if (ch < 0) dn++;
      else fl++;
    }
    const stats = computeWindowStats(series, idx);
    const total = up + dn + fl;
    const upRatio = total > 0 ? (up / total) * 100 : 0;
    return { ...stats, tv1, up, dn, fl, upRatio, memberCount: members.length, excludedCount, excludedNames };
  }

  // ── Navigation & Deep Linking ────────────────────────────────
  function updateStandaloneLink() {
    const btn = document.getElementById("btn-open-standalone");
    if (!btn) return;
    let hash = "";
    if (app.view === "map" && app.selectedInd) hash = `#industry/${app.selectedInd}`;
    else if (app.view === "themes" && app.selectedThemeId) hash = `#theme/${encodeURIComponent(app.selectedThemeId)}`;
    else if (app.view === "company" && app.selectedCompany) hash = `#company/${app.selectedCompany}`;
    else if (app.view === "flow") hash = `#flow/${app.flowMode}`;
    else hash = `#${app.view}`;

    if (window.self !== window.top) {
      btn.href = `./index.html${hash}`;
      btn.target = "_blank";
      btn.textContent = "↗ 獨立新視窗";
    } else {
      btn.href = "../index.html";
      btn.target = "_self";
      btn.textContent = "🏠 回策略總覽";
      try {
        if (window.location.hash !== hash) history.replaceState(null, "", hash);
      } catch (_) {}
    }
  }

  function applyInitialHash() {
    const h = (window.location.hash || "").replace(/^#/, "");
    const sp = new URLSearchParams(window.location.search);
    const qCode = sp.get("code");
    if (qCode && app.companyByCode.has(qCode)) {
      app.view = "company";
      app.selectedCompany = qCode;
      return;
    }
    if (!h) return;
    const parts = h.split("/");
    if (parts[0] === "industry" && parts[1] && app.industryByCode.has(parts[1])) {
      app.view = "map";
      app.selectedInd = parts[1];
    } else if (parts[0] === "theme" && parts[1]) {
      app.view = "themes";
      app.selectedThemeId = decodeURIComponent(parts[1]);
    } else if (parts[0] === "company" && parts[1] && app.companyByCode.has(parts[1])) {
      app.view = "company";
      app.selectedCompany = parts[1];
    } else if (parts[0] === "flow") {
      app.view = "flow";
      if (parts[1] === "intraday") app.flowMode = "intraday";
    } else if (["map", "themes", "flow", "company"].includes(parts[0])) {
      app.view = parts[0];
    }
  }

  function setView(view, opts = {}) {
    stopReplay();
    app.view = view;
    if ("ind" in opts) app.selectedInd = opts.ind;
    if ("themeId" in opts) app.selectedThemeId = opts.themeId;
    if ("code" in opts && app.companyByCode.has(opts.code)) app.selectedCompany = opts.code;
    if ("flowMode" in opts) app.flowMode = opts.flowMode;
    if ("flowScope" in opts) app.flowScope = opts.flowScope;

    document.querySelectorAll("[data-nav]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-nav") === app.view);
    });
    updateStandaloneLink();
    render();

    if (app.view === "company" && app.selectedCompany) {
      ensureCompanyFin(app.selectedCompany, false);
    }
    if (app.view === "flow" && app.flowMode === "intraday") {
      const ageMs = Date.now() - (app.intradayFetchedLocalAt || 0);
      if (!app.intraday || ageMs > 4_000) {
        fetchIntradayData(false);
      } else {
        scheduleIntradayAuto(5_000);
      }
    } else {
      clearTimeout(app.intradayAutoTimer);
    }
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (_) {}
  }

  function updateNavCounts() {
    const indEl = document.getElementById("nav-cnt-ind");
    const thmEl = document.getElementById("nav-cnt-thm");
    if (indEl && app.meta) indEl.textContent = `(${app.meta.industries.length})`;
    if (thmEl && app.meta) thmEl.textContent = `(${getResolvedThemes().length})`;
  }

  // ── Async Worker Fetchers (FinMind, Intraday, News) ──────────
  async function ensureCompanyFin(code, force = false) {
    const existing = app.finCache.get(code);
    if (!force && existing && (existing.loading || existing.data)) return;
    app.finCache.set(code, { loading: true, error: null, data: existing?.data || null, cached: false });
    if (app.view === "company" && app.selectedCompany === code) render();
    try {
      const url = `${API_BASE}/api/company-fin?code=${encodeURIComponent(code)}${force ? "&force=1" : ""}`;
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      app.finCache.set(code, { loading: false, error: null, data: json.data, cached: Boolean(json.cached) });
    } catch (err) {
      app.finCache.set(code, {
        loading: false,
        error: String(err.message || err),
        data: existing?.data || null,
        cached: false,
      });
    }
    if (app.view === "company" && app.selectedCompany === code) render();
  }

  function isTaiwanMarketWindowNow() {
    const d = new Date(Date.now() + 8 * 3600_000);
    const wd = d.getUTCDay();
    if (wd < 1 || wd > 5) return false;
    const hm = d.getUTCHours() * 100 + d.getUTCMinutes();
    return hm >= 858 && hm <= 1336;
  }

  async function fetchIntradayData(force = false) {
    if (!app.meta || app.intradayLoading) return;
    const hadData = Boolean(app.intraday);
    const prevFetchedAt = app.intraday?.fetchedAt || "";
    app.intradayLoading = true;
    if (!hadData) {
      app.intradayError = null;
      if (app.view === "flow" && app.flowMode === "intraday") render();
    } else if (force && app.view === "flow" && app.flowMode === "intraday") {
      render();
    }
    let changed = true;
    try {
      const doPost = async () => {
        const companies = app.meta.companies.map((c) => [c.c, c.m, c.ic, c.n]);
        const themes = getResolvedThemes().map((t) => ({ id: t.id, codes: (t.members || []).map((m) => m.code) }));
        const res = await fetch(`${API_BASE}/api/intraday${force ? "?force=1" : ""}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companies, themes }),
          cache: "no-store",
        });
        return { res, json: await res.json() };
      };

      let res, json;
      if (!app.intradayRosterSynced || force) {
        ({ res, json } = await doPost());
        if (res.ok && json.ok) app.intradayRosterSynced = true;
      } else {
        // Lightweight 0-byte GET poll once Worker DO has cached the roster!
        res = await fetch(`${API_BASE}/api/intraday`, { cache: "no-store" });
        json = await res.json();
        if (json && json.needRoster) {
          ({ res, json } = await doPost());
          if (res.ok && json.ok) app.intradayRosterSynced = true;
        }
      }
      if (!res.ok || !json.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      changed = !hadData || force || json.fetchedAt !== prevFetchedAt;
      app.intraday = json;
      app.intradayError = null;
      app.intradayFetchedLocalAt = Date.now();
      app.intradayLoading = false;
      // If SWR triggered a background refresh on Worker, re-poll quickly in 2.5s to pick up the fresh scan; otherwise 5s!
      scheduleIntradayAuto(json.refreshing ? 2_500 : 5_000);
    } catch (err) {
      app.intradayLoading = false;
      app.intradayError = String(err.message || err);
      // Auto-retry after transient error so polling never permanently dies!
      scheduleIntradayAuto(10_000);
    }
    if (changed && app.view === "flow" && app.flowMode === "intraday") render();
  }

  function scheduleIntradayAuto(delayMs = 5_000) {
    clearTimeout(app.intradayAutoTimer);
    const shouldPoll =
      app.intradayAuto &&
      (app.intraday?.isLive || isTaiwanMarketWindowNow()) &&
      app.view === "flow" &&
      app.flowMode === "intraday" &&
      (typeof document === "undefined" || document.visibilityState !== "hidden");
    if (shouldPoll) {
      app.intradayAutoTimer = setTimeout(() => fetchIntradayData(false), delayMs);
    }
  }

  async function fetchLiveNews(force = false) {
    if (!force && app.newsItems && app.newsItems.length > 0) return;
    app.newsLoading = true;
    app.newsError = null;
    if (app.view === "themes") render();
    try {
      const res = await fetch(`${API_BASE}/api/news${force ? "?force=1" : ""}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      app.newsItems = json.items || [];
      app.newsLoading = false;
    } catch (err) {
      app.newsLoading = false;
      app.newsError = String(err.message || err);
    }
    if (app.view === "themes") render();
  }

  // ── Replay Control for 20D Flow & Intraday Snapshots ─────────
  function stopReplay() {
    app.flowPlaying = false;
    if (app.flowPlayTimer) {
      clearInterval(app.flowPlayTimer);
      app.flowPlayTimer = null;
    }
    app.intradayPlaying = false;
    if (app.intradayPlayTimer) {
      clearInterval(app.intradayPlayTimer);
      app.intradayPlayTimer = null;
    }
  }

  function toggleIntradayReplay() {
    const snaps = app.intraday?.snapshots || [];
    if (snaps.length < 2) return;
    if (app.intradayPlaying) {
      stopReplay();
      render();
      return;
    }
    const maxIdx = snaps.length - 1;
    const cur = app.intradaySnapIdx === null ? maxIdx : app.intradaySnapIdx;
    app.intradaySnapIdx = cur >= maxIdx ? 0 : cur;
    app.intradayPlaying = true;
    render();
    app.intradayPlayTimer = setInterval(() => {
      const sLen = app.intraday?.snapshots?.length || 0;
      if (sLen < 2 || app.intradaySnapIdx >= sLen - 1) {
        app.intradaySnapIdx = null;
        stopReplay();
      } else {
        app.intradaySnapIdx += 1;
      }
      render();
    }, 800);
  }

  function getFlowMinIdx() {
    const maxIdx = Math.max(0, (app.flow?.dates?.length || 1) - 1);
    return app.flowScope === "stock" || app.flowScope === "heat"
      ? Math.min(5, maxIdx)
      : Math.min(9, maxIdx);
  }

  function toggleReplay() {
    if (app.flowPlaying) {
      stopReplay();
      render();
      return;
    }
    const maxIdx = (app.flow?.dates?.length || 1) - 1;
    const minIdx = getFlowMinIdx();
    if (app.flowAsOf >= maxIdx) app.flowAsOf = minIdx;
    app.flowPlaying = true;
    render();
    const ms = Math.max(300, Math.round(850 / (app.flowSpeed || 1)));
    app.flowPlayTimer = setInterval(() => {
      if (app.flowAsOf >= maxIdx) {
        stopReplay();
      } else {
        app.flowAsOf += 1;
      }
      render();
    }, ms);
  }

  // ── SVG Chart Renderers ──────────────────────────────────────
  function repelBubbleLabels(labels, bounds) {
    const { minX, maxX, minY, maxY } = bounds;
    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < labels.length; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const a = labels[i];
          const b = labels[j];
          const reqX = (a.w + b.w) * 0.5 + 4;
          const reqY = 12.5;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          if (Math.abs(dx) < reqX && Math.abs(dy) < reqY) {
            const pushY = (reqY - Math.abs(dy)) * 0.52 + 0.4;
            if (dy >= 0) {
              a.y -= pushY;
              b.y += pushY;
            } else {
              a.y += pushY;
              b.y -= pushY;
            }
            if (Math.abs(dx) < reqX * 0.7) {
              const pushX = (reqX * 0.7 - Math.abs(dx)) * 0.16;
              if (dx >= 0) {
                a.x -= pushX;
                b.x += pushX;
              } else {
                a.x += pushX;
                b.x -= pushX;
              }
            }
            a.x = Math.max(minX + a.w * 0.5, Math.min(maxX - a.w * 0.5, a.x));
            b.x = Math.max(minX + b.w * 0.5, Math.min(maxX - b.w * 0.5, b.x));
            a.y = Math.max(minY, Math.min(maxY, a.y));
            b.y = Math.max(minY, Math.min(maxY, b.y));
          }
        }
      }
    }
    return labels;
  }

  function buildBubbleSvg(items) {
    const W = 860;
    const H = 450;
    const padL = 62;
    const padR = 26;
    const padT = 26;
    const padB = 42;
    const pw = W - padL - padR;
    const ph = H - padT - padB;

    const trans = (v) => {
      if (app.flowScale === "linear") return v;
      const sign = v < 0 ? -1 : 1;
      return sign * Math.pow(Math.abs(v), 0.62);
    };

    const xs = items.map((d) => trans(d.net5 / 10000));
    const ys = items.map((d) => trans(d.momentum / 10000));
    const maxAbsX = Math.max(1.5, ...xs.map((v) => Math.abs(v))) * 1.16;
    const maxAbsY = Math.max(0.8, ...ys.map((v) => Math.abs(v))) * 1.18;
    const maxGross = Math.max(1, ...items.map((d) => d.gross20));

    const xToPx = (valYi) => padL + ((trans(valYi) + maxAbsX) / (2 * maxAbsX)) * pw;
    const yToPx = (valYi) => padT + ((maxAbsY - trans(valYi)) / (2 * maxAbsY)) * ph;
    const zx = xToPx(0);
    const zy = yToPx(0);

    // Quadrant shaded zones
    const zones = `
      <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.06)" />
      <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(245,158,11,0.05)" />
      <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(56,189,248,0.05)" />
      <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.05)" />
      <text x="${padL + pw - 8}" y="${padT + 16}" text-anchor="end" fill="#fda4af" font-size="11" font-weight="700" opacity="0.85">🔴 漲潮（5日買超 ＋ 加速）</text>
      <text x="${padL + pw - 8}" y="${padT + ph - 8}" text-anchor="end" fill="#fcd34d" font-size="11" font-weight="700" opacity="0.85">🟠 輪動（5日買超 ＋ 趨緩）</text>
      <text x="${padL + 8}" y="${padT + 16}" text-anchor="start" fill="#7dd3fc" font-size="11" font-weight="700" opacity="0.85">🔵 觀望（5日賣超 ＋ 賣壓收斂）</text>
      <text x="${padL + 8}" y="${padT + ph - 8}" text-anchor="start" fill="#6ee7b7" font-size="11" font-weight="700" opacity="0.85">🟢 退潮（5日賣超 ＋ 賣壓擴大）</text>
    `;

    // Axes & crosshairs
    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      <line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL + pw / 2}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="11">← 賣超 ｜ 近 5 日累計淨買賣超（億元）｜ 買超 →</text>
      <text x="16" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="11" transform="rotate(-90 16 ${padT + ph / 2})">動能加速 (近5日−前5日)/5 (億/日)</text>
    `;

    // Sort bubbles large-first so small bubbles stay clickable on top, selected last
    const ordered = [...items].sort((a, b) => {
      if (a.key === app.flowSelectedKey) return 1;
      if (b.key === app.flowSelectedKey) return -1;
      return b.gross20 - a.gross20;
    });
    // Top 14 emphasized brighter; ALL bubbles (up to 45) get anti-overlap labels so smaller themes are always visible
    const majorSet = new Set(
      [...items]
        .sort((a, b) => Math.abs(b.net5) + b.gross20 * 0.25 - (Math.abs(a.net5) + a.gross20 * 0.25))
        .slice(0, 14)
        .map((d) => d.key)
    );
    if (app.flowSelectedKey) majorSet.add(app.flowSelectedKey);

    let circles = "";
    const labelNodes = [];
    for (const d of ordered) {
      const cx = xToPx(d.net5 / 10000);
      const cy = yToPx(d.momentum / 10000);
      const r = 8 + Math.sqrt(d.gross20 / maxGross) * 24;
      const qm = QUAD_META[d.quad];
      const isSel = app.flowSelectedKey === d.key;
      const stroke = isSel ? "#ffffff" : qm.color;
      const sw = isSel ? 2.6 : 1.3;
      const op = isSel ? 0.95 : 0.74;
      circles += `<circle class="bubble-node" data-bubble-key="${esc(d.key)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${qm.color}" fill-opacity="${isSel ? 0.45 : 0.28}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}" />`;
      if (items.length <= 45 || majorSet.has(d.key)) {
        const shortName = d.name.split("·")[0].trim().slice(0, 6);
        const ly = cy - r - 4 > padT + 18 ? cy - r - 4 : cy + r + 11;
        labelNodes.push({
          key: d.key,
          text: shortName,
          cx,
          cy,
          r,
          x: cx,
          y: ly,
          w: Math.max(30, shortName.length * 9.5),
          isSel,
          isMajor: majorSet.has(d.key),
          color: qm.color,
        });
      }
    }

    repelBubbleLabels(labelNodes, {
      minX: padL + 4,
      maxX: padL + pw - 4,
      minY: padT + 26,
      maxY: padT + ph - 16,
    });

    let leaders = "";
    let labels = "";
    for (const l of labelNodes) {
      const dist = Math.hypot(l.x - l.cx, l.y - 3 - l.cy);
      if (dist > l.r + 12) {
        leaders += `<line x1="${l.cx.toFixed(1)}" y1="${l.cy.toFixed(1)}" x2="${l.x.toFixed(1)}" y2="${(l.y - 3).toFixed(1)}" stroke="${l.isSel ? "#ffffff" : l.color}" stroke-width="0.8" stroke-opacity="${l.isSel ? 0.65 : 0.32}" style="pointer-events:none" />`;
      }
      labels += `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" fill="${l.isSel ? "#ffffff" : l.isMajor ? "#f1f5f9" : "#cbd5e1"}" font-size="${l.isSel ? "11.5" : l.isMajor ? "10" : "9.2"}" font-weight="${l.isSel ? "800" : l.isMajor ? "700" : "500"}" opacity="${l.isSel || l.isMajor ? "1" : "0.88"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(l.text)}</text>`;
    }

    return `<svg id="flow-bubble-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${zones}${axes}${leaders}${circles}${labels}</svg>`;
  }

  function build20dBarSvg(dates, values) {
    const W = 760;
    const H = 190;
    const padL = 50;
    const padR = 12;
    const padT = 16;
    const padB = 28;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const maxAbs = Math.max(100, ...values.map((v) => Math.abs(v))) * 1.12;
    const zy = padT + ph / 2;
    const step = pw / Math.max(1, values.length);
    const bw = Math.max(8, step * 0.62);

    let bars = `<line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#475569" stroke-width="1" />`;
    bars += `<text x="${padL - 6}" y="${padT + 9}" text-anchor="end" fill="#fda4af" font-size="10">${esc(fmtYi(maxAbs, 1, true))}</text>`;
    bars += `<text x="${padL - 6}" y="${zy + 3}" text-anchor="end" fill="#94a3b8" font-size="10">0</text>`;
    bars += `<text x="${padL - 6}" y="${padT + ph}" text-anchor="end" fill="#6ee7b7" font-size="10">${esc(fmtYi(-maxAbs, 1, true))}</text>`;

    values.forEach((v, i) => {
      const h = (Math.abs(v) / maxAbs) * (ph / 2);
      const x = padL + i * step + (step - bw) / 2;
      const y = v >= 0 ? zy - h : zy;
      const color = v >= 0 ? "#f43f5e" : "#10b981";
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="2" fill="${color}" fill-opacity="0.82"><title>${esc(dates[i])}: ${esc(fmtYi(v, 2, true))}</title></rect>`;
      if (i === 0 || i === values.length - 1 || i % 4 === 0) {
        bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9.5">${esc(dates[i].slice(5))}</text>`;
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800">${bars}</svg>`;
  }

  function buildMonthlyRevSvg(monthlyRev) {
    if (!monthlyRev || monthlyRev.length === 0) return `<div class="text-slate-500 text-xs py-6 text-center">無月營收歷史資料</div>`;
    const W = 760;
    const H = 210;
    const padL = 54;
    const padR = 46;
    const padT = 18;
    const padB = 30;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const maxRev = Math.max(1, ...monthlyRev.map((d) => d.revK || 0)) * 1.12;
    const yoys = monthlyRev.map((d) => d.yoy).filter((v) => v !== null && Number.isFinite(v));
    const minYoy = Math.min(-20, ...(yoys.length ? yoys : [0]));
    const maxYoy = Math.max(30, ...(yoys.length ? yoys : [20]));
    const yoySpan = Math.max(10, maxYoy - minYoy);
    const step = pw / monthlyRev.length;
    const bw = Math.max(6, step * 0.56);

    let out = `<line x1="${padL}" y1="${padT + ph}" x2="${padL + pw}" y2="${padT + ph}" stroke="#334155" />`;
    out += `<text x="${padL - 6}" y="${padT + 8}" text-anchor="end" fill="#7dd3fc" font-size="10">${esc(fmtRevKToYi(maxRev))}</text>`;
    out += `<text x="${padL + pw + 6}" y="${padT + 8}" text-anchor="start" fill="#fbbf24" font-size="10">+${maxYoy.toFixed(0)}%</text>`;
    out += `<text x="${padL + pw + 6}" y="${padT + ph}" text-anchor="start" fill="#fbbf24" font-size="10">${minYoy.toFixed(0)}%</text>`;

    // YoY zero line
    const y0 = padT + ((maxYoy - 0) / yoySpan) * ph;
    if (y0 >= padT && y0 <= padT + ph) {
      out += `<line x1="${padL}" y1="${y0.toFixed(1)}" x2="${padL + pw}" y2="${y0.toFixed(1)}" stroke="#f59e0b" stroke-dasharray="3 3" stroke-opacity="0.45" />`;
    }

    const pts = [];
    monthlyRev.forEach((d, i) => {
      const h = ((d.revK || 0) / maxRev) * ph;
      const x = padL + i * step + (step - bw) / 2;
      const y = padT + ph - h;
      out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="2" fill="#38bdf8" fill-opacity="0.55"><title>${esc(d.ym)} 營收 ${esc(fmtRevKToYi(d.revK))}｜YoY ${esc(fmtSignedPct(d.yoy, 1))}</title></rect>`;
      if (d.yoy !== null && Number.isFinite(d.yoy)) {
        const py = padT + ((maxYoy - d.yoy) / yoySpan) * ph;
        pts.push(`${(x + bw / 2).toFixed(1)},${py.toFixed(1)}`);
      }
      if (i === 0 || i === monthlyRev.length - 1 || i % 4 === 0) {
        out += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9">${esc(d.ym.slice(2))}</text>`;
      }
    });
    if (pts.length >= 2) {
      out += `<polyline fill="none" stroke="#fbbf24" stroke-width="2" points="${pts.join(" ")}" />`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800">${out}</svg>`;
  }

  function buildQuarterMarginsSvg(quarters) {
    if (!quarters || quarters.length === 0) return `<div class="text-slate-500 text-xs py-6 text-center">無季報資料</div>`;
    const W = 760;
    const H = 200;
    const padL = 48;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const allPcts = [];
    quarters.forEach((q) => {
      if (q.gm !== null) allPcts.push(q.gm);
      if (q.om !== null) allPcts.push(q.om);
      if (q.nm !== null) allPcts.push(q.nm);
    });
    if (allPcts.length === 0) return `<div class="text-slate-500 text-xs py-6 text-center">無三率資料</div>`;
    const minP = Math.min(0, ...allPcts) - 5;
    const maxP = Math.max(15, ...allPcts) + 5;
    const span = Math.max(10, maxP - minP);
    const step = pw / Math.max(1, quarters.length - 1);
    const yPx = (v) => padT + ((maxP - v) / span) * ph;

    let out = `<line x1="${padL}" y1="${yPx(0).toFixed(1)}" x2="${padL + pw}" y2="${yPx(0).toFixed(1)}" stroke="#475569" stroke-dasharray="3 3" />`;
    out += `<text x="${padL - 6}" y="${padT + 8}" text-anchor="end" fill="#94a3b8" font-size="10">${maxP.toFixed(0)}%</text>`;
    out += `<text x="${padL - 6}" y="${padT + ph}" text-anchor="end" fill="#94a3b8" font-size="10">${minP.toFixed(0)}%</text>`;

    const seriesCfg = [
      ["gm", "#38bdf8", "毛利率"],
      ["om", "#fbbf24", "營益率"],
      ["nm", "#f43f5e", "淨利率"],
    ];
    for (const [key, color, label] of seriesCfg) {
      const pts = [];
      quarters.forEach((q, i) => {
        if (q[key] === null || !Number.isFinite(q[key])) return;
        const x = quarters.length === 1 ? padL + pw / 2 : padL + i * step;
        const y = yPx(q[key]);
        pts.push({ x, y, v: q[key], p: q.period });
      });
      if (pts.length >= 2) {
        out += `<polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}" />`;
      }
      pts.forEach((p) => {
        out += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="${color}"><title>${esc(p.p)} ${label}: ${p.v.toFixed(2)}%</title></circle>`;
      });
    }
    quarters.forEach((q, i) => {
      const x = quarters.length === 1 ? padL + pw / 2 : padL + i * step;
      out += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="9.5">${esc(q.period.slice(2))}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800">${out}</svg>`;
  }

  function getStockPriceSeries(code) {
    if (app._stockPriceCache.has(code)) return app._stockPriceCache.get(code);
    const st = app.flow?.stocks?.[code];
    if (!st || !Array.isArray(st.ch) || !st.cl) {
      app._stockPriceCache.set(code, null);
      return null;
    }
    const n = st.ch.length;
    const closes = new Array(n).fill(0);
    closes[n - 1] = st.cl / 100;
    for (let i = n - 2; i >= 0; i--) {
      closes[i] = closes[i + 1] - (st.ch[i + 1] || 0) / 100;
    }
    const pcts = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const ch = (st.ch[i] || 0) / 100;
      const prev = closes[i] - ch;
      pcts[i] = prev > 0 ? (ch / prev) * 100 : 0;
    }
    const res = { closes, pcts };
    app._stockPriceCache.set(code, res);
    return res;
  }

  function getStockDailyPctSeries(code) {
    if (app._stockPctCache.has(code)) return app._stockPctCache.get(code);
    const ps = getStockPriceSeries(code);
    const pcts = ps ? ps.pcts : null;
    app._stockPctCache.set(code, pcts);
    return pcts;
  }

  function calcStockRet5(code, idx) {
    const st = app.flow?.stocks?.[code];
    const ps = getStockPriceSeries(code);
    if (!st || !ps || idx < 0) return 0;
    const start5 = Math.max(0, idx - 4);
    const prevBase = ps.closes[start5] - (st.ch[start5] || 0) / 100;
    return prevBase > 0 ? ((ps.closes[idx] - prevBase) / prevBase) * 100 : 0;
  }

  function calcStockRolling5(st, inv, idx) {
    if (!st || idx < 0) return 0;
    const s = Math.max(0, idx - 4);
    let sum = 0;
    for (let i = s; i <= idx; i++) sum += stockValAt(st, inv, i);
    return sum;
  }

  function calcStockHeatMetrics(code, idx) {
    const st = app.flow?.stocks?.[code];
    const ps = getStockPriceSeries(code);
    if (!st) return null;
    const tv1 = st.tv?.[idx] || 0;
    const pStart = Math.max(0, idx - 5);
    const pEnd = idx - 1;
    let pSum = 0;
    let pCnt = 0;
    for (let i = pStart; i <= pEnd; i++) {
      pSum += st.tv?.[i] || 0;
      pCnt++;
    }
    const avg5Tv = pCnt > 0 ? pSum / pCnt : 0;
    const heatPct = avg5Tv > 0 ? ((tv1 / avg5Tv) - 1) * 100 : 0;
    const mktTv = app.flow?.market?.[idx]?.[4] || 0;
    const sharePct = mktTv > 0 ? (tv1 / mktTv) * 100 : 0;
    const pct1 = ps ? ps.pcts[idx] || 0 : 0;
    const ret5 = calcStockRet5(code, idx);
    const close = ps ? ps.closes[idx] || 0 : 0;

    // Prior day coordinates for movement trail
    let prevHeatPct = null;
    let prevPct1 = null;
    if (idx >= 2) {
      const pIdx = idx - 1;
      const ptv = st.tv?.[pIdx] || 0;
      let ppSum = 0;
      let ppCnt = 0;
      for (let i = Math.max(0, pIdx - 5); i <= pIdx - 1; i++) {
        ppSum += st.tv?.[i] || 0;
        ppCnt++;
      }
      const pAvg = ppCnt > 0 ? ppSum / ppCnt : 0;
      if (pAvg > 0) {
        prevHeatPct = ((ptv / pAvg) - 1) * 100;
        prevPct1 = ps ? ps.pcts[pIdx] || 0 : 0;
      }
    }
    return { tv1, avg5Tv, heatPct, sharePct, pct1, ret5, close, prevHeatPct, prevPct1 };
  }

  function getStockDayRanks(asOf, inv) {
    const cacheKey = `${asOf}|${inv}`;
    if (app._stockDayRankCache.has(cacheKey)) return app._stockDayRankCache.get(cacheKey);
    const rows = [];
    for (const [code, st] of Object.entries(app.flow?.stocks || {})) {
      if (!app.companyByCode.has(code)) continue;
      const net5 = calcStockRolling5(st, inv, asOf);
      const tv1 = st.tv?.[asOf] || 0;
      rows.push({ code, net5, tv1 });
    }
    const inflowRank = new Map();
    rows
      .filter((r) => r.net5 > 0)
      .sort((a, b) => b.net5 - a.net5)
      .forEach((r, i) => inflowRank.set(r.code, i + 1));
    const outflowRank = new Map();
    rows
      .filter((r) => r.net5 < 0)
      .sort((a, b) => a.net5 - b.net5)
      .forEach((r, i) => outflowRank.set(r.code, i + 1));
    const tvRank = new Map();
    rows
      .filter((r) => r.tv1 > 0)
      .sort((a, b) => b.tv1 - a.tv1)
      .forEach((r, i) => tvRank.set(r.code, i + 1));
    const res = { inflowRank, outflowRank, tvRank };
    app._stockDayRankCache.set(cacheKey, res);
    return res;
  }

  function computeStockSignals(asOf) {
    if (app._stockSignalCache.has(asOf)) return app._stockSignalCache.get(asOf);
    const bothBuy = [];
    const bothSell = [];
    const streakForeignBuy = [];
    const streakForeignSell = [];
    const streakTrustBuy = [];
    const streakTrustSell = [];
    const heatSurge = [];

    let topTotalBuy = null, topTotalSell = null;
    let topForBuy = null, topForSell = null;
    let topTruBuy = null, topTruSell = null;

    for (const [code, st] of Object.entries(app.flow?.stocks || {})) {
      const comp = app.companyByCode.get(code);
      if (!comp) continue;
      const name = comp.n;

      const f1 = stockValAt(st, "foreign", asOf);
      const t1 = stockValAt(st, "trust", asOf);
      const n5 = calcStockRolling5(st, "total", asOf);
      const f5 = calcStockRolling5(st, "foreign", asOf);
      const t5 = calcStockRolling5(st, "trust", asOf);

      if (!topTotalBuy || n5 > topTotalBuy.val) topTotalBuy = { code, name, val: n5 };
      if (!topTotalSell || n5 < topTotalSell.val) topTotalSell = { code, name, val: n5 };
      if (!topForBuy || f5 > topForBuy.val) topForBuy = { code, name, val: f5 };
      if (!topForSell || f5 < topForSell.val) topForSell = { code, name, val: f5 };
      if (!topTruBuy || t5 > topTruBuy.val) topTruBuy = { code, name, val: t5 };
      if (!topTruSell || t5 < topTruSell.val) topTruSell = { code, name, val: t5 };

      // Foreign + Trust resonance on both today & 5D
      if (f1 > 0 && t1 > 0 && f5 > 0 && t5 > 0 && f5 + t5 >= 10000) {
        bothBuy.push({ code, name, f1, t1, f5, t5, sum5: f5 + t5 });
      } else if (f1 < 0 && t1 < 0 && f5 < 0 && t5 < 0 && f5 + t5 <= -10000) {
        bothSell.push({ code, name, f1, t1, f5, t5, sum5: f5 + t5 });
      }

      // Consecutive buy/sell streaks (>= 5 days)
      const fSeries = [];
      const tSeries = [];
      for (let i = 0; i <= asOf; i++) {
        fSeries.push(stockValAt(st, "foreign", i));
        tSeries.push(stockValAt(st, "trust", i));
      }
      const fStr = computeStreak(fSeries, asOf);
      if (fStr.days >= 5) {
        if (fStr.dir > 0) streakForeignBuy.push({ code, name, days: fStr.days, val5: f5 });
        else streakForeignSell.push({ code, name, days: fStr.days, val5: f5 });
      }
      const tStr = computeStreak(tSeries, asOf);
      if (tStr.days >= 5) {
        if (tStr.dir > 0) streakTrustBuy.push({ code, name, days: tStr.days, val5: t5 });
        else streakTrustSell.push({ code, name, days: tStr.days, val5: t5 });
      }

      // Turnover heat surge (>= 10億 turnover, >= +40% heat, positive day return)
      const hm = calcStockHeatMetrics(code, asOf);
      if (hm && hm.tv1 >= 100000 && hm.heatPct >= 40 && hm.pct1 > 0) {
        heatSurge.push({ code, name, tv1: hm.tv1, heatPct: hm.heatPct, pct1: hm.pct1 });
      }
    }

    bothBuy.sort((a, b) => b.sum5 - a.sum5);
    bothSell.sort((a, b) => a.sum5 - b.sum5);
    streakForeignBuy.sort((a, b) => b.val5 - a.val5);
    streakForeignSell.sort((a, b) => a.val5 - b.val5);
    streakTrustBuy.sort((a, b) => b.val5 - a.val5);
    streakTrustSell.sort((a, b) => a.val5 - b.val5);
    heatSurge.sort((a, b) => b.heatPct - a.heatPct);

    // Flatten headline ticker items for quick rotation
    const flat = [];
    if (bothBuy[0]) {
      const b = bothBuy[0];
      flat.push({
        tag: "土洋同買",
        tone: "text-rose-300",
        text: `外資＋投信同步買超：${b.name}(${b.code}) 近5日外資 ${fmtYi(b.f5, 1, true)}、投信 ${fmtYi(b.t5, 1, true)}`,
        jump: `stock|total|inflow|${b.code}`,
      });
    }
    if (topForBuy && topForBuy.val > 0) {
      flat.push({
        tag: "外資買超 #1",
        tone: "text-rose-300",
        text: `外資近 5 日買超第 1 名：${topForBuy.name}(${topForBuy.code}) ${fmtYi(topForBuy.val, 2, true)}`,
        jump: `stock|foreign|both|${topForBuy.code}`,
      });
    }
    if (topTruBuy && topTruBuy.val > 0) {
      flat.push({
        tag: "投信買超 #1",
        tone: "text-amber-300",
        text: `投信近 5 日買超第 1 名：${topTruBuy.name}(${topTruBuy.code}) ${fmtYi(topTruBuy.val, 2, true)}`,
        jump: `stock|trust|both|${topTruBuy.code}`,
      });
    }
    if (streakForeignBuy[0]) {
      const s = streakForeignBuy[0];
      flat.push({
        tag: `外資連買${s.days}日`,
        tone: "text-rose-300",
        text: `外資連續 ${s.days} 日買超：${s.name}(${s.code}) 近5日 ${fmtYi(s.val5, 1, true)}`,
        jump: `stock|foreign|inflow|${s.code}`,
      });
    }
    if (streakTrustBuy[0]) {
      const s = streakTrustBuy[0];
      flat.push({
        tag: `投信連買${s.days}日`,
        tone: "text-amber-300",
        text: `投信連續 ${s.days} 日買超：${s.name}(${s.code}) 近5日 ${fmtYi(s.val5, 1, true)}`,
        jump: `stock|trust|inflow|${s.code}`,
      });
    }
    if (topForSell && topForSell.val < 0) {
      flat.push({
        tag: "外資賣超 #1",
        tone: "text-emerald-300",
        text: `外資近 5 日賣超第 1 名：${topForSell.name}(${topForSell.code}) ${fmtYi(topForSell.val, 2, true)}`,
        jump: `stock|foreign|both|${topForSell.code}`,
      });
    }
    if (heatSurge[0]) {
      const h = heatSurge[0];
      flat.push({
        tag: "爆量增溫",
        tone: "text-sky-300",
        text: `成交急增溫：${h.name}(${h.code}) 成交 ${fmtYi(h.tv1, 1, false)}（增溫 +${h.heatPct.toFixed(0)}%、當日 ${fmtSignedPct(h.pct1, 2)}）`,
        jump: `heat|total|both|${h.code}`,
      });
    }

    const res = {
      bothBuy: bothBuy.slice(0, 5),
      bothSell: bothSell.slice(0, 4),
      leaders: { topTotalBuy, topTotalSell, topForBuy, topForSell, topTruBuy, topTruSell },
      streakForeignBuy: streakForeignBuy.slice(0, 4),
      streakForeignSell: streakForeignSell.slice(0, 4),
      streakTrustBuy: streakTrustBuy.slice(0, 4),
      streakTrustSell: streakTrustSell.slice(0, 4),
      heatSurge: heatSurge.slice(0, 4),
      flat,
    };
    app._stockSignalCache.set(asOf, res);
    return res;
  }

  function buildStockFlowBubbleSvg(items, opts) {
    const { dir, inv, dates, asOf, selectedCode } = opts;
    const W = 780;
    const H = 480;
    const padL = 56;
    const padR = 26;
    const padT = 30;
    const padB = 42;
    const pw = W - padL - padR;
    const ph = H - padT - padB;

    const trans = (v) => {
      if (app.flowScale === "linear") return v;
      const s = v < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(v), 0.62);
    };

    const allX = [];
    const allY = [];
    for (const d of items) {
      allX.push(trans(d.net5 / 10000));
      allY.push(trans(d.delta5 / 10000));
      if (app.flowShowTrails && d.prevNet5 !== null && d.prevDelta5 !== null) {
        allX.push(trans(d.prevNet5 / 10000));
        allY.push(trans(d.prevDelta5 / 10000));
      }
    }

    // Smart X-domain: full-canvas expansion in single-direction modes (fixes MoneyFlow's 50% blank canvas!)
    let minX, maxX;
    if (dir === "inflow") {
      const mx = Math.max(1.2, ...allX.map((v) => Math.max(0, v))) * 1.15;
      minX = -mx * 0.04;
      maxX = mx;
    } else if (dir === "outflow") {
      const mx = Math.max(1.2, ...allX.map((v) => Math.max(0, -v))) * 1.15;
      minX = -mx;
      maxX = mx * 0.04;
    } else {
      const mx = Math.max(1.2, ...allX.map((v) => Math.abs(v))) * 1.16;
      minX = -mx;
      maxX = mx;
    }
    const maxAbsY = Math.max(0.8, ...allY.map((v) => Math.abs(v))) * 1.2;
    const maxAbsNet5 = Math.max(1, ...items.map((d) => Math.abs(d.net5)));

    const xToPx = (yi) => padL + ((trans(yi) - minX) / (maxX - minX)) * pw;
    const yToPx = (yi) => padT + ((maxAbsY - trans(yi)) / (2 * maxAbsY)) * ph;
    const zx = Math.max(padL, Math.min(padL + pw, xToPx(0)));
    const zy = yToPx(0);

    const defs = `
      <defs>
        <filter id="glow-rose" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#fb7185" flood-opacity="0.7" />
        </filter>
        <filter id="glow-emerald" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#34d399" flood-opacity="0.7" />
        </filter>
        <marker id="sf-arr-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#fda4af" fill-opacity="0.8" /></marker>
        <marker id="sf-arr-dn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#6ee7b7" fill-opacity="0.8" /></marker>
        <marker id="sf-arr-sel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ffffff" /></marker>
      </defs>`;

    // Quadrant shading & labels adapted to direction mode
    let zones = "";
    if (dir === "inflow") {
      zones = `
        <rect x="${padL}" y="${padT}" width="${pw}" height="${zy - padT}" fill="rgba(244,63,94,0.065)" />
        <rect x="${padL}" y="${zy}" width="${pw}" height="${padT + ph - zy}" fill="rgba(245,158,11,0.045)" />
        <text x="${padL + pw - 10}" y="${padT + 18}" text-anchor="end" fill="#fda4af" font-size="11.5" font-weight="700" opacity="0.9">🔴 流入增強（買超加速）</text>
        <text x="${padL + pw - 10}" y="${padT + ph - 10}" text-anchor="end" fill="#fcd34d" font-size="11.5" font-weight="700" opacity="0.85">🟠 流入放緩（買超趨緩）</text>`;
    } else if (dir === "outflow") {
      zones = `
        <rect x="${padL}" y="${padT}" width="${pw}" height="${zy - padT}" fill="rgba(56,189,248,0.055)" />
        <rect x="${padL}" y="${zy}" width="${pw}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.065)" />
        <text x="${padL + 10}" y="${padT + 18}" text-anchor="start" fill="#7dd3fc" font-size="11.5" font-weight="700" opacity="0.9">🔵 流出收斂（賣壓減輕）</text>
        <text x="${padL + 10}" y="${padT + ph - 10}" text-anchor="start" fill="#6ee7b7" font-size="11.5" font-weight="700" opacity="0.85">🟢 流出擴大（賣壓加速）</text>`;
    } else {
      zones = `
        <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.065)" />
        <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(245,158,11,0.045)" />
        <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(56,189,248,0.055)" />
        <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.06)" />
        <text x="${padL + pw - 8}" y="${padT + 18}" text-anchor="end" fill="#fda4af" font-size="11" font-weight="700" opacity="0.9">流入增強</text>
        <text x="${padL + pw - 8}" y="${padT + ph - 9}" text-anchor="end" fill="#fcd34d" font-size="11" font-weight="700" opacity="0.85">流入放緩</text>
        <text x="${padL + 8}" y="${padT + 18}" text-anchor="start" fill="#7dd3fc" font-size="11" font-weight="700" opacity="0.85">流出收斂</text>
        <text x="${padL + 8}" y="${padT + ph - 9}" text-anchor="start" fill="#6ee7b7" font-size="11" font-weight="700" opacity="0.85">流出擴大</text>`;
    }

    const mmdd = (dates[asOf] || "").slice(5).replace("-", ".");
    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      ${dir === "both" ? `<line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />` : ""}
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL + pw - 12}" y="${padT + 46}" text-anchor="end" fill="#cbd5e1" font-size="24" font-weight="800" opacity="0.16" font-family="monospace">${esc(mmdd)}</text>
      <text x="${padL + pw / 2}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">${dir === "inflow" ? `近 5 日 ${esc(INV_LABELS[inv])}淨流入金額（億元）→` : dir === "outflow" ? `← 近 5 日 ${esc(INV_LABELS[inv])}淨流出金額（億元）` : `← 近 5 日淨流出 ｜ ${esc(INV_LABELS[inv])}近 5 日累計淨額（億元）｜ 近 5 日淨流入 →`}</text>
      <text x="16" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="11" transform="rotate(-90 16 ${padT + ph / 2})">近 5 日淨額較前日增減（億元）↑</text>`;

    // Identify #1 inflow & #1 outflow leaders for outer highlight halos
    let topInCode = null, topOutCode = null;
    for (const d of items) {
      if (d.net5 > 0 && (!topInCode || d.net5 > items.find((x) => x.code === topInCode).net5)) topInCode = d.code;
      if (d.net5 < 0 && (!topOutCode || d.net5 < items.find((x) => x.code === topOutCode).net5)) topOutCode = d.code;
    }

    // Precompute positions + light label collision avoidance
    const nodes = items.map((d) => {
      const cx = xToPx(d.net5 / 10000);
      const cy = yToPx(d.delta5 / 10000);
      const r = 13 + Math.sqrt(Math.abs(d.net5) / maxAbsNet5) * 23;
      return { d, cx, cy, r };
    });

    // Sort large-first so small bubbles stay clickable on top, selected drawn last
    nodes.sort((a, b) => {
      if (a.d.code === selectedCode) return 1;
      if (b.d.code === selectedCode) return -1;
      return b.r - a.r;
    });

    // Compute label anchor positions with deterministic vertical repulsion for outer labels
    const outerLabels = [];
    for (const n of nodes) {
      if (n.r < 21) {
        const ly = n.cy - n.r - 5 > padT + 14 ? n.cy - n.r - 5 : n.cy + n.r + 12;
        outerLabels.push({ code: n.d.code, x: n.cx, y: ly, r: n.r, isSel: n.d.code === selectedCode });
      }
    }
    for (let iter = 0; iter < 6; iter++) {
      for (let i = 0; i < outerLabels.length; i++) {
        for (let j = i + 1; j < outerLabels.length; j++) {
          const a = outerLabels[i], b = outerLabels[j];
          if (Math.abs(a.x - b.x) < 56 && Math.abs(a.y - b.y) < 14) {
            const push = (14 - Math.abs(a.y - b.y)) / 2 + 0.5;
            if (a.y <= b.y) { a.y -= push; b.y += push; }
            else { a.y += push; b.y -= push; }
            a.y = Math.max(padT + 12, Math.min(padT + ph - 6, a.y));
            b.y = Math.max(padT + 12, Math.min(padT + ph - 6, b.y));
          }
        }
      }
    }
    const outerLabelByCode = new Map(outerLabels.map((l) => [l.code, l]));

    let trailsSvg = "";
    let circlesSvg = "";
    let labelsSvg = "";

    for (const { d, cx, cy, r } of nodes) {
      const isSel = d.code === selectedCode;
      const isTopIn = d.code === topInCode;
      const isTopOut = d.code === topOutCode;
      const fillCol = d.ret5 > 0.05 ? "#e11d48" : d.ret5 < -0.05 ? "#059669" : "#475569";
      const strokeCol = isSel ? "#ffffff" : d.ret5 > 0.05 ? "#fda4af" : d.ret5 < -0.05 ? "#6ee7b7" : "#94a3b8";

      // Yesterday -> Today trail arrow
      if (app.flowShowTrails && d.prevNet5 !== null && d.prevDelta5 !== null) {
        const px0 = xToPx(d.prevNet5 / 10000);
        const py0 = yToPx(d.prevDelta5 / 10000);
        const dist = Math.hypot(cx - px0, cy - py0);
        if (dist > r + 6) {
          const ux = (cx - px0) / dist;
          const uy = (cy - py0) / dist;
          const ex = cx - ux * (r + 3);
          const ey = cy - uy * (r + 3);
          const tCol = isSel ? "#ffffff" : d.net5 >= 0 ? "#fda4af" : "#6ee7b7";
          const mk = isSel ? "url(#sf-arr-sel)" : d.net5 >= 0 ? "url(#sf-arr-up)" : "url(#sf-arr-dn)";
          trailsSvg += `<circle cx="${px0.toFixed(1)}" cy="${py0.toFixed(1)}" r="${isSel ? 3.2 : 2.3}" fill="#0f172a" stroke="${tCol}" stroke-width="1.3" opacity="${isSel ? 0.95 : 0.45}" />`;
          trailsSvg += `<line x1="${px0.toFixed(1)}" y1="${py0.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${tCol}" stroke-width="${isSel ? 2.1 : 1.25}" stroke-dasharray="${isSel ? "none" : "3 3"}" opacity="${isSel ? 0.95 : 0.42}" marker-end="${mk}" />`;
        }
      }

      // Leader halo ring
      if (isTopIn || isTopOut) {
        const hCol = isTopIn ? "#fb7185" : "#34d399";
        const flt = isTopIn ? "url(#glow-rose)" : "url(#glow-emerald)";
        circlesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 4.5).toFixed(1)}" fill="none" stroke="${hCol}" stroke-width="1.5" stroke-opacity="0.7" filter="${flt}" style="pointer-events:none" />`;
      }

      circlesSvg += `<circle class="bubble-node" data-stock-bubble="${esc(d.code)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fillCol}" fill-opacity="${isSel ? 0.88 : 0.68}" stroke="${strokeCol}" stroke-width="${isSel ? 2.8 : 1.3}" />`;

      const shortName = d.name.length > 5 ? d.name.slice(0, 5) : d.name;
      const pctTxt = `${d.ret5 > 0 ? "+" : ""}${d.ret5.toFixed(1)}%`;
      const amtTxt = fmtYi(d.net5, 1, true);
      if (r >= 21) {
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${(cy - 2).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="${r >= 29 ? "11.5" : "10"}" font-weight="800" style="pointer-events:none;text-shadow:0 1px 3px rgba(2,6,23,0.9)">${esc(shortName)}</text>`;
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${(cy + 10.5).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700" font-family="monospace" style="pointer-events:none;text-shadow:0 1px 3px rgba(2,6,23,0.9)">${esc(pctTxt)}</text>`;
        if (isSel || isTopIn || isTopOut || r >= 27) {
          const ay = cy + r + 11 < padT + ph - 4 ? cy + r + 11 : cy - r - 5;
          labelsSvg += `<text x="${cx.toFixed(1)}" y="${ay.toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="700" font-family="monospace" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(amtTxt)}</text>`;
        }
      } else {
        const ol = outerLabelByCode.get(d.code);
        const ly = ol ? ol.y : cy - r - 4;
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${isSel ? "#ffffff" : "#e2e8f0"}" font-size="${isSel ? "11" : "9.5"}" font-weight="${isSel ? "800" : "600"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(shortName)} ${esc(pctTxt)}</text>`;
      }
    }

    return `<svg id="stock-flow-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${defs}${zones}${axes}${trailsSvg}${circlesSvg}${labelsSvg}</svg>`;
  }

  function buildTurnoverHeatBubbleSvg(items, opts) {
    const { dates, asOf, selectedCode } = opts;
    const W = 780;
    const H = 480;
    const padL = 56;
    const padR = 26;
    const padT = 30;
    const padB = 42;
    const pw = W - padL - padR;
    const ph = H - padT - padB;

    const clampX = (v) => Math.max(-95, Math.min(350, v));
    const clampY = (v) => Math.max(-10.5, Math.min(10.5, v));
    const transX = (v) => {
      const c = clampX(v);
      if (app.flowScale === "linear") return c;
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), 0.68);
    };
    const transY = (v) => {
      const c = clampY(v);
      if (app.flowScale === "linear") return c;
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), 0.78);
    };

    const allX = [];
    const allY = [];
    for (const d of items) {
      allX.push(transX(d.heatPct));
      allY.push(transY(d.pct1));
      if (app.flowShowTrails && d.prevHeatPct !== null && d.prevPct1 !== null) {
        allX.push(transX(d.prevHeatPct));
        allY.push(transY(d.prevPct1));
      }
    }
    const maxPosX = Math.max(8, ...allX.map((v) => Math.max(0, v))) * 1.15;
    const maxNegX = Math.max(8, ...allX.map((v) => Math.max(0, -v))) * 1.15;
    const maxAbsY = Math.max(2.2, ...allY.map((v) => Math.abs(v))) * 1.18;
    const maxTv = Math.max(1, ...items.map((d) => d.tv1));

    const xToPx = (v) => padL + ((transX(v) + maxNegX) / (maxPosX + maxNegX)) * pw;
    const yToPx = (v) => padT + ((maxAbsY - transY(v)) / (2 * maxAbsY)) * ph;
    const zx = xToPx(0);
    const zy = yToPx(0);

    const defs = `
      <defs>
        <marker id="ht-arr-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#fda4af" fill-opacity="0.8" /></marker>
        <marker id="ht-arr-dn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#6ee7b7" fill-opacity="0.8" /></marker>
        <marker id="ht-arr-sel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ffffff" /></marker>
      </defs>`;

    const zones = `
      <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.07)" />
      <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(56,189,248,0.055)" />
      <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(245,158,11,0.05)" />
      <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.055)" />
      <text x="${padL + pw - 8}" y="${padT + 18}" text-anchor="end" fill="#fda4af" font-size="11" font-weight="700" opacity="0.9">🔴 上漲・增溫（帶量上攻）</text>
      <text x="${padL + pw - 8}" y="${padT + ph - 9}" text-anchor="end" fill="#7dd3fc" font-size="11" font-weight="700" opacity="0.85">🔵 下跌・增溫（爆量下殺／換手）</text>
      <text x="${padL + 8}" y="${padT + 18}" text-anchor="start" fill="#fcd34d" font-size="11" font-weight="700" opacity="0.85">🟠 上漲・降溫（量縮緩漲）</text>
      <text x="${padL + 8}" y="${padT + ph - 9}" text-anchor="start" fill="#6ee7b7" font-size="11" font-weight="700" opacity="0.85">🟢 下跌・降溫（量縮走弱）</text>`;

    const mmdd = (dates[asOf] || "").slice(5).replace("-", ".");
    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      <line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL + pw - 12}" y="${padT + 46}" text-anchor="end" fill="#cbd5e1" font-size="24" font-weight="800" opacity="0.16" font-family="monospace">${esc(mmdd)}</text>
      <text x="${padL + pw / 2}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">← 成交降溫 ｜ 成交增溫幅（當日 vs 前5日均量 %）｜ 成交增溫 →</text>
      <text x="16" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="11" transform="rotate(-90 16 ${padT + ph / 2})">當日股價漲跌幅 (%) ↑</text>`;

    const nodes = items.map((d) => {
      const cx = xToPx(d.heatPct);
      const cy = yToPx(d.pct1);
      const r = 13 + Math.sqrt(d.tv1 / maxTv) * 24;
      return { d, cx, cy, r };
    });
    nodes.sort((a, b) => {
      if (a.d.code === selectedCode) return 1;
      if (b.d.code === selectedCode) return -1;
      return b.r - a.r;
    });

    const outerLabels = [];
    for (const n of nodes) {
      if (n.r < 21) {
        const ly = n.cy - n.r - 5 > padT + 14 ? n.cy - n.r - 5 : n.cy + n.r + 12;
        outerLabels.push({ code: n.d.code, x: n.cx, y: ly });
      }
    }
    for (let iter = 0; iter < 6; iter++) {
      for (let i = 0; i < outerLabels.length; i++) {
        for (let j = i + 1; j < outerLabels.length; j++) {
          const a = outerLabels[i], b = outerLabels[j];
          if (Math.abs(a.x - b.x) < 56 && Math.abs(a.y - b.y) < 14) {
            const push = (14 - Math.abs(a.y - b.y)) / 2 + 0.5;
            if (a.y <= b.y) { a.y -= push; b.y += push; }
            else { a.y += push; b.y -= push; }
            a.y = Math.max(padT + 12, Math.min(padT + ph - 6, a.y));
            b.y = Math.max(padT + 12, Math.min(padT + ph - 6, b.y));
          }
        }
      }
    }
    const outerLabelByCode = new Map(outerLabels.map((l) => [l.code, l]));

    let trailsSvg = "";
    let circlesSvg = "";
    let labelsSvg = "";
    for (const { d, cx, cy, r } of nodes) {
      const isSel = d.code === selectedCode;
      // Consistent 1D color encoding matching Y-axis (fixes MoneyFlow's 1D vs 5D mismatch!)
      const fillCol = d.pct1 > 0.05 ? "#e11d48" : d.pct1 < -0.05 ? "#059669" : "#475569";
      const strokeCol = isSel ? "#ffffff" : d.pct1 > 0.05 ? "#fda4af" : d.pct1 < -0.05 ? "#6ee7b7" : "#94a3b8";

      if (app.flowShowTrails && d.prevHeatPct !== null && d.prevPct1 !== null) {
        const px0 = xToPx(d.prevHeatPct);
        const py0 = yToPx(d.prevPct1);
        const dist = Math.hypot(cx - px0, cy - py0);
        if (dist > r + 6) {
          const ux = (cx - px0) / dist;
          const uy = (cy - py0) / dist;
          const ex = cx - ux * (r + 3);
          const ey = cy - uy * (r + 3);
          const tCol = isSel ? "#ffffff" : d.pct1 >= 0 ? "#fda4af" : "#6ee7b7";
          const mk = isSel ? "url(#ht-arr-sel)" : d.pct1 >= 0 ? "url(#ht-arr-up)" : "url(#ht-arr-dn)";
          trailsSvg += `<circle cx="${px0.toFixed(1)}" cy="${py0.toFixed(1)}" r="${isSel ? 3.2 : 2.2}" fill="#0f172a" stroke="${tCol}" stroke-width="1.3" opacity="${isSel ? 0.95 : 0.42}" />`;
          trailsSvg += `<line x1="${px0.toFixed(1)}" y1="${py0.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${tCol}" stroke-width="${isSel ? 2.1 : 1.2}" stroke-dasharray="${isSel ? "none" : "3 3"}" opacity="${isSel ? 0.95 : 0.4}" marker-end="${mk}" />`;
        }
      }

      circlesSvg += `<circle class="bubble-node" data-heat-bubble="${esc(d.code)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fillCol}" fill-opacity="${isSel ? 0.88 : 0.66}" stroke="${strokeCol}" stroke-width="${isSel ? 2.8 : 1.3}" />`;

      const shortName = d.name.length > 5 ? d.name.slice(0, 5) : d.name;
      const pctTxt = `${d.pct1 > 0 ? "+" : ""}${d.pct1.toFixed(1)}%`;
      const tvTxt = fmtYi(d.tv1, 1, false);
      if (r >= 21) {
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${(cy - 2).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="${r >= 29 ? "11.5" : "10"}" font-weight="800" style="pointer-events:none;text-shadow:0 1px 3px rgba(2,6,23,0.9)">${esc(shortName)}</text>`;
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${(cy + 10.5).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700" font-family="monospace" style="pointer-events:none;text-shadow:0 1px 3px rgba(2,6,23,0.9)">${esc(pctTxt)}</text>`;
        if (isSel || r >= 27) {
          const ay = cy + r + 11 < padT + ph - 4 ? cy + r + 11 : cy - r - 5;
          labelsSvg += `<text x="${cx.toFixed(1)}" y="${ay.toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="700" font-family="monospace" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(tvTxt)}</text>`;
        }
      } else {
        const ol = outerLabelByCode.get(d.code);
        const ly = ol ? ol.y : cy - r - 4;
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${isSel ? "#ffffff" : "#e2e8f0"}" font-size="${isSel ? "11" : "9.5"}" font-weight="${isSel ? "800" : "600"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(shortName)} ${esc(pctTxt)}</text>`;
      }
    }

    return `<svg id="heat-bubble-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${defs}${zones}${axes}${trailsSvg}${circlesSvg}${labelsSvg}</svg>`;
  }

  function getIntradaySectorBaseline(scope, key, tradeDate, pureOnly = false, megaSet = null) {
    const dates = app.flow?.dates || [];
    const n = dates.length;
    if (n === 0) return { avg20Share: 0, prevShare: 0, prevRelPct: 0, prevWtd: 0, prevUpRatio: 50, prevDate: "" };
    const mktTv = app.flow.market.map((r) => r[4] || 0);
    const prevIdx = tradeDate && tradeDate === dates[n - 1] ? Math.max(0, n - 2) : n - 1;
    const prevDate = dates[prevIdx] || "";

    let codes = [];
    let shares = new Array(n).fill(0);
    if (scope === "industry") {
      const arr = app.flow.industries?.[key] || [];
      for (let i = 0; i < n; i++) {
        shares[i] = mktTv[i] > 0 && arr[i] ? (arr[i][4] / mktTv[i]) * 100 : 0;
      }
      codes = (app.companiesByInd.get(key) || []).map((c) => c.c);
    } else {
      const th = getResolvedThemes().find((t) => t.id === key);
      const { members } = getThemeFilteredMembers(th, pureOnly, megaSet);
      codes = members.map((m) => m.code);
      const dayTv = new Array(n).fill(0);
      for (const code of codes) {
        const st = app.flow.stocks?.[code];
        if (!st || !Array.isArray(st.tv)) continue;
        for (let i = 0; i < n; i++) dayTv[i] += st.tv[i] || 0;
      }
      for (let i = 0; i < n; i++) {
        shares[i] = mktTv[i] > 0 ? (dayTv[i] / mktTv[i]) * 100 : 0;
      }
    }

    const avg20Share = shares.reduce((a, b) => a + b, 0) / n;
    const prevShare = shares[prevIdx] || 0;
    const prevRelPct = avg20Share > 0 ? ((prevShare / avg20Share) - 1) * 100 : 0;

    let wSum = 0;
    let tvSum = 0;
    let pUp = 0;
    let pTot = 0;
    for (const code of codes) {
      const st = app.flow.stocks?.[code];
      const ch = st?.ch?.[prevIdx] || 0;
      if (st) {
        pTot++;
        if (ch > 0) pUp++;
      }
      const tv = st?.tv?.[prevIdx] || 0;
      if (tv <= 0) continue;
      const pcts = getStockDailyPctSeries(code);
      if (!pcts) continue;
      wSum += tv * pcts[prevIdx];
      tvSum += tv;
    }
    const prevWtd = tvSum > 0 ? Math.round((wSum / tvSum) * 100) / 100 : 0;
    const prevUpRatio = pTot > 0 ? Math.round((pUp / pTot) * 1000) / 10 : 50;
    return {
      avg20Share: Math.round(avg20Share * 100) / 100,
      prevShare: Math.round(prevShare * 100) / 100,
      prevRelPct: Math.round(prevRelPct * 10) / 10,
      prevWtd,
      prevUpRatio,
      prevDate,
    };
  }

  function buildIntradayBubbleSvg(items, yAxisLabel, isDeltaMode, xMode = "wtd") {
    const W = 860;
    const H = 455;
    const padL = 64;
    const padR = 26;
    const padT = 26;
    const padB = 42;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const isBreadth = xMode === "breadth";

    const clampY = (v) => (isDeltaMode ? Math.max(-15, Math.min(15, v)) : Math.max(-120, Math.min(260, v)));
    const transX = (v) => {
      if (isBreadth) return Math.max(-50, Math.min(50, v));
      if (app.intradayScale === "linear") return v;
      const s = v < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(v), 0.72);
    };
    const transY = (v) => {
      const c = clampY(v);
      if (app.intradayScale === "linear") return c;
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), 0.65);
    };

    const allX = [];
    const allY = [];
    for (const d of items) {
      allX.push(transX(d.xVal));
      allY.push(transY(d.yVal));
      if (!isBreadth && app.intradayShowTrails && Array.isArray(d.trail)) {
        for (const p of d.trail) {
          allX.push(transX(p.x));
          allY.push(transY(p.y));
        }
      }
    }
    const maxAbsX = isBreadth ? 54 : Math.max(1.2, ...allX.map((v) => Math.abs(v))) * 1.15;
    const maxAbsY = Math.max(isDeltaMode ? 0.8 : 6, ...allY.map((v) => Math.abs(v))) * 1.18;
    const maxAmt = Math.max(1, ...items.map((d) => d.amount));

    const xToPx = (v) => padL + ((transX(v) + maxAbsX) / (2 * maxAbsX)) * pw;
    const yToPx = (v) => padT + ((maxAbsY - transY(v)) / (2 * maxAbsY)) * ph;
    const zx = xToPx(0);
    const zy = yToPx(0);

    const defs = `
      <defs>
        ${Object.values(INTRA_QUAD_META)
          .map(
            (q) =>
              `<marker id="arr-${q.key}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${q.color}" fill-opacity="0.85" /></marker>`
          )
          .join("")}
        <marker id="arr-sel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ffffff" /></marker>
      </defs>
    `;

    const zones = `
      <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.065)" />
      <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(245,158,11,0.05)" />
      <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(56,189,248,0.055)" />
      <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.05)" />
      <text x="${padL + pw - 8}" y="${padT + 16}" text-anchor="end" fill="#fda4af" font-size="11" font-weight="700" opacity="0.9">${isBreadth ? "🔴 族群齊漲吸金（多數上漲 ＋ 資金湧入）" : "🔴 強勢吸金（資金湧入 ＋ 拉抬上漲）"}</text>
      <text x="${padL + pw - 8}" y="${padT + ph - 8}" text-anchor="end" fill="#fcd34d" font-size="11" font-weight="700" opacity="0.85">${isBreadth ? "🟠 齊漲量縮（族群偏多・量未爆）" : "🟠 量縮上漲（籌碼輕緩漲）"}</text>
      <text x="${padL + 8}" y="${padT + 16}" text-anchor="start" fill="#7dd3fc" font-size="11" font-weight="700" opacity="0.85">${isBreadth ? "🔵 爆量分歧（量增但過半下跌）" : "🔵 爆量承壓（量增換手／殺盤承接）"}</text>
      <text x="${padL + 8}" y="${padT + ph - 8}" text-anchor="start" fill="#6ee7b7" font-size="11" font-weight="700" opacity="0.85">🟢 降溫走弱（量縮走跌・資金撤出）</text>
    `;

    const xTicks = isBreadth
      ? [0, 25, 50, 75, 100]
          .map((p) => {
            const px = xToPx(p - 50);
            return `<text x="${px.toFixed(1)}" y="${padT + ph + 13}" text-anchor="middle" fill="#64748b" font-size="9.5" font-family="monospace">${p}%</text>`;
          })
          .join("")
      : "";

    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      <line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      ${xTicks}
      <text x="${padL + pw / 2}" y="${H - 7}" text-anchor="middle" fill="#94a3b8" font-size="11">${isBreadth ? "← 多數下跌 (0%) ｜ 族群上漲家數比 (基準 50%・不受權值股稀釋) ｜ 全面齊漲 (100%) →" : "← 承壓下跌 ｜ 金額加權漲跌幅 (%) ｜ 拉抬上漲 →"}</text>
      <text x="16" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="11" transform="rotate(-90 16 ${padT + ph / 2})">${esc(yAxisLabel)}</text>
    `;

    const trailSet = new Set(
      [...items]
        .sort((a, b) => b.amount * (1 + Math.abs(b.wtdChange) * 0.25) - a.amount * (1 + Math.abs(a.wtdChange) * 0.25))
        .slice(0, 10)
        .map((d) => d.key)
    );
    if (app.intradaySelectedKey) trailSet.add(app.intradaySelectedKey);

    const majorSet = new Set(
      [...items]
        .sort((a, b) => b.amount + Math.abs(b.yVal) * 1e8 - (a.amount + Math.abs(a.yVal) * 1e8))
        .slice(0, 14)
        .map((d) => d.key)
    );
    if (app.intradaySelectedKey) majorSet.add(app.intradaySelectedKey);

    let trailsSvg = "";
    let circlesSvg = "";
    const labelNodes = [];
    const ordered = [...items].sort((a, b) => {
      if (a.key === app.intradaySelectedKey) return 1;
      if (b.key === app.intradaySelectedKey) return -1;
      return b.amount - a.amount;
    });

    for (const d of ordered) {
      const cx = xToPx(d.xVal);
      const cy = yToPx(d.yVal);
      const r = 8 + Math.sqrt(d.amount / maxAmt) * 24;
      const qm = INTRA_QUAD_META[d.quad];
      const isSel = app.intradaySelectedKey === d.key;

      if (!isBreadth && app.intradayShowTrails && trailSet.has(d.key) && Array.isArray(d.trail) && d.trail.length >= 2) {
        const pts = d.trail.map((p) => ({ px: xToPx(p.x), py: yToPx(p.y) }));
        const p0 = pts[0];
        const pEnd = pts[pts.length - 1];
        const dist = Math.hypot(pEnd.px - p0.px, pEnd.py - p0.py);
        if (dist > 6) {
          const prevPt = pts[pts.length - 2];
          const segDist = Math.hypot(pEnd.px - prevPt.px, pEnd.py - prevPt.py);
          const trim = Math.min(r + 3, segDist * 0.5);
          const endX = segDist > 1 ? pEnd.px - ((pEnd.px - prevPt.px) / segDist) * trim : pEnd.px;
          const endY = segDist > 1 ? pEnd.py - ((pEnd.py - prevPt.py) / segDist) * trim : pEnd.py;
          const polyPts = pts
            .slice(0, -1)
            .map((p) => `${p.px.toFixed(1)},${p.py.toFixed(1)}`)
            .concat([`${endX.toFixed(1)},${endY.toFixed(1)}`])
            .join(" ");
          const strokeCol = isSel ? "#ffffff" : qm.color;
          const op = isSel ? 0.95 : 0.48;
          const sw = isSel ? 2.2 : 1.4;
          const marker = isSel ? "url(#arr-sel)" : `url(#arr-${qm.key})`;
          trailsSvg += `<circle cx="${p0.px.toFixed(1)}" cy="${p0.py.toFixed(1)}" r="${isSel ? 3.5 : 2.6}" fill="#0f172a" stroke="${strokeCol}" stroke-width="${isSel ? 1.8 : 1.2}" opacity="${op}" />`;
          trailsSvg += `<polyline fill="none" stroke="${strokeCol}" stroke-width="${sw}" stroke-dasharray="${isSel ? "none" : "3 3"}" opacity="${op}" points="${polyPts}" marker-end="${marker}" />`;
        }
      }

      circlesSvg += `<circle class="bubble-node" data-intra-bubble-key="${esc(d.key)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${qm.color}" fill-opacity="${isSel ? 0.48 : 0.28}" stroke="${isSel ? "#ffffff" : qm.color}" stroke-width="${isSel ? 2.6 : 1.35}" opacity="${isSel ? 0.98 : 0.78}" />`;

      if (items.length <= 45 || majorSet.has(d.key)) {
        const shortName = d.name.split("·")[0].trim().slice(0, 6);
        const ly = cy - r - 4 > padT + 18 ? cy - r - 4 : cy + r + 11;
        labelNodes.push({
          key: d.key,
          text: shortName,
          cx,
          cy,
          r,
          x: cx,
          y: ly,
          w: Math.max(30, shortName.length * 9.5),
          isSel,
          isMajor: majorSet.has(d.key),
          color: qm.color,
        });
      }
    }

    repelBubbleLabels(labelNodes, {
      minX: padL + 4,
      maxX: padL + pw - 4,
      minY: padT + 26,
      maxY: padT + ph - 16,
    });

    let leadersSvg = "";
    let labelsSvg = "";
    for (const l of labelNodes) {
      const dist = Math.hypot(l.x - l.cx, l.y - 3 - l.cy);
      if (dist > l.r + 12) {
        leadersSvg += `<line x1="${l.cx.toFixed(1)}" y1="${l.cy.toFixed(1)}" x2="${l.x.toFixed(1)}" y2="${(l.y - 3).toFixed(1)}" stroke="${l.isSel ? "#ffffff" : l.color}" stroke-width="0.8" stroke-opacity="${l.isSel ? 0.65 : 0.32}" style="pointer-events:none" />`;
      }
      labelsSvg += `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" fill="${l.isSel ? "#ffffff" : l.isMajor ? "#f1f5f9" : "#cbd5e1"}" font-size="${l.isSel ? "11.5" : l.isMajor ? "10" : "9.2"}" font-weight="${l.isSel ? "800" : l.isMajor ? "700" : "500"}" opacity="${l.isSel || l.isMajor ? "1" : "0.88"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(l.text)}</text>`;
    }

    return `<svg id="intra-bubble-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${defs}${zones}${axes}${trailsSvg}${leadersSvg}${circlesSvg}${labelsSvg}</svg>`;
  }

  function buildSectorMemberBubbleSvg(members, opts) {
    const { mode = "heat", inv = "total" } = opts || {};
    if (!members || members.length === 0) {
      return `<div class="rounded-xl bg-slate-950 border border-slate-800 p-6 text-center text-xs text-slate-500">無可繪製之成分股資料</div>`;
    }
    const W = 820;
    const H = 360;
    const padL = 56;
    const padR = 24;
    const padT = 26;
    const padB = 38;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const isHeat = mode === "heat";

    const clampX = (v) => (isHeat ? Math.max(-95, Math.min(350, v)) : v);
    const clampY = (v) => (isHeat ? Math.max(-10.5, Math.min(10.5, v)) : v);
    const transX = (v) => {
      const c = clampX(v);
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), isHeat ? 0.68 : 0.62);
    };
    const transY = (v) => {
      const c = clampY(v);
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), isHeat ? 0.78 : 0.62);
    };

    const getX = (d) => (isHeat ? d.heatPct : d.net5 / 10000);
    const getY = (d) => (isHeat ? d.pct1 : d.delta5 / 10000);
    const getSz = (d) => (isHeat ? Math.max(1, d.tv1) : Math.max(1, Math.abs(d.net5)));

    const xs = members.map((d) => transX(getX(d)));
    const ys = members.map((d) => transY(getY(d)));
    const maxPosX = Math.max(isHeat ? 8 : 0.8, ...xs.map((v) => Math.max(0, v))) * 1.15;
    const maxNegX = Math.max(isHeat ? 8 : 0.8, ...xs.map((v) => Math.max(0, -v))) * 1.15;
    const maxAbsY = Math.max(isHeat ? 2.2 : 0.5, ...ys.map((v) => Math.abs(v))) * 1.2;
    const maxSz = Math.max(1, ...members.map(getSz));

    const xToPx = (v) => padL + ((transX(v) + maxNegX) / (maxPosX + maxNegX)) * pw;
    const yToPx = (v) => padT + ((maxAbsY - transY(v)) / (2 * maxAbsY)) * ph;
    const zx = xToPx(0);
    const zy = yToPx(0);

    const zones = isHeat
      ? `
        <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.07)" />
        <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(56,189,248,0.05)" />
        <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(245,158,11,0.05)" />
        <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.05)" />
        <text x="${padL + pw - 8}" y="${padT + 16}" text-anchor="end" fill="#fda4af" font-size="10.5" font-weight="700">🔴 帶量上攻（領頭羊）</text>
        <text x="${padL + pw - 8}" y="${padT + ph - 8}" text-anchor="end" fill="#7dd3fc" font-size="10.5" font-weight="700">🔵 爆量承壓</text>
        <text x="${padL + 8}" y="${padT + 16}" text-anchor="start" fill="#fcd34d" font-size="10.5" font-weight="700">🟠 量縮上漲（跟漲／籌碼輕）</text>
        <text x="${padL + 8}" y="${padT + ph - 8}" text-anchor="start" fill="#6ee7b7" font-size="10.5" font-weight="700">🟢 量縮走弱</text>`
      : `
        <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.07)" />
        <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(245,158,11,0.05)" />
        <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(56,189,248,0.05)" />
        <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.05)" />
        <text x="${padL + pw - 8}" y="${padT + 16}" text-anchor="end" fill="#fda4af" font-size="10.5" font-weight="700">🔴 買超加速</text>
        <text x="${padL + pw - 8}" y="${padT + ph - 8}" text-anchor="end" fill="#fcd34d" font-size="10.5" font-weight="700">🟠 買超趨緩</text>
        <text x="${padL + 8}" y="${padT + 16}" text-anchor="start" fill="#7dd3fc" font-size="10.5" font-weight="700">🔵 賣壓收斂</text>
        <text x="${padL + 8}" y="${padT + ph - 8}" text-anchor="start" fill="#6ee7b7" font-size="10.5" font-weight="700">🟢 賣超擴大</text>`;

    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      <line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL + pw / 2}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="10.5">${isHeat ? "← 降溫 ｜ 成交增溫幅 (當日 vs 前5日均量 %) ｜ 爆量增溫 →" : `← 近5日賣超 ｜ ${esc(INV_LABELS[inv])}近5日淨額（億元）｜ 近5日買超 →`}</text>
      <text x="15" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="10.5" transform="rotate(-90 15 ${padT + ph / 2})">${isHeat ? "當日漲跌幅 (%) ↑" : "近5日淨額較前日增減 (億) ↑"}</text>
    `;

    const ordered = [...members].sort((a, b) => getSz(b) - getSz(a));
    let circles = "";
    const labelNodes = [];
    for (const d of ordered) {
      const cx = xToPx(getX(d));
      const cy = yToPx(getY(d));
      const r = 8 + Math.sqrt(getSz(d) / maxSz) * 20;
      const chgMetric = isHeat ? d.pct1 : d.ret5;
      const fillCol = chgMetric > 0.05 ? "#e11d48" : chgMetric < -0.05 ? "#059669" : "#475569";
      const strokeCol = d.purityTag === "sub" ? "#fbbf24" : d.purityTag === "mega" ? "#38bdf8" : chgMetric > 0.05 ? "#fda4af" : chgMetric < -0.05 ? "#6ee7b7" : "#94a3b8";
      const dash = d.purityTag === "sub" || d.purityTag === "mega" ? ' stroke-dasharray="3 2"' : "";
      circles += `<circle class="bubble-node" data-sector-member-bubble="${esc(d.code)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fillCol}" fill-opacity="0.65" stroke="${strokeCol}" stroke-width="1.5"${dash} />`;
      const shortName = d.name.slice(0, 5);
      const pctTxt = `${chgMetric > 0 ? "+" : ""}${chgMetric.toFixed(1)}%`;
      const ly = cy - r - 4 > padT + 18 ? cy - r - 4 : cy + r + 11;
      labelNodes.push({
        key: d.code,
        text: `${shortName} ${pctTxt}`,
        cx,
        cy,
        r,
        x: cx,
        y: ly,
        w: Math.max(46, shortName.length * 9 + 30),
        isMajor: r >= 14,
        color: strokeCol,
      });
    }

    repelBubbleLabels(labelNodes, {
      minX: padL + 4,
      maxX: padL + pw - 4,
      minY: padT + 24,
      maxY: padT + ph - 14,
    });

    let leaders = "";
    let labels = "";
    for (const l of labelNodes) {
      const dist = Math.hypot(l.x - l.cx, l.y - 3 - l.cy);
      if (dist > l.r + 11) {
        leaders += `<line x1="${l.cx.toFixed(1)}" y1="${l.cy.toFixed(1)}" x2="${l.x.toFixed(1)}" y2="${(l.y - 3).toFixed(1)}" stroke="${l.color}" stroke-width="0.75" stroke-opacity="0.35" style="pointer-events:none" />`;
      }
      labels += `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" fill="${l.isMajor ? "#f8fafc" : "#cbd5e1"}" font-size="${l.isMajor ? "9.8" : "9"}" font-weight="${l.isMajor ? "700" : "500"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(l.text)}</text>`;
    }

    return `<svg id="sector-member-bubble-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${zones}${axes}${leaders}${circles}${labels}</svg>`;
  }

  function getIntradayElapsedFraction(quoteTime, isLive) {
    if (!isLive || !quoteTime) return 1;
    const parts = String(quoteTime).split(":");
    const hh = Number(parts[0]);
    const mm = Number(parts[1]);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return 1;
    const mins = (hh - 9) * 60 + mm;
    if (mins <= 0) return 0.18;
    if (mins >= 270) return 1;
    return Math.max(0.18, Math.min(1, mins / 270));
  }

  function buildIntradayMemberBubbleSvg(members, opts) {
    const { isLive = false } = opts || {};
    if (!members || members.length === 0) {
      return `<div class="rounded-xl bg-slate-950 border border-slate-800 p-5 text-center text-xs text-slate-500">暫無成分股盤中成交資料</div>`;
    }
    const W = 760;
    const H = 330;
    const padL = 52;
    const padR = 22;
    const padT = 24;
    const padB = 36;
    const pw = W - padL - padR;
    const ph = H - padT - padB;

    const clampX = (v) => Math.max(-95, Math.min(350, v));
    const clampY = (v) => Math.max(-10.5, Math.min(10.5, v));
    const transX = (v) => {
      const c = clampX(v);
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), 0.68);
    };
    const transY = (v) => {
      const c = clampY(v);
      const s = c < 0 ? -1 : 1;
      return s * Math.pow(Math.abs(c), 0.78);
    };

    const xs = members.map((d) => transX(d.projHeatPct));
    const ys = members.map((d) => transY(d.changePct));
    const maxPosX = Math.max(10, ...xs.map((v) => Math.max(0, v))) * 1.15;
    const maxNegX = Math.max(10, ...xs.map((v) => Math.max(0, -v))) * 1.15;
    const maxAbsY = Math.max(2.5, ...ys.map((v) => Math.abs(v))) * 1.2;
    const maxAmt = Math.max(1, ...members.map((d) => d.amount));

    const xToPx = (v) => padL + ((transX(v) + maxNegX) / (maxPosX + maxNegX)) * pw;
    const yToPx = (v) => padT + ((maxAbsY - transY(v)) / (2 * maxAbsY)) * ph;
    const zx = xToPx(0);
    const zy = yToPx(0);

    const zones = `
      <rect x="${zx}" y="${padT}" width="${padL + pw - zx}" height="${zy - padT}" fill="rgba(244,63,94,0.075)" />
      <rect x="${zx}" y="${zy}" width="${padL + pw - zx}" height="${padT + ph - zy}" fill="rgba(56,189,248,0.05)" />
      <rect x="${padL}" y="${padT}" width="${zx - padL}" height="${zy - padT}" fill="rgba(245,158,11,0.05)" />
      <rect x="${padL}" y="${zy}" width="${zx - padL}" height="${padT + ph - zy}" fill="rgba(16,185,129,0.05)" />
      <text x="${padL + pw - 8}" y="${padT + 15}" text-anchor="end" fill="#fda4af" font-size="10.5" font-weight="700">🔴 爆量強漲（盤中領頭）</text>
      <text x="${padL + 8}" y="${padT + 15}" text-anchor="start" fill="#fcd34d" font-size="10.5" font-weight="700">🟠 溫和上漲（跟漲股）</text>
      <text x="${padL + pw - 8}" y="${padT + ph - 7}" text-anchor="end" fill="#7dd3fc" font-size="10.5" font-weight="700">🔵 爆量承壓</text>
      <text x="${padL + 8}" y="${padT + ph - 7}" text-anchor="start" fill="#6ee7b7" font-size="10.5" font-weight="700">🟢 降溫走弱</text>
    `;

    const axes = `
      <rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="none" stroke="#334155" stroke-width="1" />
      <line x1="${zx}" y1="${padT}" x2="${zx}" y2="${padT + ph}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${zy}" x2="${padL + pw}" y2="${zy}" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL + pw / 2}" y="${H - 7}" text-anchor="middle" fill="#94a3b8" font-size="10">${isLive ? "← 量縮 ｜ 盤中預估成交增溫（依時間進度推估 vs 5日均量 %）｜ 放量增溫 →" : "← 量縮 ｜ 今日成交增溫（vs 前5日均量 %）｜ 放量增溫 →"}</text>
      <text x="14" y="${padT + ph / 2}" text-anchor="middle" fill="#94a3b8" font-size="10" transform="rotate(-90 14 ${padT + ph / 2})">即時漲跌幅 (%) ↑</text>
    `;

    const ordered = [...members].sort((a, b) => b.amount - a.amount);
    let circles = "";
    const labelNodes = [];
    for (const d of ordered) {
      const cx = xToPx(d.projHeatPct);
      const cy = yToPx(d.changePct);
      const r = 8 + Math.sqrt(d.amount / maxAmt) * 19;
      const fillCol = d.changePct > 0.05 ? "#e11d48" : d.changePct < -0.05 ? "#059669" : "#475569";
      const strokeCol = d.purityTag === "sub" ? "#fbbf24" : d.purityTag === "mega" ? "#38bdf8" : d.changePct > 0.05 ? "#fda4af" : d.changePct < -0.05 ? "#6ee7b7" : "#94a3b8";
      const dash = d.purityTag === "sub" || d.purityTag === "mega" ? ' stroke-dasharray="3 2"' : "";
      circles += `<circle class="bubble-node" data-intra-member-bubble="${esc(d.code)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fillCol}" fill-opacity="0.68" stroke="${strokeCol}" stroke-width="1.5"${dash} />`;
      const shortName = d.name.slice(0, 5);
      const pctTxt = `${d.changePct > 0 ? "+" : ""}${d.changePct.toFixed(1)}%`;
      const ly = cy - r - 4 > padT + 18 ? cy - r - 4 : cy + r + 11;
      labelNodes.push({
        key: d.code,
        text: `${shortName} ${pctTxt}`,
        cx,
        cy,
        r,
        x: cx,
        y: ly,
        w: Math.max(46, shortName.length * 9 + 30),
        isMajor: r >= 13,
        color: strokeCol,
      });
    }

    repelBubbleLabels(labelNodes, {
      minX: padL + 4,
      maxX: padL + pw - 4,
      minY: padT + 22,
      maxY: padT + ph - 12,
    });

    let leaders = "";
    let labels = "";
    for (const l of labelNodes) {
      const dist = Math.hypot(l.x - l.cx, l.y - 3 - l.cy);
      if (dist > l.r + 11) {
        leaders += `<line x1="${l.cx.toFixed(1)}" y1="${l.cy.toFixed(1)}" x2="${l.x.toFixed(1)}" y2="${(l.y - 3).toFixed(1)}" stroke="${l.color}" stroke-width="0.75" stroke-opacity="0.35" style="pointer-events:none" />`;
      }
      labels += `<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="middle" fill="${l.isMajor ? "#f8fafc" : "#cbd5e1"}" font-size="${l.isMajor ? "9.8" : "9"}" font-weight="${l.isMajor ? "700" : "500"}" style="pointer-events:none;text-shadow:0 1px 3px #020617">${esc(l.text)}</text>`;
    }

    return `<svg id="intra-member-bubble-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 select-none">${zones}${axes}${leaders}${circles}${labels}</svg>`;
  }

  function buildIntradayTimelineSvg(snaps, scope, key) {
    const pts = [];
    for (const s of snaps || []) {
      const bucket = scope === "industry" ? s.ind : s.thm;
      const v = bucket?.[key];
      if (Array.isArray(v)) pts.push({ time: s.time, share: v[1], wtd: v[2], amtM: v[0] });
    }
    if (pts.length < 2) {
      return `<div class="text-[11px] text-slate-500 py-3">盤中累計快照不足 2 筆（目前 ${pts.length} 筆），盤中持續開啟將自動繪製成交比重走勢線。</div>`;
    }
    const W = 520;
    const H = 120;
    const padL = 40;
    const padR = 14;
    const padT = 12;
    const padB = 22;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const shares = pts.map((p) => p.share);
    const minS = Math.max(0, Math.min(...shares) * 0.9);
    const maxS = Math.max(minS + 0.5, Math.max(...shares) * 1.1);
    const step = pw / Math.max(1, pts.length - 1);
    const poly = pts
      .map((p, i) => `${(padL + i * step).toFixed(1)},${(padT + ((maxS - p.share) / (maxS - minS)) * ph).toFixed(1)}`)
      .join(" ");
    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto rounded-xl bg-slate-950 border border-slate-800">
        <text x="${padL - 4}" y="${padT + 8}" text-anchor="end" fill="#7dd3fc" font-size="9.5">${maxS.toFixed(1)}%</text>
        <text x="${padL - 4}" y="${padT + ph}" text-anchor="end" fill="#7dd3fc" font-size="9.5">${minS.toFixed(1)}%</text>
        <polyline fill="none" stroke="#38bdf8" stroke-width="2" points="${poly}" />
        <text x="${padL}" y="${H - 5}" fill="#94a3b8" font-size="9">${esc(pts[0].time)}</text>
        <text x="${padL + pw}" y="${H - 5}" text-anchor="end" fill="#94a3b8" font-size="9">${esc(pts[pts.length - 1].time)}</text>
      </svg>`;
  }

  // ── VIEW 1: 產業地圖 ─────────────────────────────────────────
  function renderMapView() {
    if (app.selectedInd && app.industryByCode.has(app.selectedInd)) {
      return renderIndustryDetail(app.selectedInd);
    }

    const q = app.mapSearch.trim().toLowerCase();
    const indCards = app.meta.industries.map((ind) => {
      const comps = app.companiesByInd.get(ind.code) || [];
      const filteredComps = comps.filter((c) => app.mapMarket === "ALL" || c.m === app.mapMarket);
      const lCount = comps.filter((c) => c.m === "L").length;
      const oCount = comps.length - lCount;
      const flow = getIndustryFlowStats(ind.code, "total");
      const starred = isStarred("starredIndustries", ind.code);
      const hasNote = Boolean((app.user.industryNotes[ind.code] || "").trim());
      const matchDirect =
        !q ||
        ind.name.toLowerCase().includes(q) ||
        ind.code.includes(q) ||
        (ind.desc || "").toLowerCase().includes(q);
      const matchedStocks = q
        ? filteredComps.filter((c) => c.c.includes(q) || c.n.toLowerCase().includes(q))
        : [];
      return { ind, count: filteredComps.length, lCount, oCount, flow, starred, hasNote, matchDirect, matchedStocks };
    });

    const visible = indCards.filter((x) => {
      if (app.mapStarOnly && !x.starred) return false;
      if (app.mapMarket !== "ALL" && x.count === 0) return false;
      if (q && !x.matchDirect && x.matchedStocks.length === 0) return false;
      return true;
    });

    const sortFn = (a, b) => {
      if (app.mapSort === "flow5") return b.flow.net5 - a.flow.net5;
      if (app.mapSort === "count") return b.count - a.count;
      if (app.mapSort === "star") return Number(b.starred) - Number(a.starred) || b.flow.net5 - a.flow.net5;
      return a.ind.code.localeCompare(b.ind.code);
    };

    const totalStocksShown = visible.reduce((s, x) => s + x.count, 0);
    const starIndCnt = app.user.starredIndustries.length;
    const starCompCnt = app.user.starredCompanies.length;

    let html = `
      <section class="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-2 flex-wrap flex-1">
          <input id="map-search-input" type="text" value="${esc(app.mapSearch)}" placeholder="篩選產業名稱、關鍵字或成分股（如 半導體、2308）..." class="w-full sm:w-72 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400" />
          <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
            ${[["ALL", "全部"], ["L", "上市"], ["O", "上櫃"]]
              .map(
                ([k, lbl]) =>
                  `<button type="button" data-map-mkt="${k}" class="px-2.5 py-1.5 font-semibold cursor-pointer ${app.mapMarket === k ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
              )
              .join("")}
          </div>
          <button type="button" id="btn-map-star-only" class="px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${app.mapStarOnly ? "bg-amber-500/25 border-amber-400 text-amber-200" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}">
            ⭐ 星號產業 (${starIndCnt})
          </button>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-slate-400">排序：</span>
          <select id="map-sort-select" class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
            <option value="code" ${app.mapSort === "code" ? "selected" : ""}>預設產業代碼</option>
            <option value="flow5" ${app.mapSort === "flow5" ? "selected" : ""}>近 5 日法人淨買超</option>
            <option value="count" ${app.mapSort === "count" ? "selected" : ""}>公司家數多→少</option>
            <option value="star" ${app.mapSort === "star" ? "selected" : ""}>星號優先</option>
          </select>
          <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 font-mono">${visible.length} 產業 · ${totalStocksShown} 家</span>
        </div>
      </section>
    `;

    // Quick Starred Companies Strip if user has starred stocks
    if (starCompCnt > 0 && !q) {
      const chips = app.user.starredCompanies
        .map((code) => app.companyByCode.get(code))
        .filter(Boolean)
        .slice(0, 16)
        .map((c) => {
          const fl = getStockFlowSummary(c.c);
          return `<button type="button" data-open-company="${esc(c.c)}" class="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-amber-500/35 text-xs flex items-center gap-1.5 cursor-pointer">
            <span class="font-mono text-amber-300 font-bold">${esc(c.c)}</span>
            <span class="text-slate-200">${esc(c.n)}</span>
            <span class="font-mono text-[11px] ${twColor(fl.net5)}">${esc(fmtYi(fl.net5, 1, true))}</span>
          </button>`;
        })
        .join("");
      html += `
        <section class="rounded-2xl border border-amber-500/30 bg-amber-950/10 px-4 py-2.5 flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-amber-200">⭐ 追蹤個股 (${starCompCnt})：</span>
          ${chips}
        </section>`;
    }

    if (visible.length === 0) {
      html += `<div class="rounded-2xl border border-slate-700 bg-slate-900/70 p-10 text-center text-sm text-slate-400">沒有符合條件的產業，請清除篩選條件。</div>`;
      return html;
    }

    for (const cluster of CLUSTER_ORDER) {
      const group = visible.filter((x) => x.ind.cluster === cluster).sort(sortFn);
      if (group.length === 0) continue;
      const clusterCount = group.reduce((s, x) => s + x.count, 0);
      const clusterNet5 = group.reduce((s, x) => s + x.flow.net5, 0);
      html += `
        <section class="space-y-2.5">
          <div class="flex items-center justify-between px-1">
            <div class="flex items-center gap-2">
              <h2 class="text-sm md:text-base font-extrabold text-white">${esc(cluster)}</h2>
              <span class="text-xs text-slate-400 font-mono">${group.length} 產業 · ${clusterCount} 家</span>
            </div>
            <span class="text-xs font-mono font-bold ${twColor(clusterNet5)}">近5日法人 ${esc(fmtYi(clusterNet5, 1, true))}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            ${group
              .map((x) => {
                const qm = QUAD_META[x.flow.quad];
                const matchChips =
                  q && x.matchedStocks.length > 0
                    ? `<div class="flex flex-wrap gap-1 pt-1 border-t border-slate-800">${x.matchedStocks
                        .slice(0, 4)
                        .map(
                          (c) =>
                            `<span data-open-company="${esc(c.c)}" class="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] text-sky-200 hover:bg-sky-500/35 cursor-pointer">${esc(c.c)} ${esc(c.n)}</span>`
                        )
                        .join("")}</div>`
                    : "";
                return `
                  <article data-open-ind="${esc(x.ind.code)}" class="card-hover cursor-pointer rounded-2xl border ${x.starred ? "border-amber-400/50 bg-slate-900" : "border-slate-700/80 bg-slate-900/75"} p-3.5 flex flex-col justify-between gap-2.5">
                    <div class="space-y-1.5">
                      <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                          <span class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] text-slate-300 shrink-0">${esc(x.ind.code)}</span>
                          <h3 class="text-sm font-extrabold text-white truncate">${esc(x.ind.name)}</h3>
                          ${x.hasNote ? `<span title="已有雲端研究筆記" class="text-[11px]">📝</span>` : ""}
                        </div>
                        <button type="button" data-star-ind="${esc(x.ind.code)}" class="text-base leading-none cursor-pointer px-1 ${x.starred ? "text-amber-400" : "text-slate-600 hover:text-amber-300"}" title="加入/取消星號">${x.starred ? "★" : "☆"}</button>
                      </div>
                      <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">${esc(x.ind.desc || "")}</p>
                    </div>
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between gap-1 text-[11px]">
                        <span class="text-slate-400 font-mono">${x.count} 家 <span class="text-slate-500">(市${x.lCount}/櫃${x.oCount})</span></span>
                        <span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${qm.badge}">${qm.label}</span>
                      </div>
                      <div class="flex items-center justify-between text-xs pt-1 border-t border-slate-800/90">
                        <span class="text-slate-400 text-[11px]">5日三大法人</span>
                        <span class="font-mono font-extrabold ${twColor(x.flow.net5)}">${esc(fmtYi(x.flow.net5, 1, true))}</span>
                      </div>
                      ${matchChips}
                    </div>
                  </article>`;
              })
              .join("")}
          </div>
        </section>`;
    }

    return html;
  }

  function renderIndustryDetail(ic) {
    const ind = app.industryByCode.get(ic);
    const comps = app.companiesByInd.get(ic) || [];
    const starred = isStarred("starredIndustries", ic);
    const note = app.user.industryNotes[ic] || "";
    const flowAll = getIndustryFlowStats(ic, "total");
    const flowF = getIndustryFlowStats(ic, "foreign");
    const flowT = getIndustryFlowStats(ic, "trust");
    const flowD = getIndustryFlowStats(ic, "dealer");
    const qm = QUAD_META[flowAll.quad];

    const q = app.indCompSearch.trim().toLowerCase();
    const rows = comps
      .filter((c) => {
        if (app.indCompMarket !== "ALL" && c.m !== app.indCompMarket) return false;
        if (app.indCompStarOnly && !isStarred("starredCompanies", c.c)) return false;
        if (q && !c.c.includes(q) && !c.n.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((c) => ({
        c,
        snap: parseCompanySnap(c),
        fl: getStockFlowSummary(c.c, "total"),
        starred: isStarred("starredCompanies", c.c),
      }));

    rows.sort((a, b) => {
      if (app.indCompSort === "flow20") return b.fl.net20 - a.fl.net20;
      if (app.indCompSort === "close") return (b.snap.close ?? -1) - (a.snap.close ?? -1);
      if (app.indCompSort === "pe") return (a.snap.pe ?? 99999) - (b.snap.pe ?? 99999);
      if (app.indCompSort === "yoy") return (b.snap.ryoy ?? -9999) - (a.snap.ryoy ?? -9999);
      if (app.indCompSort === "cap") return (b.c.cap ?? -1) - (a.c.cap ?? -1);
      return b.fl.net5 - a.fl.net5;
    });

    return `
      <div class="flex items-center justify-between flex-wrap gap-2">
        <button type="button" id="btn-back-map" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer">← 返回 35 產業地圖</button>
        <button type="button" data-jump-flow-ind="${esc(ic)}" class="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/35 border border-sky-400/50 text-xs font-bold text-sky-200 cursor-pointer">🌊 在資金輪動圖檢視此產業 →</button>
      </div>

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 md:p-5 space-y-4">
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-xs text-slate-300">${esc(ind.code)}</span>
              <h1 class="text-xl font-extrabold text-white">${esc(ind.name)}</h1>
              <span class="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] text-slate-300">${esc(ind.cluster)}</span>
              <span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${qm.badge}">${qm.label} · ${qm.desc}</span>
            </div>
            <p class="text-xs text-slate-400">${esc(ind.desc || "")}（共 ${comps.length} 家上市櫃公司）</p>
          </div>
          <button type="button" data-star-ind="${esc(ic)}" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${starred ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700"}">
            ${starred ? "★ 已加星號" : "☆ 加入星號"}
          </button>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">5日 三大法人合計</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowAll.net5)}">${esc(fmtYi(flowAll.net5, 1, true))}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">20日 ${esc(fmtYi(flowAll.net20, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">5日 外資</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowF.net5)}">${esc(fmtYi(flowF.net5, 1, true))}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">20日 ${esc(fmtYi(flowF.net20, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">5日 投信</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowT.net5)}">${esc(fmtYi(flowT.net5, 1, true))}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">20日 ${esc(fmtYi(flowT.net20, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">5日 自營商</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowD.net5)}">${esc(fmtYi(flowD.net5, 1, true))}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">20日 ${esc(fmtYi(flowD.net20, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">最近交易日漲跌家數</div>
            <div class="text-sm font-mono font-bold mt-1">
              <span class="text-rose-400">▲${flowAll.up}</span> / <span class="text-emerald-400">▼${flowAll.dn}</span> / <span class="text-slate-400">─${flowAll.fl}</span>
            </div>
            <div class="text-[10px] text-slate-500 mt-0.5">成交額 ${esc(fmtYi(flowAll.tv1, 1, false))}</div>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold text-slate-300">📝 產業研究筆記（自動同步雲端）</label>
          <textarea id="ind-note-area" data-note-bucket="industryNotes" data-note-key="${esc(ic)}" rows="2" placeholder="記錄此產業的景氣循環、龍頭觀察或法說重點..." class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-sky-400">${esc(note)}</textarea>
        </div>
      </section>

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <input id="ind-comp-search" type="text" value="${esc(app.indCompSearch)}" placeholder="搜尋股號或名稱..." class="w-48 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100" />
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[["ALL", "全部"], ["L", "上市"], ["O", "上櫃"]]
                .map(
                  ([k, lbl]) =>
                    `<button type="button" data-ind-mkt="${k}" class="px-2.5 py-1 font-semibold cursor-pointer ${app.indCompMarket === k ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
                )
                .join("")}
            </div>
            <button type="button" id="btn-ind-star-only" class="px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${app.indCompStarOnly ? "bg-amber-500/25 border-amber-400 text-amber-200" : "bg-slate-950 border-slate-700 text-slate-300"}">⭐ 僅星號</button>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-slate-400">排序：</span>
            <select id="ind-comp-sort" class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
              <option value="flow5" ${app.indCompSort === "flow5" ? "selected" : ""}>近 5 日法人淨額</option>
              <option value="flow20" ${app.indCompSort === "flow20" ? "selected" : ""}>近 20 日法人淨額</option>
              <option value="yoy" ${app.indCompSort === "yoy" ? "selected" : ""}>月營收 YoY%</option>
              <option value="pe" ${app.indCompSort === "pe" ? "selected" : ""}>本益比 (低→高)</option>
              <option value="cap" ${app.indCompSort === "cap" ? "selected" : ""}>股本 (大→小)</option>
              <option value="close" ${app.indCompSort === "close" ? "selected" : ""}>股價 (高→低)</option>
            </select>
            <span class="text-slate-400 font-mono">顯示 ${rows.length} 檔</span>
          </div>
        </div>

        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-2.5 w-8">⭐</th>
                <th class="py-2.5 px-2.5">股號 / 名稱</th>
                <th class="py-2.5 px-2.5 text-right">收盤價</th>
                <th class="py-2.5 px-2.5 text-right">5日法人</th>
                <th class="py-2.5 px-2.5 text-right">20日法人</th>
                <th class="py-2.5 px-2.5 text-center">連買賣</th>
                <th class="py-2.5 px-2.5 text-right">月營收YoY</th>
                <th class="py-2.5 px-2.5 text-right">PE / PB</th>
                <th class="py-2.5 px-2.5 text-right">股本(億)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${rows
                .map(({ c, snap, fl, starred: st }) => {
                  const streakTxt =
                    fl.streak.days >= 2
                      ? `<span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${fl.streak.dir > 0 ? "bg-rose-500/15 border-rose-400/40 text-rose-300" : "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"}">${fl.streak.dir > 0 ? "連買" : "連賣"}${fl.streak.days}日</span>`
                      : `<span class="text-slate-600">—</span>`;
                  return `
                    <tr class="row-click" data-open-company="${esc(c.c)}">
                      <td class="py-2 px-2.5" data-stop-row="1">
                        <button type="button" data-star-comp="${esc(c.c)}" class="text-sm cursor-pointer ${st ? "text-amber-400" : "text-slate-600 hover:text-amber-300"}">${st ? "★" : "☆"}</button>
                      </td>
                      <td class="py-2 px-2.5">
                        <span class="font-mono font-bold text-sky-300">${esc(c.c)}</span>
                        <span class="ml-1.5 font-semibold text-white">${esc(c.n)}</span>
                        <span class="ml-1 text-[10px] px-1 py-0.2 rounded bg-slate-800 text-slate-400">${c.m === "L" ? "市" : "櫃"}</span>
                      </td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-200">${snap.close !== null ? snap.close.toFixed(2) : "—"}</td>
                      <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(fl.net5)}">${esc(fmtYi(fl.net5, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(fl.net20)}">${esc(fmtYi(fl.net20, 1, true))}</td>
                      <td class="py-2 px-2.5 text-center">${streakTxt}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(snap.ryoy)}">${esc(fmtSignedPct(snap.ryoy, 1))}</td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-300">${snap.pe !== null ? snap.pe.toFixed(1) : "—"} / ${snap.pb !== null ? snap.pb.toFixed(2) : "—"}</td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-400">${c.cap !== null ? Number(c.cap).toFixed(1) : "—"}</td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ── VIEW 2: 新題材 ───────────────────────────────────────────
  function renderThemesView() {
    const allThemes = getResolvedThemes();
    if (app.selectedThemeId) {
      const th = allThemes.find((t) => t.id === app.selectedThemeId);
      if (th) return renderThemeDetail(th);
      app.selectedThemeId = null;
    }

    const categories = ["ALL", ...Array.from(new Set(allThemes.map((t) => t.category || "自訂題材")))];
    const autoCount = allThemes.filter((t) => t.isAutoDiscovered).length;
    const visible = allThemes
      .filter((t) => app.themeCat === "ALL" || (t.category || "自訂題材") === app.themeCat)
      .filter((t) => !app.themeStarOnly || isStarred("starredThemes", t.id))
      .filter((t) => !app.themeAutoOnly || t.isAutoDiscovered)
      .map((t) => ({
        theme: t,
        flow: getThemeFlowStats(t, "total"),
        starred: isStarred("starredThemes", t.id),
        hasNote: Boolean((app.user.themeNotes[t.id] || "").trim()),
      }));

    const deletedManaged = (app.user.deletedThemes || []).filter((id) => isManagedThemeId(id));

    // Daily Auto News Discovery Status Banner
    let autoBannerHtml = "";
    if (app.autoThemes) {
      const ad = app.autoThemes;
      const latestLog = (ad.scan_history || [])[0];
      const hotPills = (ad.hot_builtin || [])
        .slice(0, 5)
        .map(
          (h) =>
            `<button type="button" data-open-theme="${esc(h.id)}" class="px-2 py-0.5 rounded-full bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-[10px] text-rose-200 font-semibold cursor-pointer">🔥 ${esc(h.name)} (${h.hits}篇)</button>`
        )
        .join("");
      const newAddedPills = (latestLog?.added || [])
        .slice(0, 6)
        .map((nm) => {
          const found = allThemes.find((t) => t.name === nm);
          return found
            ? `<button type="button" data-open-theme="${esc(found.id)}" class="px-2 py-0.5 rounded-full bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/50 text-[10px] text-violet-200 font-bold cursor-pointer">✨ ${esc(nm)}</button>`
            : "";
        })
        .join("");
      const memberUpdatePills = (ad.recent_member_updates || [])
        .slice(0, 8)
        .map((ev) => {
          const isSub = ev.kind === "subsidiary";
          const isPivot = ev.kind === "pivot";
          const cls = isSub
            ? "bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/55 text-amber-200"
            : isPivot
            ? "bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/50 text-emerald-200"
            : "bg-sky-500/15 hover:bg-sky-500/30 border-sky-400/40 text-sky-200";
          const ico = isSub ? "🐣" : isPivot ? "🔄" : "📰";
          return `<button type="button" data-open-theme="${esc(ev.themeId)}" title="${esc(ev.sourceTitle || "")}" class="px-2 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer ${cls}">${ico} ${esc(ev.code)} ${esc(ev.companyName)} → ${esc(ev.themeName)}</button>`;
        })
        .join("");
      const logDrawer = app.autoLogOpen
        ? `<div class="pt-2 border-t border-violet-500/25 space-y-1.5 text-[11px] font-mono text-slate-300">
            <div class="text-violet-200 font-bold">📋 近 14 日自動巡檢紀錄（GitHub Actions 週一～週日每日自動執行）</div>
            ${(ad.scan_history || [])
              .map(
                (h) =>
                  `<div class="flex flex-wrap items-center gap-2 text-slate-400">
                    <span class="text-sky-300">${esc(h.date)}</span>
                    <span>掃描 ${h.articles} 篇</span>
                    ${h.added?.length ? `<span class="text-emerald-300">＋新收錄題材 ${h.added.length}：${esc(h.added.join("、"))}</span>` : `<span class="text-slate-500">無新增題材</span>`}
                    ${h.membersAdded?.length ? `<span class="text-amber-200">🔄 自動補股 ${h.membersAdded.length}：${esc(h.membersAdded.slice(0, 6).join("、"))}${h.membersAdded.length > 6 ? "…" : ""}</span>` : ""}
                  </div>`
              )
              .join("")}
          </div>`
        : "";
      const autoMemberTotal = Object.values(ad.builtin_additions || {}).reduce((s, arr) => s + (arr?.length || 0), 0);
      autoBannerHtml = `
        <section class="rounded-2xl border border-violet-500/40 bg-violet-950/20 px-4 py-3 space-y-2 text-xs">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-violet-500/25 border border-violet-400/60 text-violet-100 font-extrabold text-[11px]">🤖 每日新聞自動題材雷達</span>
              <span class="text-slate-200">最近巡檢：<b class="font-mono text-sky-300">${esc(ad.last_scan_date || "--")}</b> · 掃描 <b>${ad.articles_scanned || 0}</b> 篇 · 自動收錄 <b class="text-violet-200">${autoCount}</b> 個新題材 · 轉型/新聞自動補股 <b class="text-emerald-300">${autoMemberTotal}</b> 檔</span>
            </div>
            <button type="button" id="btn-toggle-autolog" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-violet-400/40 text-violet-200 font-semibold cursor-pointer self-start md:self-auto">
              ${app.autoLogOpen ? "收合巡檢紀錄" : "📋 查看每日巡檢紀錄"}
            </button>
          </div>
          ${hotPills ? `<div class="flex items-center gap-1.5 flex-wrap text-[11px]"><span class="text-slate-400">今日新聞熱度：</span>${hotPills}</div>` : ""}
          ${memberUpdatePills ? `<div class="flex items-center gap-1.5 flex-wrap text-[11px]"><span class="text-emerald-300 font-semibold">🔄 近期公司轉型／新聞自動補股：</span>${memberUpdatePills}</div>` : ""}
          ${newAddedPills ? `<div class="flex items-center gap-1.5 flex-wrap text-[11px]"><span class="text-violet-300 font-semibold">最近自動收錄題材：</span>${newAddedPills}</div>` : ""}
          ${logDrawer}
        </section>`;
    }

    let newsDrawerHtml = "";
    if (app.newsOpen) {
      let body = "";
      if (app.newsLoading) {
        body = `<div class="py-6 text-center text-slate-400">⏳ 正在從 Cloudflare 雲端抓取鉅亨網與 Yahoo 奇摩股市即時題材新聞...</div>`;
      } else if (app.newsError) {
        body = `<div class="py-4 text-rose-300">⚠️ 抓取失敗：${esc(app.newsError)}</div>`;
      } else if (app.newsItems && app.newsItems.length > 0) {
        body = `<div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto tbl-scroll pr-1">
          ${app.newsItems
            .map(
              (n) => `
            <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5 flex flex-col justify-between gap-1.5">
              <a href="${esc(safeUrl(n.url))}" target="_blank" rel="noopener" class="text-xs font-semibold text-slate-100 hover:text-sky-300 leading-snug no-underline">${esc(n.title)}</a>
              <div class="flex items-center justify-between gap-2 flex-wrap text-[10px]">
                <span class="text-slate-400">${esc(n.sourceName)} · ${esc(n.publishedAt || "")}</span>
                <div class="flex items-center gap-1 flex-wrap">
                  ${(n.codes || [])
                    .filter((c) => app.companyByCode.has(c))
                    .map((c) => {
                      const nm = app.companyByCode.get(c)?.n || "";
                      return `<button type="button" data-open-company="${esc(c)}" class="px-1.5 py-0.5 rounded bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono cursor-pointer">${esc(c)} ${esc(nm)}</button>`;
                    })
                    .join("")}
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>`;
      } else {
        body = `<div class="py-4 text-slate-400">目前無新聞資料。</div>`;
      }
      newsDrawerHtml = `
        <section class="rounded-2xl border border-sky-500/35 bg-slate-900/90 p-4 space-y-3 text-xs">
          <div class="flex items-center justify-between gap-2">
            <div class="font-extrabold text-sky-200">📰 台股即時題材新聞（鉅亨網 ＋ Yahoo奇摩股市｜點股號直達個股財報）</div>
            <div class="flex items-center gap-2">
              <button type="button" id="btn-refresh-news" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer">🔄 重新抓取</button>
              <button type="button" id="btn-toggle-news" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 cursor-pointer">收合</button>
            </div>
          </div>
          ${body}
        </section>`;
    }

    let html = `
      ${autoBannerHtml}
      <section class="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-1.5 flex-wrap">
          ${categories
            .map(
              (cat) =>
                `<button type="button" data-theme-cat="${esc(cat)}" class="px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${app.themeCat === cat ? "bg-sky-600 border-sky-500 text-white" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}">${cat === "ALL" ? "全部分類" : esc(cat)}</button>`
            )
            .join("")}
          <button type="button" id="btn-theme-auto-only" class="px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${app.themeAutoOnly ? "bg-violet-500/30 border-violet-400 text-violet-100" : "bg-slate-950 border-slate-700 text-violet-300 hover:bg-slate-800"}">🤖 新聞自動收錄 (${autoCount})</button>
          <button type="button" id="btn-theme-star-only" class="px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${app.themeStarOnly ? "bg-amber-500/25 border-amber-400 text-amber-200" : "bg-slate-950 border-slate-700 text-slate-300"}">⭐ 星號題材 (${app.user.starredThemes.length})</button>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" id="btn-toggle-news" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-sky-500/40 text-sky-200 font-bold cursor-pointer">
            📰 ${app.newsOpen ? "隱藏" : "即時題材新聞"}
          </button>
          <button type="button" id="btn-new-theme" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
            ➕ 新增自訂題材
          </button>
          ${
            deletedManaged.length > 0
              ? `<button type="button" id="btn-restore-themes" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 cursor-pointer">↺ 還原已刪除題材 (${deletedManaged.length})</button>`
              : ""
          }
        </div>
      </section>
      ${newsDrawerHtml}
    `;

    // Group visible by category
    const grouped = new Map();
    for (const item of visible) {
      const cat = item.theme.category || "自訂題材";
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(item);
    }

    for (const [cat, items] of grouped.entries()) {
      html += `
        <section class="space-y-2.5">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm md:text-base font-extrabold text-white">${esc(cat)} <span class="text-xs font-normal text-slate-400">(${items.length})</span></h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            ${items
              .map(({ theme, flow, starred, hasNote }) => {
                const qm = QUAD_META[flow.quad];
                const samplePills = (theme.members || [])
                  .slice(0, 5)
                  .map((m) => {
                    const comp = app.companyByCode.get(m.code);
                    return `<span class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300 font-mono">${esc(m.code)} ${esc(comp?.n || "")}</span>`;
                  })
                  .join("");
                return `
                  <article data-open-theme="${esc(theme.id)}" class="card-hover cursor-pointer rounded-2xl border ${starred ? "border-amber-400/50 bg-slate-900" : "border-slate-700/80 bg-slate-900/75"} p-4 flex flex-col justify-between gap-3">
                    <div class="space-y-2">
                      <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                          <h3 class="text-base font-extrabold text-white">${esc(theme.name)}</h3>
                          ${theme.isAutoDiscovered ? `<span class="px-1.5 py-0.5 rounded bg-violet-500/25 border border-violet-400/50 text-[10px] text-violet-200 font-bold">🤖 新聞收錄 · ${esc((theme.discoveredAt || "").slice(5))}</span>` : ""}
                          ${theme.isAutoDiscovered && theme.hitCount ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-400/35 text-[10px] text-rose-200 font-mono">🔥${theme.hitCount}篇</span>` : ""}
                          ${!theme.isBuiltin && !theme.isAutoDiscovered ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] text-emerald-200 font-bold">自訂</span>` : ""}
                          ${(theme.isBuiltin || theme.isAutoDiscovered) && theme.isCustomized ? `<span class="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] text-sky-200">已編輯</span>` : ""}
                          ${hasNote ? `<span title="已有筆記">📝</span>` : ""}
                        </div>
                        <button type="button" data-star-theme="${esc(theme.id)}" class="text-base leading-none cursor-pointer px-1 ${starred ? "text-amber-400" : "text-slate-600 hover:text-amber-300"}">${starred ? "★" : "☆"}</button>
                      </div>
                      <p class="text-xs text-slate-300 leading-relaxed">${esc(theme.tagline || theme.description || "")}</p>
                      <div class="flex flex-wrap gap-1">${samplePills}${theme.members.length > 5 ? `<span class="text-[10px] text-slate-500 self-center">+${theme.members.length - 5} 檔</span>` : ""}</div>
                    </div>
                    <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                      <div class="flex items-center gap-1.5">
                        <span class="text-slate-400 font-mono">${theme.members.length} 檔</span>
                        <span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${qm.badge}">${qm.label}</span>
                      </div>
                      <span class="font-mono font-extrabold ${twColor(flow.net5)}">5日 ${esc(fmtYi(flow.net5, 1, true))}</span>
                    </div>
                  </article>`;
              })
              .join("")}
          </div>
        </section>`;
    }

    return html;
  }

  function renderThemeDetail(theme) {
    const starred = isStarred("starredThemes", theme.id);
    const note = app.user.themeNotes[theme.id] || "";
    const flowAll = getThemeFlowStats(theme, "total");
    const flowF = getThemeFlowStats(theme, "foreign");
    const flowT = getThemeFlowStats(theme, "trust");
    const qm = QUAD_META[flowAll.quad];
    const srcUrl = safeUrl(theme.source?.url);

    const isSubMember = (m) =>
      m?.autoKind === "subsidiary" || /母以子貴|轉投資/.test(String(m?.stage || ""));
    const allMemberRows = (theme.members || []).map((m) => {
      const c = app.companyByCode.get(m.code);
      const snap = c ? parseCompanySnap(c) : {};
      const fl = getStockFlowSummary(m.code, "total");
      const isSub = isSubMember(m);
      const isAuto = Boolean(m.autoAdded);
      const isCore = !isSub && !isAuto;
      return { m, c, snap, fl, isSub, isAuto, isCore, starred: isStarred("starredCompanies", m.code) };
    });
    const cntCore = allMemberRows.filter((x) => x.isCore).length;
    const cntSub = allMemberRows.filter((x) => x.isSub).length;
    const cntAuto = allMemberRows.filter((x) => x.isAuto).length;
    const memberRows = allMemberRows.filter((x) => {
      if (app.themeMemberFilter === "core") return x.isCore;
      if (app.themeMemberFilter === "sub") return x.isSub;
      if (app.themeMemberFilter === "auto") return x.isAuto;
      return true;
    });

    return `
      <div class="flex items-center justify-between flex-wrap gap-2">
        <button type="button" id="btn-back-themes" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer">← 返回新題材總覽</button>
        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" data-jump-flow-theme="${esc(theme.id)}" class="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/35 border border-sky-400/50 text-xs font-bold text-sky-200 cursor-pointer">🌊 看題材資金輪動</button>
        </div>
      </div>

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 md:p-5 space-y-4">
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] text-sky-300 font-semibold">${esc(theme.category || "自訂題材")}</span>
              <h1 class="text-xl font-extrabold text-white">${esc(theme.name)}</h1>
              <span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${qm.badge}">${qm.label} · ${qm.desc}</span>
              ${
                theme.isAutoDiscovered
                  ? `<span class="px-2 py-0.5 rounded-full bg-violet-500/25 border border-violet-400/50 text-[11px] text-violet-200 font-bold">🤖 每日新聞自動收錄 · 首見 ${esc(theme.discoveredAt || "--")} · 近 7 日 ${theme.hitCount || 0} 篇</span>`
                  : ""
              }
            </div>
            <p class="text-xs font-semibold text-amber-200">${esc(theme.tagline || "")}</p>
            <p class="text-xs text-slate-300 leading-relaxed max-w-4xl">${esc(theme.description || "")}</p>
            ${
              srcUrl
                ? `<div class="text-[11px] text-slate-400">參考來源：<a href="${esc(srcUrl)}" target="_blank" rel="noopener" class="text-sky-400 hover:underline">${esc(theme.source?.title || srcUrl)} (${esc(theme.source?.sourceName || "外部連結")}) ↗</a></div>`
                : ""
            }
            ${
              Array.isArray(theme.articles) && theme.articles.length > 0
                ? `<div class="rounded-xl bg-slate-950 border border-violet-500/30 p-3 mt-2 space-y-1.5 text-[11px]">
                    <div class="font-bold text-violet-200">📰 觸發自動收錄與近期相關財經新聞：</div>
                    ${theme.articles
                      .map(
                        (art) =>
                          `<div class="flex items-center justify-between gap-2 flex-wrap">
                            <a href="${esc(safeUrl(art.url))}" target="_blank" rel="noopener" class="text-sky-300 hover:underline truncate max-w-2xl">${esc(art.title)} ↗</a>
                            <span class="text-slate-500 font-mono shrink-0">${esc(art.sourceName)} · ${esc(art.date || "")}</span>
                          </div>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>
          <button type="button" data-star-theme="${esc(theme.id)}" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 ${starred ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-slate-800 border-slate-600 text-slate-300"}">
            ${starred ? "★ 已加星號" : "☆ 加入星號"}
          </button>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">題材 5 日三大法人</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowAll.net5)}">${esc(fmtYi(flowAll.net5, 1, true))}</div>
            <div class="text-[10px] text-slate-500">20日 ${esc(fmtYi(flowAll.net20, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">題材 5 日外資</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowF.net5)}">${esc(fmtYi(flowF.net5, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">題材 5 日投信</div>
            <div class="text-base font-mono font-extrabold mt-0.5 ${twColor(flowT.net5)}">${esc(fmtYi(flowT.net5, 1, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-slate-400 text-[11px]">最近交易日漲跌家數</div>
            <div class="text-sm font-mono font-bold mt-1">
              <span class="text-rose-400">▲${flowAll.up}</span> / <span class="text-emerald-400">▼${flowAll.dn}</span> / <span class="text-slate-400">─${flowAll.fl}</span>
            </div>
            <div class="text-[10px] text-slate-500">共 ${theme.members.length} 檔成分股</div>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold text-slate-300">📝 題材研究筆記（自動同步雲端）</label>
          <textarea data-note-bucket="themeNotes" data-note-key="${esc(theme.id)}" rows="2" placeholder="記錄供應鏈瓶頸、關鍵法說進度與強勢領漲股..." class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-sky-400">${esc(note)}</textarea>
        </div>
      </section>

      <!-- Add Member Inline Form -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-sm font-extrabold text-white">🔗 供應鏈節點與成分股 (${memberRows.length}/${allMemberRows.length} 檔)</h2>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950 text-[11px]">
              <button type="button" data-tm-filter="ALL" class="px-2 py-1 font-semibold cursor-pointer ${app.themeMemberFilter === "ALL" ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">全部 (${allMemberRows.length})</button>
              <button type="button" data-tm-filter="core" class="px-2 py-1 font-semibold cursor-pointer ${app.themeMemberFilter === "core" ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">💎 本業核心 (${cntCore})</button>
              ${cntSub > 0 ? `<button type="button" data-tm-filter="sub" class="px-2 py-1 font-semibold cursor-pointer ${app.themeMemberFilter === "sub" ? "bg-amber-500 text-slate-950" : "text-amber-300 hover:bg-slate-800"}">🐣 母以子貴／轉投資 (${cntSub})</button>` : ""}
              ${cntAuto > 0 ? `<button type="button" data-tm-filter="auto" class="px-2 py-1 font-semibold cursor-pointer ${app.themeMemberFilter === "auto" ? "bg-violet-500 text-white" : "text-violet-300 hover:bg-slate-800"}">🤖 新聞補入 (${cntAuto})</button>` : ""}
            </div>
            ${
              (app.user.removedThemeMembers?.[theme.id]?.length || 0) > 0
                ? `<button type="button" data-restore-members="${esc(theme.id)}" class="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] text-slate-300 cursor-pointer">↺ 還原已移出 (${app.user.removedThemeMembers[theme.id].length})</button>`
                : ""
            }
          </div>
          <form id="form-add-theme-member" data-theme-id="${esc(theme.id)}" class="flex items-center gap-1.5 flex-wrap">
            <input id="add-m-code" type="text" placeholder="股號 (如 2308)" required class="w-28 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 font-mono" />
            <input id="add-m-stage" type="text" placeholder="供應鏈環節 (如 減速機)" class="w-36 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100" />
            <input id="add-m-role" type="text" placeholder="角色說明 (選填)" class="w-44 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100" />
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">➕ 加入個股</button>
          </form>
        </div>

        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-2.5 w-8">⭐</th>
                <th class="py-2.5 px-2.5">股號 / 名稱</th>
                <th class="py-2.5 px-2.5">供應鏈環節</th>
                <th class="py-2.5 px-2.5">角色定位</th>
                <th class="py-2.5 px-2.5 text-right">收盤價</th>
                <th class="py-2.5 px-2.5 text-right">5日法人</th>
                <th class="py-2.5 px-2.5 text-right">20日法人</th>
                <th class="py-2.5 px-2.5 text-center">連買賣</th>
                <th class="py-2.5 px-2.5 text-right">月營收YoY</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${memberRows
                .map(({ m, c, snap, fl, starred: st }) => {
                  const streakTxt =
                    fl.streak.days >= 2
                      ? `<span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${fl.streak.dir > 0 ? "bg-rose-500/15 border-rose-400/40 text-rose-300" : "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"}">${fl.streak.dir > 0 ? "連買" : "連賣"}${fl.streak.days}日</span>`
                      : `<span class="text-slate-600">—</span>`;
                  const stageCls = isSubMember(m)
                    ? "bg-amber-500/20 border-amber-400/55 text-amber-200 font-bold"
                    : m.autoAdded
                    ? m.autoKind === "pivot"
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-bold"
                      : "bg-violet-500/20 border-violet-400/50 text-violet-200 font-semibold"
                    : "bg-sky-500/15 border-sky-400/30 text-sky-200";
                  const srcLink = m.sourceUrl ? safeUrl(m.sourceUrl) : "";
                  const roleCell = srcLink
                    ? `<a href="${esc(srcLink)}" target="_blank" rel="noopener" class="text-sky-300 hover:underline" title="${esc(m.sourceTitle || m.role || "")}">${esc(m.role || m.sourceTitle || "查看原文")} ↗</a>${m.addedAt ? `<span class="ml-1 text-[10px] text-slate-500 font-mono">(${esc(m.addedAt.slice(5))})</span>` : ""}`
                    : `${esc(m.role || "—")}`;
                  return `
                    <tr class="row-click" data-open-company="${esc(m.code)}">
                      <td class="py-2 px-2.5" data-stop-row="1">
                        <button type="button" data-star-comp="${esc(m.code)}" class="text-sm cursor-pointer ${st ? "text-amber-400" : "text-slate-600 hover:text-amber-300"}">${st ? "★" : "☆"}</button>
                      </td>
                      <td class="py-2 px-2.5">
                        <span class="font-mono font-bold text-sky-300">${esc(m.code)}</span>
                        <span class="ml-1.5 font-semibold text-white">${esc(c?.n || "(興櫃/非上市櫃)")}</span>
                      </td>
                      <td class="py-2 px-2.5"><span class="px-2 py-0.5 rounded border text-[11px] ${stageCls}">${esc(m.stage || "核心")}</span></td>
                      <td class="py-2 px-2.5 text-slate-300 max-w-xs truncate" ${srcLink ? 'data-stop-row="1"' : ""} title="${esc(m.sourceTitle || m.role || "")}">${roleCell}</td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-200">${snap.close != null ? snap.close.toFixed(2) : "—"}</td>
                      <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(fl.net5)}">${esc(fmtYi(fl.net5, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(fl.net20)}">${esc(fmtYi(fl.net20, 1, true))}</td>
                      <td class="py-2 px-2.5 text-center">${streakTxt}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(snap.ryoy)}">${esc(fmtSignedPct(snap.ryoy, 1))}</td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ── VIEW 3: 資金流向（盤後＋盤中） ───────────────────────────
  function renderFlowView() {
    const modeSwitch = `
      <section class="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div class="inline-flex rounded-xl border border-slate-700 overflow-hidden bg-slate-950 p-0.5">
          <button type="button" data-flow-mode="eod" class="px-3.5 py-1.5 rounded-lg font-extrabold cursor-pointer ${app.flowMode === "eod" ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">
            📊 盤後資金流向（板塊＋個股＋成交熱度）
          </button>
          <button type="button" data-flow-mode="intraday" class="px-3.5 py-1.5 rounded-lg font-extrabold cursor-pointer ${app.flowMode === "intraday" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">
            ⚡ 盤中即時資金（TWSE MIS 全市場）
          </button>
        </div>
        <div class="text-[11px] text-slate-400">
          ${
            app.flowMode === "eod"
              ? `資料區間：${esc(app.flow.dates[0])} ～ ${esc(app.flow.dates[app.flow.dates.length - 1])}（共 ${app.flow.dates.length} 交易日）`
              : `盤中透過 Cloudflare Worker 掃描全市場 2,005 檔即時成交（4 秒 SWR 零等待背景刷新 · 每 5 秒靜默同步 · 09:00～13:35 背景每 1 分鐘自動留存軌跡）`
          }
        </div>
      </section>
    `;

    return modeSwitch + (app.flowMode === "intraday" ? renderIntradayFlow() : renderEodFlow());
  }

  function renderSignalsBannerAndModal(dates, asOf) {
    const sig = computeStockSignals(asOf);
    const activeIdx = sig.flat.length > 0 ? app.flowSignalIdx % sig.flat.length : 0;
    const lead = sig.flat[activeIdx] || null;
    const mmdd = (dates[asOf] || "").slice(5);
    const totalCount =
      sig.bothBuy.length +
      sig.bothSell.length +
      sig.streakForeignBuy.length +
      sig.streakForeignSell.length +
      sig.streakTrustBuy.length +
      sig.streakTrustSell.length +
      sig.heatSurge.length;

    const banner = `
      <section class="rounded-2xl border border-sky-500/35 bg-slate-900/95 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <span class="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/45 text-sky-200 font-extrabold shrink-0">⚡ ${esc(mmdd)} 近5日籌碼重點</span>
          ${
            lead
              ? `<button type="button" data-jump-signal="${esc(lead.jump)}" class="truncate text-left font-semibold ${lead.tone} hover:underline cursor-pointer" title="點擊一鍵定位該股">${esc(lead.text)}</button>`
              : `<span class="text-slate-400">此基準日無極端集中訊號</span>`
          }
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${
            sig.flat.length > 1
              ? `<button type="button" id="btn-next-signal" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200 cursor-pointer" title="切換下一則重點">下一則 (${activeIdx + 1}/${sig.flat.length})</button>`
              : ""
          }
          <button type="button" id="btn-open-signals" class="px-2.5 py-1 rounded-lg bg-sky-600/25 hover:bg-sky-600/40 border border-sky-400/50 text-[11px] font-bold text-sky-200 cursor-pointer">
            全部重點 (${totalCount}) ＋
          </button>
        </div>
      </section>`;

    if (!app.flowSignalsOpen) return banner;

    const renderSigRow = (label, right, jump, tone) => `
      <button type="button" data-jump-signal="${esc(jump)}" class="w-full text-left px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/50 flex items-center justify-between gap-2 transition cursor-pointer">
        <span class="font-semibold ${tone} truncate">${label}</span>
        <span class="font-mono text-[11px] text-slate-300 shrink-0">${right}</span>
      </button>`;

    const L = sig.leaders;
    const modal = `
      <div data-close-signals-modal="1" class="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-5 space-y-4 text-xs max-h-[88vh] overflow-y-auto tbl-scroll" data-stop-signals-modal="1">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div class="text-[11px] font-mono text-sky-300">${esc(dates[asOf])} ｜ 近 5 個交易日全市場自動偵測</div>
              <h3 class="text-base font-extrabold text-white mt-0.5">⚡ 近 5 日個股籌碼重點速報（點擊任一列一鍵定位）</h3>
            </div>
            <button type="button" data-close-signals-modal="1" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer">✕</button>
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-extrabold text-rose-300 uppercase tracking-wide">🤝 外資 ＋ 投信 土洋同向共振</div>
            ${
              sig.bothBuy.length + sig.bothSell.length === 0
                ? `<div class="text-slate-500 py-1">本日無符合門檻之土洋同步大額進出股</div>`
                : [
                    ...sig.bothBuy.map((b) =>
                      renderSigRow(
                        `🔴 土洋同買｜${esc(b.name)} (${esc(b.code)})`,
                        `外資 ${esc(fmtYi(b.f5, 1, true))} · 投信 ${esc(fmtYi(b.t5, 1, true))}`,
                        `stock|total|inflow|${b.code}`,
                        "text-rose-200"
                      )
                    ),
                    ...sig.bothSell.map((b) =>
                      renderSigRow(
                        `🟢 土洋同賣｜${esc(b.name)} (${esc(b.code)})`,
                        `外資 ${esc(fmtYi(b.f5, 1, true))} · 投信 ${esc(fmtYi(b.t5, 1, true))}`,
                        `stock|total|outflow|${b.code}`,
                        "text-emerald-200"
                      )
                    ),
                  ].join("")
            }
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold text-sky-300">🏆 買賣超第 1 名龍頭</div>
              ${L.topTotalBuy ? renderSigRow(`三大法人買超 #1｜${esc(L.topTotalBuy.name)} (${esc(L.topTotalBuy.code)})`, esc(fmtYi(L.topTotalBuy.val, 1, true)), `stock|total|both|${L.topTotalBuy.code}`, "text-rose-200") : ""}
              ${L.topTotalSell ? renderSigRow(`三大法人賣超 #1｜${esc(L.topTotalSell.name)} (${esc(L.topTotalSell.code)})`, esc(fmtYi(L.topTotalSell.val, 1, true)), `stock|total|both|${L.topTotalSell.code}`, "text-emerald-200") : ""}
              ${L.topForBuy ? renderSigRow(`外資買超 #1｜${esc(L.topForBuy.name)} (${esc(L.topForBuy.code)})`, esc(fmtYi(L.topForBuy.val, 1, true)), `stock|foreign|both|${L.topForBuy.code}`, "text-rose-200") : ""}
              ${L.topForSell ? renderSigRow(`外資賣超 #1｜${esc(L.topForSell.name)} (${esc(L.topForSell.code)})`, esc(fmtYi(L.topForSell.val, 1, true)), `stock|foreign|both|${L.topForSell.code}`, "text-emerald-200") : ""}
              ${L.topTruBuy ? renderSigRow(`投信買超 #1｜${esc(L.topTruBuy.name)} (${esc(L.topTruBuy.code)})`, esc(fmtYi(L.topTruBuy.val, 1, true)), `stock|trust|both|${L.topTruBuy.code}`, "text-amber-200") : ""}
              ${L.topTruSell ? renderSigRow(`投信賣超 #1｜${esc(L.topTruSell.name)} (${esc(L.topTruSell.code)})`, esc(fmtYi(L.topTruSell.val, 1, true)), `stock|trust|both|${L.topTruSell.code}`, "text-emerald-200") : ""}
            </div>

            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold text-amber-300">🔁 連續 5 日以上買賣超</div>
              ${[
                ...sig.streakForeignBuy.slice(0, 3).map((s) =>
                  renderSigRow(`外資連買 ${s.days} 日｜${esc(s.name)} (${esc(s.code)})`, `5日 ${esc(fmtYi(s.val5, 1, true))}`, `stock|foreign|inflow|${s.code}`, "text-rose-200")
                ),
                ...sig.streakTrustBuy.slice(0, 3).map((s) =>
                  renderSigRow(`投信連買 ${s.days} 日｜${esc(s.name)} (${esc(s.code)})`, `5日 ${esc(fmtYi(s.val5, 1, true))}`, `stock|trust|inflow|${s.code}`, "text-amber-200")
                ),
                ...sig.streakForeignSell.slice(0, 2).map((s) =>
                  renderSigRow(`外資連賣 ${s.days} 日｜${esc(s.name)} (${esc(s.code)})`, `5日 ${esc(fmtYi(s.val5, 1, true))}`, `stock|foreign|outflow|${s.code}`, "text-emerald-200")
                ),
                ...sig.streakTrustSell.slice(0, 2).map((s) =>
                  renderSigRow(`投信連賣 ${s.days} 日｜${esc(s.name)} (${esc(s.code)})`, `5日 ${esc(fmtYi(s.val5, 1, true))}`, `stock|trust|outflow|${s.code}`, "text-emerald-200")
                ),
              ].join("") || `<div class="text-slate-500 py-1">無連買賣 5 日個股</div>`}
            </div>
          </div>

          ${
            sig.heatSurge.length > 0
              ? `<div class="space-y-1.5">
                  <div class="text-[11px] font-extrabold text-sky-300">🔥 成交量急增溫且上漲（成交 ≥ 10 億）</div>
                  ${sig.heatSurge
                    .map((h) =>
                      renderSigRow(
                        `🔥 ${esc(h.name)} (${esc(h.code)}) 成交 ${esc(fmtYi(h.tv1, 1, false))}`,
                        `增溫 +${h.heatPct.toFixed(0)}% · 當日 ${esc(fmtSignedPct(h.pct1, 2))}`,
                        `heat|total|both|${h.code}`,
                        "text-sky-200"
                      )
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      </div>`;

    return banner + modal;
  }

  function renderStockFocusCard(code, mode, dates, asOf) {
    const comp = app.companyByCode.get(code);
    const st = app.flow?.stocks?.[code];
    if (!comp || !st) return "";

    const ind = app.industryByCode.get(comp.ic);
    const themes = getThemesForCompany(code);
    const inv = app.flowInv;
    const ps = getStockPriceSeries(code);
    const hm = calcStockHeatMetrics(code, asOf);
    const ranksNow = getStockDayRanks(asOf, inv);

    const net1 = stockValAt(st, inv, asOf);
    const net5 = calcStockRolling5(st, inv, asOf);
    const prevNet5 = asOf > 0 ? calcStockRolling5(st, inv, asOf - 1) : 0;
    const delta5 = net5 - prevNet5;
    const f5 = calcStockRolling5(st, "foreign", asOf);
    const t5 = calcStockRolling5(st, "trust", asOf);
    const d5 = calcStockRolling5(st, "dealer", asOf);
    const ret5 = calcStockRet5(code, asOf);
    const pct1 = ps ? ps.pcts[asOf] || 0 : 0;
    const close = ps ? ps.closes[asOf] || 0 : 0;

    const inR = ranksNow.inflowRank.get(code);
    const outR = ranksNow.outflowRank.get(code);
    const tvR = ranksNow.tvRank.get(code);
    const rankLabel =
      mode === "heat"
        ? tvR
          ? `成交額第 ${tvR} 名`
          : "—"
        : inR
        ? `流入第 ${inR} 名`
        : outR
        ? `流出第 ${outR} 名`
        : "平盤";

    const starred = isStarred("starredCompanies", code);

    // 4 KPI Cards (zero duplicates!)
    const kpis =
      mode === "heat"
        ? `
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">當日成交金額</div>
            <div class="text-lg font-mono font-extrabold text-white mt-0.5">${esc(fmtYi(hm.tv1, 2, false))}</div>
            <div class="text-[10px] text-slate-500">收盤 ${close > 0 ? close.toFixed(2) : "—"} 元</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">前 5 日均量 / 增溫幅</div>
            <div class="text-lg font-mono font-extrabold ${twColor(hm.heatPct)} mt-0.5">${hm.heatPct >= 0 ? "+" : ""}${hm.heatPct.toFixed(1)}%</div>
            <div class="text-[10px] text-slate-500">前 5 日均 ${esc(fmtYi(hm.avg5Tv, 2, false))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">全市場成交占比</div>
            <div class="text-lg font-mono font-extrabold text-sky-300 mt-0.5">${hm.sharePct.toFixed(2)}%</div>
            <div class="text-[10px] text-slate-500">全市場成交排行 ${tvR ? `#${tvR}` : "—"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">當日 / 近 5 日漲跌幅</div>
            <div class="text-lg font-mono font-extrabold ${twColor(pct1)} mt-0.5">${esc(fmtSignedPct(pct1, 2))}</div>
            <div class="text-[10px] font-mono ${twColor(ret5)}">近 5 日累計 ${esc(fmtSignedPct(ret5, 2))}</div>
          </div>`
        : `
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">當日 ${esc(INV_LABELS[inv])}淨額</div>
            <div class="text-lg font-mono font-extrabold ${twColor(net1)} mt-0.5">${esc(fmtYi(net1, 2, true))}</div>
            <div class="text-[10px] text-slate-500">${esc(dates[asOf])} · ${esc(rankLabel)}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">近 5 日 ${esc(INV_LABELS[inv])}累計</div>
            <div class="text-lg font-mono font-extrabold ${twColor(net5)} mt-0.5">${esc(fmtYi(net5, 2, true))}</div>
            <div class="text-[10px] font-mono ${twColor(delta5)}">較前日變化 ${esc(fmtYi(delta5, 2, true))}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">近 5 日累計漲跌幅</div>
            <div class="text-lg font-mono font-extrabold ${twColor(ret5)} mt-0.5">${esc(fmtSignedPct(ret5, 2))}</div>
            <div class="text-[10px] font-mono text-slate-400">收盤 ${close > 0 ? close.toFixed(2) : "—"} · 當日 <span class="${twColor(pct1)}">${esc(fmtSignedPct(pct1, 2))}</span></div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div class="text-[11px] text-slate-400">近 5 日三法人同步拆解</div>
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div class="flex justify-between"><span class="text-slate-400">外資</span><span class="font-bold ${twColor(f5)}">${esc(fmtYi(f5, 1, true))}</span></div>
              <div class="flex justify-between"><span class="text-slate-400">投信</span><span class="font-bold ${twColor(t5)}">${esc(fmtYi(t5, 1, true))}</span></div>
              <div class="flex justify-between"><span class="text-slate-400">自營</span><span class="font-bold ${twColor(d5)}">${esc(fmtYi(d5, 1, true))}</span></div>
            </div>
          </div>`;

    // 5-day rolling replay table (asOf - 4 .. asOf), clickable rows jump replay date!
    const dayRows = [];
    const startIdx = Math.max(0, asOf - 4);
    for (let i = startIdx; i <= asOf; i++) {
      const rMap = getStockDayRanks(i, inv);
      const isActive = i === asOf;
      const dPct1 = ps ? ps.pcts[i] || 0 : 0;
      const dRet5 = calcStockRet5(code, i);
      if (mode === "heat") {
        const dHm = calcStockHeatMetrics(code, i);
        const dTot = stockValAt(st, "total", i);
        const rTv = rMap.tvRank.get(code);
        dayRows.push(`
          <tr data-jump-flow-date="${i}" class="row-click ${isActive ? "bg-sky-500/15" : ""}">
            <td class="py-2 px-2.5 font-mono font-bold ${isActive ? "text-sky-300" : "text-slate-300"}">${esc(dates[i])}${isActive ? " ●" : ""}</td>
            <td class="py-2 px-2.5 text-right font-mono font-bold text-white">${esc(fmtYi(dHm.tv1, 2, false))}</td>
            <td class="py-2 px-2.5 text-right font-mono text-slate-400">${esc(fmtYi(dHm.avg5Tv, 2, false))}</td>
            <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(dHm.heatPct)}">${dHm.heatPct >= 0 ? "+" : ""}${dHm.heatPct.toFixed(1)}%</td>
            <td class="py-2 px-2.5 text-right font-mono text-sky-300">${dHm.sharePct.toFixed(2)}%</td>
            <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(dPct1)}">${esc(fmtSignedPct(dPct1, 2))}</td>
            <td class="py-2 px-2.5 text-right font-mono ${twColor(dTot)}">${esc(fmtYi(dTot, 2, true))}</td>
            <td class="py-2 px-2.5 text-right font-mono text-slate-300">${rTv ? `第 ${rTv} 名` : "—"}</td>
          </tr>`);
      } else {
        const dVal1 = stockValAt(st, inv, i);
        const dVal5 = calcStockRolling5(st, inv, i);
        const dPrev5 = i > 0 ? calcStockRolling5(st, inv, i - 1) : 0;
        const dDelta = dVal5 - dPrev5;
        const dF1 = stockValAt(st, "foreign", i);
        const dT1 = stockValAt(st, "trust", i);
        const rIn = rMap.inflowRank.get(code);
        const rOut = rMap.outflowRank.get(code);
        const rTxt = rIn ? `流入 #${rIn}` : rOut ? `流出 #${rOut}` : "—";
        dayRows.push(`
          <tr data-jump-flow-date="${i}" class="row-click ${isActive ? "bg-sky-500/15" : ""}">
            <td class="py-2 px-2.5 font-mono font-bold ${isActive ? "text-sky-300" : "text-slate-300"}">${esc(dates[i])}${isActive ? " ●" : ""}</td>
            <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(dVal1)}">${esc(fmtYi(dVal1, 2, true))}</td>
            <td class="py-2 px-2.5 text-right font-mono font-extrabold ${twColor(dVal5)}">${esc(fmtYi(dVal5, 2, true))}</td>
            <td class="py-2 px-2.5 text-right font-mono ${twColor(dDelta)}">${esc(fmtYi(dDelta, 2, true))}</td>
            <td class="py-2 px-2.5 text-right font-mono text-[11px]"><span class="${twColor(dF1)}">${esc(fmtYi(dF1, 1, true))}</span> <span class="text-slate-600">/</span> <span class="${twColor(dT1)}">${esc(fmtYi(dT1, 1, true))}</span></td>
            <td class="py-2 px-2.5 text-right font-mono ${twColor(dPct1)}">${esc(fmtSignedPct(dPct1, 2))}</td>
            <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(dRet5)}">${esc(fmtSignedPct(dRet5, 2))}</td>
            <td class="py-2 px-2.5 text-right font-mono ${rIn ? "text-rose-300" : rOut ? "text-emerald-300" : "text-slate-400"}">${esc(rTxt)}</td>
          </tr>`);
      }
    }

    const themeBadges = themes
      .map((t) => {
        const isSub = /母以子貴|轉投資/.test(t.stage || "");
        const cls = isSub
          ? "bg-amber-500/15 hover:bg-amber-500/30 border-dashed border-amber-400/55 text-amber-200"
          : "bg-sky-500/15 hover:bg-sky-500/30 border-sky-400/45 text-sky-200";
        return `<button type="button" data-open-theme="${esc(t.theme.id)}" title="${esc(t.role || "")}" class="px-2 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer ${cls}">${isSub ? "🐣" : "🚀"} ${esc(t.theme.name)}</button>`;
      })
      .join("");

    return `
      <section class="rounded-2xl border border-sky-500/45 bg-slate-900/95 p-4 space-y-3.5 text-xs">
        <div class="flex flex-wrap items-start justify-between gap-2.5">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">STOCK FOCUS</span>
              <span class="text-base font-extrabold text-white">${esc(comp.n)}</span>
              <span class="font-mono font-bold text-sky-300">${esc(code)}</span>
              <span class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300">${comp.m === "L" ? "上市" : "上櫃"}</span>
              <span class="px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-[10px] font-mono text-slate-200">${esc(dates[asOf])} · ${esc(rankLabel)}</span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${ind ? `<button type="button" data-open-ind="${esc(ind.code)}" class="px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-semibold text-slate-200 cursor-pointer">🏭 ${esc(ind.name)}</button>` : ""}
              ${themeBadges || `<span class="text-[10px] text-slate-500">暫未歸類新興題材</span>`}
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-star-comp="${esc(code)}" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs cursor-pointer ${starred ? "text-amber-300 border-amber-400/50" : "text-slate-300"}">${starred ? "★ 已收藏" : "☆ 收藏"}</button>
            <button type="button" data-open-company="${esc(code)}" class="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer">前往個股財報頁 →</button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          ${kpis}
        </div>

        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              ${
                mode === "heat"
                  ? `<tr>
                      <th class="py-2 px-2.5">回放日（點擊切換）</th>
                      <th class="py-2 px-2.5 text-right">當日成交額</th>
                      <th class="py-2 px-2.5 text-right">前 5 日均額</th>
                      <th class="py-2 px-2.5 text-right">成交增溫%</th>
                      <th class="py-2 px-2.5 text-right">市場占比</th>
                      <th class="py-2 px-2.5 text-right">當日漲跌%</th>
                      <th class="py-2 px-2.5 text-right">三大法人當日</th>
                      <th class="py-2 px-2.5 text-right">成交額排行</th>
                    </tr>`
                  : `<tr>
                      <th class="py-2 px-2.5">回放日（點擊切換）</th>
                      <th class="py-2 px-2.5 text-right">當日淨額</th>
                      <th class="py-2 px-2.5 text-right">近 5 日累計</th>
                      <th class="py-2 px-2.5 text-right">較前日變化</th>
                      <th class="py-2 px-2.5 text-right">外資 / 投信(當日)</th>
                      <th class="py-2 px-2.5 text-right">當日漲跌%</th>
                      <th class="py-2 px-2.5 text-right">近 5 日漲跌%</th>
                      <th class="py-2 px-2.5 text-right">當日排名</th>
                    </tr>`
              }
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${dayRows.join("")}
            </tbody>
          </table>
        </div>
      </section>`;
  }

  function renderStockFlowWorkspace(dates, asOf, mkt) {
    const inv = app.flowInv;
    const dir = app.flowStockDir;
    const cnt = app.flowStockCount;
    const mktFilter = app.flowStockMarket;
    const themeFilter = app.flowStockTheme || "ALL";
    const pureOnly = Boolean(app.flowThemePureOnly);
    const allowedSet = getStockThemeAllowedSet(themeFilter, pureOnly);
    const activeThemeObj =
      themeFilter !== "ALL" && themeFilter !== "ANY_THEME"
        ? getResolvedThemes().find((t) => t.id === themeFilter) || null
        : null;

    const allStocks = [];
    for (const [code, st] of Object.entries(app.flow?.stocks || {})) {
      if (allowedSet && !allowedSet.has(code)) continue;
      const comp = app.companyByCode.get(code);
      if (!comp) continue;
      if (mktFilter !== "ALL" && comp.m !== mktFilter) continue;
      const net1 = stockValAt(st, inv, asOf);
      const net5 = calcStockRolling5(st, inv, asOf);
      if (net5 === 0 && net1 === 0) continue;
      const prevNet5 = asOf > 0 ? calcStockRolling5(st, inv, asOf - 1) : null;
      const delta5 = prevNet5 !== null ? net5 - prevNet5 : 0;
      const prevPrevNet5 = asOf > 1 ? calcStockRolling5(st, inv, asOf - 2) : null;
      const prevDelta5 = prevNet5 !== null && prevPrevNet5 !== null ? prevNet5 - prevPrevNet5 : null;
      const ret5 = calcStockRet5(code, asOf);
      const ps = getStockPriceSeries(code);
      const pct1 = ps ? ps.pcts[asOf] || 0 : 0;
      allStocks.push({
        code,
        name: comp.n,
        market: comp.m,
        ic: comp.ic,
        net1,
        net5,
        delta5,
        prevNet5,
        prevDelta5,
        ret5,
        pct1,
        f5: calcStockRolling5(st, "foreign", asOf),
        t5: calcStockRolling5(st, "trust", asOf),
      });
    }

    const inflows = allStocks.filter((s) => s.net5 > 0).sort((a, b) => b.net5 - a.net5);
    const outflows = allStocks.filter((s) => s.net5 < 0).sort((a, b) => a.net5 - b.net5);

    let inList = [];
    let outList = [];
    if (dir === "inflow") {
      inList = inflows.slice(0, cnt);
    } else if (dir === "outflow") {
      outList = outflows.slice(0, cnt);
    } else {
      const nIn = Math.floor(cnt / 2);
      const nOut = cnt - nIn;
      inList = inflows.slice(0, nIn);
      outList = outflows.slice(0, nOut);
    }

    const displayItems = [...inList, ...outList];
    const inAllowed = !allowedSet || allowedSet.has(app.flowStockSelected);
    if (!app.flowStockSelected || !app.companyByCode.has(app.flowStockSelected) || !inAllowed) {
      app.flowStockSelected = displayItems[0]?.code || allStocks[0]?.code || "2330";
    }
    const selCode = app.flowStockSelected;
    app._lastStockFlowMap = new Map(displayItems.map((d) => [d.code, d]));

    // Independent side normalization (fixes MoneyFlow bug where one giant outlier crushes opposite side bars!)
    const maxIn = Math.max(1, ...inList.map((d) => Math.abs(d.net5)));
    const maxOut = Math.max(1, ...outList.map((d) => Math.abs(d.net5)));

    const renderRankSide = (list, title, tone, barBg, maxVal) => `
      <div class="space-y-1">
        <div class="flex items-center justify-between px-1 text-[11px] font-extrabold ${tone}">
          <span>${title}</span>
          <span class="font-mono text-slate-400">${list.length} 檔</span>
        </div>
        ${
          list.length === 0
            ? `<div class="text-[11px] text-slate-500 px-2 py-2">無符合個股</div>`
            : list
                .map((s, idx) => {
                  const pctW = Math.max(4, Math.min(100, (Math.abs(s.net5) / maxVal) * 100));
                  const isSel = s.code === selCode;
                  const topThm = !activeThemeObj ? getThemesForCompany(s.code)[0]?.theme?.name?.split("·")[0]?.trim() : "";
                  return `
                    <button type="button" data-select-stock-flow="${esc(s.code)}" class="w-full relative overflow-hidden rounded-lg px-2.5 py-2 text-left flex items-center justify-between gap-2 border transition cursor-pointer ${isSel ? "border-sky-400 bg-sky-500/15 ring-1 ring-sky-400/50" : "border-slate-800/80 bg-slate-950/70 hover:border-slate-600"}">
                      <div class="absolute inset-y-0 left-0 ${barBg} pointer-events-none" style="width:${pctW.toFixed(1)}%"></div>
                      <div class="relative flex items-center gap-1.5 min-w-0">
                        <span class="font-mono text-[11px] font-bold text-slate-400 w-5 shrink-0">${String(idx + 1).padStart(2, "0")}</span>
                        <span class="font-bold text-white truncate">${esc(s.name)}</span>
                        <span class="font-mono text-[10px] text-slate-400 shrink-0">${esc(s.code)}</span>
                        ${topThm ? `<span class="hidden sm:inline-block px-1 py-0.5 rounded bg-slate-900/90 border border-slate-700/80 text-[9px] text-amber-200/90 truncate max-w-[66px]">${esc(topThm)}</span>` : ""}
                      </div>
                      <div class="relative text-right font-mono shrink-0 leading-tight">
                        <div class="font-extrabold text-xs ${twColor(s.net5)}">${esc(fmtYi(s.net5, 1, true))}</div>
                        <div class="text-[10px] ${twColor(s.ret5)}">${esc(fmtSignedPct(s.ret5, 2))}</div>
                      </div>
                    </button>`;
                })
                .join("")
        }
      </div>`;

    const rangeStart = dates[Math.max(0, asOf - 4)] || dates[0];
    const rangeEnd = dates[asOf] || dates[dates.length - 1];
    const scopeTitle = activeThemeObj
      ? `🚀 ${activeThemeObj.name}（${allStocks.length} 檔有效）`
      : themeFilter === "ANY_THEME"
      ? `🚀 全部題材股（${allStocks.length} 檔有效）`
      : "滾動 5 日";

    return `
      ${renderSignalsBannerAndModal(dates, asOf)}

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-2 flex-wrap">
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[
                ["both", "雙向觀察"],
                ["inflow", "流入最多"],
                ["outflow", "流出最多"],
              ]
                .map(
                  ([k, lbl]) =>
                    `<button type="button" data-stock-dir="${k}" class="px-2.5 py-1.5 font-bold cursor-pointer ${dir === k ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
                )
                .join("")}
            </div>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[10, 15, 20]
                .map(
                  (n) =>
                    `<button type="button" data-stock-count="${n}" class="px-2 py-1.5 font-mono font-bold cursor-pointer ${cnt === n ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}">${n}檔</button>`
                )
                .join("")}
            </div>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[
                ["ALL", "全市場"],
                ["L", "上市"],
                ["O", "上櫃"],
              ]
                .map(
                  ([k, lbl]) =>
                    `<button type="button" data-stock-mkt="${k}" class="px-2 py-1.5 font-semibold cursor-pointer ${mktFilter === k ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}">${lbl}</button>`
                )
                .join("")}
            </div>
            ${renderThemeFilterSelect(themeFilter)}
            ${
              themeFilter !== "ALL"
                ? `<button type="button" id="btn-flow-pure-toggle" class="px-2.5 py-1.5 rounded-lg border font-bold cursor-pointer ${pureOnly ? "bg-violet-600/30 border-violet-400 text-violet-100" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}" title="排除母以子貴、新聞補入及跨題材兆元大權值股，聚焦純題材中小股">
                    ${pureOnly ? "💎 純核心：開" : "💎 純核心：關"}
                  </button>`
                : ""
            }
          </div>
          <div class="flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
            <span>統計期間 <span class="font-mono text-sky-300 font-bold">${esc(rangeStart.slice(5))}～${esc(rangeEnd.slice(5))}</span></span>
            <span>｜</span>
            <span><span class="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1"></span>紅＝5日上漲</span>
            <span><span class="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>綠＝5日下跌</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          <!-- Left Ranking Panel -->
          <div class="lg:col-span-4 rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-3 max-h-[540px] overflow-y-auto tbl-scroll">
            <div class="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
              <span class="font-extrabold text-slate-200">📋 資金排行（${esc(scopeTitle)}）</span>
              <span>近 5 日淨額 / 漲跌幅</span>
            </div>
            ${dir !== "outflow" ? renderRankSide(inList, "🔴 資金流入", "text-rose-300", "bg-rose-500/20", maxIn) : ""}
            ${dir !== "inflow" ? renderRankSide(outList, "🟢 資金流出", "text-emerald-300", "bg-emerald-500/20", maxOut) : ""}
          </div>

          <!-- Right 4-Quadrant Bubble Chart -->
          <div class="lg:col-span-8 space-y-1.5">
            <div class="flex items-center justify-between flex-wrap gap-1 text-[11px] text-slate-400 px-1">
              <span>🫧 泡泡大小＝近5日淨買賣超金額｜點擊任一泡泡鎖定下方 <b class="text-sky-300">STOCK FOCUS</b></span>
              <span>${app.flowShowTrails ? "虛線箭頭＝較前一日移動軌跡" : "已隱藏移動軌跡"}</span>
            </div>
            ${buildStockFlowBubbleSvg(displayItems, { dir, inv, dates, asOf, selectedCode: selCode })}
          </div>
        </div>
      </section>

      ${renderStockFocusCard(selCode, "stock", dates, asOf)}
    `;
  }

  function renderTurnoverHeatWorkspace(dates, asOf) {
    const rankBy = app.flowHeatRank;
    const cnt = app.flowStockCount;
    const mktFilter = app.flowStockMarket;
    const themeFilter = app.flowStockTheme || "ALL";
    const pureOnly = Boolean(app.flowThemePureOnly);
    const allowedSet = getStockThemeAllowedSet(themeFilter, pureOnly);
    const activeThemeObj =
      themeFilter !== "ALL" && themeFilter !== "ANY_THEME"
        ? getResolvedThemes().find((t) => t.id === themeFilter) || null
        : null;
    const surgeMinTv = activeThemeObj ? 5000 : 50000; // 0.5億 for single theme, 5億 for whole market

    const allStocks = [];
    for (const [code, st] of Object.entries(app.flow?.stocks || {})) {
      if (allowedSet && !allowedSet.has(code)) continue;
      const comp = app.companyByCode.get(code);
      if (!comp) continue;
      if (mktFilter !== "ALL" && comp.m !== mktFilter) continue;
      const hm = calcStockHeatMetrics(code, asOf);
      if (!hm || hm.tv1 <= 0) continue;
      if (rankBy === "surge" && hm.tv1 < surgeMinTv) continue;
      allStocks.push({
        code,
        name: comp.n,
        market: comp.m,
        ic: comp.ic,
        ...hm,
        tot1: stockValAt(st, "total", asOf),
      });
    }

    if (rankBy === "surge") allStocks.sort((a, b) => b.heatPct - a.heatPct);
    else if (rankBy === "share") allStocks.sort((a, b) => b.sharePct - a.sharePct);
    else allStocks.sort((a, b) => b.tv1 - a.tv1);

    const displayItems = allStocks.slice(0, cnt);
    const inAllowed = !allowedSet || allowedSet.has(app.flowStockSelected);
    if (!app.flowStockSelected || !app.companyByCode.has(app.flowStockSelected) || !inAllowed) {
      app.flowStockSelected = displayItems[0]?.code || allStocks[0]?.code || "2330";
    }
    const selCode = app.flowStockSelected;
    app._lastHeatMap = new Map(displayItems.map((d) => [d.code, d]));

    const maxBar = Math.max(
      1,
      ...displayItems.map((d) => (rankBy === "surge" ? Math.max(0, d.heatPct) : rankBy === "share" ? d.sharePct : d.tv1))
    );
    const scopeTitle = activeThemeObj
      ? `🚀 ${activeThemeObj.name}（${allStocks.length} 檔）`
      : themeFilter === "ANY_THEME"
      ? `🚀 全部題材股（${allStocks.length} 檔）`
      : "全市場普通股";

    return `
      ${renderSignalsBannerAndModal(dates, asOf)}

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-2 flex-wrap">
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[
                ["amount", "成交金額"],
                ["surge", activeThemeObj ? "成交增溫 (≥0.5億)" : "成交增溫 (≥5億)"],
                ["share", "市場占比"],
              ]
                .map(
                  ([k, lbl]) =>
                    `<button type="button" data-heat-rank="${k}" class="px-2.5 py-1.5 font-bold cursor-pointer ${rankBy === k ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
                )
                .join("")}
            </div>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[10, 15, 20]
                .map(
                  (n) =>
                    `<button type="button" data-stock-count="${n}" class="px-2 py-1.5 font-mono font-bold cursor-pointer ${cnt === n ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}">${n}檔</button>`
                )
                .join("")}
            </div>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              ${[
                ["ALL", "全市場"],
                ["L", "上市"],
                ["O", "上櫃"],
              ]
                .map(
                  ([k, lbl]) =>
                    `<button type="button" data-stock-mkt="${k}" class="px-2 py-1.5 font-semibold cursor-pointer ${mktFilter === k ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}">${lbl}</button>`
                )
                .join("")}
            </div>
            ${renderThemeFilterSelect(themeFilter)}
            ${
              themeFilter !== "ALL"
                ? `<button type="button" id="btn-flow-pure-toggle" class="px-2.5 py-1.5 rounded-lg border font-bold cursor-pointer ${pureOnly ? "bg-violet-600/30 border-violet-400 text-violet-100" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}" title="排除母以子貴、新聞補入及跨題材兆元大權值股，聚焦純題材中小股">
                    ${pureOnly ? "💎 純核心：開" : "💎 純核心：關"}
                  </button>`
                : ""
            }
          </div>
          <div class="flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
            <span>基準日 <span class="font-mono text-amber-300 font-bold">${esc(dates[asOf])}</span></span>
            <span>｜</span>
            <span><span class="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1"></span>紅＝當日上漲</span>
            <span><span class="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>綠＝當日下跌</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          <div class="lg:col-span-4 rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-1.5 max-h-[540px] overflow-y-auto tbl-scroll">
            <div class="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
              <span class="font-extrabold text-slate-200">🔥 成交熱度排行（${esc(scopeTitle)}）</span>
              <span>成交額 / 當日漲跌</span>
            </div>
            ${displayItems
              .map((s, idx) => {
                const metric = rankBy === "surge" ? Math.max(0, s.heatPct) : rankBy === "share" ? s.sharePct : s.tv1;
                const pctW = Math.max(4, Math.min(100, (metric / maxBar) * 100));
                const isSel = s.code === selCode;
                const topThm = !activeThemeObj ? getThemesForCompany(s.code)[0]?.theme?.name?.split("·")[0]?.trim() : "";
                return `
                  <button type="button" data-select-stock-flow="${esc(s.code)}" class="w-full relative overflow-hidden rounded-lg px-2.5 py-2 text-left border transition cursor-pointer ${isSel ? "border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/50" : "border-slate-800/80 bg-slate-950/70 hover:border-slate-600"}">
                    <div class="absolute inset-y-0 left-0 bg-sky-500/15 pointer-events-none" style="width:${pctW.toFixed(1)}%"></div>
                    <div class="relative flex items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-mono text-[11px] font-bold text-slate-400 w-5 shrink-0">${String(idx + 1).padStart(2, "0")}</span>
                        <span class="font-bold text-white truncate">${esc(s.name)}</span>
                        <span class="font-mono text-[10px] text-slate-400 shrink-0">${esc(s.code)}</span>
                        ${topThm ? `<span class="hidden sm:inline-block px-1 py-0.5 rounded bg-slate-900/90 border border-slate-700/80 text-[9px] text-amber-200/90 truncate max-w-[66px]">${esc(topThm)}</span>` : ""}
                      </div>
                      <div class="text-right font-mono shrink-0 leading-tight">
                        <div class="font-extrabold text-xs text-white">${esc(fmtYi(s.tv1, 1, false))}</div>
                        <div class="text-[10px] font-bold ${twColor(s.pct1)}">${esc(fmtSignedPct(s.pct1, 2))}</div>
                      </div>
                    </div>
                    <div class="relative mt-1 pl-7 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                      <span class="${twColor(s.heatPct)}">增溫 ${s.heatPct >= 0 ? "+" : ""}${s.heatPct.toFixed(0)}%</span>
                      <span>· 占比 ${s.sharePct.toFixed(2)}%</span>
                      <span class="${twColor(s.ret5)}">· 5日 ${esc(fmtSignedPct(s.ret5, 1))}</span>
                    </div>
                  </button>`;
              })
              .join("")}
          </div>

          <div class="lg:col-span-8 space-y-1.5">
            <div class="flex items-center justify-between flex-wrap gap-1 text-[11px] text-slate-400 px-1">
              <span>🫧 泡泡大小＝當日成交金額｜X＝對前5日均量增溫%｜Y＝當日漲跌幅%</span>
              <span>${app.flowShowTrails ? "虛線箭頭＝昨日→今日熱度移動軌跡" : "已隱藏移動軌跡"}</span>
            </div>
            ${buildTurnoverHeatBubbleSvg(displayItems, { dates, asOf, selectedCode: selCode })}
          </div>
        </div>
      </section>

      ${renderStockFocusCard(selCode, "heat", dates, asOf)}
    `;
  }

  // ── 起漲前兆雷達（嚴選模式：族群整體放量＋買超/放量擴散度＋低基期剛點火） ──
  function computeEarlyRadar(asOf) {
    const pureTheme = Boolean(app.radarPureTheme);
    const cacheKey = `${asOf}|${pureTheme ? 1 : 0}`;
    if (app._radarCache.has(cacheKey)) return app._radarCache.get(cacheKey);

    const end = Math.max(0, asOf);
    // Rolling 5-day weeks going backwards from asOf (up to 4 weeks)
    const buckets = [];
    let cur = end;
    while (cur >= 0 && buckets.length < 4) {
      const a = Math.max(0, cur - 4);
      buckets.push([a, cur]);
      cur = a - 1;
    }
    buckets.reverse();
    const nw = buckets.length;

    const sumRange = (arr, a, b) => {
      let s = 0;
      if (!Array.isArray(arr)) return 0;
      for (let i = a; i <= b; i++) s += arr[i] || 0;
      return s;
    };

    const pad4 = (arr) => {
      const out = [0, 0, 0, 0];
      const off = 4 - arr.length;
      for (let i = 0; i < arr.length; i++) out[off + i] = arr[i];
      return out;
    };

    const calcStockRadar = (code) => {
      const st = app.flow?.stocks?.[code];
      if (!st) return null;
      const nRaw = buckets.map(([a, b]) => sumRange(st.n, a, b));
      const fRaw = buckets.map(([a, b]) => sumRange(st.f, a, b));
      const tRaw = buckets.map(([a, b]) => sumRange(st.t, a, b));
      const tvRaw = buckets.map(([a, b]) => sumRange(st.tv, a, b));

      let consecWeeks = 0;
      for (let i = nw - 1; i >= 0; i--) {
        if (nRaw[i] > 0) consecWeeks++;
        else break;
      }
      let trustConsecWeeks = 0;
      for (let i = nw - 1; i >= 0; i--) {
        if (tRaw[i] > 0) trustConsecWeeks++;
        else break;
      }

      const avgPrevTv =
        nw > 1 ? tvRaw.slice(0, nw - 1).reduce((a, b) => a + b, 0) / (nw - 1) : tvRaw[0] || 0;
      const tvLast = tvRaw[nw - 1] || 0;
      const nLast = nRaw[nw - 1] || 0;
      const tLast = tRaw[nw - 1] || 0;
      const volRatio = avgPrevTv > 0 ? tvLast / avgPrevTv : 0;
      let volStepUp = 0;
      for (let i = 1; i < nw; i++) {
        if (tvRaw[i] > tvRaw[i - 1]) volStepUp++;
      }

      const trustBuy = tLast > 0;
      const trustFirst =
        (nw >= 1 && tRaw[0] > 0 && fRaw[0] <= 0) ||
        (nw >= 3 && tRaw[nw - 2] > 0 && tRaw[nw - 3] <= 0 && tLast > 0);
      const trustFlip = nw >= 2 && tLast > 0 && tRaw[nw - 2] <= 0;

      const ps = getStockPriceSeries(code);
      let prev10Ret = null;
      let ret10 = null;
      let ret5 = null;
      let ret20 = null;
      if (ps && ps.closes.length > end) {
        const c = ps.closes;
        const startIdx = Math.max(0, end - 19);
        const midIdx = Math.max(startIdx, end - 10);
        const idx5 = Math.max(startIdx, end - 5);
        if (c[startIdx] > 0 && c[midIdx] > 0 && midIdx > startIdx) {
          prev10Ret = ((c[midIdx] - c[startIdx]) / c[startIdx]) * 100;
        }
        if (c[midIdx] > 0 && c[end] > 0 && end > midIdx) {
          ret10 = ((c[end] - c[midIdx]) / c[midIdx]) * 100;
        }
        if (c[idx5] > 0 && c[end] > 0 && end > idx5) {
          ret5 = ((c[end] - c[idx5]) / c[idx5]) * 100;
        }
        if (c[startIdx] > 0 && c[end] > 0) {
          ret20 = ((c[end] - c[startIdx]) / c[startIdx]) * 100;
        }
      }

      // Strict vs loose stock stages (v202 5Y verified: require total institutional net buy >=2W; Trust is bonus badge)
      const strictChipOk = consecWeeks >= 2 && tvLast >= 30000 && nLast >= 10000;
      const strictTrustOk = trustConsecWeeks >= 2 && tLast >= 5000;
      const strictVol = volRatio >= 1.8;
      const strictIgnite = ret5 !== null && ret5 >= 1.0 && ret5 <= 12.0;
      const lowBase = prev10Ret !== null ? prev10Ret < 10 : true;
      const effConsecWeeks = consecWeeks;
      const via = strictChipOk && strictTrustOk ? "C+T" : "C";

      let strictStage = "none";
      if (strictChipOk && strictVol && lowBase && strictIgnite) {
        strictStage = "golden";
      } else if (strictChipOk && strictVol && (!lowBase || (ret5 !== null && ret5 > 12))) {
        strictStage = "accel";
      } else if (consecWeeks >= 3 && tvLast >= 20000 && nLast >= 5000 && lowBase && volRatio >= 1.15) {
        strictStage = "lurk";
      }

      let looseStage = "none";
      if (consecWeeks >= 2 && volRatio >= 1.5 && lowBase && tvLast >= 5000) looseStage = "golden";
      else if (consecWeeks >= 2 && volRatio >= 1.5 && !lowBase && tvLast >= 5000) looseStage = "accel";
      else if (consecWeeks >= 2 && lowBase && tvLast >= 5000) looseStage = "lurk";

      const score =
        effConsecWeeks * 25 +
        Math.min(volRatio, 5) * 15 +
        volStepUp * 5 +
        (trustBuy ? 14 : 0) +
        (trustFirst ? 8 : 0) +
        (lowBase ? 15 : 0) +
        (strictStage === "golden" ? 40 : strictStage === "accel" ? 18 : strictStage === "lurk" ? 10 : 0);

      return {
        code,
        nW: pad4(nRaw),
        fW: pad4(fRaw),
        tW: pad4(tRaw),
        tvW: pad4(tvRaw),
        nLast,
        tLast,
        tvLast,
        consecWeeks,
        trustConsecWeeks,
        effConsecWeeks,
        via,
        volRatio,
        volStepUp,
        trustBuy,
        trustFirst,
        trustFlip,
        prev10Ret,
        ret10,
        ret5,
        ret20,
        strictStage,
        looseStage,
        score,
      };
    };

    const stockMap = new Map();
    const stocks = [];
    for (const code of Object.keys(app.flow?.stocks || {})) {
      const comp = app.companyByCode.get(code);
      if (!comp) continue;
      const r = calcStockRadar(code);
      if (!r) continue;
      r.name = comp.n;
      r.indCode = comp.ic;
      r.indName = app.industryByCode.get(comp.ic)?.name || "";
      stockMap.set(code, r);
      if (r.tvLast >= 5000 && (r.strictStage !== "none" || r.looseStage !== "none")) {
        stocks.push(r);
      }
    }

    const evalGroup = (kind, key, name, sub, codes) => {
      const valid = codes.map((c) => stockMap.get(c)).filter(Boolean);
      if (valid.length < 3) return null;

      const nRaw = new Array(nw).fill(0);
      const fRaw = new Array(nw).fill(0);
      const tRaw = new Array(nw).fill(0);
      const tvRaw = new Array(nw).fill(0);
      const prev10List = [];
      const ret10List = [];
      const ret5List = [];
      const active = [];
      const accumLeaders = [];

      for (const s of valid) {
        for (let i = 0; i < nw; i++) {
          const idx = 4 - nw + i;
          nRaw[i] += s.nW[idx];
          fRaw[i] += s.fW[idx];
          tRaw[i] += s.tW[idx];
          tvRaw[i] += s.tvW[idx];
        }
        if (s.prev10Ret !== null) prev10List.push(s.prev10Ret);
        if (s.ret10 !== null) ret10List.push(s.ret10);
        if (s.ret5 !== null) ret5List.push(s.ret5);
        if (s.tvLast >= 3000) {
          active.push(s);
          if (s.consecWeeks >= 2 && s.nLast > 0) accumLeaders.push(s);
        }
      }

      let consecWeeks = 0;
      for (let i = nw - 1; i >= 0; i--) {
        if (nRaw[i] > 0) consecWeeks++;
        else break;
      }
      let trustConsecWeeks = 0;
      for (let i = nw - 1; i >= 0; i--) {
        if (tRaw[i] > 0) trustConsecWeeks++;
        else break;
      }

      const avgPrevTv =
        nw > 1 ? tvRaw.slice(0, nw - 1).reduce((a, b) => a + b, 0) / (nw - 1) : tvRaw[0] || 0;
      const tvLast = tvRaw[nw - 1] || 0;
      const nLast = nRaw[nw - 1] || 0;
      const tLast = tRaw[nw - 1] || 0;
      const volRatio = avgPrevTv > 0 ? tvLast / avgPrevTv : 0;
      let volStepUp = 0;
      for (let i = 1; i < nw; i++) {
        if (tvRaw[i] > tvRaw[i - 1]) volStepUp++;
      }

      const nAct = active.length;
      const buyBreadth = nAct > 0 ? (active.filter((s) => s.nLast > 0).length / nAct) * 100 : 0;
      const volBreadth = nAct > 0 ? (active.filter((s) => s.volRatio >= 1.5).length / nAct) * 100 : 0;
      const hotMemberCnt = active.filter((s) => s.volRatio >= 1.5).length;

      const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
      const prev10Ret = avg(prev10List);
      const ret10 = avg(ret10List);
      const ret5 = avg(ret5List);

      const trustBuy = tLast > 0;
      const trustFirst =
        (nw >= 1 && tRaw[0] > 0 && fRaw[0] <= 0) ||
        (nw >= 3 && tRaw[nw - 2] > 0 && tRaw[nw - 3] <= 0 && tLast > 0);

      // Strict group rules (v202 5Y 1,230-day verified: Total >=2W beats Trust-only override on 5Y PF 2.71 vs 2.46;
      // Pure-core themes + TAIEX>=MA21: 10D WR 68.7%, PF 3.67, 20D +4.63% & positive Alpha all 5 years 2022-2026)
      const chipOk = consecWeeks >= 2 && nLast >= 20000 && buyBreadth >= 45;
      const trustOk = trustConsecWeeks >= 2 && tLast >= 10000;
      const effConsecWeeks = consecWeeks;
      const via = chipOk && trustOk ? "C+T" : "C";

      const strictBase =
        chipOk &&
        volRatio >= 1.45 &&
        volBreadth >= 25 &&
        (ret5 === null || ret5 > 1.0);
      const lowBase = (prev10Ret === null || prev10Ret < 10) && (ret10 === null || ret10 < 18);

      let strictStage = "none";
      if (strictBase && lowBase) strictStage = "golden";
      else if (strictBase && !lowBase) strictStage = "accel";
      else if (
        consecWeeks >= 3 &&
        buyBreadth >= 40 &&
        nLast >= 10000 &&
        lowBase &&
        volRatio >= 1.05
      ) {
        strictStage = "lurk";
      }

      let looseStage = "none";
      if (consecWeeks >= 2 && volRatio >= 1.3 && lowBase) looseStage = "golden";
      else if (consecWeeks >= 2 && volRatio >= 1.3 && !lowBase) looseStage = "accel";
      else if (consecWeeks >= 2 && lowBase) looseStage = "lurk";

      accumLeaders.sort((a, b) => b.effConsecWeeks - a.effConsecWeeks || b.nLast - a.nLast);
      const sampleCodes = accumLeaders.slice(0, 3).map((s) => `${s.code} ${s.name}`);

      const score =
        Math.min(volRatio, 4) * 20 +
        volBreadth * 0.5 +
        buyBreadth * 0.25 +
        effConsecWeeks * 12 +
        (ret5 !== null ? Math.max(-5, Math.min(ret5, 15)) * 2 : 0) +
        (trustBuy ? 10 : 0) +
        (trustOk ? 8 : 0) +
        (volStepUp === nw - 1 && nw >= 3 ? 10 : 0) +
        (strictStage === "golden" ? 35 : strictStage === "accel" ? 20 : strictStage === "lurk" ? 8 : 0);

      return {
        kind,
        key,
        name,
        sub,
        count: valid.length,
        nW: pad4(nRaw),
        fW: pad4(fRaw),
        tW: pad4(tRaw),
        tvW: pad4(tvRaw),
        nLast,
        tLast,
        tvLast,
        consecWeeks,
        trustConsecWeeks,
        effConsecWeeks,
        via,
        volRatio,
        volStepUp,
        buyBreadth,
        volBreadth,
        hotMemberCnt,
        trustBuy,
        trustFirst,
        prev10Ret,
        ret10,
        ret5,
        strictStage,
        looseStage,
        score,
        sampleCodes,
      };
    };

    const groups = [];
    for (const ind of app.meta.industries || []) {
      const codes = (app.companiesByInd.get(ind.code) || []).map((c) => c.c);
      const g = evalGroup("industry", ind.code, ind.name, ind.cluster || "官方產業", codes);
      if (g) groups.push(g);
    }
    const megaSet = getCrossMegaCapSet();
    for (const th of getResolvedThemes()) {
      const { members } = getThemeFilteredMembers(th, pureTheme, megaSet);
      const codes = members.map((m) => m.code);
      const g = evalGroup("theme", th.id, th.name, th.category || "新題材", codes);
      if (g) groups.push(g);
    }

    const res = { buckets, groups, stocks };
    app._radarCache.set(cacheKey, res);
    return res;
  }

  function getGlobalThemeBench(themeId, asOfIdx) {
    const gb = app.flow?.global_bench;
    if (!gb || !gb.by_theme || !themeId) return null;
    const arr = gb.by_theme[themeId];
    if (!Array.isArray(arr) || !arr.length) return null;
    const idx = Math.max(0, Math.min(arr.length - 1, Number(asOfIdx ?? (arr.length - 1))));
    const tup = arr[idx];
    if (!Array.isArray(tup) || tup.length < 5) return null;
    const [tier, uOk, uR20, jOk, jR20, uRs, jRs] = tup;
    const meta = gb.meta?.[themeId] || {};
    const tierMap = {
      dual_alpha: { rank: 4, label: "🏆 美日雙超額", cls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/60" },
      dual:       { rank: 3, label: "🌍 美日雙強",   cls: "bg-teal-500/18 text-teal-200 border-teal-400/50" },
      jp:         { rank: 2, label: "🇯🇵 日股領跑",   cls: "bg-sky-500/18 text-sky-200 border-sky-400/50" },
      us:         { rank: 2, label: "🇺🇸 美股領跑",   cls: "bg-indigo-500/18 text-indigo-200 border-indigo-400/50" },
      weak:       { rank: 0, label: "⚠️ 美日皆弱",   cls: "bg-slate-800/90 text-amber-300/90 border-amber-500/45" },
    };
    const tm = tierMap[tier] || { rank: 1, label: "", cls: "" };
    return {
      tier,
      rank: tm.rank,
      label: tm.label,
      cls: tm.cls,
      usOk: Boolean(uOk),
      usR20: Number(uR20),
      jpOk: Boolean(jOk),
      jpR20: Number(jR20),
      usRs: Boolean(uRs),
      jpRs: Boolean(jRs),
      usLbl: meta.us || "美股對應",
      jpLbl: meta.jp || "日股對應",
    };
  }

  function renderEarlyRadarWorkspace(dates, asOf) {
    const data = computeEarlyRadar(asOf);
    const strict = Boolean(app.radarStrict);
    const stageOf = (item) => (strict ? item.strictStage : item.looseStage);
    const stageMeta = {
      golden: { label: "🎯 黃金前兆", cls: "bg-amber-500/20 text-amber-200 border-amber-400/50" },
      accel: { label: "🔥 主升加速", cls: "bg-rose-500/20 text-rose-200 border-rose-400/45" },
      lurk: { label: "👀 籌碼潛伏", cls: "bg-sky-500/20 text-sky-200 border-sky-400/45" },
      none: { label: "觀察中", cls: "bg-slate-800 text-slate-400 border-slate-700" },
    };

    const q = String(app.radarSearch || "").trim().toLowerCase();
    const minW = Number(app.radarMinWeeks || 2);
    const minV = Number(app.radarMinVol || 0);
    const trustOnly = Boolean(app.radarTrustOnly);

    const passCommon = (item, isGroup) => {
      const stg = stageOf(item);
      if (stg === "none") return false;
      if ((item.consecWeeks || 0) < minW) return false;
      if (app.radarFilter !== "lurk" && item.volRatio < minV) return false;
      if (trustOnly && !item.trustBuy) return false;
      if (isGroup && app.radarGroupKind !== "all" && item.kind !== app.radarGroupKind) return false;
      if (!isGroup && app.radarLowRet5 && item.ret5 !== null && item.ret5 > 12) return false;
      if (q) {
        const hay = isGroup
          ? `${item.name} ${item.sub} ${item.sampleCodes.join(" ")}`.toLowerCase()
          : `${item.code} ${item.name} ${item.indName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const baseGroups = data.groups.filter((g) => passCommon(g, true));
    const baseStocks = data.stocks.filter((s) => passCommon(s, false));

    const countByStage = (arr) => {
      const c = { golden: 0, accel: 0, lurk: 0 };
      arr.forEach((x) => {
        const s = stageOf(x);
        if (c[s] !== undefined) c[s]++;
      });
      return c;
    };
    const gCounts = countByStage(baseGroups);
    const sCounts = countByStage(baseStocks);
    const isGroups = app.radarSubtab === "groups";
    const counts = isGroups ? gCounts : sCounts;

    const sortItems = (arr, isGroup) => {
      const copy = [...arr];
      copy.sort((a, b) => {
        if (app.radarSort === "vol") return b.volRatio - a.volRatio;
        if (app.radarSort === "w4") return b.nLast - a.nLast;
        if (app.radarSort === "breadth" && isGroup) return b.volBreadth - a.volBreadth || b.buyBreadth - a.buyBreadth;
        if (app.radarSort === "r5") return (b.ret5 ?? -999) - (a.ret5 ?? -999);
        // v203: default sort floats US+JP dual-strong themes up and sinks US+JP both-weak themes down
        if (isGroup) {
          const ga = a.kind === "theme" ? getGlobalThemeBench(a.key, asOf) : null;
          const gb = b.kind === "theme" ? getGlobalThemeBench(b.key, asOf) : null;
          const bucket = (g) => (!g ? 1 : g.rank >= 3 ? 2 : g.rank === 0 ? 0 : 1);
          const diff = bucket(gb) - bucket(ga);
          if (diff !== 0) return diff;
          if (ga && gb && ga.rank !== gb.rank) return gb.rank - ga.rank;
        }
        return b.score - a.score || b.nLast - a.nLast;
      });
      return copy;
    };

    const filteredGroups = sortItems(
      baseGroups.filter((g) => app.radarFilter === "all" || stageOf(g) === app.radarFilter),
      true
    );
    const filteredStocks = sortItems(
      baseStocks.filter((s) => app.radarFilter === "all" || stageOf(s) === app.radarFilter),
      false
    );

    const wkLabels = data.buckets.map(([a, b], i) => {
      const da = (dates[a] || "").slice(5);
      const db = (dates[b] || "").slice(5);
      return `W${i + 1}(${da}~${db})`;
    });
    const fmtPct = (v) => (v === null || v === undefined || !Number.isFinite(v) ? "--" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`);
    const pctCls = (v) => (v === null || !Number.isFinite(v) ? "text-slate-500" : v > 0 ? "text-rose-400" : v < 0 ? "text-emerald-400" : "text-slate-400");

    // 5Y verified TAIEX MA21 regime alert banner (warn, never hide contrarian leaders!)
    const asOfDate = dates[asOf] || "";
    const twInfo = app.taiexMa21ByDate?.get(asOfDate) || null;
    const regimeBanner = twInfo
      ? twInfo.above
        ? `<div class="rounded-xl px-3 py-2 bg-emerald-500/10 border border-emerald-500/35 text-[11px] text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>🟢 <b>大盤站上月線（順風環境）</b>｜加權 ${twInfo.taiex.toLocaleString("en-US", { maximumFractionDigits: 0 })} ≥ MA21 ${twInfo.ma21.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
            <span class="text-emerald-300/90">5年實證：純核心新題材 10D 勝率 <b>68.7%</b> · PF <b>3.67</b> · 20D均 <b>+4.6%</b></span>
          </div>`
        : `<div class="rounded-xl px-3 py-2 bg-amber-500/12 border border-amber-500/45 text-[11px] text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>⚠️ <b>大盤跌破月線（逆風環境）</b>｜加權 ${twInfo.taiex.toLocaleString("en-US", { maximumFractionDigits: 0 })} &lt; MA21 ${twInfo.ma21.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
            <span class="text-amber-300/90">5年實證破月線整體勝率偏低；若仍有新題材逆勢亮燈＝資金避風港，建議<b>減半倉／分批</b></span>
          </div>`
      : "";

    // v203: Cybersecurity pre-breakout lead banner (5Y verified: US+JP both >=MA21 & 20D>=+5% => TW 10D +2.71%, PF 4.69)
    const cyberGb = getGlobalThemeBench("cybersecurity", asOf);
    const cyberLeadBanner =
      cyberGb && cyberGb.usOk && cyberGb.jpOk && cyberGb.usR20 >= 5.0 && cyberGb.jpR20 >= 5.0
        ? `<div class="rounded-xl px-3 py-2 bg-sky-500/12 border border-sky-400/45 text-[11px] text-sky-100 flex flex-wrap items-center justify-between gap-2 row-click" data-radar-open-group="theme|cybersecurity">
            <span>🛡️ <b>美日資安先發卡位訊號</b>｜🇺🇸 ${esc(cyberGb.usLbl)} <b>${fmtPct(cyberGb.usR20)}</b> ＋ 🇯🇵 ${esc(cyberGb.jpLbl)} <b>${fmtPct(cyberGb.jpR20)}</b> 同步強勢站月線</span>
            <span class="text-sky-300/90">5年實證：不等台股爆量提前卡位 10D均 <b>+2.71%</b> · PF <b>4.69</b>（點擊展開資安）</span>
          </div>`
        : "";

    const header = `
      <section class="rounded-2xl border border-amber-500/40 bg-slate-900/95 p-4 space-y-3 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div class="text-sm md:text-base font-extrabold text-amber-200 flex items-center gap-2 flex-wrap">
              <span>📡 起漲前兆雷達</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200">
                5年回測(2022–2026)：新題材美日雙強 20D均 +5.2% · PF 4.49
              </span>
            </div>
            <p class="text-[11px] text-slate-400 mt-0.5">
              5年嚴選規則：三大法人合計連買 ≥2W(≥2億) ＋ 族群放量 ≥1.45x ＋ 擴散齊漲｜自動依 <b>美日對應龍頭共振</b> 排序置頂與排雷
            </p>
          </div>
          <div class="inline-flex rounded-xl border border-slate-700 overflow-hidden bg-slate-950 p-0.5 shrink-0">
            <button type="button" data-radar-subtab="groups" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ${isGroups ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">
              🗂️ 族群 (${gCounts.golden + gCounts.accel + gCounts.lurk})
            </button>
            <button type="button" data-radar-subtab="stocks" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ${!isGroups ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">
              🎯 個股 (${sCounts.golden + sCounts.accel + sCounts.lurk})
            </button>
          </div>
        </div>
        ${regimeBanner}
        ${cyberLeadBanner}

        <!-- Minimal Controls: Stage Tabs + Kind/Search -->
        <div class="flex flex-wrap items-center gap-2 text-[11px]">
          ${[
            ["golden", `🎯 黃金前兆 (${counts.golden})`],
            ["accel", `🔥 主升加速 (${counts.accel})`],
            ["lurk", `👀 籌碼潛伏 (${counts.lurk})`],
          ]
            .map(
              ([k, lbl]) =>
                `<button type="button" data-radar-filter="${k}" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                  app.radarFilter === k
                    ? "bg-sky-600/30 border-sky-400/70 text-sky-100"
                    : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"
                }">${lbl}</button>`
            )
            .join("")}

          <div class="ml-auto flex items-center gap-2 flex-wrap">
            ${
              isGroups
                ? `<div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
                    ${[
                      ["all", "全部"],
                      ["industry", "產業"],
                      ["theme", "題材"],
                    ]
                      .map(
                        ([k, lbl]) =>
                          `<button type="button" data-radar-kind="${k}" class="px-2 py-1 font-semibold cursor-pointer ${
                            app.radarGroupKind === k ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"
                          }">${lbl}</button>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
            <input
              id="radar-search-input"
              type="text"
              value="${esc(app.radarSearch)}"
              placeholder="🔍 搜尋..."
              class="w-32 sm:w-40 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
        </div>

        <div class="text-[10px] font-mono text-slate-500">
          分週：${wkLabels.map(esc).join(" ｜ ")}
        </div>
      </section>
    `;

    if (isGroups) {
      const rowsHtml =
        filteredGroups.length === 0
          ? `<tr><td colspan="10" class="py-8 text-center text-slate-400">目前條件下無符合族群（條件已極嚴格，可調低量比／連買週數或切換至「🔥 主升加速中」）。</td></tr>`
          : filteredGroups
              .map((g) => {
                const stg = stageOf(g);
                const sm = stageMeta[stg] || stageMeta.none;
                const badges = [];
                if (g.via === "T") badges.push(`🏦投信連${g.trustConsecWeeks}W護盤(${fmtYi(g.tLast, 1, true)})`);
                else if (g.via === "C+T") badges.push(`🤝雙引擎 法人${g.consecWeeks}W/投信${g.trustConsecWeeks}W(${fmtYi(g.tLast, 1, true)})`);
                else {
                  badges.push(`法人連${g.consecWeeks}W`);
                  if (g.trustBuy) badges.push(`投信買 ${fmtYi(g.tLast, 1, true)}`);
                }
                if (g.volStepUp >= 3) badges.push(`階梯放量`);
                const gb = g.kind === "theme" ? getGlobalThemeBench(g.key, asOf) : null;
                const gbBadgeHtml = gb && gb.label
                  ? `<span class="text-[10px] px-1.5 py-0.2 rounded border font-bold ${gb.cls}" title="5年實證：美日雙強 20D PF 4.49｜美日皆弱 20D PF 1.30">${gb.label}</span>`
                  : "";
                const gbLineHtml = gb
                  ? `<div class="text-[10px] font-mono mt-0.5 text-slate-400">
                      <span class="${gb.usOk ? "text-emerald-300/90" : "text-slate-500"}">🇺🇸 ${esc(gb.usLbl)} ${fmtPct(gb.usR20)}${gb.usOk ? "" : "(破月線)"}</span>
                      <span class="text-slate-600 mx-1">｜</span>
                      <span class="${gb.jpOk ? "text-emerald-300/90" : "text-slate-500"}">🇯🇵 ${esc(gb.jpLbl)} ${fmtPct(gb.jpR20)}${gb.jpOk ? "" : "(破月線)"}</span>
                    </div>`
                  : "";
                // Special empirical warnings: Biotech 162-stock fragmented industry & Cybersecurity bull-chase caution
                let specialWarnHtml = "";
                if (g.kind === "industry" && (g.key === "22" || String(g.name || "").includes("生技"))) {
                  specialWarnHtml = `<div class="text-[10px] text-amber-300/95 mt-0.5">⚠️ 個股分化產業：5年族群追高 20D 勝率僅 25%（不連動美日生技），請改看個股法人連買低接</div>`;
                } else if (g.kind === "theme" && g.key === "cybersecurity" && twInfo?.above && stg !== "lurk") {
                  specialWarnHtml = `<div class="text-[10px] text-amber-300/90 mt-0.5">⚠️ 資安屬逆風避風港：大盤順風時爆量慎防短線洗盤（建議優先看美日先發或大盤回檔布局）</div>`;
                }
                return `
                  <tr class="border-b border-slate-800/80 hover:bg-slate-800/50 row-click ${gb && gb.tier === "weak" ? "opacity-75" : ""}" data-radar-open-group="${esc(g.kind)}|${esc(g.key)}">
                    <td class="py-2.5 px-2.5 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.cls}">${sm.label}</span>
                    </td>
                    <td class="py-2.5 px-2.5">
                      <div class="font-bold text-slate-100 flex items-center gap-1.5 flex-wrap">
                        <span>${esc(g.name)}</span>
                        <span class="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">${g.kind === "industry" ? "產業" : "題材"}</span>
                        ${gbBadgeHtml}
                      </div>
                      <div class="text-[10px] text-slate-500 mt-0.5">
                        ${esc(g.sub)} · ${g.count} 檔 · <span class="text-amber-300/90">${esc(badges.join(" / "))}</span>
                      </div>
                      ${gbLineHtml}
                      ${specialWarnHtml}
                    </td>
                    <td class="py-2.5 px-2 text-right font-mono ${twColor(g.nW[1])}">${esc(fmtYi(g.nW[1], 1, true))}</td>
                    <td class="py-2.5 px-2 text-right font-mono ${twColor(g.nW[2])}">${esc(fmtYi(g.nW[2], 1, true))}</td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold ${twColor(g.nW[3])}">${esc(fmtYi(g.nW[3], 1, true))}</td>
                    <td class="py-2.5 px-2 text-right font-mono">
                      <span class="${g.volRatio >= 1.8 ? "text-amber-300 font-extrabold" : g.volRatio >= 1.45 ? "text-amber-200 font-bold" : "text-slate-300"}">${g.volRatio.toFixed(2)}x</span>
                    </td>
                    <td class="py-2.5 px-2 text-right font-mono">
                      <div class="${g.volBreadth >= 45 ? "text-amber-300 font-bold" : "text-slate-200"}">量 ${g.volBreadth.toFixed(0)}%</div>
                      <div class="text-[10px] text-slate-400">買 ${g.buyBreadth.toFixed(0)}%</div>
                    </td>
                    <td class="py-2.5 px-2 text-right font-mono ${pctCls(g.prev10Ret)}">${fmtPct(g.prev10Ret)}</td>
                    <td class="py-2.5 px-2 text-right font-mono font-bold ${pctCls(g.ret5)}">${fmtPct(g.ret5)}</td>
                    <td class="py-2.5 px-2.5 text-[10px] text-slate-300 max-w-[165px] truncate" title="${esc(g.sampleCodes.join("、"))}">
                      ${g.sampleCodes.length ? esc(g.sampleCodes.join("、")) : `<span class="text-slate-600">--</span>`}
                    </td>
                  </tr>`;
              })
              .join("");

      return (
        header +
        `<section class="rounded-2xl border border-slate-700 bg-slate-900/90 overflow-hidden">
          <div class="overflow-x-auto tbl-scroll">
            <table class="w-full text-xs">
              <thead class="bg-slate-950/90 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th class="py-2.5 px-2.5 text-left">階段</th>
                  <th class="py-2.5 px-2.5 text-left">精選族群（點擊展開）</th>
                  <th class="py-2.5 px-2 text-right">W2 法人</th>
                  <th class="py-2.5 px-2 text-right">W3 法人</th>
                  <th class="py-2.5 px-2 text-right">W4 法人</th>
                  <th class="py-2.5 px-2 text-right">族群量比</th>
                  <th class="py-2.5 px-2 text-right">擴散度</th>
                  <th class="py-2.5 px-2 text-right">前10D均漲</th>
                  <th class="py-2.5 px-2 text-right">近5D均漲</th>
                  <th class="py-2.5 px-2.5 text-left">連買領頭股</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </section>`
      );
    }

    // Individual stocks radar table
    const shownStocks = filteredStocks.slice(0, 50);
    const sRowsHtml =
      shownStocks.length === 0
        ? `<tr><td colspan="10" class="py-8 text-center text-slate-400">目前條件下無符合個股，可調低量比／連買週數或關閉「嚴選」查看全部。</td></tr>`
        : shownStocks
            .map((s) => {
              const stg = stageOf(s);
              const sm = stageMeta[stg] || stageMeta.none;
              const tags = [];
              if (s.via === "T") tags.push(`🏦投信連${s.trustConsecWeeks}W護盤`);
              else if (s.via === "C+T") tags.push(`🤝雙引擎 ${s.consecWeeks}W/${s.trustConsecWeeks}W`);
              else {
                tags.push(`連${s.consecWeeks}W`);
                if (s.trustBuy) tags.push(`投信 ${fmtYi(s.tLast, 1, true)}`);
              }
              if (s.volStepUp >= 3) tags.push(`階梯量`);
              return `
                <tr class="border-b border-slate-800/80 hover:bg-slate-800/50 row-click" data-radar-open-stock="${esc(s.code)}">
                  <td class="py-2 px-2.5 whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ${sm.cls}">${sm.label}</span>
                  </td>
                  <td class="py-2 px-2.5">
                    <div class="font-bold text-slate-100">${esc(s.code)} ${esc(s.name)}</div>
                    <div class="text-[10px] text-slate-500">
                      ${esc(s.indName)} · <span class="text-amber-300/90">${esc(tags.join(" / "))}</span>
                    </div>
                  </td>
                  <td class="py-2 px-2 text-right font-mono ${twColor(s.nW[1])}">${esc(fmtYi(s.nW[1], 1, true))}</td>
                  <td class="py-2 px-2 text-right font-mono ${twColor(s.nW[2])}">${esc(fmtYi(s.nW[2], 1, true))}</td>
                  <td class="py-2 px-2 text-right font-mono font-bold ${twColor(s.nW[3])}">${esc(fmtYi(s.nW[3], 1, true))}</td>
                  <td class="py-2 px-2 text-right font-mono ${twColor(s.tLast)}">${esc(fmtYi(s.tLast, 1, true))}</td>
                  <td class="py-2 px-2 text-right font-mono ${s.volRatio >= 2.0 ? "text-amber-300 font-extrabold" : "text-amber-200 font-bold"}">${s.volRatio.toFixed(2)}x</td>
                  <td class="py-2 px-2 text-right font-mono ${pctCls(s.prev10Ret)}">${fmtPct(s.prev10Ret)}</td>
                  <td class="py-2 px-2 text-right font-mono font-bold ${pctCls(s.ret5)}">${fmtPct(s.ret5)}</td>
                  <td class="py-2 px-2.5 text-right font-mono ${pctCls(s.ret10)}">${fmtPct(s.ret10)}</td>
                </tr>`;
            })
            .join("");

    return (
      header +
      `<section class="rounded-2xl border border-slate-700 bg-slate-900/90 overflow-hidden">
        <div class="px-3.5 py-2 border-b border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>精選 ${shownStocks.length} / ${filteredStocks.length} 檔</span>
          <span>點擊任一列跳轉至「個股資金流向」</span>
        </div>
        <div class="overflow-x-auto tbl-scroll">
          <table class="w-full text-xs">
            <thead class="bg-slate-950/90 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th class="py-2.5 px-2.5 text-left">階段</th>
                <th class="py-2.5 px-2.5 text-left">精選個股（點擊查看）</th>
                <th class="py-2.5 px-2 text-right">W2 法人</th>
                <th class="py-2.5 px-2 text-right">W3 法人</th>
                <th class="py-2.5 px-2 text-right">W4 法人</th>
                <th class="py-2.5 px-2 text-right">W4 投信</th>
                <th class="py-2.5 px-2 text-right">量比</th>
                <th class="py-2.5 px-2 text-right">前10D漲幅</th>
                <th class="py-2.5 px-2 text-right">近5D漲幅</th>
                <th class="py-2.5 px-2.5 text-right">近10D漲幅</th>
              </tr>
            </thead>
            <tbody>${sRowsHtml}</tbody>
          </table>
        </div>
      </section>`
    );
  }

  function renderEodFlow() {
    const dates = app.flow.dates;
    const maxIdx = dates.length - 1;
    const minIdx = getFlowMinIdx();
    const asOf = Math.max(minIdx, Math.min(maxIdx, app.flowAsOf));
    app.flowAsOf = asOf;
    const mkt = app.flow.market[asOf] || [0, 0, 0, 0, 0, 0, 0, 0];
    const isStockMode = app.flowScope === "stock" || app.flowScope === "heat";

    const kpiStrip = `
      <!-- Market KPI Strip for Active Replay Date -->
      <section class="grid grid-cols-2 md:grid-cols-6 gap-2.5 text-xs">
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">基準交易日</div>
          <div class="text-sm font-mono font-extrabold text-sky-300 mt-0.5">${esc(dates[asOf])}</div>
          <div class="text-[10px] text-slate-500">第 ${asOf + 1} / ${dates.length} 日</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">大盤當日三大法人</div>
          <div class="text-sm font-mono font-extrabold mt-0.5 ${twColor(mkt[0])}">${esc(fmtYi(mkt[0], 1, true))}</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">外資當日</div>
          <div class="text-sm font-mono font-extrabold mt-0.5 ${twColor(mkt[1])}">${esc(fmtYi(mkt[1], 1, true))}</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">投信當日</div>
          <div class="text-sm font-mono font-extrabold mt-0.5 ${twColor(mkt[2])}">${esc(fmtYi(mkt[2], 1, true))}</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">自營商當日</div>
          <div class="text-sm font-mono font-extrabold mt-0.5 ${twColor(mkt[3])}">${esc(fmtYi(mkt[3], 1, true))}</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">全市場漲跌家數</div>
          <div class="text-xs font-mono font-bold mt-1"><span class="text-rose-400">▲${mkt[5]}</span> / <span class="text-emerald-400">▼${mkt[6]}</span> / <span class="text-slate-400">─${mkt[7]}</span></div>
          <div class="text-[10px] text-slate-500">成交 ${esc(fmtYi(mkt[4], 0, false))}</div>
        </div>
      </section>`;

    const scopeAndReplayHeader = `
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-3.5 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950 flex-wrap">
            <button type="button" data-flow-scope="industry" class="px-3 py-1.5 font-bold cursor-pointer ${app.flowScope === "industry" ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">官方產業 (35)</button>
            <button type="button" data-flow-scope="theme" class="px-3 py-1.5 font-bold cursor-pointer ${app.flowScope === "theme" ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">新題材 (${getResolvedThemes().length})</button>
            <button type="button" data-flow-scope="stock" class="px-3 py-1.5 font-bold cursor-pointer ${app.flowScope === "stock" ? "bg-rose-600 text-white" : "text-slate-300 hover:bg-slate-800"}">🎯 個股資金流向</button>
            <button type="button" data-flow-scope="heat" class="px-3 py-1.5 font-bold cursor-pointer ${app.flowScope === "heat" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">🔥 成交熱度</button>
            <button type="button" data-flow-scope="radar" class="px-3 py-1.5 font-bold cursor-pointer ${app.flowScope === "radar" ? "bg-violet-600 text-white" : "text-slate-300 hover:bg-slate-800"}">📡 起漲前兆雷達</button>
          </div>
          ${
            app.flowScope !== "heat" && app.flowScope !== "radar"
              ? `<div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
                  ${Object.entries(INV_LABELS)
                    .map(
                      ([k, lbl]) =>
                        `<button type="button" data-flow-inv="${k}" class="px-2.5 py-1.5 font-semibold cursor-pointer ${app.flowInv === k ? "bg-rose-600/80 text-white" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
                    )
                    .join("")}
                </div>`
              : app.flowScope === "radar"
                ? `<div class="text-[11px] text-violet-200/90 font-semibold">自動偵測：法人連 ≥2 週買超 ＋ 量比 ≥1.5x ＋ 前 10D 漲幅 &lt;10%</div>`
                : `<div class="text-[11px] text-amber-200/90 font-semibold">全市場 2,003 檔普通股成交金額與前 5 日均量增溫比較（無 ETF 雜訊）</div>`
          }
        </div>

        <!-- Unified Replay Slider + Speed + Trail + Scale -->
        <div class="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" id="btn-replay-prev" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer" title="前一天">◀</button>
            <button type="button" id="btn-replay-play" class="px-3 py-1 rounded font-bold cursor-pointer ${app.flowPlaying ? "bg-amber-500 text-slate-950" : "bg-sky-600 hover:bg-sky-500 text-white"}">${app.flowPlaying ? "⏸ 暫停" : "▶ 回放輪動"}</button>
            <button type="button" id="btn-replay-next" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer" title="後一天">▶</button>
            <button type="button" id="btn-flow-speed" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono text-[11px] text-sky-300 cursor-pointer" title="切換回放速度">${app.flowSpeed}x</button>
          </div>
          <input id="flow-replay-slider" type="range" min="${minIdx}" max="${maxIdx}" value="${asOf}" class="flex-1 accent-sky-500 cursor-pointer" />
          <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
            <span class="font-mono font-bold text-sky-300">${esc(dates[asOf])}</span>
            ${
              isStockMode
                ? `<button type="button" id="btn-flow-trails" class="px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${app.flowShowTrails ? "bg-sky-600/25 border-sky-400/60 text-sky-200" : "bg-slate-800 border-slate-700 text-slate-400"}" title="顯示或隱藏較前一日的泡泡移動箭頭">
                    ${app.flowShowTrails ? "↗ 軌跡：開" : "↗ 軌跡：關"}
                  </button>`
                : ""
            }
            <button type="button" id="btn-flow-scale" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 cursor-pointer" title="切換線性或聚焦冪次刻度">
              刻度：${app.flowScale === "focus" ? "聚焦冪次" : "線性"}
            </button>
          </div>
        </div>
      </section>`;

    if (app.flowScope === "stock") {
      return kpiStrip + scopeAndReplayHeader + renderStockFlowWorkspace(dates, asOf, mkt);
    }
    if (app.flowScope === "heat") {
      return kpiStrip + scopeAndReplayHeader + renderTurnoverHeatWorkspace(dates, asOf);
    }
    if (app.flowScope === "radar") {
      return kpiStrip + scopeAndReplayHeader + renderEarlyRadarWorkspace(dates, asOf);
    }

    const megaSet = app.flowScope === "theme" ? getCrossMegaCapSet() : null;
    const pureOnly = app.flowScope === "theme" && Boolean(app.flowThemePureOnly);
    let rawItems = [];
    if (app.flowScope === "industry") {
      rawItems = app.meta.industries.map((ind) => {
        const st = getIndustryFlowStats(ind.code, app.flowInv, asOf);
        const total = (st.up || 0) + (st.dn || 0) + (st.fl || 0);
        return {
          key: ind.code,
          name: ind.name,
          sub: ind.cluster,
          codes: (app.companiesByInd.get(ind.code) || []).map((c) => c.c),
          upRatio: total > 0 ? (st.up / total) * 100 : 0,
          ...st,
        };
      });
    } else {
      rawItems = getResolvedThemes().map((th) => {
        const st = getThemeFlowStats(th, app.flowInv, asOf, pureOnly, megaSet);
        const { members: activeMembers } = getThemeFilteredMembers(th, pureOnly, megaSet);
        const purityByCode = new Map();
        for (const m of th.members || []) {
          const cl = classifyThemeMember(m, megaSet);
          purityByCode.set(m.code, cl.isSub ? "sub" : cl.isMega ? "mega" : cl.isAuto ? "auto" : "core");
        }
        return {
          key: th.id,
          name: th.name,
          sub: th.category || "自訂題材",
          codes: activeMembers.map((m) => m.code),
          purityByCode,
          ...st,
        };
      });
    }

    const quadCounts = { surge: 0, rotate: 0, watch: 0, ebb: 0 };
    rawItems.forEach((d) => {
      quadCounts[d.quad] = (quadCounts[d.quad] || 0) + 1;
    });

    const filtered = rawItems.filter((d) => app.flowQuad === "ALL" || d.quad === app.flowQuad);
    filtered.sort((a, b) => {
      if (app.flowSort === "momentum") return b.momentum - a.momentum;
      if (app.flowSort === "net20") return b.net20 - a.net20;
      if (app.flowSort === "net1") return b.net1 - a.net1;
      if (app.flowSort === "tv") return b.tv1 - a.tv1;
      return b.net5 - a.net5;
    });

    // Store items for bubble tooltip lookup
    app._lastFlowItemsMap = new Map(rawItems.map((d) => [d.key, d]));

    const selectedItem = app.flowSelectedKey ? app._lastFlowItemsMap.get(app.flowSelectedKey) : filtered[0];

    // Contributor breakdown + member bubble chart for selected sector/theme
    let contribHtml = "";
    app._lastSectorMemberMap = new Map();
    if (selectedItem) {
      const members = Array.from(new Set(selectedItem.codes))
        .map((code) => {
          const c = app.companyByCode.get(code);
          const fl = getStockFlowSummary(code, app.flowInv, asOf);
          const st = app.flow?.stocks?.[code];
          const hm = calcStockHeatMetrics(code, asOf);
          const prevNet5 = st && asOf > 0 ? calcStockRolling5(st, app.flowInv, asOf - 1) : 0;
          const delta5 = fl.net5 - prevNet5;
          const ret5 = calcStockRet5(code, asOf);
          const purityTag = selectedItem.purityByCode?.get(code) || "core";
          return {
            code,
            name: c?.n || code,
            market: c?.m || "L",
            ...fl,
            delta5,
            ret5,
            heatPct: hm ? hm.heatPct : 0,
            pct1: hm ? hm.pct1 : 0,
            avg5Tv: hm ? hm.avg5Tv : 0,
            sharePct: hm ? hm.sharePct : 0,
            purityTag,
          };
        })
        .filter((x) => x.hasFlow);

      const mMode = app.flowThemeMemberMode || "heat";
      const bubbleMembers = [...members]
        .filter((m) => (mMode === "heat" ? m.tv1 > 0 : m.net5 !== 0 || m.tv1 > 0))
        .sort((a, b) => (mMode === "heat" ? b.tv1 - a.tv1 : Math.abs(b.net5) - Math.abs(a.net5)))
        .slice(0, 32);
      app._lastSectorMemberMap = new Map(bubbleMembers.map((m) => [m.code, m]));

      const topBuys = [...members].filter((x) => x.net5 > 0).sort((a, b) => b.net5 - a.net5).slice(0, 12);
      const topSells = [...members].filter((x) => x.net5 < 0).sort((a, b) => a.net5 - b.net5).slice(0, 12);

      const renderMiniList = (list, title, tone) => `
        <div class="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
          <div class="text-xs font-extrabold ${tone}">${title}</div>
          ${
            list.length === 0
              ? `<div class="text-[11px] text-slate-500 py-3">此區間無符合個股</div>`
              : `<div class="divide-y divide-slate-800/70">
                ${list
                  .map((s) => {
                    const stBadge =
                      s.streak.days >= 2
                        ? `<span class="text-[10px] px-1 rounded ${s.streak.dir > 0 ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}">${s.streak.dir > 0 ? "連買" : "連賣"}${s.streak.days}</span>`
                        : "";
                    const pBadge =
                      s.purityTag === "sub"
                        ? `<span class="text-[9px] px-1 rounded bg-amber-500/20 text-amber-200">母以子貴</span>`
                        : s.purityTag === "mega"
                        ? `<span class="text-[9px] px-1 rounded bg-sky-500/20 text-sky-200">權值</span>`
                        : "";
                    return `<div data-open-company="${esc(s.code)}" class="row-click py-1.5 px-1 flex items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-mono font-bold text-sky-300">${esc(s.code)}</span>
                        <span class="text-slate-100 truncate">${esc(s.name)}</span>
                        ${pBadge}${stBadge}
                      </div>
                      <div class="flex items-center gap-3 font-mono shrink-0">
                        <span class="font-bold ${twColor(s.net5)}">5日 ${esc(fmtYi(s.net5, 1, true))}</span>
                        <span class="text-[11px] text-slate-400">20日 ${esc(fmtYi(s.net20, 1, true))}</span>
                      </div>
                    </div>`;
                  })
                  .join("")}
              </div>`
          }
        </div>`;

      const qmSel = QUAD_META[selectedItem.quad];
      const exclHint =
        pureOnly && selectedItem.excludedCount > 0
          ? `<span class="px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/50 text-[10px] text-violet-200">💎 已排除 ${selectedItem.excludedCount} 檔權值／非核心（${esc((selectedItem.excludedNames || []).join("、"))}）</span>`
          : "";
      contribHtml = `
        <section class="rounded-2xl border border-sky-500/40 bg-slate-900/95 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-sm font-extrabold text-white">🔎 成分股資金與熱度拆解：${esc(selectedItem.name)}</span>
              <span class="px-2 py-0.5 rounded-full border text-[11px] font-bold ${qmSel.badge}">${qmSel.label} · ${qmSel.desc}</span>
              <span class="text-xs font-mono ${twColor(selectedItem.net5)}">5日 ${esc(fmtYi(selectedItem.net5, 1, true))}</span>
              <span class="text-xs font-mono text-slate-400">動能 ${esc(fmtYi(selectedItem.momentum, 1, true))}/日</span>
              <span class="text-xs font-mono text-slate-300">齊漲 ${selectedItem.upRatio.toFixed(0)}%</span>
              ${exclHint}
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${
                app.flowScope === "theme"
                  ? `<button type="button" data-open-theme-in-stock="${esc(selectedItem.key)}" class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-xs text-amber-200 font-bold cursor-pointer">🎯 用個股泡泡分析此題材</button>`
                  : ""
              }
              <button type="button" ${app.flowScope === "industry" ? `data-open-ind="${esc(selectedItem.key)}"` : `data-open-theme="${esc(selectedItem.key)}"`} class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs text-sky-200 font-semibold cursor-pointer">
                前往板塊詳情頁 →
              </button>
            </div>
          </div>

          <!-- Member Bubble Chart Drilldown -->
          <div class="rounded-xl bg-slate-950/60 border border-slate-800 p-3 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span class="text-slate-300 font-semibold">🫧 <b>${esc(selectedItem.name)} 成分股泡泡圖</b>（共 ${bubbleMembers.length} 檔｜點擊泡泡開啟個股財報${!pureOnly && app.flowScope === "theme" ? "｜黃虛框=母以子貴・藍虛框=兆元權值" : ""}）</span>
              <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
                <button type="button" data-sector-member-mode="heat" class="px-2.5 py-1 font-bold cursor-pointer ${mMode === "heat" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}">🔥 成交增溫 × 漲幅</button>
                <button type="button" data-sector-member-mode="flow" class="px-2.5 py-1 font-bold cursor-pointer ${mMode === "flow" ? "bg-rose-600 text-white" : "text-slate-300 hover:bg-slate-800"}">💰 5日法人淨額 × 動能</button>
              </div>
            </div>
            ${buildSectorMemberBubbleSvg(bubbleMembers, { mode: mMode, inv: app.flowInv })}
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
            ${renderMiniList(topBuys, `🔴 近 5 日 ${INV_LABELS[app.flowInv]}買超貢獻 Top 12`, "text-rose-300")}
            ${renderMiniList(topSells, `🟢 近 5 日 ${INV_LABELS[app.flowInv]}賣超貢獻 Top 12`, "text-emerald-300")}
          </div>
        </section>`;
    }

    return `
      ${kpiStrip}
      ${scopeAndReplayHeader}

      <!-- Sector Quadrant Filter + Bubble Chart -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-1.5 flex-wrap">
            <button type="button" data-flow-quad="ALL" class="px-2 py-1 rounded-lg border font-semibold cursor-pointer ${app.flowQuad === "ALL" ? "bg-slate-700 border-slate-400 text-white" : "bg-slate-950 border-slate-700 text-slate-400"}">全部 (${rawItems.length})</button>
            ${Object.values(QUAD_META)
              .map(
                (q) =>
                  `<button type="button" data-flow-quad="${q.key}" class="px-2 py-1 rounded-lg border font-semibold cursor-pointer ${app.flowQuad === q.key ? q.badge : "bg-slate-950 border-slate-700 text-slate-400"}">${q.label} (${quadCounts[q.key] || 0})</button>`
              )
              .join("")}
            ${
              app.flowScope === "theme"
                ? `<button type="button" id="btn-flow-pure-toggle" class="ml-1 px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${pureOnly ? "bg-violet-600/30 border-violet-400 text-violet-100" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}" title="排除母以子貴、新聞補入及跨題材兆元大權值股（如台達電、鴻海、廣達、台積電），聚焦純正中小題材股資金流向">
                    ${pureOnly ? "💎 純核心過濾：開（已排除權值稀釋）" : "💎 純核心過濾：關（含權值／母以子貴）"}
                  </button>`
                : ""
            }
          </div>
          <span class="text-[11px] text-slate-400">X＝近5日淨買賣超 ｜ Y＝(近5日 − 前5日)/5</span>
        </div>

        <!-- Interactive Quadrant Bubble Chart -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between flex-wrap gap-1 text-[11px] text-slate-400 px-1">
            <span>🫧 板塊資金輪動泡泡圖（泡泡面積＝20日總進出量｜已顯示全部 ${filtered.length} 個標籤｜點擊任一泡泡展開下方成分股泡泡圖與拆解）</span>
          </div>
          ${buildBubbleSvg(filtered)}
        </div>
      </section>

      ${contribHtml}

      <!-- Ranking Table -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="text-sm font-extrabold text-white">📋 板塊籌碼排行（${esc(INV_LABELS[app.flowInv])} · 基準日 ${esc(dates[asOf])}）</h3>
          <div class="flex items-center gap-2">
            <span class="text-slate-400">排序：</span>
            <select id="flow-sort-select" class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
              <option value="net5" ${app.flowSort === "net5" ? "selected" : ""}>近 5 日淨額</option>
              <option value="momentum" ${app.flowSort === "momentum" ? "selected" : ""}>動能加速 (億/日)</option>
              <option value="net20" ${app.flowSort === "net20" ? "selected" : ""}>近 20 日淨額</option>
              <option value="net1" ${app.flowSort === "net1" ? "selected" : ""}>當日淨額</option>
              <option value="tv" ${app.flowSort === "tv" ? "selected" : ""}>當日成交額</option>
            </select>
          </div>
        </div>
        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-2.5">#</th>
                <th class="py-2.5 px-2.5">板塊名稱</th>
                <th class="py-2.5 px-2.5 text-center">象限</th>
                <th class="py-2.5 px-2.5 text-right">當日淨額</th>
                <th class="py-2.5 px-2.5 text-right">近 5 日淨額</th>
                <th class="py-2.5 px-2.5 text-right">動能 (億/日)</th>
                <th class="py-2.5 px-2.5 text-right">近 20 日淨額</th>
                <th class="py-2.5 px-2.5 text-right">當日成交額</th>
                <th class="py-2.5 px-2.5 text-center">漲 / 跌 / 平</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${filtered
                .map((d, idx) => {
                  const qm = QUAD_META[d.quad];
                  const isSel = selectedItem && selectedItem.key === d.key;
                  return `
                    <tr class="row-click ${isSel ? "row-active" : ""}" data-select-flow-row="${esc(d.key)}">
                      <td class="py-2 px-2.5 font-mono text-slate-500">${idx + 1}</td>
                      <td class="py-2 px-2.5">
                        <span class="font-bold text-white">${esc(d.name)}</span>
                        <span class="ml-1.5 text-[10px] text-slate-500">${esc(d.sub)}</span>
                      </td>
                      <td class="py-2 px-2.5 text-center"><span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${qm.badge}">${qm.label}</span></td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(d.net1)}">${esc(fmtYi(d.net1, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono font-extrabold ${twColor(d.net5)}">${esc(fmtYi(d.net5, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(d.momentum)}">${esc(fmtYi(d.momentum, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono ${twColor(d.net20)}">${esc(fmtYi(d.net20, 1, true))}</td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-300">${esc(fmtYi(d.tv1, 1, false))}</td>
                      <td class="py-2 px-2.5 text-center font-mono text-[11px]"><span class="text-rose-400">${d.up}</span> / <span class="text-emerald-400">${d.dn}</span> / <span class="text-slate-500">${d.fl}</span></td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderIntradayFlow() {
    if (app.intradayLoading && !app.intraday) {
      return `
        <section class="rounded-2xl border border-amber-500/40 bg-slate-900/90 p-10 text-center space-y-2 text-sm text-amber-200">
          <div>⚡ 正在透過 Cloudflare Worker 即時掃描全市場 2,005 檔 TWSE MIS 成交報價（約需 3～4 秒）...</div>
          <div class="text-xs text-slate-400">背景 Cron 已於 09:00～13:35 每 1 分鐘自動留存快照，頁面開著時每 5 秒靜默無閃爍更新</div>
        </section>`;
    }
    if (app.intradayError && !app.intraday) {
      return `
        <section class="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center space-y-3 text-xs">
          <div class="text-rose-200 font-bold">⚠️ 盤中即時掃描失敗：${esc(app.intradayError)}</div>
          <button type="button" id="btn-intraday-refresh" class="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer">🔄 重新掃描</button>
        </section>`;
    }
    const d = app.intraday;
    if (!d) return "";

    const snaps = Array.isArray(d.snapshots) ? d.snapshots : [];
    const hasMultiSnaps = snaps.length >= 2;
    const activeSnapIdx =
      hasMultiSnaps && app.intradaySnapIdx !== null
        ? Math.max(0, Math.min(snaps.length - 1, app.intradaySnapIdx))
        : hasMultiSnaps
        ? snaps.length - 1
        : -1;
    const isReplayingOld = hasMultiSnaps && activeSnapIdx < snaps.length - 1;
    const activeTimeLabel =
      hasMultiSnaps && snaps[activeSnapIdx]
        ? snaps[activeSnapIdx].exactTime || snaps[activeSnapIdx].time
        : d.quoteTime;

    const isDeltaMode = hasMultiSnaps && app.intradayYMode === "delta";
    const yAxisLabel = isDeltaMode
      ? "盤中成交比重變化 (目前 − 早盤起點 pp)"
      : "資金集中度變化 (今日比重 vs 20日均比重 %)";
    const xMode = app.intradayXMode || "wtd";
    const isBreadthMode = xMode === "breadth";
    const isTheme = app.intradayScope === "theme";
    const pureOnly = isTheme && Boolean(app.intradayThemePureOnly);
    const megaSet = isTheme ? getCrossMegaCapSet() : null;
    const resolvedThemes = isTheme ? getResolvedThemes() : [];
    const themeById = new Map(resolvedThemes.map((t) => [t.id, t]));

    const bucket = app.intradayScope === "industry" ? d.industries || {} : d.themes || {};
    const snapKey = app.intradayScope === "industry" ? "ind" : "thm";
    let anyPartialPureFallback = false;

    const allRows = Object.entries(bucket).map(([key, liveV]) => {
      const thObj = isTheme ? themeById.get(key) || null : null;
      const name =
        app.intradayScope === "industry"
          ? app.industryByCode.get(key)?.name || key
          : thObj?.name || key;

      const purityByCode = new Map();
      let excludedCount = 0;
      let excludedNames = [];
      let allowedPureSet = null;
      if (isTheme && thObj) {
        for (const m of thObj.members || []) {
          const cl = classifyThemeMember(m, megaSet);
          purityByCode.set(m.code, cl.isSub ? "sub" : cl.isMega ? "mega" : cl.isAuto ? "auto" : "core");
        }
        if (pureOnly) {
          const fRes = getThemeFilteredMembers(thObj, true, megaSet);
          allowedPureSet = new Set(fRes.members.map((m) => m.code));
          excludedCount = fRes.excludedCount;
          excludedNames = fRes.excludedNames;
        }
      }

      const rawMembers = Array.isArray(liveV.members) && liveV.members.length > 0 ? liveV.members : liveV.topMembers || [];
      const hasFullMembers = Array.isArray(liveV.members) && liveV.members.length > 0;
      let displayMembers = rawMembers;
      let amount = liveV.amount;
      let share = liveV.share;
      let wtdChange = liveV.wtdChange;
      let up = liveV.up || 0;
      let down = liveV.down || 0;
      let flat = liveV.flat || 0;
      let usePureBaseline = false;

      if (pureOnly && allowedPureSet && !isReplayingOld) {
        const filteredMems = rawMembers.filter((m) => allowedPureSet.has(m.code));
        if (filteredMems.length > 0) {
          displayMembers = filteredMems;
          if (hasFullMembers) {
            usePureBaseline = true;
            amount = filteredMems.reduce((s, m) => s + (m.amount || 0), 0);
            share = d.marketAmount > 0 ? Math.round((amount / d.marketAmount) * 10000) / 100 : 0;
            const wSum = filteredMems.reduce((s, m) => s + (m.amount || 0) * (m.changePct || 0), 0);
            wtdChange = amount > 0 ? Math.round((wSum / amount) * 100) / 100 : 0;
            up = filteredMems.filter((m) => m.changePct > 0).length;
            down = filteredMems.filter((m) => m.changePct < 0).length;
            flat = filteredMems.length - up - down;
          } else {
            // Existing Worker only returned top 8 by amount; recompute weighted change on filtered focus members
            anyPartialPureFallback = true;
            const pAmt = filteredMems.reduce((s, m) => s + (m.amount || 0), 0);
            const wSum = filteredMems.reduce((s, m) => s + (m.amount || 0) * (m.changePct || 0), 0);
            if (pAmt > 0) wtdChange = Math.round((wSum / pAmt) * 100) / 100;
          }
        }
      }

      const base = getIntradaySectorBaseline(app.intradayScope, key, d.tradeDate, usePureBaseline, megaSet);

      if (isReplayingOld) {
        const sv = snaps[activeSnapIdx]?.[snapKey]?.[key];
        if (Array.isArray(sv)) {
          amount = (sv[0] || 0) * 1e6;
          share = sv[1] || 0;
          wtdChange = sv[2] || 0;
        }
      }

      const relSharePct = base.avg20Share > 0 ? Math.round(((share / base.avg20Share) - 1) * 1000) / 10 : 0;
      const firstSnapVal = hasMultiSnaps ? snaps[0]?.[snapKey]?.[key] : null;
      const deltaSharePp =
        Array.isArray(firstSnapVal) ? Math.round((share - (firstSnapVal[1] || 0)) * 100) / 100 : Math.round((share - base.prevShare) * 100) / 100;
      const yVal = isDeltaMode ? deltaSharePp : relSharePct;
      const totalC = up + down + flat;
      const upRatio = totalC > 0 ? (up / totalC) * 100 : 50;
      const xVal = isBreadthMode ? upRatio - 50 : wtdChange;
      const quad =
        xVal >= 0
          ? yVal >= 0
            ? "inflow"
            : "light_up"
          : yVal >= 0
          ? "heavy_dn"
          : "outflow";

      // Build movement trail points (intraday multi-snapshot OR prev-day close -> current)
      let trail = [];
      let originLabel = "";
      let originShare = base.prevShare;
      let originWtd = base.prevWtd;
      if (hasMultiSnaps) {
        const endI = activeSnapIdx;
        const step = Math.max(1, Math.floor((endI + 1) / 6));
        const idxs = [];
        for (let i = 0; i < endI; i += step) idxs.push(i);
        idxs.push(endI);
        for (const i of idxs) {
          const sv = snaps[i]?.[snapKey]?.[key];
          if (!Array.isArray(sv)) continue;
          const sShare = sv[1] || 0;
          const sWtd = sv[2] || 0;
          const sY = isDeltaMode
            ? Array.isArray(firstSnapVal)
              ? sShare - (firstSnapVal[1] || 0)
              : 0
            : base.avg20Share > 0
            ? ((sShare / base.avg20Share) - 1) * 100
            : 0;
          trail.push({ label: snaps[i].time, x: sWtd, y: sY });
        }
        if (Array.isArray(firstSnapVal)) {
          originLabel = `早盤 ${snaps[0].time}`;
          originShare = firstSnapVal[1] || 0;
          originWtd = firstSnapVal[2] || 0;
        }
      } else if (base.prevDate) {
        originLabel = `前日 ${base.prevDate.slice(5)}`;
        trail = [
          { label: originLabel, x: base.prevWtd, y: base.prevRelPct },
          { label: d.quoteTime, x: wtdChange, y: yVal },
        ];
      }

      return {
        key,
        name,
        ...liveV,
        up,
        down,
        flat,
        topMembers: displayMembers.slice(0, 8),
        displayMembers,
        purityByCode,
        excludedCount,
        excludedNames,
        amount,
        share,
        wtdChange,
        avg20Share: base.avg20Share,
        relSharePct,
        deltaSharePp,
        xVal,
        yVal,
        quad,
        trail,
        originLabel,
        originShare,
        originWtd,
        upRatio,
      };
    });

    const quadCounts = { inflow: 0, light_up: 0, heavy_dn: 0, outflow: 0 };
    allRows.forEach((r) => {
      quadCounts[r.quad] = (quadCounts[r.quad] || 0) + 1;
    });

    const rows = allRows.filter((r) => app.intradayQuad === "ALL" || r.quad === app.intradayQuad);
    rows.sort((a, b) => {
      if (app.intradaySort === "relShare") return b.relSharePct - a.relSharePct;
      if (app.intradaySort === "wtdChange") return b.wtdChange - a.wtdChange;
      if (app.intradaySort === "breadth") return b.upRatio - a.upRatio;
      return b.amount - a.amount;
    });

    app._lastIntraItemsMap = new Map(allRows.map((r) => [r.key, r]));
    const sel =
      (app.intradaySelectedKey && app._lastIntraItemsMap.get(app.intradaySelectedKey)) ||
      rows[0] ||
      allRows[0];
    if (sel && !app.intradaySelectedKey) app.intradaySelectedKey = sel.key;

    // Build intraday member bubble data for selected sector/theme
    app._lastIntraMemberMap = new Map();
    let selIntraMembers = [];
    if (sel) {
      const elapsedFrac = getIntradayElapsedFraction(d.quoteTime, d.isLive);
      const dates = app.flow?.dates || [];
      const lastFlowIdx = Math.max(0, dates.length - 1);
      const avgEndIdx = d.tradeDate && d.tradeDate === dates[lastFlowIdx] ? Math.max(0, lastFlowIdx - 1) : lastFlowIdx;
      const avgStartIdx = Math.max(0, avgEndIdx - 4);
      selIntraMembers = (sel.displayMembers || []).slice(0, 32).map((m) => {
        const st = app.flow?.stocks?.[m.code];
        let avg5Ntd = 0;
        if (st && Array.isArray(st.tv)) {
          let sum = 0;
          let cnt = 0;
          for (let i = avgStartIdx; i <= avgEndIdx; i++) {
            const v = st.tv[i] || 0;
            if (v > 0) { sum += v; cnt++; }
          }
          avg5Ntd = cnt > 0 ? (sum / cnt) * 10000 : 0; // tv is in 萬元 -> *10000 = NTD
        }
        const projFullAmt = elapsedFrac > 0 ? m.amount / elapsedFrac : m.amount;
        const projHeatPct = avg5Ntd > 0 ? Math.round(((projFullAmt / avg5Ntd) - 1) * 1000) / 10 : 0;
        const purityTag = sel.purityByCode?.get(m.code) || "core";
        return {
          ...m,
          avg5Ntd,
          projFullAmt,
          projHeatPct,
          purityTag,
        };
      });
      app._lastIntraMemberMap = new Map(selIntraMembers.map((m) => [m.code, m]));
    }

    const br = d.marketBreadth || { up: 0, down: 0, flat: 0 };
    const trailLegend = isBreadthMode
      ? `齊漲率視角：X＝族群上漲家數比（50% 為中線，徹底排除大型權值股稀釋）`
      : hasMultiSnaps
      ? `軌跡箭頭：盤中 ${snaps[0].time} → ${activeTimeLabel}（已累積 ${snaps.length} 筆盤中快照）`
      : `軌跡箭頭：前日收盤 (${allRows[0]?.originLabel || "--"}) → 最新 (${d.tradeDate} ${d.quoteTime})｜開盤後每 2 分鐘自動切換盤中多點軌跡`;

    return `
      <section class="rounded-2xl border border-amber-500/35 bg-amber-950/15 px-4 py-3 text-xs text-amber-100 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <b>⚠️ 指標說明：</b>盤中無三大法人籌碼，此處以 TWSE MIS 即時 <b>${isBreadthMode ? "族群齊漲率 (X)" : "金額加權漲跌幅 (X)"} × 資金集中度變化 (Y) × 成交金額 (泡泡面積)</b> 追蹤盤中資金移動方向；抓中小題材請切「新題材」＋「X：齊漲率」或開啟「💎 純核心」。
        </div>
        <div class="flex items-center gap-2 shrink-0 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold ${d.isLive ? "bg-emerald-500/20 border border-emerald-400 text-emerald-200" : "bg-slate-800 border border-slate-600 text-slate-300"}">
            <span class="pulse-dot ${d.isLive ? "live" : "bg-slate-400"}"></span>
            ${esc(d.marketState)}
          </span>
          <button type="button" id="btn-intraday-auto" class="px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${app.intradayAuto ? "bg-emerald-600/20 border-emerald-400/60 text-emerald-200" : "bg-slate-800 border-slate-600 text-slate-400"}" title="盤中每 5 秒背景靜默更新，且雲端每 1 分鐘自動留存快照">
            ${app.intradayAuto ? "⏱️ 自動5s：開" : "⏸ 自動5s：關"}
          </button>
          <button type="button" id="btn-intraday-refresh" class="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer">
            ${app.intradayLoading ? "⏳ 同步中..." : "🔄 立即重掃"}
          </button>
        </div>
      </section>
      ${app.intradayError ? `<div class="rounded-xl border border-rose-500/40 bg-rose-950/25 px-3.5 py-2 text-[11px] text-rose-200">⚠️ 上次背景同步暫時失敗（${esc(app.intradayError)}），維持最新成功報價並將於 20 秒後自動重試。</div>` : ""}

      <section class="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">報價日期 / 檢視時間</div>
          <div class="text-sm font-mono font-extrabold text-sky-300 mt-0.5">${esc(d.tradeDate)} ${esc(activeTimeLabel)}</div>
          <div class="text-[10px] text-slate-500">${isReplayingOld ? "⏱️ 盤中快照回放中" : d.cached ? `雲端快取 (${d.cachedAgeSec || 0}s前 · 4s SWR)` : `即時掃描${d.scanMs ? ` (${(d.scanMs / 1000).toFixed(1)}s)` : ""}`}</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">全市場累計成交金額</div>
          <div class="text-base font-mono font-extrabold text-white mt-0.5">${esc(fmtAmtNtdYi(d.marketAmount, 1))}</div>
          <div class="text-[10px] text-slate-500">有效報價 ${d.quoteCount} 檔</div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div class="text-slate-400 text-[11px]">全市場漲跌家數</div>
          <div class="text-sm font-mono font-bold mt-1">
            <span class="text-rose-400">▲${br.up}</span> / <span class="text-emerald-400">▼${br.down}</span> / <span class="text-slate-400">─${br.flat}</span>
          </div>
        </div>
        <div class="rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-between">
          <div class="text-slate-400 text-[11px]">盤中焦點切換</div>
          <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950 mt-1">
            <button type="button" data-intra-scope="industry" class="flex-1 py-1 font-bold cursor-pointer ${app.intradayScope === "industry" ? "bg-sky-600 text-white" : "text-slate-300"}">產業別 (35)</button>
            <button type="button" data-intra-scope="theme" class="flex-1 py-1 font-bold cursor-pointer ${app.intradayScope === "theme" ? "bg-sky-600 text-white" : "text-slate-300"}">新題材 (${getResolvedThemes().length})</button>
          </div>
        </div>
      </section>

      <!-- Intraday Capital Movement Bubble Chart -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 flex-wrap">
            <button type="button" data-intra-quad="ALL" class="px-2 py-1 rounded-lg border font-semibold cursor-pointer ${app.intradayQuad === "ALL" ? "bg-slate-700 border-slate-400 text-white" : "bg-slate-950 border-slate-700 text-slate-400"}">全部 (${allRows.length})</button>
            ${Object.values(INTRA_QUAD_META)
              .map(
                (q) =>
                  `<button type="button" data-intra-quad="${q.key}" class="px-2 py-1 rounded-lg border font-semibold cursor-pointer ${app.intradayQuad === q.key ? q.badge : "bg-slate-950 border-slate-700 text-slate-400"}">${q.label} (${quadCounts[q.key] || 0})</button>`
              )
              .join("")}
            ${
              isTheme
                ? `<button type="button" id="btn-intra-pure-toggle" class="ml-1 px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${pureOnly ? "bg-violet-600/30 border-violet-400 text-violet-100" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}" title="排除母以子貴、新聞補入及跨題材兆元大權值股，聚焦純題材中小股盤中表現">
                    ${pureOnly ? "💎 純核心：開" : "💎 純核心：關"}
                  </button>`
                : ""
            }
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              <button type="button" data-intra-xmode="wtd" class="px-2 py-1 font-semibold cursor-pointer ${!isBreadthMode ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}" title="X 軸顯示成交金額加權漲跌幅 %">X：加權漲跌</button>
              <button type="button" data-intra-xmode="breadth" class="px-2 py-1 font-semibold cursor-pointer ${isBreadthMode ? "bg-rose-600 text-white" : "text-slate-300 hover:bg-slate-800"}" title="X 軸顯示族群上漲家數比 %（不受權值股稀釋，快速抓出中小題材齊漲）">X：齊漲率%</button>
            </div>
            <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
              <button type="button" data-intra-ymode="rel20" class="px-2 py-1 font-semibold cursor-pointer ${!isDeltaMode ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-slate-800"}" title="比較今日成交比重與近20日均比重">Y：對20日均量</button>
              <button type="button" data-intra-ymode="delta" class="px-2 py-1 font-semibold cursor-pointer ${isDeltaMode ? "bg-amber-500 text-slate-950" : hasMultiSnaps ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 cursor-not-allowed"}" title="${hasMultiSnaps ? "比較目前與早盤起點的成交比重移動" : "盤中累積 ≥2 筆快照後解鎖"}">Y：盤中移動Δ</button>
            </div>
            <button type="button" id="btn-intra-trails" class="px-2 py-1 rounded-lg border font-semibold cursor-pointer ${app.intradayShowTrails ? "bg-sky-600/25 border-sky-400/60 text-sky-200" : "bg-slate-950 border-slate-700 text-slate-400"}">
              ${app.intradayShowTrails ? "🧭 軌跡：開" : "🧭 軌跡：關"}
            </button>
            <button type="button" id="btn-intra-scale" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 cursor-pointer">
              刻度：${app.intradayScale === "focus" ? "聚焦冪次" : "線性"}
            </button>
          </div>
        </div>
        ${
          anyPartialPureFallback
            ? `<div class="rounded-lg bg-violet-950/30 border border-violet-500/35 px-3 py-1.5 text-[11px] text-violet-200">💡 已優先過濾焦點股中的權值與母以子貴計算漲跌；建議同步切「<b>X：齊漲率%</b>」查看全族群齊漲（部署新版 Worker 後將啟用 100% 全成分股盤中純核心比重重算）。</div>`
            : ""
        }

        ${
          hasMultiSnaps
            ? `
        <div class="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" id="btn-intra-prev" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer">◀</button>
            <button type="button" id="btn-intra-play" class="px-3 py-1 rounded font-bold cursor-pointer ${app.intradayPlaying ? "bg-amber-500 text-slate-950" : "bg-sky-600 hover:bg-sky-500 text-white"}">${app.intradayPlaying ? "⏸ 暫停" : "▶ 回放盤中移動"}</button>
            <button type="button" id="btn-intra-next" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer">▶</button>
          </div>
          <input id="intra-replay-slider" type="range" min="0" max="${snaps.length - 1}" value="${activeSnapIdx}" class="flex-1 accent-amber-400 cursor-pointer" />
          <span class="font-mono font-bold text-amber-300 shrink-0">${esc(snaps[activeSnapIdx]?.time || "")} (${activeSnapIdx + 1}/${snaps.length})</span>
        </div>`
            : ""
        }

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400 px-1">
            <span>🫧 <b>盤中資金移動泡泡圖</b>（泡泡面積＝成交金額｜已顯示全部 ${rows.length} 個標籤｜點擊任一泡泡展開成分股即時泡泡與軌跡）</span>
            <span class="text-sky-300">${esc(trailLegend)}</span>
          </div>
          ${buildIntradayBubbleSvg(rows, yAxisLabel, isDeltaMode, xMode)}
        </div>
      </section>

      ${
        sel
          ? `
      <section class="rounded-2xl border border-sky-500/40 bg-slate-900/95 p-4 space-y-4 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="text-sm font-extrabold text-white">🫧 ${esc(sel.name)} · 盤中成分股即時泡泡圖（${selIntraMembers.length} 檔）</h3>
            <span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${INTRA_QUAD_META[sel.quad].badge}">${INTRA_QUAD_META[sel.quad].label}</span>
            <span class="font-mono font-bold ${twColor(sel.wtdChange)}">加權 ${esc(fmtSignedPct(sel.wtdChange, 2))}</span>
            <span class="font-mono text-slate-300">齊漲 <b>${sel.upRatio.toFixed(0)}%</b> (<span class="text-rose-400">▲${sel.up}</span>/<span class="text-emerald-400">▼${sel.down}</span>)</span>
            <span class="font-mono text-sky-300">比重 ${sel.share.toFixed(2)}% (vs 20日 ${esc(fmtSignedPct(sel.relSharePct, 1))})</span>
            ${pureOnly && sel.excludedCount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/50 text-[10px] text-violet-200">💎 已排除 ${sel.excludedCount} 檔權值／非核心</span>` : ""}
          </div>
          ${
            isTheme
              ? `<button type="button" data-open-theme-in-stock="${esc(sel.key)}" class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-xs text-amber-200 font-bold cursor-pointer">🎯 看盤後法人個股泡泡 →</button>`
              : ""
          }
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div class="lg:col-span-7 space-y-1.5">
            <div class="text-[11px] text-slate-400 px-1">
              泡泡大小＝盤中成交金額｜右上角紅區＝盤中爆量領頭羊｜點擊泡泡開啟個股財報${!pureOnly && isTheme ? "（黃虛框=母以子貴・藍虛框=兆元權值）" : ""}
            </div>
            ${buildIntradayMemberBubbleSvg(selIntraMembers, { isLive: d.isLive })}
          </div>
          <div class="lg:col-span-5 space-y-3">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold text-white">📈 當日成交比重走勢</h4>
                <span class="text-[11px] font-mono text-slate-400">20日均比重 ${sel.avg20Share.toFixed(2)}%</span>
              </div>
              ${buildIntradayTimelineSvg(snaps, app.intradayScope, sel.key)}
              <div class="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-[11px] text-slate-300 font-mono flex flex-wrap gap-x-4 gap-y-1">
                <span>起點 (${esc(sel.originLabel || "--")})：<b class="${twColor(sel.originWtd)}">${esc(fmtSignedPct(sel.originWtd, 2))}</b> / <b>${sel.originShare.toFixed(2)}%</b></span>
                <span>→ 目前：<b class="${twColor(sel.wtdChange)}">${esc(fmtSignedPct(sel.wtdChange, 2))}</b> / <b class="text-sky-300">${sel.share.toFixed(2)}%</b></span>
              </div>
            </div>
            <div class="space-y-1.5">
              <h4 class="text-xs font-extrabold text-white">🔥 盤中成交焦點股 Top 8</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                ${(sel.topMembers || [])
                  .map((m) => {
                    const pTag = sel.purityByCode?.get(m.code) || "core";
                    const pBadge =
                      pTag === "sub"
                        ? `<span class="text-[9px] px-1 rounded bg-amber-500/20 text-amber-200 ml-1">轉投資</span>`
                        : pTag === "mega"
                        ? `<span class="text-[9px] px-1 rounded bg-sky-500/20 text-sky-200 ml-1">權值</span>`
                        : "";
                    return `
                  <div data-open-company="${esc(m.code)}" class="row-click rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-1.5 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <span class="font-mono font-bold text-sky-300">${esc(m.code)}</span>
                      <span class="ml-1 text-slate-100 font-semibold">${esc(m.name)}</span>${pBadge}
                      <div class="text-[10px] text-slate-500 font-mono">成交 ${esc(fmtAmtNtdYi(m.amount, 1))}</div>
                    </div>
                    <div class="text-right font-mono shrink-0">
                      <div class="text-slate-200">${m.price > 0 ? m.price.toFixed(2) : "—"}</div>
                      <div class="text-[11px] font-bold ${twColor(m.changePct)}">${esc(fmtSignedPct(m.changePct, 2))}</div>
                    </div>
                  </div>`;
                  })
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </section>`
          : ""
      }

      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="text-sm font-extrabold text-white">⚡ 即時板塊成交熱度排行</h3>
          <div class="flex items-center gap-2">
            <span class="text-slate-400">排序：</span>
            <select id="intra-sort-select" class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-200">
              <option value="amount" ${app.intradaySort === "amount" ? "selected" : ""}>成交金額 / 比重</option>
              <option value="relShare" ${app.intradaySort === "relShare" ? "selected" : ""}>資金集中度 (vs 20日均)</option>
              <option value="wtdChange" ${app.intradaySort === "wtdChange" ? "selected" : ""}>金額加權漲跌幅 %</option>
              <option value="breadth" ${app.intradaySort === "breadth" ? "selected" : ""}>上漲家數比 %</option>
            </select>
          </div>
        </div>
        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2.5 px-2.5">#</th>
                <th class="py-2.5 px-2.5">板塊名稱</th>
                <th class="py-2.5 px-2.5 text-center">盤中象限</th>
                <th class="py-2.5 px-2.5 text-right">成交金額</th>
                <th class="py-2.5 px-2.5 text-right">大盤比重 %</th>
                <th class="py-2.5 px-2.5 text-right">vs 20日均</th>
                <th class="py-2.5 px-2.5 text-right">加權漲跌 %</th>
                <th class="py-2.5 px-2.5 text-center">漲 / 跌 / 平</th>
                <th class="py-2.5 px-2.5">領頭熱門股</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${rows
                .map((r, i) => {
                  const isSel = sel && sel.key === r.key;
                  const qm = INTRA_QUAD_META[r.quad];
                  const topPills = (r.topMembers || [])
                    .slice(0, 3)
                    .map(
                      (m) =>
                        `<span data-open-company="${esc(m.code)}" class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] hover:border-sky-400 cursor-pointer"><span class="text-slate-200">${esc(m.name)}</span> <span class="${twColor(m.changePct)}">${esc(fmtSignedPct(m.changePct, 1))}</span></span>`
                    )
                    .join(" ");
                  return `
                    <tr class="row-click ${isSel ? "row-active" : ""}" data-select-intra-row="${esc(r.key)}">
                      <td class="py-2 px-2.5 font-mono text-slate-500">${i + 1}</td>
                      <td class="py-2 px-2.5 font-bold text-white">${esc(r.name)}</td>
                      <td class="py-2 px-2.5 text-center"><span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${qm.badge}">${qm.label}</span></td>
                      <td class="py-2 px-2.5 text-right font-mono text-slate-200">${esc(fmtAmtNtdYi(r.amount, 1))}</td>
                      <td class="py-2 px-2.5 text-right font-mono text-sky-300 font-bold">${r.share.toFixed(2)}%</td>
                      <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(r.relSharePct)}">${esc(fmtSignedPct(r.relSharePct, 1))}</td>
                      <td class="py-2 px-2.5 text-right font-mono font-extrabold ${twColor(r.wtdChange)}">${esc(fmtSignedPct(r.wtdChange, 2))}</td>
                      <td class="py-2 px-2.5 text-center font-mono text-[11px]"><span class="text-rose-400">${r.up}</span> / <span class="text-emerald-400">${r.down}</span> / <span class="text-slate-500">${r.flat}</span></td>
                      <td class="py-2 px-2.5" data-stop-row="1">${topPills}</td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ── VIEW 4: 個股基本財報 ─────────────────────────────────────
  function renderCompanyView() {
    const code = app.companyByCode.has(app.selectedCompany) ? app.selectedCompany : "2330";
    app.selectedCompany = code;
    const c = app.companyByCode.get(code);
    const snap = parseCompanySnap(c);
    const ind = app.industryByCode.get(c.ic);
    const themes = getThemesForCompany(code);
    const starred = isStarred("starredCompanies", code);
    const note = app.user.companyNotes[code] || "";
    const webUrl = safeUrl(c.w);

    // Quick pick bar (starred + popular)
    const quickCodes = Array.from(new Set([...app.user.starredCompanies.slice(0, 6), ...POPULAR_CODES])).slice(0, 10);
    const quickChips = quickCodes
      .map((qc) => {
        const comp = app.companyByCode.get(qc);
        if (!comp) return "";
        const active = qc === code;
        return `<button type="button" data-open-company="${esc(qc)}" class="px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${active ? "bg-sky-600 border-sky-400 text-white" : "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"}">
          <span class="font-mono">${esc(qc)}</span> ${esc(comp.n)}
        </button>`;
      })
      .join("");

    // 20-day institutional flow series for this company
    const stFlow = app.flow?.stocks?.[code];
    const flowDates = app.flow?.dates || [];
    const flowVals = flowDates.map((_, i) => stockValAt(stFlow, app.compFlowInv, i));
    const flowSum = getStockFlowSummary(code, app.compFlowInv);

    // 6-item Financial Health Checklist (strictly shows 無資料 when null!)
    const isFinance = c.ic === "17";
    const checks = [
      {
        title: "月營收動能",
        val: snap.ryoy !== null ? fmtSignedPct(snap.ryoy, 1) : "無資料",
        sub: snap.rym ? `${snap.rym} · 累計 ${fmtSignedPct(snap.rcum, 1)}` : "無最新月營收",
        ok: snap.ryoy === null ? null : snap.ryoy > 0,
      },
      {
        title: "本業獲利 (營益率)",
        val: snap.om !== null ? `${snap.om.toFixed(1)}%` : "無資料",
        sub: snap.isPeriod ? `${snap.isPeriod} EPS ${fmtNum(snap.epsYtd, 2)} 元` : "無財報期間",
        ok: snap.om === null ? null : snap.om > 0 && (snap.epsYtd === null || snap.epsYtd > 0),
      },
      {
        title: "年化 ROE",
        val: snap.annRoe !== null ? `${snap.annRoe.toFixed(1)}%` : "無資料",
        sub: snap.isPeriod ? `依 ${snap.isPeriod} 稅後淨利年化推估` : "無權益資料",
        ok: snap.annRoe === null ? null : snap.annRoe >= 10,
      },
      {
        title: "負債比率",
        val: snap.debtRatio !== null ? `${snap.debtRatio.toFixed(1)}%` : "無資料",
        sub: isFinance ? "金融保險業高槓桿屬常態" : "一般產業 < 60% 較穩健",
        ok: snap.debtRatio === null ? null : isFinance ? true : snap.debtRatio < 60,
      },
      {
        title: "流動比率",
        val: snap.curRatio !== null ? `${snap.curRatio.toFixed(0)}%` : "無資料",
        sub: isFinance ? "金融業不適用傳統流動比" : ">= 120% 短期償債充裕",
        ok: snap.curRatio === null ? null : isFinance ? true : snap.curRatio >= 120,
      },
      {
        title: "市場估值水位",
        val: snap.pe !== null ? `PE ${snap.pe.toFixed(1)}x` : "無資料",
        sub: `PB ${snap.pb !== null ? snap.pb.toFixed(2) + "x" : "無資料"} · 殖利率 ${snap.yieldPct !== null ? snap.yieldPct.toFixed(2) + "%" : "無資料"}`,
        ok: snap.pe === null ? null : snap.pe > 0 && snap.pe <= 30,
      },
    ];

    // Deep history from Worker (FinMind/MOPS)
    const finState = app.finCache.get(code) || { loading: false, error: null, data: null, cached: false };
    let deepHtml = "";
    if (finState.loading && !finState.data) {
      deepHtml = `<div class="rounded-2xl border border-slate-700 bg-slate-900/90 p-8 text-center text-xs text-sky-300">⏳ 正在透過 Cloudflare Worker 載入 ${esc(code)} ${esc(c.n)} 的 24 個月營收、10 季三率與 6 年股利紀錄...</div>`;
    } else if (finState.error && !finState.data) {
      deepHtml = `<div class="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-5 text-xs flex items-center justify-between gap-2">
        <span class="text-rose-200">⚠️ 無法載入深度歷史財報：${esc(finState.error)}</span>
        <button type="button" data-reload-fin="${esc(code)}" class="px-3 py-1 rounded-lg bg-sky-600 text-white font-bold cursor-pointer">🔄 重試</button>
      </div>`;
    } else if (finState.data) {
      const fd = finState.data;
      const revRows = [...(fd.monthlyRev || [])].reverse();
      const qRows = [...(fd.quarters || [])].reverse();
      const dRows = fd.dividends || [];
      deepHtml = `
        <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-extrabold text-white">📈 深度歷史財報（24 個月營收・10 季三率・6 年股利）</h2>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-mono">${esc(fd.source || "FinMind/MOPS")} ${finState.cached ? "· 雲端快取" : "· 即時抓回"}</span>
            </div>
            <button type="button" data-reload-fin="${esc(code)}" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer">
              ${finState.loading ? "⏳ 更新中..." : "🔄 強制重抓最新"}
            </button>
          </div>

          <!-- 24M Revenue -->
          <div class="space-y-2">
            <div class="flex items-center justify-between text-[11px] text-slate-400">
              <span class="font-bold text-slate-200">1. 近 24 個月營收與年增率 YoY%（藍柱＝單月營收｜黃線＝YoY%）</span>
              <span>單位：新台幣億元</span>
            </div>
            ${buildMonthlyRevSvg(fd.monthlyRev)}
            <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800 max-h-48">
              <table class="w-full text-left border-collapse text-[11px] whitespace-nowrap">
                <thead class="bg-slate-950 text-slate-400 sticky top-0">
                  <tr><th class="py-1.5 px-2.5">月份</th><th class="py-1.5 px-2.5 text-right">單月營收</th><th class="py-1.5 px-2.5 text-right">年增率 YoY</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70">
                  ${revRows
                    .slice(0, 12)
                    .map(
                      (r) => `<tr>
                    <td class="py-1.5 px-2.5 font-mono text-slate-300">${esc(r.ym)}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono text-slate-100">${esc(fmtRevKToYi(r.revK))}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono font-bold ${twColor(r.yoy)}">${esc(fmtSignedPct(r.yoy, 2))}</td>
                  </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- 10Q Margins & EPS -->
          <div class="space-y-2 pt-2 border-t border-slate-800">
            <div class="flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-1">
              <span class="font-bold text-slate-200">2. 近 10 季三率走勢與單季獲利</span>
              <span><span class="text-sky-400">● 毛利率</span>　<span class="text-amber-400">● 營益率</span>　<span class="text-rose-400">● 淨利率</span></span>
            </div>
            ${buildQuarterMarginsSvg(fd.quarters)}
            <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
              <table class="w-full text-left border-collapse text-[11px] whitespace-nowrap">
                <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2 px-2.5">季度</th>
                    <th class="py-2 px-2.5 text-right">單季營收</th>
                    <th class="py-2 px-2.5 text-right">毛利率</th>
                    <th class="py-2 px-2.5 text-right">營益率</th>
                    <th class="py-2 px-2.5 text-right">淨利率</th>
                    <th class="py-2 px-2.5 text-right">單季 EPS</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/70">
                  ${qRows
                    .map(
                      (q) => `<tr>
                    <td class="py-1.5 px-2.5 font-mono font-bold text-slate-200">${esc(q.period)}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono text-slate-200">${esc(fmtRevKToYi(q.revK))}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono text-sky-300">${q.gm !== null ? q.gm.toFixed(2) + "%" : "無資料"}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono text-amber-300">${q.om !== null ? q.om.toFixed(2) + "%" : "無資料"}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono ${twColor(q.nm)}">${q.nm !== null ? q.nm.toFixed(2) + "%" : "無資料"}</td>
                    <td class="py-1.5 px-2.5 text-right font-mono font-bold ${twColor(q.eps)}">${q.eps !== null ? q.eps.toFixed(2) : "無資料"}</td>
                  </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- 6Y Dividends -->
          <div class="space-y-2 pt-2 border-t border-slate-800">
            <div class="font-bold text-slate-200 text-[11px]">3. 近 6 年年度股利發放（自動加總季配息）</div>
            ${
              dRows.length === 0
                ? `<div class="text-slate-500">近 6 年無配息紀錄</div>`
                : `<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  ${dRows
                    .map(
                      (dv) => `
                    <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-center">
                      <div class="font-mono text-slate-400 text-[11px]">${esc(dv.year)} 年</div>
                      <div class="font-mono text-sm font-extrabold text-amber-300 mt-0.5">${(dv.cash + dv.stock).toFixed(2)} 元</div>
                      <div class="text-[10px] text-slate-400 mt-0.5">現金 ${dv.cash.toFixed(2)}${dv.stock > 0 ? ` · 股票 ${dv.stock.toFixed(2)}` : ""}</div>
                      ${dv.count > 1 ? `<div class="text-[10px] text-sky-400">年度共 ${dv.count} 次配息</div>` : ""}
                    </div>`
                    )
                    .join("")}
                </div>`
            }
          </div>
        </section>`;
    }

    // Same-industry peers (top 14 by capital + always include current)
    const peersAll = (app.companiesByInd.get(c.ic) || [])
      .map((p) => ({ p, snap: parseCompanySnap(p), fl: getStockFlowSummary(p.c, "total") }))
      .sort((a, b) => (b.p.cap || 0) - (a.p.cap || 0));
    const peers = peersAll.slice(0, 14);
    if (!peers.some((x) => x.p.c === code)) {
      const me = peersAll.find((x) => x.p.c === code);
      if (me) peers.push(me);
    }

    return `
      <!-- Quick Pick Strip -->
      <section class="flex items-center gap-1.5 flex-wrap text-xs">
        <span class="text-slate-400 font-semibold">快速切換：</span>
        ${quickChips}
      </section>

      <!-- Company Header -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/95 p-4 md:p-5 space-y-4">
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/50 font-mono text-base font-extrabold text-sky-200">${esc(c.c)}</span>
              <h1 class="text-xl md:text-2xl font-extrabold text-white">${esc(c.n)}</h1>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300">${c.m === "L" ? "上市 TWSE" : "上櫃 TPEx"}</span>
              ${
                ind
                  ? `<button type="button" data-open-ind="${esc(ind.code)}" class="px-2.5 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] text-sky-300 font-semibold cursor-pointer">🗺️ ${esc(ind.name)}</button>`
                  : ""
              }
            </div>
            <div class="text-xs text-slate-400 flex items-center gap-3 flex-wrap">
              <span>${esc(c.fn || "")}</span>
              ${c.ld ? `<span class="font-mono">上市櫃日：${esc(c.ld.slice(0, 4))}-${esc(c.ld.slice(4, 6))}-${esc(c.ld.slice(6, 8))}</span>` : ""}
              ${webUrl ? `<a href="${esc(webUrl)}" target="_blank" rel="noopener" class="text-sky-400 hover:underline">公司官網 ↗</a>` : ""}
            </div>
            ${
              themes.length > 0
                ? `<div class="flex items-center gap-1.5 flex-wrap pt-1">
                  <span class="text-[11px] text-slate-400">所屬題材：</span>
                  ${themes
                    .map((t) => {
                      const isSub = /母以子貴|轉投資/.test(t.stage || "");
                      const cls = isSub
                        ? "bg-amber-500/15 hover:bg-amber-500/30 border-dashed border-amber-400/60 text-amber-200"
                        : "bg-sky-500/15 hover:bg-sky-500/30 border-sky-400/45 text-sky-200";
                      const ico = isSub ? "🐣" : "🚀";
                      return `<button type="button" data-open-theme="${esc(t.theme.id)}" title="${esc(t.role || "")}" class="px-2 py-0.5 rounded-full border text-[11px] font-semibold cursor-pointer ${cls}">${ico} ${esc(t.theme.name)}${t.stage ? ` (${esc(t.stage)})` : ""}</button>`;
                    })
                    .join("")}
                </div>`
                : ""
            }
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <div class="text-right pr-2">
              <div class="text-2xl font-mono font-extrabold text-white">${snap.close !== null ? snap.close.toFixed(2) : "—"}</div>
              <div class="text-[11px] text-slate-400 font-mono">${esc(snap.valDate || "")} 收盤</div>
            </div>
            <button type="button" data-star-comp="${esc(code)}" class="px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${starred ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-slate-800 border-slate-600 text-slate-300"}">
              ${starred ? "★ 已追蹤" : "☆ 追蹤"}
            </button>
          </div>
        </div>

        <!-- Instant Snapshot KPI Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">本益比 PE</div>
            <div class="font-mono font-extrabold text-sm text-white mt-0.5">${snap.pe !== null ? snap.pe.toFixed(1) + "x" : "無資料"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">淨值比 PB</div>
            <div class="font-mono font-extrabold text-sm text-white mt-0.5">${snap.pb !== null ? snap.pb.toFixed(2) + "x" : "無資料"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">殖利率</div>
            <div class="font-mono font-extrabold text-sm text-amber-300 mt-0.5">${snap.yieldPct !== null ? snap.yieldPct.toFixed(2) + "%" : "無資料"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">股本</div>
            <div class="font-mono font-extrabold text-sm text-slate-200 mt-0.5">${c.cap !== null ? Number(c.cap).toFixed(1) + "億" : "無資料"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">累計 EPS (${esc(snap.isPeriod || "--")})</div>
            <div class="font-mono font-extrabold text-sm ${twColor(snap.epsYtd)} mt-0.5">${fmtNum(snap.epsYtd, 2)}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">毛利率</div>
            <div class="font-mono font-extrabold text-sm text-sky-300 mt-0.5">${snap.gm !== null ? snap.gm.toFixed(1) + "%" : "無資料"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">營益率 / 淨利率</div>
            <div class="font-mono font-bold text-xs text-slate-200 mt-1">${snap.om !== null ? snap.om.toFixed(1) + "%" : "—"} / ${snap.nm !== null ? snap.nm.toFixed(1) + "%" : "—"}</div>
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
            <div class="text-[10px] text-slate-400">最新月營收 (${esc(snap.rym || "--")})</div>
            <div class="font-mono font-extrabold text-xs ${twColor(snap.ryoy)} mt-0.5">${esc(fmtRevKToYi(snap.revK))} (${esc(fmtSignedPct(snap.ryoy, 1))})</div>
          </div>
        </div>

        <!-- 6-Item Health Checklist -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          ${checks
            .map((ch) => {
              const tone =
                ch.ok === null
                  ? "border-slate-700 bg-slate-950 text-slate-400"
                  : ch.ok
                  ? "border-emerald-500/35 bg-emerald-950/15 text-emerald-200"
                  : "border-amber-500/35 bg-amber-950/15 text-amber-200";
              const icon = ch.ok === null ? "⚪" : ch.ok ? "✅" : "⚠️";
              return `<div class="rounded-xl border p-2.5 ${tone}">
                <div class="text-[10px] opacity-85">${icon} ${esc(ch.title)}</div>
                <div class="font-mono font-extrabold text-sm mt-0.5">${esc(ch.val)}</div>
                <div class="text-[10px] text-slate-400 mt-0.5 truncate" title="${esc(ch.sub)}">${esc(ch.sub)}</div>
              </div>`;
            })
            .join("")}
        </div>

        <!-- Cloud Company Note -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-slate-300">📝 個股研究筆記（自動同步雲端）</label>
          <textarea data-note-bucket="companyNotes" data-note-key="${esc(code)}" rows="2" placeholder="記錄法說會指引、毛利變化、目標估值與關鍵觀察..." class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-sky-400">${esc(note)}</textarea>
        </div>
      </section>

      <!-- 20-Day Institutional Flow -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-sm font-extrabold text-white">🌊 近 20 日法人買賣超趨勢</h2>
            <span class="font-mono font-bold ${twColor(flowSum.net5)}">5日 ${esc(fmtYi(flowSum.net5, 2, true))}</span>
            <span class="font-mono ${twColor(flowSum.net20)}">20日 ${esc(fmtYi(flowSum.net20, 2, true))}</span>
            ${
              flowSum.streak.days >= 2
                ? `<span class="px-2 py-0.5 rounded border text-[11px] font-bold ${flowSum.streak.dir > 0 ? "bg-rose-500/20 border-rose-400/50 text-rose-200" : "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"}">${flowSum.streak.dir > 0 ? "連買" : "連賣"} ${flowSum.streak.days} 日</span>`
                : ""
            }
          </div>
          <div class="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-slate-950">
            ${Object.entries(INV_LABELS)
              .map(
                ([k, lbl]) =>
                  `<button type="button" data-comp-flow-inv="${k}" class="px-2.5 py-1 font-semibold cursor-pointer ${app.compFlowInv === k ? "bg-sky-600 text-white" : "text-slate-300 hover:bg-slate-800"}">${lbl}</button>`
              )
              .join("")}
          </div>
        </div>
        ${build20dBarSvg(flowDates, flowVals)}
      </section>

      ${deepHtml}

      <!-- Same-Industry Peer Comparison -->
      <section class="rounded-2xl border border-slate-700 bg-slate-900/90 p-4 space-y-3 text-xs">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-extrabold text-white">⚖️ 同產業同業比較（${esc(ind?.name || "")} · 依股本前 14 大）</h2>
          ${ind ? `<button type="button" data-open-ind="${esc(ind.code)}" class="text-sky-400 hover:underline cursor-pointer">查看全部 ${app.companiesByInd.get(ind.code)?.length || 0} 家 →</button>` : ""}
        </div>
        <div class="overflow-x-auto tbl-scroll rounded-xl border border-slate-800">
          <table class="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th class="py-2 px-2.5">股號 / 名稱</th>
                <th class="py-2 px-2.5 text-right">收盤價</th>
                <th class="py-2 px-2.5 text-right">PE</th>
                <th class="py-2 px-2.5 text-right">PB</th>
                <th class="py-2 px-2.5 text-right">殖利率</th>
                <th class="py-2 px-2.5 text-right">毛利率</th>
                <th class="py-2 px-2.5 text-right">營益率</th>
                <th class="py-2 px-2.5 text-right">年化ROE</th>
                <th class="py-2 px-2.5 text-right">月營收YoY</th>
                <th class="py-2 px-2.5 text-right">5日法人</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${peers
                .map(({ p, snap: ps, fl }) => {
                  const isMe = p.c === code;
                  return `<tr class="row-click ${isMe ? "row-active" : ""}" data-open-company="${esc(p.c)}">
                    <td class="py-2 px-2.5">
                      <span class="font-mono font-bold text-sky-300">${esc(p.c)}</span>
                      <span class="ml-1.5 font-semibold ${isMe ? "text-amber-300" : "text-white"}">${esc(p.n)}${isMe ? " ★" : ""}</span>
                    </td>
                    <td class="py-2 px-2.5 text-right font-mono text-slate-200">${ps.close !== null ? ps.close.toFixed(2) : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-slate-300">${ps.pe !== null ? ps.pe.toFixed(1) : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-slate-300">${ps.pb !== null ? ps.pb.toFixed(2) : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-amber-300">${ps.yieldPct !== null ? ps.yieldPct.toFixed(2) + "%" : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-sky-300">${ps.gm !== null ? ps.gm.toFixed(1) + "%" : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-slate-200">${ps.om !== null ? ps.om.toFixed(1) + "%" : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono text-slate-200">${ps.annRoe !== null ? ps.annRoe.toFixed(1) + "%" : "—"}</td>
                    <td class="py-2 px-2.5 text-right font-mono ${twColor(ps.ryoy)}">${esc(fmtSignedPct(ps.ryoy, 1))}</td>
                    <td class="py-2 px-2.5 text-right font-mono font-bold ${twColor(fl.net5)}">${esc(fmtYi(fl.net5, 1, true))}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ── Main Render Loop ─────────────────────────────────────────
  function render() {
    const root = document.getElementById("app-root");
    if (!root || !app.meta || !app.flow) return;
    if (app.view === "map") root.innerHTML = renderMapView();
    else if (app.view === "themes") root.innerHTML = renderThemesView();
    else if (app.view === "flow") root.innerHTML = renderFlowView();
    else if (app.view === "company") root.innerHTML = renderCompanyView();
    bindViewEvents();
  }

  // ── Theme Modal Helpers ──────────────────────────────────────
  function openThemeModal(editThemeId = null) {
    const modal = document.getElementById("modal-theme");
    const title = document.getElementById("modal-theme-title");
    const bulkWrap = document.getElementById("tm-bulk-wrap");
    const existing = editThemeId ? getResolvedThemes().find((t) => t.id === editThemeId) : null;
    document.getElementById("tm-edit-id").value = existing ? existing.id : "";
    document.getElementById("tm-name").value = existing ? existing.name : "";
    document.getElementById("tm-category").value = existing ? existing.category || "自訂題材" : "自訂題材";
    document.getElementById("tm-tagline").value = existing ? existing.tagline || "" : "";
    document.getElementById("tm-desc").value = existing ? existing.description || "" : "";
    document.getElementById("tm-src-title").value = existing ? existing.source?.title || "" : "";
    document.getElementById("tm-src-url").value = existing ? existing.source?.url || "" : "";
    document.getElementById("tm-bulk-codes").value = "";
    title.textContent = existing ? `✏️ 編輯題材：${existing.name}` : "➕ 新增自訂題材";
    bulkWrap.classList.toggle("hidden", Boolean(existing));
    modal.classList.remove("hidden");
  }

  function saveThemeFromModal() {
    const editId = document.getElementById("tm-edit-id").value.trim();
    const name = document.getElementById("tm-name").value.trim();
    if (!name) {
      alert("請輸入題材名稱");
      return;
    }
    const category = document.getElementById("tm-category").value || "自訂題材";
    const tagline = document.getElementById("tm-tagline").value.trim();
    const description = document.getElementById("tm-desc").value.trim();
    const srcTitle = document.getElementById("tm-src-title").value.trim();
    const srcUrl = safeUrl(document.getElementById("tm-src-url").value.trim());
    const source = srcUrl ? { title: srcTitle || srcUrl, url: srcUrl, sourceName: "自訂來源" } : null;

    if (editId) {
      const isManaged = isManagedThemeId(editId);
      const cur = getResolvedThemes().find((t) => t.id === editId);
      mutateUser((u) => {
        if (isManaged) {
          u.themeOverrides[editId] = {
            ...(u.themeOverrides[editId] || {}),
            name,
            category,
            tagline,
            description,
            source: source || cur?.source || null,
            members: cur?.members || [],
          };
        } else {
          const idx = u.customThemes.findIndex((t) => t.id === editId);
          if (idx >= 0) {
            u.customThemes[idx] = { ...u.customThemes[idx], name, category, tagline, description, source };
          }
        }
      }, true);
    } else {
      const rawCodes = document.getElementById("tm-bulk-codes").value.trim();
      const codes = Array.from(new Set(rawCodes.split(/[\s,，、;]+/).map((x) => x.trim()).filter((x) => /^[0-9A-Za-z]{4,6}$/.test(x))));
      const id = `custom-${Date.now().toString(36)}`;
      const newTheme = {
        id,
        name,
        category,
        tagline,
        description,
        source,
        members: codes.map((code) => ({ code, stage: "核心", role: "" })),
      };
      mutateUser((u) => {
        u.customThemes.push(newTheme);
      }, true);
      app.selectedThemeId = id;
    }
    document.getElementById("modal-theme").classList.add("hidden");
    updateNavCounts();
    render();
  }

  function mutateThemeMembers(themeId, fn, opts = {}) {
    const isManaged = isManagedThemeId(themeId);
    const cur = getResolvedThemes().find((t) => t.id === themeId);
    if (!cur) return;
    const nextMembers = fn([...(cur.members || [])]);
    mutateUser((u) => {
      if (!u.removedThemeMembers || typeof u.removedThemeMembers !== "object") {
        u.removedThemeMembers = {};
      }
      if (opts.removedCode) {
        const list = Array.isArray(u.removedThemeMembers[themeId]) ? u.removedThemeMembers[themeId] : [];
        if (!list.includes(opts.removedCode)) list.push(opts.removedCode);
        u.removedThemeMembers[themeId] = list;
      }
      if (opts.unblockCode && Array.isArray(u.removedThemeMembers[themeId])) {
        u.removedThemeMembers[themeId] = u.removedThemeMembers[themeId].filter((c) => c !== opts.unblockCode);
      }
      if (isManaged) {
        u.themeOverrides[themeId] = { ...(u.themeOverrides[themeId] || {}), members: nextMembers };
      } else {
        const idx = u.customThemes.findIndex((t) => t.id === themeId);
        if (idx >= 0) u.customThemes[idx].members = nextMembers;
      }
    }, true);
    render();
  }

  // ── Event Binding (Dynamic Content + Global) ─────────────────
  const debouncedNoteSave = debounce((bucket, key, val) => {
    mutateUser((u) => {
      if (!val.trim()) delete u[bucket][key];
      else u[bucket][key] = val;
    }, false);
  }, 450);

  function bindViewEvents() {
    const root = document.getElementById("app-root");
    if (!root) return;

    // Textarea auto-save
    root.querySelectorAll("textarea[data-note-bucket]").forEach((ta) => {
      ta.addEventListener("input", () => {
        debouncedNoteSave(ta.getAttribute("data-note-bucket"), ta.getAttribute("data-note-key"), ta.value);
      });
    });

    // Map inputs
    const mapSearch = root.querySelector("#map-search-input");
    if (mapSearch) {
      mapSearch.addEventListener("input", () => {
        const pos = mapSearch.selectionStart;
        app.mapSearch = mapSearch.value;
        render();
        const next = document.getElementById("map-search-input");
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }
    const mapSort = root.querySelector("#map-sort-select");
    if (mapSort) mapSort.addEventListener("change", () => { app.mapSort = mapSort.value; render(); });

    const indSearch = root.querySelector("#ind-comp-search");
    if (indSearch) {
      indSearch.addEventListener("input", () => {
        const pos = indSearch.selectionStart;
        app.indCompSearch = indSearch.value;
        render();
        const next = document.getElementById("ind-comp-search");
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }
    const indSort = root.querySelector("#ind-comp-sort");
    if (indSort) indSort.addEventListener("change", () => { app.indCompSort = indSort.value; render(); });

    const radarSearch = root.querySelector("#radar-search-input");
    if (radarSearch) {
      radarSearch.addEventListener("input", () => {
        const pos = radarSearch.selectionStart;
        app.radarSearch = radarSearch.value;
        render();
        const next = document.getElementById("radar-search-input");
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    // Theme add member form
    const addForm = root.querySelector("#form-add-theme-member");
    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const tid = addForm.getAttribute("data-theme-id");
        const code = document.getElementById("add-m-code").value.trim().toUpperCase();
        const stage = document.getElementById("add-m-stage").value.trim() || "核心";
        const role = document.getElementById("add-m-role").value.trim();
        if (!/^[0-9A-Za-z]{4,6}$/.test(code)) {
          alert("請輸入有效 4～6 碼台股代碼（例如 2308）");
          return;
        }
        mutateThemeMembers(
          tid,
          (list) => {
            const idx = list.findIndex((m) => m.code === code);
            if (idx >= 0) list[idx] = { code, stage, role };
            else list.push({ code, stage, role });
            return list;
          },
          { unblockCode: code }
        );
      });
    }

    // Flow controls
    const slider = root.querySelector("#flow-replay-slider");
    if (slider) {
      slider.addEventListener("input", () => {
        stopReplay();
        app.flowAsOf = Number(slider.value);
        render();
      });
    }
    const flowSort = root.querySelector("#flow-sort-select");
    if (flowSort) flowSort.addEventListener("change", () => { app.flowSort = flowSort.value; render(); });
    const flowStockThemeSel = root.querySelector("#flow-stock-theme-select");
    if (flowStockThemeSel) {
      flowStockThemeSel.addEventListener("change", () => {
        app.flowStockTheme = flowStockThemeSel.value;
        app.flowStockSelected = null;
        render();
      });
    }
    const intraSort = root.querySelector("#intra-sort-select");
    if (intraSort) intraSort.addEventListener("change", () => { app.intradaySort = intraSort.value; render(); });
    const intraSlider = root.querySelector("#intra-replay-slider");
    if (intraSlider) {
      intraSlider.addEventListener("input", () => {
        stopReplay();
        app.intradaySnapIdx = Number(intraSlider.value);
        render();
      });
    }

    // Bubble hover tooltip + click (EOD Flow)
    const svg = root.querySelector("#flow-bubble-svg");
    const tip = document.getElementById("bubble-tooltip");
    if (svg && tip) {
      svg.querySelectorAll("[data-bubble-key]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const k = node.getAttribute("data-bubble-key");
          const d = app._lastFlowItemsMap?.get(k);
          if (!d) return;
          const qm = QUAD_META[d.quad];
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="text-[10px] px-1.5 py-0.5 rounded border ml-1 ${qm.badge}">${qm.label}</span></div>
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>5日淨額：<span class="${twColor(d.net5)} font-bold">${esc(fmtYi(d.net5, 2, true))}</span></div>
              <div>動能加速：<span class="${twColor(d.momentum)}">${esc(fmtYi(d.momentum, 2, true))}/日</span></div>
              <div>20日淨額：<span class="${twColor(d.net20)}">${esc(fmtYi(d.net20, 2, true))}</span></div>
              <div>20日總進出：${esc(fmtYi(d.gross20, 1, false))} ｜ 齊漲 ${(d.upRatio || 0).toFixed(0)}%</div>
            </div>
            <div class="text-[10px] text-sky-300 mt-1">點擊展開成分股泡泡圖與拆解</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          app.flowSelectedKey = node.getAttribute("data-bubble-key");
          render();
        });
      });
    }

    // Bubble hover tooltip + click (EOD Selected Sector/Theme Member Drilldown)
    const smSvg = root.querySelector("#sector-member-bubble-svg");
    if (smSvg && tip) {
      smSvg.querySelectorAll("[data-sector-member-bubble]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const code = node.getAttribute("data-sector-member-bubble");
          const d = app._lastSectorMemberMap?.get(code);
          if (!d) return;
          const pLbl =
            d.purityTag === "sub"
              ? "🐣 母以子貴／轉投資"
              : d.purityTag === "mega"
              ? "🏢 跨題材兆元權值"
              : d.purityTag === "auto"
              ? "🤖 新聞點名"
              : "💎 本業核心";
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="font-mono text-sky-300">${esc(code)}</span> <span class="text-[10px] text-amber-200 ml-1">${pLbl}</span></div>
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>當日成交額：<span class="text-white font-bold">${esc(fmtYi(d.tv1, 2, false))}</span> ｜ 增溫 <span class="${twColor(d.heatPct)} font-bold">${d.heatPct >= 0 ? "+" : ""}${d.heatPct.toFixed(1)}%</span></div>
              <div>當日漲跌：<span class="${twColor(d.pct1)} font-bold">${esc(fmtSignedPct(d.pct1, 2))}</span> ｜ 5日 <span class="${twColor(d.ret5)}">${esc(fmtSignedPct(d.ret5, 2))}</span></div>
              <div>5日 ${esc(INV_LABELS[app.flowInv])}：<span class="${twColor(d.net5)} font-bold">${esc(fmtYi(d.net5, 2, true))}</span> ｜ 20日 <span class="${twColor(d.net20)}">${esc(fmtYi(d.net20, 2, true))}</span></div>
            </div>
            <div class="text-[10px] text-sky-300 mt-1">點擊開啟個股財報頁</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          const code = node.getAttribute("data-sector-member-bubble");
          if (code && app.companyByCode.has(code)) setView("company", { code });
        });
      });
    }

    // Bubble hover tooltip + click (Individual Stock Fund Flow)
    const sfSvg = root.querySelector("#stock-flow-svg");
    if (sfSvg && tip) {
      sfSvg.querySelectorAll("[data-stock-bubble]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const code = node.getAttribute("data-stock-bubble");
          const d = app._lastStockFlowMap?.get(code);
          if (!d) return;
          const ind = app.industryByCode.get(d.ic);
          const thms = getThemesForCompany(code).slice(0, 3).map((t) => t.theme.name).join("、");
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="font-mono text-sky-300">${esc(code)}</span> <span class="text-[10px] text-slate-400 ml-1">${esc(ind?.name || "")}</span></div>
            ${thms ? `<div class="text-[10px] text-amber-200 mt-0.5">題材：${esc(thms)}</div>` : ""}
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>近5日 ${esc(INV_LABELS[app.flowInv])}：<span class="${twColor(d.net5)} font-bold">${esc(fmtYi(d.net5, 2, true))}</span></div>
              <div>較前日變化：<span class="${twColor(d.delta5)}">${esc(fmtYi(d.delta5, 2, true))}</span> ｜ 當日 <span class="${twColor(d.net1)}">${esc(fmtYi(d.net1, 2, true))}</span></div>
              <div>近5日漲跌：<span class="${twColor(d.ret5)} font-bold">${esc(fmtSignedPct(d.ret5, 2))}</span> ｜ 當日 <span class="${twColor(d.pct1)}">${esc(fmtSignedPct(d.pct1, 2))}</span></div>
              <div class="text-[10px] text-slate-300">5日外資 <span class="${twColor(d.f5)}">${esc(fmtYi(d.f5, 1, true))}</span> ｜ 投信 <span class="${twColor(d.t5)}">${esc(fmtYi(d.t5, 1, true))}</span></div>
            </div>
            <div class="text-[10px] text-sky-300 mt-1">點擊鎖定下方 STOCK FOCUS 逐日明細</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          app.flowStockSelected = node.getAttribute("data-stock-bubble");
          render();
        });
      });
    }

    // Bubble hover tooltip + click (Turnover Heat)
    const htSvg = root.querySelector("#heat-bubble-svg");
    if (htSvg && tip) {
      htSvg.querySelectorAll("[data-heat-bubble]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const code = node.getAttribute("data-heat-bubble");
          const d = app._lastHeatMap?.get(code);
          if (!d) return;
          const ind = app.industryByCode.get(d.ic);
          const thms = getThemesForCompany(code).slice(0, 3).map((t) => t.theme.name).join("、");
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="font-mono text-amber-300">${esc(code)}</span> <span class="text-[10px] text-slate-400 ml-1">${esc(ind?.name || "")}</span></div>
            ${thms ? `<div class="text-[10px] text-amber-200 mt-0.5">題材：${esc(thms)}</div>` : ""}
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>當日成交額：<span class="text-white font-bold">${esc(fmtYi(d.tv1, 2, false))}</span>（占比 ${d.sharePct.toFixed(2)}%）</div>
              <div>成交增溫：<span class="${twColor(d.heatPct)} font-bold">${d.heatPct >= 0 ? "+" : ""}${d.heatPct.toFixed(1)}%</span> <span class="text-slate-400">(前5日均 ${esc(fmtYi(d.avg5Tv, 1, false))})</span></div>
              <div>當日漲跌：<span class="${twColor(d.pct1)} font-bold">${esc(fmtSignedPct(d.pct1, 2))}</span> ｜ 5日 <span class="${twColor(d.ret5)}">${esc(fmtSignedPct(d.ret5, 2))}</span></div>
              <div>三大法人當日：<span class="${twColor(d.tot1)}">${esc(fmtYi(d.tot1, 2, true))}</span></div>
            </div>
            <div class="text-[10px] text-amber-300 mt-1">點擊鎖定下方 STOCK FOCUS 逐日明細</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          app.flowStockSelected = node.getAttribute("data-heat-bubble");
          render();
        });
      });
    }

    // Bubble hover tooltip + click (Intraday Capital Movement)
    const intraSvg = root.querySelector("#intra-bubble-svg");
    if (intraSvg && tip) {
      intraSvg.querySelectorAll("[data-intra-bubble-key]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const k = node.getAttribute("data-intra-bubble-key");
          const d = app._lastIntraItemsMap?.get(k);
          if (!d) return;
          const qm = INTRA_QUAD_META[d.quad];
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="text-[10px] px-1.5 py-0.5 rounded border ml-1 ${qm.badge}">${qm.label}</span></div>
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>加權漲跌：<span class="${twColor(d.wtdChange)} font-bold">${esc(fmtSignedPct(d.wtdChange, 2))}</span> ｜ 齊漲 <span class="text-amber-200 font-bold">${d.upRatio.toFixed(0)}%</span></div>
              <div>成交金額：<span class="text-white font-bold">${esc(fmtAmtNtdYi(d.amount, 1))}</span> ｜ 比重 <span class="text-sky-300 font-bold">${d.share.toFixed(2)}%</span></div>
              <div>vs 20日均比重：<span class="${twColor(d.relSharePct)} font-bold">${esc(fmtSignedPct(d.relSharePct, 1))}</span> <span class="text-slate-400">(20日均 ${d.avg20Share.toFixed(2)}%)</span></div>
              <div>漲/跌/平：<span class="text-rose-400">▲${d.up}</span> / <span class="text-emerald-400">▼${d.down}</span> / <span class="text-slate-400">─${d.flat}</span></div>
            </div>
            <div class="text-[10px] text-amber-300 mt-1">點擊展開成分股即時泡泡圖與軌跡</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          app.intradaySelectedKey = node.getAttribute("data-intra-bubble-key");
          render();
        });
      });
    }

    // Bubble hover tooltip + click (Intraday Selected Sector/Theme Member Drilldown)
    const imSvg = root.querySelector("#intra-member-bubble-svg");
    if (imSvg && tip) {
      imSvg.querySelectorAll("[data-intra-member-bubble]").forEach((node) => {
        node.addEventListener("mouseenter", (ev) => {
          const code = node.getAttribute("data-intra-member-bubble");
          const d = app._lastIntraMemberMap?.get(code);
          if (!d) return;
          const pLbl =
            d.purityTag === "sub"
              ? "🐣 母以子貴／轉投資"
              : d.purityTag === "mega"
              ? "🏢 跨題材兆元權值"
              : d.purityTag === "auto"
              ? "🤖 新聞點名"
              : "💎 本業核心";
          tip.innerHTML = `
            <div class="font-extrabold text-white">${esc(d.name)} <span class="font-mono text-amber-300">${esc(code)}</span> <span class="text-[10px] text-amber-200 ml-1">${pLbl}</span></div>
            <div class="mt-1 space-y-0.5 font-mono text-[11px]">
              <div>即時成交價：<span class="text-white font-bold">${d.price > 0 ? d.price.toFixed(2) : "—"}</span> ｜ 漲跌 <span class="${twColor(d.changePct)} font-bold">${esc(fmtSignedPct(d.changePct, 2))}</span></div>
              <div>盤中成交額：<span class="text-white font-bold">${esc(fmtAmtNtdYi(d.amount, 1))}</span></div>
              <div>預估成交增溫：<span class="${twColor(d.projHeatPct)} font-bold">${d.projHeatPct >= 0 ? "+" : ""}${d.projHeatPct.toFixed(1)}%</span> <span class="text-slate-400">(前5日均 ${esc(fmtAmtNtdYi(d.avg5Ntd, 1))})</span></div>
            </div>
            <div class="text-[10px] text-sky-300 mt-1">點擊開啟個股財報頁</div>`;
          tip.classList.remove("hidden");
          positionTooltip(ev, tip);
        });
        node.addEventListener("mousemove", (ev) => positionTooltip(ev, tip));
        node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
        node.addEventListener("click", () => {
          tip.classList.add("hidden");
          const code = node.getAttribute("data-intra-member-bubble");
          if (code && app.companyByCode.has(code)) setView("company", { code });
        });
      });
    }
  }

  function positionTooltip(ev, tip) {
    const x = Math.min(window.innerWidth - tip.offsetWidth - 12, ev.clientX + 14);
    const y = Math.min(window.innerHeight - tip.offsetHeight - 12, ev.clientY + 14);
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }

  function initGlobalEvents() {
    // Top nav pills
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        if (target === "map") setView("map", { ind: null });
        else if (target === "themes") setView("themes", { themeId: null });
        else setView(target);
      });
    });

    // Global delegated clicks inside #app-root
    document.getElementById("app-root").addEventListener("click", (ev) => {
      const target = ev.target;

      // Star buttons first (stop card navigation)
      const starInd = target.closest("[data-star-ind]");
      if (starInd) {
        ev.stopPropagation();
        toggleStar("starredIndustries", starInd.getAttribute("data-star-ind"));
        render();
        return;
      }
      const starComp = target.closest("[data-star-comp]");
      if (starComp) {
        ev.stopPropagation();
        toggleStar("starredCompanies", starComp.getAttribute("data-star-comp"));
        render();
        return;
      }
      const starThm = target.closest("[data-star-theme]");
      if (starThm) {
        ev.stopPropagation();
        toggleStar("starredThemes", starThm.getAttribute("data-star-theme"));
        render();
        return;
      }

      // Remove member from theme (and permanently blacklist from daily auto-re-add)
      const rmMem = target.closest("[data-remove-member]");
      if (rmMem) {
        ev.stopPropagation();
        const [tid, code] = rmMem.getAttribute("data-remove-member").split(":");
        mutateThemeMembers(tid, (list) => list.filter((m) => m.code !== code), { removedCode: code });
        return;
      }
      const resMem = target.closest("[data-restore-members]");
      if (resMem) {
        ev.stopPropagation();
        const tid = resMem.getAttribute("data-restore-members");
        mutateUser((u) => {
          if (u.removedThemeMembers) delete u.removedThemeMembers[tid];
          if (u.themeOverrides?.[tid]?.members) delete u.themeOverrides[tid].members;
        }, true);
        render();
        return;
      }

      // Open company
      const openComp = target.closest("[data-open-company]");
      if (openComp && !target.closest("[data-stop-row]")) {
        ev.stopPropagation();
        const code = openComp.getAttribute("data-open-company");
        if (app.companyByCode.has(code)) setView("company", { code });
        return;
      }

      // Open industry
      const openInd = target.closest("[data-open-ind]");
      if (openInd) {
        setView("map", { ind: openInd.getAttribute("data-open-ind") });
        return;
      }

      // Open theme
      const openThm = target.closest("[data-open-theme]");
      if (openThm) {
        app.themeMemberFilter = "ALL";
        setView("themes", { themeId: openThm.getAttribute("data-open-theme") });
        return;
      }
      const tmF = target.closest("[data-tm-filter]");
      if (tmF) {
        app.themeMemberFilter = tmF.getAttribute("data-tm-filter");
        render();
        return;
      }

      // Map filter controls
      const mapMkt = target.closest("[data-map-mkt]");
      if (mapMkt) { app.mapMarket = mapMkt.getAttribute("data-map-mkt"); render(); return; }
      if (target.closest("#btn-map-star-only")) { app.mapStarOnly = !app.mapStarOnly; render(); return; }
      if (target.closest("#btn-back-map")) { setView("map", { ind: null }); return; }

      const indMkt = target.closest("[data-ind-mkt]");
      if (indMkt) { app.indCompMarket = indMkt.getAttribute("data-ind-mkt"); render(); return; }
      if (target.closest("#btn-ind-star-only")) { app.indCompStarOnly = !app.indCompStarOnly; render(); return; }

      // Theme controls
      const thmCat = target.closest("[data-theme-cat]");
      if (thmCat) { app.themeCat = thmCat.getAttribute("data-theme-cat"); render(); return; }
      if (target.closest("#btn-theme-star-only")) { app.themeStarOnly = !app.themeStarOnly; render(); return; }
      if (target.closest("#btn-theme-auto-only")) { app.themeAutoOnly = !app.themeAutoOnly; render(); return; }
      if (target.closest("#btn-toggle-autolog")) { app.autoLogOpen = !app.autoLogOpen; render(); return; }
      if (target.closest("#btn-back-themes")) { setView("themes", { themeId: null }); return; }
      if (target.closest("#btn-new-theme")) { openThemeModal(null); return; }
      if (target.closest("#btn-toggle-news")) {
        app.newsOpen = !app.newsOpen;
        render();
        if (app.newsOpen && !app.newsItems) fetchLiveNews(false);
        return;
      }
      if (target.closest("#btn-refresh-news")) { fetchLiveNews(true); return; }
      if (target.closest("#btn-restore-themes")) {
        mutateUser((u) => { u.deletedThemes = []; }, true);
        updateNavCounts();
        render();
        return;
      }

      const editThm = target.closest("[data-edit-theme]");
      if (editThm) { openThemeModal(editThm.getAttribute("data-edit-theme")); return; }
      const delThm = target.closest("[data-delete-theme]");
      if (delThm) {
        const tid = delThm.getAttribute("data-delete-theme");
        if (!confirm("確定要刪除此題材？內建與新聞自動收錄題材之後皆可一鍵還原。")) return;
        mutateUser((u) => {
          if (isManagedThemeId(tid)) {
            if (!u.deletedThemes.includes(tid)) u.deletedThemes.push(tid);
          } else {
            u.customThemes = u.customThemes.filter((t) => t.id !== tid);
          }
        }, true);
        updateNavCounts();
        setView("themes", { themeId: null });
        return;
      }

      // Jump to flow view with pre-selected sector
      const jInd = target.closest("[data-jump-flow-ind]");
      if (jInd) {
        app.flowSelectedKey = jInd.getAttribute("data-jump-flow-ind");
        setView("flow", { flowMode: "eod", flowScope: "industry" });
        return;
      }
      const jThm = target.closest("[data-jump-flow-theme]");
      if (jThm) {
        app.flowSelectedKey = jThm.getAttribute("data-jump-flow-theme");
        setView("flow", { flowMode: "eod", flowScope: "theme" });
        return;
      }

      // Flow view controls
      const fMode = target.closest("[data-flow-mode]");
      if (fMode) {
        const m = fMode.getAttribute("data-flow-mode");
        setView("flow", { flowMode: m });
        return;
      }
      const fScope = target.closest("[data-flow-scope]");
      if (fScope) {
        stopReplay();
        app.flowScope = fScope.getAttribute("data-flow-scope");
        app.flowSelectedKey = null;
        render();
        return;
      }
      const rSub = target.closest("[data-radar-subtab]");
      if (rSub) { app.radarSubtab = rSub.getAttribute("data-radar-subtab"); render(); return; }
      const rFlt = target.closest("[data-radar-filter]");
      if (rFlt) { app.radarFilter = rFlt.getAttribute("data-radar-filter"); render(); return; }
      const rKind = target.closest("[data-radar-kind]");
      if (rKind) { app.radarGroupKind = rKind.getAttribute("data-radar-kind"); render(); return; }
      const rMinW = target.closest("[data-radar-minw]");
      if (rMinW) { app.radarMinWeeks = Number(rMinW.getAttribute("data-radar-minw")) || 2; render(); return; }
      const rMinV = target.closest("[data-radar-minv]");
      if (rMinV) { app.radarMinVol = Number(rMinV.getAttribute("data-radar-minv")) || 1.45; render(); return; }
      const rSort = target.closest("[data-radar-sort]");
      if (rSort) { app.radarSort = rSort.getAttribute("data-radar-sort"); render(); return; }
      if (target.closest("#btn-radar-strict")) { app.radarStrict = !app.radarStrict; render(); return; }
      if (target.closest("#btn-radar-trust")) { app.radarTrustOnly = !app.radarTrustOnly; render(); return; }
      if (target.closest("#btn-radar-pure")) { app.radarPureTheme = !app.radarPureTheme; render(); return; }
      if (target.closest("#btn-radar-low5")) { app.radarLowRet5 = !app.radarLowRet5; render(); return; }
      const rGrp = target.closest("[data-radar-open-group]");
      if (rGrp) {
        const [kind, key] = (rGrp.getAttribute("data-radar-open-group") || "").split("|");
        if (kind === "industry" && key) {
          app.selectedInd = key;
          setView("map");
        } else if (kind === "theme" && key) {
          app.selectedThemeId = key;
          setView("themes");
        }
        return;
      }
      const rStk = target.closest("[data-radar-open-stock]");
      if (rStk) {
        const code = rStk.getAttribute("data-radar-open-stock");
        if (code) {
          app.flowStockSelected = code;
          setView("flow", { flowMode: "eod", flowScope: "stock" });
        }
        return;
      }
      const fInv = target.closest("[data-flow-inv]");
      if (fInv) { app.flowInv = fInv.getAttribute("data-flow-inv"); render(); return; }
      const fQuad = target.closest("[data-flow-quad]");
      if (fQuad) { app.flowQuad = fQuad.getAttribute("data-flow-quad"); render(); return; }
      if (target.closest("#btn-flow-pure-toggle")) {
        app.flowThemePureOnly = !app.flowThemePureOnly;
        render();
        return;
      }
      const smMode = target.closest("[data-sector-member-mode]");
      if (smMode) {
        app.flowThemeMemberMode = smMode.getAttribute("data-sector-member-mode");
        render();
        return;
      }
      const openThmStock = target.closest("[data-open-theme-in-stock]");
      if (openThmStock) {
        stopReplay();
        app.flowStockTheme = openThmStock.getAttribute("data-open-theme-in-stock");
        app.flowStockSelected = null;
        setView("flow", { flowMode: "eod", flowScope: "stock" });
        return;
      }
      if (target.closest("#btn-replay-play")) { toggleReplay(); return; }
      if (target.closest("#btn-replay-prev")) {
        stopReplay();
        app.flowAsOf = Math.max(getFlowMinIdx(), app.flowAsOf - 1);
        render();
        return;
      }
      if (target.closest("#btn-replay-next")) {
        stopReplay();
        app.flowAsOf = Math.min(app.flow.dates.length - 1, app.flowAsOf + 1);
        render();
        return;
      }
      if (target.closest("#btn-flow-speed")) {
        const speeds = [0.5, 1, 2];
        const nextIdx = (speeds.indexOf(app.flowSpeed) + 1) % speeds.length;
        app.flowSpeed = speeds[nextIdx];
        if (app.flowPlaying) {
          stopReplay();
          toggleReplay();
        } else {
          render();
        }
        return;
      }
      if (target.closest("#btn-flow-trails")) {
        app.flowShowTrails = !app.flowShowTrails;
        render();
        return;
      }
      if (target.closest("#btn-flow-scale")) {
        app.flowScale = app.flowScale === "focus" ? "linear" : "focus";
        render();
        return;
      }
      const sDir = target.closest("[data-stock-dir]");
      if (sDir) { app.flowStockDir = sDir.getAttribute("data-stock-dir"); render(); return; }
      const sCnt = target.closest("[data-stock-count]");
      if (sCnt) { app.flowStockCount = Number(sCnt.getAttribute("data-stock-count")); render(); return; }
      const sMkt = target.closest("[data-stock-mkt]");
      if (sMkt) { app.flowStockMarket = sMkt.getAttribute("data-stock-mkt"); render(); return; }
      const hRank = target.closest("[data-heat-rank]");
      if (hRank) { app.flowHeatRank = hRank.getAttribute("data-heat-rank"); render(); return; }
      const selStockFlow = target.closest("[data-select-stock-flow]");
      if (selStockFlow) {
        app.flowStockSelected = selStockFlow.getAttribute("data-select-stock-flow");
        render();
        return;
      }
      const jumpDate = target.closest("[data-jump-flow-date]");
      if (jumpDate) {
        stopReplay();
        app.flowAsOf = Number(jumpDate.getAttribute("data-jump-flow-date"));
        render();
        return;
      }
      if (target.closest("#btn-next-signal")) {
        app.flowSignalIdx += 1;
        render();
        return;
      }
      if (target.closest("#btn-open-signals")) {
        app.flowSignalsOpen = true;
        render();
        return;
      }
      const closeSig = target.closest("[data-close-signals-modal]");
      if (closeSig && (!target.closest("[data-stop-signals-modal]") || target.tagName === "BUTTON")) {
        app.flowSignalsOpen = false;
        render();
        return;
      }
      const jumpSig = target.closest("[data-jump-signal]");
      if (jumpSig) {
        const [scope, inv, dir, code] = jumpSig.getAttribute("data-jump-signal").split("|");
        app.flowSignalsOpen = false;
        if (scope) app.flowScope = scope;
        if (inv) app.flowInv = inv;
        if (dir) app.flowStockDir = dir;
        app.flowStockMarket = "ALL";
        app.flowStockTheme = "ALL";
        if (code && app.companyByCode.has(code)) app.flowStockSelected = code;
        render();
        return;
      }
      const selFlowRow = target.closest("[data-select-flow-row]");
      if (selFlowRow) {
        app.flowSelectedKey = selFlowRow.getAttribute("data-select-flow-row");
        render();
        return;
      }

      // Intraday controls
      if (target.closest("#btn-intraday-refresh")) { fetchIntradayData(true); return; }
      if (target.closest("#btn-intraday-auto")) {
        app.intradayAuto = !app.intradayAuto;
        if (app.intradayAuto) scheduleIntradayAuto(5_000);
        else clearTimeout(app.intradayAutoTimer);
        render();
        return;
      }
      const iScope = target.closest("[data-intra-scope]");
      if (iScope) {
        app.intradayScope = iScope.getAttribute("data-intra-scope");
        app.intradaySelectedKey = null;
        render();
        return;
      }
      const iQuad = target.closest("[data-intra-quad]");
      if (iQuad) {
        app.intradayQuad = iQuad.getAttribute("data-intra-quad");
        render();
        return;
      }
      if (target.closest("#btn-intra-pure-toggle")) {
        app.intradayThemePureOnly = !app.intradayThemePureOnly;
        render();
        return;
      }
      const iXMode = target.closest("[data-intra-xmode]");
      if (iXMode) {
        app.intradayXMode = iXMode.getAttribute("data-intra-xmode");
        render();
        return;
      }
      const iYMode = target.closest("[data-intra-ymode]");
      if (iYMode) {
        const mode = iYMode.getAttribute("data-intra-ymode");
        const snaps = app.intraday?.snapshots || [];
        if (mode === "delta" && snaps.length < 2) return;
        app.intradayYMode = mode;
        render();
        return;
      }
      if (target.closest("#btn-intra-trails")) {
        app.intradayShowTrails = !app.intradayShowTrails;
        render();
        return;
      }
      if (target.closest("#btn-intra-scale")) {
        app.intradayScale = app.intradayScale === "focus" ? "linear" : "focus";
        render();
        return;
      }
      if (target.closest("#btn-intra-play")) { toggleIntradayReplay(); return; }
      if (target.closest("#btn-intra-prev")) {
        stopReplay();
        const sLen = app.intraday?.snapshots?.length || 0;
        if (sLen >= 2) {
          const cur = app.intradaySnapIdx === null ? sLen - 1 : app.intradaySnapIdx;
          app.intradaySnapIdx = Math.max(0, cur - 1);
          render();
        }
        return;
      }
      if (target.closest("#btn-intra-next")) {
        stopReplay();
        const sLen = app.intraday?.snapshots?.length || 0;
        if (sLen >= 2) {
          const cur = app.intradaySnapIdx === null ? sLen - 1 : app.intradaySnapIdx;
          app.intradaySnapIdx = Math.min(sLen - 1, cur + 1);
          render();
        }
        return;
      }
      const selIntra = target.closest("[data-select-intra-row]");
      if (selIntra && !target.closest("[data-stop-row]")) {
        app.intradaySelectedKey = selIntra.getAttribute("data-select-intra-row");
        render();
        return;
      }

      // Company view controls
      const cInv = target.closest("[data-comp-flow-inv]");
      if (cInv) { app.compFlowInv = cInv.getAttribute("data-comp-flow-inv"); render(); return; }
      const reloadFin = target.closest("[data-reload-fin]");
      if (reloadFin) { ensureCompanyFin(reloadFin.getAttribute("data-reload-fin"), true); return; }
    });

    // Global Stock Search Autocomplete
    const searchInp = document.getElementById("global-stock-search");
    const drop = document.getElementById("global-search-dropdown");
    const closeDrop = () => drop.classList.add("hidden");
    searchInp.addEventListener("input", () => {
      const q = searchInp.value.trim().toLowerCase();
      if (!q || !app.meta) {
        closeDrop();
        return;
      }
      const hits = [];
      for (const c of app.meta.companies) {
        if (c.c.startsWith(q) || c.n.toLowerCase().includes(q) || c.c.includes(q)) {
          hits.push(c);
          if (hits.length >= 12) break;
        }
      }
      if (hits.length === 0) {
        drop.innerHTML = `<div class="px-3 py-2.5 text-xs text-slate-500">找不到符合「${esc(q)}」的上市櫃公司</div>`;
      } else {
        drop.innerHTML = hits
          .map((c) => {
            const ind = app.industryByCode.get(c.ic);
            return `<button type="button" data-pick-stock="${esc(c.c)}" class="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between gap-2 text-xs border-b border-slate-800/70 last:border-0 cursor-pointer">
              <div><span class="font-mono font-bold text-sky-300">${esc(c.c)}</span> <span class="text-white font-semibold ml-1">${esc(c.n)}</span></div>
              <span class="text-[10px] text-slate-400">${esc(ind?.name || "")}</span>
            </button>`;
          })
          .join("");
      }
      drop.classList.remove("hidden");
    });
    searchInp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        const first = drop.querySelector("[data-pick-stock]");
        if (first) {
          ev.preventDefault();
          const code = first.getAttribute("data-pick-stock");
          searchInp.value = "";
          closeDrop();
          setView("company", { code });
        }
      } else if (ev.key === "Escape") {
        closeDrop();
      }
    });
    drop.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-pick-stock]");
      if (!btn) return;
      const code = btn.getAttribute("data-pick-stock");
      searchInp.value = "";
      closeDrop();
      setView("company", { code });
    });
    document.addEventListener("click", (ev) => {
      if (!ev.target.closest("#global-stock-search") && !ev.target.closest("#global-search-dropdown")) {
        closeDrop();
      }
    });

    // Sync Modal
    const syncModal = document.getElementById("modal-sync");
    document.getElementById("btn-sync-modal").addEventListener("click", () => {
      updateSyncBadge();
      syncModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-sync").addEventListener("click", () => syncModal.classList.add("hidden"));
    document.getElementById("btn-sync-switch").addEventListener("click", () => {
      const next = document.getElementById("sync-space-input").value.trim();
      if (!/^[a-zA-Z0-9_-]{1,32}$/.test(next)) {
        alert("空間代碼限英數字、底線與連字號（1～32 字元）");
        return;
      }
      app.space = next;
      loadLocalStateForSpace(next);
      pullCloudState(true);
    });
    document.getElementById("btn-sync-pull").addEventListener("click", () => pullCloudState(true));
    document.getElementById("btn-sync-push").addEventListener("click", () => pushCloudState());
    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify({ space: app.space, exportedAt: new Date().toISOString(), state: app.user }, null, 2)], {
        type: "application/json",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `taiwan-industry-research-${app.space}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    });
    document.getElementById("input-import-json").addEventListener("change", (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          const st = parsed.state || parsed;
          if (!st || typeof st !== "object") throw new Error("格式無效");
          mutateUser((u) => {
            Object.assign(u, emptyUserState(), st);
          }, true);
          updateNavCounts();
          render();
          alert("已匯入備份並同步至雲端！");
        } catch (err) {
          alert(`匯入失敗：${err.message || err}`);
        }
      };
      reader.readAsText(file);
    });

    // Theme Modal Buttons
    const tmModal = document.getElementById("modal-theme");
    document.getElementById("btn-close-theme").addEventListener("click", () => tmModal.classList.add("hidden"));
    document.getElementById("btn-cancel-theme").addEventListener("click", () => tmModal.classList.add("hidden"));
    document.getElementById("btn-save-theme").addEventListener("click", saveThemeFromModal);

    // Parent window AUTO_REFRESH_DATA listener
    window.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "AUTO_REFRESH_DATA") {
        if (app.view === "flow" && app.flowMode === "intraday") {
          fetchIntradayData(Boolean(ev.data.force));
        }
      }
    });

    // Browser tab return listener: immediately sync fresh intraday data if >12s stale
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && app.view === "flow" && app.flowMode === "intraday") {
        const ageMs = Date.now() - (app.intradayFetchedLocalAt || 0);
        if (!app.intraday || ageMs > 4_000) fetchIntradayData(false);
        else scheduleIntradayAuto(5_000);
      } else if (document.visibilityState === "hidden") {
        clearTimeout(app.intradayAutoTimer);
      }
    });
  }

  // ── Boot Sequence ────────────────────────────────────────────
  async function boot() {
    loadLocalSpace();
    initGlobalEvents();
    updateSyncBadge();

    try {
      const v = Date.now();
      const [metaRes, flowRes, autoRes, panicRes] = await Promise.all([
        fetch(`./data/meta_companies.json?v=${v}`, { cache: "no-store" }),
        fetch(`./data/flow_20d.json?v=${v}`, { cache: "no-store" }),
        fetch(`./data/auto_themes.json?v=${v}`, { cache: "no-store" }).catch(() => null),
        fetch(`../data/panic_margin.json?v=${v}`, { cache: "no-store" }).catch(() => null),
      ]);
      if (!metaRes.ok || !flowRes.ok) {
        throw new Error(`靜態資料載入失敗 (meta:${metaRes.status}, flow:${flowRes.status})`);
      }
      app.meta = await metaRes.json();
      app.flow = await flowRes.json();
      if (autoRes && autoRes.ok) {
        try {
          app.autoThemes = await autoRes.json();
        } catch (_) {
          app.autoThemes = null;
        }
      }
      if (panicRes && panicRes.ok) {
        try {
          const pm = await panicRes.json();
          const hist = Array.isArray(pm?.history) ? pm.history : [];
          app.taiexMa21ByDate.clear();
          const closes = [];
          for (const h of hist) {
            const tw = Number(h?.taiex);
            if (!h?.date || !Number.isFinite(tw) || tw <= 0) continue;
            closes.push(tw);
            if (closes.length >= 21) {
              const win = closes.slice(-21);
              const ma21 = win.reduce((a, b) => a + b, 0) / 21;
              app.taiexMa21ByDate.set(h.date, { taiex: tw, ma21, above: tw >= ma21 });
            }
          }
        } catch (_) {}
      }

      // Index maps
      for (const ind of app.meta.industries) {
        app.industryByCode.set(ind.code, ind);
        app.companiesByInd.set(ind.code, []);
      }
      for (const c of app.meta.companies) {
        app.companyByCode.set(c.c, c);
        const list = app.companiesByInd.get(c.ic);
        if (list) list.push(c);
      }

      app.flowAsOf = Math.max(0, (app.flow.dates?.length || 1) - 1);

      const dPill = document.getElementById("hdr-data-pill");
      if (dPill) {
        dPill.textContent = `📦 ${app.meta.companies.length.toLocaleString()} 家上市櫃 · 更新 ${app.meta.data_date}`;
      }
      const fPill = document.getElementById("hdr-flow-pill");
      if (fPill && app.flow.dates?.length) {
        fPill.textContent = `籌碼 ${app.flow.dates[0].slice(5)}～${app.flow.dates[app.flow.dates.length - 1].slice(5)}`;
        fPill.classList.remove("hidden");
      }

      updateNavCounts();
      applyInitialHash();
      document.querySelectorAll("[data-nav]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-nav") === app.view);
      });
      updateStandaloneLink();
      render();

      if (app.view === "company") ensureCompanyFin(app.selectedCompany, false);
      if (app.view === "flow" && app.flowMode === "intraday") fetchIntradayData(false);

      // Cloud sync pull in background
      pullCloudState(false);
    } catch (err) {
      const root = document.getElementById("app-root");
      if (root) {
        root.innerHTML = `<div class="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center text-sm text-rose-200">
          ⚠️ 資料初始化失敗：${esc(err.message || err)}
        </div>`;
      }
    }
  }

  boot();
})();
