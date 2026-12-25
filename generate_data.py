import yfinance as yf
import pandas as pd
import numpy as np
import json
import datetime
import math
import os
import requests
import csv
import io

TAIFEX_OPENAPI_OPT = "https://openapi.taifex.com.tw/v1/DailyMarketReportOpt"
TAIFEX_OPENAPI_INST_OPT = "https://openapi.taifex.com.tw/v1/MarketDataOfMajorInstitutionalTradersDetailsOfCallsAndPutsBytheDate"
TAIFEX_OPENAPI_PCR = "https://openapi.taifex.com.tw/v1/PutCallRatio"
TAIFEX_OPENAPI_FUT = "https://openapi.taifex.com.tw/v1/DailyMarketReportFut"


def _fetch_taifex_openapi_rows(url, timeout=25):
    """Fetch a TAIFEX OpenAPI endpoint, transparently handling both JSON and intermittent CSV responses."""
    resp = requests.get(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout=timeout,
    )
    resp.raise_for_status()
    text = resp.content.decode("utf-8-sig", errors="ignore").strip()
    if not text or "<html" in text[:300].lower():
        raise RuntimeError(f"TAIFEX OpenAPI returned empty/HTML payload ({url})")
    if text[0] in ("[", "{"):
        data = json.loads(text)
        return data if isinstance(data, list) else []
    return list(csv.DictReader(io.StringIO(text)))


def _parse_iso_date(raw):
    s = str(raw or "").strip().replace("/", "-")
    if len(s) == 8 and s.isdigit():
        return f"{s[:4]}-{s[4:6]}-{s[6:8]}"
    parts = s.split("-")
    if len(parts) == 3 and all(p.isdigit() for p in parts):
        return f"{int(parts[0]):04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"
    return None


def _safe_int(raw, default=0):
    try:
        return int(str(raw or "").replace(",", "").strip())
    except (TypeError, ValueError):
        return default


def fetch_taifex_institutional_options(start_date, end_date):
    """
    Fetch TAIFEX options institutional open interest data (外資 / 自營商 Buy/Sell Call/Put).
    1. Primary: FinMind REST API (multi-day history, works across all cloud runners).
    2. Secondary: Official TAIFEX OpenAPI (latest trading day snapshot, immune to www.taifex.com.tw Cloudflare).
    3. Legacy fallback: TAIFEX www CSV download (only if both above returned 0 records).
    """
    records = {}
    
    # 1. Primary: FinMind API
    try:
        s_str = start_date.strftime("%Y-%m-%d")
        e_str = end_date.strftime("%Y-%m-%d")
        print(f"Fetching institutional options via FinMind ({s_str} ~ {e_str})...")
        url = f"https://api.finmindtrade.com/api/v4/data?dataset=TaiwanOptionInstitutionalInvestors&data_id=TXO&start_date={s_str}&end_date={e_str}"
        resp = requests.get(url, timeout=20)
        if resp.status_code == 200:
            data = resp.json().get("data", [])
            for row in data:
                d = row.get("date")
                if not d: continue
                if d not in records: records[d] = {}
                inst = row.get("institutional_investors", "")
                cp = row.get("call_put", "")
                
                is_foreign = "\u5916\u8cc7" in inst or "foreign" in inst.lower()
                is_dealer = "\u81ea\u71df" in inst or "dealer" in inst.lower()
                is_trust = "\u6295\u4fe1" in inst or "trust" in inst.lower()
                is_call = "\u8cb7" in cp or "call" in cp.lower()
                is_put = "\u8ce3" in cp or "put" in cp.lower()
                
                prefix = "foreign" if is_foreign else ("dealer" if is_dealer else ("trust" if is_trust else "other"))
                cp_tag = "call" if is_call else ("put" if is_put else "unknown")
                if prefix == "other" or cp_tag == "unknown": continue
                
                records[d][f"{prefix}_{cp_tag}_b_cnt"] = int(row.get("long_open_interest_balance_volume", 0))
                records[d][f"{prefix}_{cp_tag}_b_amt"] = int(row.get("long_open_interest_balance_amount", 0))
                records[d][f"{prefix}_{cp_tag}_s_cnt"] = int(row.get("short_open_interest_balance_volume", 0))
                records[d][f"{prefix}_{cp_tag}_s_amt"] = int(row.get("short_open_interest_balance_amount", 0))
            print(f"Successfully fetched {len(records)} dates from FinMind.")
    except Exception as e:
        print(f"Notice: FinMind fetch error: {e}")

    # 2. Official TAIFEX OpenAPI supplement/fallback (adds latest trading day if FinMind lags or fails)
    try:
        finmind_dates = set(records.keys())
        oa_rows = _fetch_taifex_openapi_rows(TAIFEX_OPENAPI_INST_OPT, timeout=20)
        oa_added = set()
        for row in oa_rows:
            contract = str(row.get("ContractCode") or row.get("商品名稱") or "").strip()
            if "\u81fa\u6307\u9078\u64c7\u6b0a" not in contract and contract != "TXO":
                continue
            d = _parse_iso_date(row.get("Date") or row.get("日期"))
            if not d or d in finmind_dates:
                continue
            cp_raw = str(row.get("CallPut") or row.get("買賣權別") or "").strip().lower()
            inst = str(row.get("Item") or row.get("身份別") or "").strip()
            cp_tag = "call" if ("call" in cp_raw or "\u8cb7" in cp_raw) else ("put" if ("put" in cp_raw or "\u8ce3" in cp_raw) else "unknown")
            prefix = "foreign" if "\u5916\u8cc7" in inst else ("dealer" if "\u81ea\u71df" in inst else ("trust" if "\u6295\u4fe1" in inst else "other"))
            if prefix == "other" or cp_tag == "unknown":
                continue
            rec = records.setdefault(d, {})
            tag = f"{prefix}_{cp_tag}"
            rec[f"{tag}_b_cnt"] = _safe_int(row.get("OpenInterest(Long)") or row.get("未平倉口數買方"))
            rec[f"{tag}_b_amt"] = _safe_int(row.get("ContractValueofOpenInterest(Long)(Thousands)") or row.get("未平倉契約金額買方(千元)"))
            rec[f"{tag}_s_cnt"] = _safe_int(row.get("OpenInterest(Short)") or row.get("未平倉口數賣方"))
            rec[f"{tag}_s_amt"] = _safe_int(row.get("ContractValueofOpenInterest(Short)(Thousands)") or row.get("未平倉契約金額賣方(千元)"))
            oa_added.add(d)
        if oa_added:
            print(f"Supplemented {len(oa_added)} date(s) from TAIFEX OpenAPI CallsAndPuts: {sorted(oa_added)}")
    except Exception as e:
        print(f"Notice: TAIFEX OpenAPI CallsAndPuts error: {e}")

    # 3. Legacy fallback to www.taifex.com.tw CSV only if both FinMind and OpenAPI returned 0 records
    if len(records) == 0:
        if end_date.weekday() == 5:
            end_date = end_date - datetime.timedelta(days=1)
        elif end_date.weekday() == 6:
            end_date = end_date - datetime.timedelta(days=2)
        print(f"Falling back to TAIFEX official CSV download ({start_date} ~ {end_date})...")
        url = "https://www.taifex.com.tw/cht/3/callsAndPutsDateDown"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Referer": "https://www.taifex.com.tw/cht/3/callsAndPutsDate"
        }
        cur = start_date
        while cur <= end_date:
            nxt = min(cur + datetime.timedelta(days=60), end_date)
            s_str = cur.strftime("%Y/%m/%d")
            e_str = nxt.strftime("%Y/%m/%d")
            try:
                resp = requests.post(url, data={"queryStartDate": s_str, "queryEndDate": e_str}, headers=headers, timeout=15)
                if resp.status_code == 200 and len(resp.content) >= 1000 and b"<html" not in resp.content[:300].lower():
                    f = io.StringIO(resp.content.decode("cp950", errors="ignore"))
                    reader = csv.reader(f)
                    next(reader, None)
                    for r in reader:
                        if len(r) > 13 and "\u81fa\u6307\u9078\u64c7\u6b0a" in r[1]:
                            d = r[0].replace("/", "-")
                            cp = r[2].strip().lower() # call or put
                            inst = r[3].strip()
                            if d not in records: records[d] = {}
                            try:
                                b_cnt, b_amt = int(r[10].replace(",", "")), int(r[11].replace(",", ""))
                                s_cnt, s_amt = int(r[12].replace(",", "")), int(r[13].replace(",", ""))
                            except ValueError:
                                continue
                            prefix = "foreign" if "\u5916\u8cc7" in inst else ("dealer" if "\u81ea\u71df" in inst else "trust")
                            tag = f"{prefix}_{cp}"
                            records[d][f"{tag}_b_cnt"] = b_cnt
                            records[d][f"{tag}_b_amt"] = b_amt
                            records[d][f"{tag}_s_cnt"] = s_cnt
                            records[d][f"{tag}_s_amt"] = s_amt
                else:
                    print(f"Notice: TAIFEX CSV blocked/unavailable (HTTP {resp.status_code}); stopping CSV fallback.")
                    break
            except Exception as e:
                print(f"Warning: TAIFEX CSV fetch error for {s_str} ~ {e_str}: {e}")
            cur = nxt + datetime.timedelta(days=1)
        print(f"TAIFEX CSV fetched records for {len(records)} dates.")

    return records


