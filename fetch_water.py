#!/usr/bin/env python3
"""
fetch_water.py
Tracks Taiwan science-park reservoir storage levels (via TaiwanStat Open JSON),
Taiwan water-resource stocks (8936.TWO, 8473.TW, 9933.TW, 6803.TWO via yfinance),
and official TWSE/TPEX monthly revenue YoY.
Outputs data/water_tracker.json.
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
OUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "water_tracker.json")

RESERVOIR_URL = "https://water.taiwanstat.com/data/data.json"
TWSE_REV_URL = "https://openapi.twse.com.tw/v1/opendata/t187ap05_L"
TPEX_REV_URL = "https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap05_O"

KEY_RESERVOIRS = [
    {"key": "石門水庫",     "region": "桃園／新竹", "park": "竹科支援・北區樞紐", "core": True},
    {"key": "寶山第二水庫", "region": "新竹",       "park": "竹科核心（最敏感）", "core": True},
    {"key": "永和山水庫",   "region": "新竹／苗栗", "park": "竹科・竹南園區",     "core": True},
    {"key": "鯉魚潭水庫",   "region": "苗栗／台中", "park": "中科核心",           "core": True},
    {"key": "曾文水庫",     "region": "台南／嘉義", "park": "南科核心・全台最大", "core": True},
    {"key": "德基水庫",     "region": "台中",       "park": "中科・大甲溪上游",   "core": True},
    {"key": "翡翠水庫",     "region": "大台北",     "park": "北北基參考（極少缺水）", "core": False},
]

WATER_STOCKS = [
    {"symbol": "8936.TWO", "name": "國統 (8936)",   "sub": "操作主角：海淡廠／輸水管線（早黃燈 4/4 全勝）", "role": "target"},
    {"symbol": "8473.TW",  "name": "山林水 (8473)", "sub": "水務處理／再生水工程",                         "role": "peer"},
    {"symbol": "9933.TW",  "name": "中鼎 (9933)",   "sub": "大型海淡廠／再生水統包工程",                    "role": "peer"},
    {"symbol": "6803.TWO", "name": "崑鼎 (6803)",   "sub": "水務／焚化環保防禦股",                         "role": "defense"},
]


def fetch_json(url: str, timeout: int = 15):
    ctx = ssl._create_unverified_context()
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
        return json.loads(resp.read().decode("utf-8", errors="ignore"))


def fetch_reservoirs() -> dict:
    items = []
    source_updated = None
    try:
        raw = fetch_json(RESERVOIR_URL, timeout=15)
        data = raw[0] if isinstance(raw, list) and raw else (raw if isinstance(raw, dict) else {})
        for meta in KEY_RESERVOIRS:
            rec = data.get(meta["key"])
            if not rec:
                continue
            pct_raw = rec.get("percentage")
            vol_raw = rec.get("volumn")
            try:
                pct = float(pct_raw)
                vol = float(vol_raw)
            except Exception:
                pct, vol = None, None

            # Guard against sensor glitch (e.g., -0.0% / -0.10 volumn)
            valid = (pct is not None) and (vol is not None) and (pct > 0.1) and (vol > 0)
            if not valid:
                pct = None

            netflow = None
            try:
                netflow = round(float(rec.get("daliyNetflow")), 2)
            except Exception:
                pass

            upd = rec.get("updateAt", "")
            if upd and not source_updated:
                source_updated = upd

            if pct is None:
                level = "unknown"
            elif pct < 30.0:
                level = "critical"
            elif pct < 50.0:
                level = "alert"
            elif pct < 65.0:
                level = "watch"
            else:
                level = "safe"

            items.append({
                "name": meta["key"],
                "region": meta["region"],
                "park": meta["park"],
                "core": meta["core"],
                "percentage": round(pct, 1) if pct is not None else None,
                "volume": round(vol, 1) if (vol is not None and vol > 0) else None,
                "base_available": rec.get("baseAvailable"),
                "daily_netflow": netflow,  # positive = outflow > inflow (dropping) on taiwanstat
                "update_at": upd,
                "level": level,
            })
    except Exception as e:
        print(f"[WARN] Reservoir fetch failed: {e}")

    core_valid = [r for r in items if r["core"] and r["percentage"] is not None]
    min_core = min(core_valid, key=lambda x: x["percentage"]) if core_valid else None
    below_50 = [r for r in core_valid if r["percentage"] < 50.0]
    below_65 = [r for r in core_valid if r["percentage"] < 65.0]

    return {
        "source": "TaiwanStat / 經濟部水利署公開水情",
        "source_updated": source_updated or "--",
        "items": items,
        "core_count": len(core_valid),
        "below_50_count": len(below_50),
        "below_65_count": len(below_65),
        "min_core": {
            "name": min_core["name"],
            "percentage": min_core["percentage"],
            "region": min_core["region"],
        } if min_core else None,
    }


def fetch_tw_revenues(codes: set) -> dict:
    rev_map = {}
    for url in (TWSE_REV_URL, TPEX_REV_URL):
        try:
            rows = fetch_json(url, timeout=15)
            for r in rows:
                code = str(r.get("公司代號", "")).strip()
                if code not in codes:
                    continue
                ym_raw = str(r.get("資料年月", "")).strip()
                ym_str = ym_raw
                if len(ym_raw) >= 4 and ym_raw.isdigit():
                    ym_str = f"{int(ym_raw[:-2]) + 1911}-{int(ym_raw[-2:]):02d}"

                def to_f(val):
                    try:
                        return round(float(val), 2)
                    except Exception:
                        return None

                rev_map[code] = {
                    "rev_ym": ym_str,
                    "rev_yoy": to_f(r.get("營業收入-去年同月增減(%)")),
                    "rev_cum_yoy": to_f(r.get("累計營業收入-前期比較增減(%)")),
                }
        except Exception as e:
            print(f"[WARN] Revenue fetch failed ({url}): {e}")
    return rev_map


def pct_change(series: pd.Series, lookback: int):
    if len(series) <= 1:
        return None
    idx = max(0, len(series) - 1 - lookback)
    base, last = float(series.iloc[idx]), float(series.iloc[-1])
    if base == 0 or np.isnan(base) or np.isnan(last):
        return None
    return round((last / base - 1.0) * 100.0, 2)


def fetch_water_stocks() -> list:
    syms = [x["symbol"] for x in WATER_STOCKS]
    raw = yf.download(syms, period="15mo", interval="1d", progress=False, auto_adjust=True)
    close_df = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Close"]]

    codes = {s.split(".")[0] for s in syms}
    rev_map = fetch_tw_revenues(codes)
    cur_yr = datetime.now(TZ_TW).year

    out = []
    for meta in WATER_STOCKS:
        sym = meta["symbol"]
        if sym not in close_df.columns:
            continue
        s = close_df[sym].dropna()
        if len(s) < 5:
            continue

        last_price = float(s.iloc[-1])
        ytd_s = s[s.index.year == cur_yr]
        ret_ytd = round((float(ytd_s.iloc[-1]) / float(ytd_s.iloc[0]) - 1.0) * 100.0, 2) if len(ytd_s) >= 2 else pct_change(s, len(s) - 1)
        ma60 = float(s.tail(60).mean()) if len(s) >= 20 else last_price
        bias_ma60 = round((last_price / ma60 - 1.0) * 100.0, 2) if ma60 else 0.0

        spark_s = s.tail(60)
        sb = float(spark_s.iloc[0]) if float(spark_s.iloc[0]) != 0 else 1.0
        spark = [round(float(v) / sb * 100.0, 2) for v in spark_s.values]

        row = {
            **meta,
            "code": sym.split(".")[0],
            "price": round(last_price, 2),
            "date": s.index[-1].strftime("%Y-%m-%d"),
            "ret_1d": pct_change(s, 1),
            "ret_1w": pct_change(s, 5),
            "ret_1m": pct_change(s, 21),
            "ret_3m": pct_change(s, 63),
            "ret_ytd": ret_ytd,
            "ma60": round(ma60, 2),
            "bias_ma60": bias_ma60,
            "above_ma60": bool(last_price >= ma60),
            "spark": spark,
        }
        if row["code"] in rev_map:
            row.update(rev_map[row["code"]])
        out.append(row)
    return out


def build_strategy_state(res: dict) -> dict:
    now_m = datetime.now(TZ_TW).month
    if now_m in (10, 11, 12):
        win_type = "golden_window"
        win_label = f"🟢 黃金監測窗口（{now_m} 月）"
        win_desc = "10～12 月颱風季剛結束：若此時桃竹苗中南任一區提早轉黃燈或蓄水 < 50%，歷史 8936 國統 4 戰 4 勝（抱至隔年 4/30 均報 +23.1%、MDD < 2.6%）！"
    elif now_m in (1, 2):
        win_type = "hold_window"
        win_label = f"🟡 枯水期續抱／補觀察（{now_m} 月）"
        win_desc = "若前年底（10～12 月）已亮黃燈則續抱至 4 月底；若前年底滿庫、到 1～2 月仍未缺水則觀望為主。"
    elif now_m in (3, 4):
        win_type = "late_trap_window"
        win_label = f"⚠️ 春旱假警報防雷期（{now_m} 月）"
        win_desc = "歷史顯示「3 月才首度轉黃燈」（2017/03、2026/03）勝率僅 33%、均報 -5.7%，距梅雨太近勿追高；已有前年底部位者準備於 4/30 前分批獲利了結。"
    else:
        win_type = "rainy_season"
        win_label = f"🌧️ 梅雨／颱風豐水期（{now_m} 月空手期）"
        win_desc = "5 月梅雨後水資源股 5 次中有 4 次在 3 個月內反殺 -5%～-21%；此階段一律空手，靜待 10 月颱風季結束檢視水庫底氣。"

    return {
        "month": now_m,
        "window_type": win_type,
        "window_label": win_label,
        "window_desc": win_desc,
        "default_wra_light": "blue",  # User can override/confirm live WRA light in UI
        "backtest_history": [
            {"group": "early", "event": "2014/11 桃竹南轉黃燈",   "entry": "2014-11-27", "to_apr30": "+15.6%", "peak": "+34.2%", "mdd": "-2.2%"},
            {"group": "early", "event": "2017/12 竹苗轉黃燈",     "entry": "2017-12-22", "to_apr30": "+1.9%",  "peak": "+18.8%", "mdd": "-2.2%"},
            {"group": "early", "event": "2020/10 桃竹苗中轉黃燈", "entry": "2020-10-14", "to_apr30": "+44.2%", "peak": "+87.6%", "mdd": "-2.6%"},
            {"group": "early", "event": "2022/12 台南曾文轉黃燈", "entry": "2022-12-02", "to_apr30": "+30.7%", "peak": "+51.8%", "mdd": "-0.2%"},
            {"group": "late",  "event": "2011/03 桃園/台南黃燈",  "entry": "2011-03-21", "to_apr30": "+3.0%",  "peak": "+18.0%", "mdd": "-0.7%"},
            {"group": "late",  "event": "2017/03 新竹轉黃燈",     "entry": "2017-03-01", "to_apr30": "-13.9%", "peak": "+2.5%",  "mdd": "-14.3%"},
            {"group": "late",  "event": "2026/03 新竹轉黃燈",     "entry": "2026-03-12", "to_apr30": "-6.0%",  "peak": "+4.5%",  "mdd": "-7.3%"},
        ],
    }


def main():
    print("Fetching Taiwan reservoir data...")
    reservoirs = fetch_reservoirs()
    print("Fetching Taiwan water-resource stocks & TWSE/TPEX monthly revenues...")
    stocks = fetch_water_stocks()
    strategy = build_strategy_state(reservoirs)

    payload = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "reservoirs": reservoirs,
        "stocks": stocks,
        "strategy": strategy,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Saved {OUT_PATH}")
    print(f"  Min core reservoir: {reservoirs['min_core']}")
    print(f"  Below 50%: {reservoirs['below_50_count']} / {reservoirs['core_count']} | Stocks: {len(stocks)}")


if __name__ == "__main__":
    main()
