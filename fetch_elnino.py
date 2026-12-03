#!/usr/bin/env python3
"""
fetch_elnino.py
Fetches NOAA CPC ENSO indices (ONI & monthly Nino 3.4) and Yahoo Finance
agricultural futures, natural gas, US ag/fertilizer stocks, and Taiwan
corresponding stocks into data/elnino_tracker.json.
"""

import json
import os
import urllib.request
from datetime import datetime, timezone, timedelta

import numpy as np
import pandas as pd
import yfinance as yf

TZ_TW = timezone(timedelta(hours=8))
OUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "elnino_tracker.json")

NOAA_ONI_URL = "https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt"
NOAA_SST_URL = "https://www.cpc.ncep.noaa.gov/data/indices/sstoi.indices"
TWSE_REV_URL = "https://openapi.twse.com.tw/v1/opendata/t187ap05_L"

TICKER_GROUPS = {
    "futures": [
        {"symbol": "DBA",  "name": "綜合農產品 ETF", "sub": "Invesco DB Agriculture", "unit": "USD", "role": "ag"},
        {"symbol": "ZC=F", "name": "玉米期貨",       "sub": "CBOT Corn",              "unit": "¢/bu", "role": "ag"},
        {"symbol": "ZW=F", "name": "小麥期貨",       "sub": "CBOT Wheat",             "unit": "¢/bu", "role": "ag"},
        {"symbol": "ZS=F", "name": "黃豆期貨",       "sub": "CBOT Soybeans",          "unit": "¢/bu", "role": "ag"},
        {"symbol": "SB=F", "name": "粗糖期貨",       "sub": "ICE Sugar #11",          "unit": "¢/lb", "role": "ag"},
        {"symbol": "KC=F", "name": "咖啡期貨",       "sub": "ICE Coffee",             "unit": "¢/lb", "role": "ag"},
        {"symbol": "NG=F", "name": "北美天然氣",     "sub": "Henry Hub (氮肥70%成本)", "unit": "USD",  "role": "energy"},
    ],
    "us_stocks": [
        {"symbol": "CF",  "name": "CF Industries", "sub": "北美氮肥龍頭 (天然氣套利)", "unit": "USD", "role": "nitrogen"},
        {"symbol": "NTR", "name": "Nutrien",       "sub": "全球鉀肥／氮肥龍頭",        "unit": "USD", "role": "fertilizer"},
        {"symbol": "MOS", "name": "Mosaic",        "sub": "磷肥／鉀肥龍頭",            "unit": "USD", "role": "fertilizer"},
        {"symbol": "ADM", "name": "ADM",           "sub": "全球四大糧商",              "unit": "USD", "role": "grain"},
        {"symbol": "BG",  "name": "Bunge",         "sub": "全球四大糧商 (南美油籽)",    "unit": "USD", "role": "grain"},
        {"symbol": "MOO",  "name": "農糧股 ETF",    "sub": "VanEck Agribusiness",        "unit": "USD", "role": "etf"},
        {"symbol": "VEGI", "name": "上游農資 ETF",   "sub": "iShares 農機/肥料/種子",     "unit": "USD", "role": "etf"},
        {"symbol": "BDRY", "name": "散裝航運 ETF",   "sub": "Breakwave Dry Bulk (領先2-3月)", "unit": "USD", "role": "shipping"},
    ],
    "tw_stocks": [
        {"symbol": "1708.TW", "name": "東鹼 (1708)",   "sub": "硫酸鉀 SOP ＋ 散裝航運",    "unit": "TWD", "role": "fertilizer"},
        {"symbol": "1722.TW", "name": "台肥 (1722)",   "sub": "沙國朱肥尿素 ＋ 土地資產",   "unit": "TWD", "role": "nitrogen_me"},
        {"symbol": "1712.TW", "name": "興農 (1712)",   "sub": "農藥／植物保護劑",          "unit": "TWD", "role": "agrochem"},
        {"symbol": "1232.TW", "name": "大統益 (1232)", "sub": "黃豆油脂加工 (中下游)",      "unit": "TWD", "role": "downstream"},
        {"symbol": "1210.TW", "name": "大成 (1210)",   "sub": "飼料／肉品 (中下游)",        "unit": "TWD", "role": "downstream"},
        {"symbol": "1215.TW", "name": "卜蜂 (1215)",   "sub": "飼料／肉品 (中下游)",        "unit": "TWD", "role": "downstream"},
    ],
}


