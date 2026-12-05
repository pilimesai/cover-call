#!/usr/bin/env python3
"""
fetch_super_elnino.py
Tracks the Super El Nino (ONI >= +1.5 C / +2.0 C) 4-sector rotation strategy:
  Phase A (Immediate Physical Supply Shock: Nov - Q2):
    1. Copper Mining (COPX, FCX, HG=F + TW 2009, 1605, 1609)
    2. Tropical Softs (CANE, SB=F, KC=F)
  Phase B (Next-Year Heatwave & Catastrophe Pricing: Q1-end - Q3):
    3. HVAC & Heavy Power (TT, LII + TW 1519, 1513, 1503)
    4. Heatwave Defensive & Insurance (TW 2912, 1216 + US CB)
Plus NOAA ONI / Nino 1+2 / Nino 3.4 trigger switch and TWSE monthly revenues.
Outputs data/super_elnino.json.
"""

import json
import os
import ssl
import urllib.request
from datetime import datetime, timezone, timedelta

import numpy as np
import pandas as pd
import yfinance as yf

TZ_TW = timezone(timedelta(hours=8))
OUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "super_elnino.json")

NOAA_ONI_URL = "https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt"
NOAA_SST_URL = "https://www.cpc.ncep.noaa.gov/data/indices/sstoi.indices"
TWSE_REV_URL = "https://openapi.twse.com.tw/v1/opendata/t187ap05_L"

SECTORS = [
    {
        "id": "copper",
        "phase": "A",
        "title": "⛏️ 戰區 1：銅礦與銅線纜（純度最高・秘魯／印尼供給衝擊）",
        "timing": "🔥 當下主力（11 月～隔年 Q2）",
        "backtest_note": "20年回測：強聖嬰 COPX 6M +24.3%（平時4倍）、12M +43.7%（100%勝率）；2015超聖 +33.5%、2023強聖 +31.6%",
        "items": [
            {"symbol": "HG=F",    "name": "紐約銅期貨",   "sub": "COMEX Copper（銅礦最前線報價）",  "unit": "USD", "market": "US", "tag": "報價領先"},
            {"symbol": "COPX",    "name": "全球銅礦 ETF", "sub": "Global X Copper Miners（雙聖全勝）", "unit": "USD", "market": "US", "tag": "美股首選"},
            {"symbol": "FCX",     "name": "Freeport",     "sub": "全球銅礦龍頭（印尼＋秘魯主力礦）", "unit": "USD", "market": "US", "tag": "礦區直擊"},
            {"symbol": "2009.TW", "name": "第一銅 (2009)", "sub": "台股純銅片加工（與銅價連動最高）", "unit": "TWD", "market": "TW", "tag": "台股對應"},
            {"symbol": "1605.TW", "name": "華新 (1605)",   "sub": "銅線纜／電網（季線易洗盤，純銅優先看2009/COPX）", "unit": "TWD", "market": "TW", "tag": "輔助觀察"},
            {"symbol": "1609.TW", "name": "大亞 (1609)",   "sub": "漆包線／銅纜／綠能電網",           "unit": "TWD", "market": "TW", "tag": "台股對應"},
        ],
    },
    {
        "id": "softs",
        "phase": "A",
        "title": "☕🍬 戰區 2：熱帶軟商品（東南亞／印度嚴重乾旱受惠）",
        "timing": "🔥 當下主力（11 月～隔年 Q2）",
        "backtest_note": "20年回測：超級聖嬰粗糖 12M +47.1%（2015 +87.7%）；強聖嬰咖啡 12M +62.5%（2023 +84.9%）",
        "items": [
            {"symbol": "CANE", "name": "粗糖 ETF",   "sub": "Teucrium Sugar（可直接買美股ETF）", "unit": "USD",  "market": "US", "tag": "ETF可買"},
            {"symbol": "SB=F", "name": "粗糖期貨",   "sub": "ICE Sugar #11（印度／泰國乾旱）",   "unit": "¢/lb", "market": "US", "tag": "期貨指標"},
            {"symbol": "KC=F", "name": "咖啡期貨",   "sub": "ICE Coffee（越南／巴西／印尼）",    "unit": "¢/lb", "market": "US", "tag": "期貨指標"},
        ],
    },
    {
        "id": "hvac_power",
        "phase": "B",
        "title": "❄️⚡ 戰區 3：美股空調雙雄 × 台灣重電（酷夏高溫＋AI 電力）",
        "timing": "☀️ 春夏接棒（隔年 3 月～8 月）",
        "backtest_note": "20年回測：TT 強聖嬰 12M +47.8%（100%）、LII +35.4%（100%）；台股重電 2015/2023 雙勝（疊加AI電力）",
        "items": [
            {"symbol": "TT",      "name": "Trane 特靈",    "sub": "全球商用空調龍頭（雙聖全勝）",     "unit": "USD", "market": "US", "tag": "美股首選"},
            {"symbol": "LII",     "name": "Lennox 雷諾",   "sub": "北美住宅／商用空調（雙聖全勝）",   "unit": "USD", "market": "US", "tag": "美股首選"},
            {"symbol": "1519.TW", "name": "華城 (1519)",   "sub": "台股重電變壓器龍頭（外銷美國）",   "unit": "TWD", "market": "TW", "tag": "台股重電"},
            {"symbol": "1513.TW", "name": "中興電 (1513)", "sub": "GIS 高壓開關龍頭（台電電網）",     "unit": "TWD", "market": "TW", "tag": "台股重電"},
            {"symbol": "1503.TW", "name": "士電 (1503)",   "sub": "重電變壓器＋綠能配電",             "unit": "TWD", "market": "TW", "tag": "台股重電"},
        ],
    },
    {
        "id": "defensive_ins",
        "phase": "B",
        "title": "🥤🛡️ 戰區 4：酷夏防禦消費 × 天災產險龍頭（穩健配置）",
        "timing": "☀️ 穩健配置（全年抗跌・春夏轉強）",
        "backtest_note": "20年回測：2912 統一超 強聖嬰 12M +15.8%（100%勝率）；CB 安達產險 12M +22.2%（100%勝率）",
        "items": [
            {"symbol": "2912.TW", "name": "統一超 (2912)", "sub": "全台超商龍頭（酷夏冷飲冰品大贏家）", "unit": "TWD", "market": "TW", "tag": "台股最穩"},
            {"symbol": "1216.TW", "name": "統一 (1216)",   "sub": "食品飲料龍頭（暖冬酷夏需求旺）",     "unit": "TWD", "market": "TW", "tag": "台股防禦"},
            {"symbol": "CB",      "name": "Chubb 安達",    "sub": "全球產險龍頭（天災後調漲保費受惠）", "unit": "USD", "market": "US", "tag": "天災定價權"},
        ],
    },
]


