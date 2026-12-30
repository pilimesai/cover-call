// ─────────────────────────────────────────────
// ASSET CATALOG: built-in assets (data.json backed, no network needed)
// ─────────────────────────────────────────────
const BUILTIN_ASSETS = [
    {
        symbol: '00981A',
        name: '統一台股增長 ETF',
        type: 'etf',
        priceField: 'etf_981',
        contractMultiplier: 1,
        marginRate: 0,
        betaField_taiex: '981_taiex',
        betaField_tsmc: '981_tsmc',
        source: 'builtin',
    },
    {
        symbol: '00991A',
        name: '復華台灣未來50 ETF',
        type: 'etf',
        priceField: 'etf_991',
        contractMultiplier: 1,
        marginRate: 0,
        betaField_taiex: '991_taiex',
        betaField_tsmc: '991_tsmc',
        source: 'builtin',
    },
    {
        symbol: 'TSMC',
        name: '台積電 (2330) 現貨',
        type: 'stock',
        priceField: 'tsmc',
        contractMultiplier: 1,
        marginRate: 0,
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'builtin',
    },
    {
        symbol: 'TX',
        name: '大台指期貨 (TX)',
        type: 'futures',
        priceField: 'taiex',
        contractMultiplier: 200,      // 1 point = 200 TWD
        marginRate: 0.115,
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'builtin',
    },
    {
        symbol: 'MTX',
        name: '小台指期貨 (MTX)',
        type: 'futures',
        priceField: 'taiex',
        contractMultiplier: 50,       // 1 point = 50 TWD
        marginRate: 0.115,
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'builtin',
    },
    {
        symbol: 'CDF',
        name: '台積電股期 (CDF)',
        type: 'futures',
        priceField: 'tsmc',
        contractMultiplier: 2000,     // 1 contract = 2000 shares
        marginRate: 0.115,
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'builtin',
    },
    {
        symbol: 'QFF',
        name: '小型台積電股期 (QFF)',
        type: 'futures',
        priceField: 'tsmc',
        contractMultiplier: 100,      // 1 contract = 100 shares
        marginRate: 0.115,
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'builtin',
    },
    {
        symbol: '0050F',
        name: '元大台灣50 ETF期貨 (0050F)',
        type: 'futures',
        priceField: 'etf_0050',
        contractMultiplier: 10000,    // 1 contract = 10,000 shares
        marginRate: 0.15,
        betaField_taiex: '0050_taiex',
        betaField_tsmc: '0050_tsmc',
        source: 'builtin',
    },
    {
        symbol: '0050',
        name: '元大台灣50 ETF (0050)',
        type: 'etf',
        priceField: 'etf_0050',
        contractMultiplier: 1,
        marginRate: 0,
        betaField_taiex: '0050_taiex',
        betaField_tsmc: '0050_tsmc',
        source: 'builtin',
    },
];

// ─────────────────────────────────────────────
// POPULAR_CATALOG: commonly traded TW ETFs and stocks
// These are fetched via TWSE API when selected
// ─────────────────────────────────────────────
const POPULAR_CATALOG = [
    // Popular ETFs
    { symbol: '0050', name: '元大台灣50 ETF (0050)', type: 'etf', twseCode: '0050', exchange: 'tse' },
    { symbol: '0050F', name: '元大台灣50 ETF期貨 (0050F)', type: 'futures', twseCode: '0050', exchange: 'tse', contractMultiplier: 10000, marginRate: 0.15 },
    { symbol: '0056', name: '元大高股息 ETF (0056)', type: 'etf', twseCode: '0056', exchange: 'tse' },
    { symbol: '006208', name: '富邦台50 ETF (006208)', type: 'etf', twseCode: '006208', exchange: 'tse' },
    { symbol: '00878', name: '國泰永續高股息 ETF (00878)', type: 'etf', twseCode: '00878', exchange: 'tse' },
    { symbol: '00919', name: '群益台灣精選高息 ETF (00919)', type: 'etf', twseCode: '00919', exchange: 'tse' },
    { symbol: '00929', name: '復華台灣科技優息 ETF (00929)', type: 'etf', twseCode: '00929', exchange: 'tse' },
    { symbol: '00713', name: '元大台灣高息低波 ETF (00713)', type: 'etf', twseCode: '00713', exchange: 'tse' },
    { symbol: '00850', name: '元大臺灣ESG永續 ETF (00850)', type: 'etf', twseCode: '00850', exchange: 'tse' },
    { symbol: '00881', name: '國泰台灣5G+ ETF (00881)', type: 'etf', twseCode: '00881', exchange: 'tse' },
    { symbol: '00900', name: '富邦特選高股息30 ETF (00900)', type: 'etf', twseCode: '00900', exchange: 'tse' },
    { symbol: '020009', name: '元大S&P500 ETF (020009)', type: 'etf', twseCode: '020009', exchange: 'tse' },
    { symbol: '00896', name: '中信綠色關鍵金屬 ETF (00896)', type: 'etf', twseCode: '00896', exchange: 'tse' },
    // Blue-chip stocks
    { symbol: '2330', name: '台積電半導體', type: 'stock', twseCode: '2330', exchange: 'tse' },
    { symbol: '2317', name: '鴻海精密工業 (鴻海)', type: 'stock', twseCode: '2317', exchange: 'tse' },
    { symbol: '2454', name: '聯發科技', type: 'stock', twseCode: '2454', exchange: 'tse' },
    { symbol: '2412', name: '中華電信', type: 'stock', twseCode: '2412', exchange: 'tse' },
    { symbol: '2881', name: '富邦金控', type: 'stock', twseCode: '2881', exchange: 'tse' },
    { symbol: '2882', name: '國泰金控', type: 'stock', twseCode: '2882', exchange: 'tse' },
    { symbol: '2884', name: '玉山金控', type: 'stock', twseCode: '2884', exchange: 'tse' },
    { symbol: '2886', name: '兆豐金控', type: 'stock', twseCode: '2886', exchange: 'tse' },
    { symbol: '2891', name: '中信金控', type: 'stock', twseCode: '2891', exchange: 'tse' },
    { symbol: '2303', name: '聯電', type: 'stock', twseCode: '2303', exchange: 'tse' },
    { symbol: '2308', name: '台達電', type: 'stock', twseCode: '2308', exchange: 'tse' },
    { symbol: '3008', name: '大立光', type: 'stock', twseCode: '3008', exchange: 'tse' },
    { symbol: '2379', name: '瑞昱', type: 'stock', twseCode: '2379', exchange: 'tse' },
    { symbol: '2002', name: '中鋼', type: 'stock', twseCode: '2002', exchange: 'tse' },
    { symbol: '1301', name: '台塑', type: 'stock', twseCode: '1301', exchange: 'tse' },
    { symbol: '2609', name: '陽明海運', type: 'stock', twseCode: '2609', exchange: 'tse' },
    { symbol: '2615', name: '萬海航運', type: 'stock', twseCode: '2615', exchange: 'tse' },
    { symbol: '4904', name: '遠傳電信', type: 'stock', twseCode: '4904', exchange: 'tse' },
    { symbol: '2395', name: '研華科技', type: 'stock', twseCode: '2395', exchange: 'tse' },
];

// ─────────────────────────────────────────────
// GLOBAL STATE
// ─────────────────────────────────────────────
let rawData = [];
let chartInstance = null;
let isAutoWeight = true;

let selectedAssets = [];  // Will be set to frugal preset on init

// ─────────────────────────────────────────────
// PORTFOLIO PRESETS
// ─────────────────────────────────────────────
// Helper: find asset in builtin or popular catalog
function findPresetAsset(symbol) {
    const builtin = BUILTIN_ASSETS.find(a => a.symbol === symbol);
    if (builtin) return { ...builtin };
    const cat = POPULAR_CATALOG.find(a => a.symbol === symbol);
    if (cat) return {
        symbol: cat.symbol,
        name: cat.name,
        type: cat.type,
        priceField: null,
        contractMultiplier: cat.contractMultiplier !== undefined ? cat.contractMultiplier : 1,
        marginRate: cat.marginRate !== undefined ? cat.marginRate : (cat.type === 'futures' ? 0.115 : 0),
        betaField_taiex: null,
        betaField_tsmc: null,
        source: 'twse',
        twseCode: cat.twseCode,
        exchange: cat.exchange,
    };
    return null;
}

const PORTFOLIO_PRESETS = {
    frugal: {
        label: '小資組合',
        symbols: ['0050F', 'QFF', '00981A'],
        contracts: 1,
    },
    stable: {
        label: '資金效率',
        symbols: ['MTX'],
        weights: { 'MTX': 100 },
        contracts: 2,
        strikeRule: 'AUTO_OTM',
        hedgeMode: 'b5',
        rollDefenseMode: 'smart_both',
    },
};

// Custom slot state (3 slots), loaded from localStorage
let customSlots = [null, null, null];
const CUSTOM_SLOTS_KEY = 'covercall_custom_portfolios';

function loadCustomSlots() {
    try {
        const raw = localStorage.getItem(CUSTOM_SLOTS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length === 3) {
                customSlots = parsed;
            }
        }
    } catch (e) { console.warn('Failed to load custom slots:', e); }
}

function saveCustomSlots() {
    try {
        localStorage.setItem(CUSTOM_SLOTS_KEY, JSON.stringify(customSlots));
    } catch (e) { console.warn('Failed to save custom slots:', e); }
}

/**
 * Serialize current selectedAssets AND all strategy settings into a slot.
 */
function serializeCurrentPortfolio() {
    const assets = selectedAssets.map(a => ({
        symbol: a.symbol,
        name: a.name,
        type: a.type,
        source: a.source || 'builtin',
        priceField: a.priceField || null,
        contractMultiplier: a.contractMultiplier,
        marginRate: a.marginRate,
        betaField_taiex: a.betaField_taiex || null,
        betaField_tsmc: a.betaField_tsmc || null,
        twseCode: a.twseCode || null,
        exchange: a.exchange || null,
        weight: a.weight,
    }));

    // Capture all strategy form settings
    const strategy = {
        optionType: optionTypeSelect.value,
        optionCycle: optionCycleSelect.value,
        strikeRule: strikeRuleSelect.value,
        customOtmValue: customOtmValueInput.value,
        optionContracts: optionContractsInput.value,
        hedgeMode: hedgeModeSelect ? hedgeModeSelect.value : 'b5',
        rollDefenseMode: rollDefenseModeSelect ? rollDefenseModeSelect.value : 'smart_both',
        portfolioMode: portfolioModeSelect.value,
        capitalMode: capitalModeSelect.value,
        capital: capitalInput.value,
        targetMarginRatio: targetMarginRatioInput.value,
        isAutoWeight: isAutoWeight,
    };

    return { assets, strategy };
}

/**
 * Apply a serialized portfolio (assets + strategy settings) from a slot.
 */
function applySerializedPortfolio(saved) {
    // Support old format (plain array) for backward compat
    const assets = Array.isArray(saved) ? saved : saved.assets;
    const strategy = Array.isArray(saved) ? null : saved.strategy;

    selectedAssets = assets.map(a => {
        const builtin = BUILTIN_ASSETS.find(b => b.symbol === a.symbol);
        if (builtin) return { ...builtin, weight: a.weight };
        return { ...a };
    });

    // Restore strategy settings if present
    if (strategy) {
        if (strategy.optionType != null) optionTypeSelect.value = strategy.optionType;
        if (strategy.optionCycle != null) optionCycleSelect.value = strategy.optionCycle;
        if (strategy.strikeRule != null) {
            const validStrike = ['AUTO_OTM', 'OTM_5'].includes(strategy.strikeRule) ? strategy.strikeRule : 'AUTO_OTM';
            strikeRuleSelect.value = validStrike;
        }
        if (strategy.customOtmValue != null) customOtmValueInput.value = strategy.customOtmValue;
        if (strategy.optionContracts != null) optionContractsInput.value = strategy.optionContracts;
        if (strategy.hedgeMode != null && hedgeModeSelect) {
            hedgeModeSelect.value = strategy.hedgeMode === 'none' ? 'none' : 'b5';
        }
        if (strategy.rollDefenseMode != null && rollDefenseModeSelect) {
            rollDefenseModeSelect.value = strategy.rollDefenseMode === 'roll_up' ? 'roll_up' : 'smart_both';
        }
        if (strategy.portfolioMode != null) portfolioModeSelect.value = strategy.portfolioMode;
        if (strategy.capitalMode != null) capitalModeSelect.value = strategy.capitalMode;
        if (strategy.capital != null) capitalInput.value = strategy.capital;
        if (strategy.targetMarginRatio != null) {
            const savedRatio = parseFloat(strategy.targetMarginRatio) || 200;
            targetMarginRatioInput.value = savedRatio < 180 ? 200 : savedRatio;
        }
        if (strategy.isAutoWeight != null) {
            isAutoWeight = strategy.isAutoWeight;
            if (chkAutoWeight) chkAutoWeight.checked = isAutoWeight;
        }
        // Sync UI state from restored values
        const isAutoSolve = capitalModeSelect.value === 'auto-solve';
        capitalInput.disabled = isAutoSolve;
        targetRatioRow.classList.toggle('hidden', !isAutoSolve);
        customOtmRow.classList.toggle('hidden', strikeRuleSelect.value !== 'CUSTOM_OTM');
        autoWeightsContainer.classList.toggle('hidden', portfolioModeSelect.value !== 'delta-neutral');
    }

    if (isAutoWeight) autoDistributeWeights();
    renderAssetCards();
    updateWeightTotalBar();
    updateAutoWeightsList();
    updateRecommendation();
    runBacktest();

    // Fetch TWSE history for any TWSE assets
    for (const asset of selectedAssets) {
        if (asset.source === 'twse' && asset.priceHistory === undefined) {
            fetchTWSEHistory(asset);
        }
    }
}

// Track which preset is active ('frugal' | 'stable' | 'custom' | null)
let activePreset = 'stable';

function setActivePreset(preset) {
    activePreset = preset;
    ['frugal', 'stable'].forEach(id => {
        const btn = document.getElementById(`preset-btn-${id}`);
        if (btn) btn.classList.toggle('active', id === preset);
    });
}

function applyPreset(preset) {
    const def = PORTFOLIO_PRESETS[preset];
    if (!def) return;
    const assets = def.symbols.map(sym => findPresetAsset(sym)).filter(Boolean);
    if (def.weights) {
        isAutoWeight = false;
        if (chkAutoWeight) chkAutoWeight.checked = false;
        selectedAssets = assets.map(a => ({ ...a, weight: def.weights[a.symbol] ?? 0 }));
    } else {
        isAutoWeight = true;
        if (chkAutoWeight) chkAutoWeight.checked = true;
        selectedAssets = assets.map(a => ({ ...a, weight: 0 }));
        autoDistributeWeights();
    }
    if (def.contracts && optionContractsInput) optionContractsInput.value = String(def.contracts);
    if (def.strikeRule && strikeRuleSelect) {
        strikeRuleSelect.value = def.strikeRule;
        if (customOtmRow) customOtmRow.classList.toggle('hidden', def.strikeRule !== 'CUSTOM_OTM');
    }
    if (def.hedgeMode && hedgeModeSelect) hedgeModeSelect.value = def.hedgeMode;
    if (def.rollDefenseMode && rollDefenseModeSelect) rollDefenseModeSelect.value = def.rollDefenseMode;

    setActivePreset(preset);
    renderAssetCards();
    updateWeightTotalBar();
    updateAutoWeightsList();
    updateRecommendation();
    runBacktest();
    // Fetch TWSE history for any TWSE-sourced assets in the preset
    for (const asset of selectedAssets) {
        if (asset.source === 'twse' && asset.priceHistory === undefined) {
            fetchTWSEHistory(asset);
        }
    }
}

function saveToCustomSlot(slotIndex) {
    if (selectedAssets.length === 0) return;
    const data = serializeCurrentPortfolio();
    const assetLabel = data.assets.map(a => a.symbol).join(' · ');
    const strategyLabel = buildStrategyLabel(data.strategy);
    customSlots[slotIndex] = {
        label: assetLabel,
        strategyLabel,
        data,                     // full serialized object {assets, strategy}
    };
    saveCustomSlots();
    renderCustomSlots();
    showFetchStatus(`✅ 已儲存至自選組合 ${slotIndex + 1}（含策略設定）`, 'success');
    setTimeout(() => hideFetchStatus(), 2500);
}

/** Build a short human-readable strategy summary for display */
function buildStrategyLabel(s) {
    if (!s) return '';
    const typeMap = { taiex: '台指', tsmc: '台積電' };
    const cycleMap = { weekly: '周選', monthly: '月選' };
    const strikeMap = {
        ATM: 'ATM', OTM_2: 'OTM2%', OTM_5: 'OTM5%', OTM_10: 'OTM10%',
        CUSTOM_OTM: `OTM${s.customOtmValue}%`,
        DELTA_3: 'Δ0.30', DELTA_2: 'Δ0.20', DELTA_1: 'Δ0.10',
    };
    const modeMap = { 'delta-neutral': 'Auto Δ', manual: '手動' };
    const hedgeMap = { 'none': '不避險', 'b5': '🛡️B5', 'b5_chip': '👑B5雙鎖', 'b3': '🛡️B3', 'a1': '🛡️A1' };
    return [
        typeMap[s.optionType] || s.optionType,
        cycleMap[s.optionCycle] || s.optionCycle,
        strikeMap[s.strikeRule] || s.strikeRule,
        `${s.optionContracts}口`,
        hedgeMap[s.hedgeMode] || '🛡️B5',
        modeMap[s.portfolioMode] || s.portfolioMode,
    ].join(' · ');
}

function loadFromCustomSlot(slotIndex) {
    const slot = customSlots[slotIndex];
    if (!slot) return;
    // Support both old format (slot.assets plain array) and new format (slot.data)
    const payload = slot.data || slot.assets;
    applySerializedPortfolio(payload);
    setActivePreset(null);
    renderCustomSlots();
}

function clearCustomSlot(slotIndex) {
    customSlots[slotIndex] = null;
    saveCustomSlots();
    renderCustomSlots();
}

function renderCustomSlots() {
    const container = document.getElementById('custom-slots-row');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const slot = customSlots[i];
        const card = document.createElement('div');
        card.className = 'custom-slot-card' + (slot ? ' has-data' : ' empty');
        if (slot) {
            const stratLine = slot.strategyLabel
                ? `<div class="custom-slot-strategy" title="${slot.strategyLabel}">${slot.strategyLabel}</div>`
                : '';
            card.innerHTML = `
                <div class="custom-slot-num">自選 ${i + 1}</div>
                <div class="custom-slot-label" title="${slot.label}">${slot.label}</div>
                ${stratLine}
                <div class="custom-slot-actions">
                    <button type="button" class="slot-btn slot-btn--load" onclick="loadFromCustomSlot(${i})" title="載入此組合（含策略設定）">▶ 載入</button>
                    <button type="button" class="slot-btn slot-btn--save" onclick="saveToCustomSlot(${i})" title="覆蓋儲存目前組合">💾</button>
                    <button type="button" class="slot-btn slot-btn--clear" onclick="clearCustomSlot(${i})" title="清除此組合">✕</button>
                </div>
            `;
        } else {
            card.innerHTML = `
                <div class="custom-slot-num">自選 ${i + 1}</div>
                <div class="custom-slot-empty-hint">空白</div>
                <div class="custom-slot-actions">
                    <button type="button" class="slot-btn slot-btn--save" onclick="saveToCustomSlot(${i})" title="儲存目前組合到此槽（含策略設定）">💾 儲存</button>
                </div>
            `;
        }
        container.appendChild(card);
    }
}


const twsePriceCache = {};
let searchDebounceTimer = null;

// ─────────────────────────────────────────────
// DOM ELEMENTS
// ─────────────────────────────────────────────
const startSelect = document.getElementById('start-date');
const endSelect = document.getElementById('end-date');
const capitalModeSelect = document.getElementById('capital-mode');
const capitalInput = document.getElementById('input-capital');
const portfolioModeSelect = document.getElementById('portfolio-mode');
const optionTypeSelect = document.getElementById('option-type');
const optionCycleSelect = document.getElementById('option-cycle');
const strikeRuleSelect = document.getElementById('strike-rule');
const optionContractsInput = document.getElementById('option-contracts');
const hedgeModeSelect = document.getElementById('hedge-mode');
const rollDefenseModeSelect = document.getElementById('roll-defense-mode');
const customOtmRow = document.getElementById('custom-otm-row');
const customOtmValueInput = document.getElementById('custom-otm-value');
const targetRatioRow = document.getElementById('target-ratio-row');
const targetMarginRatioInput = document.getElementById('target-margin-ratio');
const autoWeightsContainer = document.getElementById('auto-weights-container');
const autoWeightsList = document.getElementById('auto-weights-list');
const btnRun = document.getElementById('btn-run');
const dataStatusBadge = document.getElementById('data-status-badge');

const assetSearchInput = document.getElementById('asset-search-input');
const assetSearchDropdown = document.getElementById('asset-search-dropdown');
const assetCardsContainer = document.getElementById('asset-cards-container');
const weightTotalVal = document.getElementById('weight-total-val');
const weightTotalFill = document.getElementById('weight-total-fill');
const dataFetchStatus = document.getElementById('data-fetch-status');
const chkAutoWeight = document.getElementById('chk-auto-weight');

const adviceStrike = document.getElementById('advice-strike');
const advicePremium = document.getElementById('advice-premium');
const adviceHedgeStatus = document.getElementById('advice-hedge-status');
const adviceAssetsTbody = document.getElementById('advice-assets-tbody');
const adviceMarginRatio = document.getElementById('advice-margin-ratio');
const latestTaiexSpan = document.getElementById('latest-taiex');
const latestTsmcSpan = document.getElementById('latest-tsmc');
const instTableRowsSelect = document.getElementById('inst-table-rows');
const instTableTbody = document.getElementById('inst-table-tbody');
const kpiForeignBpAmt = document.getElementById('kpi-foreign-bp-amt');
const kpiForeignSp = document.getElementById('kpi-foreign-sp');
const kpiForeignSpBpDiff = document.getElementById('kpi-foreign-sp-bp-diff');
const kpiForeignBcAmt = document.getElementById('kpi-foreign-bc-amt');
const btnRefreshData = document.getElementById('btn-refresh-data');
const btnTableRefresh = document.getElementById('btn-table-refresh');
const refreshIcon = document.getElementById('refresh-icon');

// ─────────────────────────────────────────────
// INITIALIZE
// ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log("Loading database...");
        rawData = await fetchLatestDataJsonBest();
        window.rawData = rawData;
        window.__LAST_DATA_JSON_AT__ = Date.now();
        console.log(`Database loaded successfully. Records: ${rawData.length}`);
        // 自動檢查 FinMind 是否有比靜態 data.json 更新的當日籌碼與行情
        try {
            await syncLiveFinMindData();
        } catch (liveErr) {
            console.warn("Live FinMind auto-sync skipped:", liveErr);
        }
        // 立即同步盤中即時報價 (加權指數、台指期日/夜盤、台積電、0050、00981A)
        try {
            await syncRealtimeIntradayQuotes();
        } catch (rtErr) {
            console.warn("Realtime intraday quote sync skipped:", rtErr);
        }
        const initLatest = rawData[rawData.length - 1];
        updateLiveStatusBadge(initLatest);
        populateDropdowns();
        setupEventListeners();
        startIntradayAutoPolling();
        startDailyDataAutoFreshness();
        if (chkAutoWeight) chkAutoWeight.checked = isAutoWeight;

        // Load custom slots from localStorage
        loadCustomSlots();
        renderCustomSlots();

        // Apply default stable preset (資金效率)
        applyPreset('stable');

        // Render Institutional Options Table & KPIs
        renderInstitutionalOptionsTable();
        if (typeof window.scanAllStrategyLights === 'function') {
            window.scanAllStrategyLights(false);
        }
    } catch (error) {
        console.error("Initialization error:", error);
        dataStatusBadge.innerHTML = '<span class="dot red"></span> 數據載入失敗';
        alert("載入歷史數據時發生錯誤，請確保已執行 generate_data.py！");
    }
});


function populateDropdowns() {
    startSelect.innerHTML = '';
    endSelect.innerHTML = '';
    let defaultStartIndex = 0;
    for (let i = 0; i < rawData.length; i++) {
        if (rawData[i].etf_991 !== null) { defaultStartIndex = i; break; }
    }
    rawData.forEach((record, index) => {
        const optionStart = document.createElement('option');
        optionStart.value = index;
        optionStart.textContent = record.date;
        if (index === defaultStartIndex) optionStart.selected = true;
        startSelect.appendChild(optionStart);

        const optionEnd = document.createElement('option');
        optionEnd.value = index;
        optionEnd.textContent = record.date;
        if (index === rawData.length - 1) optionEnd.selected = true;
        endSelect.appendChild(optionEnd);
    });
}

function autoDistributeWeights() {
    if (!selectedAssets.length) return;
    const len = selectedAssets.length;
    if (len === 1) {
        selectedAssets[0].weight = 100;
        return;
    }
    const futuresIdx = [];
    const spotIdx = [];
    selectedAssets.forEach((a, idx) => {
        if (a.type === 'futures') futuresIdx.push(idx);
        else spotIdx.push(idx);
    });

    // 智慧期現貨配比：若同時包含「期貨」與「現股/ETF」，自動將高現金消耗的現股控制在 20%~25%，
    // 讓 75%~80% 曝險由高資金效率的期貨承擔，將現金留在期貨專戶保護維持率
    if (futuresIdx.length > 0 && spotIdx.length > 0) {
        if (len === 2) {
            selectedAssets[futuresIdx[0]].weight = 75;
            selectedAssets[spotIdx[0]].weight = 25;
        } else if (len === 3) {
            if (futuresIdx.length === 2 && spotIdx.length === 1) {
                selectedAssets[futuresIdx[0]].weight = 40;
                selectedAssets[futuresIdx[1]].weight = 40;
                selectedAssets[spotIdx[0]].weight = 20;
            } else {
                selectedAssets[futuresIdx[0]].weight = 60;
                selectedAssets[spotIdx[0]].weight = 20;
                selectedAssets[spotIdx[1]].weight = 20;
            }
        }
        return;
    }

    // 純現股或純期貨組合：等權重分配
    if (len === 2) {
        selectedAssets[0].weight = 50;
        selectedAssets[1].weight = 50;
    } else if (len === 3) {
        selectedAssets[0].weight = 33;
        selectedAssets[1].weight = 33;
        selectedAssets[2].weight = 34;
    }
}

function setupEventListeners() {
    capitalModeSelect.addEventListener('change', () => {
        if (capitalModeSelect.value === 'auto-solve') {
            capitalInput.disabled = true;
            targetRatioRow.classList.remove('hidden');
        } else {
            capitalInput.disabled = false;
            targetRatioRow.classList.add('hidden');
        }
        updateRecommendation();
        runBacktest();
    });

    targetMarginRatioInput.addEventListener('input', () => updateRecommendation());
    targetMarginRatioInput.addEventListener('change', () => runBacktest());

    startSelect.addEventListener('change', () => {
        if (parseInt(startSelect.value) >= parseInt(endSelect.value))
            endSelect.value = Math.min(parseInt(startSelect.value) + 1, rawData.length - 1);
        updateRecommendation(); runBacktest();
    });
    endSelect.addEventListener('change', () => {
        if (parseInt(endSelect.value) <= parseInt(startSelect.value))
            startSelect.value = Math.max(parseInt(endSelect.value) - 1, 0);
        updateRecommendation(); runBacktest();
    });

    portfolioModeSelect.addEventListener('change', () => {
        const isAuto = portfolioModeSelect.value === 'delta-neutral';
        if (isAuto) autoWeightsContainer.classList.remove('hidden');
        else autoWeightsContainer.classList.add('hidden');
        updateAutoWeightsList();
        updateRecommendation(); runBacktest();
    });

    const clearActualInputs = () => {
        const elI = document.getElementById('actual-index-input');
        const elF = document.getElementById('actual-futures-input');
        const elB = document.getElementById('otm-bench-select');
        const elS = document.getElementById('actual-strike-input');
        const elP = document.getElementById('actual-premium-input');
        if (elI) elI.value = '';
        if (elF) elF.value = '';
        if (elB) elB.value = 'auto';
        if (elS) elS.value = '';
        if (elP) elP.value = '';
    };

    optionTypeSelect.addEventListener('change', () => { clearActualInputs(); updateRecommendation(); runBacktest(); });
    optionCycleSelect.addEventListener('change', () => { clearActualInputs(); updateRecommendation(); runBacktest(); });

    strikeRuleSelect.addEventListener('change', () => {
        if (strikeRuleSelect.value === 'CUSTOM_OTM') customOtmRow.classList.remove('hidden');
        else customOtmRow.classList.add('hidden');
        clearActualInputs();
        updateRecommendation(); runBacktest();
    });

    customOtmValueInput.addEventListener('input', () => { clearActualInputs(); updateRecommendation(); });
    customOtmValueInput.addEventListener('change', () => runBacktest());

    const actualIndexEl = document.getElementById('actual-index-input');
    const actualFutEl = document.getElementById('actual-futures-input');
    const otmBenchEl = document.getElementById('otm-bench-select');
    const actualStrikeEl = document.getElementById('actual-strike-input');
    const actualPremEl = document.getElementById('actual-premium-input');
    const btnResetActual = document.getElementById('btn-reset-actual');
    if (actualIndexEl) {
        actualIndexEl.addEventListener('input', () => {
            if (actualStrikeEl) actualStrikeEl.value = '';
            if (otmBenchEl && actualIndexEl.value.trim() !== '') otmBenchEl.value = 'spot';
            updateRecommendation();
        });
    }
    if (actualFutEl) {
        actualFutEl.addEventListener('input', () => {
            if (actualStrikeEl) actualStrikeEl.value = '';
            if (otmBenchEl && actualFutEl.value.trim() !== '') otmBenchEl.value = 'futures_day';
            updateRecommendation();
        });
    }
    if (otmBenchEl) {
        otmBenchEl.addEventListener('change', () => {
            if (actualStrikeEl) actualStrikeEl.value = '';
            updateRecommendation();
        });
    }
    if (actualStrikeEl) actualStrikeEl.addEventListener('input', () => updateRecommendation());
    if (actualPremEl) actualPremEl.addEventListener('input', () => updateRecommendation());
    if (btnResetActual) {
        btnResetActual.addEventListener('click', () => {
            clearActualInputs();
            updateRecommendation();
        });
    }
    if (hedgeModeSelect) {
        hedgeModeSelect.addEventListener('change', () => { updateRecommendation(); runBacktest(); });
    }
    if (rollDefenseModeSelect) {
        rollDefenseModeSelect.addEventListener('change', () => { updateRecommendation(); runBacktest(); });
    }
    optionContractsInput.addEventListener('input', () => updateRecommendation());
    optionContractsInput.addEventListener('change', () => runBacktest());
    btnRun.addEventListener('click', () => runBacktest());
    if (instTableRowsSelect) {
        instTableRowsSelect.addEventListener('change', () => renderInstitutionalOptionsTable());
    }
    if (btnRefreshData) {
        btnRefreshData.addEventListener('click', handleRefreshData);
    }
    if (btnTableRefresh) {
        btnTableRefresh.addEventListener('click', handleRefreshData);
    }

    assetSearchInput.addEventListener('input', () => {
        clearTimeout(searchDebounceTimer);
        const q = assetSearchInput.value.trim();
        if (q.length < 1) { hideDropdown(); return; }
        searchDebounceTimer = setTimeout(() => handleAssetSearch(q), 250);
    });
    assetSearchInput.addEventListener('focus', () => {
        const q = assetSearchInput.value.trim();
        if (q.length >= 1) handleAssetSearch(q);
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#asset-search-section')) hideDropdown();
    });

    if (chkAutoWeight) {
        chkAutoWeight.addEventListener('change', () => {
            isAutoWeight = chkAutoWeight.checked;
            if (isAutoWeight) {
                autoDistributeWeights();
            }
            renderAssetCards();
            updateWeightTotalBar();
            updateRecommendation();
            runBacktest();
        });
    }
}

// ─────────────────────────────────────────────
// ASSET SEARCH
// ─────────────────────────────────────────────
async function handleAssetSearch(query) {
    showDropdownLoading();
    const q = query.trim().toLowerCase();

    const alreadySelected = new Set(selectedAssets.map(a => a.symbol));
    if (alreadySelected.has('TSMC')) alreadySelected.add('2330');
    if (alreadySelected.has('2330')) alreadySelected.add('TSMC');
    const builtinSymbols = new Set(BUILTIN_ASSETS.map(a => a.symbol));
    const addedSymbols = new Set();
    const items = [];

    // 1. Builtin matches (instant)
    for (const asset of BUILTIN_ASSETS) {
        if (alreadySelected.has(asset.symbol) || addedSymbols.has(asset.symbol)) continue;
        if (asset.symbol.toLowerCase().includes(q) || asset.name.toLowerCase().includes(q)) {
            items.push({ ...asset });
        }
    }

    // 2. Popular catalog matches
    for (const cat of POPULAR_CATALOG) {
        if (alreadySelected.has(cat.symbol) || builtinSymbols.has(cat.symbol) || addedSymbols.has(cat.symbol)) continue;
        if (cat.symbol.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q)) {
            items.push({
                symbol: cat.symbol,
                name: cat.name,
                type: cat.type,
                priceField: null,
                contractMultiplier: cat.contractMultiplier !== undefined ? cat.contractMultiplier : 1,
                marginRate: cat.marginRate !== undefined ? cat.marginRate : (cat.type === 'futures' ? 0.115 : 0),
                source: 'twse',
                twseCode: cat.twseCode,
                exchange: cat.exchange,
            });
            addedSymbols.add(cat.symbol);
        }
    }

    // 3. TWSE API — always try if query looks like a stock code
    const looksLikeCode = /^[0-9]{2,8}[A-Za-z]?$/.test(query.trim());
    if (looksLikeCode) {
        try {
            const twseResults = await searchTWSE(query.trim());
            for (const r of twseResults) {
                if (!alreadySelected.has(r.symbol) && !addedSymbols.has(r.symbol)) {
                    items.push(r);
                    addedSymbols.add(r.symbol);
                }
            }
        } catch (e) { console.warn('TWSE search failed:', e); }
    }

    renderDropdown(items, query);
}


async function searchTWSE(query) {
    const results = [];
    const codeQuery = query.replace(/\s/g, '');
    if (codeQuery.length < 2 || codeQuery.length > 8) return results;
    for (const exchange of ['tse', 'otc']) {
        try {
            const url = `https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${exchange}_${codeQuery}.tw&json=1&delay=0`;
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
            const resp = await fetch(proxyUrl, { signal: AbortSignal.timeout(5000) });
            const data = await resp.json();
            const parsed = JSON.parse(data.contents);
            if (parsed && parsed.msgArray) {
                for (const item of parsed.msgArray) {
                    if (!item.n || !item.c) continue;
                    if (results.some(r => r.symbol === item.c)) continue;
                    const isEtf = /^\d{5,6}[A-Z]?$/.test(item.c);
                    results.push({
                        symbol: item.c, name: item.n,
                        type: isEtf ? 'etf' : 'stock',
                        priceField: null, contractMultiplier: 1, marginRate: 0,
                        source: 'twse', twseCode: item.c, exchange,
                    });
                }
            }
        } catch (e) { /* ignore */ }
    }
    return results;
}

// ─────────────────────────────────────────────
// DROPDOWN RENDER
// ─────────────────────────────────────────────
function showDropdownLoading() {
    assetSearchDropdown.classList.remove('hidden');
    assetSearchDropdown.innerHTML = `<div class="asset-dropdown-loading"><span class="spin">⏳</span> 搜尋中...</div>`;
}
function hideDropdown() {
    assetSearchDropdown.classList.add('hidden');
    assetSearchDropdown.innerHTML = '';
}
function renderDropdown(items, query = '') {
    const looksLikeCode = /^[0-9]{2,8}[A-Za-z]?$/.test(query.trim());
    if (items.length === 0) {
        const hint = looksLikeCode
            ? `找不到股票代碼 <strong>${query}</strong>，請確認是否為 TWSE/OTC 上市股票，或網路暫時不穩定。`
            : `找不到 <strong>${query}</strong>。搜尋目錄外的股票請直接輸入股票代碼（如 <strong>2912</strong>、3045、1216）`;
        assetSearchDropdown.innerHTML = `<div class="asset-dropdown-empty">${hint}</div>`;
        assetSearchDropdown.classList.remove('hidden');
        return;
    }
    assetSearchDropdown.classList.remove('hidden');
    assetSearchDropdown.innerHTML = items.slice(0, 12).map(item => {
        const bc = item.type === 'futures' ? 'futures' : item.type === 'etf' ? 'etf' : 'stock';
        const bl = item.type === 'futures' ? '期貨' : item.type === 'etf' ? 'ETF' : '股票';
        return `<div class="asset-dropdown-item" data-symbol="${item.symbol}" data-source="${item.source}">
            <span class="asset-dropdown-symbol">${item.symbol}</span>
            <span class="asset-dropdown-name">${item.name}</span>
            <span class="asset-badge ${bc}">${bl}</span>
        </div>`;
    }).join('');

    assetSearchDropdown.querySelectorAll('.asset-dropdown-item').forEach(el => {
        el.addEventListener('click', () => {
            const sym = el.dataset.symbol;
            const src = el.dataset.source;
            let assetDef;
            if (src === 'builtin') {
                assetDef = BUILTIN_ASSETS.find(a => a.symbol === sym);
            } else {
                const cat = POPULAR_CATALOG.find(c => c.symbol === sym);
                const nameEl = el.querySelector('.asset-dropdown-name');
                const badgeEl = el.querySelector('.asset-badge');
                const typeMap = { 'ETF': 'etf', '股票': 'stock', '期貨': 'futures' };
                const type = typeMap[badgeEl ? badgeEl.textContent.trim() : '股票'] || 'stock';
                assetDef = {
                    symbol: sym, name: nameEl ? nameEl.textContent : sym,
                    type, priceField: null,
                    contractMultiplier: cat && cat.contractMultiplier !== undefined ? cat.contractMultiplier : 1,
                    marginRate: cat && cat.marginRate !== undefined ? cat.marginRate : (type === 'futures' ? 0.115 : 0),
                    source: 'twse',
                    twseCode: cat ? cat.twseCode : sym,
                    exchange: cat ? cat.exchange : 'tse',
                };
            }
            if (assetDef) addAsset(assetDef);
            hideDropdown();
            assetSearchInput.value = '';
        });
    });
}



// ─────────────────────────────────────────────
// ADD / REMOVE ASSET
// ─────────────────────────────────────────────
async function addAsset(assetDef) {
    if (selectedAssets.length >= 3) {
        showFetchStatus('⚠️ 最多只能選 3 個標的', 'warning'); return;
    }
    const alreadySelected = new Set(selectedAssets.map(a => a.symbol));
    if (alreadySelected.has('TSMC')) alreadySelected.add('2330');
    if (alreadySelected.has('2330')) alreadySelected.add('TSMC');
    if (alreadySelected.has(assetDef.symbol)) {
        showFetchStatus('ℹ️ 此標的已在組合中', 'info'); return;
    }

    // Clear preset highlight when user customizes manually
    setActivePreset(null);

    const newAsset = { ...assetDef, weight: 0 };
    selectedAssets.push(newAsset);

    if (isAutoWeight) {
        autoDistributeWeights();
    } else {
        const totalUsed = selectedAssets.reduce((s, a) => s + a.weight, 0);
        const remaining = Math.max(0, 100 - totalUsed);
        newAsset.weight = remaining > 0 ? Math.min(remaining, 40) : 20;
    }

    if (assetDef.source === 'twse') {
        renderAssetCards();
        updateWeightTotalBar();
        await fetchTWSEHistory(newAsset);
    } else {
        renderAssetCards();
        updateWeightTotalBar();
        updateAutoWeightsList();
        updateRecommendation();
        runBacktest();
    }
}

function removeAsset(index) {
    // Clear preset highlight when user customizes manually
    setActivePreset(null);
    selectedAssets.splice(index, 1);
    if (isAutoWeight) {
        autoDistributeWeights();
    }
    renderAssetCards();
    updateWeightTotalBar();
    updateAutoWeightsList();
    updateRecommendation();
    runBacktest();
}

// ─────────────────────────────────────────────
// FETCH TWSE HISTORICAL DATA
// ─────────────────────────────────────────────
async function fetchTWSEHistory(asset) {
    if (twsePriceCache[asset.symbol]) {
        asset.priceHistory = twsePriceCache[asset.symbol];
        return;
    }

    showFetchStatus(`<span class="spin">⟳</span> 正在從 TWSE 下載 ${asset.symbol} 歷史數據...`);

    const startIdx = parseInt(startSelect.value) || 0;
    const endIdx = parseInt(endSelect.value) || rawData.length - 1;
    const startDate = new Date(rawData[startIdx].date);
    const endDate = new Date(rawData[endIdx].date);

    const months = new Set();
    const cur = new Date(startDate);
    cur.setDate(1);
    while (cur <= endDate) {
        months.add(`${cur.getFullYear()}${String(cur.getMonth() + 1).padStart(2, '0')}01`);
        cur.setMonth(cur.getMonth() + 1);
    }

    const stockCode = asset.twseCode || asset.symbol;
    const allRecords = [];
    for (const yyyymmdd of [...months].sort()) {
        try {
            const url = `https://www.twse.com.tw/exchangeReport/STOCK_DAY?response=json&date=${yyyymmdd}&stockNo=${stockCode}`;
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
            const resp = await fetch(proxyUrl, { signal: AbortSignal.timeout(8000) });
            const proxyData = await resp.json();
            const parsed = JSON.parse(proxyData.contents);
            if (parsed && parsed.data) {
                for (const row of parsed.data) {
                    const dateStr = twseRowDateToISO(row[0]);
                    const close = parseFloat(row[6].replace(/,/g, ''));
                    if (dateStr && !isNaN(close)) allRecords.push({ date: dateStr, close });
                }
            }
            await sleep(250);
        } catch (e) { console.warn(`TWSE fetch failed for ${yyyymmdd}:`, e); }
    }

    if (allRecords.length > 0) {
        allRecords.sort((a, b) => a.date.localeCompare(b.date));
        twsePriceCache[asset.symbol] = allRecords;
        const found = selectedAssets.find(a => a.symbol === asset.symbol);
        if (found) found.priceHistory = allRecords;
        showFetchStatus(`✅ ${asset.symbol} 歷史數據載入完成 (${allRecords.length} 筆)`, 'success');
        setTimeout(() => hideFetchStatus(), 3000);
    } else {
        twsePriceCache[asset.symbol] = [];
        const found = selectedAssets.find(a => a.symbol === asset.symbol);
        if (found) found.priceHistory = [];
        showFetchStatus(`⚠️ ${asset.symbol} 無法取得歷史數據（將使用最新價格進行靜態分析）`, 'warning');
        setTimeout(() => hideFetchStatus(), 4000);
    }
    renderAssetCards();
    updateRecommendation();
    runBacktest();
}

function twseRowDateToISO(twseDate) {
    const parts = twseDate.split('/');
    if (parts.length !== 3) return null;
    return `${parseInt(parts[0]) + 1911}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
}

function getPriceFromHistory(priceHistory, dateStr) {
    if (!priceHistory || priceHistory.length === 0) return null;
    let lo = 0, hi = priceHistory.length - 1, result = null;
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (priceHistory[mid].date <= dateStr) { result = priceHistory[mid].close; lo = mid + 1; }
        else hi = mid - 1;
    }
    return result;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function showFetchStatus(html, type = 'info') {
    dataFetchStatus.innerHTML = html;
    dataFetchStatus.className = 'data-fetch-status';
    if (type === 'warning') dataFetchStatus.style.borderColor = 'rgba(245,158,11,0.4)';
    else if (type === 'success') dataFetchStatus.style.borderColor = 'rgba(16,185,129,0.4)';
    else dataFetchStatus.style.borderColor = 'rgba(6,182,212,0.25)';
    dataFetchStatus.classList.remove('hidden');
}
function hideFetchStatus() { dataFetchStatus.classList.add('hidden'); }

// ─────────────────────────────────────────────
// RENDER ASSET CARDS
// ─────────────────────────────────────────────
function renderAssetCards() {
    assetCardsContainer.innerHTML = '';
    selectedAssets.forEach((asset, i) => {
        const bc = asset.type === 'futures' ? 'futures' : asset.type === 'etf' ? 'etf' : 'stock';
        const bl = asset.type === 'futures' ? '期貨' : asset.type === 'etf' ? 'ETF' : '股票';

        let dataNote = '';
        if (asset.source === 'twse') {
            if (asset.priceHistory === undefined) {
                dataNote = `<div class="asset-card-margin-note" style="color:var(--warning)">⏳ 歷史數據載入中...</div>`;
            } else if (asset.priceHistory.length > 0) {
                dataNote = `<div class="asset-card-margin-note">📊 TWSE 歷史數據: ${asset.priceHistory.length} 筆</div>`;
            } else {
                dataNote = `<div class="asset-card-margin-note" style="color:var(--text-muted)">⚠️ 載入失敗 (將使用現價回測)</div>`;
            }
        }
        const marginNote = asset.marginRate > 0
            ? `<div class="asset-card-margin-note">💰 期貨保證金: ${(asset.marginRate * 100).toFixed(1)}% | 合約乘數: ×${asset.contractMultiplier}</div>`
            : '';

        let sliderRow = '';
        if (isAutoWeight) {
            sliderRow = `
                <div class="asset-card-slider-row">
                    <span class="asset-card-slider-label">配置權重</span>
                    <span class="asset-card-weight-val" style="margin-left:auto; font-weight:600; color:var(--primary);">${asset.weight}% (自動分配)</span>
                </div>
            `;
        } else {
            sliderRow = `
                <div class="asset-card-slider-row">
                    <span class="asset-card-slider-label">配置權重</span>
                    <input type="range" class="asset-card-slider" id="slider-asset-${i}" min="0" max="100" value="${asset.weight}">
                    <span class="asset-card-weight-val" id="weight-val-asset-${i}">${asset.weight}%</span>
                </div>
            `;
        }

        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `
            <div class="asset-card-header">
                <span class="asset-card-symbol">${asset.symbol}</span>
                <span class="asset-badge ${bc}">${bl}</span>
                <span class="asset-card-name">${asset.name}</span>
                <button class="asset-card-remove" onclick="removeAsset(${i})" title="移除此標的">✕</button>
            </div>
            ${sliderRow}
            ${marginNote}${dataNote}
        `;
        assetCardsContainer.appendChild(card);

        if (!isAutoWeight) {
            const slider = card.querySelector(`#slider-asset-${i}`);
            const valSpan = card.querySelector(`#weight-val-asset-${i}`);
            slider.addEventListener('input', () => {
                selectedAssets[i].weight = parseInt(slider.value);
                valSpan.textContent = `${selectedAssets[i].weight}%`;
                updateWeightTotalBar();
                updateRecommendation();
            });
            slider.addEventListener('change', () => { if (!btnRun.disabled) runBacktest(); });
        }
    });

    if (selectedAssets.length < 3) {
        const hint = document.createElement('div');
        hint.className = 'asset-add-hint';
        hint.innerHTML = `🔍 還可新增 ${3 - selectedAssets.length} 個標的 — 在上方搜尋框輸入代碼或名稱`;
        assetCardsContainer.appendChild(hint);
    } else {
        const hint = document.createElement('div');
        hint.className = 'asset-max-hint';
        hint.textContent = '已達最多 3 個標的上限。移除一個以新增其他組合。';
        assetCardsContainer.appendChild(hint);
    }
    updateAutoWeightsList();
}

function updateWeightTotalBar() {
    const total = selectedAssets.reduce((s, a) => s + a.weight, 0);
    const pct = Math.min(total, 100);
    weightTotalFill.style.width = `${pct}%`;
    if (total === 100) {
        weightTotalVal.textContent = '100%  ✓';
        weightTotalVal.className = 'weight-total-val ok';
        weightTotalFill.style.background = 'var(--success)';
        btnRun.disabled = false;
    } else if (total > 100) {
        weightTotalVal.textContent = `${total}%  ⚠`;
        weightTotalVal.className = 'weight-total-val over';
        weightTotalFill.style.background = 'var(--danger)';
        btnRun.disabled = true;
    } else {
        weightTotalVal.textContent = `${total}%`;
        weightTotalVal.className = 'weight-total-val under';
        weightTotalFill.style.background = 'var(--warning)';
        btnRun.disabled = true;
    }
}

function getTotalWeight() { return selectedAssets.reduce((s, a) => s + a.weight, 0); }

function updateAutoWeightsList() {
    if (!autoWeightsList) return;
    autoWeightsList.innerHTML = selectedAssets.map(a =>
        `<li>${a.symbol} (${a.name})：分配 ${a.weight}% 的 Delta 避險比重</li>`
    ).join('');
}

// ─────────────────────────────────────────────
// HELPER: Get asset price
// ─────────────────────────────────────────────
function getAssetPrice(asset, row) {
    if (asset.source === 'builtin') return row[asset.priceField] || null;
    const historyPrice = getPriceFromHistory(asset.priceHistory, row.date);
    if (historyPrice !== null) return historyPrice;

    // Intelligent fallback for TWSE assets without downloaded history
    if (asset.symbol === '0050' || asset.symbol === '0050F') {
        return row.etf_0050 || (row.taiex / 200.0);
    }
    if (asset.priceField && row[asset.priceField]) {
        return row[asset.priceField];
    }
    // For general stocks/ETFs, fallback to reasonable estimate rather than whole TAIEX index
    if (asset.type === 'stock' || asset.type === 'etf') {
        return row.tsmc ? (row.tsmc / 10.0) : 100.0;
    }
    return row.taiex || null;
}

// ─────────────────────────────────────────────
// ASSET BETA HELPER
// ─────────────────────────────────────────────
/**
 * Returns the effective beta of an asset relative to the option underlying.
 * - Futures always track their underlying exactly → beta = 1.0
 * - TSMC stock vs TSMC options → beta = 1.0
 * - Builtin ETFs: read rolling beta from the row's betas object
 * - TWSE assets without beta data → assume 1.0
 */
function getAssetBeta(asset, row, optionType) {
    if (asset.type === 'futures') return 1.0;

    // TSMC stock is the underlying for tsmc options
    if ((asset.symbol === 'TSMC' || asset.symbol === '2330') && optionType === 'tsmc') return 1.0;

    // Builtin ETFs carry betaField references
    const betaField = optionType === 'taiex' ? asset.betaField_taiex : asset.betaField_tsmc;
    if (betaField && row.betas && row.betas[betaField] !== undefined) {
        return Math.max(0.05, row.betas[betaField]); // floor at 0.05 to avoid division blow-up
    }

    // TWSE-fetched assets or anything without beta data → assume 1
    return 1.0;
}

// ─────────────────────────────────────────────
// ESTIMATE DELTA
// ─────────────────────────────────────────────
function estimateDelta(rule) {
    if (rule === 'CUSTOM_OTM') {
        const customOtmPct = parseFloat(customOtmValueInput.value) || 0;
        return Math.max(0.50 - (customOtmPct * 0.045), 0.01);
    }
    switch (rule) {
        case 'ATM': return 0.50;
        case 'OTM_2': return 0.38;
        case 'OTM_5': return 0.22;
        case 'OTM_10': return 0.08;
        case 'DELTA_3': return 0.30;
        case 'DELTA_2': return 0.20;
        case 'DELTA_1': return 0.10;
        default: return 0.20;
    }
}

// ─────────────────────────────────────────────
// SMART RESIDUAL EXPOSURE SIZING (避免大顆粒期貨如 MTX 造成多單超買)
// ─────────────────────────────────────────────
function computeSmartAssetQuantities(row, optionType, targetExposure, isDeltaNeutral) {
    const entries = selectedAssets.map((asset, idx) => {
        const wFrac = asset.weight / 100.0;
        const price = getAssetPrice(asset, row) || (asset.symbol === '0050' || asset.symbol === '0050F' ? (row.etf_0050 || row.taiex / 200.0) : (asset.priceField === 'tsmc' || asset.symbol === 'TSMC' || asset.symbol === 'QFF' || asset.symbol === 'CDF' ? row.tsmc : (asset.type === 'stock' || asset.type === 'etf' ? 100.0 : row.taiex)));
        const beta = getAssetBeta(asset, row, optionType);
        const unitExp = asset.type === 'futures' ? (price * asset.contractMultiplier) : (price * beta);
        return {
            idx, asset, wFrac, weightPct: asset.weight, price, beta, unitExp,
            value: targetExposure * wFrac,
            qty: 0, rawQty: 0, rawCost: 0, margin: 0, effectiveExposure: 0
        };
    });

    if (!isDeltaNeutral) {
        entries.forEach(entry => {
            if (entry.asset.type === 'futures') {
                const cv = entry.price * entry.asset.contractMultiplier;
                entry.qty = cv > 0 ? Math.max(1, Math.round(entry.value / cv)) : 0;
                entry.effectiveExposure = entry.qty * cv;
                entry.margin = entry.effectiveExposure * entry.asset.marginRate;
            } else {
                entry.rawQty = (entry.price > 0 && entry.beta > 0) ? Math.round(entry.value / (entry.price * entry.beta)) : 0;
                entry.rawCost = Math.round(entry.rawQty * entry.price);
                entry.qty = entry.rawQty;
                entry.effectiveExposure = entry.qty * entry.price * entry.beta;
            }
        });
        return entries;
    }

    // Delta-Neutral 智慧殘餘曝險分配：
    // 先依合約價值由大到小配置期貨 (如 MTX 199萬 > 0050F 93萬 > QFF 21萬)，
    // 扣除大合約實際吃掉的曝險後，將「剩餘缺口曝險」按比例交由小合約期貨(QFF)與現股(00981A)精準填補！
    let remExp = targetExposure;
    let remWeight = 1.0;
    const futuresSorted = entries.filter(e => e.asset.type === 'futures').sort((a, b) => b.unitExp - a.unitExp);
    const spotEntries = entries.filter(e => e.asset.type !== 'futures');

    for (const e of futuresSorted) {
        const desiredExp = remWeight > 0 ? remExp * (e.wFrac / remWeight) : 0;
        const cv = e.price * e.asset.contractMultiplier;
        e.qty = cv > 0 ? Math.max(1, Math.round(desiredExp / cv)) : 0;
        e.effectiveExposure = e.qty * cv;
        e.margin = e.effectiveExposure * e.asset.marginRate;
        remExp = Math.max(0, remExp - e.effectiveExposure);
        remWeight = Math.max(0, remWeight - e.wFrac);
    }

    for (const e of spotEntries) {
        const desiredExp = remWeight > 0 ? remExp * (e.wFrac / remWeight) : 0;
        e.rawQty = (e.price > 0 && e.beta > 0) ? Math.round(desiredExp / (e.price * e.beta)) : 0;
        e.rawCost = Math.round(e.rawQty * e.price);
        e.qty = e.rawQty;
        e.effectiveExposure = e.qty * e.price * e.beta;
        remExp = Math.max(0, remExp - e.effectiveExposure);
        remWeight = Math.max(0, remWeight - e.wFrac);
    }

    return entries;
}

// ─────────────────────────────────────────────
// SOLVE REQUIRED CAPITAL
// ─────────────────────────────────────────────
function getSmartAutoOtmDecision(rowOrIdx, dataArr = rawData) {
    const arr = dataArr || rawData;
    if (!arr || arr.length === 0) return { pct: 5, reasons: [], hv20: 0.20, isRebound: false, hasEvent: false };
    let idx = typeof rowOrIdx === 'number' ? rowOrIdx : arr.findIndex(r => r.date === rowOrIdx.date);
    if (idx < 0) idx = arr.length - 1;
    const row = arr[idx];

    let hv20 = row.taiex_vol || 0.20;
    if (idx >= 20) {
        const rets = [];
        for (let k = idx - 19; k <= idx; k++) {
            if (arr[k - 1] && arr[k - 1].taiex > 0) rets.push(Math.log(arr[k].taiex / arr[k - 1].taiex));
        }
        if (rets.length >= 10) {
            const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
            const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, rets.length - 1);
            hv20 = Math.sqrt(variance) * Math.sqrt(252);
        }
    }

    let isRebound = false;
    if (idx >= 59) {
        let hi60 = 0, lo10 = Infinity;
        for (let k = idx - 59; k <= idx; k++) hi60 = Math.max(hi60, arr[k].taiex);
        for (let k = idx - 9; k <= idx; k++) lo10 = Math.min(lo10, arr[k].taiex);
        if (hi60 > 0 && lo10 < Infinity) {
            isRebound = (lo10 / hi60 - 1 <= -0.08 && row.taiex / lo10 - 1 >= 0.03);
        }
    }

    let hasEvent = false;
    if (idx === arr.length - 1) {
        try {
            const evTxt = localStorage.getItem('cc_events_v1') || '';
            const expiry = row.expiry_date_weekly || getNextWeeklyExpiryDate(row.date);
            hasEvent = evTxt.split('\n').some(line => {
                const m = line.trim().match(/^(\d{4}-\d{2}-\d{2})/);
                return m && m[1] >= row.date && m[1] <= expiry;
            });
        } catch (e) { }
    }

    const reasons = [];
    if (hv20 >= 0.30) reasons.push(`波動率 HV20 達 ${(hv20 * 100).toFixed(1)}% (≥30%)`);
    if (isRebound) reasons.push('跌深反彈週 (防死貓跳急漲)');
    if (hasEvent) reasons.push('本週有重大事件');

    return { pct: reasons.length > 0 ? 7 : 5, reasons, hv20, isRebound, hasEvent };
}

function solveRequiredCapital(row, optionType, optionCycle, strikeRule, portfolioMode) {
    const multiplier = optionType === 'taiex' ? 50 : 2000;
    const S_underlying = optionType === 'taiex' ? row.taiex : row.tsmc;
    const optionContracts = Math.max(1, parseInt(optionContractsInput.value) || 1);
    const targetRatio = parseFloat(targetMarginRatioInput.value) || 200;
    const ratioMultiplier = targetRatio / 100.0;

    let optInfo, delta = 0.20;
    if (strikeRule === 'AUTO_OTM') {
        const smart = getSmartAutoOtmDecision(row);
        optInfo = getCustomOtmOption(row, optionType, optionCycle, smart.pct);
        delta = optInfo.delta;
    } else if (strikeRule === 'CUSTOM_OTM') {
        const customOtmPct = parseFloat(customOtmValueInput.value) || 0;
        optInfo = getCustomOtmOption(row, optionType, optionCycle, customOtmPct);
        delta = optInfo.delta;
    } else {
        optInfo = row.options[optionType][optionCycle][strikeRule];
        delta = estimateDelta(strikeRule);
    }

    const optionMaintMargin = optionContracts * multiplier * (optInfo.premium + S_underlying * 0.115);

    if (portfolioMode === 'delta-neutral') {
        const targetExposure = optionContracts * (1.0 + delta) * multiplier * S_underlying;
        const sized = computeSmartAssetQuantities(row, optionType, targetExposure, true);
        const totalSpotCost = sized.filter(e => e.asset.type !== 'futures').reduce((s, e) => s + e.rawCost, 0);
        const totalFuturesMargin = sized.filter(e => e.asset.type === 'futures').reduce((s, e) => s + e.margin, 0);
        const requiredCashBuffer = ratioMultiplier * (totalFuturesMargin + optionMaintMargin);
        return Math.ceil((totalSpotCost + requiredCashBuffer) / 10000) * 10000;
    } else {
        let spotCostFactor = 0, futuresMarginFactor = 0;
        for (const asset of selectedAssets) {
            const wFrac = asset.weight / 100.0;
            const beta = getAssetBeta(asset, row, optionType);
            if (asset.type === 'futures') futuresMarginFactor += wFrac * asset.marginRate;
            else spotCostFactor += (beta > 0 ? wFrac / beta : wFrac);
        }
        const wCashFrac = Math.max(0.05, 1.0 - spotCostFactor);
        const denom = wCashFrac - ratioMultiplier * futuresMarginFactor;
        const capital = denom > 0.05 ? (ratioMultiplier * optionMaintMargin) / denom : optionContracts * multiplier * S_underlying;
        return Math.ceil(capital / 10000) * 10000;
    }
}

// ─────────────────────────────────────────────
// TAIFEX CONTRACT CODE HELPER (自動計算券商 APP 對應之 11_W1 / 11_W2 / 11月選 / 11_W4 代號)
// ─────────────────────────────────────────────
function getTaifexContractCodeByExpiry(expiryDateStr, optionCycle = 'weekly') {
    if (!expiryDateStr) return { code: '近月', fullLabel: '近月合約', md: '' };
    const parts = expiryDateStr.split('-').map(Number);
    const mo = parts[1];
    const dy = parts[2];
    const md = `${mo}/${String(dy).padStart(2, '0')}`;
    const weekNum = Math.ceil(dy / 7); // 第幾個週三 (1~5)

    if (optionCycle === 'monthly') {
        return {
            code: `${mo}`,
            badgeText: `${mo}月選 (代號 ${mo}｜${md}結算)`,
            shortCode: `${mo} (${mo}月選)`,
            md
        };
    }

    // 台指周選規則：每月第 1、2、4、5 個週三為 W1、W2、W4、W5；
    // 第 3 個週三剛好是「月選擇權結算日」，期交所不另設 W3，券商 APP 直接選「MM (月選)」！
    if (weekNum === 3) {
        return {
            code: `${mo}`,
            badgeText: `${mo} (第3週即${mo}月選，無${mo}_W3｜${md}結算)`,
            shortCode: `${mo} (第3週選${mo}月)`,
            md
        };
    }
    return {
        code: `${mo}_W${weekNum}`,
        badgeText: `${mo}_W${weekNum} (周選｜${md}結算)`,
        shortCode: `${mo}_W${weekNum}`,
        md
    };
}

function getNextPeriodExpiryStr(expiryDateStr) {
    const d = new Date(expiryDateStr);
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
}

// 台灣期交所 (TAIFEX) 臺指選擇權合法最小跳動點位 (Tick Size) 對齊：
// <10點: 0.1點 ｜ 10~50點: 0.5點 ｜ 50~500點: 1點 ｜ 500~1000點: 5點
function roundToTaifexOptionTick(pts) {
    const p = Math.max(0.5, pts);
    if (p < 10) return +(Math.round(p * 10) / 10).toFixed(1);
    if (p < 50) return +(Math.round(p * 2) / 2).toFixed(1);
    if (p < 500) return Math.round(p);
    return Math.round(p / 5) * 5;
}

// 校準真實台指選上檔 Call 波動率偏態 (Call IV Skew Damper)：
// 當近期大盤暴跌暴漲導致 20日歷史波動率 (HV) 飆破 22% 時，真實造市商對上檔價外 Call 的隱含波動率 (IV)
// 通常維持在 18%~24%（Put 高、Call 低的負偏態），避免理論價高估成 250 點而與實盤脫節。
function getCalibratedCallPremium(row, optionType, optionCycle, strike, rawPremium) {
    const S = optionType === 'taiex' ? row.taiex : row.tsmc;
    const rawVol = optionType === 'taiex' ? row.taiex_vol : row.tsmc_vol;
    if (!rawVol || rawVol <= 0.21) return rawPremium;
    const expiryDateStr = optionCycle === 'weekly'
        ? (row.expiry_date_weekly || getNextWeeklyExpiryDate(row.date))
        : (row.expiry_date_monthly || getNextMonthlyExpiryDate(row.date));
    const days = Math.max((new Date(expiryDateStr) - new Date(row.date)) / 86400000, 1);
    const T = days / 365.0;
    const otmRatio = Math.max(0, (strike - S) / S);
    const dampedVol = Math.min(0.25, 0.19 + (rawVol - 0.19) * 0.30) * Math.max(0.78, 1.0 - otmRatio * 2.0);
    const calPrem = blackScholesCall(S, strike, T, 0.015, dampedVol);
    const minFloor = optionCycle === 'weekly' ? 0.5 : 1.0;
    return roundToTaifexOptionTick(Math.max(calPrem, minFloor));
}

window.applyOtmBenchChoice = function (benchMode, otmPct) {
    const otmBenchEl = document.getElementById('otm-bench-select');
    const actualStrikeEl = document.getElementById('actual-strike-input');
    if (actualStrikeEl) actualStrikeEl.value = '';
    if (benchMode && otmBenchEl) {
        otmBenchEl.value = benchMode;
    }
    if (typeof otmPct === 'number') {
        strikeRuleSelect.value = otmPct === 5 ? 'OTM_5' : 'AUTO_OTM';
        if (customOtmRow) customOtmRow.classList.add('hidden');
    }
    updateRecommendation();
};

// ─────────────────────────────────────────────
// UPDATE RECOMMENDATION (WITH MARGIN SAFETY GUARD & EFFICIENCY DIAGNOSTICS)
// ─────────────────────────────────────────────
function updateRecommendation() {
    if (rawData.length === 0) return;
    const row = rawData[rawData.length - 1];
    let capital = parseFloat(capitalInput.value) || 1000000;
    const optionType = optionTypeSelect.value;
    const optionCycle = optionCycleSelect.value;
    const strikeRule = strikeRuleSelect.value;
    const portfolioMode = portfolioModeSelect.value;
    const capitalMode = capitalModeSelect.value;
    const optionContracts = Math.max(1, parseInt(optionContractsInput.value) || 1);
    const multiplier = optionType === 'taiex' ? 50 : 2000;
    const S_underlying = optionType === 'taiex' ? row.taiex : row.tsmc;

    if (capitalMode === 'auto-solve') {
        const todayCapital = solveRequiredCapital(row, optionType, optionCycle, strikeRule, portfolioMode);
        capital = todayCapital;
        const todayHint = document.getElementById('today-capital-hint');
        if (todayHint) { todayHint.textContent = `📅 今日建倉建議資金：${todayCapital.toLocaleString()} TWD`; todayHint.style.display = 'block'; }
    } else {
        const todayHint = document.getElementById('today-capital-hint');
        if (todayHint) todayHint.style.display = 'none';
    }

    latestTaiexSpan.textContent = Math.round(row.taiex).toLocaleString();
    latestTsmcSpan.textContent = row.tsmc.toFixed(1);

    const actualIndexEl = document.getElementById('actual-index-input');
    const actualFutEl = document.getElementById('actual-futures-input');
    const otmBenchEl = document.getElementById('otm-bench-select');
    const actualStrikeEl = document.getElementById('actual-strike-input');
    const actualPremEl = document.getElementById('actual-premium-input');
    const benchBoxEl = document.getElementById('advice-otm-benchmark-box');
    const benchRowEl = document.getElementById('advice-otm-benchmark-row');

    const spotBase = optionType === 'taiex' ? Math.round(row.taiex) : row.tsmc;
    const futDayBase = optionType === 'taiex' ? Math.round(row.tx_futures || row.taiex) : row.tsmc;
    const futNightBase = optionType === 'taiex' && row.tx_after_market > 0 ? Math.round(row.tx_after_market) : futDayBase;

    if (actualIndexEl) actualIndexEl.placeholder = String(spotBase);
    if (actualFutEl) actualFutEl.placeholder = String(futNightBase !== futDayBase ? futNightBase : futDayBase);

    const userIndexVal = actualIndexEl && actualIndexEl.value.trim() !== '' ? parseFloat(actualIndexEl.value) : null;
    const userFutVal = actualFutEl && actualFutEl.value.trim() !== '' ? parseFloat(actualFutEl.value) : null;
    const benchMode = otmBenchEl ? otmBenchEl.value : 'auto';

    // ─────────────────────────────────────────────────────────
    // 🤖 智慧判斷：現在該用「加權指數 (現貨)」還是「台指期貨」算 OTM？
    // ─────────────────────────────────────────────────────────
    const spotVal = (userIndexVal && userIndexVal > 0) ? userIndexVal : spotBase;
    const futDayVal = (userFutVal && userFutVal > 0) ? userFutVal : futDayBase;
    const futNightVal = (userFutVal && userFutVal > 0) ? userFutVal : futNightBase;
    const basisDay = Math.round(futDayVal - spotVal);
    const basisNight = Math.round(futNightVal - spotVal);
    const hasNightSession = Boolean(row.tx_after_market > 0 && row.tx_after_date && row.tx_after_date >= row.date);
    const recMonth = new Date(row.date).getMonth() + 1;

    // 判斷台灣目前時間是否處於盤後/夜盤時段 (13:45 ~ 隔日 08:45 或週末)
    const nowTw = new Date(Date.now() + 8 * 3600000);
    const twDay = nowTw.getUTCDay();
    const twMinutes = nowTw.getUTCHours() * 60 + nowTw.getUTCMinutes();
    const isAfterHoursNow = (twDay === 0 || twDay === 6 || twMinutes < 525 || twMinutes >= 825);

    let chosenBenchType = 'spot'; // 'spot' | 'futures_day' | 'futures_night'
    let chosenBenchPrice = spotVal;
    let chosenBenchLabel = `加權指數現貨 (${row.date})`;
    let decisionReason = '';
    let decisionTag = '';

    if (optionType !== 'taiex') {
        chosenBenchType = 'spot';
        chosenBenchPrice = spotVal;
        chosenBenchLabel = `台積電現貨 (${row.date})`;
        if (benchRowEl) benchRowEl.style.display = 'none';
    } else {
        if (benchRowEl) benchRowEl.style.display = 'block';
        if (benchMode === 'spot') {
            chosenBenchType = 'spot';
            chosenBenchPrice = spotVal;
            chosenBenchLabel = userIndexVal ? '手動輸入加權指數' : `加權指數現貨 (${row.date})`;
            decisionTag = '📌 手動指定：加權指數 (現貨)';
            decisionReason = `依您選定的「加權指數 (${spotVal.toLocaleString()})」計算 OTM。`;
        } else if (benchMode === 'futures_day') {
            chosenBenchType = 'futures_day';
            chosenBenchPrice = futDayVal;
            chosenBenchLabel = userFutVal ? '手動輸入台指期' : `台指期近月日盤 (${row.date})`;
            decisionTag = '📌 手動指定：台指期近月 (日盤)';
            decisionReason = `依您選定的「台指期近月 (${futDayVal.toLocaleString()}，價差 ${basisDay >= 0 ? '+' : ''}${basisDay} 點)」計算 OTM。`;
        } else if (benchMode === 'futures_night') {
            chosenBenchType = 'futures_night';
            chosenBenchPrice = futNightVal;
            chosenBenchLabel = userFutVal ? '手動輸入台指期' : `台指期夜盤最新 (${row.tx_after_date || row.date})`;
            decisionTag = '📌 手動指定：台指期 (夜盤/最新)';
            decisionReason = `依您選定的「台指期夜盤最新 (${futNightVal.toLocaleString()}，與現貨價差 ${basisNight >= 0 ? '+' : ''}${basisNight} 點)」計算 OTM。`;
        } else {
            // 🤖 系統智慧判斷 (auto)
            if (userFutVal && userFutVal > 0) {
                chosenBenchType = 'futures_day';
                chosenBenchPrice = userFutVal;
                chosenBenchLabel = '您輸入之台指期報價';
                decisionTag = '🤖 偵測到您輸入台指期報價 ➔ 採用【台指期貨】';
                decisionReason = `已優先採用您手動填入的台指期點數 ${userFutVal.toLocaleString()}。`;
            } else if (userIndexVal && userIndexVal > 0) {
                chosenBenchType = 'spot';
                chosenBenchPrice = userIndexVal;
                chosenBenchLabel = '您輸入之加權收盤價';
                decisionTag = '🤖 偵測到您輸入加權指數 ➔ 採用【加權指數】';
                decisionReason = `已優先採用您手動填入的加權指數 ${userIndexVal.toLocaleString()}。`;
            } else if (hasNightSession && isAfterHoursNow && Math.abs(basisNight) >= 100) {
                chosenBenchType = 'futures_night';
                chosenBenchPrice = futNightVal;
                chosenBenchLabel = `台指期夜盤 (${row.tx_after_date})`;
                decisionTag = '🌙 盤後夜盤偏離 ≥100 點 ➔ 自動採用【台指期夜盤】';
                decisionReason = `目前為盤後/夜盤時段，台指期夜盤 (${futNightVal.toLocaleString()}) 與日盤加權現貨 (${spotVal.toLocaleString()}) 偏離達 <strong>${basisNight >= 0 ? '+' : ''}${basisNight} 點</strong>，選擇權報價 100% 跟隨台指期跳動。`;
            } else if ((recMonth >= 6 && recMonth <= 8 && basisDay <= -80) || basisDay <= -150) {
                chosenBenchType = 'futures_day';
                chosenBenchPrice = futDayVal;
                chosenBenchLabel = `台指期近月 (${row.date})`;
                decisionTag = '⚡ 逆價差顯著 / 除權息貼水 ➔ 自動採用【台指期貨】';
                decisionReason = `目前台指期 (${futDayVal.toLocaleString()}) 較加權現貨 (${spotVal.toLocaleString()}) 逆價差達 <strong>${basisDay} 點</strong>，選擇權造市商以「台指期」為真實價平中心；改用台指期算 OTM 才不會挑太遠導致權利金縮水！`;
            } else if (basisDay >= 150) {
                chosenBenchType = 'futures_day';
                chosenBenchPrice = futDayVal;
                chosenBenchLabel = `台指期近月 (${row.date})`;
                decisionTag = '⚡ 期貨正價差 ≥150 點 ➔ 自動採用【台指期貨】';
                decisionReason = `目前台指期 (${futDayVal.toLocaleString()}) 較加權現貨 (${spotVal.toLocaleString()}) 正價差高達 <strong>+${basisDay} 點</strong>（期貨強勢溢價領漲），Call 報價跟隨期貨墊高；改用台指期算 OTM 可多留上檔緩衝，避免賣太近被嘎！`;
            } else {
                chosenBenchType = 'spot';
                chosenBenchPrice = spotVal;
                chosenBenchLabel = `加權指數現貨 (${row.date})`;
                decisionTag = '📈 期現貨價差正常收斂 ➔ 自動採用【加權指數現貨】';
                decisionReason = `目前台指期 (${futDayVal.toLocaleString()}) 與加權現貨 (${spotVal.toLocaleString()}) 價差為 <strong>${basisDay >= 0 ? '+' : ''}${basisDay} 點</strong>（處於 ±150 點正常收斂區間），且週三 13:30 選擇權法定結算價看「加權指數現貨」，以加權指數計算最精準。`;
            }
        }
    }

    const effectiveRow = { ...row, [optionType === 'taiex' ? 'taiex' : 'tsmc']: chosenBenchPrice };
    const effectiveClosePrice = optionType === 'taiex' ? Math.round(effectiveRow.taiex) : effectiveRow.tsmc;

    const ruleMultMap = { ATM: 0, OTM_2: 2, OTM_5: 5, OTM_10: 10 };
    const ruleLabelMap = {
        ATM: 'ATM 價平 (+0%)',
        OTM_2: 'OTM 2% (+2%)',
        OTM_5: 'OTM 5% (+5%)',
        OTM_10: 'OTM 10% (+10%)',
        DELTA_3: 'Delta 0.30',
        DELTA_2: 'Delta 0.20',
        DELTA_1: 'Delta 0.10'
    };

    const smartAuto = strikeRule === 'AUTO_OTM' ? getSmartAutoOtmDecision(rawData.length - 1) : null;
    const currentOtmPct = strikeRule === 'AUTO_OTM'
        ? smartAuto.pct
        : (strikeRule === 'CUSTOM_OTM'
            ? (parseFloat(customOtmValueInput.value) || 0)
            : (ruleMultMap[strikeRule] !== undefined ? ruleMultMap[strikeRule] : null));

    let rawOptInfo, delta = 0.20, ruleFormulaDesc = '';
    if (strikeRule === 'AUTO_OTM') {
        rawOptInfo = getCustomOtmOption(effectiveRow, optionType, optionCycle, smartAuto.pct);
        delta = rawOptInfo.delta;
        const exactRawK = Math.round(effectiveClosePrice * (1 + smartAuto.pct / 100));
        const whyTag = smartAuto.reasons.length > 0
            ? `🤖 波動警戒（${smartAuto.reasons.join('、')}）自動切為 OTM ${smartAuto.pct}%`
            : `🤖 波動正常（HV20 ${(smartAuto.hv20 * 100).toFixed(1)}%）自動採 OTM ${smartAuto.pct}%`;
        ruleFormulaDesc = `× OTM ${smartAuto.pct}% (= ${exactRawK.toLocaleString()}) 四捨五入【${whyTag}】`;
    } else if (strikeRule === 'CUSTOM_OTM') {
        const customOtmPct = parseFloat(customOtmValueInput.value) || 0;
        rawOptInfo = getCustomOtmOption(effectiveRow, optionType, optionCycle, customOtmPct);
        delta = rawOptInfo.delta;
        const exactRawK = Math.round(effectiveClosePrice * (1 + customOtmPct / 100));
        ruleFormulaDesc = `× OTM ${customOtmPct}% (= ${exactRawK.toLocaleString()}) 四捨五入`;
    } else if (effectiveClosePrice !== spotBase && ruleMultMap[strikeRule] !== undefined) {
        const pct = ruleMultMap[strikeRule];
        rawOptInfo = getCustomOtmOption(effectiveRow, optionType, optionCycle, pct);
        delta = estimateDelta(strikeRule);
        const exactRawK = Math.round(effectiveClosePrice * (1 + pct / 100));
        ruleFormulaDesc = `× ${ruleLabelMap[strikeRule]} (= ${exactRawK.toLocaleString()}) 四捨五入`;
    } else {
        rawOptInfo = row.options[optionType][optionCycle][strikeRule];
        delta = estimateDelta(strikeRule);
        if (ruleMultMap[strikeRule] !== undefined) {
            const pct = ruleMultMap[strikeRule];
            const exactRawK = Math.round(effectiveClosePrice * (1 + pct / 100));
            ruleFormulaDesc = `× ${ruleLabelMap[strikeRule]} (= ${exactRawK.toLocaleString()}) 四捨五入`;
        } else {
            ruleFormulaDesc = `依 ${ruleLabelMap[strikeRule] || strikeRule} 計算`;
        }
    }

    // 校準真實台指選 Call 波動率偏態後的理論參考點數，並支援「券商 APP 實際報價換算器」覆寫
    const calibratedPrem = getCalibratedCallPremium(effectiveRow, optionType, optionCycle, rawOptInfo.strike, rawOptInfo.premium);
    if (actualStrikeEl) actualStrikeEl.placeholder = String(rawOptInfo.strike);
    if (actualPremEl) actualPremEl.placeholder = String(calibratedPrem);

    // 計算最近一次週三結算基準錨點（供「週三沒賣 → 週四／五反彈補賣原價位」對照，與當下即時基準分開顯示）
    let wedAnchor = null;
    if (optionType === 'taiex' && Array.isArray(rawData) && rawData.length > 0) {
        let wedIdx = -1;
        for (let i = rawData.length - 1; i >= Math.max(0, rawData.length - 10); i--) {
            const r = rawData[i];
            if (r && r.date && new Date(`${r.date}T12:00:00`).getDay() === 3) {
                wedIdx = i;
                break;
            }
        }
        if (wedIdx < 0) wedIdx = rawData.length - 1;
        const wr = rawData[wedIdx];
        const wedClose = Math.round(Number((wr && wr.taiex) || 0));
        const wedOtmPct = strikeRule === 'AUTO_OTM'
            ? getSmartAutoOtmDecision(wedIdx).pct
            : currentOtmPct;
        const wedStrike = (wedClose > 0 && wedOtmPct != null)
            ? Math.round((wedClose * (1 + wedOtmPct / 100)) / 100) * 100
            : null;
        if (wedStrike) {
            wedAnchor = {
                date: wr.date,
                md: wr.date.slice(5).replace('-', '/'),
                close: wedClose,
                otmPct: wedOtmPct,
                strike: wedStrike
            };
        }
    }

    // 同步目前 Covered Call 策略基準 OTM 點位給「兆豐即時報價最優化對照」使用
    window.__ccTargetContext = {
        targetStrike: rawOptInfo.strike,
        targetOtmPct: currentOtmPct,
        benchPrice: effectiveClosePrice,
        hv20Pct: Math.round(((effectiveRow && effectiveRow.taiex_vol) || 0.20) * 100),
        optionType,
        optionCycle,
        optionContracts,
        wedAnchor,
    };
    if (typeof window.rerenderMegaLiveCC === 'function') {
        window.rerenderMegaLiveCC();
    }

    const userStrikeVal = actualStrikeEl && actualStrikeEl.value.trim() !== '' ? parseFloat(actualStrikeEl.value) : null;
    const userPremVal = actualPremEl && actualPremEl.value.trim() !== '' ? parseFloat(actualPremEl.value) : null;

    const optInfo = {
        strike: (userStrikeVal && userStrikeVal > 0) ? userStrikeVal : rawOptInfo.strike,
        premium: (userPremVal && userPremVal > 0) ? userPremVal : calibratedPrem,
        isCustomActual: Boolean((userIndexVal && userIndexVal > 0) || (userFutVal && userFutVal > 0) || (userStrikeVal && userStrikeVal > 0) || (userPremVal && userPremVal > 0)),
        rawTheoreticalPremium: rawOptInfo.premium,
        calibratedPremium: calibratedPrem
    };

    const activeExpiryStr = optionCycle === 'weekly'
        ? (row.expiry_date_weekly || getNextWeeklyExpiryDate(row.date))
        : (row.expiry_date_monthly || getNextMonthlyExpiryDate(row.date));
    const curContract = getTaifexContractCodeByExpiry(activeExpiryStr, optionCycle);
    const nextContract = getTaifexContractCodeByExpiry(getNextPeriodExpiryStr(activeExpiryStr), 'weekly');
    const weeklyPutContract = getTaifexContractCodeByExpiry(row.expiry_date_weekly || getNextWeeklyExpiryDate(row.date), 'weekly');

    // 計算「加權現貨 / 台指期日盤 / 台指期夜盤」三種基準下的點位對照與最終建議
    if (benchBoxEl && optionType === 'taiex') {
        const evalOtmPct = currentOtmPct !== null ? currentOtmPct : 5;
        const calcForBase = (baseVal, pctVal) => {
            const tmpRow = { ...row, taiex: baseVal };
            const rOpt = getCustomOtmOption(tmpRow, 'taiex', optionCycle, pctVal);
            const cPrem = getCalibratedCallPremium(tmpRow, 'taiex', optionCycle, rOpt.strike, rOpt.premium);
            return { strike: rOpt.strike, prem: cPrem, exactK: Math.round(baseVal * (1 + pctVal / 100)) };
        };
        const sSpot = calcForBase(spotVal, evalOtmPct);
        const sFutDay = calcForBase(futDayVal, evalOtmPct);
        const sFutNight = calcForBase(futNightVal, evalOtmPct);

        // 結合當下波動率與反彈狀態，給出 OTM 5% / 6% / 7% 的最終點位建議
        const isHighVolOrBounce = (row.taiex_vol || 0) >= 0.28;
        const recOtmPct = isHighVolOrBounce ? 6 : 5;
        const sFinal5 = calcForBase(chosenBenchPrice, 5);
        const sFinal6 = calcForBase(chosenBenchPrice, 6);
        const sFinal7 = calcForBase(chosenBenchPrice, 7);
        const sFinalRec = isHighVolOrBounce ? sFinal6 : sFinal5;

        const btnStyle = (active) => active
            ? 'background:var(--primary); color:#fff; border:1px solid var(--primary); border-radius:5px; padding:2px 8px; font-size:0.74rem; font-weight:600; cursor:pointer;'
            : 'background:rgba(255,255,255,0.06); color:var(--text-main); border:1px solid var(--border); border-radius:5px; padding:2px 8px; font-size:0.74rem; cursor:pointer;';

        benchBoxEl.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                <span style="font-weight:700; color:var(--success); font-size:0.86rem;">🧭 ${decisionTag}</span>
                <span style="font-size:0.75rem; color:var(--text-muted);">期現貨日盤價差：<strong style="color:${basisDay >= 0 ? 'var(--success)' : 'var(--danger)'};">${basisDay >= 0 ? '+' : ''}${basisDay} 點</strong>${hasNightSession ? ` ｜ 夜盤價差：<strong>${basisNight >= 0 ? '+' : ''}${basisNight} 點</strong>` : ''}</span>
            </div>
            <div style="color:var(--text-main); font-size:0.79rem; margin-bottom:8px;">${decisionReason}</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:6px; margin-bottom:8px;">
                <div style="background:rgba(15,23,42,0.65); border:1px solid ${chosenBenchType === 'spot' ? 'var(--success)' : 'rgba(255,255,255,0.08)'}; border-radius:7px; padding:6px 8px;">
                    <div style="font-size:0.73rem; color:var(--text-muted); display:flex; justify-content:space-between; align-items:center;">
                        <span>📈 加權指數 (現貨)</span>
                        <button type="button" onclick="window.applyOtmBenchChoice('spot')" style="${btnStyle(chosenBenchType === 'spot')}">${chosenBenchType === 'spot' ? '✓ 使用中' : '切換'}</button>
                    </div>
                    <div style="font-size:0.9rem; font-weight:700; margin-top:2px;">${spotVal.toLocaleString()} ➔ <span style="color:var(--primary);">${sSpot.strike} Call</span></div>
                    <div style="font-size:0.72rem; color:var(--text-muted);">OTM ${evalOtmPct}% (=${sSpot.exactK.toLocaleString()})｜估 ~${sSpot.prem} 點</div>
                </div>
                <div style="background:rgba(15,23,42,0.65); border:1px solid ${chosenBenchType === 'futures_day' ? 'var(--success)' : 'rgba(255,255,255,0.08)'}; border-radius:7px; padding:6px 8px;">
                    <div style="font-size:0.73rem; color:var(--text-muted); display:flex; justify-content:space-between; align-items:center;">
                        <span>⚡ 台指期近月 (日盤)</span>
                        <button type="button" onclick="window.applyOtmBenchChoice('futures_day')" style="${btnStyle(chosenBenchType === 'futures_day')}">${chosenBenchType === 'futures_day' ? '✓ 使用中' : '切換'}</button>
                    </div>
                    <div style="font-size:0.9rem; font-weight:700; margin-top:2px;">${futDayVal.toLocaleString()} ➔ <span style="color:var(--primary);">${sFutDay.strike} Call</span></div>
                    <div style="font-size:0.72rem; color:var(--text-muted);">OTM ${evalOtmPct}% (=${sFutDay.exactK.toLocaleString()})｜估 ~${sFutDay.prem} 點</div>
                </div>
                ${hasNightSession ? `
                <div style="background:rgba(15,23,42,0.65); border:1px solid ${chosenBenchType === 'futures_night' ? 'var(--success)' : 'rgba(255,255,255,0.08)'}; border-radius:7px; padding:6px 8px;">
                    <div style="font-size:0.73rem; color:var(--text-muted); display:flex; justify-content:space-between; align-items:center;">
                        <span>🌙 台指期 (夜盤最新)</span>
                        <button type="button" onclick="window.applyOtmBenchChoice('futures_night')" style="${btnStyle(chosenBenchType === 'futures_night')}">${chosenBenchType === 'futures_night' ? '✓ 使用中' : '切換'}</button>
                    </div>
                    <div style="font-size:0.9rem; font-weight:700; margin-top:2px;">${futNightVal.toLocaleString()} ➔ <span style="color:var(--primary);">${sFutNight.strike} Call</span></div>
                    <div style="font-size:0.72rem; color:var(--text-muted);">OTM ${evalOtmPct}% (=${sFutNight.exactK.toLocaleString()})｜估 ~${sFutNight.prem} 點</div>
                </div>` : ''}
            </div>
            <div style="background:rgba(59,130,246,0.12); border-left:3px solid var(--primary); padding:6px 9px; border-radius:5px; font-size:0.8rem;">
                🎯 <strong>最終點位建議（以${chosenBenchLabel} ${chosenBenchPrice.toLocaleString()} 為基準，合約 ${curContract.shortCode}）：</strong><br>
                • <strong>當前選用 (OTM ${evalOtmPct}%)：賣出 <span style="color:var(--success); font-size:0.92rem;">${optInfo.strike} Call</span></strong>（預估收 <strong>${optInfo.premium} 點</strong>｜停利掛 <strong>${roundToTaifexOptionTick(optInfo.premium * 0.15)} 點</strong>｜觸價鬧鐘 <strong>${Math.round(optInfo.strike * 0.998).toLocaleString()}</strong>）<br>
                • 💡 <strong>三檔位快速切換：</strong>
                <button type="button" onclick="window.applyOtmBenchChoice(null, 5)" style="${btnStyle(evalOtmPct === 5)} margin-top:3px;">標準收租 OTM 5% ➔ ${sFinal5.strike} Call (~${sFinal5.prem}點)</button>
                <button type="button" onclick="window.applyOtmBenchChoice(null, 6)" style="${btnStyle(evalOtmPct === 6)} margin-top:3px;">均衡甜蜜點 OTM 6% ➔ ${sFinal6.strike} Call (~${sFinal6.prem}點)</button>
                <button type="button" onclick="window.applyOtmBenchChoice(null, 7)" style="${btnStyle(evalOtmPct === 7)} margin-top:3px;">防急彈 OTM 7% ➔ ${sFinal7.strike} Call (~${sFinal7.prem}點)</button>
                ${isHighVolOrBounce ? `<div style="color:var(--warning); font-size:0.75rem; margin-top:3px;">⚠️ 偵測到近期波動率偏高 (HV20 ${((row.taiex_vol || 0) * 100).toFixed(0)}%)，建議優先考慮 <strong>OTM ${recOtmPct}% (${sFinalRec.strike} Call)</strong> 或 <strong>OTM 7% (${sFinal7.strike} Call)</strong> 以提高安全邊際！</div>` : ''}
            </div>
        `;
    }

    const closePriceSourceText = `以 <strong>${chosenBenchLabel} ${effectiveClosePrice.toLocaleString()}</strong>`;
    const calcNoteText = (userStrikeVal && userStrikeVal > 0)
        ? `📌 已手動指定履約價 <strong>${optInfo.strike}</strong>（原${closePriceSourceText} ${ruleFormulaDesc} 為 ${rawOptInfo.strike}）`
        : `📌 ${closePriceSourceText} ${ruleFormulaDesc} 計算`;

    adviceStrike.innerHTML = `
        <div>${optInfo.strike} Call (${optionType === 'taiex' ? '台指' : '台積電'}) 【合約：${curContract.badgeText}】(賣出 ${optionContracts} 口)</div>
        <div style="font-size:0.76rem; font-weight:500; color:#a7f3d0; opacity:0.92; margin-top:3px; line-height:1.35;">${calcNoteText}</div>
    `;
    const totalPremTwd = Math.round(optInfo.premium * multiplier * optionContracts);
    const sourceBadge = optInfo.isCustomActual
        ? `<span style="font-size:0.74rem; color:var(--secondary); background:rgba(6,182,212,0.15); padding:2px 6px; border-radius:4px; margin-left:6px;">📱 已套用 APP 實盤輸入值</span>`
        : `<span style="font-size:0.74rem; color:var(--text-muted); margin-left:6px;">(實盤偏態校準估計；原始HV公式值 ${optInfo.rawTheoreticalPremium} 點)</span>`;
    let premHtml = `<strong>${optInfo.premium} 點</strong> (~${totalPremTwd.toLocaleString()} TWD) ${sourceBadge}`;
    if (optInfo.premium < 15 && optionType === 'taiex') {
        premHtml += `<div style="margin-top:4px; font-size:0.78rem; color:#cbd5e1; background:rgba(148,163,184,0.10); border-left:3px solid #94a3b8; padding:4px 8px; border-radius:3px;">
            ℹ️ <strong>權利金偏薄（${optInfo.premium} 點）</strong>：仍守安全價位，<strong>≥3 點照賣、<3 點休兵</strong>；<strong>勿往內挑近價</strong>（14 年實證近價 Call 淨虧 -22%）。實際價位以下方兆豐即時對照為準。
        </div>`;
    }
    advicePremium.innerHTML = premHtml;

    // 動態更新「選擇權停利與防穿價轉倉機制」實戰操作說明 (依當下指數 × 波動率 × 新合約實際剩餘天數動態計算轉倉履約價)
    const rollDefenseMode = rollDefenseModeSelect ? rollDefenseModeSelect.value : 'smart_both';
    const rollDefenseDescEl = document.getElementById('roll-defense-desc');
    const adviceRollSopEl = document.getElementById('advice-roll-sop');
    const tpTargetPts = roundToTaifexOptionTick(optInfo.premium * 0.15);
    const touchTriggerPrice = optionType === 'taiex' ? Math.round(optInfo.strike * 0.998) : +(optInfo.strike * 0.998).toFixed(1);
    const undLabel = optionType === 'taiex' ? '加權指數' : '台積電';

    const rollVol = Math.max(0.10, Number(optionType === 'taiex' ? effectiveRow.taiex_vol : effectiveRow.tsmc_vol) || 0.20);
    const curExpStr = optionCycle === 'weekly'
        ? (effectiveRow.date ? getNextWeeklyExpiryDate(effectiveRow.date) : null)
        : (effectiveRow.date ? getNextMonthlyExpiryDate(effectiveRow.date) : null);
    const curDteDays = (curExpStr && effectiveRow.date)
        ? Math.max(1, Math.round((new Date(curExpStr) - new Date(effectiveRow.date)) / 86400000))
        : (optionCycle === 'weekly' ? 5 : 21);
    const nextDteDays = curDteDays + (optionCycle === 'weekly' ? 7 : 30);
    const rollZ = rollVol >= 0.30 ? 1.405 : 1.2816; // 高波動鎖 Δ≈8%，正常波動鎖 Δ≈10%
    const roundRollStrike = (val) => optionType === 'taiex' ? Math.round(val / 100) * 100 : Math.round(val / 10) * 10;
    const minRollUnit = optionType === 'taiex' ? 300 : 20;
    const minNextBump = optionType === 'taiex' ? 200 : 10;

    const sameWeekRawPct = rollZ * rollVol * Math.sqrt(Math.max(curDteDays, 2) / 365.0) * 100.0;
    const sameWeekOtmPct = Math.min(optionCycle === 'weekly' ? 5.0 : 8.0, Math.max(1.5, sameWeekRawPct));
    const sameWeekRollStrike = Math.max(optInfo.strike + minRollUnit, roundRollStrike(optInfo.strike * (1 + sameWeekOtmPct / 100.0)));
    const sameWeekStep = Math.round((sameWeekRollStrike - optInfo.strike) * 10) / 10;
    const sameWeekActualPct = ((sameWeekRollStrike / optInfo.strike - 1) * 100).toFixed(1);

    const nextWeekRawPct = rollZ * rollVol * Math.sqrt(nextDteDays / 365.0) * 100.0;
    const nextWeekOtmPct = Math.min(optionCycle === 'weekly' ? 7.5 : 12.0, Math.max(3.0, nextWeekRawPct));
    const nextWeekRollStrike = Math.max(sameWeekRollStrike + minNextBump, roundRollStrike(optInfo.strike * (1 + nextWeekOtmPct / 100.0)));
    const nextWeekStep = Math.round((nextWeekRollStrike - optInfo.strike) * 10) / 10;
    const nextWeekActualPct = ((nextWeekRollStrike / optInfo.strike - 1) * 100).toFixed(1);
    const preferNextNow = optionCycle === 'weekly' && curDteDays <= 2;
    const primaryRollTargetHtml = preferNextNow
        ? `直接轉下週 <strong>[${nextContract.shortCode}]</strong> <span style="color:var(--primary);">${nextWeekRollStrike} Call</span>（距下週結算 ${nextDteDays} 天｜+${nextWeekActualPct}%）`
        : `當週 <strong>[${curContract.shortCode}]</strong> <span style="color:var(--primary);">${sameWeekRollStrike} Call</span>（+${sameWeekActualPct}%），或點數補不回則直接轉下週 <strong>[${nextContract.shortCode}]</strong> <span style="color:var(--primary);">${nextWeekRollStrike} Call</span>（+${nextWeekActualPct}%）`;

    let rollDescHtml = '';
    let rollSopHtml = '';
    const rollUpStepGuideHtml = `
        <details style="margin-top:6px; background:rgba(15,23,42,0.55); border:1px solid rgba(255,255,255,0.08); border-radius:6px; padding:6px 8px; font-size:0.78rem; line-height:1.55;">
            <summary style="cursor:pointer; color:var(--secondary); font-weight:600; user-select:none;">📱 點此展開【券商 APP 停利掛單 ＆ 觸價動態轉倉 3 步驟】</summary>
            <div style="margin-top:6px; padding-top:6px; border-top:1px dashed rgba(255,255,255,0.1); color:var(--text-main);">
                <div style="margin-bottom:6px;"><strong style="color:var(--success);">🟢 動作 ①：建倉後怎麼掛「${tpTargetPts} 點提前停利單」？</strong><br>
                • 到 APP「<strong>未平倉部位/庫存</strong>」點選剛賣出的 <strong>[${curContract.shortCode}] ${optInfo.strike} Call (${optionContracts}口)</strong> ➔ 按「<strong>平倉</strong>」。<br>
                • 確認面板為：<strong>商品=${optInfo.strike} Call (同履約價)｜買賣=買進｜倉別=平倉｜口數=${optionContracts}口｜價格填 <span style="color:var(--success); font-weight:700;">${tpTargetPts}</span> 點 (限價 ROD)</strong>（成交入袋後空手等到週三結算再賣新倉）。</div>
                <div style="margin-bottom:6px;"><strong style="color:var(--warning);">🟡 動作 ②：萬一${undLabel}暴漲觸及「${touchTriggerPrice.toLocaleString()}」鬧鐘響起，依「新合約剩餘天數＋HV20 ${(rollVol * 100).toFixed(0)}%」動態轉倉：</strong><br>
                • <strong>Step 1 (刪舊單)</strong>：到「委託查詢」把原本掛在 ${tpTargetPts} 點的停利單<strong>刪單</strong>。<br>
                • <strong>Step 2 (買回舊 Call 平倉)</strong>：到「庫存」點 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> ➔ 按「<strong>買進平倉 (${optionContracts}口，範圍市價/限價)</strong>」把舊天花板拆掉。<br>
                • <strong>Step 3 (依新合約 DTE 動態往上賣新 Call)</strong>：<br>
                  &nbsp;&nbsp;↳ <strong>當週剩 ≥3 天（週四／五）</strong>：若同週點數夠補平倉費，可留當週 <strong>[${curContract.shortCode}]</strong> 賣 <strong style="color:var(--primary);">${sameWeekRollStrike} Call</strong>（往上 +${sameWeekStep.toLocaleString()} 點 / +${sameWeekActualPct}%，依剩餘 ${curDteDays} 天動態計算）。<br>
                  &nbsp;&nbsp;↳ <strong>當週剩 ≤2 天（週一～三）或同週補不回點數（最推薦）</strong>：直接切下週 <strong>[${nextContract.shortCode}]</strong>（新合約剩 ${nextDteDays} 天）賣 <strong style="color:var(--primary);">${nextWeekRollStrike} Call</strong>（往上 +${nextWeekStep.toLocaleString()} 點 / +${nextWeekActualPct}%）。<br>
                  &nbsp;&nbsp;↳ ⚠️ <strong>實戰鐵律（別硬湊零成本）</strong>：舊 Call 乾脆認賠買回，下週嚴格退回上述安全價外（+${nextWeekActualPct}%）；<strong>絕不要為了「湊零成本」硬賣近價下週 Call</strong>（8.5 年實測硬湊零成本會連環被軋、倒虧 -40%）！</div>
                <div style="color:var(--text-muted); font-size:0.75rem; background:rgba(59,130,246,0.08); padding:4px 7px; border-radius:4px;">💡 <strong>定心丸（忙著開會沒空轉倉會怎樣？）</strong>：完全不會爆倉！因為您底下有 100%+ 的多單保護，大盤漲到 ${touchTriggerPrice.toLocaleString()} 時多單已先大賺；轉倉只是幫多單多爭取 +${(preferNextNow ? nextWeekStep : sameWeekStep).toLocaleString()} 點上漲空間，沒空按放結算也一樣大賺！</div>
            </div>
        </details>
    `;

    if (rollDefenseMode === 'smart_both') {
        const tpRuleText = optInfo.premium >= 15
            ? `建倉賣出 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> (收 <strong>${optInfo.premium} 點</strong>) 後，立即在券商 APP 庫存點平倉掛「<strong style="color:var(--success);">買進平倉限價單 ${tpTargetPts} 點</strong> (同履約價 ${optInfo.strike} Call，殘值 15%)」。成交即入袋 85% 獲利並釋放保證金，空手至原結算日(${curContract.md} 週三)再賣新倉。`
            : `目前 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> 初始權利金 <strong>${optInfo.premium} 點</strong> (&lt;15點)，不掛提前停利單，直接抱到 ${curContract.md}(週三) 結算自動歸零以省下平倉手續費。`;
        rollDescHtml = `
            <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【實戰推薦：85% 提前停利 + 動態觸價轉倉】操作 SOP（本週期合約：<span style="color:var(--secondary);">${curContract.badgeText}</span>｜剩 ${curDteDays} 天）：</div>
            <div><strong>① 提前停利掛單：</strong>${tpRuleText}</div>
            <div style="margin-top:4px;"><strong>② 防穿價動態轉倉 (Roll Up &amp; Out)：</strong>設${undLabel}鬧鐘 <strong style="color:var(--warning);">${touchTriggerPrice.toLocaleString()}</strong> (履約價 ×99.8%)；觸及時：<strong>刪停利單 ➔ 買回 [${curContract.shortCode}] ${optInfo.strike} Call ➔ 賣新倉 ${primaryRollTargetHtml}</strong>。</div>
            ${rollUpStepGuideHtml}
        `;
        rollSopHtml = `
            <div style="font-size:0.82rem; line-height:1.55; background:rgba(16,185,129,0.08); border-left:3px solid var(--success); padding:6px 9px; border-radius:4px;">
                🎯 <strong>停利：</strong>${optInfo.premium >= 15 ? `預掛買進平倉 <strong style="color:var(--success);">${tpTargetPts} 點</strong>（賺 85%）` : `免掛停利，抱到 ${curContract.md} 結算`}<br>
                🛡️ <strong>轉倉：</strong>${undLabel}觸及 <strong style="color:var(--warning);">${touchTriggerPrice.toLocaleString()}</strong> → 買回 ${optInfo.strike}C，改賣 <strong>[${preferNextNow ? nextContract.shortCode : curContract.shortCode}] ${preferNextNow ? nextWeekRollStrike : sameWeekRollStrike}C</strong>${preferNextNow ? `（下週 +${nextWeekActualPct}%）` : `（+${sameWeekActualPct}%，補不回則轉下週 ${nextWeekRollStrike}C）`}
                ${rollUpStepGuideHtml}
            </div>
        `;
    } else if (rollDefenseMode === 'take_profit') {
        const tpRuleText = optInfo.premium >= 15
            ? `建倉賣出 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> (收 <strong>${optInfo.premium} 點</strong>) 後，立即預掛「<strong style="color:var(--success);">買進平倉限價單 ${tpTargetPts} 點</strong>」。成交即鎖定 85% 獲利並釋放約 18~20 萬保證金，休息至 ${curContract.md}(週三) 結算後再賣下一期 (${nextContract.shortCode})。`
            : `目前初始權利金 <strong>${optInfo.premium} 點</strong> (&lt;15點)，無需提前停利，抱到 ${curContract.md}(週三) 結算自動歸零即可。`;
        rollDescHtml = `
            <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【僅啟用 85% 提前停利】實戰操作 SOP（合約：<span style="color:var(--secondary);">${curContract.badgeText}</span>）：</div>
            <div><strong>① 提前停利掛單：</strong>${tpRuleText}</div>
            <div style="margin-top:4px;"><strong>② 上漲處理：</strong>不做盤中轉倉；若大盤大漲超過 <strong>${optInfo.strike}</strong>，直接憑藉底下 100% 多單覆蓋抱到 ${curContract.md} 結算日現金交割。</div>
        `;
        rollSopHtml = `
            <div style="font-size:0.82rem; line-height:1.5; background:rgba(16,185,129,0.08); border-left:3px solid var(--success); padding:5px 8px; border-radius:3px;">
                🎯 <strong>停利掛單 (${curContract.shortCode})：</strong>${optInfo.premium >= 15 ? `預掛 <strong style="color:var(--success);">買進平倉 ${tpTargetPts} 點</strong> (獲利 85% 提前釋放保證金)` : `點數 &lt;15 點免掛單，抱到 ${curContract.md} 結算`} ｜ 不做中途轉倉
            </div>
        `;
    } else if (rollDefenseMode === 'roll_up') {
        rollDescHtml = `
            <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【僅啟用動態防穿價轉倉】實戰操作 SOP（合約：<span style="color:var(--secondary);">${curContract.badgeText}</span>｜剩 ${curDteDays} 天）：</div>
            <div><strong>① 平常抱到結算：</strong>賣出 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> 後不掛提前停利單，若未觸價則抱到 ${curContract.md}(週三) 13:30 結算歸零（賺取 100% 權利金並省平倉手續費）。</div>
            <div style="margin-top:4px;"><strong>② 防穿價動態轉倉 (Roll Up &amp; Out)：</strong>設${undLabel}鬧鐘 <strong style="color:var(--warning);">${touchTriggerPrice.toLocaleString()}</strong>；觸及時買回 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> ➔ 賣 ${primaryRollTargetHtml}。</div>
            ${rollUpStepGuideHtml}
        `;
        rollSopHtml = `
            <div style="font-size:0.82rem; line-height:1.55; background:rgba(245,158,11,0.08); border-left:3px solid var(--warning); padding:6px 9px; border-radius:4px;">
                🛡️ <strong>轉倉：</strong>${undLabel}觸及 <strong style="color:var(--warning);">${touchTriggerPrice.toLocaleString()}</strong> → 買回 ${optInfo.strike}C，改賣 <strong>[${preferNextNow ? nextContract.shortCode : curContract.shortCode}] ${preferNextNow ? nextWeekRollStrike : sameWeekRollStrike}C</strong>｜未觸價抱到 ${curContract.md} 結算
                ${rollUpStepGuideHtml}
            </div>
        `;
    } else {
        rollDescHtml = `
            <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【傳統抱到結算日】實戰操作 SOP（合約：<span style="color:var(--secondary);">${curContract.badgeText}</span>）：</div>
            <div><strong>① 免盯盤被動結算：</strong>賣出新倉 <strong>[${curContract.shortCode}] ${optInfo.strike} Call</strong> (收 <strong>${optInfo.premium} 點</strong>) 後，盤中不掛停利單、也不做中途轉倉。</div>
            <div style="margin-top:4px;"><strong>② 週三 13:30 換倉：</strong>直接放到 ${curContract.md}(週三) 結算日依結算價自動交割，結算後再賣出下一週期 (${nextContract.shortCode}) Call 合約。</div>
        `;
        rollSopHtml = `<span style="color:var(--text-muted); font-size:0.82rem;">傳統抱到 ${curContract.md}(週三) 13:30 自動結算（合約：<strong>${curContract.shortCode}</strong>）</span>`;
    }
    if (rollDefenseDescEl) rollDefenseDescEl.innerHTML = rollDescHtml;
    if (adviceRollSopEl) adviceRollSopEl.innerHTML = rollSopHtml;

    // Helper: Foreign total net-long contracts (SP-BP)+(BC-SC) + Dual-Bear Lock (口數<=0 且 金額<=0) & dimensionless high-BP check
    const getForeignNetStatus = (rec) => {
        const inst = rec && rec.institutional_options;
        if (!inst) return { hasData: false, netCnt: null, netAmt: null, bpAmt: 0, spAmt: 0, bpSpRatio: 0, putNetAmt: 0, isHighBpCallHedged: false, isBear: false };
        const spAmt = inst.foreign_sp_amt || 0;
        const bpAmt = inst.foreign_bp_amt || 0;
        const putNetAmt = spAmt - bpAmt;
        const netAmt = putNetAmt + ((inst.foreign_bc_amt || 0) - (inst.foreign_sc_amt || 0));
        const hasCnt = inst.foreign_bp_cnt != null && inst.foreign_sp_cnt != null && inst.foreign_bc_cnt != null && inst.foreign_sc_cnt != null;
        const netCnt = hasCnt
            ? ((inst.foreign_sp_cnt - inst.foreign_bp_cnt) + (inst.foreign_bc_cnt - inst.foreign_sc_cnt))
            : null;
        const bpCntGtSp = !hasCnt || (inst.foreign_bp_cnt > inst.foreign_sp_cnt);
        const bpSpRatio = spAmt > 0 ? (bpAmt / spAmt) : (bpAmt > 0 ? 9.9 : 0);
        return {
            hasData: true,
            netCnt,
            netAmt,
            bpAmt,
            spAmt,
            bpSpRatio,
            putNetAmt,
            // 8.5Y 無量綱實測 (H1 +2.10% / H2 +1.00%): BP/SP 金額比 >= 1.5x 且 BP口數 > SP口數，完全免疫指數通膨
            isHighBpCallHedged: netAmt > 0 && putNetAmt <= 0 && bpAmt > 0 && bpAmt >= spAmt * 1.5 && bpCntGtSp,
            // 8.5Y B5 雙空鎖實測 (+513.1% / MDD -19.5% / Sharpe 1.36 / Put勝率 24.4%，前後半雙贏): 必須口數<=0 且 金額<=0 才觸發
            isBear: netCnt !== null ? (netCnt <= 0 && netAmt <= 0) : (netAmt <= 0)
        };
    };

    // Check MA5 vs MA21 + Foreign OI Net Contracts + US 10Y Treasury Yield (^TNX)
    const lastIdx = rawData.length - 1;
    const ma5 = getTaiexMA(rawData, lastIdx, 5);
    const ma21 = getTaiexMA(rawData, lastIdx, 21);
    const latestInstForHedge = [...rawData].reverse().find(r => r && r.institutional_options) || null;
    const fHedge = getForeignNetStatus(latestInstForHedge);
    const latest10yRec = [...rawData].reverse().find(r => r && r.us10y) || null;
    const u10Latest = latest10yRec ? latest10yRec.us10y : null;
    const is10yRedNow = Boolean(u10Latest && (u10Latest.alarm || u10Latest.level === 'red'));
    const is10yWarnNow = Boolean(u10Latest && !is10yRedNow && u10Latest.level === 'warn');
    const fmtBpSigned = (v) => (v == null || Number.isNaN(v)) ? '--' : `${v >= 0 ? '+' : ''}${Math.round(v)}bp`;
    const u10Dy20Txt = u10Latest ? fmtBpSigned(u10Latest.dy20_bp) : '--';
    const u10Over250Txt = u10Latest ? fmtBpSigned(u10Latest.over250_bp) : '--';
    const u10Dy5Txt = u10Latest ? fmtBpSigned(u10Latest.dy5_bp) : '--';

    const fCntBadge = fHedge.hasData
        ? (fHedge.netCnt !== null
            ? `外資 ${fHedge.netCnt >= 0 ? '+' : ''}${fHedge.netCnt.toLocaleString()}口 / ${fHedge.netAmt >= 0 ? '+' : ''}${(fHedge.netAmt / 100000).toFixed(1)}億`
            : `外資淨多 ${fHedge.netAmt >= 0 ? '+' : ''}${(fHedge.netAmt / 100000).toFixed(1)} 億`)
        : '無籌碼資料';
    const curHv20Pct = Math.round(((effectiveRow && effectiveRow.taiex_vol) || 0) * 100);
    const isExpensivePutEnv = fHedge.isHighBpCallHedged || curHv20Pct >= 45;
    const hedgeMode = hedgeModeSelect ? hedgeModeSelect.value : 'b5';

    // Historical Covered Call light evaluator (detects fresh flip vs persistent streak)
    const evalCcLightAt = (idx, mode) => {
        const m5 = getTaiexMA(rawData, idx, 5);
        const m21 = getTaiexMA(rawData, idx, 21);
        if (m5 === null || m21 === null) return null;
        let instRec = null;
        for (let k = idx; k >= 0; k--) {
            if (rawData[k] && rawData[k].institutional_options) { instRec = rawData[k]; break; }
        }
        let yRec = null;
        for (let k = idx; k >= 0; k--) {
            if (rawData[k] && rawData[k].us10y) { yRec = rawData[k].us10y; break; }
        }
        const f = getForeignNetStatus(instRec);
        const bear = m5 < m21;
        const dualBear = bear && (!f.hasData || f.isBear);
        const yRed = Boolean(yRec && (yRec.alarm || yRec.level === 'red'));
        const yWarn = Boolean(yRec && !yRed && yRec.level === 'warn');
        const yLevel = yRed ? 'red' : (yWarn ? 'warn' : 'ok');

        let tone = 'green';
        if (yRed) {
            tone = 'red';
        } else if (bear) {
            if (mode === 'b5' || mode === 'b5_chip') {
                tone = dualBear ? 'red' : 'yellow';
            } else if (mode === 'b3' || mode === 'a1') {
                tone = 'red';
            } else {
                tone = 'yellow';
            }
        } else if (yWarn) {
            tone = 'yellow';
        }
        return {
            date: rawData[idx] ? rawData[idx].date : '',
            tone,
            bear,
            chipBear: f.hasData ? f.isBear : null,
            yLevel
        };
    };

    const computeCcLightStreak = (mode) => {
        const cur = evalCcLightAt(lastIdx, mode);
        if (!cur) return null;
        let streakDays = 1;
        let changedDate = cur.date;
        let prevTone = null;
        for (let k = lastIdx - 1; k >= 20; k--) {
            const st = evalCcLightAt(k, mode);
            if (!st) break;
            if (st.tone === cur.tone) {
                streakDays++;
                changedDate = st.date;
            } else {
                prevTone = st.tone;
                break;
            }
        }
        // Individual sub-signal streaks (for highlighting a fresh MA / Chip / 10Y flip inside an ongoing light)
        let maStreak = 1;
        let chipStreak = 1;
        let yStreak = 1;
        for (let k = lastIdx - 1; k >= 20; k--) {
            const st = evalCcLightAt(k, mode);
            if (!st || st.bear !== cur.bear) break;
            maStreak++;
        }
        for (let k = lastIdx - 1; k >= 20; k--) {
            const st = evalCcLightAt(k, mode);
            if (!st || st.chipBear !== cur.chipBear) break;
            chipStreak++;
        }
        for (let k = lastIdx - 1; k >= 20; k--) {
            const st = evalCcLightAt(k, mode);
            if (!st || st.yLevel !== cur.yLevel) break;
            yStreak++;
        }
        const streakWeeks = Math.max(1, Math.ceil(streakDays / 5));
        const isFreshFlip = Boolean(prevTone !== null && streakDays <= 3);
        const mmdd = changedDate ? changedDate.slice(5).replace('-', '/') : '';
        const toneZh = { red: '紅', yellow: '黃', green: '綠' };
        const prevZh = prevTone ? toneZh[prevTone] : '';
        let badgeText = '';
        let badgeCls = '';
        let shortTag = '';

        if (cur.tone === 'red') {
            if (isFreshFlip) {
                badgeText = `🆕 剛轉紅燈 第${streakDays}天（${mmdd} ${prevZh}→紅）`;
                badgeCls = 'is-new-red';
                shortTag = `🆕 剛轉紅燈 第${streakDays}天`;
            } else {
                badgeText = `🔒 紅燈第${streakDays}天（第${streakWeeks}週・續滾）`;
                badgeCls = 'is-hold-red';
                shortTag = `🔒 紅燈第${streakDays}天`;
            }
        } else if (cur.tone === 'yellow') {
            if (isFreshFlip) {
                badgeText = prevTone === 'red'
                    ? `🆕 剛紅轉黃 第${streakDays}天（${mmdd}）`
                    : `🆕 剛轉黃燈 第${streakDays}天（${mmdd}）`;
                badgeCls = 'is-new-yellow';
                shortTag = prevTone === 'red' ? `🆕 剛紅轉黃 第${streakDays}天` : `🆕 剛轉黃燈 第${streakDays}天`;
            } else {
                badgeText = `⏱️ 黃燈第${streakDays}天（第${streakWeeks}週）`;
                badgeCls = 'is-hold-yellow';
                shortTag = `⏱️ 黃燈第${streakDays}天`;
            }
        } else {
            if (isFreshFlip && (prevTone === 'red' || prevTone === 'yellow')) {
                badgeText = prevTone === 'red'
                    ? `✨ 剛紅轉綠 第${streakDays}天（解除防禦）`
                    : `✨ 剛轉綠燈 第${streakDays}天`;
                badgeCls = 'is-new-green';
                shortTag = prevTone === 'red' ? `✨ 剛轉綠燈` : `✨ 剛轉綠燈`;
            } else {
                badgeText = `✅ 綠燈第${streakDays}天`;
                badgeCls = 'is-hold-green';
                shortTag = `✅ 綠燈第${streakDays}天`;
            }
        }
        return {
            ...cur,
            streakDays,
            streakWeeks,
            changedDate,
            mmdd,
            prevTone,
            isFreshFlip,
            maStreak,
            chipStreak,
            yStreak,
            badgeText,
            badgeCls,
            shortTag
        };
    };

    const ccLightMeta = computeCcLightStreak(hedgeMode);
    // Dynamic 10Y Red Light Collar Call: max(+2%, Delta 0.20) capped at +4.5% so Call still subsidizes -2% Put
    const computeDynamicCollarCall = (spot, vol, dteDays) => {
        const S = Number(spot) || 0;
        const sigma = Math.max(0.10, Number(vol) || 0.20);
        const T = Math.max(Number(dteDays) || 5, 1) / 365.0;
        const r = 0.015;
        const Z_DELTA20 = 0.8416212335729143; // -norm_ppf(0.20)
        const kDelta20Raw = S * Math.exp((r + 0.5 * sigma * sigma) * T + Z_DELTA20 * sigma * Math.sqrt(T));
        const delta20Pct = S > 0 ? ((kDelta20Raw / S) - 1) * 100 : 2.0;
        const clampedPct = Math.min(4.5, Math.max(2.0, delta20Pct));
        const strike = Math.round((S * (1 + clampedPct / 100)) / 100) * 100;
        const actualPct = S > 0 ? ((strike / S) - 1) * 100 : clampedPct;
        const isHighVolAdj = clampedPct > 2.05;
        return {
            strike,
            pct: actualPct,
            pctLabel: `+${actualPct.toFixed(1)}%`,
            modeTag: isHighVolAdj ? `動態 Delta 0.20｜+${actualPct.toFixed(1)}%` : '+2.0%',
            isHighVolAdj
        };
    };
    const weeklyDteForCollar = effectiveRow && effectiveRow.date
        ? Math.max(Math.round((new Date(getNextWeeklyExpiryDate(effectiveRow.date)) - new Date(effectiveRow.date)) / 86400000), 1)
        : 5;
    const collarCall = computeDynamicCollarCall(effectiveRow.taiex, effectiveRow.taiex_vol, weeklyDteForCollar);
    const callK2Top = collarCall.strike;
    const collarCallTag = collarCall.modeTag;
    const putK2Top = Math.round(effectiveRow.taiex * 0.98 / 100) * 100;
    const putK0Top = Math.round(effectiveRow.taiex / 100) * 100;
    const inlineTransHtml = ccLightMeta
        ? `<span class="cc-ts-transition cc-ts-inline-badge ${ccLightMeta.badgeCls}">${ccLightMeta.shortTag}</span>`
        : '';

    const hedgeModeDescEl = document.getElementById('hedge-mode-desc');
    if (hedgeModeDescEl && ma5 !== null && ma21 !== null) {
        const isBearNow = ma5 < ma21;
        const isDualBearNow = isBearNow && (!fHedge.hasData || fHedge.isBear);
        const putK2 = putK2Top;
        const putK0 = putK0Top;
        const statusTag = is10yRedNow
            ? `<span style="color:var(--danger); font-weight:700;">[🔴 美債10Y失控 ${u10Latest.yield.toFixed(2)}% (20日${u10Dy20Txt})：切換零成本領口]</span>`
            : (isDualBearNow
                ? `<span style="color:var(--danger); font-weight:700;">[🔴 雙確認翻空：MA5 ${Math.round(ma5)} &lt; MA21 ${Math.round(ma21)} ＋ ${fCntBadge}]</span>`
                : (isBearNow
                    ? `<span style="color:var(--warning); font-weight:700;">[🟡 均線翻空但${fCntBadge}${fHedge.isHighBpCallHedged ? ` · BP高 ${(fHedge.bpAmt / 100000).toFixed(1)}億` : ' ✅'}：B5 暫緩不追買天價 Put]</span>`
                    : (is10yWarnNow
                        ? `<span style="color:var(--warning); font-weight:700;">[🟡 多頭均線但美債10Y達警戒 ${u10Latest.yield.toFixed(2)}% (20日${u10Dy20Txt})｜盯緊紅線]</span>`
                        : `<span style="color:var(--success); font-weight:700;">[✅ 多頭免避險：MA5 ${Math.round(ma5)} &gt; MA21 ${Math.round(ma21)}｜${fCntBadge}]</span>`)));
        if (hedgeMode === 'b5' || hedgeMode === 'b5_chip') {
            hedgeModeDescEl.innerHTML = `
                <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【${hedgeMode === 'b5_chip' ? 'B5 雙確認鎖' : 'B5 買進價外 2% Put'} ＋ 美債10Y領口】實戰操作 SOP ${statusTag}：</div>
                <div><strong>① 開關一（B5 雙空確認鎖｜8.5年回測 +513%・Sharpe 1.36）：</strong>當 <strong>MA5 &lt; MA21 且 外資雙空（總淨多口數 ≤ 0 且 金額 ≤ 0）</strong> 首次轉紅燈時，立即買進 <strong>${optionContracts} 口</strong> 台指周選價外 2% Put（今日對照：<strong style="color:var(--danger);">[${weeklyPutContract.shortCode}] ${putK2} Put</strong>，${weeklyPutContract.md}結算），並<strong>每週續滾直到紅燈解除</strong>；只要外資口數或金額任一仍為正，暫緩不追買天價 Put。</div>
                <div style="margin-top:4px;"><strong>② 開關二（美債10Y 動態領口｜8.5年冠軍版 +315%）：</strong>只要美債10Y 觸發嚴格紅燈（20日急升 ≥ +40bp、或 ≥ 5.0% 且 20日 ≥ +20bp），<strong>不論均線多空</strong>，直接將賣 Call 調整為 <strong>max(+2%, Delta 0.20)（今日：${callK2Top} Call｜${collarCallTag}）</strong>並買進 <strong>-2% Put（${putK2} Put）</strong>（低波動守 +2% 省保費，高波動退開防軋飛），續滾至紅燈解除！</div>
                <div style="margin-top:4px; color:var(--text-muted); font-size:0.78rem;">📅 <strong>週中翻燈原則：</strong>週中翻紅忍到週三換倉買 Put 最穩、絕不向下重賣舊 Call；持 Put 遇週四～一紅轉綠（距結算≥2天）立即賣回回收殘值。<button type="button" class="cc-ts-sop-btn" style="margin-left:6px;" onclick="openCcSopModal()">📖 完整 SOP</button></div>
            `;
        } else if (hedgeMode === 'b3') {
            hedgeModeDescEl.innerHTML = `
                <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【B3 買進價平 ATM Put】實戰操作 SOP ${statusTag}：</div>
                <div><strong>① 進場條件：</strong>當收盤 <strong>MA5 &lt; MA21</strong> 翻空時，買進 <strong>${optionContracts} 口</strong> 台指周選價平 Put（今日對照：<strong style="color:var(--danger);">[${weeklyPutContract.shortCode}] ${putK0} Put</strong>，${weeklyPutContract.md}結算），提供約 -0.50 Delta 強效保護。</div>
                <div style="margin-top:4px;"><strong>② 出場條件：</strong>一旦收盤 <strong>MA5 &gt; MA21</strong> 重新翻多，立即將 Put 賣出平倉回收殘值。</div>
            `;
        } else if (hedgeMode === 'a1') {
            hedgeModeDescEl.innerHTML = `
                <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【A1 多單減半避險】實戰操作 SOP ${statusTag}：</div>
                <div><strong>① 減碼條件：</strong>不買 Put（免付權利金）。當大盤 <strong>MA5 &lt; MA21</strong> 翻空時，直接將手中期貨與現股多單<strong>平倉賣出一半（降為 50% 部位、保留 50% 現金）</strong>。</div>
                <div style="margin-top:4px;"><strong>② 加碼條件：</strong>當大盤 <strong>MA5 &gt; MA21</strong> 重新站回多頭時，將多單買回恢復 100% 正常水位。</div>
            `;
        } else {
            hedgeModeDescEl.innerHTML = `
                <div style="color:var(--text-main); font-weight:600; margin-bottom:4px;">📋 【不啟用均線避險】實戰操作 SOP：</div>
                <div>不論大盤均線多空，底層多單（期貨/ETF）維持 100% 長抱不減碼、也不買進 Put，純靠每週賣出 Call 收取的權利金緩衝波動。</div>
            `;
        }
    }

    if (adviceHedgeStatus) {
        if (ma5 !== null && ma21 !== null) {
            const isBear = ma5 < ma21;
            const u10WarnInline = is10yWarnNow ? `｜⚠️ 美債10Y ${u10Latest.yield.toFixed(2)}% 逼近紅線` : '';

            if (is10yRedNow) {
                adviceHedgeStatus.innerHTML = `<span style="color:var(--danger); font-weight:700;">🔴 美債10Y 紅燈 (${u10Latest.yield.toFixed(2)}%｜20日${u10Dy20Txt})</span>${inlineTransHtml}
                    <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(239,68,68,0.14); border-left:3px solid var(--danger); padding:5px 8px; border-radius:3px;">
                        🛡️ <strong>動態領口：</strong>改賣 <strong>[${curContract.shortCode}] ${callK2Top}C (${collarCall.pctLabel})</strong> ＋ 買 <strong>${optionContracts}口 [${weeklyPutContract.shortCode}] ${putK2Top}P (-2%)</strong>，續滾至解除。
                    </div>`;
            } else if (isBear) {
                if (hedgeMode === 'b5' || hedgeMode === 'b5_chip') {
                    const putK = putK2Top;
                    if (!fHedge.hasData || fHedge.isBear) {
                        adviceHedgeStatus.innerHTML = `<span style="color:var(--danger); font-weight:700;">🔴 雙翻空 (MA5&lt;MA21 ＋ ${fCntBadge})</span>${inlineTransHtml}
                            <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(239,68,68,0.12); border-left:3px solid var(--danger); padding:5px 8px; border-radius:3px;">
                                🛡️ <strong>買 Put 避險：</strong>加買 <strong>${optionContracts}口 [${weeklyPutContract.shortCode}] ${putK}P (-2%)</strong>（${weeklyPutContract.md}結算），續滾至紅燈解除。${u10WarnInline}
                            </div>`;
                    } else {
                        const hiVolTag = isExpensivePutEnv ? `｜HV20 ${curHv20Pct}% 保費貴勿追` : '';
                        adviceHedgeStatus.innerHTML = `<span style="color:var(--warning); font-weight:700;">🟡 單均線翻空・外資未雙空 (${fCntBadge})</span>${inlineTransHtml}
                            <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(245,158,11,0.10); border-left:3px solid var(--warning); padding:5px 8px; border-radius:3px;">
                                ❌ <strong>暫不買 Put</strong>${hiVolTag}；待外資口數與金額雙負再買 <strong>${optionContracts}口 ${putK}P</strong>。${u10WarnInline}
                            </div>`;
                    }
                } else if (hedgeMode === 'b3') {
                    const putK = putK0Top;
                    adviceHedgeStatus.innerHTML = `<span style="color:var(--danger); font-weight:700;">🔴 均線翻空 (${fCntBadge})</span>${inlineTransHtml}
                        <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(239,68,68,0.1); border-left:3px solid var(--danger); padding:4px 8px; border-radius:3px;">
                            🛡️ <strong>買 ATM Put：</strong>加買 <strong>${optionContracts}口 [${weeklyPutContract.shortCode}] ${putK}P</strong>（${weeklyPutContract.md}結算）。${u10WarnInline}
                        </div>`;
                } else if (hedgeMode === 'a1') {
                    adviceHedgeStatus.innerHTML = `<span style="color:var(--danger); font-weight:700;">🔴 均線翻空</span>${inlineTransHtml}
                        <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(239,68,68,0.1); border-left:3px solid var(--danger); padding:4px 8px; border-radius:3px;">
                            🛡️ <strong>多單減半 50%</strong>（免買 Put），站回 MA5&gt;MA21 買回。${u10WarnInline}
                        </div>`;
                } else {
                    adviceHedgeStatus.innerHTML = `<span style="color:var(--text-muted);">MA5 &lt; MA21（未啟用避險｜${fCntBadge}）</span>${inlineTransHtml}${u10WarnInline}`;
                }
            } else if (is10yWarnNow) {
                adviceHedgeStatus.innerHTML = `<span style="color:var(--warning); font-weight:700;">🟡 多頭・美債10Y 警戒 (${u10Latest.yield.toFixed(2)}%｜20日${u10Dy20Txt})</span>${inlineTransHtml}
                    <div style="margin-top:3px; font-size:0.82rem; color:var(--text); background:rgba(245,158,11,0.10); border-left:3px solid var(--warning); padding:5px 8px; border-radius:3px;">
                        ⏳ <strong>暫不買 Put</strong>；若 10Y 轉紅燈立刻切領口（賣 ${callK2Top}C ＋ 買 ${putK2Top}P）。
                    </div>`;
            } else {
                adviceHedgeStatus.innerHTML = `<span style="color:var(--success); font-weight:600;">🟢 多頭免避險 (MA5&gt;MA21｜${fCntBadge})</span>${inlineTransHtml} <span style="font-size:0.8rem; color:var(--text-muted);">→ 不買 Put，專心賣 Call</span>`;
            }
        } else {
            adviceHedgeStatus.textContent = '數據計算中...';
        }
    }

    // Update Covered Call Topmost At-a-Glance Signal & Recommended Action Banner (Short & Crystal-Clear)
    const ccBanner = document.getElementById('cc-top-signal-banner');
    const ccTransEl = document.getElementById('cc-ts-transition');
    const ccMain = document.getElementById('cc-ts-main');
    const ccSub = document.getElementById('cc-ts-sub');
    const ccPillMa = document.getElementById('cc-ts-pill-ma');
    const ccPillChip = document.getElementById('cc-ts-pill-chip');
    const ccPill10y = document.getElementById('cc-ts-pill-10y');
    const ccPillBp = document.getElementById('cc-ts-pill-bp');
    if (ccBanner && ccMain && ccSub && ma5 !== null && ma21 !== null) {
        const isBearTop = ma5 < ma21;
        const isDualBearTop = isBearTop && (!fHedge.hasData || fHedge.isBear);
        const callShortTxt = `賣 [${curContract.shortCode}] ${optInfo.strike}C × ${optionContracts}口（~${optInfo.premium}點）`;
        const tpBriefTxt = optInfo.premium >= 15 ? `停利：掛 ${tpTargetPts} 點買回` : `停利：抱到 ${curContract.md} 結算`;
        const rollBriefTxt = `轉倉鬧鐘：${touchTriggerPrice.toLocaleString()}`;

        // Transition / Streak Badge
        if (ccTransEl && ccLightMeta) {
            ccTransEl.textContent = ccLightMeta.badgeText;
            ccTransEl.className = `cc-ts-transition ${ccLightMeta.badgeCls}`;
            ccTransEl.title = `目前燈號起算日：${ccLightMeta.changedDate || '--'}（已持續 ${ccLightMeta.streakDays} 個交易日 / 第 ${ccLightMeta.streakWeeks} 週）`;
        } else if (ccTransEl) {
            ccTransEl.className = 'cc-ts-transition hidden';
        }

        // Pill 1: MA Trend
        if (ccPillMa) {
            const maFresh = ccLightMeta && ccLightMeta.maStreak <= 2;
            ccPillMa.textContent = isBearTop
                ? `📉 ${maFresh ? '🆕' : ''}均線空 (${Math.round(ma5)}<${Math.round(ma21)})`
                : `📈 ${maFresh ? '🆕' : ''}均線多 (${Math.round(ma5)}>${Math.round(ma21)})`;
            ccPillMa.className = `cc-ts-pill ${isBearTop ? 'is-red' : 'is-green'}`;
        }
        // Pill 2: Foreign Options Chip
        if (ccPillChip) {
            const chipFresh = ccLightMeta && ccLightMeta.chipStreak <= 2 && ccLightMeta.chipBear !== null;
            if (!fHedge.hasData) {
                ccPillChip.textContent = '👑 外資：--';
                ccPillChip.className = 'cc-ts-pill';
            } else if (fHedge.isBear) {
                ccPillChip.textContent = `🔴 ${chipFresh ? '🆕' : ''}${fCntBadge}`;
                ccPillChip.className = 'cc-ts-pill is-red';
            } else if (fHedge.isHighBpCallHedged) {
                ccPillChip.textContent = `🟡 ${chipFresh ? '🆕' : ''}BP偏重(${fHedge.bpSpRatio.toFixed(1)}x)｜${fCntBadge}`;
                ccPillChip.className = 'cc-ts-pill is-yellow';
            } else {
                ccPillChip.textContent = `👑 ${chipFresh ? '🆕' : ''}${fCntBadge}`;
                ccPillChip.className = 'cc-ts-pill is-green';
            }
        }
        // Pill 3: US 10Y Treasury Yield (^TNX)
        if (ccPill10y) {
            if (!u10Latest) {
                ccPill10y.textContent = '🏦 10Y：--';
                ccPill10y.className = 'cc-ts-pill';
                ccPill10y.title = '尚無美債10Y資料';
            } else {
                const yFresh = ccLightMeta && ccLightMeta.yStreak <= 2 && u10Latest.level !== 'ok';
                if (is10yRedNow) {
                    ccPill10y.textContent = `🏦 ${yFresh ? '🆕' : ''}10Y ${u10Latest.yield.toFixed(2)}% (紅線)`;
                    ccPill10y.className = 'cc-ts-pill is-red';
                } else if (is10yWarnNow) {
                    ccPill10y.textContent = `🏦 ${yFresh ? '🆕' : ''}10Y ${u10Latest.yield.toFixed(2)}% (警戒)`;
                    ccPill10y.className = 'cc-ts-pill is-yellow';
                } else {
                    ccPill10y.textContent = `🏦 10Y ${u10Latest.yield.toFixed(2)}% (${u10Dy20Txt})`;
                    ccPill10y.className = 'cc-ts-pill is-green';
                }
                ccPill10y.title = `美債10Y (${u10Latest.date})：${u10Latest.yield.toFixed(3)}%｜20日 ${u10Dy20Txt}｜超年線 ${u10Over250Txt}｜紅燈門檻：20日≥+40bp 或 ≥5.0%且20日≥+20bp`;
            }
        }

        // Save top banner state so live Mega optimal Sell Call can sync directly into #cc-ts-main/#cc-ts-sub
        window.__ccTopBannerState = {
            optionType, optionContracts, hedgeMode, curContract, weeklyPutContract,
            optInfo, tpTargetPts, touchTriggerPrice,
            is10yRedNow, is10yWarnNow, isBearTop, isDualBearTop, isExpensivePutEnv,
            curHv20Pct, u10Latest, callK2Top, collarCall, putK2Top, putK0Top,
            ccLightMeta, effectiveRow
        };

        // Sync 10Y red state into __ccTargetContext so renderMegaCCCard knows whether Collar mode overrides the +5%/+7% floor
        if (window.__ccTargetContext) {
            window.__ccTargetContext.is10yRed = Boolean(is10yRedNow);
        }

        window.applyCcTopBannerAction = function () {
            const st = window.__ccTopBannerState;
            const bEl = document.getElementById('cc-top-signal-banner');
            const mEl = document.getElementById('cc-ts-main');
            const sEl = document.getElementById('cc-ts-sub');
            const bpEl = document.getElementById('cc-ts-pill-bp');
            if (!st || !bEl || !mEl || !sEl) return;

            const megaBest = (st.optionType === 'taiex' && !st.is10yRedNow && window.__megaBestSellCall && window.__megaBestSellCall.isLive)
                ? window.__megaBestSellCall
                : null;
            const isMegaSkip = Boolean(megaBest && megaBest.skipCall);
            const useStrike = (megaBest && !isMegaSkip) ? megaBest.strike : st.optInfo.strike;
            const usePrem = (megaBest && !isMegaSkip) ? megaBest.bid1 : st.optInfo.premium;
            const useCode = (megaBest && megaBest.shortCode) ? megaBest.shortCode : st.curContract.shortCode;
            const useTp = (megaBest && !isMegaSkip)
                ? Math.max(1, Math.round(megaBest.bid1 * 0.15 * 2) / 2)
                : st.tpTargetPts;
            const useAlarm = (megaBest && !isMegaSkip) ? Math.round(megaBest.strike * 0.998) : st.touchTriggerPrice;

            const callShortTxt = isMegaSkip
                ? `休兵免賣 Call（⚡≥+${megaBest.targetOtmPct}% 僅 ${megaBest.maxSafeBid > 0 ? megaBest.maxSafeBid + '點' : '0點'} < ${megaBest.minSkipBid}點門檻）`
                : (megaBest
                    ? `賣 [${useCode}] ${useStrike}C × ${st.optionContracts}口（⚡兆豐即時 ${usePrem}點）`
                    : `賣 [${useCode}] ${useStrike}C × ${st.optionContracts}口（~${usePrem}點）`);
            const tpBriefTxt = isMegaSkip
                ? '安全區權利金偏薄・本週不賣 Call'
                : (usePrem >= 15 ? `停利：掛 ${useTp} 點買回` : `停利：抱到 ${st.curContract.md} 結算`);
            const rollBriefTxt = isMegaSkip ? '不往近價貼靠' : `轉倉鬧鐘：${useAlarm.toLocaleString()}`;
            const wallBriefTxt = (megaBest && megaBest.callWall)
                ? ((!isMegaSkip && megaBest.wallOk)
                    ? `｜🧱 躲牆後(${megaBest.callWall}${megaBest.wallCm ? '·' + megaBest.wallCm : ''})`
                    : `｜🧱 Call牆 ${megaBest.callWall}${megaBest.wallCm ? '·' + megaBest.wallCm : ''}`)
                : '';

            let topTone = 'tone-green';
            let mainStr = '';
            let subStr = '';
            let bpPillTxt = '🛡️ 不買 Put';
            let bpPillCls = 'cc-ts-pill is-green';

            if (st.is10yRedNow) {
                topTone = 'tone-red';
                mainStr = `🔴 動態領口：賣 [${st.curContract.shortCode}] ${st.callK2Top}C (${st.collarCall.pctLabel}) ＋ 買 [${st.weeklyPutContract.shortCode}] ${st.putK2Top}P × ${st.optionContracts}口`;
                subStr = `美債10Y失控 (${st.u10Latest.yield.toFixed(2)}%)｜每週續滾至紅燈解除｜${rollBriefTxt}`;
                bpPillTxt = `🛡️ 領口 ${st.callK2Top}C＋${st.putK2Top}P`;
                bpPillCls = 'cc-ts-pill is-red';
            } else if (!st.isBearTop && !st.is10yWarnNow) {
                topTone = 'tone-green';
                mainStr = `🟢 抱多單 ＋ ${callShortTxt}｜不買 Put`;
                subStr = `${tpBriefTxt}｜${rollBriefTxt}${wallBriefTxt}｜多頭免避險`;
                bpPillTxt = '🛡️ 不買 Put';
                bpPillCls = 'cc-ts-pill is-green';
            } else if (!st.isBearTop && st.is10yWarnNow) {
                topTone = 'tone-yellow';
                mainStr = `🟡 抱多單 ＋ ${callShortTxt}｜暫不買 Put`;
                subStr = `${tpBriefTxt}｜${rollBriefTxt}${wallBriefTxt}｜美債10Y 達 ${st.u10Latest.yield.toFixed(2)}% 警戒`;
                bpPillTxt = '🛡️ 暫不買 Put';
                bpPillCls = 'cc-ts-pill is-yellow';
            } else if (!st.isDualBearTop && (st.hedgeMode === 'b5' || st.hedgeMode === 'b5_chip' || st.hedgeMode === 'none')) {
                topTone = 'tone-yellow';
                mainStr = `🟡 抱多單 ＋ ${callShortTxt}｜不買 Put`;
                const whyNoPut = st.isExpensivePutEnv
                    ? `高波動 (HV20 ${st.curHv20Pct}%) 不追貴 Put`
                    : '外資未雙空，等口數與金額雙負再買 Put';
                subStr = `${tpBriefTxt}｜${rollBriefTxt}${wallBriefTxt}｜${whyNoPut}`;
                bpPillTxt = '🛡️ 不買 Put';
                bpPillCls = 'cc-ts-pill is-yellow';
            } else if (st.hedgeMode === 'b5' || st.hedgeMode === 'b5_chip') {
                topTone = 'tone-red';
                mainStr = `🔴 ${callShortTxt} ＋ 買 [${st.weeklyPutContract.shortCode}] ${st.putK2Top}P (-2%) × ${st.optionContracts}口`;
                subStr = `雙翻空啟動避險｜${tpBriefTxt}${wallBriefTxt}｜Put 每週續滾至紅燈解除`;
                bpPillTxt = `🛡️ 買 ${st.optionContracts}口 ${st.putK2Top}P`;
                bpPillCls = 'cc-ts-pill is-red';
            } else if (st.hedgeMode === 'b3') {
                topTone = 'tone-red';
                mainStr = `🔴 ${callShortTxt} ＋ 買 [${st.weeklyPutContract.shortCode}] ${st.putK0Top}P (ATM) × ${st.optionContracts}口`;
                subStr = `均線翻空｜${tpBriefTxt}${wallBriefTxt}｜Put 續滾至紅燈解除`;
                bpPillTxt = `🛡️ 買 ${st.optionContracts}口 ${st.putK0Top}P`;
                bpPillCls = 'cc-ts-pill is-red';
            } else if (st.hedgeMode === 'a1') {
                topTone = 'tone-red';
                mainStr = `🔴 多單減半 50% ＋ ${callShortTxt}｜不買 Put`;
                subStr = `均線翻空｜${tpBriefTxt}${wallBriefTxt}｜站回 MA5>MA21 再買回多單`;
                bpPillTxt = '🛡️ 多單減半 50%';
                bpPillCls = 'cc-ts-pill is-yellow';
            } else {
                topTone = 'tone-yellow';
                mainStr = `🟡 僅${callShortTxt}（未啟用避險）`;
                subStr = `${tpBriefTxt}｜${rollBriefTxt}${wallBriefTxt}`;
                bpPillTxt = '🛡️ 未啟用避險';
                bpPillCls = 'cc-ts-pill is-yellow';
            }

            if (st.ccLightMeta && st.ccLightMeta.isFreshFlip && st.effectiveRow && st.effectiveRow.date) {
                const dow = new Date(`${st.effectiveRow.date}T12:00:00`).getDay();
                if (st.ccLightMeta.tone === 'red') {
                    subStr += dow === 3 ? '｜📅 今日週三直接換倉' : '｜📅 週中翻紅：忍到週三再買 Put';
                } else if (st.ccLightMeta.tone === 'green' && st.ccLightMeta.prevTone === 'red') {
                    subStr += (dow === 4 || dow === 5 || dow === 1) ? '｜📅 有 Put 趁早賣回殘值' : '｜📅 臨結算 Put 放歸零';
                }
            }

            bEl.className = `cc-top-signal-banner ${topTone}${st.ccLightMeta && st.ccLightMeta.isFreshFlip ? ' is-fresh-flip' : ''}`;
            mEl.textContent = mainStr;
            sEl.textContent = subStr;
            if (bpEl) {
                bpEl.textContent = bpPillTxt;
                bpEl.className = bpPillCls;
            }
        };

        if (typeof window.rerenderMegaLiveCC === 'function') {
            window.rerenderMegaLiveCC();
        }
        window.applyCcTopBannerAction();
    }

    // Build target allocations via Smart Residual Exposure Sizing
    const targetExposure = portfolioMode === 'delta-neutral'
        ? optionContracts * (1.0 + delta) * multiplier * S_underlying
        : capital;

    const rawEntries = computeSmartAssetQuantities(row, optionType, targetExposure, portfolioMode === 'delta-neutral');
    const totalFuturesMargin = rawEntries.filter(e => e.asset.type === 'futures').reduce((s, e) => s + e.margin, 0);
    const rawSpotCostSum = rawEntries.filter(e => e.asset.type !== 'futures').reduce((s, e) => s + e.rawCost, 0);

    const optionMaintMargin = optionContracts * multiplier * (optInfo.premium + S_underlying * 0.115);
    const totalMaintMargin = totalFuturesMargin + optionMaintMargin;
    const targetRatio = parseFloat(targetMarginRatioInput.value) || 200;

    const minSafeRatio = capitalMode === 'auto-solve' ? (targetRatio / 100.0) : 1.80;
    const minMarginCashRequired = totalMaintMargin > 0 ? (totalMaintMargin * minSafeRatio) : 0;
    const maxSpotBudget = totalMaintMargin > 0 ? Math.max(0, capital - minMarginCashRequired) : capital;
    const spotScale = (totalMaintMargin > 0 && rawSpotCostSum > maxSpotBudget && rawSpotCostSum > 0)
        ? (maxSpotBudget / rawSpotCostSum)
        : 1.0;

    // Render advice table
    adviceAssetsTbody.innerHTML = '';
    let totalSpotCost = 0;
    let totalEffectiveExposure = 0;
    const callExposure = optionContracts * multiplier * S_underlying;

    rawEntries.forEach(entry => {
        const { asset, weightPct, price, beta } = entry;
        let qtyText, valText, betaText, weightText;
        if (asset.type === 'futures') {
            totalEffectiveExposure += entry.effectiveExposure;
            qtyText = `${entry.qty} 口`;
            valText = `保證金 ${Math.round(entry.margin).toLocaleString()}`;
            betaText = `β 1.00`;
            weightText = `${weightPct.toFixed(0)}%`;
        } else {
            const finalQty = Math.round(entry.rawQty * spotScale);
            const cost = Math.round(finalQty * price);
            totalSpotCost += cost;
            totalEffectiveExposure += finalQty * price * beta;
            qtyText = `${finalQty.toLocaleString()} 股`;
            valText = `${cost.toLocaleString()} TWD`;
            betaText = `β ${beta.toFixed(2)}`;
            weightText = spotScale < 0.98
                ? `${weightPct.toFixed(0)}% <span title="為保護期貨維持率 ≥ 180%，已自動限縮現股資金佔用" style="color:var(--warning); font-size:0.7rem;">(🛡️保維持率)</span>`
                : `${weightPct.toFixed(0)}%`;
        }
        const bc = asset.type === 'futures' ? 'futures' : asset.type === 'etf' ? 'etf' : 'stock';
        const bl = asset.type === 'futures' ? '期貨' : asset.type === 'etf' ? 'ETF' : '股票';
        const betaColor = beta < 0.7 ? 'var(--warning)' : beta < 0.9 ? 'var(--accent)' : 'var(--success)';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${asset.symbol} <span class="asset-badge ${bc}" style="font-size:0.63rem">${bl}</span> ${asset.name.substring(0, 10)}</td>
            <td>${weightText}</td>
            <td class="bold-val">${qtyText}</td>
            <td style="color:${asset.type === 'futures' ? 'var(--text-muted)' : 'inherit'}">${valText}</td>
            <td style="font-size:0.8rem; color:${betaColor}; font-weight:600;">${betaText}</td>`;
        adviceAssetsTbody.appendChild(tr);
    });

    // Beta-adjusted coverage ratio row
    const coverageRatio = callExposure > 0 ? (totalEffectiveExposure / callExposure) * 100 : 0;
    const coverageColor = coverageRatio < 80 ? 'var(--danger)' : coverageRatio < 100 ? 'var(--warning)' : 'var(--success)';
    const coverageIcon = coverageRatio < 80 ? '🔴' : coverageRatio < 100 ? '⚠️' : '✅';
    const coverageTr = document.createElement('tr');
    coverageTr.style.cssText = 'background: rgba(0,0,0,0.15); border-top: 1px solid var(--border);';
    coverageTr.innerHTML = `
        <td colspan="4" style="font-size:0.78rem; color:var(--text-muted); padding:5px 8px;">
            ${coverageIcon} Beta 加權有效覆蓋率：
            <strong style="color:${coverageColor}; font-size:0.9rem;">${coverageRatio.toFixed(1)}%</strong>
            <span style="color:var(--text-muted); margin-left:6px;">(多單有效曝險 ${Math.round(totalEffectiveExposure).toLocaleString()} / Call 名義曝險 ${Math.round(callExposure).toLocaleString()} TWD)</span>
        </td>
        <td></td>`;
    adviceAssetsTbody.appendChild(coverageTr);

    // 修正：扣除實際花費的現股成本 (totalSpotCost)，而非未除 Beta 的名義曝險
    const cashValue = Math.max(0, capital - totalSpotCost);
    const targetMarginAmount = Math.round(totalMaintMargin * targetRatio / 100);

    if (totalMaintMargin > 0) {
        const ratio = (cashValue / totalMaintMargin) * 100;
        adviceMarginRatio.textContent = `${ratio.toFixed(0)}%`;
        adviceMarginRatio.style.color = ratio < 130 ? 'var(--danger)' : ratio < 175 ? 'var(--warning)' : 'var(--success)';
    } else {
        adviceMarginRatio.textContent = '--%';
        adviceMarginRatio.style.color = 'var(--text-muted)';
    }

    const avTM = document.getElementById('advice-val-total-margin');
    const avTgtM = document.getElementById('advice-val-target-margin');
    if (avTM) avTM.textContent = `${Math.round(totalMaintMargin).toLocaleString()} TWD`;
    if (avTgtM) avTgtM.textContent = `${targetMarginAmount.toLocaleString()} TWD`;

    // Clear summary boxes
    const elSpot = document.getElementById('advice-summary-spot');
    const elMargin = document.getElementById('advice-summary-margin');
    if (elSpot) elSpot.textContent = `${totalSpotCost.toLocaleString()} TWD`;
    if (elMargin) elMargin.textContent = `${Math.max(targetMarginAmount, Math.round(cashValue)).toLocaleString()} TWD`;

    const aqo = document.getElementById('advice-qty-options');
    if (aqo) aqo.textContent = `${optionContracts} 口`;
}

// ─────────────────────────────────────────────
// BACKTEST CORE (WITH REALISTIC FRICTION, MONTHLY FUTURES ROLLOVER & SMART OPTION DEFENSE)
// ─────────────────────────────────────────────
function runBacktest() {
    if (rawData.length === 0) return;
    if (getTotalWeight() !== 100) return;

    const startIdx = parseInt(startSelect.value);
    const endIdx = parseInt(endSelect.value);
    if (startIdx >= endIdx) { alert("開始日期必須早於結束日期！"); return; }

    const optionType = optionTypeSelect.value;
    const optionCycle = optionCycleSelect.value;
    const strikeRule = strikeRuleSelect.value;
    const portfolioMode = portfolioModeSelect.value;
    const capitalMode = capitalModeSelect.value;

    let initialCapital = parseFloat(capitalInput.value) || 1000000;
    if (capitalMode === 'auto-solve') {
        initialCapital = solveRequiredCapital(rawData[startIdx], optionType, optionCycle, strikeRule, portfolioMode);
        capitalInput.value = initialCapital;
    }
    const optionContracts = Math.max(1, parseInt(optionContractsInput.value) || 1);
    const hedgeMode = hedgeModeSelect ? hedgeModeSelect.value : 'b5';
    const rollDefenseMode = rollDefenseModeSelect ? rollDefenseModeSelect.value : 'smart_both';

    const positions = selectedAssets.map(() => ({ qty: 0, entryPrice: 0 }));
    let cash = initialCapital;
    let activeOption = null;
    let optionCooldownUntil = null;
    let activePut = null;
    let currentScaleMultiplier = 1.0;
    let putNetProfitTotal = 0;
    let totalFrictionCost = 0;
    let earlyTakeProfitCount = 0, rollUpCount = 0, futuresMonthlyRollCount = 0;
    const strategyEquity = [], taiexEquity = [], tsmcEquity = [], dates = [];
    let marginCalls = 0, liquidations = 0, isBankrupt = false;
    let optionCyclesCount = 0, optionWinsCount = 0, totalPremiumIncome = 0, totalCallSettlement = 0;

    const initialTaiex = rawData[startIdx].taiex;
    const multiplier = optionType === 'taiex' ? 50 : 2000;
    let nextMonthlyFuturesExpiry = getNextMonthlyExpiryDate(rawData[startIdx].date);

    // Friction Helpers (手續費、稅、期貨換月滑價、選擇權價差損耗)
    const calcSpotFriction = (tradeVal, isSell, isEtf) => {
        if (tradeVal <= 0) return 0;
        const comm = Math.max(20, tradeVal * 0.001425 * 0.6); // 6折手續費
        const tax = isSell ? tradeVal * (isEtf ? 0.001 : 0.003) : 0; // ETF證交稅0.1%, 股票0.3%
        return comm + tax;
    };
    const calcFuturesFriction = (notionalVal, qty, isRollover = false) => {
        if (qty <= 0 || notionalVal <= 0) return 0;
        const legs = isRollover ? 2 : 1; // 換月轉倉需平倉近月+建倉遠月(雙邊)
        const comm = qty * 40 * legs;
        const tax = notionalVal * 0.00002 * legs; // 期交稅十萬分之2
        const slippage = notionalVal * (isRollover ? 0.00035 : 0.00015); // 換月逆價差與買賣價差滑價
        return comm + tax + slippage;
    };
    const calcOptionFriction = (premiumPts, mult, contracts, includeSlip = true) => {
        if (contracts <= 0) return 0;
        const comm = contracts * 25;
        const tax = Math.max(0, premiumPts) * mult * contracts * 0.001; // 選擇權期交稅千分之1
        const slip = includeSlip ? (0.5 * mult * contracts) : 0; // 買賣價差滑價約0.5點
        return comm + tax + slip;
    };

    for (let i = startIdx; i <= endIdx; i++) {
        const row = rawData[i];
        const dateStr = row.date;
        dates.push(dateStr);
        const price_taiex = row.taiex;
        const price_tsmc = row.tsmc;
        const currentUnderlyingPrice = optionType === 'taiex' ? price_taiex : price_tsmc;

        if (isBankrupt) {
            positions.forEach(p => { p.qty = 0; });
            cash = 0; activeOption = null;
            strategyEquity.push(0);
            taiexEquity.push(initialCapital * (price_taiex / initialTaiex));
            let portfolioPnLSum = 0;
            selectedAssets.forEach((asset) => {
                const startPrice = getAssetPrice(asset, rawData[startIdx]) || 1;
                const curPrice = getAssetPrice(asset, row) || getAssetPrice(asset, rawData[Math.max(0, i - 1)]) || startPrice;
                const assetReturn = (curPrice - startPrice) / startPrice;
                portfolioPnLSum += assetReturn * (asset.weight / 100.0);
            });
            tsmcEquity.push(initialCapital * (1.0 + portfolioPnLSum));
            continue;
        }

        // 1. Normal Option Expiration / End-of-Backtest Settlement
        if (activeOption && (dateStr >= activeOption.expiry_date || i === endIdx)) {
            let buybackPts = 0;
            if (dateStr >= activeOption.expiry_date) {
                buybackPts = Math.max(0, currentUnderlyingPrice - activeOption.strike);
            } else {
                const T = Math.max(0, (new Date(activeOption.expiry_date) - new Date(dateStr)) / (1000 * 60 * 60 * 24)) / 365.0;
                const vol = optionType === 'taiex' ? row.taiex_vol : row.tsmc_vol;
                buybackPts = blackScholesCall(currentUnderlyingPrice, activeOption.strike, T, 0.015, vol);
            }
            const buyback = buybackPts * multiplier * optionContracts;
            const settleFee = buybackPts > 0 ? calcOptionFriction(buybackPts, multiplier, optionContracts, i !== endIdx) : 0;
            cash -= (buyback + settleFee);
            totalCallSettlement += buyback;
            totalFrictionCost += settleFee;
            const cyclePnL = activeOption.premium * multiplier * optionContracts - buyback - settleFee;
            if (cyclePnL > 0) optionWinsCount++;
            optionCyclesCount++;
            activeOption = null;
            optionCooldownUntil = null;
        }

        // 1.05 Mid-Cycle Smart Option Management (85% Early Take-Profit & Defensive Roll Up)
        if (activeOption && dateStr < activeOption.expiry_date && i < endIdx) {
            const remDays = Math.max(0.1, (new Date(activeOption.expiry_date) - new Date(dateStr)) / (1000 * 60 * 60 * 24));
            const T = remDays / 365.0;
            const vol = optionType === 'taiex' ? row.taiex_vol : row.tsmc_vol;
            const curCallPts = blackScholesCall(currentUnderlyingPrice, activeOption.strike, T, 0.015, vol);

            // (A) 85% Early Take-Profit (當初始權利金 >= 15 點且殘值跌破 15% 即獲利達 85% 時提前買回，釋放保證金；小點數遠價外則直接放到結算歸零免手續費)
            const canTakeProfit = (rollDefenseMode === 'smart_both' || rollDefenseMode === 'take_profit');
            if (canTakeProfit && activeOption.premium >= 15.0 && curCallPts <= activeOption.premium * 0.15) {
                const buyback = curCallPts * multiplier * optionContracts;
                const closeFee = calcOptionFriction(curCallPts, multiplier, optionContracts, true);
                cash -= (buyback + closeFee);
                totalCallSettlement += buyback;
                totalFrictionCost += closeFee;
                optionWinsCount++;
                optionCyclesCount++;
                earlyTakeProfitCount++;
                optionCooldownUntil = activeOption.expiry_date; // 等原定結算日再賣下一期，跌市期間完全釋放保證金
                activeOption = null;
            }
            // (B) Defensive Roll Up & Out (大盤急漲觸碰履約價時，提前平倉並向上轉倉拉高天花板)
            else if ((rollDefenseMode === 'smart_both' || rollDefenseMode === 'roll_up') && !activeOption.hasRolledUp) {
                if (currentUnderlyingPrice >= activeOption.strike * 0.998) {
                    const buyback = curCallPts * multiplier * optionContracts;
                    const closeFee = calcOptionFriction(curCallPts, multiplier, optionContracts, true);
                    cash -= (buyback + closeFee);
                    totalCallSettlement += buyback;
                    totalFrictionCost += closeFee;
                    if (activeOption.premium * multiplier * optionContracts - buyback - closeFee > 0) optionWinsCount++;
                    optionCyclesCount++;
                    rollUpCount++;

                    // Roll to dynamic DTE & volatility safe OTM strike (and next cycle expiry if <= 2.5 days left)
                    let newExpiry = activeOption.expiry_date;
                    if (remDays <= 2.5) {
                        newExpiry = optionCycle === 'weekly' ? getNextWeeklyExpiryDate(activeOption.expiry_date) : getNextMonthlyExpiryDate(activeOption.expiry_date);
                    }
                    const newDte = Math.max(2.0, (new Date(newExpiry) - new Date(dateStr)) / (1000 * 60 * 60 * 24));
                    const btRollVol = Math.max(0.10, vol || 0.20);
                    const btZ = btRollVol >= 0.30 ? 1.405 : 1.2816;
                    const maxCapPct = remDays <= 2.5 ? (optionCycle === 'weekly' ? 7.5 : 12.0) : (optionCycle === 'weekly' ? 5.0 : 8.0);
                    const minFloorPct = remDays <= 2.5 ? 3.0 : 1.5;
                    const dynRollPct = Math.min(maxCapPct, Math.max(minFloorPct, btZ * btRollVol * Math.sqrt(newDte / 365.0) * 100.0));
                    const stepUnit = optionType === 'taiex' ? 100 : 10;
                    const minStep = optionType === 'taiex' ? (remDays <= 2.5 ? 500 : 300) : 20;
                    const dynStrike = Math.round((activeOption.strike * (1 + dynRollPct / 100.0)) / stepUnit) * stepUnit;
                    const newStrike = Math.max(dynStrike, activeOption.strike + minStep);
                    const newT = newDte / 365.0;
                    const newPrem = Math.max(blackScholesCall(currentUnderlyingPrice, newStrike, newT, 0.015, btRollVol), optionCycle === 'weekly' ? 5.0 : 12.0);
                    const openFee = calcOptionFriction(newPrem, multiplier, optionContracts, true);
                    cash += (newPrem * multiplier * optionContracts - openFee);
                    totalPremiumIncome += newPrem * multiplier * optionContracts;
                    totalFrictionCost += openFee;
                    activeOption = {
                        strike: newStrike,
                        premium: newPrem,
                        expiry_date: newExpiry,
                        hasRolledUp: true
                    };
                }
            }
        }

        // Check MA5 vs MA21 + Foreign Net OI lock + US 10Y Strict Red Light (using i - 1 to prevent look-ahead bias)
        let isBearSignal = false;
        let isForeignBearSignal = true;
        let is10yRedSignal = false;
        if (i > startIdx) {
            const m5 = getTaiexMA(rawData, i - 1, 5);
            const m21 = getTaiexMA(rawData, i - 1, 21);
            if (m5 !== null && m21 !== null && m5 < m21) {
                isBearSignal = true;
            }
            const prevInst = rawData[i - 1] && rawData[i - 1].institutional_options;
            if (prevInst) {
                const hasCnt = prevInst.foreign_bp_cnt != null && prevInst.foreign_sp_cnt != null && prevInst.foreign_bc_cnt != null && prevInst.foreign_sc_cnt != null;
                const fNetAmt = ((prevInst.foreign_sp_amt || 0) - (prevInst.foreign_bp_amt || 0)) + ((prevInst.foreign_bc_amt || 0) - (prevInst.foreign_sc_amt || 0));
                const fNetCnt = hasCnt
                    ? ((prevInst.foreign_sp_cnt - prevInst.foreign_bp_cnt) + (prevInst.foreign_bc_cnt - prevInst.foreign_sc_cnt))
                    : null;
                // B5 Dual-Bear Lock (口數 <= 0 且 金額 <= 0)
                isForeignBearSignal = hasCnt ? (fNetCnt <= 0 && fNetAmt <= 0) : (fNetAmt <= 0);
            }
            const prev10y = rawData[i - 1] && rawData[i - 1].us10y;
            if (prev10y && (prev10y.alarm || prev10y.level === 'red')) {
                is10yRedSignal = true;
            }
        }
        const isDualBearSignal = isBearSignal && isForeignBearSignal;
        const isPutHedgeSignal = (hedgeMode === 'b5' || hedgeMode === 'b5_chip')
            ? (isDualBearSignal || is10yRedSignal)
            : (hedgeMode === 'b3' ? isBearSignal : false);

        // 1.1 Put expiration / close-out
        if (activePut && (dateStr >= activePut.expiry_date || i === endIdx)) {
            const payoffPts = Math.max(0, activePut.strike - price_taiex);
            const payoff = payoffPts * 50 * activePut.contracts;
            const putSettleFee = payoffPts > 0 ? calcOptionFriction(payoffPts, 50, activePut.contracts, false) : 0;
            cash += (payoff - putSettleFee);
            putNetProfitTotal += (payoff - putSettleFee);
            totalFrictionCost += putSettleFee;
            activePut = null;
        }

        // 1.2 Monthly Futures Rollover (每月第三個週三結算換月，扣除雙邊轉倉滑價與期交稅)
        if (i > startIdx && dateStr >= nextMonthlyFuturesExpiry && i < endIdx) {
            let anyFuturesRolled = false;
            selectedAssets.forEach((asset, ai) => {
                const pos = positions[ai];
                const price = getAssetPrice(asset, row);
                if (asset.type === 'futures' && pos.qty > 0 && price) {
                    cash += pos.qty * asset.contractMultiplier * (price - pos.entryPrice);
                    pos.entryPrice = price;
                    const rollFee = calcFuturesFriction(pos.qty * asset.contractMultiplier * price, pos.qty, true);
                    cash -= rollFee;
                    totalFrictionCost += rollFee;
                    anyFuturesRolled = true;
                }
            });
            if (anyFuturesRolled) futuresMonthlyRollCount++;
            nextMonthlyFuturesExpiry = getNextMonthlyExpiryDate(dateStr);
        }

        // Target scale for A1 (reduce spot)
        let targetScale = (hedgeMode === 'a1' && isBearSignal) ? 0.5 : 1.0;

        // 2. Open New Short Call on Scheduled Roll Day
        const canOpenNewOption = (activeOption === null && (!optionCooldownUntil || dateStr >= optionCooldownUntil) && i < endIdx);
        let currentDelta = 0.20;
        const smartAtBar = strikeRule === 'AUTO_OTM' ? getSmartAutoOtmDecision(i) : null;
        if (strikeRule === 'AUTO_OTM') {
            currentDelta = getCustomOtmOption(row, optionType, optionCycle, smartAtBar.pct).delta;
        } else if (strikeRule === 'CUSTOM_OTM') {
            const customOtmPct = parseFloat(customOtmValueInput.value) || 0;
            currentDelta = getCustomOtmOption(row, optionType, optionCycle, customOtmPct).delta;
        } else {
            currentDelta = estimateDelta(strikeRule);
        }

        if (canOpenNewOption) {
            let optInfo;
            if ((hedgeMode === 'b5' || hedgeMode === 'b5_chip') && is10yRedSignal && optionType === 'taiex') {
                // 10Y 紅燈切換動態領口 Call：clamp(Delta 0.20, +2%, +4.5%)
                const hvCollar = Math.max(0.10, row.taiex_vol || 0.20);
                const d20Pct = (Math.exp(0.84162123 * hvCollar * Math.sqrt(7 / 365.0)) - 1) * 100.0;
                const collarPct = Math.min(4.5, Math.max(2.0, d20Pct));
                optInfo = getCustomOtmOption(row, optionType, optionCycle, collarPct);
            } else if (strikeRule === 'AUTO_OTM') {
                optInfo = getCustomOtmOption(row, optionType, optionCycle, smartAtBar.pct);
            } else if (strikeRule === 'CUSTOM_OTM') {
                const customOtmPct = parseFloat(customOtmValueInput.value) || 0;
                optInfo = getCustomOtmOption(row, optionType, optionCycle, customOtmPct);
            } else {
                optInfo = row.options[optionType][optionCycle][strikeRule];
            }
            const openFee = calcOptionFriction(optInfo.premium, multiplier, optionContracts, true);
            activeOption = {
                strike: optInfo.strike,
                premium: optInfo.premium,
                expiry_date: optionCycle === 'weekly' ? getNextWeeklyExpiryDate(dateStr) : getNextMonthlyExpiryDate(dateStr),
                hasRolledUp: false
            };
            optionCooldownUntil = null;
            cash += (activeOption.premium * multiplier * optionContracts - openFee);
            totalPremiumIncome += activeOption.premium * multiplier * optionContracts;
            totalFrictionCost += openFee;
        }

        // 2.05 Allocate / Adjust Underlying Positions (僅在初始建倉或 A1 避險比例切換時調整，現貨買進後長抱不每週洗盤)
        const needPositionAdjust = (i === startIdx || targetScale !== currentScaleMultiplier);
        if (needPositionAdjust && i < endIdx) {
            // Calculate current total equity before resizing
            let curAssetVal = 0;
            selectedAssets.forEach((asset, ai) => {
                const pos = positions[ai];
                const price = getAssetPrice(asset, row);
                if (pos.qty > 0 && price !== null) {
                    if (asset.type === 'futures') curAssetVal += pos.qty * asset.contractMultiplier * (price - pos.entryPrice);
                    else curAssetVal += pos.qty * price;
                }
            });
            const totalEquity = cash + curAssetVal;

            // (A) 使用智慧殘餘曝險分配計算期貨與現股目標數量
            let curFuturesMarginReq = 0;
            const baseTargetExp = (portfolioMode === 'delta-neutral'
                ? optionContracts * (1.0 + currentDelta) * multiplier * currentUnderlyingPrice
                : totalEquity) * targetScale;
            const smartEntries = computeSmartAssetQuantities(row, optionType, baseTargetExp, portfolioMode === 'delta-neutral');

            smartEntries.forEach(entry => {
                const { idx: ai, asset, price, qty: newQty } = entry;
                if (asset.type !== 'futures' || !price) return;
                const pos = positions[ai];
                if (pos.qty > 0) {
                    cash += pos.qty * asset.contractMultiplier * (price - pos.entryPrice);
                }
                const contractVal = price * asset.contractMultiplier;
                const finalQty = targetScale > 0 ? newQty : 0;
                const diffQty = Math.abs(finalQty - pos.qty);
                if (diffQty > 0) {
                    const fFee = calcFuturesFriction(diffQty * contractVal, diffQty, false);
                    cash -= fFee;
                    totalFrictionCost += fFee;
                }
                pos.qty = finalQty;
                pos.entryPrice = price;
                curFuturesMarginReq += finalQty * contractVal * asset.marginRate;
            });

            // (B) 配置現股/ETF 部位，啟動「維持率安全鎖」(保留至少 180% 期貨+選擇權保證金現金)
            const estOptionMargin = optionContracts * multiplier * currentUnderlyingPrice * 0.12;
            const totalReqMargin = curFuturesMarginReq + estOptionMargin;
            const maxSpotCashBudget = totalReqMargin > 0 ? Math.max(0, totalEquity - totalReqMargin * 1.80) : totalEquity * 0.95;

            const desiredSpotQtys = [];
            let rawSpotCostTotal = 0;
            smartEntries.forEach(entry => {
                const { idx: ai, asset, rawQty, rawCost } = entry;
                if (asset.type === 'futures') return;
                desiredSpotQtys[ai] = rawQty;
                rawSpotCostTotal += rawCost;
            });

            const btSpotScale = (totalReqMargin > 0 && rawSpotCostTotal > maxSpotCashBudget && rawSpotCostTotal > 0)
                ? (maxSpotCashBudget / rawSpotCostTotal)
                : 1.0;

            selectedAssets.forEach((asset, ai) => {
                if (asset.type === 'futures') return;
                const pos = positions[ai];
                const price = getAssetPrice(asset, row);
                if (!price) return;
                const newQty = Math.floor((desiredSpotQtys[ai] || 0) * btSpotScale);
                const diffShares = newQty - pos.qty;
                if (diffShares > 0) {
                    const buyVal = diffShares * price;
                    const sFee = calcSpotFriction(buyVal, false, asset.type === 'etf');
                    cash -= (buyVal + sFee);
                    totalFrictionCost += sFee;
                } else if (diffShares < 0) {
                    const sellVal = Math.abs(diffShares) * price;
                    const sFee = calcSpotFriction(sellVal, true, asset.type === 'etf');
                    cash += (sellVal - sFee);
                    totalFrictionCost += sFee;
                }
                pos.qty = newQty;
                pos.entryPrice = price;
            });
            currentScaleMultiplier = targetScale;
        }

        // 2.1 Put Hedging Overlay (冠軍雙開關：週三換倉買 -2% Put ＋ 週中紅轉綠距結算 ≥2 天提早賣回殘值)
        if ((hedgeMode === 'b5' || hedgeMode === 'b5_chip' || hedgeMode === 'b3') && i < endIdx) {
            if (isPutHedgeSignal && !activePut && (canOpenNewOption || i === startIdx)) {
                const putKRate = (hedgeMode === 'b5' || hedgeMode === 'b5_chip') ? 0.98 : 1.0;
                const putStrike = Math.round(price_taiex * putKRate / 100) * 100;
                const putExpiryDate = getNextWeeklyExpiryDate(dateStr);
                const T_put = Math.max((new Date(putExpiryDate) - new Date(dateStr)) / (1000 * 60 * 60 * 24), 0.1) / 365.0;
                const vol_taiex = row.taiex_vol || 0.20;
                const putEstPremium = Math.max(blackScholesPut(price_taiex, putStrike, T_put, 0.015, vol_taiex), 0.5);

                const putQty = optionContracts;
                const putCost = putEstPremium * 50 * putQty;
                const putFee = calcOptionFriction(putEstPremium, 50, putQty, true);
                cash -= (putCost + putFee);
                putNetProfitTotal -= (putCost + putFee);
                totalFrictionCost += putFee;
                activePut = {
                    strike: putStrike,
                    premium: putEstPremium,
                    expiry_date: putExpiryDate,
                    contracts: putQty
                };
            } else if (!isPutHedgeSignal && !isBearSignal && activePut) {
                const todayDate = new Date(dateStr);
                const expDate = new Date(activePut.expiry_date);
                const remPutDays = (expDate - todayDate) / (1000 * 60 * 60 * 24);
                if (remPutDays >= 1.5) {
                    const T_put = remPutDays / 365.0;
                    const vol_taiex = row.taiex_vol || 0.20;
                    const putCurVal = blackScholesPut(price_taiex, activePut.strike, T_put, 0.015, vol_taiex);
                    const closeVal = putCurVal * 50 * activePut.contracts;
                    const putCloseFee = calcOptionFriction(putCurVal, 50, activePut.contracts, true);
                    cash += (closeVal - putCloseFee);
                    putNetProfitTotal += (closeVal - putCloseFee);
                    totalFrictionCost += putCloseFee;
                    activePut = null;
                }
            }
        }

        // 3. Daily MTM
        let dailyAssetValue = 0, totalFuturesMarginReq = 0;
        selectedAssets.forEach((asset, ai) => {
            const pos = positions[ai];
            const price = getAssetPrice(asset, row) || getAssetPrice(asset, rawData[Math.max(0, i - 1)]);
            if (!price) return;
            if (asset.type === 'futures') {
                dailyAssetValue += pos.qty * asset.contractMultiplier * (price - pos.entryPrice);
                totalFuturesMarginReq += pos.qty * asset.contractMultiplier * price * asset.marginRate;
            } else {
                dailyAssetValue += pos.qty * price;
            }
        });

        let optionLiability = 0;
        if (activeOption) {
            const todayDate = new Date(dateStr);
            const expiryDate = new Date(activeOption.expiry_date);
            const T = Math.max(0, (expiryDate - todayDate) / (1000 * 60 * 60 * 24)) / 365.0;
            const vol = optionType === 'taiex' ? row.taiex_vol : row.tsmc_vol;
            const currentPremium = blackScholesCall(currentUnderlyingPrice, activeOption.strike, T, 0.015, vol);
            optionLiability = currentPremium * multiplier * optionContracts;
        }

        let putAssetValue = 0;
        if (activePut) {
            const todayDate = new Date(dateStr);
            const expDate = new Date(activePut.expiry_date);
            const T_put = Math.max(0, (expDate - todayDate) / (1000 * 60 * 60 * 24)) / 365.0;
            const vol_taiex = row.taiex_vol || 0.20;
            const putCurVal = blackScholesPut(price_taiex, activePut.strike, T_put, 0.015, vol_taiex);
            putAssetValue = putCurVal * 50 * activePut.contracts;
        }

        const dailyEquity = cash + dailyAssetValue - optionLiability + putAssetValue;
        strategyEquity.push(dailyEquity);
        taiexEquity.push(initialCapital * (price_taiex / initialTaiex));
        let portfolioPnLSum = 0;
        selectedAssets.forEach((asset) => {
            const startPrice = getAssetPrice(asset, rawData[startIdx]) || 1;
            const curPrice = getAssetPrice(asset, row) || getAssetPrice(asset, rawData[Math.max(0, i - 1)]) || startPrice;
            const assetReturn = (curPrice - startPrice) / startPrice;
            portfolioPnLSum += assetReturn * (asset.weight / 100.0);
        });
        tsmcEquity.push(initialCapital * (1.0 + portfolioPnLSum));

        // 4. Margin call check (Option margin is 0 when activeOption is closed early via 85% take-profit!)
        const optionMargin = activeOption ? (optionLiability + optionContracts * multiplier * currentUnderlyingPrice * 0.115) : 0;
        const totalReqMargin = totalFuturesMarginReq + optionMargin;
        const freeCash = cash + (dailyAssetValue - selectedAssets.reduce((s, a, ai) => {
            if (a.type !== 'futures') { const p = getAssetPrice(a, row) || 0; return s + positions[ai].qty * p; }
            return s;
        }, 0));

        if (totalReqMargin > 0 && freeCash < totalReqMargin) {
            marginCalls++;
            if (freeCash < 0.25 * totalReqMargin && (positions.some(p => p.qty > 0) || activeOption)) {
                liquidations++;
                selectedAssets.forEach((asset, ai) => {
                    if (asset.type === 'futures' && positions[ai].qty > 0) {
                        const p = getAssetPrice(asset, row) || 0;
                        cash += positions[ai].qty * asset.contractMultiplier * (p - positions[ai].entryPrice);
                        positions[ai].qty = 0;
                    }
                });
                cash -= optionLiability;
                cash -= totalReqMargin * 0.05;
                activeOption = null;
                const spotVal = selectedAssets.reduce((s, a, ai) => {
                    if (a.type !== 'futures') { const p = getAssetPrice(a, row) || 0; return s + positions[ai].qty * p; }
                    return s;
                }, 0);
                const postLiq = Math.max(0, cash + spotVal);
                if (postLiq <= 0) { isBankrupt = true; cash = 0; positions.forEach(p => { p.qty = 0; }); }
                strategyEquity[strategyEquity.length - 1] = postLiq;
            }
        }

        if (!isBankrupt && strategyEquity[strategyEquity.length - 1] <= 0) {
            isBankrupt = true;
            strategyEquity[strategyEquity.length - 1] = 0;
            cash = 0; positions.forEach(p => { p.qty = 0; }); activeOption = null;
        }
    }

    // ─── Metrics ───
    const finalEquity = strategyEquity[strategyEquity.length - 1];
    const totalReturnVal = (finalEquity - initialCapital) / initialCapital;
    const dayCount = strategyEquity.length;
    const annRet = Math.pow(Math.max(finalEquity, 1) / initialCapital, 365 / (dayCount * (365 / 252))) - 1;
    const taiexReturnVal = (taiexEquity[taiexEquity.length - 1] - initialCapital) / initialCapital;

    let maxDrawdownVal = 0, peak = 0;
    strategyEquity.forEach(v => { if (v > peak) peak = v; const dd = peak > 0 ? (v - peak) / peak : 0; if (dd < maxDrawdownVal) maxDrawdownVal = dd; });

    const dailyReturns = strategyEquity.slice(1).map((v, k) => { const prev = strategyEquity[k]; return prev <= 0 ? 0 : (v - prev) / prev; });
    const meanRet = dailyReturns.reduce((a, b) => a + b, 0) / Math.max(dailyReturns.length, 1);
    const annVol = Math.sqrt(dailyReturns.reduce((s, v) => s + Math.pow(v - meanRet, 2), 0) / Math.max(dailyReturns.length, 1)) * Math.sqrt(252);
    const sharpeVal = annVol > 0 ? (annRet - 0.015) / annVol : 0;

    const fmtSigned = (n) => `${n >= 0 ? '+' : '-'}${Math.abs(Math.round(n)).toLocaleString()}`;
    const totalNetPnL = Math.round(finalEquity - initialCapital);
    const callGrossVal = Math.round(totalPremiumIncome);
    const callSettleVal = Math.round(totalCallSettlement);
    const callNetVal = callGrossVal - callSettleVal;
    const putNetVal = Math.round(putNetProfitTotal);
    const frictionVal = Math.round(totalFrictionCost);
    const longAssetGrossPnL = totalNetPnL - callNetVal - putNetVal + frictionVal;
    const optionsTotalNetPnL = callNetVal + putNetVal;

    const returnSpan = document.getElementById('metric-total-return');
    returnSpan.textContent = `${totalReturnVal >= 0 ? '+' : ''}${(totalReturnVal * 100).toFixed(2)}%`;
    returnSpan.className = `metric-value ${totalReturnVal >= 0 ? 'positive' : 'negative'}`;

    let totalPnlHtml = `<div style="margin-top:2px; line-height:1.55;">` +
        `<div><strong>總淨損益：</strong><strong style="color:${totalNetPnL >= 0 ? 'var(--success)' : 'var(--danger)'}">${fmtSigned(totalNetPnL)} TWD</strong> &nbsp;|&nbsp; 大盤同期: ${taiexReturnVal >= 0 ? '+' : ''}${(taiexReturnVal * 100).toFixed(2)}%</div>` +
        `<div style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">` +
        `明細 ＝ 多單 <span style="color:${longAssetGrossPnL >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:600;">${fmtSigned(longAssetGrossPnL)}</span>` +
        ` ＋ Call淨損益 <span style="color:${callNetVal >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:600;">${fmtSigned(callNetVal)}</span>`;
    if (hedgeMode === 'b5' || hedgeMode === 'b5_chip' || hedgeMode === 'b3') {
        totalPnlHtml += ` ＋ Put避險 <span style="color:${putNetVal >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:600;">${fmtSigned(putNetVal)}</span>`;
    }
    totalPnlHtml += ` － 轉倉/手續費 <span style="color:var(--warning); font-weight:600;">-${frictionVal.toLocaleString()}</span></div></div>`;
    document.getElementById('metric-total-pnl').innerHTML = totalPnlHtml;

    const winRate = optionCyclesCount > 0 ? (optionWinsCount / optionCyclesCount) * 100 : 0;
    document.getElementById('metric-total-premium').textContent = `+TWD ${callGrossVal.toLocaleString()}`;
    let winRateHtml = `<div style="margin-top:2px; line-height:1.55;">` +
        `<div style="font-size:0.75rem;">` +
        `Call毛收 <span style="color:var(--success); font-weight:600;">+${callGrossVal.toLocaleString()}</span>` +
        ` － 買回/賠付 <span style="color:var(--danger); font-weight:600;">-${callSettleVal.toLocaleString()}</span>`;
    if (hedgeMode === 'b5' || hedgeMode === 'b5_chip' || hedgeMode === 'b3') {
        winRateHtml += ` ${putNetVal >= 0 ? '＋' : '－'} Put淨損益 <span style="color:${putNetVal >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:600;">${fmtSigned(putNetVal)}</span>`;
    }
    winRateHtml += ` ＝ <strong>期權淨賺 <span style="color:${optionsTotalNetPnL >= 0 ? 'var(--success)' : 'var(--danger)'};">${fmtSigned(optionsTotalNetPnL)}</span></strong></div>` +
        `<div style="font-size:0.73rem; color:var(--text-muted); margin-top:2px;">` +
        `勝率: ${winRate.toFixed(0)}% (轉倉 ${optionCyclesCount} 次 · 提前停利 ${earlyTakeProfitCount} 次 · 觸價上移 ${rollUpCount} 次)</div></div>`;
    document.getElementById('metric-premium-yield').innerHTML = winRateHtml;
    document.getElementById('metric-sharpe').textContent = sharpeVal.toFixed(2);

    const mddSpan = document.getElementById('metric-mdd');
    mddSpan.textContent = `${(maxDrawdownVal * 100).toFixed(2)}%`;
    mddSpan.className = 'metric-value negative';

    let mcHtml = `追繳: <span style="color: ${marginCalls > 0 ? 'var(--danger)' : 'inherit'}; font-weight:bold">${marginCalls}</span>` +
        ` | 爆倉: <span style="color: ${liquidations > 0 ? 'var(--danger)' : 'inherit'}; font-weight:bold">${liquidations}</span>`;
    if (isBankrupt) mcHtml += ` <span style="color: var(--danger); font-weight:bold; background: rgba(239,68,68,0.2); padding: 2px 6px; border-radius: 4px; margin-left: 4px;">⚠️ 已破產</span>`;
    document.getElementById('metric-margin-calls').innerHTML = mcHtml;

    const portfolioLabel = selectedAssets.map(a => `${a.symbol}(${a.weight}%)`).join(' + ');
    const hedgeTitleMap = { 'none': '', 'b5': ' + [B5]周選Put 2%避險', 'b5_chip': ' + [B5雙鎖]均線×外資翻空Put', 'b3': ' + [B3]周選ATM Put避險', 'a1': ' + [A1]降多單50%' };
    const fullStrategyLabel = portfolioLabel + (hedgeTitleMap[hedgeMode] || '');
    renderChart(dates, strategyEquity, taiexEquity, tsmcEquity, fullStrategyLabel);
}

// ─────────────────────────────────────────────
// CHART
// ─────────────────────────────────────────────
function renderChart(labels, strategyData, taiexData, tsmcData, portfolioLabel = '策略組合') {
    const ctx = document.getElementById('pnlChart').getContext('2d');
    if (chartInstance) chartInstance.destroy();

    const initialVal = strategyData[0] || 1;
    const toReturn = arr => arr.map(v => ((v - initialVal) / initialVal) * 100);

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label: `📋 ${portfolioLabel} Covered Call 策略`, data: toReturn(strategyData), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.05)', borderWidth: 2.5, pointRadius: toReturn(strategyData).map((_, i) => i === strategyData.length - 1 ? 6 : 0), pointHoverRadius: 8, tension: 0.1, fill: true },
                { label: '對比加權指數 (TAIEX)', data: toReturn(taiexData), borderColor: '#94a3b8', borderWidth: 1.5, borderDash: [5, 5], pointRadius: toReturn(taiexData).map((_, i) => i === taiexData.length - 1 ? 6 : 0), pointHoverRadius: 8, tension: 0.1, fill: false },
                { label: '對比單純持有組合 (Buy & Hold)', data: toReturn(tsmcData), borderColor: '#f59e0b', borderWidth: 1.5, pointRadius: toReturn(tsmcData).map((_, i) => i === tsmcData.length - 1 ? 6 : 0), pointHoverRadius: 8, tension: 0.1, fill: false },
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { color: '#cbd5e1', font: { family: 'Inter', size: 11 } } },
                tooltip: { mode: 'index', intersect: false, callbacks: { label: c => `${c.dataset.label}: ${c.parsed.y >= 0 ? '+' : ''}${c.parsed.y.toFixed(2)}%` } }
            },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', maxTicksLimit: 12, font: { size: 10 } } },
                y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', callback: v => `${v >= 0 ? '+' : ''}${v}%`, font: { size: 10 } } }
            }
        }
    });
}

// ─────────────────────────────────────────────
// BLACK-SCHOLES & DATE HELPERS
// ─────────────────────────────────────────────
function normCdf(x) {
    const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    const absX = Math.abs(x) / Math.sqrt(2.0);
    const t = 1.0 / (1.0 + p * absX);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
    return 0.5 * (1.0 + sign * y);
}

function blackScholesCall(S, K, T, r, sigma) {
    if (T <= 0) return Math.max(0, S - K);
    if (sigma <= 0) return Math.max(0, S - K * Math.exp(-r * T));
    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    return S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d1 - sigma * Math.sqrt(T));
}

function blackScholesPut(S, K, T, r, sigma) {
    if (T <= 0) return Math.max(0, K - S);
    return blackScholesCall(S, K, T, r, sigma) - S + K * Math.exp(-r * T);
}

function getTaiexMA(dataArray, endIndex, period) {
    if (endIndex < period - 1) return null;
    let sum = 0;
    for (let k = endIndex - period + 1; k <= endIndex; k++) {
        sum += dataArray[k].taiex;
    }
    return sum / period;
}

function getNextWeeklyExpiryDate(dateStr) {
    const d = new Date(dateStr);
    let daysAhead = (3 - d.getDay() + 7) % 7;
    if (daysAhead === 0) daysAhead = 7;
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
}

function getThirdWednesday(year, month) {
    const d = new Date(year, month, 1);
    return new Date(year, month, (3 - d.getDay() + 7) % 7 + 15);
}

function getNextMonthlyExpiryDate(dateStr) {
    const d = new Date(dateStr);
    const cTW = getThirdWednesday(d.getFullYear(), d.getMonth()).toISOString().split('T')[0];
    if (dateStr >= cTW) {
        let nm = d.getMonth() + 1, yr = d.getFullYear();
        if (nm > 11) { nm = 0; yr++; }
        return getThirdWednesday(yr, nm).toISOString().split('T')[0];
    }
    return cTW;
}

function getCustomOtmOption(row, optionType, optionCycle, customOtmPct) {
    const S = optionType === 'taiex' ? row.taiex : row.tsmc;
    const vol = optionType === 'taiex' ? row.taiex_vol : row.tsmc_vol;
    const r = 0.015;
    const expiryDateStr = optionCycle === 'weekly' ? getNextWeeklyExpiryDate(row.date) : getNextMonthlyExpiryDate(row.date);
    const T = Math.max((new Date(expiryDateStr) - new Date(row.date)) / (1000 * 60 * 60 * 24), 0.1) / 365.0;
    const K = S * (1.0 + customOtmPct / 100);
    const K_rounded = optionType === 'taiex' ? Math.round(K / 100) * 100 : Math.round(K / 10) * 10;
    const premium = Math.max(blackScholesCall(S, K_rounded, T, r, vol), optionCycle === 'weekly' ? 0.5 : 1.0);
    let d1 = 0;
    if (vol > 0 && T > 0) d1 = (Math.log(S / K_rounded) + (r + 0.5 * vol * vol) * T) / (vol * Math.sqrt(T));
    return { strike: K_rounded, premium: Math.round(premium * 100) / 100, delta: normCdf(d1) };
}


// ─────────────────────────────────────────────
// INSTITUTIONAL OPTIONS FLOW TABLE (TAIFEX)
// ─────────────────────────────────────────────
function renderInstitutionalOptionsTable() {
    if (!instTableTbody || !rawData || rawData.length === 0) return;

    // Filter valid records that contain institutional_options
    const validRecords = rawData.filter(r => r.institutional_options);
    if (validRecords.length === 0) {
        instTableTbody.innerHTML = '<tr><td colspan="12" style="text-align:center; padding:1.5rem; color:var(--text-muted);">尚無三大法人選擇權數據</td></tr>';
        return;
    }

    // Update KPI Cards using the latest available record
    const latestRec = validRecords[validRecords.length - 1];
    const prevRec = validRecords.length > 1 ? validRecords[validRecords.length - 2] : null;
    const lInst = latestRec.institutional_options;

    // 尋找最新一筆具官方 Put/Call Ratio 的資料
    const latestPcrRec = [...validRecords].reverse().find(r => r.institutional_options && r.institutional_options.pc_oi_ratio > 0) || null;
    const pcOiRatio = lInst.pc_oi_ratio > 0 ? lInst.pc_oi_ratio : (latestPcrRec ? latestPcrRec.institutional_options.pc_oi_ratio : null);
    const pcVolRatio = lInst.pc_vol_ratio > 0 ? lInst.pc_vol_ratio : (latestPcrRec ? latestPcrRec.institutional_options.pc_vol_ratio : null);
    const pcrDateTag = (lInst.pc_oi_ratio > 0) ? latestRec.date : (latestPcrRec ? latestPcrRec.date : '');

    // 外資未平倉 Put/Call 口數比 (備援用，避免結算前 Call 歸零造成金額比暴增)
    const fCallCntTot = (lInst.foreign_bc_cnt || 0) + (lInst.foreign_sc_cnt || 0);
    const fPutCntTot = (lInst.foreign_sp_cnt || 0) + (lInst.foreign_bp_cnt || 0);
    const foreignPcCntRatio = fCallCntTot > 0 ? (fPutCntTot / fCallCntTot * 100) : null;

    const kpiPcRatioEl = document.getElementById('kpi-pc-ratio');
    const kpiPcRatioSubEl = document.getElementById('kpi-pc-ratio-sub');
    if (kpiPcRatioEl) {
        if (pcOiRatio !== null) {
            kpiPcRatioEl.textContent = `${pcOiRatio.toFixed(2)}%`;
            kpiPcRatioEl.style.color = pcOiRatio >= 110 ? 'var(--success)' : (pcOiRatio >= 90 ? 'var(--warning)' : 'var(--danger)');
            if (kpiPcRatioSubEl) {
                kpiPcRatioSubEl.textContent = `成交量 P/C: ${pcVolRatio ? pcVolRatio.toFixed(1) + '%' : '--'} (${pcrDateTag.slice(5)})｜>100% 偏多`;
            }
        } else if (foreignPcCntRatio !== null) {
            kpiPcRatioEl.textContent = `${foreignPcCntRatio.toFixed(1)}%`;
            kpiPcRatioEl.style.color = foreignPcCntRatio >= 100 ? 'var(--success)' : 'var(--warning)';
            if (kpiPcRatioSubEl) kpiPcRatioSubEl.textContent = `外資未平倉 Put/Call 口數比`;
        }
    }

    // 🧭 法人選擇權多空綜合判斷 V3（8.5 年實證五維度：拔除反向自營常態分＆單日金額雜訊，改用外資TXO主軸＋口數Δ＋還原期貨＋官方PCR＋極端築底/雙空雷）
    const sentBox = document.getElementById('inst-sentiment-box');
    if (sentBox) {
        let score = 0;
        const signals = [];

        // 1. 外資 TXO 主軸（±2 分｜8.5Y 口數主導＋無量綱高BP＋雙空罰則：真多雙正 +2、口數偏多 +1、買Call高BP/籌碼分歧 0、雙空 -2）
        const fSpAmt = lInst.foreign_sp_amt || 0;
        const fBpAmt = lInst.foreign_bp_amt || 0;
        const fBcAmt = lInst.foreign_bc_amt || 0;
        const fScAmt = lInst.foreign_sc_amt || 0;
        const fSpCnt = lInst.foreign_sp_cnt || 0;
        const fBpCnt = lInst.foreign_bp_cnt || 0;
        const fPutNet = fSpAmt - fBpAmt;
        const netForeignOptBias = fPutNet + (fBcAmt - fScAmt);
        const fBpSpRatio = fSpAmt > 0 ? (fBpAmt / fSpAmt) : (fBpAmt > 0 ? 9.9 : 0);
        const isCallHedgedBull = netForeignOptBias > 0 && fPutNet <= 0 && fBpAmt > 0 && fBpAmt >= fSpAmt * 1.5 && (fBpCnt === 0 || fSpCnt === 0 || fBpCnt > fSpCnt);
        const isTrueForeignBull = netForeignOptBias > 0 && fPutNet > 0;
        const fSpUnitWan = fSpCnt > 0 ? (fSpAmt / fSpCnt / 10) : 0;
        const fBpUnitWan = fBpCnt > 0 ? (fBpAmt / fBpCnt / 10) : 0;
        const fPutCntRatio = fBpCnt > 0 ? (fSpCnt / fBpCnt) : 0;
        const isBullPutStruct = isTrueForeignBull && fSpCnt > 0 && fBpCnt > 0 && fSpUnitWan > fBpUnitWan && fPutCntRatio >= 0.65 && fPutCntRatio <= 1.5;

        const hasFNetCnt = lInst.foreign_bp_cnt != null && lInst.foreign_sp_cnt != null && lInst.foreign_bc_cnt != null && lInst.foreign_sc_cnt != null;
        const netForeignOptCnt = hasFNetCnt
            ? ((lInst.foreign_sp_cnt - lInst.foreign_bp_cnt) + (lInst.foreign_bc_cnt - lInst.foreign_sc_cnt))
            : null;
        const netCntTxt = netForeignOptCnt !== null ? ` / 淨多 ${netForeignOptCnt >= 0 ? '+' : ''}${netForeignOptCnt.toLocaleString()} 口` : '';
        const isCountBull = netForeignOptCnt !== null ? netForeignOptCnt > 0 : netForeignOptBias > 0;
        const isDualBearOpt = (netForeignOptCnt === null || netForeignOptCnt <= 0) && netForeignOptBias <= 0;

        if (isTrueForeignBull && (netForeignOptCnt === null || netForeignOptCnt > 0)) {
            score += 2;
            const bpStructTag = isBullPutStruct ? `｜Bull Put 結構（SP均 ${fSpUnitWan.toFixed(1)}萬 &gt; BP均 ${fBpUnitWan.toFixed(1)}萬）` : '';
            signals.push(`<span style="color:var(--success);">👑 外資 TXO 真多雙正 (+2分)：<strong>+${(netForeignOptBias / 100000).toFixed(2)} 億${netCntTxt}</strong>（SP ${(fSpAmt / 100000).toFixed(1)}億 &gt; BP ${(fBpAmt / 100000).toFixed(1)}億${bpStructTag}）</span>`);
        } else if (isCallHedgedBull) {
            signals.push(`<span style="color:var(--warning);">🟡 外資買Call偏多但 BP 偏重 (0分)：<strong>+${(netForeignOptBias / 100000).toFixed(2)} 億${netCntTxt}</strong>（靠 BC ${(fBcAmt / 100000).toFixed(1)}億撐正，但 Put 端 BP/SP 達 ${fBpSpRatio.toFixed(1)}x 且 BP口數 &gt; SP口數，防短線急殺）</span>`);
        } else if (isCountBull) {
            score += 1;
            const amtDiffNote = netForeignOptBias <= 0
                ? '口數仍為淨多，自動排除急跌日 Put 權利金膨脹失真（8.5Y 20日勝率 80.1%）'
                : '口數與金額偏多、BP 避險水位正常';
            signals.push(`<span style="color:var(--success);">🟢 外資 TXO 口數偏多 (+1分)：<strong>${netForeignOptBias >= 0 ? '+' : ''}${(netForeignOptBias / 100000).toFixed(2)} 億${netCntTxt}</strong>（${amtDiffNote}）</span>`);
        } else if (isDualBearOpt) {
            score -= 2;
            signals.push(`<span style="color:var(--danger);">🔴 外資 TXO 雙空 (-2分)：<strong>${(netForeignOptBias / 100000).toFixed(2)} 億${netCntTxt}</strong>（口數與金額同步翻空，8.5Y 唯一 20日均報酬轉負區間）</span>`);
        } else {
            signals.push(`<span style="color:var(--warning);">🟡 外資 TXO 金額口數分歧 (0分)：<strong>${netForeignOptBias >= 0 ? '+' : ''}${(netForeignOptBias / 100000).toFixed(2)} 億${netCntTxt}</strong>（口數轉空但金額尚正，未達雙空門檻、8.5Y 20日均+2.52% 暫列中性）</span>`);
        }

        // 2. 外資 TXO 單日淨口數變化（±1 分，取代雜訊單日金額差，8.5Y t=+2.69 驗證）
        const prevInstObj = prevRec && prevRec.institutional_options ? prevRec.institutional_options : null;
        const hasPrevFCnt = prevInstObj && prevInstObj.foreign_bp_cnt != null && prevInstObj.foreign_sp_cnt != null && prevInstObj.foreign_bc_cnt != null && prevInstObj.foreign_sc_cnt != null;
        const prevNetFCnt = hasPrevFCnt
            ? ((prevInstObj.foreign_sp_cnt - prevInstObj.foreign_bp_cnt) + (prevInstObj.foreign_bc_cnt - prevInstObj.foreign_sc_cnt))
            : null;
        const fNetCntChg = (netForeignOptCnt !== null && prevNetFCnt !== null) ? (netForeignOptCnt - prevNetFCnt) : null;
        if (fNetCntChg !== null) {
            if (fNetCntChg >= 3000) {
                score += 1;
                signals.push(`<span style="color:var(--success);">🟢 外資 TXO 單日淨口數大增 (+1分)：<strong>+${fNetCntChg.toLocaleString()} 口</strong>（8.5年驗證正向動能）</span>`);
            } else if (fNetCntChg <= -3000) {
                score -= 1;
                signals.push(`<span style="color:var(--danger);">🔴 外資 TXO 單日淨口數大減 (-1分)：<strong>${fNetCntChg.toLocaleString()} 口</strong>（短線籌碼鬆動）</span>`);
            } else {
                signals.push(`<span style="color:var(--text-muted);">⚪ 外資 TXO 單日口數變化溫和 (0分)：${fNetCntChg >= 0 ? '+' : ''}${fNetCntChg.toLocaleString()} 口</span>`);
            }
        }

        // 3. 外資還原大台期貨 adj_f = 外資TX + 投信正二TX（±1 分，2024–2026 正二時代實證）
        const calMkt = window.__CAL_MARKET_DATA__ || null;
        if (calMkt && calMkt.foreign && calMkt.trust) {
            const fOiNet = calMkt.foreign.oi_net != null ? Number(calMkt.foreign.oi_net) : (calMkt.foreign.net_short != null ? -Number(calMkt.foreign.net_short) : null);
            const tOiNet = calMkt.trust.oi_net != null ? Number(calMkt.trust.oi_net) : (calMkt.trust.net_long != null ? Number(calMkt.trust.net_long) : null);
            if (fOiNet !== null && tOiNet !== null) {
                const adjF = Math.round(fOiNet + tOiNet);
                if (adjF >= 3000) {
                    score += 1;
                    signals.push(`<span style="color:var(--success);">🟢 外資還原大台明確翻多 (+1分)：<strong>+${adjF.toLocaleString()} 口</strong>（外資扣投信正二，2024-26 20日勝率 97%）</span>`);
                } else if (adjF <= -10000) {
                    score -= 1;
                    signals.push(`<span style="color:var(--danger);">🔴 外資還原大台真大空 (-1分)：<strong>${adjF.toLocaleString()} 口</strong>（空單超出投信正二逾 1 萬口）</span>`);
                } else {
                    signals.push(`<span style="color:var(--text-muted);">⚪ 外資還原大台期貨中性 (0分)：${adjF >= 0 ? '+' : ''}${adjF.toLocaleString()} 口（正二對沖後屬正常區間）</span>`);
                }
            }
        }

        // 4. 全市場官方未平倉 Put/Call Ratio（±1 分，不讓單一 PCR 主導正負 2 分）
        if (pcOiRatio !== null) {
            if (pcOiRatio >= 120) {
                score += 1;
                signals.push(`<span style="color:var(--success);">🟢 官方 P/C Ratio <strong>${pcOiRatio.toFixed(1)}%</strong> (+1分｜≥120% 莊家賣 Put 撐盤)</span>`);
            } else if (pcOiRatio < 80) {
                score -= 1;
                signals.push(`<span style="color:var(--danger);">🔴 官方 P/C Ratio <strong>${pcOiRatio.toFixed(1)}%</strong> (-1分｜＜80% 市場偏空、上檔 Call 壓頂)</span>`);
            } else {
                signals.push(`<span style="color:var(--text-muted);">⚪ 官方 P/C Ratio <strong>${pcOiRatio.toFixed(1)}%</strong> (0分｜80%~120% 中性區間)</span>`);
            }
        }

        // 5. 極端築底 / 雙空避雷濾網（+1 / -1 分；拔除常態自營反向加減分，僅於外資偏空時作雙空雷區！）
        const latestIdxInRaw = rawData.findIndex(r => r.date === latestRec.date);
        let ret5PctInst = 0;
        let dd20PctInst = 0;
        if (latestIdxInRaw >= 0 && latestRec.taiex > 0) {
            if (latestIdxInRaw >= 5 && rawData[latestIdxInRaw - 5].taiex > 0) {
                ret5PctInst = (latestRec.taiex / rawData[latestIdxInRaw - 5].taiex - 1) * 100;
            }
            const win20 = rawData.slice(Math.max(0, latestIdxInRaw - 19), latestIdxInRaw + 1);
            const hi20 = Math.max(...win20.map(r => Number(r.taiex || 0)));
            if (hi20 > 0) dd20PctInst = (latestRec.taiex / hi20 - 1) * 100;
        }
        const isPullbackInst = (ret5PctInst <= -3.0) || (dd20PctInst <= -5.0);
        const isDeepCrashInst = (ret5PctInst <= -5.0) || (dd20PctInst <= -8.0);
        const dSp = lInst.dealer_sp_amt || 0;
        const dBp = lInst.dealer_bp_amt || 0;
        const dPutNetCur = dSp - dBp;

        if (isPullbackInst && isTrueForeignBull) {
            score += 1;
            const depthLbl = isDeepCrashInst ? '深殺築底' : '回檔築底';
            const statLbl = isDeepCrashInst
                ? '8.5年深殺區 5日/20日勝率 100%（20日均 +7.1%，如 2021/05 疫情底）'
                : (isBullPutStruct
                    ? '8.5年 Bull Put 結構 5日勝率 83.3% / 20日 94.4%（均 +5.1%）'
                    : '8.5年獨立9波段 5日勝率 88.9% / 20日 100%（均 +4.4%）');
            signals.push(`<span style="color:#6ee7b7;">🏆 <strong>${depthLbl}逆勢賣 Put (+1分)</strong>：5日 ${ret5PctInst.toFixed(1)}% / 20日回檔 ${dd20PctInst.toFixed(1)}% 仍敢 SP&gt;BP → ${statLbl}；⚠️ 隔日+1d易甩尾，限用次月價差分批！</span>`);
        } else if (netForeignOptBias <= 0 && dPutNetCur <= 0) {
            score -= 1;
            signals.push(`<span style="color:var(--danger);">🔴 雙空雷區 (-1分)：外資偏空且自營同步 BP (${(dBp / 100000).toFixed(1)}億) ≥ SP (${(dSp / 100000).toFixed(1)}億)，防續殺！</span>`);
        } else {
            signals.push(`<span style="color:var(--text-muted);">⚪ 自營避雷針 (0分)：SP ${(dSp / 100000).toFixed(1)}億 / BP ${(dBp / 100000).toFixed(1)}億（8.5年回測常態自營呈反向，僅外資偏空時才啟用雙空避雷）</span>`);
        }

        let verdict, verdictColor, verdictBg, adviceTxt;
        if (score >= 3) {
            verdict = '👑 法人籌碼強力偏多（2024-26 20日勝率 94.3%）';
            verdictColor = 'var(--success)';
            verdictBg = 'rgba(16,185,129,0.14)';
            adviceTxt = '外資期權與波段結構全面偏多，Covered Call 維持標準 <strong>OTM 5%</strong> 收租並留意強彈防穿價向上轉倉；若在急殺區則適合分批承接次月多頭價差。';
        } else if (score >= 2) {
            verdict = '🟢 法人籌碼偏多（V3 20日勝率 72%～91%）';
            verdictColor = 'var(--success)';
            verdictBg = 'rgba(16,185,129,0.10)';
            adviceTxt = '外資賣 Put 撐盤意願明確，Covered Call 可維持標準 <strong>OTM 5%</strong> 收租；若大盤強漲留意防穿價向上轉倉。';
        } else if (score <= -3) {
            verdict = '⛔ 法人籌碼極度偏空（V3 8.5年負期望警戒區）';
            verdictColor = 'var(--danger)';
            verdictBg = 'rgba(239,68,68,0.15)';
            adviceTxt = '外資期權、還原期貨與雙空雷區同步翻空，風險顯著升高！請嚴格檢查上方 <strong>「🚦 本週訊號燈」B5 避險 Put</strong> 與季線減半紀律，賣 Call 退守 <strong>OTM 6%～7%</strong>。';
        } else if (score <= -2) {
            verdict = '🔴 法人籌碼偏空警戒（避險升溫）';
            verdictColor = 'var(--danger)';
            verdictBg = 'rgba(239,68,68,0.10)';
            adviceTxt = '外資偏空或雙空避險升溫，短線波動易放大！建議嚴格檢查上方 <strong>「🚦 本週訊號燈」B5 避險 Put</strong> 與季線減半紀律，賣 Call 可退守 <strong>OTM 6%～7%</strong> 防急殺後的死貓跳。';
        } else {
            verdict = '🟡 法人籌碼中性震盪（多空拉鋸）';
            verdictColor = 'var(--warning)';
            verdictBg = 'rgba(245,158,11,0.10)';
            adviceTxt = '多空力量拉鋸、大盤易區間震盪，對 Covered Call 賣方<strong>最有利收租</strong>（時間價值穩定消耗，不易觸發穿價）。';
        }

        sentBox.style.background = verdictBg;
        sentBox.style.borderColor = verdictColor;
        sentBox.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                <span style="font-size:0.95rem; font-weight:700; color:${verdictColor};">🧭 法人多空綜合判斷：${verdict}</span>
                <span style="font-size:0.74rem; color:var(--text-muted);">籌碼資料日：${latestRec.date}（綜合評分 ${score >= 0 ? '+' : ''}${score} 分）</span>
            </div>
            <div style="font-size:0.8rem; color:var(--text-main); margin-bottom:6px; line-height:1.45;">💡 <strong>對 Covered Call 實戰建議：</strong>${adviceTxt}</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:4px 12px; font-size:0.75rem; line-height:1.45;">
                ${signals.map(s => `<div>• ${s}</div>`).join('')}
            </div>
        `;
    }

    // Latest Foreign Net Total & Dealer SP-BP KPI cards
    const lFSpAmt = lInst.foreign_sp_amt || 0;
    const lFBpAmt = lInst.foreign_bp_amt || 0;
    const lFPutNet = lFSpAmt - lFBpAmt;
    const lFNetAmt = lFPutNet + ((lInst.foreign_bc_amt || 0) - (lInst.foreign_sc_amt || 0));
    const lHasFCnt = lInst.foreign_bp_cnt != null && lInst.foreign_sp_cnt != null && lInst.foreign_bc_cnt != null && lInst.foreign_sc_cnt != null;
    const lFBpCntGtSp = !lHasFCnt || (lInst.foreign_bp_cnt > lInst.foreign_sp_cnt);
    const lFBpSpRatio = lFSpAmt > 0 ? (lFBpAmt / lFSpAmt) : (lFBpAmt > 0 ? 9.9 : 0);
    const lFCallHedged = lFNetAmt > 0 && lFPutNet <= 0 && lFBpAmt > 0 && lFBpAmt >= lFSpAmt * 1.5 && lFBpCntGtSp;
    const lFTrueBull = lFNetAmt > 0 && lFPutNet > 0;
    const lFNetCnt = lHasFCnt
        ? ((lInst.foreign_sp_cnt - lInst.foreign_bp_cnt) + (lInst.foreign_bc_cnt - lInst.foreign_sc_cnt))
        : null;
    const lDPutNet = (lInst.dealer_sp_amt || 0) - (lInst.dealer_bp_amt || 0);

    const kpiFNetTotal = document.getElementById('kpi-foreign-net-total');
    const kpiFNetSub = document.getElementById('kpi-foreign-net-sub');
    const lFCountBull = lFNetCnt !== null ? (lFNetCnt > 0) : (lFNetAmt > 0);
    const lFDualBear = (lFNetCnt === null || lFNetCnt <= 0) && lFNetAmt <= 0;
    const lFDiverge = lFNetCnt !== null && lFNetCnt <= 0 && lFNetAmt > 0;
    if (kpiFNetTotal) {
        const netYi = (lFNetAmt / 100000).toFixed(2);
        const amtSign = lFNetAmt > 0 ? '+' : '';
        const cntMain = lFNetCnt !== null ? `${lFNetCnt >= 0 ? '+' : ''}${lFNetCnt.toLocaleString()} 口 / ` : '';
        kpiFNetTotal.textContent = `${cntMain}${amtSign}${netYi} 億`;
        kpiFNetTotal.style.color = (lFCallHedged || lFDiverge) ? 'var(--warning)' : (lFCountBull ? 'var(--success)' : 'var(--danger)');
        if (kpiFNetSub) {
            kpiFNetSub.textContent = (lFTrueBull && lFCountBull)
                ? '👑 外資真多雙正（口數>0 且 Put 端 SP > BP）'
                : (lFCallHedged
                    ? `🟡 買Call但 BP 偏重（BP/SP ${lFBpSpRatio.toFixed(1)}x 且 BP口數>SP口數）`
                    : (lFCountBull
                        ? (lFNetAmt <= 0 ? '🟢 外資口數偏多（排除跌日 Put 權利金膨脹失真）' : '🟢 外資口數偏多（BP 避險正常）')
                        : (lFDiverge
                            ? '🟡 口數轉空但金額尚正（中性分歧，未達雙空）'
                            : '🔴 外資雙空（口數與金額同步翻負，看自營防雙空雷）')));
        }
    }
    const lDPutCnt = (lInst.dealer_sp_cnt != null && lInst.dealer_bp_cnt != null)
        ? (lInst.dealer_sp_cnt - lInst.dealer_bp_cnt)
        : null;
    const kpiDPutNet = document.getElementById('kpi-dealer-put-net');
    const kpiDPutSub = document.getElementById('kpi-dealer-put-sub');
    if (kpiDPutNet) {
        const dYi = (lDPutNet / 100000).toFixed(2);
        const dCntPrefix = lDPutCnt !== null ? `${lDPutCnt >= 0 ? '+' : ''}${lDPutCnt.toLocaleString()} 口 / ` : '';
        kpiDPutNet.textContent = `${dCntPrefix}${lDPutNet > 0 ? '+' : ''}${dYi} 億`;
        kpiDPutNet.style.color = lDPutNet > 0 ? 'var(--success)' : (!lFDualBear ? 'var(--text-muted)' : 'var(--danger)');
        if (kpiDPutSub) {
            const dSpY = ((lInst.dealer_sp_amt || 0) / 100000).toFixed(1);
            const dBpY = ((lInst.dealer_bp_amt || 0) / 100000).toFixed(1);
            const dCntInfo = lInst.dealer_sp_cnt != null && lInst.dealer_bp_cnt != null
                ? `SP ${lInst.dealer_sp_cnt.toLocaleString()}口 / BP ${lInst.dealer_bp_cnt.toLocaleString()}口`
                : `SP ${dSpY}億 / BP ${dBpY}億`;
            kpiDPutSub.textContent = lDPutNet > 0
                ? `🛡️ 自營撐盤（${dCntInfo}）`
                : (!lFDualBear ? `⚪ 外資未雙空（${dCntInfo}）` : `🔴 雙空雷區（${dCntInfo}）`);
        }
    }

    if (kpiForeignBpAmt) {
        const bpYi = ((lInst.foreign_bp_amt || 0) / 100000).toFixed(2);
        const bpCntStr = lInst.foreign_bp_cnt != null ? `${lInst.foreign_bp_cnt.toLocaleString()} 口 / ` : '';
        kpiForeignBpAmt.textContent = `${bpCntStr}${Number(bpYi).toLocaleString()} 億`;
    }
    if (kpiForeignSp) {
        const spCnt = (lInst.foreign_sp_cnt || 0).toLocaleString();
        const spYi = ((lInst.foreign_sp_amt || 0) / 100000).toFixed(2);
        kpiForeignSp.textContent = `${spCnt} 口 / ${Number(spYi).toLocaleString()} 億`;
    }
    if (kpiForeignSpBpDiff) {
        const diffWan = Math.round(lInst.foreign_sp_bp_diff / 10);
        const prefix = diffWan > 0 ? '+' : '';
        kpiForeignSpBpDiff.textContent = `${prefix}${diffWan.toLocaleString()} 萬`;
        kpiForeignSpBpDiff.style.color = diffWan < -50000 ? 'var(--danger)' : (diffWan > 0 ? 'var(--success)' : 'var(--warning)');
    }
    if (kpiForeignBcAmt) {
        const bcYi = ((lInst.foreign_bc_amt || 0) / 100000).toFixed(1);
        const scYi = ((lInst.foreign_sc_amt || 0) / 100000).toFixed(1);
        const hasCallCnt = lInst.foreign_bc_cnt != null && lInst.foreign_sc_cnt != null;
        if (hasCallCnt) {
            kpiForeignBcAmt.textContent = `${lInst.foreign_bc_cnt.toLocaleString()} / ${lInst.foreign_sc_cnt.toLocaleString()} 口`;
            const bcSubEl = document.getElementById('kpi-foreign-bc-sub');
            if (bcSubEl) bcSubEl.textContent = `金額 BC ${bcYi} 億 / SC ${scYi} 億`;
        } else {
            kpiForeignBcAmt.textContent = `${bcYi} 億 / ${scYi} 億`;
        }
    }

    // Select row limit
    let limit = 15;
    if (instTableRowsSelect) {
        const val = instTableRowsSelect.value;
        if (val === '15') limit = 15;
        else if (val === '30') limit = 30;
        else if (val === '60') limit = 60;
        else if (val === 'all') limit = validRecords.length;
    }

    // Slice and reverse to show most recent first
    const displayRecords = validRecords.slice(-limit).reverse();
    const toYi = (k) => `${(Number(k || 0) / 100000).toFixed(1)}億`;
    const toSignedYi = (k) => {
        const v = Number(k || 0) / 100000;
        return `${v > 0 ? '+' : ''}${v.toFixed(2)}億`;
    };
    const fmtCntShort = (n) => {
        if (n == null) return null;
        const abs = Math.abs(n);
        const sign = n > 0 ? '+' : (n < 0 ? '-' : '');
        return abs >= 10000 ? `${sign}${(abs / 10000).toFixed(2)}萬` : `${sign}${abs.toLocaleString()}`;
    };

    let rowsHtml = '';
    let cardsHtml = '';
    displayRecords.forEach(rec => {
        const d = rec.date;
        const dShort = d.slice(5);
        const taiex = Math.round(rec.taiex).toLocaleString();
        const inst = rec.institutional_options;

        // Find previous record to calculate index change
        const origIdx = rawData.findIndex(r => r.date === d);
        let changeText = '--';
        let changeStyle = 'color:var(--text-muted);';
        if (origIdx > 0) {
            const diff = Math.round(rec.taiex - rawData[origIdx - 1].taiex);
            const diffSign = diff > 0 ? `+${diff}` : `${diff}`;
            changeStyle = diff > 0 ? 'color:var(--danger);' : (diff < 0 ? 'color:var(--success);' : 'color:var(--text-muted);');
            changeText = diffSign;
        }

        // Core Backtested Signals (v183): Count-Led Direction + Amount Put-End True-Bull + Dimensionless BP/SP>=1.5x + Dual-Bear Lock
        const rowSpAmt = inst.foreign_sp_amt || 0;
        const rowBpAmt = inst.foreign_bp_amt || 0;
        const rowFPutNet = rowSpAmt - rowBpAmt;
        const fNetAmt = rowFPutNet + ((inst.foreign_bc_amt || 0) - (inst.foreign_sc_amt || 0));
        const hasRowFCnt = inst.foreign_bp_cnt != null && inst.foreign_sp_cnt != null && inst.foreign_bc_cnt != null && inst.foreign_sc_cnt != null;
        const fNetCnt = hasRowFCnt
            ? ((inst.foreign_sp_cnt - inst.foreign_bp_cnt) + (inst.foreign_bc_cnt - inst.foreign_sc_cnt))
            : null;
        const fCountBull = hasRowFCnt ? (fNetCnt > 0) : (fNetAmt > 0);
        const fDualBear = (!hasRowFCnt || fNetCnt <= 0) && fNetAmt <= 0;
        const fDiverge = hasRowFCnt && fNetCnt <= 0 && fNetAmt > 0;
        const fTrueBull = fNetAmt > 0 && rowFPutNet > 0 && fCountBull;
        const fCallHedged = fNetAmt > 0 && rowFPutNet <= 0 && rowBpAmt > 0 && rowBpAmt >= rowSpAmt * 1.5 && (!hasRowFCnt || inst.foreign_bp_cnt > inst.foreign_sp_cnt);
        const dPutNet = (inst.dealer_sp_amt || 0) - (inst.dealer_bp_amt || 0);
        const hasRowDCnt = inst.dealer_sp_cnt != null && inst.dealer_bp_cnt != null;
        const dPutCnt = hasRowDCnt ? (inst.dealer_sp_cnt - inst.dealer_bp_cnt) : null;
        const dPass = dPutNet > 0;

        const fNetAmtStr = toSignedYi(fNetAmt);
        const fNetCntExact = fNetCnt !== null ? `${fNetCnt > 0 ? '+' : ''}${fNetCnt.toLocaleString()}口` : '';
        const fNetBg = (fCallHedged || fDiverge) ? 'rgba(245, 158, 11, 0.14)' : (fCountBull ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.12)');
        const fNetColor = (fCallHedged || fDiverge) ? '#fcd34d' : (fCountBull ? '#6ee7b7' : '#fca5a5');

        let verdictTag, verdictStyle;
        if (fTrueBull && dPass) {
            verdictTag = '👑 真多共振';
            verdictStyle = 'background:rgba(16,185,129,0.24); color:#6ee7b7; border:1px solid rgba(16,185,129,0.55);';
        } else if (fTrueBull) {
            verdictTag = '👑 外資真多';
            verdictStyle = 'background:rgba(16,185,129,0.18); color:#6ee7b7; border:1px solid rgba(16,185,129,0.45);';
        } else if (fCallHedged) {
            verdictTag = '🟡 買Call(BP高)';
            verdictStyle = 'background:rgba(245,158,11,0.18); color:#fcd34d; border:1px solid rgba(245,158,11,0.45);';
        } else if (fCountBull) {
            verdictTag = dPass ? '🟢 口數共振' : '🟢 口數偏多';
            verdictStyle = 'background:rgba(16,185,129,0.14); color:#6ee7b7; border:1px solid rgba(16,185,129,0.35);';
        } else if (fDiverge) {
            verdictTag = '🟡 口數分歧';
            verdictStyle = 'background:rgba(245,158,11,0.16); color:#fcd34d; border:1px solid rgba(245,158,11,0.4);';
        } else if (dPass) {
            verdictTag = '🛡️ 自營撐';
            verdictStyle = 'background:rgba(245,158,11,0.16); color:#fcd34d; border:1px solid rgba(245,158,11,0.4);';
        } else {
            verdictTag = '🔴 雙空雷';
            verdictStyle = 'background:rgba(239,68,68,0.18); color:#fca5a5; border:1px solid rgba(239,68,68,0.45);';
        }

        // 1. Foreign BP 口數與金額（無量綱 BP/SP 比例高亮，取代寫死金額門檻）
        const bpAmt = inst.foreign_bp_amt || 0;
        const bpCntRaw = inst.foreign_bp_cnt;
        const bpCntExact = bpCntRaw != null ? `${bpCntRaw.toLocaleString()}口` : '';
        const rowBpSpRatio = rowSpAmt > 0 ? (bpAmt / rowSpAmt) : (bpAmt > 0 ? 9.9 : 0);
        const bpCntGtSpRow = bpCntRaw == null || inst.foreign_sp_cnt == null || bpCntRaw > inst.foreign_sp_cnt;
        let bpBg = 'transparent';
        let bpColor = 'inherit';
        let bpWeight = 'normal';
        if (rowBpSpRatio >= 1.5 && bpCntGtSpRow) {
            bpBg = 'rgba(239, 68, 68, 0.26)';
            bpColor = '#fca5a5';
            bpWeight = '700';
        } else if (rowBpSpRatio >= 1.2 && bpCntGtSpRow) {
            bpBg = 'rgba(239, 68, 68, 0.12)';
            bpColor = '#fca5a5';
            bpWeight = '600';
        }

        // 2. Foreign SP 口數與金額
        const spCntRaw = inst.foreign_sp_cnt || 0;
        const spCntExact = inst.foreign_sp_cnt != null ? `${spCntRaw.toLocaleString()}口` : '';
        const spYi = toYi(inst.foreign_sp_amt);
        const spBg = spCntRaw >= 20000 ? 'rgba(59, 130, 246, 0.14)' : 'transparent';

        // 3. Foreign BC / SC 口數與金額
        const fmtK = (n) => n == null ? '' : (n >= 10000 ? `${(n / 10000).toFixed(2)}萬` : n.toLocaleString());
        const hasCallCntRow = inst.foreign_bc_cnt != null && inst.foreign_sc_cnt != null;
        const callCntMain = hasCallCntRow ? `${fmtK(inst.foreign_bc_cnt)}/${fmtK(inst.foreign_sc_cnt)}口` : '';

        // 4. Dealer SP - BP 口數與金額
        const dPutStr = toSignedYi(dPutNet);
        const dPutCntStr = dPutCnt !== null ? `${dPutCnt > 0 ? '+' : ''}${dPutCnt.toLocaleString()}口` : '';
        const dPutColor = dPass ? '#6ee7b7' : (!fDualBear ? 'var(--text-muted)' : '#fca5a5');
        const dPutBg = dPass ? 'rgba(16, 185, 129, 0.12)' : (fDualBear ? 'rgba(239, 68, 68, 0.10)' : 'transparent');

        // 5. Put/Call Ratio (優先顯示期交所官方全市場未平倉口數 P/C；若當日尚未公布則退回外資口數 P/C，避免結算前 Call 歸零導致金額比爆表)
        const rowPcr = inst.pc_oi_ratio > 0 ? inst.pc_oi_ratio : null;
        const fCallCntRow = (inst.foreign_bc_cnt || 0) + (inst.foreign_sc_cnt || 0);
        const fPutCntRow = (inst.foreign_sp_cnt || 0) + (inst.foreign_bp_cnt || 0);
        const rowForeignCntPcr = fCallCntRow > 0 ? (fPutCntRow / fCallCntRow * 100) : null;
        const fCallRow = (inst.foreign_bc_amt || 0) + (inst.foreign_sc_amt || 0);
        const fPutRow = (inst.foreign_sp_amt || 0) + (inst.foreign_bp_amt || 0);
        const rowForeignAmtPcr = fCallRow > 0 ? (fPutRow / fCallRow * 100) : null;
        let pcrText = '--';
        let pcrColor = 'var(--text-muted)';
        if (rowPcr !== null) {
            pcrColor = rowPcr >= 110 ? 'var(--success)' : (rowPcr >= 90 ? 'var(--warning)' : 'var(--danger)');
            pcrText = `${rowPcr.toFixed(1)}%`;
        } else if (rowForeignCntPcr !== null) {
            pcrColor = rowForeignCntPcr >= 110 ? 'var(--success)' : (rowForeignCntPcr >= 90 ? 'var(--warning)' : 'var(--danger)');
            pcrText = `${rowForeignCntPcr.toFixed(0)}%<small style="opacity:0.7;">(口)</small>`;
        } else if (rowForeignAmtPcr !== null) {
            pcrText = `${rowForeignAmtPcr.toFixed(0)}%<small style="opacity:0.65;">(額)</small>`;
        }

        const bpYi = toYi(bpAmt);
        const bcYi = toYi(inst.foreign_bc_amt);
        const scYi = toYi(inst.foreign_sc_amt);

        rowsHtml += `
            <tr>
                <td style="text-align:center; font-family:monospace; font-weight:600;">${dShort}</td>
                <td><strong>${taiex}</strong><span class="inst-sub" style="${changeStyle} font-weight:600;">${changeText}</span></td>
                <td style="background:${fNetBg}; color:${fNetColor}; font-weight:700;">${fNetCntExact || fNetAmtStr}${fNetCntExact ? `<span class="inst-sub" style="color:${fNetColor}; opacity:0.86;">${fNetAmtStr}</span>` : ''}</td>
                <td style="text-align:center;"><span style="display:inline-block; padding:2px 6px; border-radius:4px; font-size:0.7rem; font-weight:700; white-space:nowrap; ${verdictStyle}">${verdictTag}</span></td>
                <td style="text-align:center; font-weight:700; color:${pcrColor};">${pcrText}</td>
                <td style="background:${bpBg}; color:${bpColor}; font-weight:${bpWeight};"><strong>${bpCntExact || bpYi}</strong>${bpCntExact ? `<span class="inst-sub" style="color:${bpColor}; opacity:0.82;">${bpYi}</span>` : ''}</td>
                <td style="background:${spBg};"><strong>${spCntExact || spYi}</strong>${spCntExact ? `<span class="inst-sub">${spYi}</span>` : ''}</td>
                <td style="text-align:center;"><strong>${callCntMain || `${(Number(inst.foreign_bc_amt || 0) / 100000).toFixed(1)}/${scYi}`}</strong>${callCntMain ? `<span class="inst-sub">${(Number(inst.foreign_bc_amt || 0) / 100000).toFixed(1)}/${scYi}</span>` : ''}</td>
                <td style="background:${dPutBg}; color:${dPutColor}; font-weight:700;">${dPutCntStr || dPutStr}${dPutCntStr ? `<span class="inst-sub">${dPutStr}</span>` : ''}</td>
            </tr>
        `;

        cardsHtml += `
            <div class="inst-m-card">
                <div class="inst-m-head">
                    <span class="inst-m-date">${d}</span>
                    <span class="inst-m-idx">${taiex} <small style="${changeStyle}">(${changeText})</small></span>
                    <span style="padding:2px 6px; border-radius:4px; font-size:0.72rem; font-weight:700; ${verdictStyle}">${verdictTag}</span>
                </div>
                <div class="inst-m-grid">
                    <div><span>👑 外資總淨多</span><strong style="color:${fNetColor};">${fNetCntExact ? `${fNetCntExact} / ${fNetAmtStr}` : fNetAmtStr}</strong></div>
                    <div><span>🛡️ 自營 SP−BP</span><strong style="color:${dPutColor};">${dPutCntStr ? `${dPutCntStr} / ${dPutStr}` : dPutStr}</strong></div>
                    <div><span>外資 BP</span><strong style="color:${rowBpSpRatio >= 1.5 && bpCntGtSpRow ? '#fca5a5' : 'var(--text-main)'};">${bpCntExact ? `${bpCntExact} / ${bpYi}` : bpYi}</strong></div>
                    <div><span>外資 SP</span><strong>${spCntExact ? `${spCntExact} / ${spYi}` : spYi}</strong></div>
                    <div><span>外資 BC / SC</span><strong>${callCntMain ? `${callCntMain} (${bcYi}/${scYi})` : `${bcYi} / ${scYi}`}</strong></div>
                    <div><span>P/C 比</span><strong style="color:${pcrColor};">${pcrText}</strong></div>
                </div>
            </div>
        `;
    });

    instTableTbody.innerHTML = rowsHtml;
    const mobileCardsEl = document.getElementById('inst-mobile-cards');
    if (mobileCardsEl) mobileCardsEl.innerHTML = cardsHtml;
}


// ─────────────────────────────────────────────
// LIVE FINMIND BROWSER SYNC (即時抓取期交所最新三大法人選擇權籌碼與收盤行情)
// ─────────────────────────────────────────────
function normPpf(p) {
    let low = -8.0, high = 8.0;
    for (let i = 0; i < 45; i++) {
        const mid = (low + high) / 2.0;
        if (normCdf(mid) < p) low = mid;
        else high = mid;
    }
    return (low + high) / 2.0;
}

function strikeForDeltaJS(S, delta, T, r, sigma) {
    if (T <= 0 || sigma <= 0) return S;
    const d1 = normPpf(delta);
    return S * Math.exp((r + 0.5 * sigma * sigma) * T - d1 * sigma * Math.sqrt(T));
}

function buildOptionsChainForRecord(S_taiex, vol_taiex, S_tsmc, vol_tsmc, T_w, T_m) {
    const r = 0.015;
    const options_data = {
        taiex: { weekly: {}, monthly: {} },
        tsmc: { weekly: {}, monthly: {} }
    };
    for (const [term, T_term] of [['weekly', T_w], ['monthly', T_m]]) {
        const taiex_strikes = {
            ATM: S_taiex,
            OTM_2: S_taiex * 1.02,
            OTM_5: S_taiex * 1.05,
            OTM_10: S_taiex * 1.10,
            DELTA_3: strikeForDeltaJS(S_taiex, 0.3, T_term, r, vol_taiex),
            DELTA_2: strikeForDeltaJS(S_taiex, 0.2, T_term, r, vol_taiex),
            DELTA_1: strikeForDeltaJS(S_taiex, 0.1, T_term, r, vol_taiex),
        };
        for (const [name, K] of Object.entries(taiex_strikes)) {
            const K_rounded = Math.round(K / 100) * 100;
            const min_floor = term === 'weekly' ? 0.5 : 1.0;
            const premium = Math.max(blackScholesCall(S_taiex, K_rounded, T_term, r, vol_taiex), min_floor);
            options_data.taiex[term][name] = { strike: K_rounded, premium: Math.round(premium * 100) / 100 };
        }
        const tsmc_strikes = {
            ATM: S_tsmc,
            OTM_2: S_tsmc * 1.02,
            OTM_5: S_tsmc * 1.05,
            OTM_10: S_tsmc * 1.10,
            DELTA_3: strikeForDeltaJS(S_tsmc, 0.3, T_term, r, vol_tsmc),
            DELTA_2: strikeForDeltaJS(S_tsmc, 0.2, T_term, r, vol_tsmc),
            DELTA_1: strikeForDeltaJS(S_tsmc, 0.1, T_term, r, vol_tsmc),
        };
        for (const [name, K] of Object.entries(tsmc_strikes)) {
            const K_rounded = Math.round(K / 10) * 10;
            const min_floor = term === 'weekly' ? 0.5 : 1.0;
            const premium = Math.max(blackScholesCall(S_tsmc, K_rounded, T_term, r, vol_tsmc), min_floor);
            options_data.tsmc[term][name] = { strike: K_rounded, premium: Math.round(premium * 100) / 100 };
        }
    }
    return options_data;
}

async function syncLiveFinMindData() {
    if (!rawData || rawData.length === 0) return { addedDays: 0, updatedChips: 0 };
    const lastRec = rawData[rawData.length - 1];
    const startObj = new Date(lastRec.date);
    startObj.setDate(startObj.getDate() - 10);
    const startStr = startObj.toISOString().split('T')[0];

    const fetchJson = async (url) => {
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.json();
    };

    const baseUrl = 'https://api.finmindtrade.com/api/v4/data';
    const [optRes, taiexRes, tsmcRes, etf50Res, etf981Res, etf991Res] = await Promise.all([
        fetchJson(`${baseUrl}?dataset=TaiwanOptionInstitutionalInvestors&data_id=TXO&start_date=${startStr}`),
        fetchJson(`${baseUrl}?dataset=TaiwanStockPrice&data_id=TAIEX&start_date=${startStr}`).catch(() => ({ data: [] })),
        fetchJson(`${baseUrl}?dataset=TaiwanStockPrice&data_id=2330&start_date=${startStr}`).catch(() => ({ data: [] })),
        fetchJson(`${baseUrl}?dataset=TaiwanStockPrice&data_id=0050&start_date=${startStr}`).catch(() => ({ data: [] })),
        fetchJson(`${baseUrl}?dataset=TaiwanStockPrice&data_id=00981A&start_date=${startStr}`).catch(() => ({ data: [] })),
        fetchJson(`${baseUrl}?dataset=TaiwanStockPrice&data_id=00991A&start_date=${startStr}`).catch(() => ({ data: [] })),
    ]);

    const txDayByDate = {};
    let latestAfterMarket = null;

    // 1. Parse institutional options by date
    const instByDate = {};
    for (const row of (optRes.data || [])) {
        const d = row.date;
        if (!d) continue;
        if (!instByDate[d]) instByDate[d] = {};
        const inst = row.institutional_investors || '';
        const cp = row.call_put || '';
        const isForeign = inst.includes('外資') || inst.toLowerCase().includes('foreign');
        const isDealer = inst.includes('自營') || inst.toLowerCase().includes('dealer');
        const isTrust = inst.includes('投信') || inst.toLowerCase().includes('trust');
        const isCall = cp.includes('買') || cp.toLowerCase().includes('call');
        const isPut = cp.includes('賣') || cp.toLowerCase().includes('put');
        const prefix = isForeign ? 'foreign' : (isDealer ? 'dealer' : (isTrust ? 'trust' : 'other'));
        const cpTag = isCall ? 'call' : (isPut ? 'put' : 'unknown');
        if (prefix === 'other' || cpTag === 'unknown') continue;
        instByDate[d][`${prefix}_${cpTag}_b_cnt`] = parseInt(row.long_open_interest_balance_volume || 0, 10);
        instByDate[d][`${prefix}_${cpTag}_b_amt`] = parseInt(row.long_open_interest_balance_amount || 0, 10);
        instByDate[d][`${prefix}_${cpTag}_s_cnt`] = parseInt(row.short_open_interest_balance_volume || 0, 10);
        instByDate[d][`${prefix}_${cpTag}_s_amt`] = parseInt(row.short_open_interest_balance_amount || 0, 10);
    }

    // 2. Parse daily close prices by date
    const toPriceMap = (arr) => {
        const m = {};
        for (const r of (arr || [])) {
            if (r.date && r.close > 0) m[r.date] = Number(r.close);
        }
        return m;
    };
    const taiexMap = toPriceMap(taiexRes.data);
    const tsmcMap = toPriceMap(tsmcRes.data);
    const etf50Map = toPriceMap(etf50Res.data);
    const etf981Map = toPriceMap(etf981Res.data);
    const etf991Map = toPriceMap(etf991Res.data);

    // 3. Append any new trading dates that exist in FinMind but not yet in rawData
    const existingDates = new Set(rawData.map(r => r.date));
    const candidateDates = new Set([...Object.keys(taiexMap), ...Object.keys(instByDate)]);
    const newDates = [...candidateDates].filter(d => d > lastRec.date && !existingDates.has(d)).sort();

    let addedDays = 0;
    for (const dStr of newDates) {
        const prev = rawData[rawData.length - 1];
        const S_taiex = taiexMap[dStr] || prev.taiex;
        const S_tsmc = tsmcMap[dStr] || prev.tsmc;
        if (!taiexMap[dStr] && !instByDate[dStr]) continue;

        const expiry_weekly = getNextWeeklyExpiryDate(dStr);
        const expiry_monthly = getNextMonthlyExpiryDate(dStr);
        const curDate = new Date(dStr);
        const days_w = Math.max(1, Math.round((new Date(expiry_weekly) - curDate) / 86400000));
        const days_m = Math.max(1, Math.round((new Date(expiry_monthly) - curDate) / 86400000));

        // Compute 20-day annualized volatility
        const recent = rawData.slice(-20);
        const calcVol = (getter, latestVal, fallback) => {
            const vals = [...recent.map(getter), latestVal];
            if (vals.length < 5) return fallback;
            const rets = [];
            for (let i = 1; i < vals.length; i++) {
                if (vals[i - 1] > 0) rets.push((vals[i] - vals[i - 1]) / vals[i - 1]);
            }
            const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
            const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, rets.length - 1);
            return Math.sqrt(variance) * Math.sqrt(252);
        };
        const vol_taiex = calcVol(r => r.taiex, S_taiex, prev.taiex_vol);
        const vol_tsmc = calcVol(r => r.tsmc, S_tsmc, prev.tsmc_vol);

        const newRecord = {
            date: dStr,
            taiex: S_taiex,
            tsmc: S_tsmc,
            etf_0050: etf50Map[dStr] ?? prev.etf_0050,
            etf_981: etf981Map[dStr] ?? prev.etf_981,
            etf_991: etf991Map[dStr] ?? prev.etf_991,
            taiex_vol: vol_taiex,
            tsmc_vol: vol_tsmc,
            expiry_date_monthly: expiry_monthly,
            expiry_date_weekly: expiry_weekly,
            days_to_expiry_monthly: days_m,
            days_to_expiry_weekly: days_w,
            betas: { ...prev.betas },
            options: buildOptionsChainForRecord(S_taiex, vol_taiex, S_tsmc, vol_tsmc, days_w / 365.0, days_m / 365.0),
            institutional_options: null
        };
        rawData.push(newRecord);
        addedDays++;
    }

    // 4. Backfill / refresh tx_futures & institutional_options across recent records
    let updatedChips = 0;
    for (let i = 0; i < rawData.length; i++) {
        const rec = rawData[i];
        if (txDayByDate[rec.date]) {
            rec.tx_futures = txDayByDate[rec.date].close;
            rec.tx_contract = txDayByDate[rec.date].contract_date;
        }
        const tData = instByDate[rec.date];
        if (!tData || Object.keys(tData).length === 0) continue;

        const prevInst = i > 0 && rawData[i - 1].institutional_options ? rawData[i - 1].institutional_options : null;
        const f_bp_cnt = tData.foreign_put_b_cnt ?? 0;
        const f_bp_amt = tData.foreign_put_b_amt ?? 0;
        const f_sp_cnt = tData.foreign_put_s_cnt ?? 0;
        const f_sp_amt = tData.foreign_put_s_amt ?? 0;
        const f_bc_cnt = tData.foreign_call_b_cnt ?? 0;
        const f_bc_amt = tData.foreign_call_b_amt ?? 0;
        const f_sc_cnt = tData.foreign_call_s_cnt ?? 0;
        const f_sc_amt = tData.foreign_call_s_amt ?? 0;

        const foreign_sp_bp_diff = prevInst
            ? (f_sp_amt - (prevInst.foreign_sp_amt || 0)) - (f_bp_amt - (prevInst.foreign_bp_amt || 0))
            : 0;
        const foreign_bc_sc_diff = prevInst
            ? (f_bc_amt - (prevInst.foreign_bc_amt || 0)) - (f_sc_amt - (prevInst.foreign_sc_amt || 0))
            : 0;

        const prevSelfInst = rec.institutional_options || {};
        rec.institutional_options = {
            ...prevSelfInst,
            foreign_bp_cnt: f_bp_cnt,
            foreign_bp_amt: f_bp_amt,
            foreign_sp_cnt: f_sp_cnt,
            foreign_sp_amt: f_sp_amt,
            foreign_sp_bp_diff,
            foreign_bc_cnt: f_bc_cnt,
            foreign_bc_amt: f_bc_amt,
            foreign_sc_cnt: f_sc_cnt,
            foreign_sc_amt: f_sc_amt,
            foreign_bc_sc_diff,
            dealer_bp_cnt: tData.dealer_put_b_cnt ?? 0,
            dealer_bp_amt: tData.dealer_put_b_amt ?? 0,
            dealer_sp_cnt: tData.dealer_put_s_cnt ?? 0,
            dealer_sp_amt: tData.dealer_put_s_amt ?? 0,
            dealer_bc_amt: tData.dealer_call_b_amt ?? 0,
            dealer_sc_amt: tData.dealer_call_s_amt ?? 0,
        };
        updatedChips++;
    }

    if (latestAfterMarket && rawData.length > 0) {
        const latestRec = rawData[rawData.length - 1];
        latestRec.tx_after_market = latestAfterMarket.close;
        latestRec.tx_after_date = latestAfterMarket.date;
        latestRec.tx_after_spread = latestAfterMarket.spread;
    }

    return { addedDays, updatedChips };
}

// ─────────────────────────────────────────────
// REFRESH DATA & INSTITUTIONAL OPTIONS PIPELINE
// ─────────────────────────────────────────────
let isRefreshing = false;
async function handleRefreshData() {
    if (isRefreshing) return;
    isRefreshing = true;

    // UI Feedback: spinning animation & status
    if (refreshIcon) refreshIcon.classList.add('spin-animation');
    if (btnRefreshData) btnRefreshData.disabled = true;
    if (btnTableRefresh) {
        btnTableRefresh.disabled = true;
        btnTableRefresh.innerHTML = '<span class="spin-animation">⏳</span> 更新中...';
    }
    dataStatusBadge.innerHTML = '<span class="dot yellow"></span> 正在同步最新籌碼與行情...';

    showFetchStatus('<span class="spin">⟳</span> 正在從期交所/FinMind 與 GitHub 即時獲取最新行情與外資期權籌碼...');

    try {
        const timestamp = Date.now();
        const prevStartDate = rawData[parseInt(startSelect.value)]?.date;

        // 1. Fetch static data.json from both local & GitHub, pick the newer one
        const candidates = [];
        try {
            const rLocal = await fetch('./data/data.json?v=' + timestamp, { cache: 'no-store' });
            if (rLocal.ok) {
                const dLocal = await rLocal.json();
                if (Array.isArray(dLocal) && dLocal.length > 0) candidates.push(dLocal);
            }
        } catch (e) { /* ignore */ }
        try {
            const rRemote = await fetch('https://raw.githubusercontent.com/pilimesai/cover-call/main/data/data.json?v=' + timestamp, { cache: 'no-store' });
            if (rRemote.ok) {
                const dRemote = await rRemote.json();
                if (Array.isArray(dRemote) && dRemote.length > 0) candidates.push(dRemote);
            }
        } catch (e) { /* ignore */ }

        if (candidates.length > 0) {
            candidates.sort((a, b) => (b[b.length - 1].date).localeCompare(a[a.length - 1].date));
            rawData = candidates[0];
            window.rawData = rawData;
            window.__LAST_DATA_JSON_AT__ = Date.now();
        }

        // 2. Real-time browser sync with FinMind API & Live Intraday Quotes
        try {
            await syncLiveFinMindData();
        } catch (liveErr) {
            console.warn('Live FinMind sync warning:', liveErr);
        }
        try {
            await syncRealtimeIntradayQuotes();
        } catch (rtErr) {
            console.warn('Realtime quote sync warning:', rtErr);
        }

        // 3. Re-populate dropdowns (preserving user's start date, setting end date to latest)
        populateDropdowns();
        if (prevStartDate) {
            const foundStartIdx = rawData.findIndex(r => r.date === prevStartDate);
            if (foundStartIdx >= 0 && foundStartIdx < rawData.length - 1) {
                startSelect.value = foundStartIdx;
            }
        }
        endSelect.value = rawData.length - 1;

        // 4. Re-render all components
        updateRecommendation();
        runBacktest();
        renderInstitutionalOptionsTable();
        if (window.PositionManager && typeof window.PositionManager.syncMargins === 'function') {
            window.PositionManager.syncMargins().catch(() => { });
        }
        if (typeof window.scanAllStrategyLights === 'function') {
            window.scanAllStrategyLights(false);
        }

        const latestRec = rawData[rawData.length - 1];
        const validInst = rawData.filter(r => r.institutional_options);
        const latestInstDate = validInst.length > 0 ? validInst[validInst.length - 1].date : latestRec.date;

        updateLiveStatusBadge(latestRec);
        showFetchStatus(`✅ 即時行情與籌碼同步完成！最新報價日：<strong>${latestRec.date}</strong>（加權 <strong>${Math.round(latestRec.taiex).toLocaleString()}</strong>｜台指期 <strong>${Math.round(latestRec.tx_after_market || latestRec.tx_futures || latestRec.taiex).toLocaleString()}</strong>）｜最新法人籌碼日：<strong>${latestInstDate}</strong>`, 'success');
        setTimeout(() => hideFetchStatus(), 4500);
    } catch (err) {
        console.error('Refresh error:', err);
        dataStatusBadge.innerHTML = '<span class="dot red"></span> 更新失敗';
        showFetchStatus(`⚠️ 數據同步失敗: ${err.message}，請稍後重試。`, 'warning');
        setTimeout(() => hideFetchStatus(), 5000);
    } finally {
        isRefreshing = false;
        if (refreshIcon) refreshIcon.classList.remove('spin-animation');
        if (btnRefreshData) btnRefreshData.disabled = false;
        if (btnTableRefresh) {
            btnTableRefresh.disabled = false;
            btnTableRefresh.innerHTML = '<span>🔄</span> 立即更新籌碼';
        }
    }
}


// ─────────────────────────────────────────────────────────────
// ⚡ REAL-TIME INTRADAY QUOTE ENGINE (盤中即時報價直連：加權指數、台指期、台積電、0050、00981A)
// 來源：cnyes 即時報價 API (支援瀏覽器 CORS: Access-Control-Allow-Origin: *)
// ─────────────────────────────────────────────────────────────
let intradayPollTimer = null;

function formatTwTimeFromEpochSec(epochSec) {
    if (!epochSec || isNaN(epochSec)) return null;
    const d = new Date(Number(epochSec) * 1000 + 8 * 3600000);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mi = String(d.getUTCMinutes()).padStart(2, '0');
    const ss = String(d.getUTCSeconds()).padStart(2, '0');
    return { dateStr: `${yyyy}-${mm}-${dd}`, timeStr: `${hh}:${mi}:${ss}`, hours: d.getUTCHours(), minutes: d.getUTCMinutes() };
}

function updateLiveStatusBadge(rec) {
    if (!dataStatusBadge || !rec) return;
    const taiexVal = Math.round(rec.taiex).toLocaleString();
    const chg = rec.taiex_change;
    const chgHtml = (typeof chg === 'number' && !isNaN(chg))
        ? `<span style="color:${chg >= 0 ? '#34d399' : '#f87171'}; font-weight:700; margin-left:3px;">${chg >= 0 ? '▲' : '▼'}${Math.abs(Math.round(chg))}</span>`
        : '';
    const txVal = rec.tx_after_market || rec.tx_futures;
    const txHtml = txVal ? ` ｜ 期 ${Math.round(txVal).toLocaleString()}` : '';
    const timeTag = rec.live_quote_time ? ` (${rec.date.slice(5)} ${rec.live_quote_time.slice(0, 5)})` : ` (${rec.date})`;
    dataStatusBadge.innerHTML = `<span class="dot green"></span> 加權 ${taiexVal}${chgHtml}${txHtml}${timeTag}`;

    // 共享盤中即時報價給所有子策略分頁（結算套利 / 斷頭搶反彈 / 近遠月價差）
    const prev5Rec = (rawData && rawData.length > 5) ? rawData[rawData.length - 6] : null;
    const ret5Pct = (prev5Rec && prev5Rec.taiex > 0) ? ((Number(rec.taiex) / Number(prev5Rec.taiex) - 1) * 100) : 0;
    const sharedQuote = {
        taiex: Number(rec.taiex) || 0,
        taiexChange: Number(rec.taiex_change || 0),
        taiexVol: Number(rec.taiex_vol || 0.35),
        ret5Pct,
        expiryWeekly: rec.expiry_date_weekly || '',
        expiryMonthly: rec.expiry_date_monthly || '',
        daysToExpiryMonthly: Number(rec.days_to_expiry_monthly || 20),
        txNear: Number(rec.tx_after_market || rec.tx_futures || 0) || null,
        txChange: Number(rec.tx_after_spread || 0),
        quoteTime: rec.live_quote_time ? rec.live_quote_time.slice(0, 5) : '',
        date: rec.date || '',
        updatedAt: Date.now()
    };
    window.__SHARED_LIVE_QUOTE__ = sharedQuote;
    ['limit3b-frame', 'bullcall-frame', 'calendar-frame'].forEach(fid => {
        const f = document.getElementById(fid);
        if (f && f.contentWindow) {
            try { f.contentWindow.postMessage({ type: 'SHARED_LIVE_QUOTE', payload: sharedQuote }, '*'); } catch (e) { }
        }
    });
}

async function syncRealtimeIntradayQuotes() {
    if (!rawData || rawData.length === 0) return false;
    const symbols = [
        'TWS:TSE01:INDEX',
        'TWF:TXF:FUTURES',
        'TWS:2330:STOCK',
        'TWS:0050:STOCK',
        'TWS:00981A:STOCK',
        'TWS:00991A:STOCK'
    ].join(',');
    const url = `https://ws.api.cnyes.com/ws/api/v1/quote/quotes/${symbols}?column=I&_=${Date.now()}`;
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`Quote API HTTP ${resp.status}`);
    const json = await resp.json();
    const items = json && Array.isArray(json.data) ? json.data : [];
    if (items.length === 0) return false;

    const byCode = {};
    for (const it of items) {
        if (it && it['0']) byCode[it['0']] = it;
    }

    const qTaiex = byCode['TWS:TSE01:INDEX'];
    const qTxf = byCode['TWF:TXF:FUTURES'];
    const qTsmc = byCode['TWS:2330:STOCK'];
    const q0050 = byCode['TWS:0050:STOCK'];
    const q00981 = byCode['TWS:00981A:STOCK'];
    const q00991 = byCode['TWS:00991A:STOCK'];

    if (!qTaiex || !(Number(qTaiex['6']) > 0)) return false;

    const spotPrice = Number(qTaiex['6']);
    const spotChange = Number(qTaiex['11'] || 0);
    const spotTimeInfo = formatTwTimeFromEpochSec(qTaiex['200007']);
    const quoteDate = spotTimeInfo ? spotTimeInfo.dateStr : rawData[rawData.length - 1].date;

    let targetRec = rawData[rawData.length - 1];

    // 若盤中即時報價日期比資料庫最新日期還新（例如今日 09:00 開盤後 GitHub 尚未跑排程），自動建立今日即時記錄！
    if (quoteDate > targetRec.date) {
        const prev = targetRec;
        const expiry_weekly = getNextWeeklyExpiryDate(quoteDate);
        const expiry_monthly = getNextMonthlyExpiryDate(quoteDate);
        const curDate = new Date(quoteDate);
        const days_w = Math.max(1, Math.round((new Date(expiry_weekly) - curDate) / 86400000));
        const days_m = Math.max(1, Math.round((new Date(expiry_monthly) - curDate) / 86400000));
        const S_tsmc_new = (qTsmc && Number(qTsmc['6']) > 0) ? Number(qTsmc['6']) : prev.tsmc;
        const newRec = {
            date: quoteDate,
            taiex: spotPrice,
            tsmc: S_tsmc_new,
            etf_0050: (q0050 && Number(q0050['6']) > 0) ? Number(q0050['6']) : prev.etf_0050,
            etf_981: (q00981 && Number(q00981['6']) > 0) ? Number(q00981['6']) : prev.etf_981,
            etf_991: (q00991 && Number(q00991['6']) > 0) ? Number(q00991['6']) : prev.etf_991,
            taiex_vol: prev.taiex_vol,
            tsmc_vol: prev.tsmc_vol,
            expiry_date_monthly: expiry_monthly,
            expiry_date_weekly: expiry_weekly,
            days_to_expiry_monthly: days_m,
            days_to_expiry_weekly: days_w,
            betas: { ...prev.betas },
            options: buildOptionsChainForRecord(spotPrice, prev.taiex_vol, S_tsmc_new, prev.tsmc_vol, days_w / 365.0, days_m / 365.0),
            institutional_options: prev.institutional_options ? { ...prev.institutional_options } : null,
            tx_futures: prev.tx_futures,
            tx_after_market: prev.tx_after_market,
            tx_after_date: prev.tx_after_date,
        };
        rawData.push(newRec);
        window.rawData = rawData;
        targetRec = newRec;
    } else if (quoteDate === targetRec.date) {
        targetRec.taiex = spotPrice;
        if (qTsmc && Number(qTsmc['6']) > 0) targetRec.tsmc = Number(qTsmc['6']);
        if (q0050 && Number(q0050['6']) > 0) targetRec.etf_0050 = Number(q0050['6']);
        if (q00981 && Number(q00981['6']) > 0) targetRec.etf_981 = Number(q00981['6']);
        if (q00991 && Number(q00991['6']) > 0) targetRec.etf_991 = Number(q00991['6']);
        const days_w = Math.max(1, targetRec.days_to_expiry_weekly || 5);
        const days_m = Math.max(1, targetRec.days_to_expiry_monthly || 15);
        targetRec.options = buildOptionsChainForRecord(targetRec.taiex, targetRec.taiex_vol, targetRec.tsmc, targetRec.tsmc_vol, days_w / 365.0, days_m / 365.0);
    }

    targetRec.taiex_change = spotChange;
    if (spotTimeInfo) targetRec.live_quote_time = spotTimeInfo.timeStr;

    // 同步更新台指期 (TWF:TXF:FUTURES) 即時報價
    if (qTxf && Number(qTxf['6']) > 0) {
        const txfPrice = Number(qTxf['6']);
        const txfChange = Number(qTxf['11'] || 0);
        const txfPrevClose = Number(qTxf['21'] || 0);
        const txfTimeInfo = formatTwTimeFromEpochSec(qTxf['200007']);
        const txfMins = txfTimeInfo ? (txfTimeInfo.hours * 60 + txfTimeInfo.minutes) : 900;
        const isDaySessionQuote = (txfMins >= 525 && txfMins <= 828); // 08:45 ~ 13:48

        if (isDaySessionQuote) {
            targetRec.tx_futures = txfPrice;
            targetRec.tx_after_market = txfPrice;
            targetRec.tx_after_date = txfTimeInfo ? txfTimeInfo.dateStr : targetRec.date;
        } else {
            // 夜盤時段：若原本尚無日盤收盤價，則以夜盤參考價 (21 欄位 = 日盤結算價) 作為日盤基準
            if (!targetRec.tx_futures && txfPrevClose > 0) {
                targetRec.tx_futures = txfPrevClose;
            }
            targetRec.tx_after_market = txfPrice;
            targetRec.tx_after_date = txfTimeInfo ? txfTimeInfo.dateStr : targetRec.date;
            targetRec.tx_after_spread = txfChange;
        }
    }

    updateLiveStatusBadge(targetRec);
    return true;
}

function startIntradayAutoPolling() {
    if (intradayPollTimer) clearInterval(intradayPollTimer);
    intradayPollTimer = setInterval(async () => {
        const chk = document.getElementById('chk-live-intraday');
        if (!chk || !chk.checked || document.hidden || isRefreshing) return;
        try {
            const ok = await syncRealtimeIntradayQuotes();
            if (ok) {
                updateRecommendation();
            }
        } catch (e) {
            // 靜默忽略背景輪詢網路瞬斷
        }
    }, 15000);
}

// ─────────────────────────────────────────────────────────────
// 🔄 全自動資料保鮮＆改版偵測引擎 (v152)：免手動 F5 自動同步每日盤後籌碼與新版網頁
// ─────────────────────────────────────────────────────────────
let dailyFreshTimer = null;
let isSilentDataSyncing = false;
let lastSilentCheckAt = 0;
let lastVersionCheckAt = 0;
let lastFinMindSilentAt = 0;

function computeDataFingerprint(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return '';
    const last = arr[arr.length - 1];
    let lastInstDate = '';
    let instSig = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        const io = arr[i] && arr[i].institutional_options;
        if (io) {
            lastInstDate = arr[i].date || '';
            instSig = `${io.foreign_call_b_amt ?? ''}_${io.foreign_put_b_amt ?? ''}_${io.foreign_put_s_amt ?? ''}`;
            break;
        }
    }
    const microDate = [...arr].reverse().find(r => r && r.options_micro && r.options_micro.atm_iv != null)?.date || '';
    return `${arr.length}|${last.date}|${Math.round(last.taiex || 0)}|${lastInstDate}|${instSig}|${microDate}`;
}

function getLatestInstDateFromArr(arr) {
    if (!Array.isArray(arr)) return '';
    for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i] && arr[i].institutional_options) return arr[i].date || '';
    }
    return '';
}

async function fetchLatestDataJsonBest() {
    const ts = Date.now();
    const fetchOne = async (url, timeoutMs) => {
        const opts = { cache: 'no-store' };
        if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
            opts.signal = AbortSignal.timeout(timeoutMs);
        }
        const r = await fetch(url, opts);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = await r.json();
        if (!Array.isArray(d) || d.length === 0) throw new Error('Empty data.json');
        return d;
    };
    const results = await Promise.allSettled([
        fetchOne('./data/data.json?v=' + ts, 8000),
        fetchOne('https://raw.githubusercontent.com/pilimesai/cover-call/main/data/data.json?v=' + ts, 5000),
    ]);
    const cands = results.filter(r => r.status === 'fulfilled' && Array.isArray(r.value) && r.value.length > 0).map(r => r.value);
    if (cands.length === 0) throw new Error('無法載入 data.json');
    cands.sort((a, b) => {
        const dCmp = (b[b.length - 1].date || '').localeCompare(a[a.length - 1].date || '');
        if (dCmp !== 0) return dCmp;
        const iCmp = getLatestInstDateFromArr(b).localeCompare(getLatestInstDateFromArr(a));
        if (iCmp !== 0) return iCmp;
        return b.length - a.length;
    });
    return cands[0];
}

function broadcastSubpageAutoRefresh(force = false) {
    const frameIds = ['bullcall-frame', 'calendar-frame', 'elnino-frame', 'water-frame', 'powergrid-frame'];
    for (const id of frameIds) {
        const fr = document.getElementById(id);
        if (fr && fr.getAttribute('src') && fr.contentWindow) {
            try {
                fr.contentWindow.postMessage({ type: 'AUTO_REFRESH_DATA', force: !!force, ts: Date.now() }, '*');
            } catch (_) { }
        }
    }
}

window.silentAutoRefreshDailyData = async function (force = false) {
    if (isSilentDataSyncing || isRefreshing) return false;
    const now = Date.now();
    if (!force && (now - lastSilentCheckAt) < 60000) return false;
    lastSilentCheckAt = now;
    isSilentDataSyncing = true;
    try {
        const prevFp = computeDataFingerprint(rawData);
        const freshArr = await fetchLatestDataJsonBest();
        window.__LAST_DATA_JSON_AT__ = Date.now();
        let nextFp = computeDataFingerprint(freshArr);
        let changed = (nextFp !== prevFp);

        // 若正值平日 15:25 後且靜態 data.json 尚未有當日外資籌碼，每 15 分鐘補查一次 FinMind
        const twNow = new Date(Date.now() + 8 * 3600 * 1000);
        const twDow = twNow.getUTCDay();
        const twHm = twNow.getUTCHours() * 100 + twNow.getUTCMinutes();
        const twToday = twNow.toISOString().slice(0, 10);
        const freshInstDate = getLatestInstDateFromArr(freshArr);

        if (changed) {
            const prevStartDate = rawData && startSelect ? rawData[parseInt(startSelect.value)]?.date : null;
            const wasAtEnd = rawData && endSelect ? (parseInt(endSelect.value) >= rawData.length - 1) : true;
            rawData = freshArr;
            window.rawData = rawData;

            if (twDow >= 1 && twDow <= 5 && twHm >= 1525 && freshInstDate < twToday && (now - lastFinMindSilentAt) >= 15 * 60000) {
                lastFinMindSilentAt = now;
                try { await syncLiveFinMindData(); } catch (_) { }
            }
            try { await syncRealtimeIntradayQuotes(); } catch (_) { }

            populateDropdowns();
            if (prevStartDate) {
                const foundIdx = rawData.findIndex(r => r.date === prevStartDate);
                if (foundIdx >= 0 && foundIdx < rawData.length - 1) startSelect.value = foundIdx;
            }
            if (wasAtEnd) endSelect.value = rawData.length - 1;

            updateRecommendation();
            runBacktest();
            renderInstitutionalOptionsTable();
            const latestRec = rawData[rawData.length - 1];
            updateLiveStatusBadge(latestRec);
            if (window.PositionManager && typeof window.PositionManager.syncMargins === 'function') {
                window.PositionManager.syncMargins().catch(() => { });
            }
            if (typeof window.scanAllStrategyLights === 'function') {
                window.scanAllStrategyLights(false);
            }
            broadcastSubpageAutoRefresh(true);

            const latestInstDate = getLatestInstDateFromArr(rawData) || latestRec.date;
            if (typeof showFetchStatus === 'function') {
                showFetchStatus(`✅ 已背景自動同步最新盤後資料（報價 <strong>${latestRec.date}</strong>｜籌碼 <strong>${latestInstDate}</strong>）`, 'success');
                setTimeout(() => { if (typeof hideFetchStatus === 'function') hideFetchStatus(); }, 4000);
            }
            return true;
        } else if (twDow >= 1 && twDow <= 5 && twHm >= 1525 && freshInstDate < twToday && (now - lastFinMindSilentAt) >= 15 * 60000) {
            lastFinMindSilentAt = now;
            try {
                const fmRes = await syncLiveFinMindData();
                if (fmRes && (fmRes.addedDays > 0 || fmRes.updatedChips > 0)) {
                    populateDropdowns();
                    endSelect.value = rawData.length - 1;
                    updateRecommendation();
                    runBacktest();
                    renderInstitutionalOptionsTable();
                    updateLiveStatusBadge(rawData[rawData.length - 1]);
                    if (typeof window.scanAllStrategyLights === 'function') window.scanAllStrategyLights(false);
                    broadcastSubpageAutoRefresh(true);
                    return true;
                }
            } catch (_) { }
        }
        return false;
    } catch (e) {
        console.warn('Silent daily data auto-refresh skipped:', e);
        return false;
    } finally {
        isSilentDataSyncing = false;
    }
};

async function checkAppVersionUpdate(force = false) {
    const meta = document.querySelector('meta[name="app-version"]');
    const localVer = meta ? parseInt(meta.getAttribute('content') || '0', 10) : 0;
    if (!localVer) return;
    const now = Date.now();
    if (!force && (now - lastVersionCheckAt) < 5 * 60000) return;
    lastVersionCheckAt = now;
    try {
        const res = await fetch('./index.html?t=' + now, { cache: 'no-store' });
        if (!res.ok) return;
        const html = await res.text();
        const m = html.match(/<meta\s+name=["']app-version["']\s+content=["'](\d+)["']/i);
        if (!m) return;
        const remoteVer = parseInt(m[1], 10);
        if (remoteVer > localVer) {
            const reloadedKey = 'cc_auto_reloaded_ver';
            const prevReloaded = parseInt(sessionStorage.getItem(reloadedKey) || '0', 10);
            const activeTag = (document.activeElement && document.activeElement.tagName || '').toUpperCase();
            const isEditing = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
            if (!isEditing && prevReloaded < remoteVer) {
                sessionStorage.setItem(reloadedKey, String(remoteVer));
                if (typeof showFetchStatus === 'function') {
                    showFetchStatus(`🚀 偵測到網站新版 (v${remoteVer})，正在自動切換至最新畫面...`, 'success');
                }
                setTimeout(() => window.location.reload(), 1200);
            } else if (typeof showFetchStatus === 'function') {
                showFetchStatus(`🚀 網站已部署新版 (v${remoteVer}) — <a href="javascript:location.reload()" style="color:#6ee7b7;font-weight:700;text-decoration:underline;">點此立即套用</a>`, 'success');
            }
        }
    } catch (_) { }
}

function startDailyDataAutoFreshness() {
    if (dailyFreshTimer) clearInterval(dailyFreshTimer);
    dailyFreshTimer = setInterval(() => {
        if (document.hidden) return;
        window.silentAutoRefreshDailyData(false);
        checkAppVersionUpdate(false);
    }, 5 * 60 * 1000);

    const onReturnForeground = () => {
        if (document.hidden) return;
        window.silentAutoRefreshDailyData(false);
        checkAppVersionUpdate(false);
        broadcastSubpageAutoRefresh(false);
    };
    window.addEventListener('focus', onReturnForeground);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) onReturnForeground();
    });
}


// ─────────────────────────────────────────────────────────────
// 🗂️ 主分頁切換 (分頁一：Covered Call / 分頁二：結算套利 / 分頁三：套利策略 / 分頁四：近遠月價差)
// ─────────────────────────────────────────────────────────────
let tabIframeResizeTimer = null;

function resizeIframeById(frameId) {
    const frame = document.getElementById(frameId);
    if (!frame) return;
    try {
        const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
        if (doc && doc.documentElement) {
            const h = Math.max(doc.body ? doc.body.scrollHeight : 0, doc.documentElement.scrollHeight);
            if (h > 300) frame.style.height = (h + 24) + 'px';
        }
    } catch (e) { /* ignore */ }
}

function resizeArbitrageIframe() {
    resizeIframeById('arbitrage-frame');
}

window.syncQuotesToLimit3B = function () {
    const frame = document.getElementById('limit3b-frame');
    if (!frame || !rawData || rawData.length === 0) return;
    const latest = rawData[rawData.length - 1];
    try {
        const win = frame.contentWindow;
        const doc = frame.contentDocument || (win && win.document);
        if (!doc) return;
        const idxEl = doc.getElementById('in-idx-3b');
        if (idxEl && latest.taiex > 0) {
            idxEl.value = String(Math.round(latest.taiex));
            if (typeof win.calc3B === 'function') win.calc3B();
        }
        const btn = document.getElementById('btn-sync-3b-quote');
        if (btn) {
            const old = btn.textContent;
            btn.textContent = `✅ 已帶入大盤 ${Math.round(latest.taiex).toLocaleString()}`;
            setTimeout(() => { btn.textContent = old; }, 2500);
        }
        resizeIframeById('limit3b-frame');
    } catch (e) { console.warn('Sync to 3-B iframe failed:', e); }
};

window.syncQuotesToArbitrage = function () {
    const frame = document.getElementById('arbitrage-frame');
    if (!frame || !rawData || rawData.length === 0) return;
    const latest = rawData[rawData.length - 1];
    try {
        const win = frame.contentWindow;
        const doc = frame.contentDocument || (win && win.document);
        if (!doc) return;
        const idxEl = doc.getElementById('in-idx-3b');
        if (idxEl && latest.taiex > 0) {
            idxEl.value = String(Math.round(latest.taiex));
            if (typeof win.calc3B === 'function') win.calc3B();
        }
        const tsmcSpotEl = doc.getElementById('in-spot-4') || doc.getElementById('in-stock-4');
        if (tsmcSpotEl && latest.tsmc > 0) {
            tsmcSpotEl.value = String(latest.tsmc);
            if (typeof win.calc4 === 'function') win.calc4();
        }
        const btn = document.getElementById('btn-sync-arb-quotes');
        if (btn) {
            const old = btn.textContent;
            btn.textContent = `✅ 已帶入台積電 ${latest.tsmc}`;
            setTimeout(() => { btn.textContent = old; }, 2500);
        }
        resizeArbitrageIframe();
    } catch (e) { console.warn('Sync to arbitrage iframe failed:', e); }
};

window.switchMainTab = function (tab) {
    const tabs = [
        { key: 'covercall', pane: 'tab-pane-covercall', btn: 'main-tab-btn-cc', frame: null },
        { key: 'limit3b', pane: 'tab-pane-limit3b', btn: 'main-tab-btn-3b', frame: 'limit3b-frame' },
        { key: 'bullcall', pane: 'tab-pane-bullcall', btn: 'main-tab-btn-bc', frame: 'bullcall-frame' },
        { key: 'ioc3a', pane: 'tab-pane-ioc3a', btn: 'main-tab-btn-ioc', frame: 'ioc3a-frame' },
        { key: 'txspread', pane: 'tab-pane-txspread', btn: 'main-tab-btn-txs', frame: 'txspread-frame' },
        { key: 'ssfarb', pane: 'tab-pane-ssfarb', btn: 'main-tab-btn-ssf', frame: 'ssfarb-frame' },
        { key: 'calendar', pane: 'tab-pane-calendar', btn: 'main-tab-btn-cs', frame: 'calendar-frame' },
        { key: 'elnino', pane: 'tab-pane-elnino', btn: 'main-tab-btn-en', frame: 'elnino-frame' },
        { key: 'water', pane: 'tab-pane-water', btn: 'main-tab-btn-wt', frame: 'water-frame' },
        { key: 'powergrid', pane: 'tab-pane-powergrid', btn: 'main-tab-btn-pg', frame: 'powergrid-frame' },
        { key: 'liveopt', pane: 'tab-pane-liveopt', btn: 'main-tab-btn-lo', frame: 'liveopt-frame' },
        { key: 'industry', pane: 'tab-pane-industry', btn: 'main-tab-btn-ind', frame: 'industry-frame' },
    ];
    const activeCfg = tabs.find(t => t.key === tab) || tabs[0];

    tabs.forEach(t => {
        const isActive = t.key === activeCfg.key;
        const paneEl = document.getElementById(t.pane);
        const btnEl = document.getElementById(t.btn);
        if (paneEl) paneEl.classList.toggle('hidden', !isActive);
        if (btnEl) {
            btnEl.classList.toggle('active', isActive);
            btnEl.setAttribute('aria-selected', String(isActive));
        }
    });

    if (tabIframeResizeTimer) { clearInterval(tabIframeResizeTimer); tabIframeResizeTimer = null; }

    if (activeCfg.frame) {
        const frame = document.getElementById(activeCfg.frame);
        if (frame) {
            if (!frame.getAttribute('src')) {
                frame.onload = () => {
                    resizeIframeById(activeCfg.frame);
                    setTimeout(() => resizeIframeById(activeCfg.frame), 500);
                    if (window.__SHARED_LIVE_QUOTE__ && frame.contentWindow) {
                        try { frame.contentWindow.postMessage({ type: 'SHARED_LIVE_QUOTE', payload: window.__SHARED_LIVE_QUOTE__ }, '*'); } catch (e) { }
                    }
                };
                frame.setAttribute('src', frame.getAttribute('data-src'));
            } else {
                resizeIframeById(activeCfg.frame);
                if (frame.contentWindow) {
                    try { frame.contentWindow.postMessage({ type: 'AUTO_REFRESH_DATA', force: false, ts: Date.now() }, '*'); } catch (_) { }
                }
            }
            tabIframeResizeTimer = setInterval(() => resizeIframeById(activeCfg.frame), 1000);
        }
    } else if (typeof chartInstance !== 'undefined' && chartInstance) {
        try { chartInstance.resize(); } catch (e) { }
    }

    try { localStorage.setItem('cc_active_main_tab', activeCfg.key); } catch (e) { }
};

// ─────────────────────────────────────────────────────────────
// 🚦 最頂部：全策略綠燈總掃描引擎 (v102)
// 自動掃描 5 大策略（農糧東鹼 / 缺電重電 / 水庫缺水 / 近遠月價差 / 斷頭搶反彈）
// 與各分頁內綠燈判定規則 100% 一致，亮綠燈時於頁面最上方醒目提示並可一鍵跳轉
// ─────────────────────────────────────────────────────────────
(function () {
    const WRA_STORAGE_KEY = 'water_radar_wra_light_v1';

    async function fetchJsonSafe(url) {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    function evalElNino(d) {
        const lead = d && d.leading_1708;
        if (!lead) return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'idle', badge: '⚪ 無資料', detail: '' };
        const anyFail = (lead.filters || []).some(f => f.status === 'fail');
        const lv = lead.verdict && lead.verdict.level;
        const actSyms = (lead.triggers || []).filter(t => t.status === 'triggered').map(t => t.symbol).join('+');
        if (anyFail) {
            return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'red', badge: '🔴 禁買避開', detail: '觸發禁買濾網' };
        }
        if (lv === 'strong_buy' || lv === 'buy_caution') {
            return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'green', badge: '🟢 雙核買進', detail: actSyms ? `${actSyms} 共振 → 1708 東鹼 (PF 20.3)` : 'CF+BDRY 共振 → 1708 東鹼' };
        }
        if (lv === 'single_trigger') {
            // 8年實證單燈勝率僅 50.0% (中位 -0.05%)，降格黃燈觀察，僅雙核共振亮綠燈！
            return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'yellow', badge: '🟡 單燈觀察(未共振)', detail: actSyms ? `僅 ${actSyms} 單亮(實測50%)，等 CF+BDRY 雙核共振` : '等 CF+BDRY 雙核共振' };
        }
        if (lv === 'watch') {
            return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'yellow', badge: '🟡 接近觸發', detail: '接近門檻' };
        }
        return { key: 'elnino', btnId: 'main-tab-btn-en', name: '🌾 農糧／東鹼', state: 'idle', badge: '⚪ 空手觀望', detail: '' };
    }

    function evalBeverage(d) {
        const bev = d && d.beverage_summer;
        if (!bev || !bev.verdict) {
            return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'idle', badge: '⚪ 無資料', detail: '' };
        }
        const lv = bev.verdict.level;
        const buys = (bev.cards || []).filter(c => c.status === 'buy').map(c => c.name.split(' ')[0]).join('/');
        if (lv === 'buy') {
            return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'green', badge: '🟢 買進綠燈', detail: `${buys || '1216/2912'} 站上季線（抱至7/31）` };
        }
        if (lv === 'sell') {
            return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'red', badge: '🔴 7/31 停利', detail: '酷夏到期分批落袋' };
        }
        if (lv === 'watch') {
            return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'yellow', badge: '🟡 等站季線', detail: '已開窗等 1216/2912 站上 60MA' };
        }
        if (lv === 'hold') {
            return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'yellow', badge: '🟡 續抱至7/31', detail: '7月酷夏主升段' };
        }
        const tag = bev.el_nino_tier === 'super' ? `等4/1・超聖嬰` : (bev.is_elnino_summer ? `等4/1・聖嬰夏` : `等${bev.target_summer_year || ''}/4/1`);
        return { key: 'elnino', subAnchor: 'beverage', btnId: 'main-tab-btn-en', name: '🥤 酷夏飲料', state: 'idle', badge: `⚪ ${tag}`, detail: `距 ${bev.target_summer_year}/4/1 開倉 ${bev.days_to_apr1} 天` };
    }

    function evalMeatLivestock(d) {
        const meat = d && d.meat_livestock;
        if (!meat || !meat.verdict) {
            return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'idle', badge: '⚪ 無資料', detail: '' };
        }
        const lv = meat.verdict.level;
        const ppcTxt = meat.ppc_3m != null ? `${meat.ppc_3m >= 0 ? '+' : ''}${meat.ppc_3m.toFixed(1)}%` : '--';
        const feedTxt = meat.feed_twd_3m != null ? `${meat.feed_twd_3m >= 0 ? '+' : ''}${meat.feed_twd_3m.toFixed(1)}%` : '--';
        if (lv === 'dual_buy') {
            return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'green', badge: '🟢 雙核買進', detail: `PPC ${ppcTxt} ＋ 飼料台幣 ${feedTxt} → 1210/1215 抱60日 (WR 83%)` };
        }
        if (lv === 'off_season_block') {
            return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'red', badge: '🔴 淡季避開', detail: '8/10月歷史最弱，暫緩新進場' };
        }
        if (lv === 'single_watch') {
            return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'yellow', badge: '🟡 單核觀察', detail: `PPC ${ppcTxt} / 飼料 ${feedTxt}，等雙核共振` };
        }
        if (lv === 'watch') {
            return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'yellow', badge: '🟡 接近門檻', detail: `PPC ${ppcTxt} / 飼料 ${feedTxt}` };
        }
        return { key: 'elnino', subAnchor: 'meat', btnId: 'main-tab-btn-en', name: '🍗 大成／卜蜂', state: 'idle', badge: `⚪ 備戰(${meat.active_count || 0}/2核)`, detail: `PPC ${ppcTxt} / 飼料台幣 ${feedTxt}` };
    }

    function evalMacroInflation(d) {
        const mac = d && d.macro_inflation;
        if (!mac || !mac.verdict) {
            return { key: 'elnino', subAnchor: 'macro', btnId: 'main-tab-btn-en', name: '🌍 肥糧大通膨', state: 'idle', badge: '⚪ 無資料', detail: '' };
        }
        const lv = mac.verdict.level;
        const cnt = Number(mac.active_count || 0);
        const tot = Number(mac.total || 6);
        if (lv === 'super_boom' || cnt >= 3) {
            return { key: 'elnino', subAnchor: 'macro', btnId: 'main-tab-btn-en', name: '🌍 肥糧大通膨', state: 'green', badge: `🟢 超級通膨(${cnt}/${tot})`, detail: '1708 東鹼半年波段 (21年WR 71%・均+25%・PF 8.4)' };
        }
        if (lv === 'warming' || cnt >= 1) {
            return { key: 'elnino', subAnchor: 'macro', btnId: 'main-tab-btn-en', name: '🌍 肥糧大通膨', state: 'yellow', badge: `🟡 升溫(${cnt}/${tot})`, detail: '等 ≥3/6 共振啟動 1708 半年大波段' };
        }
        if (lv === 'preheat') {
            return { key: 'elnino', subAnchor: 'macro', btnId: 'main-tab-btn-en', name: '🌍 肥糧大通膨', state: 'yellow', badge: `🟠 預熱(0/${tot})`, detail: '上游能源升溫，未達 3/6 買訊' };
        }
        return { key: 'elnino', subAnchor: 'macro', btnId: 'main-tab-btn-en', name: '🌍 肥糧大通膨', state: 'idle', badge: `⚪ 整理(0/${tot})`, detail: '尚無全球肥糧大通膨' };
    }

    function evalPowerGrid(d) {
        if (!d || !d.verdict) return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'idle', badge: '⚪ 無資料', detail: '' };
        const lv = d.verdict.level;
        const actSyms = (d.triggers || []).filter(t => t.status === 'triggered').map(t => t.symbol).join('+');
        const actCnt = Number(d.active_count || (d.triggers || []).filter(t => t.status === 'triggered').length || 0);
        if (lv === 'block') {
            return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'red', badge: '🔴 大盤禁買', detail: '^TWII 季線下保護' };
        }
        // 11年＆2020+實證：僅1燈獨亮勝率僅 46.2% (中位 -4.9%)；須 ≥2 燈共振才亮綠燈 (WR 70.0%, PF 4.82~5.14)！
        if ((lv === 'strong_buy' || lv === 'buy') && actCnt >= 2) {
            const bdg = lv === 'strong_buy' ? `🟢 王牌共振(${actCnt}/4)` : `🟢 雙燈共振(${actCnt}/4)`;
            return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'green', badge: bdg, detail: `${actSyms || '美電網≥2檔'} 共振 → 1519/1513 抱40日` };
        }
        if (lv === 'single_watch' || ((lv === 'strong_buy' || lv === 'buy') && actCnt < 2)) {
            return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'yellow', badge: '🟡 單燈觀察(等共振)', detail: `僅 ${actSyms || '1檔'} 獨亮(實測46%)，等第2檔美電網共振` };
        }
        if (lv === 'watch') {
            return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'yellow', badge: '🟡 預備觀察', detail: '接近門檻' };
        }
        return { key: 'powergrid', btnId: 'main-tab-btn-pg', name: '⚡ 缺電／重電', state: 'idle', badge: '⚪ 空手觀望', detail: '' };
    }

    function evalWater(d) {
        if (!d) return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'idle', badge: '⚪ 無資料', detail: '' };
        const st = d.strategy || {};
        const res = d.reservoirs || {};
        const win = st.window_type || 'golden_window';
        const low50 = res.below_50_count || 0;
        let wra = st.default_wra_light || 'blue';
        try {
            const saved = localStorage.getItem(WRA_STORAGE_KEY);
            if (['blue', 'green', 'yellow', 'orange', 'red'].includes(saved)) wra = saved;
        } catch (e) { }

        if (win === 'rainy_season') {
            return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'red', badge: '🔴 梅雨禁買', detail: '豐水期空手' };
        }
        if (wra === 'red') {
            return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'red', badge: '🔴 過熱賣出', detail: '限水紅燈停利區' };
        }
        if (wra === 'yellow' || wra === 'orange') {
            if (win === 'golden_window') {
                return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'green', badge: '🟢 早黃燈買進', detail: '10-12月早黃燈 → 8936 國統' };
            }
            if (win === 'hold_window') {
                return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'yellow', badge: '🟡 枯水續抱', detail: '前年底已買續抱至4/30' };
            }
            return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'red', badge: '🔴 假警報禁買', detail: '3-4月首亮勿追' };
        }
        if (wra === 'green' || low50 > 0) {
            return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'yellow', badge: '🟡 水情預警', detail: `${low50} 座水庫 < 50%` };
        }
        return { key: 'water', btnId: 'main-tab-btn-wt', name: '💧 水庫缺水', state: 'idle', badge: '⚪ 藍燈滿庫', detail: '' };
    }

    function evalCalendar(m) {
        if (!m || !m.tx || !window.SpreadEngine || typeof window.SpreadEngine.evaluateEntry !== 'function') {
            return { key: 'calendar', btnId: 'main-tab-btn-cs', name: '📅 近遠月價差', state: 'idle', badge: '⚪ 無資料', detail: '' };
        }
        const E = window.SpreadEngine;
        const cal = E.evaluateEntry({}).calendar;
        let exPts = 0;
        if (Array.isArray(m.exdiv) && cal && cal.nearSettlement && cal.farSettlement) {
            const start = E.iso(new Date(E.parseIsoDate(cal.nearSettlement).getTime() + 86400000));
            for (const x of m.exdiv) {
                if (x.date >= start && x.date <= cal.farSettlement && x.is_constituent && x.impact_points != null) {
                    exPts += x.impact_points;
                }
            }
        }
        const r = E.evaluateEntry({
            indexLevel: Math.round(m.tx.near_price),
            marketSpread: m.tx.spread,
            ma10Spread: m.tx.ma10_spread ?? null,
            foreignNetShort: m.foreign?.net_short ?? 30000,
            trustNetLong: m.trust?.net_long ?? null,
            trustChange20dPct: m.trust?.change_20d_pct ?? null,
            taiex5dChangePct: m.taiex?.change_5d_pct ?? null,
            annualRatePct: m.rate?.annual_rate_pct ?? 1.75,
            expectedExDivPoints: Math.round(exPts * 100) / 100,
        });
        if (r.signal === 'GREEN') {
            return { key: 'calendar', btnId: 'main-tab-btn-cs', name: '📅 近遠月價差', state: 'green', badge: `🟢 ${r.signalShort}`, detail: `價差 ${m.tx.spread} 點` };
        }
        if (r.signal === 'YELLOW') {
            return { key: 'calendar', btnId: 'main-tab-btn-cs', name: '📅 近遠月價差', state: 'yellow', badge: '🟡 小額試單', detail: r.signalShort };
        }
        return { key: 'calendar', btnId: 'main-tab-btn-cs', name: '📅 近遠月價差', state: 'red', badge: '🔴 先別進場', detail: '觸發風控紅線' };
    }

    function evalBullCall(d, dataArr) {
        const lat = d && (d.latest || (Array.isArray(d.history) && d.history[d.history.length - 1]));
        if (!lat || lat.ex_etf_maint_ratio == null) {
            return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'idle', badge: '⚪ 無資料', detail: '' };
        }
        const srcArr = (Array.isArray(window.rawData) && window.rawData.length > 0) ? window.rawData : (Array.isArray(dataArr) ? dataArr : []);

        // Core single-day evaluator (shared across latest day & wave-day historical scan — zero look-ahead)
        const evalDayCore = (mRec, dIdx) => {
            const maint = Number(mRec.ex_etf_maint_ratio);
            const chgPct = Number(mRec.ex_etf_lots_chg_pct || 0);
            const below130 = Number(mRec.below_130_stocks || 0);
            let ret5Pct = 0, dd20Pct = 0, offLo5Pct = 0;
            let inst = null;
            if (dIdx >= 0 && dIdx < srcArr.length) {
                const a = srcArr[dIdx];
                if (dIdx >= 5) {
                    const b = srcArr[dIdx - 5];
                    if (a && b && a.taiex > 0 && b.taiex > 0) ret5Pct = ((a.taiex / b.taiex) - 1) * 100;
                }
                const win20 = srcArr.slice(Math.max(0, dIdx - 19), dIdx + 1);
                const hi20 = Math.max(...win20.map(r => Number((r && r.taiex) || 0)));
                if (a && a.taiex > 0 && hi20 > 0) dd20Pct = ((a.taiex / hi20) - 1) * 100;
                const win5 = srcArr.slice(Math.max(0, dIdx - 4), dIdx + 1).map(r => Number((r && r.taiex) || 0)).filter(v => v > 0);
                const lo5 = win5.length ? Math.min(...win5) : 0;
                if (a && a.taiex > 0 && lo5 > 0) offLo5Pct = ((a.taiex / lo5) - 1) * 100;
                for (let k = dIdx; k >= Math.max(0, dIdx - 5); k--) {
                    if (srcArr[k] && srcArr[k].institutional_options) { inst = srcArr[k].institutional_options; break; }
                }
            }
            let hasChip = false, fPass = false, fTrueBull = false, fCallHedged = false, dPass = false, fBullPutStruct = false;
            if (inst) {
                hasChip = true;
                const fSpA = inst.foreign_sp_amt || 0;
                const fBpA = inst.foreign_bp_amt || 0;
                const fSpC = inst.foreign_sp_cnt || 0;
                const fBpC = inst.foreign_bp_cnt || 0;
                const fPutNet = fSpA - fBpA;
                const fNetAmt = fPutNet + ((inst.foreign_bc_amt || 0) - (inst.foreign_sc_amt || 0));
                const dPutNet = (inst.dealer_sp_amt || 0) - (inst.dealer_bp_amt || 0);
                fPass = fNetAmt > 0;
                fTrueBull = fPass && fPutNet > 0;
                fCallHedged = fPass && fPutNet <= 0 && fBpA > 0 && fBpA >= fSpA * 1.5 && (fBpC === 0 || fSpC === 0 || fBpC > fSpC);
                dPass = dPutNet > 0;
                const rCnt = fBpC > 0 ? (fSpC / fBpC) : 0;
                fBullPutStruct = fTrueBull && fSpC > 0 && fBpC > 0 && (fSpA / fSpC > fBpA / fBpC) && rCnt >= 0.65 && rCnt <= 1.5;
            }
            const isBelow130 = maint < 130;
            const isPullback = ret5Pct <= -3.0 || dd20Pct <= -5.0;
            const isDeepCrash = ret5Pct <= -5.0 || dd20Pct <= -8.0;
            const isCrashTrueBull = hasChip && fTrueBull && isPullback;
            // Guard 2 (防提早接飛刀): 區分深恐慌 (maint<142 或 5日<=-7%) vs 淺警戒 (僅靠單日減幅或破130檔數觸發)
            const isDeepPanic = !isBelow130 && (maint < 142 || ret5Pct <= -7.0);
            const isMildPanic = !isBelow130 && !isDeepPanic && (chgPct <= -2.0 || below130 >= 150);
            const isPanicZone = isDeepPanic || isMildPanic;
            // Raw green eligibility (Guard 2 already excludes MildPanic unless CrashTrueBull)
            const rawGreen = isBelow130
                ? (!hasChip || fPass || dPass)
                : ((isDeepPanic && hasChip && fPass && !fCallHedged) || isCrashTrueBull);
            // Guard 1 (防追高): 離5日低點已反彈逾 +3.5% 強制降為黃燈（破130%真斷頭除外）
            const isAlreadyBounced = !isBelow130 && offLo5Pct > 3.5;
            const isValidGreen = rawGreen && !isAlreadyBounced;
            return {
                maint, chgPct, below130, ret5Pct, dd20Pct, offLo5Pct,
                hasChip, fPass, fTrueBull, fCallHedged, dPass, fBullPutStruct,
                isBelow130, isPullback, isDeepCrash, isCrashTrueBull,
                isDeepPanic, isMildPanic, isPanicZone, rawGreen, isAlreadyBounced, isValidGreen
            };
        };

        const lastDataIdx = srcArr.length - 1;
        const cur = evalDayCore(lat, lastDataIdx);

        // Guard 3 (波段計數器・防每天重複開倉): 掃描近期歷史有效綠燈，間隔 > 20 交易日視為新波段（30Y 實測 MDD -20.8%→-12.9%）
        let waveDay = cur.isValidGreen ? 1 : 0;
        let waveStartDate = cur.isValidGreen ? (lat.date || '') : '';
        if (cur.isValidGreen && Array.isArray(d.history) && d.history.length > 0 && srcArr.length > 0) {
            const dateToIdx = new Map();
            for (let j = 0; j < srcArr.length; j++) {
                if (srcArr[j] && srcArr[j].date) dateToIdx.set(srcArr[j].date, j);
            }
            const recentHist = d.history.slice(-60);
            let cnt = 0;
            let startDt = '';
            let lastGreenIdx = null;
            for (let k = 0; k < recentHist.length; k++) {
                const h = recentHist[k];
                if (!h || h.ex_etf_maint_ratio == null) continue;
                const isLastEntry = (k === recentHist.length - 1 && h.date === lat.date);
                const idx = isLastEntry ? lastDataIdx : dateToIdx.get(h.date);
                if (idx == null) continue;
                const ev = isLastEntry ? cur : evalDayCore(h, idx);
                if (ev.isValidGreen) {
                    if (lastGreenIdx !== null && (idx - lastGreenIdx) > 20) {
                        cnt = 1;
                        startDt = h.date;
                    } else {
                        cnt += 1;
                        if (cnt === 1) startDt = h.date;
                    }
                    lastGreenIdx = idx;
                }
            }
            // If lat.date wasn't in history tail, include today explicitly
            const tailH = recentHist[recentHist.length - 1];
            if (!tailH || tailH.date !== lat.date) {
                if (lastGreenIdx !== null && (lastDataIdx - lastGreenIdx) > 20) {
                    cnt = 1;
                    startDt = lat.date || '';
                } else {
                    cnt += 1;
                    if (cnt === 1) startDt = lat.date || '';
                }
            }
            waveDay = Math.max(1, cnt);
            waveStartDate = startDt || lat.date || '';
        }

        const waveMmdd = waveStartDate ? waveStartDate.slice(5).replace('-', '/') : '';
        const waveTag = waveDay <= 1 ? ' 🆕首日' : ` 🔒波段第${waveDay}天`;
        const waveDetailPrefix = waveDay <= 1
            ? '🆕 新波段第1天（可進第1批1/2倉）：'
            : `🔒 自${waveMmdd}起同波段第${waveDay}天（已有單續抱勿加碼；空手可趁低進場）：`;

        if (cur.isBelow130) {
            if (!cur.hasChip || cur.fPass) {
                const tag = cur.hasChip ? (cur.isCrashTrueBull ? (cur.fBullPutStruct ? ' 👑外資BullPut築底' : ' 👑外資真多築底') : (cur.fTrueBull ? ' 外資真多' : (cur.fCallHedged ? ' 買Call/BP高' : ' 外資多'))) : '';
                const det = cur.isCrashTrueBull
                    ? `${waveDetailPrefix}破130%＋急殺逆勢賣Put（8.5年20日勝率100%）！分2批啟動次月價差`
                    : `${waveDetailPrefix}破130%＋外資主指標偏多！分2批啟動次月價差`;
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'green', badge: `🟢 強力買訊 ${cur.maint.toFixed(1)}%${tag}${waveTag}`, detail: det };
            }
            if (cur.dPass) {
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'green', badge: `🟢 斷頭買訊 ${cur.maint.toFixed(1)}% 自營撐${waveTag}`, detail: `${waveDetailPrefix}破130%＋自營SP>BP補位，先進1/2~2/3次月價差` };
            }
            return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'yellow', badge: `🟡 斷頭防續殺 ${cur.maint.toFixed(1)}% 雙空`, detail: '破130%但雙法人皆避險，最多1/3輕倉試單' };
        }
        // Guard 1: 已離5日低點反彈 > +3.5% → 強制降黃燈防追高
        if (cur.rawGreen && cur.isAlreadyBounced) {
            return {
                key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'yellow',
                badge: `🟡 已反彈勿追(+${cur.offLo5Pct.toFixed(1)}%)`,
                detail: `已離5日低點反彈 +${cur.offLo5Pct.toFixed(1)}%（逾+3.5%門檻）：同波段有單續抱、空手等回測勿追高`
            };
        }
        if (cur.isDeepPanic) {
            if (cur.hasChip && cur.fPass && !cur.fCallHedged) {
                if (cur.isCrashTrueBull) {
                    const tag = cur.isDeepCrash
                        ? (cur.fBullPutStruct ? '👑深殺BullPut·8.5年20日100%' : '👑深殺賣Put·8.5年20日100%')
                        : (cur.fBullPutStruct ? '👑回檔BullPut·5日83%/20日94%' : '👑回檔賣Put·20日100%');
                    return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'green', badge: `🟢 ${cur.maint.toFixed(1)}% (${tag})${waveTag}`, detail: `${waveDetailPrefix}急殺中外資逆勢SP>BP築底（⚠️隔日易甩尾），限次月價差` };
                }
                const tag = cur.fTrueBull ? '外資真多' : (cur.dPass ? '雙共振' : '外資偏多');
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'green', badge: `🟢 外資領先 ${cur.maint.toFixed(1)}% (${tag})${waveTag}`, detail: `${waveDetailPrefix}洗盤中＋外資真多(無重度BP避險)，限次月價差` };
            }
            if (cur.hasChip && cur.fCallHedged) {
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'yellow', badge: `🟡 警戒試單 ${cur.maint.toFixed(1)}% (買Call/BP高)`, detail: '靠買Call撐正但BP仍重度避險，最多試1/3防續殺' };
            }
            if (!cur.hasChip || cur.dPass) {
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'yellow', badge: `🟡 警戒試單 ${cur.maint.toFixed(1)}%${cur.hasChip ? ' 自營撐' : ''}`, detail: '外資未翻多但自營撐盤，先試1/3輕倉' };
            }
            return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'red', badge: `🔴 暫別接刀 ${cur.maint.toFixed(1)}% 雙空`, detail: '洗盤中且外資＋自營雙空避險，先觀望' };
        }
        if (cur.isCrashTrueBull) {
            return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'green', badge: `🟢 回檔賣Put築底 ${cur.maint.toFixed(1)}% (20日100%)${waveTag}`, detail: `${waveDetailPrefix}大盤回檔中外資仍敢SP>BP（8.5年獨立9波段20日100%），限次月價差` };
        }
        // Guard 2: 維持率 >= 142% 且 5日跌幅 > -7% 且外資未真多(SP<BP)，不得亮綠燈防提早接飛刀
        if (cur.isMildPanic) {
            if (cur.hasChip && !cur.fPass && !cur.dPass) {
                return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'red', badge: `🔴 暫別接刀 ${cur.maint.toFixed(1)}% 雙空`, detail: '融資急減／個股破130但雙法人避險，先空手觀望' };
            }
            return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'yellow', badge: `🟡 警戒觀察 ${cur.maint.toFixed(1)}%`, detail: '維持率仍在142%以上且外資未真多(SP<BP)，防提早接飛刀、等破142%或外資賣Put築底' };
        }
        const idleTag = cur.hasChip ? (cur.fTrueBull ? ' 外資真多' : (cur.fCallHedged ? ' 買Call/BP高' : (cur.fPass ? ' 外資偏多' : (cur.dPass ? ' 自營撐' : ' 雙空')))) : '';
        return { key: 'bullcall', btnId: 'main-tab-btn-bc', name: '🔥 斷頭搶反彈', state: 'idle', badge: `⚪ ${cur.maint.toFixed(1)}%${idleTag}`, detail: '常態區 (>142%)' };
    }

    function renderStrategyRadar(items) {
        const bar = document.getElementById('strategy-green-radar');
        const headline = document.getElementById('radar-headline');
        const pillsEl = document.getElementById('radar-pills');
        if (!bar || !headline || !pillsEl) return;

        // Sort: green first, then yellow, red, idle
        const rank = { green: 0, yellow: 1, red: 2, idle: 3 };
        const sorted = items.slice().sort((a, b) => (rank[a.state] ?? 9) - (rank[b.state] ?? 9));
        const greens = sorted.filter(x => x.state === 'green');

        bar.classList.remove('is-loading');
        bar.classList.toggle('has-green', greens.length > 0);

        if (greens.length > 0) {
            headline.textContent = `🟢 綠燈買訊提醒（${greens.length} 個策略亮燈）：`;
        } else {
            headline.textContent = '🚦 全策略監控：目前無策略亮綠燈';
        }

        // Sync green dot indicators on main tab buttons (a tab can host multiple sub-strategies)
        const btnGreenMap = {};
        items.forEach(item => {
            if (!item.btnId) return;
            btnGreenMap[item.btnId] = Boolean(btnGreenMap[item.btnId]) || (item.state === 'green');
        });
        Object.entries(btnGreenMap).forEach(([btnId, isGreen]) => {
            const btn = document.getElementById(btnId);
            if (btn) btn.classList.toggle('tab-has-green', isGreen);
        });

        const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        pillsEl.innerHTML = sorted.map(item => {
            const subHtml = (item.state === 'green' && item.detail)
                ? `<span class="radar-pill-sub">｜${esc(item.detail)}</span><span class="radar-pill-arrow">→</span>`
                : '';
            const tip = `${item.name}：${item.badge}${item.detail ? '（' + item.detail + '）' : ''} — 點擊直接切換至該策略分頁`;
            const anchorArg = item.subAnchor ? `, '${item.subAnchor}'` : '';
            return `<button type="button" class="radar-pill is-${item.state}" title="${esc(tip)}" onclick="jumpToStrategyTab('${item.key}'${anchorArg})"><span>${esc(item.name)}</span><span>${esc(item.badge)}</span>${subHtml}</button>`;
        }).join('');
        if (typeof window.syncTopLiveOptRadarPill === 'function') {
            window.syncTopLiveOptRadarPill();
        }
    }

    window.jumpToStrategyTab = function (tabKey, subAnchor) {
        if (typeof window.switchMainTab === 'function') {
            window.switchMainTab(tabKey);
        }
        const tabsEl = document.querySelector('.app-main-tabs');
        if (tabsEl) {
            try { tabsEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
        }
        if (tabKey === 'elnino' && (subAnchor === 'beverage' || subAnchor === 'meat' || subAnchor === 'macro')) {
            const msgMap = { beverage: 'SCROLL_TO_BEVERAGE', meat: 'SCROLL_TO_MEAT', macro: 'SCROLL_TO_MACRO' };
            const msgType = msgMap[subAnchor];
            const scrollSub = () => {
                const frame = document.getElementById('elnino-frame');
                if (frame && frame.contentWindow) {
                    try { frame.contentWindow.postMessage({ type: msgType }, '*'); } catch (e) { }
                }
            };
            setTimeout(scrollSub, 250);
            setTimeout(scrollSub, 900);
        }
    };

    window.scanAllStrategyLights = async function (showSpin) {
        const rescanBtn = document.getElementById('btn-radar-rescan');
        if (showSpin && rescanBtn) rescanBtn.classList.add('is-spinning');
        const ts = Date.now();
        try {
            const needDataJson = !(Array.isArray(window.rawData) && window.rawData.length > 0) || (ts - (window.__LAST_DATA_JSON_AT__ || 0) > 60000);
            const [enRes, pgRes, wtRes, csRes, bcRes, djRes] = await Promise.allSettled([
                fetchJsonSafe(`./data/elnino_tracker.json?t=${ts}`),
                fetchJsonSafe(`./data/power_grid.json?t=${ts}`),
                fetchJsonSafe(`./data/water_tracker.json?t=${ts}`),
                fetchJsonSafe(`./calendar-spread/data/market.json?t=${ts}`),
                fetchJsonSafe(`./data/panic_margin.json?t=${ts}`),
                needDataJson ? fetchJsonSafe(`./data/data.json?t=${ts}`) : Promise.resolve(window.rawData),
            ]);
            const enVal = enRes.status === 'fulfilled' ? enRes.value : null;
            const csVal = csRes.status === 'fulfilled' ? csRes.value : null;
            const djVal = djRes.status === 'fulfilled' ? djRes.value : null;
            if (csVal) {
                const hadPrevCal = Boolean(window.__CAL_MARKET_DATA__);
                window.__CAL_MARKET_DATA__ = csVal;
                if (!hadPrevCal && Array.isArray(window.rawData) && window.rawData.length > 0 && typeof renderInstitutionalOptionsTable === 'function') {
                    renderInstitutionalOptionsTable();
                }
            }
            const results = [
                evalElNino(enVal),
                evalBeverage(enVal),
                evalMeatLivestock(enVal),
                evalMacroInflation(enVal),
                evalPowerGrid(pgRes.status === 'fulfilled' ? pgRes.value : null),
                evalWater(wtRes.status === 'fulfilled' ? wtRes.value : null),
                evalCalendar(csVal),
                evalBullCall(bcRes.status === 'fulfilled' ? bcRes.value : null, djVal),
            ];
            renderStrategyRadar(results);
        } catch (err) {
            console.warn('scanAllStrategyLights error:', err);
        } finally {
            if (rescanBtn) rescanBtn.classList.remove('is-spinning');
        }
    };

    window.addEventListener('storage', (e) => {
        if (!e || !e.key || e.key === WRA_STORAGE_KEY) {
            window.scanAllStrategyLights(false);
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) window.scanAllStrategyLights(false);
    });
})();

window.addEventListener('DOMContentLoaded', () => {
    try {
        const savedTab = localStorage.getItem('cc_active_main_tab');
        if (savedTab === 'superelnino') window.switchMainTab('powergrid');
        else if (savedTab === 'limit3b' || savedTab === 'bullcall' || savedTab === 'ioc3a' || savedTab === 'txspread' || savedTab === 'ssfarb' || savedTab === 'calendar' || savedTab === 'elnino' || savedTab === 'water' || savedTab === 'powergrid' || savedTab === 'liveopt' || savedTab === 'industry') window.switchMainTab(savedTab);
    } catch (e) { }
    if (typeof window.scanAllStrategyLights === 'function') {
        window.scanAllStrategyLights(false);
    }
    if (typeof window.pollMegaLiveCC === 'function') {
        window.pollMegaLiveCC();
    }
});

// ═══════════════════════════════════════════════════════════════
// 🎯 Covered Call 策略內建：OTM 點位 × 兆豐即時報價最優化 Sell Call 對照
// ═══════════════════════════════════════════════════════════════
(function initMegaLiveCCBridge() {
    const RELAY_QUOTE_URL = 'https://mega-quote-relay.pilimesai.workers.dev/api/quote';
    let lastWrapCache = null;

    function resolveCallWallInfo(wrap, cc, liveSpot) {
        const spot = Number(liveSpot || 0);
        const validWall = (w) => w && w > 0 && (!spot || (w >= spot && w <= spot * 1.15));
        const label = String((cc && (cc.contract_month || cc.series_label)) || '');
        const tagMatch = label.match(/(20\d{4}[WF]\d|20\d{4}|[WF]\d)/i);
        const tag = tagMatch ? tagMatch[1].toUpperCase() : '';
        const fmtCmShort = (cm) => {
            const s = String(cm || '').trim().toUpperCase();
            if (/^\d{6}[WF]\d$/.test(s)) return s.slice(6); // e.g. 202612F4 -> F4, 202612W5 -> W5
            if (/^\d{6}$/.test(s)) return `${s.slice(4)}月`; // e.g. 202701 -> 01月
            return s;
        };
        // Rank contracts chronologically (nearest first, skipping clearly earlier week if scanning W5)
        const cmRank = (cm) => {
            const s = String(cm || '').toUpperCase();
            const ym = parseInt(s.slice(0, 6), 10) || 999999;
            const wk = s.length > 6 ? parseInt(s.slice(7), 10) || 5 : 3;
            const kindOff = s.includes('F') ? 0.5 : (s.includes('W') ? 0.0 : 0.2);
            return ym * 10 + wk + kindOff;
        };

        // 1. Primary (3Y strict T-1 champion #5: CC +91.7% / Sharpe 1.03):
        // 優先用正在掃描之同合約達 ≥1,000 口大牆；若新合約尚不足千口（如週三晚 W5 僅 322 口），自動承接最近一期 ≥1,000 口大牆（F 週五選或近月選）
        const latestWallRec = Array.isArray(window.rawData)
            ? [...window.rawData].reverse().find(r => r && r.options_micro && r.options_micro.oi_walls)
            : null;
        const wallsByCm = latestWallRec ? latestWallRec.options_micro.oi_walls : null;
        if (wallsByCm) {
            const cms = Object.keys(wallsByCm).sort((a, b) => cmRank(a) - cmRank(b));
            const exactCm = tag ? cms.find(c => c.toUpperCase() === tag || c.toUpperCase().endsWith(tag)) : null;
            const exactObj = exactCm ? wallsByCm[exactCm] : null;
            const THICK_MIN_OI = 1000;

            let pickedCm = null;
            // (a) Exact scanning contract with thick wall (>= 1,000 OI)
            if (exactCm && exactObj && validWall(exactObj.cw) && (exactObj.cw_oi || 0) >= THICK_MIN_OI) {
                pickedCm = exactCm;
            }
            // (b) Otherwise, nearest thick wall (>= 1,000 OI) excluding prior already-expired week before exactCm
            if (!pickedCm) {
                const exactRank = exactCm ? cmRank(exactCm) : -1;
                // Note: allow same-week Friday (e.g. F4 right before W5) while skipping prior expired W4
                const isPriorWedExpired = (c) => {
                    if (!exactCm) return false;
                    return c.toUpperCase().includes('W') && cmRank(c) < exactRank;
                };
                pickedCm = cms.find(c => !isPriorWedExpired(c) && wallsByCm[c] && validWall(wallsByCm[c].cw) && (wallsByCm[c].cw_oi || 0) >= THICK_MIN_OI) || null;
            }
            // (c) Final TAIFEX fallback if no contract >= 1,000 OI: exact contract or nearest monthly
            if (!pickedCm) {
                if (exactCm && exactObj && validWall(exactObj.cw)) {
                    pickedCm = exactCm;
                } else {
                    pickedCm = cms.find(c => /^\d{6}$/.test(c) && wallsByCm[c] && validWall(wallsByCm[c].cw))
                        || cms.find(c => wallsByCm[c] && validWall(wallsByCm[c].cw) && (wallsByCm[c].cw_oi || 0) >= 300)
                        || null;
                }
            }
            if (pickedCm && wallsByCm[pickedCm] && validWall(wallsByCm[pickedCm].cw)) {
                return {
                    strike: Number(wallsByCm[pickedCm].cw),
                    oi: Number(wallsByCm[pickedCm].cw_oi || 0),
                    pw: wallsByCm[pickedCm].pw ? Number(wallsByCm[pickedCm].pw) : null,
                    pwOi: Number(wallsByCm[pickedCm].pw_oi || 0),
                    cm: pickedCm,
                    cmShort: fmtCmShort(pickedCm),
                    isFallbackThick: Boolean(exactCm && pickedCm !== exactCm),
                    date: latestWallRec.date,
                    source: 'TAIFEX'
                };
            }
        }
        // 2. Fallback: live relay GEX call_wall (if matching or valid above spot)
        const gex = wrap && wrap.data && wrap.data.gex;
        const gObj = (gex && (gex.primary || gex.nearest)) || null;
        if (gObj && validWall(Number(gObj.call_wall || 0))) {
            return {
                strike: Number(gObj.call_wall),
                oi: null,
                pw: gObj.put_wall ? Number(gObj.put_wall) : null,
                pwOi: null,
                cm: gObj.mat || '',
                cmShort: fmtCmShort(gObj.mat || 'GEX'),
                isFallbackThick: false,
                date: gObj.trade_date || '',
                source: 'GEX'
            };
        }
        return null;
    }

    function scoreNearTarget(x, liveTargetStrike, targetOtmPct, isHighIv, dteCal, callWall) {
        // 防穿價優先評分：高 IV 時嚴防被拉往近價（鎖定 Δ 5%~8% 甜蜜安全區），並納入 3Y 實測 Call Wall 牆上甜點區加分
        const d = x.delta;
        let sDelta = 12;
        if (d != null) {
            if (isHighIv) {
                if (d >= 0.045 && d <= 0.085) sDelta = 35;
                else if (d > 0.085 && d <= 0.11) sDelta = 20 - (d - 0.085) / 0.025 * 14;
                else if (d > 0.11) sDelta = -22 - (d - 0.11) * 120;
                else sDelta = Math.max(8, 35 * (d / 0.045));
            } else {
                if (d >= 0.07 && d <= 0.15) sDelta = 35;
                else if (d > 0.15 && d <= 0.22) sDelta = 28 - (d - 0.15) / 0.07 * 16;
                else if (d > 0.22) sDelta = -12 - (d - 0.22) * 80;
                else sDelta = Math.max(10, 35 * (d / 0.07));
            }
        }
        const sEff = Math.min(30, Math.max(0, Number(x.eff_ratio || 0) * 18));
        const sLiq = x.illiquid ? -30 : (x.bid1 >= 20 ? 10 : (x.bid1 >= 10 ? 7 : 2));
        let proxBonus = 0;
        if (liveTargetStrike) {
            const distPct = Math.abs(x.strike - liveTargetStrike) / liveTargetStrike * 100.0;
            proxBonus = Math.max(-16, 20 - distPct * 6.0);
            // 滿週換倉（距結算 ≥3.5 天）時，嚴防高 IV 往比策略基準更近的履約價拉近
            if (isHighIv && (dteCal == null || dteCal >= 3.5) && x.strike < liveTargetStrike - 200) {
                proxBonus -= 22;
            }
        } else if (targetOtmPct != null) {
            const diffOtm = Math.abs((x.otm_pct || 0) - targetOtmPct);
            proxBonus = Math.max(-16, 20 - diffOtm * 6.0);
        }
        // 3Y 真實週選實測 (CC總報 +79.7%→+86.1%, Sharpe 0.95→0.99, 前後半雙勝):
        // 牆上/牆後 0~+1.5% 甜點區 (+14)、躲牆後 >+1.5% (+8)、擋在牆前 -2.5%~0% (-10)
        let wallBonus = 0;
        if (callWall && callWall > 0) {
            const diffWallPct = ((x.strike - callWall) / callWall) * 100.0;
            if (diffWallPct >= 0 && diffWallPct <= 1.5) wallBonus = 14;
            else if (diffWallPct > 1.5) wallBonus = 8;
            else if (diffWallPct >= -2.5) wallBonus = -10;
        }
        return Math.round((sDelta + sEff + sLiq + proxBonus + wallBonus) * 10) / 10;
    }

    function renderMegaCCCard(wrap) {
        const badge = document.getElementById('mega-cc-live-badge');
        const body = document.getElementById('advice-mega-cc-body');
        if (!badge || !body) return;
        const ctx = window.__ccTargetContext || {};
        const fallbackTargetStrike = ctx.targetStrike || null;
        const targetOtmPct = ctx.targetOtmPct != null ? ctx.targetOtmPct : null;
        const contracts = Math.max(1, Number(ctx.optionContracts || 1));

        if (!wrap || !wrap.has_data || !wrap.data || !wrap.data.cc_scan) {
            window.__megaBestSellCall = null;
            if (typeof window.applyCcTopBannerAction === 'function') window.applyCcTopBannerAction();
            badge.textContent = '⚪ 尚未收到兆豐即時推播';
            badge.style.color = '#94a3b8';
            const offWall = resolveCallWallInfo(null, null, ctx.benchPrice || 0);
            const wallHint = offWall
                ? `<div style="margin-top:6px; padding:6px 8px; border-radius:6px; background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.28); color:#e2e8f0; font-size:0.74rem;">🧱 <strong>最新期交所大牆 [${offWall.cmShort || offWall.cm}]：</strong>Call 牆 <b>${offWall.strike.toLocaleString()}</b>${offWall.oi ? ` (${offWall.oi.toLocaleString()}口)` : ''}${offWall.pw ? `｜Put 牆 <b>${offWall.pw.toLocaleString()}</b>${offWall.pwOi ? ` (${offWall.pwOi.toLocaleString()}口)` : ''}` : ''}${fallbackTargetStrike ? (fallbackTargetStrike >= offWall.strike ? '｜策略價位 <b>✅ 躲牆後</b>' : '｜策略價位 <b>⚠️ 擋牆前（建議退至牆上/牆後）</b>') : ''}</div>`
                : '';
            body.innerHTML = `<div>家裡電腦開啟「啟動選擇權即時監控.bat」後，這裡會自動對照策略 OTM 點位、期交所 Call 牆與兆豐真實 Bid1 報價，幫你挑出最優化的 Sell Call 價位。</div>${wallHint}`;
            return;
        }

        const d = wrap.data;
        const cc = d.cc_scan;
        const isLive = Boolean(wrap.is_live) && d.status === 'ready';
        const updStr = cc.updated_at || d.now || '--';
        badge.textContent = isLive
            ? `🟢 ${cc.auto_sweep ? '全自動巡航' : '即時'} (${updStr}｜${cc.series_label || '--'})`
            : `🔴 已離線・舊快照 (${updStr}｜${cc.series_label || '--'})`;
        badge.style.color = isLive ? '#34d399' : '#f87171';

        // 防誤下舊單保護：若兆豐監控已離線 (!isLive)，絕不顯示綠色「🏆 綜合最優化」舊合約價位！
        if (!isLive) {
            window.__megaBestSellCall = null;
            if (typeof window.applyCcTopBannerAction === 'function') window.applyCcTopBannerAction();
            const offWall = resolveCallWallInfo(null, null, ctx.benchPrice || 0);
            const wallHint = offWall
                ? `<div style="margin-top:6px; padding:6px 8px; border-radius:6px; background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.28); color:#e2e8f0; font-size:0.74rem;">🧱 <strong>最新期交所大牆 [${offWall.cmShort || offWall.cm}]：</strong>Call 牆 <b>${offWall.strike.toLocaleString()}</b>${offWall.oi ? ` (${offWall.oi.toLocaleString()}口)` : ''}${offWall.pw ? `｜Put 牆 <b>${offWall.pw.toLocaleString()}</b>${offWall.pwOi ? ` (${offWall.pwOi.toLocaleString()}口)` : ''}` : ''}${fallbackTargetStrike ? (fallbackTargetStrike >= offWall.strike ? '｜策略價位 <b>✅ 躲牆後</b>' : '｜策略價位 <b>⚠️ 擋牆前</b>') : ''}</div>`
                : '';
            body.innerHTML = `<div style="background:rgba(239,68,68,0.12); border:1px solid rgba(248,113,113,0.45); border-radius:8px; padding:8px 10px; color:#fecaca; font-size:0.78rem; line-height:1.5;">
                <strong>⚠️ 兆豐即時監控離線中（停在 ${updStr}｜${cc.series_label || '--'} 舊快照，已自動隱藏舊價防誤下單！）</strong><br>
                <span style="color:#e2e8f0; font-size:0.74rem;">請先參考最上方「🚦 Covered Call 現在動作」的最新期別價位（${fallbackTargetStrike ? `<b>${fallbackTargetStrike}C</b>` : '最新基準'}），待家裡電腦重啟監控連線後即會自動恢復即時報價優化。</span>
            </div>${wallHint}`;
            return;
        }

        // 以兆豐即時大台價重算策略基準履約價（避免夜盤拉升後仍拿舊日盤收盤價比對）
        const liveSpot = Number(cc.spot || 0);
        const liveTargetStrike = (liveSpot > 0 && targetOtmPct != null && ctx.optionType !== 'tsmc')
            ? Math.round((liveSpot * (1 + targetOtmPct / 100)) / 100) * 100
            : fallbackTargetStrike;
        const liveIvPct = Math.max(Number(cc.atm_iv || 0), Number(ctx.hv20Pct || 0));
        const isHighIv = liveIvPct >= 30;
        const dteCal = cc.dte_cal != null ? Number(cc.dte_cal) : null;

        const allCands = (cc.candidates || []).filter(x => x.bid1 > 0 && x.otm_pct >= 1.5);
        if (!allCands.length) {
            window.__megaBestSellCall = null;
            if (typeof window.applyCcTopBannerAction === 'function') window.applyCcTopBannerAction();
            const targetTxt = liveTargetStrike ? `策略基準 <b>${liveTargetStrike}</b>（OTM ${targetOtmPct ?? '--'}%）` : '策略價外區間';
            body.innerHTML = cc.mode !== 'cc_scan'
                ? `<div style="color:#fbbf24;">⏳ 正在等待家裡電腦背景巡航抓取 ${targetTxt} 附近報價（每 60 秒自動更新一次，請稍候幾秒）。</div>`
                : `目前 ${cc.series_label || '--'} 尚無價外 ≥ +1.5% 之有效即時買價（Bid1）。`;
            return;
        }

        // 先取得對應合約的期交所 Call Wall，納入綜合評分（3Y 嚴格 T-1 實測 #5 最近千口牆：CC +91.7%, Sharpe 1.03）
        const wallInfo = resolveCallWallInfo(wrap, cc, liveSpot);
        const callWallStrike = wallInfo ? wallInfo.strike : null;

        // 先對全候選評分，再套用 v191 全週期冠軍規則（14Y 涵蓋 15/18/22 空頭實證：8.5Y +294%→+359%, Sharpe 1.00）
        const enriched = allCands.map(x => ({
            ...x,
            opt_score: scoreNearTarget(x, liveTargetStrike, targetOtmPct, isHighIv, dteCal, callWallStrike),
            dist_from_target: liveTargetStrike ? Math.abs(x.strike - liveTargetStrike) : 0,
        }));
        // 報價異常檢查：以「最大權重非遞增骨幹」過濾夜盤空盤釣魚單（如 0.5~1 點）誤殺後方正常報價，
        // 同時保留對近價有流動性檔位、近價賣一或明顯違背報價曲線之真錯價/亂掛高買單攔截
        {
            const byK = enriched.slice().sort((a, b) => a.strike - b.strike);
            const n = byK.length;
            if (n > 0) {
                const bids = byK.map(x => Number(x.bid1 || 0));
                // 權重：有流動性檔位(10) > 夜盤有效買盤 ≥3點(2) > 極低釣魚單 <3點(1)；同權重採保守低價優先
                const weights = byK.map((x, i) => (!x.illiquid ? 10 : (bids[i] >= 3 ? 2 : 1)));
                const dpW = new Array(n).fill(0);
                const dpSum = new Array(n).fill(0);
                const prev = new Array(n).fill(-1);

                let bestIdx = 0;
                for (let i = 0; i < n; i++) {
                    dpW[i] = weights[i];
                    dpSum[i] = bids[i];
                    for (let j = 0; j < i; j++) {
                        if (bids[i] <= bids[j]) {
                            const candW = dpW[j] + weights[i];
                            const candSum = dpSum[j] + bids[i];
                            if (candW > dpW[i] || (candW === dpW[i] && candSum < dpSum[i])) {
                                dpW[i] = candW;
                                dpSum[i] = candSum;
                                prev[i] = j;
                            }
                        }
                    }
                    if (dpW[i] > dpW[bestIdx] || (dpW[i] === dpW[bestIdx] && dpSum[i] < dpSum[bestIdx])) {
                        bestIdx = i;
                    }
                }

                const backboneSet = new Set();
                for (let cur = bestIdx; cur !== -1; cur = prev[cur]) {
                    backboneSet.add(cur);
                }

                let minLiqAnchor = null;
                let minAskAnchor = null;
                let minBackboneAnchor = null;

                for (let i = 0; i < n; i++) {
                    const x = byK[i];
                    const bid = bids[i];
                    const ask = Number(x.ask1 || 0);
                    let reason = '';

                    if (minLiqAnchor && bid > minLiqAnchor.bid * 1.3 + 3) {
                        reason = `買價 ${bid} 明顯高於近價有流動性檔位 ${minLiqAnchor.strike}C (${minLiqAnchor.bid})`;
                    } else if (minAskAnchor && bid > minAskAnchor.ask + 1) {
                        reason = `買價 ${bid} 高於近價賣一 ${minAskAnchor.strike}C (Ask ${minAskAnchor.ask})`;
                    } else if (minBackboneAnchor && bid > minBackboneAnchor.bid * 1.3 + 3) {
                        reason = `買價 ${bid} 明顯高於近價報價曲線 ${minBackboneAnchor.strike}C (${minBackboneAnchor.bid})`;
                    }

                    x.anomaly = Boolean(reason);
                    x.anomalyReason = reason;

                    if (!x.anomaly) {
                        if (!x.illiquid && (!minLiqAnchor || bid < minLiqAnchor.bid)) {
                            minLiqAnchor = { strike: x.strike, bid };
                        }
                        if (ask > 0 && (!minAskAnchor || ask < minAskAnchor.ask)) {
                            minAskAnchor = { strike: x.strike, ask };
                        }
                        if (backboneSet.has(i) && (!minBackboneAnchor || bid < minBackboneAnchor.bid)) {
                            minBackboneAnchor = { strike: x.strike, bid };
                        }
                    }
                }
            }
        }

        const is10yRed = Boolean((window.__ccTopBannerState && window.__ccTopBannerState.is10yRedNow) || ctx.is10yRed);
        const isFullWeek = (dteCal == null || dteCal >= 3.5);
        const enforceFloorSkip = (ctx.optionType !== 'tsmc' && !is10yRed && isFullWeek && targetOtmPct != null && targetOtmPct >= 4.5);
        const floorMinOtm = enforceFloorSkip ? (targetOtmPct - 0.25) : null;
        const floorMaxOtm = enforceFloorSkip ? (targetOtmPct + 4.5) : null;
        // 休兵門檻 3 點（僅在扣滑價＋手續費後幾乎無肉時才休兵）：14Y 門檻掃描 0/3/5/8/12/15 點中 3 點最佳
        // （14Y +421.0% vs 15點 +410.6%；8.5Y 完整系統 +363.7% vs +356.5%）— 薄利照收、絕不往近價貼靠
        const minSkipBid = 3;

        let bestOpt = null;
        let isSmartSkip = false;
        let maxSafeBid = 0;

        if (enforceFloorSkip) {
            const floorCands = enriched.filter(x => !x.anomaly && x.otm_pct >= floorMinOtm && x.otm_pct <= floorMaxOtm);
            maxSafeBid = floorCands.length ? Math.max(...floorCands.map(x => Number(x.bid1 || 0))) : 0;
            const safeBidPool = floorCands.filter(x => Number(x.bid1 || 0) >= minSkipBid);
            if (!safeBidPool.length) {
                isSmartSkip = true;
            } else {
                const safeLiq = safeBidPool.filter(x => !x.illiquid);
                let pool = safeLiq.length ? safeLiq : safeBidPool;
                if (isHighIv) {
                    const tightDelta = pool.filter(x => x.delta != null && x.delta <= 0.085);
                    if (tightDelta.length) pool = tightDelta;
                }
                bestOpt = pool.reduce((best, cur) => (!best || cur.opt_score > best.opt_score) ? cur : best, null);
            }
        } else {
            const liquidAll = enriched.filter(x => !x.anomaly && !x.illiquid && x.bid1 >= 8);
            let optPool = [];
            if (isHighIv) {
                // 高 IV 防穿優先：嚴鎖 Δ ≤ 8.5%，若無流動檔才逐階放寬至 10% -> 15%
                optPool = liquidAll.filter(x => x.delta != null && x.delta <= 0.085);
                if (!optPool.length) optPool = liquidAll.filter(x => x.delta != null && x.delta <= 0.105);
                if (!optPool.length) optPool = liquidAll.filter(x => x.delta == null || x.delta <= 0.155);
            } else {
                optPool = liquidAll.filter(x => x.delta == null || x.delta <= 0.18);
                if (!optPool.length) optPool = liquidAll.filter(x => x.delta == null || x.delta <= 0.25);
            }
            if (!optPool.length) optPool = liquidAll.length ? liquidAll : enriched.filter(x => !x.anomaly);
            bestOpt = optPool.reduce((best, cur) => (!best || cur.opt_score > best.opt_score) ? cur : best, null);
        }

        // 僅在兆豐即時連線中 (isLive) 同步給最頂部「🚦 現在動作」橫幅，避免休盤/離線舊快照覆蓋新合約
        const seriesCode = String(cc.series_label || '').trim().split(/\s+/)[0] || '';
        if (isLive && isSmartSkip) {
            window.__megaBestSellCall = {
                skipCall: true,
                maxSafeBid,
                minSkipBid,
                targetOtmPct,
                liveTargetStrike,
                shortCode: seriesCode,
                callWall: callWallStrike,
                wallCm: wallInfo ? (wallInfo.cmShort || wallInfo.cm || '') : '',
                isLive: true
            };
        } else if (isLive && bestOpt && bestOpt.bid1 > 0) {
            window.__megaBestSellCall = {
                skipCall: false,
                floorLocked: enforceFloorSkip,
                strike: bestOpt.strike,
                bid1: bestOpt.bid1,
                shortCode: seriesCode,
                otmPct: bestOpt.otm_pct,
                callWall: callWallStrike,
                wallCm: wallInfo ? (wallInfo.cmShort || wallInfo.cm || '') : '',
                wallOk: callWallStrike != null ? bestOpt.strike >= callWallStrike : null,
                isLive: true
            };
        } else {
            window.__megaBestSellCall = null;
        }
        if (typeof window.applyCcTopBannerAction === 'function') {
            window.applyCcTopBannerAction();
        }

        // 顯示清單：以最優解為核心取 6 檔（休兵時以策略基準為核心）
        let displayList = enriched.slice();
        const anchorStrike = bestOpt ? bestOpt.strike : liveTargetStrike;
        if (anchorStrike && displayList.length > 6) {
            displayList.sort((a, b) => Math.abs(a.strike - anchorStrike) - Math.abs(b.strike - anchorStrike));
            displayList = displayList.slice(0, 6);
        }
        displayList.sort((a, b) => a.strike - b.strike);

        const closestToTarget = liveTargetStrike
            ? displayList.reduce((best, cur) => (!best || cur.dist_from_target < best.dist_from_target) ? cur : best, null)
            : null;
        const floorLockTag = enforceFloorSkip
            ? ` <span style="background:rgba(14,165,233,0.22);color:#bae6fd;border:1px solid rgba(56,189,248,0.45);padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">🔒 滿週嚴鎖 ≥+${targetOtmPct}%｜休兵線 ${minSkipBid}點</span>`
            : '';
        const highIvGuardTag = isHighIv
            ? ` <span style="background:rgba(245,158,11,0.22);color:#fde68a;border:1px solid rgba(251,191,36,0.45);padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">🛡️ 高波動防穿鎖 (IV ${Math.round(liveIvPct)}%｜限 Δ≤8%)</span>`
            : '';
        const wallMetaTag = wallInfo
            ? `[${wallInfo.cmShort || wallInfo.cm}${wallInfo.oi ? `·${wallInfo.oi.toLocaleString()}口` : ''}]`
            : '';
        const wallSummaryTag = (wallInfo && bestOpt)
            ? `｜🧱 Call牆 <b>${wallInfo.strike}</b> ${wallMetaTag} ${bestOpt.strike >= wallInfo.strike ? '<span style="color:#6ee7b7;font-weight:700;">✅躲牆後</span>' : '<span style="color:#fbbf24;font-weight:700;">⚠️擋牆前</span>'}`
            : '';

        const summaryHtml = isSmartSkip
            ? `<div style="background:rgba(148,163,184,0.12); border:1px solid rgba(148,163,184,0.45); border-radius:8px; padding:8px 10px; margin-bottom:8px;">
                <div style="font-weight:800; color:#e2e8f0; font-size:0.82rem; display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
                    <span>⚪ 本週安全價位幾乎無買盤・休兵免賣 Call</span>${floorLockTag}
                </div>
                <div style="font-size:0.74rem; color:#cbd5e1; margin-top:3px; line-height:1.5;">
                    安全區 <b>≥ +${targetOtmPct}%</b>（約 <b>${liveTargetStrike ? liveTargetStrike.toLocaleString() + 'C' : '--'}</b> 以上）目前最高即時買價僅 <b style="color:#fde68a;">${maxSafeBid > 0 ? maxSafeBid + ' 點' : '0 點（尚無買盤）'}</b>，低於 <b>${minSkipBid} 點</b>（扣滑價＋手續費後幾乎無肉）${wallInfo ? `｜🧱 Call牆 <b>${wallInfo.strike}</b> ${wallMetaTag}` : ''}。<br>
                    <span style="color:#94a3b8;">14 年實證：只要安全區有 ≥3 點就照賣收租；絕不為了多收租往近價貼靠（近價 14 年 Call 淨虧 -22%）。</span>
                </div>
            </div>`
            : (bestOpt
                ? `<div style="background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.45); border-radius:8px; padding:8px 10px; margin-bottom:8px;">
                <div style="font-weight:800; color:#6ee7b7; font-size:0.82rem; display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
                    <span>🏆 綜合最優化 Sell Call：${bestOpt.strike} Call（價外 +${bestOpt.otm_pct}%｜即時買價 <span style="color:#fda4af;">${bestOpt.bid1} 點</span>）</span>${floorLockTag}${highIvGuardTag}
                </div>
                <div style="font-size:0.74rem; color:#e2e8f0; margin-top:3px;">
                    賣出 ${contracts} 口實收約 <b style="color:#fde68a;">NT$ ${(bestOpt.prem_twd * contracts).toLocaleString()}</b>
                    （單口 $${bestOpt.prem_twd.toLocaleString()}）｜單期 <b>${bestOpt.yield_pct}%</b>（年化 ${bestOpt.ann_yield_pct}%）｜穿價率 Δ <b>${bestOpt.delta != null ? (bestOpt.delta * 100).toFixed(0) + '%' : '--'}</b>｜防穿價效率 <b>${bestOpt.eff_ratio ?? '--'}</b>${wallSummaryTag}
                    ${liveTargetStrike ? `｜對照即時基準 ${liveTargetStrike}（差 ${bestOpt.strike - liveTargetStrike >= 0 ? '+' : ''}${bestOpt.strike - liveTargetStrike} 點）` : ''}
                </div>
            </div>`
                : '');

        const wedAnchor = (ctx.optionType !== 'tsmc' && ctx.wedAnchor && ctx.wedAnchor.strike) ? ctx.wedAnchor : null;
        let dualRefHtml = '';
        if (ctx.optionType !== 'tsmc' && (wedAnchor || liveTargetStrike)) {
            let wedBlockHtml = '';
            if (wedAnchor) {
                const wedCand = enriched.find(x => !x.anomaly && Math.abs(x.strike - wedAnchor.strike) <= 50) || null;
                const wedDistPct = liveSpot > 0 ? ((wedAnchor.strike / liveSpot - 1) * 100) : null;
                const wedRebPct = (liveSpot > 0 && wedAnchor.close > 0) ? ((liveSpot / wedAnchor.close - 1) * 100) : null;
                const wedAlarm = Math.round(wedAnchor.strike * 0.998);
                let wedStatusHtml = '';
                if (wedDistPct != null && wedDistPct < 2.0) {
                    wedStatusHtml = `<span style="color:#f87171;font-weight:700;">⚠️ 已貼近/逼近 99.8% 線・放棄舊錨點</span>`;
                } else if (wedRebPct != null && wedRebPct >= 0.5) {
                    wedStatusHtml = `<span style="color:#6ee7b7;font-weight:700;">✅ 反彈 +${wedRebPct.toFixed(1)}% 可補賣${wedCand ? ` (Bid1 ${wedCand.bid1}點)` : ''}｜鬧鐘 ${wedAlarm.toLocaleString()}</span>`;
                } else {
                    wedStatusHtml = `<span style="color:#cbd5e1;">距現價 ${wedDistPct != null ? '+' + wedDistPct.toFixed(1) + '%' : '--'}${wedCand ? `｜Bid1 ${wedCand.bid1}點` : ''}｜週三未賣等反彈用</span>`;
                }
                wedBlockHtml = `<div style="flex:1; min-width:210px; background:rgba(139,92,246,0.10); border:1px solid rgba(167,139,250,0.32); border-radius:7px; padding:6px 8px;">
                    <div style="font-size:0.70rem; color:#c4b5fd; font-weight:700;">📌 週三結算錨點（沒賣等反彈補賣用）</div>
                    <div style="font-size:0.76rem; color:#f8fafc; font-weight:700; margin-top:2px;">${wedAnchor.strike.toLocaleString()} C <span style="font-weight:400; color:#94a3b8; font-size:0.70rem;">(${wedAnchor.md} 收 ${wedAnchor.close.toLocaleString()} × +${wedAnchor.otmPct}%)</span></div>
                    <div style="font-size:0.70rem; margin-top:2px;">${wedStatusHtml}</div>
                </div>`;
            }
            const liveBlockHtml = liveTargetStrike
                ? `<div style="flex:1; min-width:210px; background:rgba(14,165,233,0.10); border:1px solid rgba(56,189,248,0.32); border-radius:7px; padding:6px 8px;">
                    <div style="font-size:0.70rem; color:#7dd3fc; font-weight:700;">⚡ 當下即時基準（新倉／快穿價提前轉倉用）</div>
                    <div style="font-size:0.76rem; color:#f8fafc; font-weight:700; margin-top:2px;">${liveTargetStrike.toLocaleString()} C <span style="font-weight:400; color:#94a3b8; font-size:0.70rem;">(即時 ${liveSpot > 0 ? Math.round(liveSpot).toLocaleString() : '--'} × +${targetOtmPct ?? '--'}%)</span></div>
                    <div style="font-size:0.70rem; color:#cbd5e1; margin-top:2px;">${cc.series_label || '--'}｜距到期 ${cc.dte_cal ?? '--'} 天｜觸 99.8% 轉倉對照</div>
                </div>`
                : '';
            dualRefHtml = `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">${wedBlockHtml}${liveBlockHtml}</div>`;
        }

        const rowsHtml = displayList.map(x => {
            const isBest = bestOpt && x.strike === bestOpt.strike;
            const isBelowFloor = enforceFloorSkip && x.otm_pct < floorMinOtm;
            const isBase = closestToTarget && x.strike === closestToTarget.strike && liveTargetStrike && Math.abs(x.strike - liveTargetStrike) <= 200;
            const isWedAnchor = wedAnchor && Math.abs(x.strike - wedAnchor.strike) <= 50;
            const isWall = callWallStrike != null && Math.abs(x.strike - callWallStrike) <= 50;
            const rowBg = isBest ? 'rgba(16,185,129,0.14)' : 'transparent';
            const rowOpacity = isBelowFloor ? 'opacity:0.65;' : '';
            const tags = (isBest ? ' <span style="background:rgba(16,185,129,0.28);color:#a7f3d0;padding:1px 5px;border-radius:4px;font-size:0.68rem;">🏆最優</span>' : '')
                + (isWedAnchor ? ' <span style="background:rgba(139,92,246,0.28);color:#ddd6fe;padding:1px 5px;border-radius:4px;font-size:0.68rem;">📌週三錨點</span>' : '')
                + (isBase ? ' <span style="background:rgba(56,189,248,0.22);color:#bae6fd;padding:1px 5px;border-radius:4px;font-size:0.68rem;">⚡即時基準</span>' : '')
                + (isWall ? ' <span style="background:rgba(245,158,11,0.24);color:#fde68a;padding:1px 5px;border-radius:4px;font-size:0.68rem;">🧱Call牆</span>' : '')
                + (isBelowFloor ? ' <span style="background:rgba(148,163,184,0.22);color:#cbd5e1;padding:1px 5px;border-radius:4px;font-size:0.68rem;">⛔低於下限</span>' : '')
                + (x.anomaly ? ` <span style="background:rgba(244,63,94,0.22);color:#fda4af;padding:1px 5px;border-radius:4px;font-size:0.68rem;cursor:help;" title="${x.anomalyReason || '價外買價明顯高於近價合理報價'}">❓報價異常</span>` : '')
                + (x.illiquid ? ' <span style="background:rgba(244,63,94,0.22);color:#fda4af;padding:1px 5px;border-radius:4px;font-size:0.68rem;">⚠️滑價</span>' : '');
            return `<tr style="background:${rowBg}; ${rowOpacity} border-top:1px solid rgba(148,163,184,0.14);">
                <td style="padding:5px 6px; font-family:monospace; font-weight:700; color:#f8fafc; white-space:nowrap;">${x.strike} C${tags}</td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; color:#cbd5e1;">+${x.otm_pct.toFixed(2)}%</td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; font-weight:700; color:#fda4af;">${x.bid1} <span style="font-size:0.68rem;color:#94a3b8;">(${x.bidq1 ?? '-'})</span></td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; color:#fde68a;">$${(x.prem_twd * contracts).toLocaleString()}</td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; color:#6ee7b7;">${x.yield_pct.toFixed(2)}%</td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; color:#e2e8f0;">${x.delta != null ? (x.delta * 100).toFixed(0) + '%' : '--'}</td>
                <td style="padding:5px 6px; text-align:right; font-family:monospace; color:#7dd3fc;">${x.eff_ratio != null ? x.eff_ratio.toFixed(2) : '--'}</td>
            </tr>`;
        }).join('');

        body.innerHTML = `${summaryHtml}${dualRefHtml}
            <div style="overflow-x:auto;">
                <table style="width:100%; border-collapse:collapse; font-size:0.74rem; min-width:520px;">
                    <thead>
                        <tr style="color:#94a3b8; font-size:0.70rem; text-align:right;">
                            <th style="padding:4px 6px; text-align:left;">履約價</th>
                            <th style="padding:4px 6px;">價外%</th>
                            <th style="padding:4px 6px;">即時 Bid1(量)</th>
                            <th style="padding:4px 6px;">${contracts}口實收</th>
                            <th style="padding:4px 6px;">單期%</th>
                            <th style="padding:4px 6px;">穿價率Δ</th>
                            <th style="padding:4px 6px;">效率(Y/Δ)</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
            <div style="margin-top:5px; font-size:0.71rem; color:#94a3b8;">
                基準參考：即時滿週目標 ${liveTargetStrike ? liveTargetStrike + ' C（' + (liveSpot > 0 ? '即時 ' + Math.round(liveSpot).toLocaleString() + ' × ' : '') + 'OTM ' + (targetOtmPct ?? '--') + '%）' : '--'}｜目前合約：${cc.series_label || '--'}（距到期約 ${cc.dte_cal ?? '--'} 天，僅供對照參考、不覆寫下方欄位）
            </div>`;
    }

    window.syncTopLiveOptRadarPill = function () {
        const pillsEl = document.getElementById('radar-pills');
        if (!pillsEl) return;
        let btn = document.getElementById('radar-pill-liveopt');
        if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'radar-pill-liveopt';
            btn.onclick = () => {
                if (typeof window.jumpToStrategyTab === 'function') window.jumpToStrategyTab('liveopt');
            };
            pillsEl.prepend(btn);
        }
        const wrap = lastWrapCache;
        if (!wrap || !wrap.has_data || !wrap.data || !wrap.data.indicators) {
            btn.className = 'radar-pill is-idle';
            btn.title = '盤中多空即時雷達（兆豐即時報價）— 點擊前往監控分頁';
            btn.innerHTML = '<span>🧭 盤中多空</span><span>⚪ 待命中</span>';
            return;
        }
        const d = wrap.data;
        const ind = d.indicators;
        const isLive = Boolean(wrap.is_live) && d.status === 'ready';
        const stateCls = !isLive ? 'idle' : (ind.bias === 'bull' ? 'green' : (ind.bias === 'bear' ? 'red' : 'idle'));
        const scoreStr = `${ind.score > 0 ? '+' : ''}${ind.score}`;
        const badgeTxt = !isLive
            ? '🟡 離線／休盤'
            : (ind.bias === 'bull' ? `🟢 偏多 (${scoreStr})` : (ind.bias === 'bear' ? `🔴 偏空 (${scoreStr})` : `⚪ 膠著 (${scoreStr})`));
        const subTxt = isLive && ind.regime === 'trend'
            ? '｜🔥趨勢盤'
            : (isLive && ind.regime === 'chop' ? '｜🧊盤整盤' : '');
        btn.className = `radar-pill is-${stateCls}`;
        btn.title = `🧭 盤中多空即時雷達（${d.now || '--'}）：${ind.action_hint || ind.bias_label} — 點擊前往監控分頁`;
        btn.innerHTML = `<span>🧭 盤中多空</span><span>${badgeTxt}</span>${subTxt ? `<span class="radar-pill-sub">${subTxt}</span>` : ''}<span class="radar-pill-arrow">→</span>`;

        // 🚨 全天候 7/3 異常脫鉤送分題全域頂部警報（僅在五檔實鎖 >= 25 點持續 >= 3 秒時現身，平時隱藏零干擾）
        const ja = d.futures_spread && d.futures_spread.jackpot_alert;
        let jpBtn = document.getElementById('radar-pill-jackpot');
        if (isLive && ja && ja.active) {
            if (!jpBtn) {
                jpBtn = document.createElement('button');
                jpBtn.type = 'button';
                jpBtn.id = 'radar-pill-jackpot';
                jpBtn.onclick = () => {
                    if (typeof window.jumpToStrategyTab === 'function') window.jumpToStrategyTab('txspread');
                };
                pillsEl.prepend(jpBtn);
            }
            jpBtn.className = 'radar-pill is-green';
            jpBtn.style.background = 'linear-gradient(90deg, rgba(192,38,211,0.35), rgba(225,29,72,0.35))';
            jpBtn.style.borderColor = '#e879f9';
            jpBtn.style.color = '#fae8ff';
            jpBtn.title = `🚨 7/3 級異常脫鉤送分題！${ja.pair} 五檔實鎖 +${ja.exec_sp}點 持續 ${ja.duration_s}秒 — 點擊前往操作部位互抵`;
            jpBtn.innerHTML = `<span>🚨 7/3送分題</span><span>${ja.pair} +${Number(ja.exec_sp).toFixed(0)}點(${Math.round(ja.duration_s)}s)</span><span class="radar-pill-arrow">→</span>`;
        } else if (jpBtn) {
            jpBtn.remove();
        }

        // 💎 全市場個股期貨正價差大肥肉頂部提醒（僅在盤中且出現 >= +1.2% 實拿正價差時自動亮出，平時隱藏零干擾）
        const ssf = d.ssf_arb;
        let ssfBtn = document.getElementById('radar-pill-ssfarb');
        if (isLive && ssf && ssf.market_open && !ssf.expiry_avg_guard && !ssf.closing_auction_guard && ssf.hot_count > 0 && ssf.top_hot) {
            const th = ssf.top_hot;
            if (!ssfBtn) {
                ssfBtn = document.createElement('button');
                ssfBtn.type = 'button';
                ssfBtn.id = 'radar-pill-ssfarb';
                ssfBtn.onclick = () => {
                    if (typeof window.jumpToStrategyTab === 'function') window.jumpToStrategyTab('ssfarb');
                };
                pillsEl.prepend(ssfBtn);
            }
            ssfBtn.className = 'radar-pill is-green';
            ssfBtn.title = `💎 個股期正價差肥肉！${th.ticker} ${th.name} 實拿 +${Number(th.exec_pct).toFixed(2)}%（結算實淨 NT$${Math.round(th.net_settle_twd || 0).toLocaleString()}）— 點擊前往試算`;
            ssfBtn.innerHTML = `<span>💎 股期肥肉(${ssf.hot_count})</span><span>${th.name} +${Number(th.exec_pct).toFixed(2)}%</span><span class="radar-pill-arrow">→</span>`;
        } else if (ssfBtn) {
            ssfBtn.remove();
        }

        // 🎯 結算日 13:00～13:30「300 筆即時結算價＋13:25 折溢價肥肉」頂部全域提醒（非結算時段自動隱藏零干擾）
        const sa = d.settle_arb;
        let saBtn = document.getElementById('radar-pill-settle');
        const saActive = isLive && sa && (sa.phase === 'accumulating' || sa.phase === 'locked_5m');
        if (saActive) {
            if (!saBtn) {
                saBtn = document.createElement('button');
                saBtn.type = 'button';
                saBtn.id = 'radar-pill-settle';
                saBtn.onclick = () => {
                    if (typeof window.jumpToStrategyTab === 'function') window.jumpToStrategyTab('limit3b');
                };
                pillsEl.prepend(saBtn);
            }
            if (sa.hot_count > 0 && sa.top_hot) {
                const th = sa.top_hot;
                saBtn.className = 'radar-pill is-green';
                saBtn.style.background = 'linear-gradient(90deg, rgba(16,185,129,0.35), rgba(14,165,233,0.35))';
                saBtn.style.borderColor = '#34d399';
                saBtn.style.color = '#ecfdf5';
                saBtn.title = `🎯 結算最後 5 分鐘肥肉！${th.action_zh} — 點擊立刻前往結算套利分頁`;
                saBtn.innerHTML = `<span>🎯 結算肥肉</span><span>${th.name} ${th.best_dir === 'long' ? '折價' : '溢價'}淨+${Number(th.best_net).toFixed(1)}點</span><span class="radar-pill-arrow">→</span>`;
            } else {
                saBtn.className = 'radar-pill is-idle';
                saBtn.style.background = '';
                saBtn.style.borderColor = 'rgba(56,189,248,0.65)';
                saBtn.style.color = '#bae6fd';
                const fTxt = sa.fsp_int != null ? `${sa.fsp_int}` : '--';
                saBtn.title = `⏱️ 結算日即時 300 筆均價計算中（${sa.ticks_count || 0}/300 筆，預估結算價 ${sa.est_fsp ?? '--'}）— 點擊前往檢視`;
                saBtn.innerHTML = `<span>⏱️ 結算均價</span><span>${fTxt} (${sa.ticks_count || 0}/300)</span><span class="radar-pill-arrow">→</span>`;
            }
        } else if (saBtn) {
            saBtn.remove();
        }

        // 🎯 結算前一日「天花板 Call / 地板 Put」真實報價達標有肉頂部提醒（平時沒肉自動隱藏零干擾）
        const l3 = d.limit3b_live;
        let l3Btn = document.getElementById('radar-pill-limit3b');
        if (isLive && l3 && (l3.is_eve || l3.dte_days <= 1) && l3.hot_count > 0 && l3.top_hot) {
            const th = l3.top_hot;
            if (!l3Btn) {
                l3Btn = document.createElement('button');
                l3Btn.type = 'button';
                l3Btn.id = 'radar-pill-limit3b';
                l3Btn.onclick = () => {
                    if (typeof window.jumpToStrategyTab === 'function') window.jumpToStrategyTab('limit3b');
                };
                pillsEl.prepend(l3Btn);
            }
            l3Btn.className = 'radar-pill is-green';
            l3Btn.title = `🎯 ${l3.exp_code} 天花板/地板達標有肉！賣 ${th.k2}${th.opt_type}＋買 ${th.k1}${th.opt_type} 立成交 +${Number(th.exec_pts).toFixed(1)}點（門檻 ${th.min_pts}點｜單口淨賺 NT$${th.net_twd_1}）— 點擊前往檢視`;
            l3Btn.innerHTML = `<span>🎯 ${th.dir === 'call' ? '天花板' : '地板'}有肉</span><span>賣${th.k2}${th.opt_type[0]} +${Number(th.exec_pts).toFixed(1)}點</span><span class="radar-pill-arrow">→</span>`;
        } else if (l3Btn) {
            l3Btn.remove();
        }
    };

    window.rerenderMegaLiveCC = function () {
        renderMegaCCCard(lastWrapCache);
        if (lastWrapCache) {
            window.syncTopLiveOptRadarPill();
        }
    };

    window.pollMegaLiveCC = async function () {
        if (document.hidden) return;
        try {
            const res = await fetch(`${RELAY_QUOTE_URL}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return;
            lastWrapCache = await res.json();
            window.syncTopLiveOptRadarPill();
            const pane = document.getElementById('tab-pane-covercall');
            if (!pane || !pane.classList.contains('hidden')) {
                renderMegaCCCard(lastWrapCache);
            }
        } catch (e) { }
    };

    setInterval(() => {
        window.pollMegaLiveCC();
    }, 5000);
})();

window.openCcSopModal = function () {
    const m = document.getElementById('cc-sop-modal');
    if (m) m.classList.add('is-open');
};

window.closeCcSopModal = function () {
    const m = document.getElementById('cc-sop-modal');
    if (m) m.classList.remove('is-open');
};

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const m = document.getElementById('cc-sop-modal');
        if (m && m.classList.contains('is-open')) m.classList.remove('is-open');
    }
});