def fetch_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def classify_enso(val: float) -> dict:
    if val >= 2.0:
        return {"phase": "超級聖嬰", "level": "extreme", "color": "#ef4444"}
    if val >= 1.5:
        return {"phase": "強聖嬰", "level": "strong", "color": "#f97316"}
    if val >= 1.0:
        return {"phase": "中度聖嬰", "level": "moderate", "color": "#f59e0b"}
    if val >= 0.5:
        return {"phase": "弱聖嬰", "level": "weak", "color": "#eab308"}
    if val <= -0.5:
        return {"phase": "反聖嬰", "level": "lanina", "color": "#38bdf8"}
    return {"phase": "中性氣候", "level": "neutral", "color": "#94a3b8"}


def fetch_noaa_enso() -> dict:
    oni_rows = []
    try:
        txt = fetch_text(NOAA_ONI_URL)
        for line in txt.splitlines():
            parts = line.split()
            if len(parts) == 4 and parts[1].isdigit():
                seas, yr, total, anom = parts[0], int(parts[1]), float(parts[2]), float(parts[3])
                oni_rows.append({"label": f"{yr} {seas}", "year": yr, "season": seas, "total": total, "anom": anom})
    except Exception as e:
        print(f"[WARN] NOAA ONI fetch failed: {e}")

    sst_rows = []
    try:
        txt = fetch_text(NOAA_SST_URL)
        for line in txt.splitlines():
            parts = line.split()
            if len(parts) >= 10 and parts[0].isdigit() and parts[1].isdigit():
                yr, mon = int(parts[0]), int(parts[1])
                nino12_anom = float(parts[3])
                nino34_anom = float(parts[9])
                sst_rows.append({
                    "label": f"{yr}-{mon:02d}",
                    "year": yr,
                    "month": mon,
                    "nino34_anom": nino34_anom,
                    "nino12_anom": nino12_anom,
                })
    except Exception as e:
        print(f"[WARN] NOAA SST fetch failed: {e}")

    latest_oni = oni_rows[-1] if oni_rows else None
    prev_oni = oni_rows[-2] if len(oni_rows) >= 2 else None
    latest_sst = sst_rows[-1] if sst_rows else None
    prev_sst = sst_rows[-2] if len(sst_rows) >= 2 else None

    oni_val = latest_oni["anom"] if latest_oni else 0.0
    oni_delta = round(oni_val - prev_oni["anom"], 2) if (latest_oni and prev_oni) else 0.0
    sst_val = latest_sst["nino34_anom"] if latest_sst else 0.0
    sst_delta = round(sst_val - prev_sst["nino34_anom"], 2) if (latest_sst and prev_sst) else 0.0

    status = classify_enso(oni_val)
    return {
        "latest_oni": latest_oni,
        "oni_delta": oni_delta,
        "latest_sst": latest_sst,
        "sst_delta": sst_delta,
        "status": status,
        "oni_history": oni_rows[-36:],   # last 3 years
        "sst_history": sst_rows[-24:],   # last 2 years
    }


def pct_change(series: pd.Series, lookback: int):
    if len(series) <= 1:
        return None
    idx = max(0, len(series) - 1 - lookback)
    base = float(series.iloc[idx])
    last = float(series.iloc[-1])
    if base == 0 or np.isnan(base) or np.isnan(last):
        return None
    return round((last / base - 1.0) * 100.0, 2)