def fetch_text(url: str, timeout: int = 15) -> str:
    ctx = ssl._create_unverified_context()
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def fetch_noaa() -> dict:
    oni_rows, sst_rows = [], []
    try:
        for line in fetch_text(NOAA_ONI_URL).splitlines():
            p = line.split()
            if len(p) == 4 and p[1].isdigit():
                oni_rows.append({"label": f"{p[1]} {p[0]}", "year": int(p[1]), "season": p[0], "anom": float(p[3])})
    except Exception as e:
        print(f"[WARN] ONI fetch failed: {e}")

    try:
        for line in fetch_text(NOAA_SST_URL).splitlines():
            p = line.split()
            if len(p) >= 10 and p[0].isdigit() and p[1].isdigit():
                sst_rows.append({
                    "label": f"{int(p[0])}-{int(p[1]):02d}",
                    "nino34": float(p[9]),
                    "nino12": float(p[3]),
                })
    except Exception as e:
        print(f"[WARN] SST fetch failed: {e}")

    latest_oni = oni_rows[-1] if oni_rows else {"label": "--", "anom": 0.0}
    prev_oni = oni_rows[-2] if len(oni_rows) >= 2 else latest_oni
    prev2_oni = oni_rows[-3] if len(oni_rows) >= 3 else prev_oni
    latest_sst = sst_rows[-1] if sst_rows else {"label": "--", "nino34": 0.0, "nino12": 0.0}

    oni_val = latest_oni["anom"]
    oni_delta = round(oni_val - prev_oni["anom"], 2)
    cooling_2 = (oni_val < prev_oni["anom"]) and (prev_oni["anom"] < prev2_oni["anom"])

    if oni_val >= 2.0:
        tier = {"level": "super", "label": "🔥 超級聖嬰模式 (>= +2.0°C)", "color": "#ef4444", "active": True}
    elif oni_val >= 1.5:
        tier = {"level": "strong", "label": "🟠 強聖嬰模式 (+1.5°C ~ +1.99°C)", "color": "#f97316", "active": True}
    elif oni_val >= 0.5:
        tier = {"level": "moderate", "label": "🟡 弱～中聖嬰（未達強聖嬰門檻）", "color": "#eab308", "active": False}
    else:
        tier = {"level": "off", "label": "⚪ 非聖嬰期（策略休眠）", "color": "#94a3b8", "active": False}

    # Exit alarm: ONI cooled 2 consecutive periods AND dropped below +1.0 C
    exit_alarm = cooling_2 and (oni_val < 1.0)

    return {
        "latest_oni": latest_oni,
        "oni_delta": oni_delta,
        "latest_sst": latest_sst,
        "tier": tier,
        "exit_alarm": exit_alarm,
        "cooling_2": cooling_2,
        "oni_history": oni_rows[-24:],
    }