def _b76_px(F, K, T, sig, cp):
    s = sig * math.sqrt(T)
    if s <= 1e-9:
        return max(0.0, F - K) if cp == "C" else max(0.0, K - F)
    d1 = (math.log(F / K) + 0.5 * sig * sig * T) / s
    d2 = d1 - s
    return F * norm_cdf(d1) - K * norm_cdf(d2) if cp == "C" else K * norm_cdf(-d2) - F * norm_cdf(-d1)


def _implied_vol_b76(price, F, K, T, cp):
    if price <= 0 or F <= 0 or K <= 0 or T <= 0:
        return None
    intrinsic = max(0.0, F - K) if cp == "C" else max(0.0, K - F)
    if price <= intrinsic + 0.2:
        return None
    lo, hi = 0.03, 2.50
    for _ in range(26):
        mid = 0.5 * (lo + hi)
        if _b76_px(F, K, T, mid, cp) > price:
            hi = mid
        else:
            lo = mid
    iv = 0.5 * (lo + hi)
    return iv if (0.04 < iv < 2.20) else None


def fetch_taifex_options_microstructure(start_date, end_date, spot_map, existing_dates=None):
    """
    Fetch official TAIFEX daily TXO option chain and compute daily front/back ATM IV,
    term structure ratio, OTM 5% skew, synthetic futures basis %, and strike-level Call/Put OI Walls.
    1. Primary: Official TAIFEX OpenAPI DailyMarketReportOpt (latest trading day, zero Cloudflare challenge).
    2. Optional historical backfill: www.taifex.com.tw/cht/3/optDataDown only if recent dates are missing
       from existing_dates (gracefully skipped if Cloudflare challenge is active).
    """
    by_day_cm = {}
    oi_by_day_cm = {}
    existing_dates = set(existing_dates or ())

    def _ingest_opt_row(d_iso, cm, k_val, cp, oi_val, close_raw, settle_raw, bid_raw, ask_raw):
        if not d_iso or not cm:
            return
        if oi_val > 0:
            oi_cm = oi_by_day_cm.setdefault(d_iso, {}).setdefault(cm, {"C": {}, "P": {}})
            if oi_val > oi_cm[cp].get(k_val, 0):
                oi_cm[cp][k_val] = oi_val
        if len(cm) != 6 or not cm.isdigit():
            return
        px = None
        for raw_v in (close_raw, settle_raw):
            s = str(raw_v or "").strip()
            if s and s != "-":
                try:
                    v = float(s.replace(",", ""))
                    if v > 0:
                        px = v
                        break
                except ValueError:
                    pass
        if px is None:
            try:
                b_v = float(str(bid_raw or "").strip().replace(",", ""))
                a_v = float(str(ask_raw or "").strip().replace(",", ""))
                if b_v > 0 and a_v > 0:
                    px = 0.5 * (b_v + a_v)
            except ValueError:
                pass
        if px is None or px <= 0:
            return
        cm_dict = by_day_cm.setdefault(d_iso, {}).setdefault(cm, {"C": {}, "P": {}})
        if k_val not in cm_dict[cp]:
            cm_dict[cp][k_val] = px

    # 1. Primary: Official TAIFEX OpenAPI (DailyMarketReportOpt - latest trading day snapshot)
    openapi_dates = set()
    try:
        oa_rows = _fetch_taifex_openapi_rows(TAIFEX_OPENAPI_OPT, timeout=25)
        for row in oa_rows:
            contract = str(row.get("Contract") or row.get("契約") or "").strip()
            session = str(row.get("TradingSession") or row.get("交易時段") or "").strip()
            if contract != "TXO" or session != "\u4e00\u822c":
                continue
            d_iso = _parse_iso_date(row.get("Date") or row.get("交易日期"))
            cm = str(row.get("ContractMonth(Week)") or row.get("到期月份(週別)") or "").strip()
            try:
                k_val = float(str(row.get("StrikePrice") or row.get("履約價") or "").strip().replace(",", ""))
            except ValueError:
                continue
            cp_raw = str(row.get("CallPut") or row.get("買賣權") or "").strip()
            cp = "C" if ("\u8cb7" in cp_raw or "call" in cp_raw.lower()) else "P"
            oi_val = _safe_int(row.get("OpenInterest") or row.get("未沖銷契約數"))
            _ingest_opt_row(
                d_iso,
                cm,
                k_val,
                cp,
                oi_val,
                row.get("Close") or row.get("收盤價"),
                row.get("SettlementPrice") or row.get("結算價"),
                row.get("BestBid") or row.get("最後最佳買價"),
                row.get("BestAsk") or row.get("最後最佳賣價"),
            )
            if d_iso:
                openapi_dates.add(d_iso)
        if openapi_dates:
            print(f"Fetched TXO option chain from TAIFEX OpenAPI for date(s): {sorted(openapi_dates)}")
    except Exception as e:
        print(f"Warning: TAIFEX OpenAPI DailyMarketReportOpt error: {e}")

    # 2. Optional CSV backfill for missing dates in [start_date, end_date] (e.g. first-time build or missed cron)
    missing_recent = [
        d for d in spot_map.keys()
        if start_date.isoformat() <= d <= end_date.isoformat()
        and d not in existing_dates
        and d not in openapi_dates
    ]
    if missing_recent or not openapi_dates:
        url = "https://www.taifex.com.tw/cht/3/optDataDown"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": "https://www.taifex.com.tw/cht/3/optDailyMarketReport",
        }
        csv_end = end_date
        if csv_end.weekday() == 5:
            csv_end = csv_end - datetime.timedelta(days=1)
        elif csv_end.weekday() == 6:
            csv_end = csv_end - datetime.timedelta(days=2)
        cur = start_date
        while cur <= csv_end:
            nxt = min(cur + datetime.timedelta(days=14), csv_end)
            try:
                resp = requests.post(
                    url,
                    data={
                        "down_type": "1",
                        "commodity_id": "TXO",
                        "queryStartDate": cur.strftime("%Y/%m/%d"),
                        "queryEndDate": nxt.strftime("%Y/%m/%d"),
                    },
                    headers=headers,
                    timeout=20,
                )
                if resp.status_code == 200 and len(resp.content) >= 500 and b"<html" not in resp.content[:300].lower():
                    reader = csv.reader(io.StringIO(resp.content.decode("cp950", errors="ignore")))
                    next(reader, None)
                    for r in reader:
                        if len(r) < 18 or r[1].strip() != "TXO" or r[17].strip() != "\u4e00\u822c":
                            continue
                        cm = r[2].strip()
                        d_iso = _parse_iso_date(r[0])
                        if not d_iso or d_iso in openapi_dates:
                            continue
                        try:
                            k_val = float(r[3].strip())
                        except ValueError:
                            continue
                        cp = "C" if ("\u8cb7" in r[4] or "call" in r[4].lower()) else "P"
                        oi_val = _safe_int(r[11])
                        _ingest_opt_row(d_iso, cm, k_val, cp, oi_val, r[8], r[10], r[12], r[13])
                else:
                    print(f"Notice: TAIFEX optDataDown unavailable/Cloudflare-gated (HTTP {resp.status_code}); using OpenAPI + cached history.")
                    break
            except Exception as e:
                print(f"Warning: TAIFEX optDataDown error ({cur} ~ {nxt}): {e}")
                break
            cur = nxt + datetime.timedelta(days=1)

    def _analyze_cm(cm_dict, S, dte):
        T = dte / 365.0
        cs, ps = cm_dict["C"], cm_dict["P"]
        common_ks = [k for k in cs if k in ps]
        if not common_ks:
            return None, None, None
        common_ks.sort(key=lambda k: abs(k - S))
        top3 = common_ks[:3]
        F = float(np.median([k + cs[k] - ps[k] for k in top3]))
        basis_pct = (F - S) / S * 100.0
        k_atm = common_ks[0]
        ivs = [v for v in (_implied_vol_b76(cs[k_atm], F, k_atm, T, "C"), _implied_vol_b76(ps[k_atm], F, k_atm, T, "P")) if v is not None]
        atm_iv = (sum(ivs) / len(ivs) * 100.0) if ivs else None
        iv_p = iv_c = None
        if ps:
            kp = min(ps.keys(), key=lambda k: abs(k - F * 0.95))
            if abs(kp / F - 0.95) < 0.03:
                iv_p = _implied_vol_b76(ps[kp], F, kp, T, "P")
        if cs:
            kc = min(cs.keys(), key=lambda k: abs(k - F * 1.05))
            if abs(kc / F - 1.05) < 0.03:
                iv_c = _implied_vol_b76(cs[kc], F, kc, T, "C")
        skew = ((iv_p - iv_c) * 100.0) if (iv_p is not None and iv_c is not None) else None
        return atm_iv, skew, basis_pct

    out = {}
    for d_iso, d_dict in sorted(by_day_cm.items()):
        S = spot_map.get(d_iso)
        if not S or S <= 0:
            continue
        cur_dt = datetime.date.fromisoformat(d_iso)
        avail = []
        for cm in d_dict:
            ed = get_third_wednesday(int(cm[:4]), int(cm[4:6]))
            dte = (ed - cur_dt).days
            if dte >= 5:
                avail.append((dte, cm))
        avail.sort()
        if not avail:
            continue
        f_iv, f_skew, f_basis = _analyze_cm(d_dict[avail[0][1]], S, avail[0][0])
        b_iv = _analyze_cm(d_dict[avail[1][1]], S, avail[1][0])[0] if len(avail) >= 2 else None
        tr = (f_iv / b_iv) if (f_iv is not None and b_iv is not None and b_iv > 5) else None
        # Compute OTM Call Wall (K >= S, <= S*1.12) & Put Wall (K <= S, >= S*0.88) per contract
        walls_by_cm = {}
        day_oi = oi_by_day_cm.get(d_iso, {})
        for cm_code in sorted(day_oi.keys()):
            c_map = day_oi[cm_code]["C"]
            p_map = day_oi[cm_code]["P"]
            otm_c = [(k, v) for k, v in c_map.items() if S <= k <= S * 1.12]
            otm_p = [(k, v) for k, v in p_map.items() if S * 0.88 <= k <= S]
            if not otm_c and not otm_p:
                continue
            cw_k, cw_v = max(otm_c, key=lambda kv: kv[1]) if otm_c else (None, 0)
            pw_k, pw_v = max(otm_p, key=lambda kv: kv[1]) if otm_p else (None, 0)
            if cw_v < 150 and pw_v < 150:
                continue
            walls_by_cm[cm_code] = {
                "cw": int(round(cw_k)) if cw_k is not None else None,
                "cw_oi": int(cw_v),
                "pw": int(round(pw_k)) if pw_k is not None else None,
                "pw_oi": int(pw_v),
            }
        out[d_iso] = {
            "atm_iv": round(f_iv, 2) if f_iv is not None else None,
            "back_iv": round(b_iv, 2) if b_iv is not None else None,
            "term_ratio": round(tr, 3) if tr is not None else None,
            "skew": round(f_skew, 2) if f_skew is not None else None,
            "basis_pct": round(f_basis, 3) if f_basis is not None else None,
            "oi_walls": walls_by_cm if walls_by_cm else None,
        }
    print(f"Computed TAIFEX options microstructure for {len(out)} dates.")
    return out