def fetch_twse_revenues(codes: set) -> dict:
    """Fetch latest monthly revenue YoY & cumulative YoY from TWSE OpenAPI."""
    rev_map = {}
    try:
        txt = fetch_text(TWSE_REV_URL, timeout=15)
        rows = json.loads(txt)
        for r in rows:
            code = str(r.get("公司代號", "")).strip()
            if code not in codes:
                continue
            ym_raw = str(r.get("資料年月", "")).strip()
            ym_str = ym_raw
            if len(ym_raw) >= 4 and ym_raw.isdigit():
                roc_y = int(ym_raw[:-2])
                mon = int(ym_raw[-2:])
                ym_str = f"{roc_y + 1911}-{mon:02d}"
            def to_f(val):
                try:
                    return round(float(val), 2)
                except Exception:
                    return None
            rev_map[code] = {
                "rev_ym": ym_str,
                "rev_yoy": to_f(r.get("營業收入-去年同月增減(%)")),
                "rev_mom": to_f(r.get("營業收入-上月比較增減(%)")),
                "rev_cum_yoy": to_f(r.get("累計營業收入-前期比較增減(%)")),
            }
    except Exception as e:
        print(f"[WARN] TWSE revenue fetch failed: {e}")
    return rev_map


def fetch_market_groups() -> tuple:
    all_symbols = [item["symbol"] for grp in TICKER_GROUPS.values() for item in grp]
    if "DX-Y.NYB" not in all_symbols:
        all_symbols.append("DX-Y.NYB")
    # Fetch 15 months to guarantee 60MA and YTD
    raw = yf.download(all_symbols, period="15mo", interval="1d", progress=False, auto_adjust=True)
    close_df = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Close"]]

    tw_codes = {item["symbol"].replace(".TW", "") for item in TICKER_GROUPS["tw_stocks"]}
    tw_rev_map = fetch_twse_revenues(tw_codes)

    current_year = datetime.now(TZ_TW).year
    result = {}

    def build_metrics(sym: str, meta: dict) -> dict:
        if sym not in close_df.columns:
            return None
        s = close_df[sym].dropna()
        if len(s) < 5:
            return None

        last_price = float(s.iloc[-1])
        last_date = s.index[-1].strftime("%Y-%m-%d")
        ret_1d = pct_change(s, 1)
        ret_1w = pct_change(s, 5)
        ret_1m = pct_change(s, 21)
        ret_3m = pct_change(s, 63)

        ytd_s = s[s.index.year == current_year]
        if len(ytd_s) >= 2:
            ret_ytd = round((float(ytd_s.iloc[-1]) / float(ytd_s.iloc[0]) - 1.0) * 100.0, 2)
        else:
            ret_ytd = pct_change(s, len(s) - 1)

        ma60 = float(s.tail(60).mean()) if len(s) >= 20 else last_price
        bias_ma60 = round((last_price / ma60 - 1.0) * 100.0, 2) if ma60 else 0.0
        above_ma60 = bool(last_price >= ma60)

        spark_s = s.tail(60)
        spark_base = float(spark_s.iloc[0]) if float(spark_s.iloc[0]) != 0 else 1.0
        spark = [round(float(v) / spark_base * 100.0, 2) for v in spark_s.values]

        row = {
            **meta,
            "price": round(last_price, 2),
            "date": last_date,
            "ret_1d": ret_1d,
            "ret_1w": ret_1w,
            "ret_1m": ret_1m,
            "ret_3m": ret_3m,
            "ret_ytd": ret_ytd,
            "ma60": round(ma60, 2),
            "bias_ma60": bias_ma60,
            "above_ma60": above_ma60,
            "spark": spark,
        }
        code = sym.replace(".TW", "")
        if code in tw_rev_map:
            row.update(tw_rev_map[code])
        return row

    for grp_key, items in TICKER_GROUPS.items():
        grp_list = []
        for meta in items:
            row = build_metrics(meta["symbol"], meta)
            if row:
                grp_list.append(row)
        result[grp_key] = grp_list

    dxy = build_metrics("DX-Y.NYB", {"symbol": "DX-Y.NYB", "name": "美元指數 (DXY)", "sub": "原物料計價匯率濾網", "unit": "pt", "role": "macro"})
    return result, {"dxy": dxy}