def fetch_twse_revenues(codes: set) -> dict:
    rev_map = {}
    try:
        rows = json.loads(fetch_text(TWSE_REV_URL, timeout=15))
        for r in rows:
            code = str(r.get("公司代號", "")).strip()
            if code not in codes:
                continue
            ym_raw = str(r.get("資料年月", "")).strip()
            ym_str = f"{int(ym_raw[:-2]) + 1911}-{int(ym_raw[-2:]):02d}" if (len(ym_raw) >= 4 and ym_raw.isdigit()) else ym_raw

            def to_f(v):
                try:
                    return round(float(v), 2)
                except Exception:
                    return None

            rev_map[code] = {
                "rev_ym": ym_str,
                "rev_yoy": to_f(r.get("營業收入-去年同月增減(%)")),
                "rev_cum_yoy": to_f(r.get("累計營業收入-前期比較增減(%)")),
            }
    except Exception as e:
        print(f"[WARN] TWSE revenue fetch failed: {e}")
    return rev_map


def pct_change(series: pd.Series, lookback: int):
    if len(series) <= 1:
        return None
    idx = max(0, len(series) - 1 - lookback)
    base, last = float(series.iloc[idx]), float(series.iloc[-1])
    if base == 0 or np.isnan(base) or np.isnan(last):
        return None
    return round((last / base - 1.0) * 100.0, 2)