def enrich_options_micro_signals(records):
    """Compute rolling 5-day IV Crush & synthetic basis convergence flags across sorted records."""
    iv_hist = []
    basis_hist = []
    prev_basis = None
    for r in records:
        m = r.get("options_micro")
        if not m or m.get("atm_iv") is None:
            continue
        iv = float(m["atm_iv"])
        tr = m.get("term_ratio")
        bs = m.get("basis_pct")
        iv_hist.append(iv)
        if len(iv_hist) > 5:
            iv_hist.pop(0)
        iv_hi5 = max(iv_hist)
        iv_drop_hi5 = ((iv / iv_hi5) - 1.0) * 100.0 if iv_hi5 > 0 else 0.0
        m["iv_hi5"] = round(iv_hi5, 2)
        m["iv_drop_hi5"] = round(iv_drop_hi5, 2)
        if bs is not None:
            bs_f = float(bs)
            basis_hist.append(bs_f)
            if len(basis_hist) > 5:
                basis_hist.pop(0)
            bs_lo5 = min(basis_hist)
            bs_chg1 = (bs_f - prev_basis) if prev_basis is not None else 0.0
            m["basis_lo5"] = round(bs_lo5, 3)
            m["basis_chg1"] = round(bs_chg1, 3)
            prev_basis = bs_f
        else:
            bs_lo5, bs_chg1 = None, None
        m["sig_term"] = bool(tr is not None and tr >= 1.15)
        m["sig_iv_crush"] = bool(iv_hi5 >= 22.0 and iv_drop_hi5 <= -10.0)
        m["sig_basis_rev"] = bool(bs_lo5 is not None and bs_lo5 <= -0.8 and bs_chg1 is not None and bs_chg1 >= 0.3)