def compute_signals(enso: dict, markets: dict) -> dict:
    oni_val = enso["latest_oni"]["anom"] if enso.get("latest_oni") else 0.0
    sst_val = enso["latest_sst"]["nino34_anom"] if enso.get("latest_sst") else 0.0

    # Layer 1: Climate
    if oni_val >= 1.5 or sst_val >= 1.5:
        l1 = {
            "status": "green",
            "badge": "強聖嬰確立",
            "title": "氣候端：聖嬰警報已亮",
            "detail": f"NOAA ONI 達 {oni_val:+.2f}°C（Niño 3.4 月值 {sst_val:+.2f}°C），已突破強聖嬰門檻 (+1.5°C)，極端乾旱／暴雨風險極高。",
        }
    elif oni_val >= 0.5 or sst_val >= 0.5:
        l1 = {
            "status": "amber",
            "badge": "聖嬰升溫中",
            "title": "氣候端：跨越聖嬰門檻",
            "detail": f"NOAA ONI 為 {oni_val:+.2f}°C（Niño 3.4 為 {sst_val:+.2f}°C），已達聖嬰標準 (+0.5°C)，持續觀察是否強化。",
        }
    else:
        l1 = {
            "status": "gray",
            "badge": "尚未進入聖嬰",
            "title": "氣候端：中性或反聖嬰",
            "detail": f"NOAA ONI 為 {oni_val:+.2f}°C，尚未跨越 +0.5°C 聖嬰門檻。",
        }

    # Layer 2: Ag Futures (excluding NG=F energy)
    ag_futures = [x for x in markets.get("futures", []) if x["role"] == "ag"]
    ag_above = [x for x in ag_futures if x["above_ma60"]]
    ag_total = len(ag_futures)
    ag_cnt = len(ag_above)
    above_names = "、".join([x["name"].replace("期貨", "") for x in ag_above]) if ag_above else "無"

    if ag_cnt >= 4:
        l2 = {
            "status": "green",
            "badge": f"{ag_cnt}/{ag_total} 站上季線",
            "title": "期貨端：農產品全面轉強",
            "detail": f"多數農產品站上 60MA（{above_names}），顯示氣候衝擊已開始反映在實體報價。",
        }
    elif ag_cnt >= 2:
        l2 = {
            "status": "amber",
            "badge": f"{ag_cnt}/{ag_total} 站上季線",
            "title": "期貨端：局部軟商品轉強",
            "detail": f"目前僅 {above_names} 站上 60MA，主糧（玉米／小麥／黃豆）尚未全面起漲，屬於早期醞釀期。",
        }
    else:
        l2 = {
            "status": "gray",
            "badge": f"{ag_cnt}/{ag_total} 站上季線",
            "title": "期貨端：仍在低檔整理",
            "detail": f"僅 {ag_cnt}/{ag_total} 項站上 60MA（{above_names}），全球庫存仍緩衝中，尚未引爆缺糧行情。",
        }

    # Layer 3: US Ag Stocks Rotation (exclude shipping BDRY from pure ag count)
    us_stocks = [x for x in markets.get("us_stocks", []) if x["role"] != "shipping"]
    us_above = [x for x in us_stocks if x["above_ma60"]]
    us_total = len(us_stocks)
    us_cnt = len(us_above)
    cf = next((x for x in us_stocks if x["symbol"] == "CF"), None)
    grain_above = [x for x in us_stocks if x["role"] == "grain" and x["above_ma60"]]

    if us_cnt >= 4 and len(grain_above) >= 1:
        l3 = {
            "status": "green",
            "badge": f"{us_cnt}/{us_total} 站上季線",
            "title": "股市端：農糧族群全面啟動",
            "detail": f"美股肥料與糧商同步站上 60MA（{us_cnt}/{us_total}），資金已從單一題材擴散至整體農糧板塊。",
        }
    elif cf and cf["above_ma60"]:
        l3 = {
            "status": "amber",
            "badge": f"氮肥領先 ({us_cnt}/{us_total})",
            "title": "股市端：氮肥先止跌，糧商落後",
            "detail": f"CF 氮肥已站上季線（近 1 月 {cf['ret_1m']:+.1f}%），但糧商（ADM/BG）仍在低檔，屬「能源供給套利領跑」格局。",
        }
    else:
        l3 = {
            "status": "gray",
            "badge": f"{us_cnt}/{us_total} 站上季線",
            "title": "股市端：族群仍偏弱勢",
            "detail": f"僅 {us_cnt}/{us_total} 檔美股農糧標的站上 60MA，資金尚未大舉進駐。",
        }

    # Overall verdict
    score = sum(2 if l["status"] == "green" else (1 if l["status"] == "amber" else 0) for l in (l1, l2, l3))
    if score >= 5:
        verdict = {
            "level": "bullish",
            "icon": "🚀",
            "title": "三層共振：聖嬰農糧主升段訊號浮現",
            "desc": "氣候警報、農產品期貨與美股農糧族群同步轉強，可依均線紀律追蹤強勢股（CF、MOO、DBA、東鹼）。",
        }
    elif score >= 3:
        verdict = {
            "level": "watch",
            "icon": "🟡",
            "title": "醞釀觀察期：氣候已發警報，等待期貨與糧商跟上",
            "desc": "聖嬰訊號明確且局部標的（如氮肥／特種肥）先動，但主糧庫存仍在緩衝，建議先以右側觀察為主、勿盲目追高弱勢股。",
        }
    else:
        verdict = {
            "level": "neutral",
            "icon": "⚪",
            "title": "低檔潛伏期：尚未形成全面行情",
            "desc": "期貨與農糧股多數仍在季線之下，持續追蹤 NOAA 數據與季線突破訊號即可。",
        }

    return {"verdict": verdict, "layers": [l1, l2, l3], "score": score}