def main():
    print("Fetching NOAA Super El Nino switch...")
    noaa = fetch_noaa()

    all_syms = [it["symbol"] for sec in SECTORS for it in sec["items"]]
    all_syms.append("DX-Y.NYB")
    print(f"Fetching {len(all_syms)} tickers via yfinance & TWSE revenues...")
    raw = yf.download(all_syms, period="15mo", interval="1d", progress=False, auto_adjust=True)
    close_df = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Close"]]

    tw_codes = {it["symbol"].replace(".TW", "") for sec in SECTORS for it in sec["items"] if it["market"] == "TW"}
    rev_map = fetch_twse_revenues(tw_codes)
    cur_yr = datetime.now(TZ_TW).year

    def build_row(meta: dict):
        sym = meta["symbol"]
        if sym not in close_df.columns:
            return None
        s = close_df[sym].dropna()
        if len(s) < 5:
            return None
        last_p = float(s.iloc[-1])
        ytd_s = s[s.index.year == cur_yr]
        ret_ytd = round((float(ytd_s.iloc[-1]) / float(ytd_s.iloc[0]) - 1.0) * 100.0, 2) if len(ytd_s) >= 2 else pct_change(s, len(s) - 1)
        ma60 = float(s.tail(60).mean()) if len(s) >= 20 else last_p
        bias60 = round((last_p / ma60 - 1.0) * 100.0, 2) if ma60 else 0.0
        above60 = bool(last_p >= ma60)
        ret1m = pct_change(s, 21)

        # Action status per ticker
        if above60 and (ret1m is not None and ret1m < 20.0):
            sig = "buy_zone"     # 站上季線且未過度暴衝
        elif above60:
            sig = "hot"          # 強勢多頭（注意乖離）
        else:
            sig = "wait"         # 季線下整理

        spark_s = s.tail(60)
        sb = float(spark_s.iloc[0]) if float(spark_s.iloc[0]) != 0 else 1.0
        spark = [round(float(v) / sb * 100.0, 2) for v in spark_s.values]

        row = {
            **meta,
            "price": round(last_p, 2),
            "date": s.index[-1].strftime("%Y-%m-%d"),
            "ret_1d": pct_change(s, 1),
            "ret_1w": pct_change(s, 5),
            "ret_1m": ret1m,
            "ret_3m": pct_change(s, 63),
            "ret_ytd": ret_ytd,
            "ma60": round(ma60, 2),
            "bias_ma60": bias60,
            "above_ma60": above60,
            "signal": sig,
            "spark": spark,
        }
        code = sym.replace(".TW", "")
        if code in rev_map:
            row.update(rev_map[code])
        return row

    built_sectors = []
    for sec in SECTORS:
        rows = []
        for it in sec["items"]:
            r = build_row(it)
            if r:
                rows.append(r)
        above_cnt = sum(1 for r in rows if r["above_ma60"])
        ratio = above_cnt / len(rows) if rows else 0
        sec_status = "bull" if ratio >= 0.6 else ("mixed" if ratio >= 0.34 else "weak")
        built_sectors.append({
            "id": sec["id"],
            "phase": sec["phase"],
            "title": sec["title"],
            "timing": sec["timing"],
            "backtest_note": sec["backtest_note"],
            "above_count": above_cnt,
            "total": len(rows),
            "status": sec_status,
            "items": rows,
        })

    dxy = build_row({"symbol": "DX-Y.NYB", "name": "美元指數 (DXY)", "sub": "弱美元順風原物料", "unit": "pt", "market": "US", "tag": "總經"})

    # Current seasonal phase guidance + right-side 60MA discipline
    now_m = datetime.now(TZ_TW).month
    active_phase = "A" if now_m in (10, 11, 12, 1, 2) else "B"
    copper_sec = next((s for s in built_sectors if s["id"] == "copper"), None)
    softs_sec = next((s for s in built_sectors if s["id"] == "softs"), None)
    phase_a_above = (copper_sec["above_count"] if copper_sec else 0) + (softs_sec["above_count"] if softs_sec else 0)
    phase_a_total = (copper_sec["total"] if copper_sec else 0) + (softs_sec["total"] if softs_sec else 0)
    phase_b_above = sum(s["above_count"] for s in built_sectors if s["phase"] == "B")
    phase_b_total = sum(s["total"] for s in built_sectors if s["phase"] == "B")
    dxy_note = f"目前美元指數 DXY {dxy['price']:.2f}（{'季線下順風' if not dxy['above_ma60'] else '季線上逆風壓抑原物料'}）。" if dxy else ""

    if not noaa["tier"]["active"]:
        verdict = {
            "level": "off",
            "icon": "⚪",
            "title": "非強／超級聖嬰期：策略休眠中（等待 ONI >= +1.5°C）",
            "desc": f"最新 NOAA ONI 為 {noaa['latest_oni']['anom']:+.2f}°C，未達強聖嬰門檻 (+1.5°C)，暫不啟動本策略。",
        }
    elif noaa["exit_alarm"]:
        verdict = {
            "level": "exit",
            "icon": "⚠️",
            "title": "退潮減碼訊號：ONI 連續降溫跌破 +1.0°C，準備分批獲利了結",
            "desc": "超級聖嬰週期步入尾聲，建議依 60MA 移動停利，逐步收回銅礦與軟商品部位。",
        }
    elif active_phase == "A":
        if phase_a_above >= 3:
            verdict = {
                "level": "active_a",
                "icon": "🚀",
                "title": f"超級聖嬰多頭啟動（ONI {noaa['latest_oni']['anom']:+.2f}°C）｜階段 A 銅礦／軟商品轉強（{phase_a_above}/{phase_a_total} 站季線）",
                "desc": f"氣候總開關與市場動能同步到位！優先布局站上 60MA 且未過熱的銅礦（COPX / FCX / 2009 / 1605）與軟商品（CANE）。{dxy_note}",
            }
        else:
            verdict = {
                "level": "wait_right",
                "icon": "🟡",
                "title": f"超級聖嬰總開關已亮（ONI {noaa['latest_oni']['anom']:+.2f}°C）｜階段 A 仍在季線下（{phase_a_above}/{phase_a_total}），等右側突破再買！",
                "desc": f"秘魯沿岸 Niño 1+2 已達 {noaa['latest_sst']['nino12']:+.2f}°C，但銅礦與軟商品尚未站回 60MA，切忌左側接刀！{dxy_note}待 HG=F / COPX / CANE 站上季線再分批進場。",
            }
    else:
        if phase_b_above >= 4:
            verdict = {
                "level": "active_b",
                "icon": "☀️",
                "title": f"強／超級聖嬰春夏主升段（ONI {noaa['latest_oni']['anom']:+.2f}°C）｜階段 B 空調／重電／超商全面發動（{phase_b_above}/{phase_b_total}）",
                "desc": f"進入北半球酷夏旺季，鎖定站上季線之空調（TT / LII）、重電（1519 / 1513）與防禦股（2912 / CB）。{dxy_note}",
            }
        else:
            verdict = {
                "level": "wait_right",
                "icon": "🟡",
                "title": f"強／超級聖嬰春夏觀察（ONI {noaa['latest_oni']['anom']:+.2f}°C）｜階段 B 僅 {phase_b_above}/{phase_b_total} 站季線，擇強操作",
                "desc": f"僅針對個別站上 60MA 的強勢股操作，跌破季線者維持觀望。{dxy_note}",
            }

    payload = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "noaa": noaa,
        "dxy": dxy,
        "active_phase": active_phase,
        "verdict": verdict,
        "sectors": built_sectors,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Saved {OUT_PATH}")
    print(f"  ONI: {noaa['latest_oni']} | Nino1+2: {noaa['latest_sst']['nino12']:+.2f} C")
    print(f"  Verdict: {verdict['title']}")
    for s in built_sectors:
        print(f"  - [{s['phase']}] {s['id']:<14}: {s['above_count']}/{s['total']} >60MA ({s['status']})")


if __name__ == "__main__":
    main()