def norm_cdf(x):
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

def norm_ppf(p):
    low, high = -8.0, 8.0
    for _ in range(50):
        mid = (low + high) / 2.0
        val = norm_cdf(mid)
        if val < p:
            low = mid
        else:
            high = mid
    return (low + high) / 2.0

# Black-Scholes formula
def black_scholes_call(S, K, T, r, sigma):
    if T <= 0:
        return max(0.0, S - K)
    if sigma <= 0:
        return max(0.0, S - K * math.exp(-r * T))
    
    d1 = (math.log(S / K) + (r + 0.5 * sigma ** 2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    
    price = S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)
    return price

# Get strike price for a specific delta
def strike_for_delta(S, delta, T, r, sigma):
    if T <= 0 or sigma <= 0:
        return S
    d1 = norm_ppf(delta)
    K = S * math.exp((r + 0.5 * sigma ** 2) * T - d1 * sigma * math.sqrt(T))
    return K

# Expiration helper (Monthly: Third Wednesday)
def get_third_wednesday(year, month):
    first_day = datetime.date(year, month, 1)
    first_weekday = first_day.weekday() # Monday is 0, Sunday is 6
    first_wed_day = (2 - first_weekday) % 7 + 1
    third_wed_day = first_wed_day + 14
    return datetime.date(year, month, third_wed_day)

def get_next_expiration(current_date):
    expiry = get_third_wednesday(current_date.year, current_date.month)
    if current_date > expiry:
        next_month = current_date.month + 1
        next_year = current_date.year
        if next_month > 12:
            next_month = 1
            next_year += 1
        expiry = get_third_wednesday(next_year, next_month)
    return expiry

# Expiration helper (Weekly: Next Wednesday)
def get_weekly_expiration(current_date):
    days_ahead = (2 - current_date.weekday()) % 7
    return current_date + datetime.timedelta(days=days_ahead)

def fetch_twse_official_taiex(months_back=2):
    """
    Fetch official TWSE daily TAIEX closing prices (FMTQIK) for recent months.
    Guards against Yahoo Finance randomly dropping a ^TWII date (e.g. 2026-12-22)
    or returning stale intraday/open values.
    """
    twse_map = {}
    today = datetime.date.today()
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    for m_off in range(months_back):
        yr = today.year
        mo = today.month - m_off
        while mo <= 0:
            mo += 12
            yr -= 1
        q_date = f"{yr:04d}{mo:02d}01"
        try:
            resp = requests.get(
                f"https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date={q_date}&response=json",
                headers=headers,
                timeout=15,
            )
            if resp.status_code != 200:
                continue
            payload = resp.json()
            for row in payload.get("data") or []:
                if len(row) < 5:
                    continue
                parts = str(row[0]).strip().split("/")
                if len(parts) != 3 or not parts[0].isdigit():
                    continue
                d_iso = f"{int(parts[0]) + 1911:04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"
                try:
                    val = float(str(row[4]).replace(",", "").strip())
                    if val > 1000:
                        twse_map[d_iso] = val
                except ValueError:
                    continue
        except Exception as e:
            print(f"Warning: TWSE FMTQIK fetch failed for {q_date}: {e}")
    if twse_map:
        print(f"Fetched {len(twse_map)} official TWSE FMTQIK TAIEX closes (latest: {max(twse_map)} = {twse_map[max(twse_map)]}).")
    return twse_map


def main():
    # Load existing data.json to preserve historical data (including prices if Yahoo drops a date)
    existing_inst_map = {}
    existing_micro_map = {}
    existing_us10y_map = {}
    existing_price_map = {}
    if os.path.exists("data/data.json"):
        try:
            with open("data/data.json", "r", encoding="utf-8") as f:
                old_records = json.load(f)
                for item in old_records:
                    d_iso = item.get("date")
                    if not d_iso:
                        continue
                    existing_price_map[d_iso] = {
                        "taiex": item.get("taiex"),
                        "tsmc": item.get("tsmc"),
                        "etf_0050": item.get("etf_0050"),
                        "etf_981": item.get("etf_981"),
                        "etf_991": item.get("etf_991"),
                    }
                    if item.get("institutional_options"):
                        existing_inst_map[d_iso] = item["institutional_options"]
                    if item.get("options_micro"):
                        existing_micro_map[d_iso] = item["options_micro"]
                    if item.get("us10y"):
                        existing_us10y_map[d_iso] = item["us10y"]
            print(f"Loaded {len(existing_price_map)} existing price rows, {len(existing_inst_map)} institutional_options, {len(existing_micro_map)} options_micro & {len(existing_us10y_map)} us10y records for preservation.")
        except Exception as e:
            print(f"Notice: Could not load existing data.json: {e}")

    print("Starting data generation pipeline...")
    
    # 1. Fetching historical data
    tickers = {
        "taiex": "^TWII",
        "tsmc": "2330.TW",
        "etf_0050": "0050.TW",
        "etf_981": "00981A.TW",
        "etf_991": "00991A.TW"
    }
    
    start_date = "2025-05-01"
    end_date = (datetime.date.today() + datetime.timedelta(days=1)).strftime("%Y-%m-%d")
    
    dfs = {}
    for name, ticker in tickers.items():
        print(f"Downloading {ticker}...")
        df = yf.download(ticker, start=start_date, end=end_date, auto_adjust=False)
        if df.empty:
            raise ValueError(f"Failed to download data for {ticker}")
        
        if isinstance(df.columns, pd.MultiIndex):
            df.columns = df.columns.get_level_values(0)
        
        # When Yahoo Finance hasn't finalized today's Close yet, fall back to Open price
        if "Close" in df.columns and "Open" in df.columns:
            df["Close"] = df["Close"].combine_first(df["Open"])
        if "Adj Close" in df.columns and "Open" in df.columns:
            df["Adj Close"] = df["Adj Close"].combine_first(df["Open"])
            
        if name == "taiex":
            dfs[name] = df["Close"] # Option strikes are based on the standard Price Index
        else:
            dfs[name] = df["Adj Close"] # Spot assets (TSMC, ETFs) include all dividends (還原收盤價)

    df_aligned = pd.DataFrame(dfs)
    if getattr(df_aligned.index, "tz", None) is not None:
        df_aligned.index = df_aligned.index.tz_localize(None)

    # Layer 1: Preserve historical prices from existing data.json if Yahoo drops a date/symbol
    if existing_price_map:
        old_px_df = pd.DataFrame.from_dict(existing_price_map, orient="index")
        old_px_df.index = pd.to_datetime(old_px_df.index)
        for col in ["taiex", "tsmc", "etf_0050", "etf_981", "etf_991"]:
            if col in old_px_df.columns:
                old_px_df[col] = pd.to_numeric(old_px_df[col], errors="coerce")
        df_aligned = df_aligned.combine_first(old_px_df)

    # Layer 2: Backfill & authoritatively update recent TAIEX closes from Official TWSE FMTQIK
    twse_taiex_map = fetch_twse_official_taiex(months_back=2)
    if twse_taiex_map:
        for d_iso, val in twse_taiex_map.items():
            ts = pd.Timestamp(d_iso)
            if ts in df_aligned.index:
                df_aligned.loc[ts, "taiex"] = val
            else:
                df_aligned.loc[ts, "taiex"] = val

    df_aligned = df_aligned.sort_index()
    df_aligned = df_aligned.dropna(subset=["taiex", "tsmc"])
    
    df_aligned["etf_0050"] = df_aligned["etf_0050"].ffill()
    df_aligned["etf_981"] = df_aligned["etf_981"].ffill()
    df_aligned["etf_991"] = df_aligned["etf_991"].ffill()
    
    returns = df_aligned.pct_change()
    
    # 2. Volatilities (20-day rolling annualized standard deviation)
    df_aligned["taiex_vol"] = returns["taiex"].rolling(20).std() * math.sqrt(252)
    df_aligned["tsmc_vol"] = returns["tsmc"].rolling(20).std() * math.sqrt(252)
    
    df_aligned["taiex_vol"] = df_aligned["taiex_vol"].bfill()
    df_aligned["tsmc_vol"] = df_aligned["tsmc_vol"].bfill()
    
    # 3. Rolling 30-day Betas
    rolling_window = 30
    
    def calculate_rolling_beta(asset_ret, market_ret, window):
        cov = asset_ret.rolling(window).cov(market_ret)
        var = market_ret.rolling(window).var()
        beta = cov / var
        return beta.bfill()
    
    df_aligned["beta_0050_taiex"] = calculate_rolling_beta(returns["etf_0050"], returns["taiex"], rolling_window)
    df_aligned["beta_981_taiex"] = calculate_rolling_beta(returns["etf_981"], returns["taiex"], rolling_window)
    df_aligned["beta_991_taiex"] = calculate_rolling_beta(returns["etf_991"], returns["taiex"], rolling_window)
    df_aligned["beta_0050_tsmc"] = calculate_rolling_beta(returns["etf_0050"], returns["tsmc"], rolling_window)
    df_aligned["beta_981_tsmc"] = calculate_rolling_beta(returns["etf_981"], returns["tsmc"], rolling_window)
    df_aligned["beta_991_tsmc"] = calculate_rolling_beta(returns["etf_991"], returns["tsmc"], rolling_window)
    
    df_aligned["beta_0050_taiex"] = df_aligned["beta_0050_taiex"].fillna(1.0)
    df_aligned["beta_981_taiex"] = df_aligned["beta_981_taiex"].fillna(1.0)
    df_aligned["beta_991_taiex"] = df_aligned["beta_991_taiex"].fillna(1.0)
    df_aligned["beta_0050_tsmc"] = df_aligned["beta_0050_tsmc"].fillna(1.0)
    df_aligned["beta_981_tsmc"] = df_aligned["beta_981_tsmc"].fillna(1.0)
    df_aligned["beta_991_tsmc"] = df_aligned["beta_991_tsmc"].fillna(1.0)
    
    # 4. Generate options chains
    r = 0.015
    output_records = []
    
    for idx, row in df_aligned.iterrows():
        date_str = idx.strftime("%Y-%m-%d")
        current_date = idx.date()
        
        # Calculate expirations (ensuring that options sold on settlement day expire next period)
        days_ahead = (2 - current_date.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        expiry_date_weekly = current_date + datetime.timedelta(days=days_ahead)
        
        expiry_monthly = get_third_wednesday(current_date.year, current_date.month)
        if current_date >= expiry_monthly:
            next_month = current_date.month + 1
            next_year = current_date.year
            if next_month > 12:
                next_month = 1
                next_year += 1
            expiry_monthly = get_third_wednesday(next_year, next_month)
        expiry_date_monthly = expiry_monthly
        
        days_to_expiry_monthly = (expiry_date_monthly - current_date).days
        days_to_expiry_weekly = (expiry_date_weekly - current_date).days
        
        T_m = max(days_to_expiry_monthly, 0.1) / 365.0
        T_w = max(days_to_expiry_weekly, 0.1) / 365.0
        
        options_data = {
            "taiex": {"weekly": {}, "monthly": {}},
            "tsmc": {"weekly": {}, "monthly": {}}
        }
        
        # TAIEX Underlyings
        S_taiex = float(row["taiex"])
        vol_taiex = float(row["taiex_vol"])
        
        # TSMC Underlyings
        S_tsmc = float(row["tsmc"])
        vol_tsmc = float(row["tsmc_vol"])
        
        # Generate Option prices for TAIEX (Monthly & Weekly)
        for term, T_term in [("weekly", T_w), ("monthly", T_m)]:
            taiex_strikes = {
                "ATM": S_taiex,
                "OTM_2": S_taiex * 1.02,
                "OTM_5": S_taiex * 1.05,
                "OTM_10": S_taiex * 1.10,
                "DELTA_3": strike_for_delta(S_taiex, 0.3, T_term, r, vol_taiex),
                "DELTA_2": strike_for_delta(S_taiex, 0.2, T_term, r, vol_taiex),
                "DELTA_1": strike_for_delta(S_taiex, 0.1, T_term, r, vol_taiex)
            }
            for name, K in taiex_strikes.items():
                K_rounded = round(K / 100) * 100
                premium = black_scholes_call(S_taiex, K_rounded, T_term, r, vol_taiex)
                # Enforce a realistic minimum floor for far OTM options
                min_floor = 0.5 if term == "weekly" else 1.0
                premium = max(premium, min_floor)
                options_data["taiex"][term][name] = {
                    "strike": int(K_rounded),
                    "premium": round(premium, 2)
                }
                
        # Generate Option prices for TSMC (Monthly & Weekly)
        for term, T_term in [("weekly", T_w), ("monthly", T_m)]:
            tsmc_strikes = {
                "ATM": S_tsmc,
                "OTM_2": S_tsmc * 1.02,
                "OTM_5": S_tsmc * 1.05,
                "OTM_10": S_tsmc * 1.10,
                "DELTA_3": strike_for_delta(S_tsmc, 0.3, T_term, r, vol_tsmc),
                "DELTA_2": strike_for_delta(S_tsmc, 0.2, T_term, r, vol_tsmc),
                "DELTA_1": strike_for_delta(S_tsmc, 0.1, T_term, r, vol_tsmc)
            }
            for name, K in tsmc_strikes.items():
                K_rounded = round(K / 10) * 10
                premium = black_scholes_call(S_tsmc, K_rounded, T_term, r, vol_tsmc)
                # Enforce a realistic minimum floor for far OTM options
                min_floor = 0.5 if term == "weekly" else 1.0
                premium = max(premium, min_floor)
                options_data["tsmc"][term][name] = {
                    "strike": int(K_rounded),
                    "premium": round(premium, 2)
                }
                
        record = {
            "date": date_str,
            "taiex": S_taiex,
            "tsmc": S_tsmc,
            "etf_0050": None if pd.isna(row["etf_0050"]) else float(row["etf_0050"]),
            "etf_981": None if pd.isna(row["etf_981"]) else float(row["etf_981"]),
            "etf_991": None if pd.isna(row["etf_991"]) else float(row["etf_991"]),
            "taiex_vol": vol_taiex,
            "tsmc_vol": vol_tsmc,
            "expiry_date_monthly": expiry_date_monthly.strftime("%Y-%m-%d"),
            "expiry_date_weekly": expiry_date_weekly.strftime("%Y-%m-%d"),
            "days_to_expiry_monthly": days_to_expiry_monthly,
            "days_to_expiry_weekly": days_to_expiry_weekly,
            "betas": {
                "0050_taiex": float(row["beta_0050_taiex"]),
                "981_taiex": float(row["beta_981_taiex"]),
                "991_taiex": float(row["beta_991_taiex"]),
                "0050_tsmc": float(row["beta_0050_tsmc"]),
                "981_tsmc": float(row["beta_981_tsmc"]),
                "991_tsmc": float(row["beta_991_tsmc"])
            },
            "options": options_data
        }
        output_records.append(record)
        
    # Fetch TAIFEX institutional options data
    try:
        start_d = datetime.date(2025, 5, 1)
        end_d = datetime.date.today()
        taifex_records = fetch_taifex_institutional_options(start_d, end_d)
        
        # Sort output_records by date and calculate daily deltas
        output_records.sort(key=lambda x: x["date"])
        prev_taifex = None
        for r in output_records:
            d_str = r["date"]
            t_data = taifex_records.get(d_str, {})
            # If fresh data was fetched for this date
            if t_data:
                f_bp_cnt = t_data.get("foreign_put_b_cnt", 0)
                f_bp_amt = t_data.get("foreign_put_b_amt", 0)
                f_sp_cnt = t_data.get("foreign_put_s_cnt", 0)
                f_sp_amt = t_data.get("foreign_put_s_amt", 0)
                
                f_bc_cnt = t_data.get("foreign_call_b_cnt", 0)
                f_bc_amt = t_data.get("foreign_call_b_amt", 0)
                f_sc_cnt = t_data.get("foreign_call_s_cnt", 0)
                f_sc_amt = t_data.get("foreign_call_s_amt", 0)
                
                d_bp_cnt = t_data.get("dealer_put_b_cnt", 0)
                d_bp_amt = t_data.get("dealer_put_b_amt", 0)
                d_sp_cnt = t_data.get("dealer_put_s_cnt", 0)
                d_sp_amt = t_data.get("dealer_put_s_amt", 0)
                d_bc_amt = t_data.get("dealer_call_b_amt", 0)
                d_sc_amt = t_data.get("dealer_call_s_amt", 0)
                
                if prev_taifex:
                    sp_diff = f_sp_amt - prev_taifex.get("foreign_put_s_amt", 0)
                    bp_diff = f_bp_amt - prev_taifex.get("foreign_put_b_amt", 0)
                    foreign_sp_bp_diff = sp_diff - bp_diff
                    
                    bc_diff = f_bc_amt - prev_taifex.get("foreign_call_b_amt", 0)
                    sc_diff = f_sc_amt - prev_taifex.get("foreign_call_s_amt", 0)
                    foreign_bc_sc_diff = bc_diff - sc_diff
                else:
                    foreign_sp_bp_diff = 0
                    foreign_bc_sc_diff = 0
                
                r["institutional_options"] = {
                    "foreign_bp_cnt": f_bp_cnt,
                    "foreign_bp_amt": f_bp_amt,
                    "foreign_sp_cnt": f_sp_cnt,
                    "foreign_sp_amt": f_sp_amt,
                    "foreign_sp_bp_diff": foreign_sp_bp_diff,
                    "foreign_bc_cnt": f_bc_cnt,
                    "foreign_bc_amt": f_bc_amt,
                    "foreign_sc_cnt": f_sc_cnt,
                    "foreign_sc_amt": f_sc_amt,
                    "foreign_bc_sc_diff": foreign_bc_sc_diff,
                    "dealer_bp_cnt": d_bp_cnt,
                    "dealer_bp_amt": d_bp_amt,
                    "dealer_sp_cnt": d_sp_cnt,
                    "dealer_sp_amt": d_sp_amt,
                    "dealer_bc_amt": d_bc_amt,
                    "dealer_sc_amt": d_sc_amt,
                    "pc_oi_ratio": existing_inst_map.get(d_str, {}).get("pc_oi_ratio"),
                    "pc_vol_ratio": existing_inst_map.get(d_str, {}).get("pc_vol_ratio"),
                }
                prev_taifex = t_data
            elif d_str in existing_inst_map:
                # PRESERVE existing valid institutional_options! Never overwrite with None!
                r["institutional_options"] = existing_inst_map[d_str]
                prev_taifex = {
                    "foreign_put_b_amt": existing_inst_map[d_str].get("foreign_bp_amt", 0),
                    "foreign_put_s_cnt": existing_inst_map[d_str].get("foreign_sp_cnt", 0),
                    "foreign_put_s_amt": existing_inst_map[d_str].get("foreign_sp_amt", 0),
                    "foreign_call_b_cnt": existing_inst_map[d_str].get("foreign_bc_cnt", 0),
                    "foreign_call_b_amt": existing_inst_map[d_str].get("foreign_bc_amt", 0),
                    "foreign_call_s_cnt": existing_inst_map[d_str].get("foreign_sc_cnt", 0),
                    "foreign_call_s_amt": existing_inst_map[d_str].get("foreign_sc_amt", 0)
                }
            else:
                r["institutional_options"] = None
    except Exception as e:
        print(f"Warning: Failed to process TAIFEX options data: {e}")

    # Fetch Official TAIFEX TXO Put/Call Ratio (OI Ratio % & Volume Ratio %)
    try:
        pcr_resp = _fetch_taifex_openapi_rows(TAIFEX_OPENAPI_PCR, timeout=15)
        pcr_map = {}
        for item in pcr_resp:
            d_iso = _parse_iso_date(item.get("Date") or item.get("日期"))
            if d_iso:
                pcr_map[d_iso] = {
                    "pc_oi_ratio": float(item.get("PutCallOIRatio%") or item.get("買賣權未平倉量比率%") or 0),
                    "pc_vol_ratio": float(item.get("PutCallVolumeRatio%") or item.get("買賣權成交量比率%") or 0),
                }
        for r in output_records:
            if r["date"] in pcr_map and r.get("institutional_options"):
                r["institutional_options"]["pc_oi_ratio"] = pcr_map[r["date"]]["pc_oi_ratio"]
                r["institutional_options"]["pc_vol_ratio"] = pcr_map[r["date"]]["pc_vol_ratio"]
    except Exception as e:
        print(f"Warning: Failed to fetch TAIFEX PutCallRatio: {e}")

    # Fetch Official TAIFEX TXO Options Microstructure (Front/Back ATM IV, Term Ratio, Skew, Synthetic Basis)
    try:
        spot_lookup = {r["date"]: float(r["taiex"]) for r in output_records if r.get("taiex")}
        micro_start = datetime.date.today() - datetime.timedelta(days=14)
        fresh_micro = fetch_taifex_options_microstructure(
            micro_start,
            datetime.date.today(),
            spot_lookup,
            existing_dates=existing_micro_map.keys(),
        )
        for r in output_records:
            d_str = r["date"]
            if d_str in fresh_micro:
                r["options_micro"] = fresh_micro[d_str]
            elif d_str in existing_micro_map:
                r["options_micro"] = existing_micro_map[d_str]
        enrich_options_micro_signals(output_records)
    except Exception as e:
        print(f"Warning: Failed to compute TAIFEX options microstructure: {e}")

    # Fetch US 10-Year Treasury Yield (^TNX) for Covered Call 10Y Zero-Cost Collar light
    try:
        tnx_start = (datetime.date.fromisoformat(start_date) - datetime.timedelta(days=430)).strftime("%Y-%m-%d")
        tnx_raw = yf.download("^TNX", start=tnx_start, end=end_date, progress=False, auto_adjust=False)
        if not tnx_raw.empty:
            tnx_s = tnx_raw["Close"].iloc[:, 0] if isinstance(tnx_raw.columns, pd.MultiIndex) else tnx_raw["Close"]
            tnx_s = tnx_s.dropna()
            if getattr(tnx_s.index, "tz", None) is not None:
                tnx_s.index = tnx_s.index.tz_localize(None)
            tnx_df = pd.DataFrame({"y": tnx_s})
            tnx_df["ma20"] = tnx_df["y"].rolling(20).mean()
            tnx_df["ma250"] = tnx_df["y"].rolling(250).mean()
            tnx_df["dy5_bp"] = (tnx_df["y"] - tnx_df["y"].shift(5)) * 100.0
            tnx_df["dy20_bp"] = (tnx_df["y"] - tnx_df["y"].shift(20)) * 100.0
            tnx_df["over250_bp"] = (tnx_df["y"] - tnx_df["ma250"]) * 100.0
            tnx_dates = tnx_df.index
            for r in output_records:
                tw_ts = pd.Timestamp(r["date"])
                # Strictly align to latest US close <= Taiwan date (and latest available row for today)
                idx = int(tnx_dates.searchsorted(tw_ts, side="right")) - 1
                if idx < 0:
                    if r["date"] in existing_us10y_map:
                        r["us10y"] = existing_us10y_map[r["date"]]
                    continue
                tr = tnx_df.iloc[idx]
                yv = float(tr["y"])
                ma20 = None if pd.isna(tr["ma20"]) else round(float(tr["ma20"]), 3)
                ma250 = None if pd.isna(tr["ma250"]) else round(float(tr["ma250"]), 3)
                dy5 = None if pd.isna(tr["dy5_bp"]) else round(float(tr["dy5_bp"]), 1)
                dy20 = None if pd.isna(tr["dy20_bp"]) else round(float(tr["dy20_bp"]), 1)
                over250 = None if pd.isna(tr["over250_bp"]) else round(float(tr["over250_bp"]), 1)
                is_red = bool(
                    (dy20 is not None and dy20 >= 40.0)
                    or (yv >= 5.0 and dy20 is not None and dy20 >= 20.0)
                )
                is_warn = (not is_red) and bool(yv >= 5.0 or (dy20 is not None and dy20 >= 25.0))
                r["us10y"] = {
                    "yield": round(yv, 3),
                    "date": tnx_dates[idx].strftime("%Y-%m-%d"),
                    "ma20": ma20,
                    "ma250": ma250,
                    "dy5_bp": dy5,
                    "dy20_bp": dy20,
                    "over250_bp": over250,
                    "level": "red" if is_red else ("warn" if is_warn else "ok"),
                    "alarm": is_red,
                }
            print(f"Attached US 10Y (^TNX) yield data to output records (latest: {output_records[-1].get('us10y')}).")
        else:
            for r in output_records:
                if r["date"] in existing_us10y_map:
                    r["us10y"] = existing_us10y_map[r["date"]]
    except Exception as e:
        print(f"Warning: Failed to fetch US 10Y (^TNX) data: {e}")
        for r in output_records:
            if r["date"] in existing_us10y_map:
                r["us10y"] = existing_us10y_map[r["date"]]

    # Fetch TX near-month futures (regular session + latest after_market session) from Official TAIFEX OpenAPI & MIS
    try:
        oa_resp = _fetch_taifex_openapi_rows(TAIFEX_OPENAPI_FUT, timeout=15)
        tx_oa = [x for x in oa_resp if x.get("Contract") == "TX" and len(str(x.get("ContractMonth(Week)", "")).strip()) == 6]
        tx_day_rows = sorted(
            [x for x in tx_oa if x.get("TradingSession") == "一般" and str(x.get("Last", "")).isdigit()],
            key=lambda x: str(x.get("ContractMonth(Week)", "")).strip()
        )
        if tx_day_rows and output_records:
            near_day = tx_day_rows[0]
            oa_date_raw = str(near_day.get("Date", "")).strip()
            oa_date = f"{oa_date_raw[:4]}-{oa_date_raw[4:6]}-{oa_date_raw[6:8]}" if len(oa_date_raw) == 8 else output_records[-1]["date"]
            for r in output_records:
                if r["date"] == oa_date:
                    r["tx_futures"] = float(near_day["Last"])
                    r["tx_contract"] = str(near_day.get("ContractMonth(Week)", "")).strip()
            if "tx_futures" not in output_records[-1]:
                output_records[-1]["tx_futures"] = float(near_day["Last"])
                output_records[-1]["tx_contract"] = str(near_day.get("ContractMonth(Week)", "")).strip()

        mis_resp = requests.post(
            "https://mis.taifex.com.tw/futures/api/getQuoteList",
            json={"MarketType": "1", "SymbolType": "F", "KindID": "1", "CID": "TXF", "ExpireMonth": "", "RowSize": "全部", "PageNo": "", "SortColumn": "", "AscDesc": "A"},
            timeout=10
        ).json()
        q_list = [q for q in mis_resp.get("RtData", {}).get("QuoteList", []) if q.get("SymbolID", "").startswith("TXF") and not q.get("SymbolID", "").endswith("-P") and q.get("CLastPrice")]
        if q_list and output_records:
            near_night = q_list[0]
            output_records[-1]["tx_after_market"] = float(near_night["CLastPrice"])
            output_records[-1]["tx_after_date"] = output_records[-1]["date"]
            output_records[-1]["tx_after_spread"] = float(near_night.get("CDiff") or 0.0)
    except Exception as e:
        print(f"Warning: Failed to fetch TAIFEX TX futures data: {e}")

    os.makedirs("data", exist_ok=True)
    with open("data/data.json", "w", encoding="utf-8") as f:
        json.dump(output_records, f, indent=2, ensure_ascii=False)
        
    print(f"Data generation complete! Written {len(output_records)} records to data/data.json.")

if __name__ == "__main__":
    main()
