"""抓取期交所 (TAIFEX) 股價指數類保證金一覽表，輸出 data/margins.json。

主力來源：https://openapi.taifex.com.tw/v1/IndexFuturesAndOptionsMargining（官方 OpenAPI，免驗證）
備援來源：https://www.taifex.com.tw/cht/5/indexMarging
抓取失敗時保留既有檔案，不影響 data.json 的產生。
"""
import csv
import datetime
import io
import json
import os
import re

import requests

OPENAPI_URL = "https://openapi.taifex.com.tw/v1/IndexFuturesAndOptionsMargining"
LEGACY_URL = "https://www.taifex.com.tw/cht/5/indexMarging"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "margins.json")

# 期交所表格名稱 -> 輸出鍵值
NAME_MAP = {
    "臺股期貨": "TX",
    "小型臺指": "MTX",
    "微型臺指期貨": "TMF",
    "臺指選擇權風險保證金(A)值": "TXO_A",
    "臺指選擇權風險保證金(B)值": "TXO_B",
    "臺指選擇權風險保證金(C)值": "TXO_C",
}


def _to_int(s):
    return int(float(str(s).replace(",", "").strip()))


def fetch_openapi():
    resp = requests.get(
        OPENAPI_URL,
        timeout=20,
        headers={"Accept": "application/json", "User-Agent": "Mozilla/5.0"},
    )
    resp.raise_for_status()
    text = resp.content.decode("utf-8-sig", errors="ignore").strip()
    if not text or "<html" in text[:300].lower():
        raise RuntimeError("OpenAPI 回傳空內容或 HTML")
    rows = json.loads(text) if text[0] in ("[", "{") else list(csv.DictReader(io.StringIO(text)))

    result = {}
    upd_raw = None
    for r in rows:
        name = str(r.get("Contract") or r.get("契約") or "").strip()
        key = NAME_MAP.get(name)
        if not key:
            continue
        clr = r.get("ClearingMargin") or r.get("結算保證金")
        mnt = r.get("MaintenanceMargin") or r.get("維持保證金")
        ini = r.get("InitialMargin") or r.get("原始保證金")
        if clr is None or mnt is None or ini is None:
            continue
        result[key] = {
            "clearing": _to_int(clr),
            "maintenance": _to_int(mnt),
            "initial": _to_int(ini),
        }
        if not upd_raw:
            upd_raw = str(r.get("Date") or r.get("日期") or "").strip()

    required = {"MTX", "TXO_A", "TXO_B"}
    if not required.issubset(result.keys()):
        raise RuntimeError(f"OpenAPI 解析不完整，只取得 {list(result.keys())}")

    upd_fmt = None
    if upd_raw and len(upd_raw) == 8 and upd_raw.isdigit():
        upd_fmt = f"{upd_raw[:4]}/{upd_raw[4:6]}/{upd_raw[6:8]}"
    elif upd_raw:
        upd_fmt = upd_raw

    return {
        "source": OPENAPI_URL,
        "taifex_updated": upd_fmt,
        "fetched_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "margins": result,
    }


def fetch_legacy_html():
    resp = requests.get(LEGACY_URL, timeout=20, headers={"User-Agent": "Mozilla/5.0"})
    resp.raise_for_status()
    html = resp.text
    if "cloudflare" in html.lower() and "challenge" in html.lower():
        raise RuntimeError("期交所網頁回傳 Cloudflare 驗證頁")
    text = re.sub(r"<[^>]+>", " ", html)
    text = text.replace("&nbsp;", " ")
    text = re.sub(r"\s+", " ", text)

    result = {}
    for name, key in NAME_MAP.items():
        # 名稱後面依序為：結算保證金 維持保證金 原始保證金
        m = re.search(re.escape(name) + r"\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)", text)
        if m:
            result[key] = {
                "clearing": _to_int(m.group(1)),
                "maintenance": _to_int(m.group(2)),
                "initial": _to_int(m.group(3)),
            }

    upd = re.search(r"更新日期[:：]\s*(\d{4}/\d{2}/\d{2})", text)
    required = {"MTX", "TXO_A", "TXO_B"}
    if not required.issubset(result.keys()):
        raise RuntimeError(f"解析失敗，只取得 {list(result.keys())}")

    return {
        "source": LEGACY_URL,
        "taifex_updated": upd.group(1) if upd else None,
        "fetched_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "margins": result,
    }


def fetch():
    try:
        return fetch_openapi()
    except Exception as e:  # noqa: BLE001
        print(f"[margins] OpenAPI 失敗（{e}），改試備援網頁...")
        return fetch_legacy_html()


def main():
    try:
        data = fetch()
    except Exception as e:  # noqa: BLE001
        print(f"[margins] 抓取期交所保證金失敗，保留舊檔：{e}")
        return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"[margins] 已更新 {OUT}（來源 {data['source']}，日期 {data['taifex_updated']}）")


if __name__ == "__main__":
    main()