def compute_leading_1708(markets: dict, macro: dict) -> dict:
    """Backtested leading triggers for 1708.TW (2019-2026 event study)."""
    all_items = {x["symbol"]: x for grp in markets.values() for x in grp}

    def get_ret1m(sym):
        item = all_items.get(sym)
        return item["ret_1m"] if (item and item.get("ret_1m") is not None) else None

    def get_above60(sym):
        item = all_items.get(sym)
        return bool(item["above_ma60"]) if item else False

    triggers = []

    # 1. CF > +10% (4-week)
    cf_1m = get_ret1m("CF")
    cf_st = "triggered" if (cf_1m is not None and cf_1m >= 10.0) else ("near" if (cf_1m is not None and cf_1m >= 6.0) else "idle")
    triggers.append({
        "id": "cf_mom",
        "symbol": "CF",
        "name": "🔥 燈1：CF 北美氮肥 1M >= +10%",
        "status": cf_st,
        "current": f"{cf_1m:+.1f}%" if cf_1m is not None else "--",
        "threshold": ">= +10.0%",
        "hold_period": "2 個月 (40日)",
        "backtest": "非重疊 22 次：勝率 72.7%｜均報 +11.4%｜PF 7.03（抱到第3月易回吐）",
    })

    # 2. BDRY > +10% (4-week) or > 60MA
    bdry_1m = get_ret1m("BDRY")
    bdry_ma = get_above60("BDRY")
    bdry_trig = (bdry_1m is not None and bdry_1m >= 10.0) or bdry_ma
    bdry_st = "triggered" if bdry_trig else ("near" if (bdry_1m is not None and bdry_1m >= 5.0) else "idle")
    bdry_cur = f"{bdry_1m:+.1f}%｜{'季線上' if bdry_ma else '季線下'}" if bdry_1m is not None else "--"
    triggers.append({
        "id": "bdry_lead",
        "symbol": "BDRY",
        "name": "🚢 燈2：BDRY 散裝 1M >= +10% 或站季線",
        "status": bdry_st,
        "current": bdry_cur,
        "threshold": "1M >= +10% 或 >60MA",
        "hold_period": "3 個月 (60日)",
        "backtest": "非重疊 18 次：抱滿 3 月勝率 72.2%｜均報 +8.4%｜PF 5.15（前2月醞釀）",
    })

    # 3. MOO / VEGI > +10% (4-week)
    moo_1m = get_ret1m("MOO")
    vegi_1m = get_ret1m("VEGI")
    mv_max = max([v for v in (moo_1m, vegi_1m) if v is not None], default=None)
    mv_st = "triggered" if (mv_max is not None and mv_max >= 10.0) else ("near" if (mv_max is not None and mv_max >= 6.0) else "idle")
    triggers.append({
        "id": "moo_vegi",
        "symbol": "MOO/VEGI",
        "name": "⚡ 燈3：MOO / VEGI 農糧 ETF 1M >= +10%",
        "status": mv_st,
        "current": f"MOO {moo_1m:+.1f}% / VEGI {vegi_1m:+.1f}%" if (moo_1m is not None and vegi_1m is not None) else "--",
        "threshold": "任一 >= +10.0%",
        "hold_period": "1 個月短打 (20日)",
        "backtest": "非重疊 13 次：1 月勝率 84.6%｜均報 +6.4%｜PF 11.02（勿抱超2月）",
    })

    # 4. DBA > +10% (4-week)
    dba_1m = get_ret1m("DBA")
    dba_st = "triggered" if (dba_1m is not None and dba_1m >= 10.0) else ("near" if (dba_1m is not None and dba_1m >= 6.0) else "idle")
    triggers.append({
        "id": "dba_wave",
        "symbol": "DBA",
        "name": "🌾 燈4：DBA 農產品 ETF 1M >= +10%",
        "status": dba_st,
        "current": f"{dba_1m:+.1f}%" if dba_1m is not None else "--",
        "threshold": ">= +10.0%",
        "hold_period": "2～3 個月",
        "backtest": "7 年罕見 2 次：2 月均報 +18.1%、3 月 +13.9%（勝率 100%）",
    })

    # Dual-core master signal: CF + BDRY both triggered
    dual_status = "triggered" if (cf_st == "triggered" and bdry_st == "triggered") else (
        "near" if ((cf_st in ("triggered", "near")) and (bdry_st in ("triggered", "near"))) else "idle"
    )
    dual_core = {
        "name": "🏆 王牌共振總燈：CF 北美氮肥 ＋ BDRY 散裝航運同時亮燈",
        "status": dual_status,
        "hold_period": "最佳持有 2 個月 (40日)",
        "cf_current": f"{cf_1m:+.1f}%" if cf_1m is not None else "--",
        "bdry_current": bdry_cur,
        "backtest": "2019-2026 非重疊 17 次：勝率 76.5%｜均報 +12.87%（中位 +5.5%）｜最差 -11.6%｜PF 10.77",
    }

    # 4 Validated Win-Rate Booster Filters
    filters = []

    # Filter 1: DXY < 60MA
    dxy = (macro or {}).get("dxy")
    if dxy:
        dxy_pass = not dxy["above_ma60"]
        filters.append({
            "id": "dxy_weak",
            "name": "💵 美元指數弱勢 (DXY < 60MA)",
            "status": "pass" if dxy_pass else "warn",
            "badge": "✅ 通過（弱美元順風）" if dxy_pass else "⚠️ 偏強（逆風）",
            "current": f"{dxy['price']:.2f}（季線乖離 {dxy['bias_ma60']:+.1f}%）",
            "impact": "回測：雙核心勝率 72.2%→83.3%、最差虧損 -14.6%→-5.1%、PF 21.6",
        })

    # Filter 2: 1708 Position / Don't chase overextended
    t1708 = all_items.get("1708.TW")
    if t1708:
        r1m = t1708.get("ret_1m") or 0.0
        not_over = r1m < 15.0
        below_60 = not t1708["above_ma60"]
        pos_badge = "✅ 通過（低檔未過熱）" if (not_over and below_60) else ("✅ 通過（未超漲）" if not_over else "🔴 已急漲勿追高")
        filters.append({
            "id": "pos_1708",
            "name": "🎯 1708 位階檢核（不追高 1M < +15%）",
            "status": "pass" if not_over else "fail",
            "badge": pos_badge,
            "current": f"1M {r1m:+.1f}%｜季線乖離 {t1708['bias_ma60']:+.1f}%",
            "impact": "回測：不追高雙核心最差虧損縮至 -8.7%；1708 季線下補漲勝率 76.5%",
        })

    # Filter 3: Seasonality (Nov-Apr peak vs Jul-Sep dead zone)
    now_m = datetime.now(TZ_TW).month
    if now_m in (11, 12, 1, 2, 3, 4):
        s_st, s_badge = "pass", f"✅ 春耕備貨旺季 ({now_m}月)"
    elif now_m in (7, 8, 9):
        s_st, s_badge = "fail", f"🔴 淡季死穴 ({now_m}月建議減碼)"
    else:
        s_st, s_badge = "warn", f"🟡 過渡月份 ({now_m}月)"
    filters.append({
        "id": "seasonality",
        "name": "🗓️ 季節性旺淡季（避開 7～9 月）",
        "status": s_st,
        "badge": s_badge,
        "current": f"目前為 {now_m} 月（旺季 11～4 月｜淡季 7～9 月）",
        "impact": "回測：CF 旺季亮燈勝率 90.9%（最差 -2.9%）；7～9 月勝率僅 35%～45%",
    })

    # Filter 4: TWSE Fundamental Monthly Revenue YoY
    if t1708 and t1708.get("rev_yoy") is not None:
        ry = t1708["rev_yoy"]
        rc = t1708.get("rev_cum_yoy")
        rev_ok = (ry > 0) or (rc is not None and rc > 0)
        filters.append({
            "id": "rev_1708",
            "name": "📊 1708 月營收防雷（TWSE 官方）",
            "status": "pass" if rev_ok else "fail",
            "badge": "✅ 營收成長確認" if rev_ok else "🔴 營收衰退警戒",
            "current": f"{t1708.get('rev_ym', '--')} 單月 YoY {ry:+.1f}%｜累計 {rc:+.1f}%" if rc is not None else f"YoY {ry:+.1f}%",
            "impact": "確認報價紅利實際入帳，排除「只有題材沒營收」的假反彈",
        })

    pass_cnt = sum(1 for f in filters if f["status"] == "pass")
    active_cnt = sum(1 for t in triggers if t["status"] == "triggered")
    near_cnt = sum(1 for t in triggers if t["status"] == "near")
    return {
        "target": "1708.TW",
        "active_count": active_cnt,
        "near_count": near_cnt,
        "total": len(triggers),
        "filter_pass_count": pass_cnt,
        "filter_total": len(filters),
        "dual_core": dual_core,
        "filters": filters,
        "triggers": triggers,
    }


def main():
    print("Fetching NOAA ENSO data...")
    enso = fetch_noaa_enso()
    print("Fetching market data via yfinance & TWSE revenues...")
    markets, macro = fetch_market_groups()
    signals = compute_signals(enso, markets)
    leading_1708 = compute_leading_1708(markets, macro)

    payload = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "enso": enso,
        "macro": macro,
        "markets": markets,
        "signals": signals,
        "leading_1708": leading_1708,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Saved {OUT_PATH}")
    print(f"  ONI latest: {enso['latest_oni']}")
    print(f"  SST latest: {enso['latest_sst']}")
    print(f"  Verdict:    {signals['verdict']['title']} (score={signals['score']}/6)")


if __name__ == "__main__":
    main()
