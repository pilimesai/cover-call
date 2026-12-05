#!/usr/bin/env python3
"""
fetch_super_elnino.py (Taiwan-Execution + US-Leading-Indicator Edition v98)
Focuses on trading Taiwan stocks during Strong/Super El Nino (ONI >= +1.5 C),
using US stocks/ETFs as leading indicators + Taiwan volume-surge (>= 1.3x 20d avg)
and Rule C exit (-10% hard stop, no 60MA whipsaw, ONI cooling exit).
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
        "title": "⛏️ 戰區 1：台股銅線纜 × 銅價先行（秘魯／印尼供給衝擊）",
        "timing": "🔥 當下主力（10 月～隔年 Q2）",
        "backtest_note": "回測：2009 第一銅採「帶量(>=1.3x)站60MA＋-10%停損」均報 +24.0%（PF 5.50）；1609 大亞疊加 COPX>60MA 勝率 50%→67%、均報 +22.7%",
        "items": [
            {"symbol": "2009.TW", "name": "第一銅 (2009)", "sub": "台股純銅首選（自看帶量站季線，不須硬等COPX）", "unit": "TWD", "market": "TW", "tag": "台股主力"},
            {"symbol": "1609.TW", "name": "大亞 (1609)",   "sub": "銅纜＋綠能電網（搭 COPX>60MA 勝率升至67%）",   "unit": "TWD", "market": "TW", "tag": "台股主力"},
            {"symbol": "1605.TW", "name": "華新 (1605)",   "sub": "銅纜／電網（季線易洗盤，僅作輔助參考）",       "unit": "TWD", "market": "TW", "tag": "輔助觀察"},
            {"symbol": "HG=F",    "name": "紐約銅期貨",    "sub": "COMEX Copper（國際銅價最前線）",               "unit": "USD", "market": "US", "tag": "報價先行"},
            {"symbol": "COPX",    "name": "全球銅礦 ETF",  "sub": "Global X Copper Miners（雙聖 12M 100%勝率）",  "unit": "USD", "market": "US", "tag": "美股先行"},
            {"symbol": "FCX",     "name": "Freeport",      "sub": "印尼＋秘魯銅礦龍頭（供給衝擊風向球）",         "unit": "USD", "market": "US", "tag": "美股先行"},
        ],
    },
    {
        "id": "hvac_power",
        "phase": "B",
        "title": "⚡❄️ 戰區 2：台股重電 × 美股重電空調先行（酷夏用電＋AI 電網）",
        "timing": "☀️ 春夏主力（隔年 3 月～8 月）",
        "backtest_note": "回測：ETN/TT 急漲>=10% 領先中興電/華城 1~2M 勝率 67~71%（PF 5.2~5.7）；疊加 ETN>60MA 華城均報 +77.9%、重電三雄勝率 100%",
        "items": [
            {"symbol": "1519.TW", "name": "華城 (1519)",   "sub": "台股重電變壓器龍頭（配 ETN/TT 先行最準！）",  "unit": "TWD", "market": "TW", "tag": "台股主力"},
            {"symbol": "1513.TW", "name": "中興電 (1513)", "sub": "GIS 高壓開關龍頭（ETN 急漲後 1M 均報+5.9%）", "unit": "TWD", "market": "TW", "tag": "台股主力"},
            {"symbol": "1503.TW", "name": "士電 (1503)",   "sub": "重電變壓器＋配電（帶量站60MA 兩次聖嬰全勝）", "unit": "TWD", "market": "TW", "tag": "台股主力"},
            {"symbol": "ETN",     "name": "Eaton 伊頓",    "sub": "美國重電變壓器龍頭（華城最強對照先行指標）",  "unit": "USD", "market": "US", "tag": "重電先行"},
            {"symbol": "TT",      "name": "Trane 特靈",    "sub": "全球商用空調龍頭（1M>=10% 領先華城勝率71%）", "unit": "USD", "market": "US", "tag": "空調先行"},
            {"symbol": "LII",     "name": "Lennox 雷諾",   "sub": "北美空調指標（雙聖 12M 100% 勝率）",          "unit": "USD", "market": "US", "tag": "空調先行"},
        ],
    },
    {
        "id": "defensive_ins",
        "phase": "B",
        "title": "🥤🛡️ 戰區 3：台股酷夏防禦消費 × 美股產險先行（穩健配置）",
        "timing": "☀️ 穩健抗跌（暖冬酷夏全年受惠）",
        "backtest_note": "回測：2912 統一超 強聖嬰 12M +15.8%（100%勝率）；1216 統一 12M 勝率 87%；CB 安達產險為全球天災保費風向球",
        "items": [
            {"symbol": "2912.TW", "name": "統一超 (2912)", "sub": "全台超商龍頭（酷夏冰飲旺季・最穩防禦股）",   "unit": "TWD", "market": "TW", "tag": "台股防禦"},
            {"symbol": "1216.TW", "name": "統一 (1216)",   "sub": "食品飲料龍頭（暖冬酷夏冷飲需求長）",         "unit": "TWD", "market": "TW", "tag": "台股防禦"},
            {"symbol": "CB",      "name": "Chubb 安達",    "sub": "全球產險龍頭（天災保費調漲溫度計）",         "unit": "USD", "market": "US", "tag": "氣候風向"},
        ],
    },
    {
        "id": "softs",
        "phase": "A",
        "title": "☕🍬 氣候驗證溫度計：熱帶軟商品報價（觀察東南亞乾旱發酵程度）",
        "timing": "🌡️ 純觀察指標（確認超級聖嬰實體衝擊）",
        "backtest_note": "20年回測：超級聖嬰粗糖 12M +47.1%（2015 +87.7%）、強聖嬰咖啡 12M +62.5%；用來驗證全球實體乾旱是否已反映在價格上",
        "items": [
            {"symbol": "CANE", "name": "粗糖 ETF", "sub": "Teucrium Sugar（印度／泰國乾旱指標）", "unit": "USD",  "market": "US", "tag": "氣候驗證"},
            {"symbol": "SB=F", "name": "粗糖期貨", "sub": "ICE Sugar #11",                        "unit": "¢/lb", "market": "US", "tag": "氣候驗證"},
            {"symbol": "KC=F", "name": "咖啡期貨", "sub": "ICE Coffee（越南／印尼／巴西）",       "unit": "¢/lb", "market": "US", "tag": "氣候驗證"},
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

    return {
        "latest_oni": latest_oni,
        "oni_delta": oni_delta,
        "latest_sst": latest_sst,
        "tier": tier,
        "exit_alarm": cooling_2 and (oni_val < 1.0),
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
    print(f"Fetching {len(all_syms)} tickers (Close + Volume) & TWSE revenues...")
    raw = yf.download(all_syms, period="15mo", interval="1d", progress=False, auto_adjust=True)
    close_df = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Close"]]
    vol_df = raw["Volume"] if isinstance(raw.columns, pd.MultiIndex) else raw[["Volume"]]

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

        # Volume ratio (today / 20d avg)
        vol_ratio = None
        if sym in vol_df.columns:
            vs = vol_df[sym].reindex(s.index).dropna()
            vs_pos = vs[vs > 0]
            if len(vs_pos) >= 20:
                v_last = float(vs_pos.iloc[-1])
                v_ma20 = float(vs_pos.tail(20).mean())
                if v_ma20 > 0:
                    vol_ratio = round(v_last / v_ma20, 2)

        # Signal logic separated for TW execution vs US leading indicator
        if meta["market"] == "TW":
            if above60 and (ret1m is not None and ret1m >= 20.0):
                sig = "tw_hot"
            elif above60 and (vol_ratio is not None and vol_ratio >= 1.3):
                sig = "tw_buy_vol"
            elif above60:
                sig = "tw_need_vol"
            else:
                sig = "tw_wait"
        else:
            if above60 and (ret1m is not None and ret1m >= 10.0):
                sig = "us_lead_hot"
            elif above60:
                sig = "us_lead_bull"
            else:
                sig = "us_lead_weak"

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
            "vol_ratio": vol_ratio,
            "signal": sig,
            "spark": spark,
        }
        code = sym.replace(".TW", "")
        if code in rev_map:
            row.update(rev_map[code])
        return row

    built_sectors = []
    by_sym = {}
    for sec in SECTORS:
        rows = []
        for it in sec["items"]:
            r = build_row(it)
            if r:
                rows.append(r)
                by_sym[r["symbol"]] = r
        tw_rows = [r for r in rows if r["market"] == "TW"]
        eval_rows = tw_rows if tw_rows else rows
        above_cnt = sum(1 for r in eval_rows if r["above_ma60"])
        vol_buy_cnt = sum(1 for r in tw_rows if r["signal"] == "tw_buy_vol")
        ratio = above_cnt / len(eval_rows) if eval_rows else 0
        sec_status = "bull" if ratio >= 0.6 else ("mixed" if ratio >= 0.34 else "weak")
        built_sectors.append({
            "id": sec["id"],
            "phase": sec["phase"],
            "title": sec["title"],
            "timing": sec["timing"],
            "backtest_note": sec["backtest_note"],
            "above_count": above_cnt,
            "vol_buy_count": vol_buy_cnt,
            "total": len(eval_rows),
            "is_tw_sector": bool(tw_rows),
            "status": sec_status,
            "items": rows,
        })

    # US Leading Indicator Radar (specifically for TW Heavy Power & Copper confirmation)
    etn = by_sym.get("ETN")
    tt = by_sym.get("TT")
    copx = by_sym.get("COPX")
    us_leading_cards = []
    if etn:
        etn_trig = (etn["ret_1m"] is not None and etn["ret_1m"] >= 10.0)
        us_leading_cards.append({
            "name": "⚡ ETN 美股重電 → 1519 華城 / 1513 中興電",
            "status": "triggered" if etn_trig else ("bull" if etn["above_ma60"] else "idle"),
            "badge": "🚀 急攻觸發 (1M>=10%)" if etn_trig else ("🟢 季線上順風" if etn["above_ma60"] else "⚪ 季線下整理"),
            "current": f"1M {etn['ret_1m']:+.1f}%｜60MA乖離 {etn['bias_ma60']:+.1f}%",
            "backtest": "回測：ETN 急漲領先中興電 1M 勝率 68.6%（PF 5.17）；ETN>60MA 疊加華城雙聖勝率 100%",
        })
    if tt:
        tt_trig = (tt["ret_1m"] is not None and tt["ret_1m"] >= 10.0)
        us_leading_cards.append({
            "name": "❄️ TT 美股空調 → 1519 華城 / 1513 中興電",
            "status": "triggered" if tt_trig else ("bull" if tt["above_ma60"] else "idle"),
            "badge": "🚀 急攻觸發 (1M>=10%)" if tt_trig else ("🟢 季線上順風" if tt["above_ma60"] else "⚪ 季線下整理"),
            "current": f"1M {tt['ret_1m']:+.1f}%｜60MA乖離 {tt['bias_ma60']:+.1f}%",
            "backtest": "回測：TT 急漲領先華城 2M 勝率 70.8%（均報 +14.1%）、中興電 2M 勝率 66.7%（+12.2%）",
        })
    if copx:
        us_leading_cards.append({
            "name": "⛏️ COPX 美股銅礦 → 1609 大亞 / 2009 參考",
            "status": "bull" if copx["above_ma60"] else "idle",
            "badge": "🟢 季線上順風" if copx["above_ma60"] else "⚪ 季線下整理",
            "current": f"1M {copx['ret_1m']:+.1f}%｜60MA乖離 {copx['bias_ma60']:+.1f}%",
            "backtest": "回測：COPX>60MA 助大亞勝率 50%→67%（+22.7%）；2009 第一銅自看帶量(>=1.3x)站60MA 即可",
        })

    dxy = build_row({"symbol": "DX-Y.NYB", "name": "美元指數 (DXY)", "sub": "弱美元順風原物料", "unit": "pt", "market": "US", "tag": "總經"})

    # Current seasonal phase guidance (Taiwan-focused!)
    now_m = datetime.now(TZ_TW).month
    active_phase = "A" if now_m in (10, 11, 12, 1, 2) else "B"
    tw_all = [r for r in by_sym.values() if r["market"] == "TW"]
    tw_buy_list = [r["name"] for r in tw_all if r["signal"] == "tw_buy_vol"]
    tw_above_cnt = sum(1 for r in tw_all if r["above_ma60"])
    dxy_note = f"目前美元 DXY {dxy['price']:.2f}（{'季線下順風' if not dxy['above_ma60'] else '季線上逆風壓抑原物料'}）。" if dxy else ""

    if not noaa["tier"]["active"]:
        verdict = {
            "level": "off",
            "icon": "⚪",
            "title": "非強／超級聖嬰期：策略休眠中（等待 ONI >= +1.5°C）",
            "desc": f"最新 NOAA ONI 為 {noaa['latest_oni']['anom']:+.2f}°C，未達強聖嬰門檻 (+1.5°C)。",
        }
    elif noaa["exit_alarm"]:
        verdict = {
            "level": "exit",
            "icon": "⚠️",
            "title": "退潮收網訊號：ONI 連 2 期降溫且跌破 +1.0°C，分批獲利了結",
            "desc": "超級聖嬰週期退潮，建議全面分批收回部位。",
        }
    elif tw_buy_list:
        verdict = {
            "level": "active_a",
            "icon": "🚀",
            "title": f"台股帶量買訊浮現（{'、'.join(tw_buy_list)}）｜ONI {noaa['latest_oni']['anom']:+.2f}°C",
            "desc": f"符合「站上 60MA ＋ 量比 >= 1.3x」右側進場條件！進場後採規則 C（守 -10% 硬停損、不因破季線被洗出）。{dxy_note}",
        }
    else:
        verdict = {
            "level": "wait_right",
            "icon": "🟡",
            "title": f"超級聖嬰總開關已亮（ONI {noaa['latest_oni']['anom']:+.2f}°C）｜台股尚無「帶量站季線」買訊（{tw_above_cnt}/{len(tw_all)} 站季線）",
            "desc": f"目前為階段 {active_phase}（{'秋冬先盯銅線纜 2009/1609' if active_phase == 'A' else '春夏主攻重電 1519/1513 與超商 2912'}）。嚴守右側紀律：等台股出現「🟢 帶量可買（>60MA＋量比>=1.3x）」再分批進場！{dxy_note}",
        }

    payload = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "noaa": noaa,
        "dxy": dxy,
        "active_phase": active_phase,
        "verdict": verdict,
        "us_leading_cards": us_leading_cards,
        "sectors": built_sectors,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Saved {OUT_PATH}")
    print(f"  Verdict: {verdict['title']}")
    for c in us_leading_cards:
        print(f"  US Lead: {c['name']} => {c['badge']} ({c['current']})")
    for s in built_sectors:
        print(f"  Sector [{s['id']:<13}]: {s['above_count']}/{s['total']} >60MA | vol_buy={s['vol_buy_count']}")


if __name__ == "__main__":
    main()
