#!/usr/bin/env python3
"""
fetch_power_grid.py
Tracks the backtest-validated US AI Power & Grid leading indicators
(ETN, TT, PWR, VRT, plus GEV reference) -> Taiwan Heavy Power Quartet
(1519 華城, 1513 中興電, 1503 士電, 1514 亞力), with ^TWII > 60MA market guard,
volume ratio, and official TWSE monthly revenue YoY.
Outputs data/power_grid.json.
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
OUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "power_grid.json")
TWSE_REV_URL = "https://openapi.twse.com.tw/v1/opendata/t187ap05_L"

TICKER_GROUPS = {
    "tw_power": [
        {"symbol": "1519.TW", "name": "華城 (1519)",   "sub": "台股變壓器外銷龍頭（吃美股 ETN/TT 爆發力最強）", "unit": "TWD", "role": "leader"},
        {"symbol": "1513.TW", "name": "中興電 (1513)", "sub": "GIS 高壓開關龍頭（中位數最穩、PF 最高）",         "unit": "TWD", "role": "leader"},
        {"symbol": "1503.TW", "name": "士電 (1503)",   "sub": "變壓器／配電設備（台電強韌電網核心）",            "unit": "TWD", "role": "core"},
        {"symbol": "1514.TW", "name": "亞力 (1514)",   "sub": "半導體／台積電配電盤龍頭",                        "unit": "TWD", "role": "core"},
    ],
    "us_leaders": [
        {"symbol": "ETN", "name": "Eaton 伊頓",     "sub": "美國變壓器／配電龍頭（燈1王牌｜1M最佳80.6%勝率）", "unit": "USD", "role": "king"},
        {"symbol": "TT",  "name": "Trane 特靈",     "sub": "商用／資料中心空調龍頭（燈2｜2M波段均淨+10.2%）",  "unit": "USD", "role": "lead"},
        {"symbol": "PWR", "name": "Quanta 電網工程", "sub": "北美電網建設龍頭（燈3｜2-3M最穩PF 5.88）",        "unit": "USD", "role": "lead"},
        {"symbol": "VRT", "name": "Vertiv 維諦",    "sub": "AI 資料中心電源／液冷龍頭（燈4｜AI動能指標）",     "unit": "USD", "role": "ai"},
        {"symbol": "GEV", "name": "GE Vernova",     "sub": "燃氣渦輪／電網設備巨頭（純觀察，上市歷史較短）",   "unit": "USD", "role": "ref"},
    ],
}


def fetch_twse_revenues(codes: set) -> dict:
    rev_map = {}
    try:
        ctx = ssl._create_unverified_context()
        req = urllib.request.Request(TWSE_REV_URL, headers={"User-Agent": "Mozilla/5.0"})
        rows = json.loads(urllib.request.urlopen(req, timeout=15, context=ctx).read().decode("utf-8", errors="ignore"))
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
    all_syms = [it["symbol"] for grp in TICKER_GROUPS.values() for it in grp] + ["^TWII"]
    print(f"Fetching {len(all_syms)} power-grid tickers & TWSE monthly revenues...")
    raw = yf.download(all_syms, period="15mo", interval="1d", progress=False, auto_adjust=True)
    close_df = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Close"]]
    vol_df = raw["Volume"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Volume"]]

    tw_codes = {it["symbol"].replace(".TW", "") for it in TICKER_GROUPS["tw_power"]}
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

        vol_ratio = None
        if sym in vol_df.columns:
            vs = vol_df[sym].reindex(s.index).dropna()
            vs_pos = vs[vs > 0]
            if len(vs_pos) >= 20:
                v_ma20 = float(vs_pos.tail(20).mean())
                if v_ma20 > 0:
                    vol_ratio = round(float(vs_pos.iloc[-1]) / v_ma20, 2)

        spark_s = s.tail(60)
        sb = float(spark_s.iloc[0]) if float(spark_s.iloc[0]) != 0 else 1.0
        spark = [round(float(v) / sb * 100.0, 2) for v in spark_s.values]

        row = {
            **meta,
            "price": round(last_p, 2),
            "date": s.index[-1].strftime("%Y-%m-%d"),
            "ret_1d": pct_change(s, 1),
            "ret_1w": pct_change(s, 5),
            "ret_1m": pct_change(s, 21),
            "ret_3m": pct_change(s, 63),
            "ret_ytd": ret_ytd,
            "ma60": round(ma60, 2),
            "bias_ma60": bias60,
            "above_ma60": above60,
            "vol_ratio": vol_ratio,
            "spark": spark,
        }
        code = sym.replace(".TW", "")
        if code in rev_map:
            row.update(rev_map[code])
        return row

    markets = {}
    by_sym = {}
    for gkey, items in TICKER_GROUPS.items():
        rows = []
        for meta in items:
            r = build_row(meta)
            if r:
                rows.append(r)
                by_sym[r["symbol"]] = r
        markets[gkey] = rows

    twii = build_row({"symbol": "^TWII", "name": "台灣加權指數", "sub": "防股災大盤總開關", "unit": "pt", "role": "macro"})

    # 4 Backtested US Leading Triggers (2019-2026 strict non-overlapping, net of 0.5% TW tax+fee)
    def get_1m(sym):
        it = by_sym.get(sym)
        return it["ret_1m"] if (it and it.get("ret_1m") is not None) else None

    triggers = []

    etn_1m = get_1m("ETN")
    etn_st = "triggered" if (etn_1m is not None and etn_1m >= 10.0) else ("near" if (etn_1m is not None and etn_1m >= 6.0) else "idle")
    triggers.append({
        "id": "etn_king",
        "symbol": "ETN",
        "name": "🏆 燈1（王牌）：ETN 伊頓 1M >= +10%",
        "status": etn_st,
        "current": f"{etn_1m:+.1f}%" if etn_1m is not None else "--",
        "hold_period": "1 個月短打 (20日)",
        "backtest": "非重疊 31 次（搭大盤>60MA）：勝率 80.6%｜均淨報 +5.55%｜PF 4.46（勿抱超2月）",
    })

    tt_1m = get_1m("TT")
    tt_st = "triggered" if (tt_1m is not None and tt_1m >= 10.0) else ("near" if (tt_1m is not None and tt_1m >= 6.0) else "idle")
    triggers.append({
        "id": "tt_hvac",
        "symbol": "TT",
        "name": "🔥 燈2（波段）：TT 特靈空調 1M >= +10%",
        "status": tt_st,
        "current": f"{tt_1m:+.1f}%" if tt_1m is not None else "--",
        "hold_period": "2 個月 (40日)",
        "backtest": "非重疊 23 次：勝率 69.6%｜均淨報 +10.18%（中位 +9.0%）｜PF 4.50",
    })

    pwr_1m = get_1m("PWR")
    pwr_st = "triggered" if (pwr_1m is not None and pwr_1m >= 10.0) else ("near" if (pwr_1m is not None and pwr_1m >= 6.0) else "idle")
    triggers.append({
        "id": "pwr_grid",
        "symbol": "PWR",
        "name": "⚡ 燈3（最穩）：PWR 電網工程 1M >= +10%",
        "status": pwr_st,
        "current": f"{pwr_1m:+.1f}%" if pwr_1m is not None else "--",
        "hold_period": "2～3 個月 (40～60日)",
        "backtest": "非重疊 26 次：2M 勝率 65.4%（最差僅 -10.9%｜PF 5.88）；3M 勝率 66.7%（+11.6%）",
    })

    vrt_1m = get_1m("VRT")
    vrt_st = "triggered" if (vrt_1m is not None and vrt_1m >= 15.0) else ("near" if (vrt_1m is not None and vrt_1m >= 10.0) else "idle")
    triggers.append({
        "id": "vrt_ai",
        "symbol": "VRT",
        "name": "🖥️ 燈4（AI輔助）：VRT AI電源 1M >= +15%",
        "status": vrt_st,
        "current": f"{vrt_1m:+.1f}%" if vrt_1m is not None else "--",
        "hold_period": "1～2 個月",
        "backtest": "非重疊 33 次（搭大盤>60MA）：1M 勝率 66.7%｜均淨報 +4.29%｜PF 2.68",
    })

    # 3 Risk Filters
    filters = []

    # Filter 1: ^TWII > 60MA (Market Crash Guard!)
    mkt_ok = bool(twii and twii["above_ma60"])
    filters.append({
        "id": "twii_guard",
        "name": "🛡️ 台股大盤總開關 (^TWII > 60MA)",
        "status": "pass" if mkt_ok else "fail",
        "badge": "✅ 大盤多頭（允許進場）" if mkt_ok else "🔴 大盤季線下（防股災禁買！）",
        "current": f"{twii['price']:,.0f}（季線乖離 {twii['bias_ma60']:+.1f}%）" if twii else "--",
        "impact": "回測：加此防線把 ETN 勝率推上 80.6%（PF 4.46），並徹底擋掉系統性股災連環停損",
    })

    # Filter 2: TW Power Quartet Not Overextended (avg 1M < +15%)
    tw_1ms = [x["ret_1m"] for x in markets["tw_power"] if x.get("ret_1m") is not None]
    avg_tw_1m = round(float(np.mean(tw_1ms)), 1) if tw_1ms else 0.0
    not_over = avg_tw_1m < 15.0
    filters.append({
        "id": "tw_not_over",
        "name": "🎯 重電四雄不追高（平均 1M < +15%）",
        "status": "pass" if not_over else "fail",
        "badge": "✅ 位階安全（未超漲）" if not_over else "🔴 短線已過熱（勿追高）",
        "current": f"四雄近 1 月平均 {avg_tw_1m:+.1f}%",
        "impact": "回測：避免在台股重電已急衝過後才進場追高，有效壓縮最差單筆虧損",
    })

    # Filter 3: TWSE Fundamental Revenue YoY (how many of the 4 have positive cumulative or monthly YoY)
    rev_ok_cnt = sum(1 for x in markets["tw_power"] if (x.get("rev_yoy") is not None and x["rev_yoy"] > 0) or (x.get("rev_cum_yoy") is not None and x["rev_cum_yoy"] > 0))
    rev_pass = rev_ok_cnt >= 3
    filters.append({
        "id": "tw_rev",
        "name": "📊 重電基本面月營收（TWSE 官方）",
        "status": "pass" if rev_pass else ("warn" if rev_ok_cnt >= 2 else "fail"),
        "badge": f"✅ {rev_ok_cnt}/{len(markets['tw_power'])} 檔營收成長" if rev_pass else f"⚠️ 僅 {rev_ok_cnt}/{len(markets['tw_power'])} 檔成長",
        "current": f"最新營收期別 {markets['tw_power'][0].get('rev_ym', '--')}" if markets["tw_power"] else "--",
        "impact": "確認台電強韌電網與外銷變壓器實際入帳，排除純題材空炒",
    })

    active_cnt = sum(1 for t in triggers if t["status"] == "triggered")
    near_cnt = sum(1 for t in triggers if t["status"] == "near")
    pass_cnt = sum(1 for f in filters if f["status"] == "pass")

    # Top Verdict (11Y & 2020-26 backtest: >=2 US peers共振 WR 70.0% PF 4.82~5.14; single light alone only 46.2% -> downgraded to yellow single_watch!)
    if not mkt_ok:
        verdict = {
            "level": "block",
            "icon": "🚫",
            "title": "大盤空頭禁買保護中（^TWII 位於季線下）：暫停所有重電進場",
            "desc": f"加權指數目前季線乖離 {twii['bias_ma60']:+.1f}%，防股災總開關啟動。即便美股電網反彈也不逆大盤買進，等加權站回 60MA 再重新開放訊號。",
        }
    elif not not_over:
        verdict = {
            "level": "block",
            "icon": "⚠️",
            "title": f"台股重電已短線過熱（四雄近 1 月均漲 {avg_tw_1m:+.1f}%）：暫不追高",
            "desc": "位階濾網未通過，建議等待拉回整理後再承接，避免追在短線高點。",
        }
    elif active_cnt >= 2 and etn_st == "triggered":
        names = "、".join([t["symbol"] for t in triggers if t["status"] == "triggered"])
        verdict = {
            "level": "strong_buy",
            "icon": "🚀",
            "title": f"王牌共振買訊：ETN 領軍 {active_cnt}/4 檔美電網齊漲（{names}）＋ 大盤站上季線",
            "desc": "11 年與 AI 電網時代實測 ≥2 燈共振 40 日勝率 70.0%（PF 4.82～5.14、均報 +7.7%～+10.8%），優先鎖定雙龍頭 1519 華城 / 1513 中興電，持有 2 個月（40 日）並嚴守 -10% 硬停損。",
        }
    elif active_cnt >= 2:
        names = "、".join([t["symbol"] for t in triggers if t["status"] == "triggered"])
        verdict = {
            "level": "buy",
            "icon": "🟢",
            "title": f"美股電網雙燈共振（{names}，{active_cnt}/4 檔）＋ 大盤順風：布局重電雙龍頭",
            "desc": "已達 ≥2 燈共振門檻（勝率由單燈 46% 躍升至 70.0%、PF 4.82～5.14），優先 1519 華城 / 1513 中興電或四雄分批，持有 40 交易日並守 -10% 硬停損。",
        }
    elif active_cnt == 1:
        names = "、".join([t["symbol"] for t in triggers if t["status"] == "triggered"])
        verdict = {
            "level": "single_watch",
            "icon": "🟡",
            "title": f"單燈觀察（僅 {names} 獨亮 1/4）：已排除假綠燈，等第 2 檔共振",
            "desc": f"2020–26 回測「僅 1 燈獨亮」勝率僅 46.2%（中位 -4.9%、PF 1.89），升格 ≥2 燈共振後勝率躍升至 70.0%（PF 4.82～5.14）；先列入觀察，等第 2 檔美電網亮燈再轉綠出手。",
        }
    elif near_cnt >= 1:
        names = "、".join([t["symbol"] for t in triggers if t["status"] == "near"])
        verdict = {
            "level": "watch",
            "icon": "👀",
            "title": f"預備觀察：{names} 接近觸發門檻（大盤與濾網已就位）",
            "desc": f"濾網通過 {pass_cnt}/{len(filters)} 項，等待至少 2 檔美股電網股同步突破 +10%（VRT +15%）即亮共振綠燈。",
        }
    else:
        verdict = {
            "level": "idle",
            "icon": "⚪",
            "title": "空手觀望：美股電網先行 4 燈皆未觸發",
            "desc": f"目前濾網通過 {pass_cnt}/{len(filters)} 項；耐心等待美股 ETN / TT / PWR / VRT 至少 2 檔共振發動再進場。",
        }

    payload = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "twii": twii,
        "verdict": verdict,
        "active_count": active_cnt,
        "near_count": near_cnt,
        "total": len(triggers),
        "filter_pass_count": pass_cnt,
        "filter_total": len(filters),
        "triggers": triggers,
        "filters": filters,
        "markets": markets,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Saved {OUT_PATH}")
    print(f"  Verdict: {verdict['title']}")
    print(f"  Lights:  {active_cnt} active, {near_cnt} near | Filters: {pass_cnt}/{len(filters)}")
    for t in triggers:
        print(f"  - {t['status']:<9} | {t['symbol']:<4} | {t['current']}")


if __name__ == "__main__":
    main()
