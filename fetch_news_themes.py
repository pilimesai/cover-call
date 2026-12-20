#!/usr/bin/env python3
"""
Daily automatic Taiwan financial news scanner & emerging theme discovery engine.

Runs daily in GitHub Actions (Mon-Sun) and locally on demand:
1. Fetches ~300-450 fresh Taiwan finance/stock news articles from:
   - 鉅亨網 cnyes JSON API (tw_stock pages 1-4, tw_quo, tech — with structured stock codes & full text)
   - Yahoo 奇摩股市 RSS (tw-market, research)
   - 經濟日報 UDN Money RSS (股市要聞, 產業熱點)
   - Google News Taiwan Finance RSS (概念股 / 供應鏈 / 族群 when:7d)
2. Cross-checks all mentioned stock codes & company names strictly against
   industry/data/meta_companies.json (2,005 verified TWSE+TPEx companies — zero fabricated codes).
3. Two-layer emerging theme detector (skips all 15 built-in themes to prevent duplicates):
   - Layer 1 (Emerging Theme Radar): 24 high-conviction next-wave Taiwan supply-chain themes.
     Auto-added when >= 1 dedicated title match OR >= 2 distinct articles cite it.
   - Layer 2 (Open-Domain Concept Miner): Mines brand-new "<X>概念股/供應鏈/受惠股" phrases
     from headlines; auto-added when >= 2 distinct headlines AND >= 3 verified TWSE/TPEx stocks.
4. Incrementally persists discovered themes + recent news citations + 14-day scan log into
   industry/data/auto_themes.json.
"""
import html as html_lib
import json
import pathlib
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

BASE_DIR = pathlib.Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "industry" / "data"
META_PATH = DATA_DIR / "meta_companies.json"
AUTO_THEMES_PATH = DATA_DIR / "auto_themes.json"

TZ_TW = timezone(timedelta(hours=8))
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)


def _m(code, stage, role):
    return {"code": code, "stage": stage, "role": role}


# ── Built-in 15 themes synonym guard (never duplicate into auto_themes) ──
BUILTIN_KEYWORDS = {
    "optical-communication": ["光通訊", "光收發模組", "光模組", "VCSEL"],
    "silicon-photonics": ["矽光子", "CPO", "共同封裝光學"],
    "ai-server": ["AI伺服器", "AI 伺服器", "GB200", "GB300", "Rubin伺服器", "伺服器機櫃"],
    "advanced-packaging": ["CoWoS", "先進封裝", "SoIC", "CoPoS"],
    "liquid-cooling": ["液冷", "水冷散熱", "水冷板", "AI散熱", "散熱零組件", "散熱模組"],
    "asic-ip": ["ASIC", "矽智財", "客製化晶片"],
    "memory-hbm": ["HBM", "記憶體概念", "記憶體族群", "DRAM", "NAND"],
    "leo-satellite": ["低軌衛星", "星鏈", "Starlink", "太空衛星"],
    "drone": ["無人機", "軍用無人機"],
    "robot": ["機器人", "人形機器人", "實體AI", "實體 AI", "機器狗"],
    "edge-ai": ["邊緣AI", "邊緣 AI", "工業電腦", "AI PC"],
    "power-grid": ["重電", "強韌電網", "變壓器"],
    "ev-auto": ["電動車", "車用電子", "自駕車"],
    "quantum": ["量子", "後量子", "PQC"],
    "cybersecurity": ["資安", "網路安全", "零信任"],
}

# ── Layer 1: 24 Next-Wave Emerging Taiwan Themes (NOT in built-in 15) ──
# Each activates ONLY when real financial news actually reports it!
EMERGING_RADAR = [
    {
        "id": "auto-glass-substrate",
        "name": "玻璃基板 · TGV",
        "category": "AI 基礎建設",
        "tagline": "AI 先進封裝次世代載板材料：玻璃芯板與 TGV 穿孔設備",
        "description": "隨 AI 晶片封裝尺寸放大，玻璃基板具備低翹曲、高平坦度與細線寬優勢，台廠切入玻璃載板、薄化加工、TGV 雷射穿孔與檢測設備。",
        "title_keywords": ["玻璃基板", "TGV", "玻璃穿孔"],
        "body_keywords": ["玻璃基板", "TGV", "玻璃載板"],
        "seeds": [
            _m("3037", "載板", "先進載板與玻璃芯板布局"),
            _m("6405", "玻璃薄化", "光電玻璃薄化與加工"),
            _m("3149", "玻璃加工", "玻璃成型與封裝用玻璃"),
            _m("8027", "雷射設備", "TGV 雷射改質與鑽孔設備"),
            _m("6664", "製程設備", "乾燥與熱製程設備"),
            _m("3583", "濕製程", "先進封裝濕製程設備"),
            _m("3455", "檢測", "半導體先進封裝 AOI 檢測"),
            _m("3563", "檢測", "晶圓與基板光學檢測"),
        ],
    },
    {
        "id": "auto-bbu",
        "name": "BBU 備援電池",
        "category": "AI 基礎建設",
        "tagline": "AI 伺服器機櫃標配化：高功率電池備援模組與超級電容",
        "description": "高功耗 AI 機櫃對瞬間斷電保護要求提高，帶動 BBU（電池備援電力模組）由選配走向標配，台廠主力在電池模組組裝、BMS 與電芯材料。",
        "title_keywords": ["BBU", "備援電池", "電池備援"],
        "body_keywords": ["BBU", "備援電池模組", "電池備援"],
        "seeds": [
            _m("6781", "電池模組", "資料中心高功率 BBU 模組"),
            _m("3211", "電池模組", "AI 伺服器 BBU 電池模組"),
            _m("4931", "電池模組", "高功率鋰電池模組與 BBU"),
            _m("3323", "電池模組", "鋰電池模組與儲能電池"),
            _m("6558", "電池模組", "電池模組與中大型儲能"),
            _m("5309", "系統整合", "BBU 與工業電腦電源整合"),
            _m("2308", "電源系統", "AI 機櫃電源與 BBU 整合"),
            _m("2301", "電源系統", "AI 伺服器電源與備援模組"),
            _m("6121", "🐣 母以子貴", "持有伺服器 BBU 備援電池龍頭 AES-KY(6781) 逾 60%"),
            _m("4938", "🐣 轉投資", "2026/02 斥資 12.1 億認購系統電(5309)私募約 9% 成最大單一股東，強攻 AI 伺服器 BBU"),
        ],
    },
    {
        "id": "auto-foplp",
        "name": "FOPLP 面板級封裝",
        "category": "AI 基礎建設",
        "tagline": "大面積矩形封裝降本增效：面板廠轉型與關鍵設備鏈",
        "description": "面板級扇出型封裝（FOPLP）以方形大面板取代圓形晶圓提升面積利用率，成為 CoWoS 之外的新世代封裝路徑，帶動面板廠與蝕刻／搬運／壓膜設備廠。",
        "title_keywords": ["FOPLP", "面板級封裝", "扇出型面板級"],
        "body_keywords": ["FOPLP", "面板級封裝", "扇出型面板級"],
        "seeds": [
            _m("3481", "封裝製造", "舊世代面板廠轉型 FOPLP 封裝"),
            _m("6239", "封測", "面板級先進封裝量產"),
            _m("3580", "設備", "電漿蝕刻與濺鍍設備"),
            _m("8064", "設備", "雷射修補與搬運自動化設備"),
            _m("3663", "靶材材料", "半導體靶材與載板材料"),
            _m("5443", "設備", "研磨與自動化檢測設備"),
            _m("2467", "設備", "壓膜與烤箱設備"),
            _m("3535", "檢測", "面板級 AOI 光學檢測"),
        ],
    },
    {
        "id": "auto-ai-passive",
        "name": "AI 被動元件 · MLCC",
        "category": "AI 基礎建設",
        "tagline": "高階 AI 伺服器用量倍增與漲價循環：高容 MLCC、鉭電容、電感",
        "description": "AI 伺服器高電流密度推動高耐壓、高容值 MLCC、鉭質電容與一體成型電感用量倍增，帶動台系被動元件龍頭與上游材料稼動率與報價回升。",
        "title_keywords": ["被動元件", "MLCC", "鉭電容", "被動元件漲價"],
        "body_keywords": ["被動元件概念", "被動元件族群", "高階MLCC", "MLCC漲價"],
        "seeds": [
            _m("2327", "龍頭全品項", "全球前三大 MLCC、鉭電容與電阻龍頭"),
            _m("2492", "MLCC/電阻", "高壓 MLCC 與晶片電阻"),
            _m("3026", "MLCC", "高容／車用與利基型 MLCC"),
            _m("2456", "電感", "一體成型與高頻功率電感"),
            _m("2478", "電阻", "晶片電阻與保護元件"),
            _m("6173", "上游粉體", "介電陶瓷粉與電感"),
            _m("6284", "電感", "高頻電感與網通元件"),
            _m("2375", "鋁電容", "鋁質電解電容與固態電容"),
        ],
    },
    {
        "id": "auto-ccl-glassfiber",
        "name": "高階 CCL · Low-DK 玻纖布",
        "category": "AI 基礎建設",
        "tagline": "800G/1.6T 交換器與 AI 載板缺料焦點：M8/M9 材料、低介電玻纖布與 HVLP 銅箔",
        "description": "AI 伺服器與高速交換器板層數大幅增加，推升 M8/M9 高頻銅箔基板（CCL）與上游低介電（Low-DK / 石英）玻纖布、HVLP 銅箔供不應求。",
        "title_keywords": ["玻纖布", "Low-DK", "銅箔基板", "CCL", "石英布", "HVLP"],
        "body_keywords": ["Low-DK", "M8材料", "M9材料", "低介電玻纖布", "石英布"],
        "seeds": [
            _m("2383", "高階 CCL", "全球 AI 伺服器高階銅箔基板龍頭"),
            _m("6274", "高階 CCL", "高速交換器與 AI 銅箔基板"),
            _m("6213", "高階 CCL", "高速材料與 AI 伺服器 CCL"),
            _m("6672", "特殊 CCL", "AI 電源高階特殊材料與軍工航太 CCL"),
            _m("1815", "玻纖紗布", "Low-DK 低介電電子級玻纖紗布"),
            _m("1802", "玻纖布", "電子級低介電玻纖布"),
            _m("5340", "玻纖布", "日東紡合作低介電玻纖布"),
            _m("5475", "玻纖布", "電子級玻纖布"),
            _m("8358", "高階銅箔", "RG／HVLP 高速電解銅箔"),
        ],
    },
    {
        "id": "auto-semi-chem",
        "name": "特用化學 · 半導體材料",
        "category": "AI 基礎建設",
        "tagline": "2奈米與先進封裝在地化受惠：光阻材料、特氣與電子級化學品",
        "description": "先進製程微縮與 CoWoS 擴產推升清洗液、光阻劑、特殊氣體與表面改質劑用量，晶圓代工在地採購政策讓台系特化廠商迎來結構性替代商機。",
        "title_keywords": ["特用化學", "半導體材料", "電子級化學", "光阻液", "特化股"],
        "body_keywords": ["特用化學", "先進製程材料", "電子級硫酸", "半導體特氣"],
        "seeds": [
            _m("4749", "光阻材料", "先進製程表面改質劑與光阻材料"),
            _m("4772", "特殊氣體", "半導體先進製程特殊氣體"),
            _m("1773", "電子溶劑", "半導體級高純度溶劑"),
            _m("4755", "顯影液", "TMAH 顯影液回收與精密化學品"),
            _m("5234", "先進材料", "半導體封裝與顯示器特化材料"),
            _m("1727", "電子化學", "電子級硫酸與特用化學"),
            _m("4770", "光阻單體", "半導體光阻液上游材料"),
            _m("4768", "特殊氣體", "半導體特殊氣體與先進製程剝離液"),
            _m("1717", "封裝材料", "先進封裝液態材料與乾膜光阻"),
            _m("4722", "高速樹脂", "5G／AI 高頻銅箔基板特用樹脂"),
            _m("5434", "材料代理", "矽晶圓與先進光阻材料整合供應"),
            _m("5483", "🐣 母以子貴", "為半導體特氣廠台特化(4772)大股東（持股 ~29~30%）"),
            _m("3131", "🐣 母以子貴", "100% 持有先進封裝濕製程特用化學子公司添鴻科技"),
        ],
    },
    {
        "id": "auto-probe-card",
        "name": "探針卡 · 測試介面",
        "category": "AI 基礎建設",
        "tagline": "AI 晶片高腳數高功耗測試瓶頸：MEMS 探針卡、測試座與載板",
        "description": "AI GPU 與 ASIC 晶片面積大、針腳數與測試時間倍增，帶動高階垂直探針卡（VPC）、MEMS 探針卡與高頻測試座（Socket）單價與毛利同步走升。",
        "title_keywords": ["探針卡", "測試介面", "測試座", "MEMS探針"],
        "body_keywords": ["探針卡", "測試介面", "垂直探針卡", "MEMS探針"],
        "seeds": [
            _m("6223", "探針卡", "全球高階 VPC／MEMS 探針卡龍頭"),
            _m("6515", "測試座", "高頻高速 AI 晶片測試座 Socket"),
            _m("6510", "探針卡/載板", "先進製程晶圓測試板與探針卡"),
            _m("6683", "IC測試載板", "高速測試載板與老化測試板"),
            _m("6217", "探針", "半導體測試探針與高電流連接器"),
        ],
    },
    {
        "id": "auto-hvdc-800v",
        "name": "HVDC 800V · AI 電源",
        "category": "AI 基礎建設",
        "tagline": "AI 機櫃邁向兆瓦級：800V 高壓直流架構、功率半導體與高階電源",
        "description": "次世代 AI 資料中心功耗突破單櫃 600kW～1MW，電源架構正轉向 800V HVDC（高壓直流）與獨立電源櫃，受惠台系電源大廠與高壓功率元件。",
        "title_keywords": ["HVDC", "800V", "AI電源", "電源架構", "高壓直流"],
        "body_keywords": ["HVDC", "800V直流", "高壓直流", "AI伺服器電源"],
        "seeds": [
            _m("2308", "系統電源", "800V HVDC 電源櫃與液冷整合龍頭"),
            _m("2301", "系統電源", "高瓦數 AI 電源供應器與 Power Shelf"),
            _m("6412", "電源", "高瓦數伺服器電源"),
            _m("6282", "電源", "資料中心電源與能源管理"),
            _m("2457", "電源", "高瓦數電源與充電設備"),
            _m("6409", "電源/UPS", "高功率 On-line UPS 與 800V HVDC 電源機架開發"),
            _m("6138", "電源IC", "伺服器散熱風扇驅動與電源管理 IC"),
        ],
    },
    {
        "id": "auto-ai-glasses",
        "name": "AI 眼鏡 · 智慧穿戴",
        "category": "實體 AI",
        "tagline": "多模態 AI 下一個殺手級終端：光波導、MicroLED、微型光學與輕量材料",
        "description": "Meta、Google、蘋果競推 AI 智慧眼鏡，將語音與視覺辨識整合進輕量化鏡架，台廠卡位光學鏡片、MicroLED 微顯示、PI 輕量材料、音訊與組裝。",
        "title_keywords": ["AI眼鏡", "AI 眼鏡", "智慧眼鏡", "AR眼鏡"],
        "body_keywords": ["AI眼鏡", "智慧眼鏡", "光波導", "MicroLED眼鏡"],
        "seeds": [
            _m("2498", "品牌/整機", "AI／XR 智慧眼鏡品牌與軟體生態"),
            _m("3645", "透明PI", "AI 眼鏡透明聚醯亞胺材料"),
            _m("3294", "微型投影", "雷射光機與精密機構件"),
            _m("6742", "光學鍍膜", "AR/VR 光學薄膜與鍍膜元件"),
            _m("3406", "光學鏡頭", "穿戴裝置與 MR/AR 光學鏡片"),
            _m("6854", "MicroLED", "MicroLED 微顯示晶片"),
            _m("6789", "影像感測", "微透鏡與光學感測元件"),
            _m("6237", "音訊IC", "智慧眼鏡語音與音訊晶片"),
        ],
    },
    {
        "id": "auto-solid-battery",
        "name": "固態電池 · 次世代電池",
        "category": "能源與車用",
        "tagline": "高能量密度與高安全性突破：固態電解質、正負極材料與塗佈設備",
        "description": "車廠與機器人對高能量密度、不易起火的固態電池加速驗證，台廠涵蓋固態電解質添加劑、正負極材料、矽碳負極與電池製造合作鏈。",
        "title_keywords": ["固態電池", "全固態電池", "半固態電池"],
        "body_keywords": ["固態電池", "固態電解質", "全固態"],
        "seeds": [
            _m("4739", "正極材料", "電池正極材料前驅物"),
            _m("4721", "正極材料", "鋰電池正極材料前驅物"),
            _m("6509", "電解液添加劑", "鋰電池電解液與固態電池添加劑"),
            _m("5227", "正極材料", "磷酸鐵鋰正極材料"),
            _m("1101", "電芯儲能", "高功率三元電池與儲能佈局"),
            _m("4722", "材料", "次世代電池與先進材料"),
        ],
    },
    {
        "id": "auto-wifi7-6g",
        "name": "Wi-Fi 7 · 6G 網通",
        "category": "AI 基礎建設",
        "tagline": "高頻寬無線升級與美國基建換機：射頻前端、網通晶片與電信設備",
        "description": "Wi-Fi 7 滲透率拉升加上歐美寬頻升級與非紅網通替代，台系網通晶片、射頻 FEM 與企業／電信端網通代工廠同步受惠。",
        "title_keywords": ["Wi-Fi 7", "WiFi 7", "Wi-Fi7", "6G網通", "網通概念"],
        "body_keywords": ["Wi-Fi 7", "WiFi 7", "Wi-Fi 8", "6G通訊"],
        "seeds": [
            _m("2345", "交換器", "AI 資料中心高速交換器與企業網通"),
            _m("6285", "網通整機", "Wi-Fi 7 路由器、5G FWA 與車用網通"),
            _m("5388", "網通整機", "電信寬頻設備與 Wi-Fi 7"),
            _m("3596", "網通整機", "寬頻閘道器與 Wi-Fi 7 產品"),
            _m("4968", "射頻前端", "Wi-Fi 7 射頻前端晶片 FEM"),
            _m("2379", "網通晶片", "Wi-Fi 7 與乙太網控制晶片"),
            _m("2454", "網通晶片", "Wi-Fi 7 平台晶片"),
        ],
    },
    {
        "id": "auto-third-gen-semi",
        "name": "第三代半導體 · SiC/GaN",
        "category": "能源與車用",
        "tagline": "高壓高頻功率元件核心：碳化矽與氮化鎵晶圓、磊晶與代工",
        "description": "碳化矽（SiC）與氮化鎵（GaN）切入電動車逆變器、AI 800V 電源與快充市場，台廠覆蓋長晶基板、磊晶片、代工與功率模組。",
        "title_keywords": ["碳化矽", "氮化鎵", "第三代半導體", "SiC", "GaN"],
        "body_keywords": ["碳化矽", "氮化鎵", "第三代半導體"],
        "seeds": [
            _m("3707", "晶圓代工", "SiC／GaN 功率半導體晶圓代工"),
            _m("3016", "磊晶片", "SiC 與矽磊晶片"),
            _m("6488", "基板", "SiC 晶圓基板與矽晶圓"),
            _m("8255", "功率元件", "車用與高壓功率二極體／SiC 模組"),
            _m("3105", "GaN代工", "化合物半導體與 GaN 代工"),
            _m("2342", "功率代工", "功率元件晶圓代工"),
        ],
    },
    {
        "id": "auto-ai-software",
        "name": "AI 軟體 · Agentic AI",
        "category": "實體 AI",
        "tagline": "AI 紅利從硬體擴散到企業應用：代理型 AI、雲端算力與系統整合",
        "description": "企業導入生成式 AI 與自主代理（Agentic AI），帶動台系資訊服務、雲端託管、企業軟體訂閱與 AI 導入整合商營收結構升級。",
        "title_keywords": ["AI軟體", "AI 軟體", "Agentic AI", "AI代理", "代理式AI", "資訊服務", "算力租賃"],
        "body_keywords": ["AI軟體", "Agentic AI", "代理式AI", "企業AI導入"],
        "exclude_title_keywords": ["資安", "駭客", "後量子", "防偽", "網攻", "網通廠"],
        "seeds": [
            _m("3029", "代理整合", "AI 基礎架構與資安軟體代理龍頭"),
            _m("6112", "雲端整合", "多雲整合與企業 AI 導入"),
            _m("2453", "系統整合", "企業級系統整合與 AI 機器人軟體"),
            _m("6752", "企業軟體", "企業雲端 SaaS 與 AI 應用軟體"),
            _m("6925", "AI搜尋/語意", "雲端資料分析 79% ＋ 企業 AI Search／Agent 19%"),
            _m("6811", "雲端/AI落地", "企業多雲與生成式 AI 落地整合（雲端服務 >70%）"),
            _m("6614", "系統整合", "政府與金融大型 AI 系統整合開發"),
            _m("6902", "AI防詐軟體", "TrustTech 防詐與 Agent Looker AI 安全軟體"),
            _m("4953", "軟體服務", "AI 軟體研發外包與數據服務"),
            _m("6561", "AI機房", "高規格 AI 資料中心 IDC 託管"),
            _m("6689", "雲端服務", "AWS 雲端託管與 AI 解決方案"),
            _m("2468", "系統整合", "企業 AI 導入、雲端架構與系統整合"),
            _m("2471", "企業軟體", "企業 ERP、金融軟體與 AI 導入"),
            _m("2412", "🐣 母以子貴", "控股是方(6561) AI 機房、中華資安(7765) 與資拓宏宇(6614)"),
            _m("2353", "🐣 母以子貴", "控股宏碁資訊(6811) 與安碁資訊(6690)"),
        ],
    },
    {
        "id": "auto-pcb-equip",
        "name": "PCB 設備 · 高階鑽孔",
        "category": "AI 基礎建設",
        "tagline": "AI 伺服器高多層板擴產受惠：成型機、鑽針、AOI 檢測與自動化",
        "description": "AI 伺服器與高速交換器採用超高層板（20～40 層）與高密度背鑽製程，推升 PCB 成型機、微鑽針耗材、光學檢測與搬運設備訂單大增。",
        "title_keywords": ["PCB設備", "鑽針", "雷射鑽孔", "載板設備", "PCB族群"],
        "body_keywords": ["PCB設備", "高階鑽針", "背鑽", "PCB擴產"],
        "seeds": [
            _m("3167", "成型/背鑽機", "PCB 成型機與高階背鑽設備"),
            _m("8021", "鑽針耗材", "高階微鑽針與鑽孔代工"),
            _m("3563", "AOI檢測", "高階 PCB 與載板光學檢測設備"),
            _m("3455", "AOI檢測", "載板與先進封裝檢測設備"),
            _m("6438", "自動化", "PCB 與半導體智慧搬運設備"),
            _m("2467", "壓膜設備", "高階載板壓膜與烘烤設備"),
            _m("6664", "乾燥設備", "載板與先進封裝熱製程設備"),
        ],
    },
    {
        "id": "auto-biotech-cdmo",
        "name": "生技新藥 · CDMO/減肥藥",
        "category": "生活服務",
        "tagline": "國際藥廠委外代工與重磅新藥授權：CDMO、GLP-1 與新藥研發",
        "description": "受惠美國生物安全法案轉單、減肥藥（GLP-1）熱潮與重磅新藥取證放量，台灣生技聚焦具國際產能的 CDMO 廠與高價值新藥公司。",
        "title_keywords": ["減肥藥", "GLP-1", "CDMO", "生技新藥", "生技概念"],
        "body_keywords": ["GLP-1", "減肥藥概念", "CDMO", "生技授權"],
        "seeds": [
            _m("6472", "CDMO", "台灣最大國際級藥品 CDMO 代工廠"),
            _m("6446", "新藥", "罕見血液疾病新藥全球放量"),
            _m("6919", "減脂新藥", "局部減脂新藥臨床開發"),
            _m("1795", "學名藥/新藥", "癌症學名藥與國際授權產品"),
            _m("4746", "原料藥/CDMO", "高活性原料藥與 ADC 連接子 CDMO"),
            _m("4726", "CDMO", "生物藥委外代工"),
        ],
    },
    {
        "id": "auto-aerospace-ship",
        "name": "航太 · 國艦國造",
        "category": "太空與國防",
        "tagline": "國防預算創高與民航機交機復甦：造艦、發動機零件與航太精密加工",
        "description": "台灣國防自主（國艦國造、潛艦與飛彈防禦）疊加波音／空巴民航發動機長單，帶動造船廠與航太精密零組件廠在手訂單創高。",
        "title_keywords": ["國艦國造", "軍工股", "國防概念", "航太概念", "造船股"],
        "body_keywords": ["國艦國造", "國防預算", "航太零組件", "軍工概念"],
        "seeds": [
            _m("2634", "航太龍頭", "軍機製造維修與民航機體結構"),
            _m("6753", "造艦", "軍用艦艇與高速巡邏艇建造"),
            _m("2208", "造艦", "國艦國造與潛艦建造"),
            _m("4572", "航太零件", "大型民航機結構與起落架零組件"),
            _m("8222", "發動機件", "航空發動機高溫精密零組件"),
            _m("4541", "航太加工", "航空發動機與起落架精密加工"),
            _m("3004", "航太扣件", "航空發動機高階扣件"),
            _m("6829", "精密零組件", "國防與半導體精密加工"),
        ],
    },
    {
        "id": "auto-water-resource",
        "name": "水資源 · 再生水海淡",
        "category": "能源與車用",
        "tagline": "晶圓廠用水剛需與政府海淡／再生水標案：輸水管材與水務統包",
        "description": "半導體先進製程擴廠推升純水、再生水與海水淡化需求，加上極端氣候旱象催化水利標案加速釋出。",
        "title_keywords": ["水資源", "再生水", "海淡廠", "缺水概念", "水務"],
        "body_keywords": ["水資源概念", "再生水廠", "海水淡化", "缺水概念"],
        "seeds": [
            _m("8936", "管材統包", "大口徑輸水管材與海水淡化統包"),
            _m("8473", "水務工程", "污水處理、再生水與海淡廠營運"),
            _m("6944", "半導體純水", "晶圓廠超純水與廢水回收系統"),
            _m("6971", "水務營運", "再生水廠與水資源代操作"),
            _m("5434", "環保工程", "高科技廠廢水處理工程"),
        ],
    },
    {
        "id": "auto-green-power",
        "name": "綠電交易 · 離岸風電",
        "category": "能源與車用",
        "tagline": "RE100 與科技業購電剛需：綠電售電平台、離岸風電與表後儲能",
        "description": "科技業對 RE100 綠電需求迫切，推動再生能源開發、綠電轉供交易、表後儲能與離岸風電水下基礎供應鏈。",
        "title_keywords": ["綠電", "離岸風電", "地熱發電", "綠能概念", "表後儲能"],
        "body_keywords": ["綠電交易", "離岸風電", "RE100", "表後儲能"],
        "seeds": [
            _m("6869", "綠電/儲能", "太陽能、儲能與綠電售電平台"),
            _m("6873", "綠電/智慧電網", "再生能源開發、綠電交易與儲能"),
            _m("6806", "統包工程", "離岸風電統包與再生能源工程"),
            _m("9958", "風電水下基礎", "離岸風電水下基礎鋼構龍頭"),
            _m("1605", "海纜/電纜", "海底電纜與能源材料"),
            _m("1609", "線纜儲能", "電線電纜與儲能案場"),
            _m("5483", "🐣 母以子貴", "旗下興櫃小金雞續升綠能(7931) 主攻服務型綠電與 AI 電力方案"),
            _m("2409", "🐣 母以子貴", "旗下小金雞星耀投控(7916) 布局光儲與智慧能源管理"),
        ],
    },
    {
        "id": "auto-silicon-wafer",
        "name": "矽晶圓 · 再生晶圓",
        "category": "AI 基礎建設",
        "tagline": "先進製程 2 奈米測試片用量大增：再生晶圓、鑽石碟與 12 吋矽晶圓",
        "description": "2 奈米與背面供電導入推升晶圓廠測試片與再生晶圓消耗量，加上 12 吋矽晶圓庫存去化與研磨耗材升級。",
        "title_keywords": ["再生晶圓", "矽晶圓", "晶背供電", "鑽石碟"],
        "body_keywords": ["再生晶圓", "晶背供電", "先進製程鑽石碟"],
        "seeds": [
            _m("1560", "鑽石碟/再生晶圓", "2奈米高階鑽石碟與再生晶圓"),
            _m("8028", "再生晶圓", "台灣最大再生晶圓與晶圓薄化廠"),
            _m("6488", "矽晶圓", "全球前三大半導體矽晶圓廠"),
            _m("3532", "矽晶圓", "12 吋半導體矽晶圓"),
            _m("6182", "矽晶圓", "重摻雜與車用矽晶圓"),
        ],
    },
    {
        "id": "auto-smr-nuclear",
        "name": "核能 · SMR AI 電力",
        "category": "能源與車用",
        "tagline": "科技巨頭搶簽核電與小型模組化反應爐（SMR）引發的電力設備與電網商機",
        "description": "北美雲端巨頭為解 AI 算力電力瓶頸大舉簽署核電與 SMR 協議，同步帶動高壓變壓器、配電設備與資料中心電源升級。",
        "title_keywords": ["SMR", "小型核電", "核電概念", "AI核電", "核能概念"],
        "body_keywords": ["小型模組化核電", "SMR", "核電復甦"],
        "seeds": [
            _m("1519", "高壓變壓器", "外銷北美大型電力變壓器"),
            _m("1513", "高壓開關", "GIS 氣體絕緣開關與電網工程"),
            _m("1514", "配電設備", "高科技廠與電網配電盤"),
            _m("1503", "電力設備", "變壓器與機電統包"),
            _m("2308", "資料中心電源", "AI 資料中心電源與儲能整合"),
        ],
    },
    {
        "id": "auto-aviation",
        "name": "航空 · AI 貨運",
        "category": "生活服務",
        "tagline": "油價回落疊加 AI 伺服器空運急單與跨境旅運旺季",
        "description": "AI 伺服器高單價空運急單推升航空貨運運價，加上國際航油回落與客運高載客率，航空股常成震盪盤資金避風港。",
        "title_keywords": ["航空股", "航空概念", "空運需求", "航空貨運"],
        "body_keywords": ["航空股", "AI 伺服器空運", "航空貨運"],
        "seeds": [
            _m("2618", "客貨運龍頭", "客運與 AI 航空貨運雙引擎"),
            _m("2610", "客貨運龍頭", "台灣最大航空貨運機隊"),
            _m("2646", "精品航空", "長程航線擴張與客貨運成長"),
            _m("6757", "低成本航空", "東北亞高獲利航線"),
            _m("2636", "承攬物流", "海空運貨代與 AI 伺服器物流"),
        ],
    },
    {
        "id": "auto-retail-auto",
        "name": "商業自動化 · 智慧零售",
        "category": "實體 AI",
        "tagline": "少子化缺工加速導入：POS 終端、自助結帳、電子貨架標籤與工業自動化",
        "description": "全球零售與餐飲業面對缺工與人力成本上升，加速採用 AI 影像結帳、智慧 POS 與電子標籤，帶動台灣商業自動化硬體廠出貨。",
        "title_keywords": ["商業自動化", "智慧零售", "電子貨架標籤", "ESL"],
        "body_keywords": ["商業自動化", "智慧零售", "電子貨架標籤"],
        "seeds": [
            _m("6206", "POS系統", "全球前三大商用 POS 與 AI 零售視覺"),
            _m("8114", "POS/KIOSK", "商業自動化 POS 與自助結帳機"),
            _m("6414", "工業電腦", "智慧零售與端點運算整合"),
            _m("6870", "零售AI軟體", "智慧商場與零售 AI 營運管理 SaaS"),
            _m("8069", "電子紙", "電子貨架標籤 ESL 電子紙龍頭"),
            _m("3141", "驅動IC", "電子標籤驅動 IC"),
            _m("6143", "模組", "電子標籤模組組裝"),
        ],
    },
    {
        "id": "auto-cxl-interconnect",
        "name": "高速傳輸 · PCIe / CXL",
        "category": "AI 基礎建設",
        "tagline": "AI 伺服器內部頻寬解瓶頸：Retimer、高頻連接器與銅纜線束",
        "description": "隨 GPU 互連進入 PCIe Gen6、800G/1.6T 與 CXL 記憶體池化時代，高速訊號重定時晶片（Retimer）、高頻連接器與銅纜（AEC/DAC）需求快速成長。",
        "title_keywords": ["高速傳輸", "CXL", "Retimer", "銅纜", "AEC", "PCIe"],
        "body_keywords": ["CXL", "Retimer", "高速銅纜", "AEC主動銅纜"],
        "seeds": [
            _m("5269", "高速介面IC", "PCIe／USB4 高速傳輸控制晶片"),
            _m("4966", "高速晶片", "PCIe Retimer 與高速訊號晶片"),
            _m("3665", "高速線束", "AI 伺服器高速銅纜與 AEC 線束"),
            _m("3533", "高速連接器", "伺服器 CPU Socket 與高速連接器"),
            _m("6279", "高速連接器", "高速與車用連接器"),
            _m("3003", "高速線束", "高頻傳輸線與連接器"),
        ],
    },
    {
        "id": "auto-btc-stablecoin",
        "name": "加密金融 · 穩定幣概念",
        "category": "安全與量子",
        "tagline": "數位資產合規化與穩定幣支付浪潮：顯示卡算力、資安託管與金融科技",
        "description": "歐美穩定幣立法與數位資產 ETF 普及，帶動加密硬體算力、冷錢包安全晶片與合規支付系統受市場關注。",
        "title_keywords": ["穩定幣", "比特幣概念", "加密貨幣概念", "虛擬資產概念"],
        "body_keywords": ["穩定幣概念", "比特幣概念股"],
        "seeds": [
            _m("2376", "顯卡/伺服器", "高階顯示卡與運算硬體"),
            _m("2377", "顯卡", "顯示卡與主機板"),
            _m("6150", "顯卡", "顯示卡製造"),
            _m("2465", "顯卡/AI", "顯示卡與 AI 工作站"),
            _m("6590", "硬體加密", "金融加密模組與金鑰託管"),
        ],
    },
]

# Narrow pure-prose stop-words strictly to genuinely common non-company Chinese words!
PROSE_AMBIGUOUS_COMPANY_NAMES = {
    "第一", "大眾", "統一", "中華", "台灣", "世界", "環球", "全國", "大同", "大成",
    "新建", "幸福", "世紀", "全新", "聯合", "精英", "巨大", "美食", "全家", "卓越",
    "數字", "大展", "太極", "大地", "建國", "高興", "先進", "創意", "大量", "大中",
    "自然", "力行", "再生", "神準", "光明", "太設", "中工", "國產", "遠見",
    "希望", "開發", "和平", "永信", "永大", "信義", "正道", "正隆", "長興", "明安",
    "國光", "國賓", "國建", "國化", "東華", "東方", "新光", "新興", "新生", "新天地",
    "南港", "天仁", "天良", "天品", "合成", "合一", "立德", "精誠", "精確", "智通",
    "安集", "寶島", "金山", "威盛", "大宇", "三商", "四維", "六角", "八方", "百和",
    "千附", "萬海", "億光", "佳醫", "佳和", "佳大", "佳格", "台開", "台火", "台紙",
    "台榮", "台端", "台名", "台產", "台汽", "台鹽", "中視", "中保", "中航", "中櫃",
    "高鋒", "高技", "高力", "光群", "華電", "華紙", "華固", "華園", "聯上", "聯成",
    "聯發", "聯華", "三洋", "三陽", "三圓", "三發", "力山", "上洋", "上品", "上奇",
    "日勝", "日成", "順天", "順德", "豐興", "宏盛", "宏普", "宏泰", "宏正", "宏遠",
    "金寶", "金洲", "金橋", "金雨", "安力", "寶隆", "正峰", "正文", "中探", "全科",
    "新產", "台股", "美股",
}

# Mega-cap index proxies: only auto-add if explicitly named in headline (never via passive body tags)
MEGA_CAP_INDEX_PROXIES = {"2330", "2317", "2454", "2308", "2382", "2881", "2882", "2891", "2412"}

PIVOT_ACTION_RE = re.compile(
    r"轉型|切入|跨足|跨入|打入|搶進|進軍|布局|佈局|卡位|送樣|量產|奪單|拿下|接單|轉攻|轉戰|新品|認證|商轉|導入"
)
SUBSIDIARY_PIVOT_RE = re.compile(
    r"母以子貴|母憑子貴|小金雞|子公司|轉投資|入股|持股|併購|收購|策略投資|取得.{0,12}股權|認購.{0,10}私募|大股東|登錄興櫃|興櫃|合資|結盟"
)
CITATION_SIGNAL_RE = re.compile(
    r"概念股|供應鏈|族群|受惠|領軍|點名|飆|漲停|大咬|點火|齊飆|首選|名單|指標|龍頭|概念|雙引擎|搶攻|強攻|看好"
)

OPEN_MINER_STOPWORDS = {
    "AI", "台股", "美股", "大盤", "權值", "輝達", "蘋果", "特斯拉", "台積電", "台積",
    "高股息", "ETF", "電子", "傳產", "金融", "科技", "半導體", "熱門", "人氣", "強勢",
    "主流", "領漲", "飆股", "潛力", "受惠", "相關", "這幾檔", "這3檔", "這5檔", "這檔",
    "必漲", "跨年", "元月", "紅包", "作帳", "季底", "年底", "除息", "除權", "高息",
    "景氣", "川普", "關稅", "降息", "升息", "匯率", "避風港", "避險", "防禦", "成長",
    "法說", "財報", "營收", "外資", "投信", "法人", "大戶", "散戶", "主力", "官股",
    "台廠", "台系", "台灣", "美國", "中國", "日本", "全球", "國際", "今年", "明年",
    "最新", "盤中", "盤後", "早盤", "尾盤", "CES", "COMPUTEX", "GTC", "MWC", "SEMICON",
    "概念", "族群", "供應鏈", "台", "股", "個股", "類股", "產業", "市場", "趨勢",
}


def fetch_text(url, timeout=18):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="ignore")
    except Exception:
        cp = subprocess.run(
            ["curl", "-sS", "-L", "--http1.1", "--max-time", str(timeout), "-A", UA, url],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="ignore",
        )
        if cp.returncode == 0 and cp.stdout:
            return cp.stdout
        raise


def strip_html(raw):
    if not raw:
        return ""
    txt = html_lib.unescape(str(raw))
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt


def parse_rss_date(pub_str):
    if not pub_str:
        return datetime.now(TZ_TW).strftime("%Y-%m-%d")
    for fmt in (
        "%a, %d %b %Y %H:%M:%S %Z",
        "%a, %d %b %Y %H:%M:%S %z",
        "%Y-%m-%dT%H:%M:%SZ",
    ):
        try:
            dt = datetime.strptime(pub_str.strip(), fmt)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(TZ_TW).strftime("%Y-%m-%d")
        except Exception:
            continue
    return datetime.now(TZ_TW).strftime("%Y-%m-%d")


def collect_news():
    """Collect recent Taiwan financial news articles from multiple reliable free sources."""
    articles = []
    seen_titles = set()
    sources_ok = set()

    def add_article(title, body, url, source_name, pub_date, explicit_codes=None):
        clean_t = strip_html(title)
        if not clean_t or not url:
            return
        # Remove trailing " - Publisher" from Google News titles for dedupe
        norm = re.sub(r"\s*[-｜|]\s*[^-｜|]{2,18}$", "", clean_t).strip()
        key = norm[:42].lower()
        if key in seen_titles:
            return
        seen_titles.add(key)
        sources_ok.add(source_name)
        articles.append(
            {
                "title": clean_t,
                "body": strip_html(body)[:1800],
                "url": url.strip(),
                "sourceName": source_name,
                "date": pub_date,
                "explicitCodes": list(explicit_codes or []),
            }
        )

    # 1) 鉅亨網 cnyes API (structured stock tags + full content!)
    cnyes_specs = [("tw_stock", 4), ("tw_quo", 1), ("tech", 1)]
    for cat, pages in cnyes_specs:
        for pg in range(1, pages + 1):
            url = f"https://api.cnyes.com/media/api/v1/newslist/category/{cat}?limit=30&page={pg}"
            try:
                data = json.loads(fetch_text(url, timeout=15))
                rows = data.get("items", {}).get("data", [])
                for r in rows:
                    nid = r.get("newsId")
                    t = r.get("title") or ""
                    if not nid or not t:
                        continue
                    ts = int(r.get("publishAt") or 0)
                    dt_s = (
                        datetime.fromtimestamp(ts, tz=timezone.utc).astimezone(TZ_TW).strftime("%Y-%m-%d")
                        if ts > 0
                        else datetime.now(TZ_TW).strftime("%Y-%m-%d")
                    )
                    codes = []
                    for m in r.get("market") or []:
                        raw_c = str(m.get("code") or m.get("symbol") or "")
                        cm = re.search(r"(?:TWS:)?(\d{4})(?::STOCK)?$", raw_c)
                        if cm:
                            codes.append(cm.group(1))
                    body = (r.get("summary") or "") + " " + (r.get("content") or "")
                    add_article(t, body, f"https://news.cnyes.com/news/id/{nid}", "鉅亨網", dt_s, codes)
            except Exception as e:
                print(f"[warn] cnyes/{cat} p{pg}: {e}", file=sys.stderr)

    # 2) Yahoo 奇摩股市 & 經濟日報 RSS
    rss_feeds = [
        ("https://tw.stock.yahoo.com/rss?category=tw-market", "Yahoo奇摩股市"),
        ("https://tw.stock.yahoo.com/rss?category=research", "Yahoo奇摩股市"),
        ("https://money.udn.com/rssfeed/news/1001/5590/5607?ch=money", "經濟日報"),
        ("https://money.udn.com/rssfeed/news/1001/5591/5612?ch=money", "經濟日報"),
    ]
    # 3) Google News Taiwan Finance Concept Stock, Transformation & Subsidiary/Unlisted/Emerging-Board queries (last 7 days)
    gnews_queries = [
        "台股 概念股 when:7d",
        "台股 供應鏈 受惠股 when:7d",
        "台股 族群 題材 when:7d",
        "台股 轉型 OR 切入 供應鏈 OR 概念股 when:7d",
        "台股 小金雞 OR 母以子貴 OR 轉投資 OR 興櫃 題材 OR 概念股 when:7d",
        "入股 OR 轉投資 OR 策略投資 OR 收購 後量子 OR PQC OR 量子 OR 資安 OR 機器人 when:7d",
        "入股 OR 轉投資 OR 策略投資 OR 小金雞 無人機 OR 低軌衛星 OR 矽光子 OR 液冷 OR BBU OR CoWoS when:7d",
        "登錄興櫃 OR 興櫃小金雞 母公司 OR 持股 OR 集團 AI OR 半導體 OR 資安 OR 散熱 OR 儲能 when:7d",
    ]
    for q in gnews_queries:
        u = f"https://news.google.com/rss/search?q={urllib.parse.quote(q)}&hl=zh-TW&gl=TW&ceid=TW:zh-Hant"
        rss_feeds.append((u, "Google財經新聞"))

    for url, default_src in rss_feeds:
        try:
            xml = fetch_text(url, timeout=15)
            for m in re.finditer(r"<item>([\s\S]*?)</item>", xml):
                blk = m.group(1)
                t_m = re.search(r"<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</title>", blk)
                l_m = re.search(r"<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</link>", blk)
                d_m = re.search(r"<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</description>", blk)
                p_m = re.search(r"<pubDate>([\s\S]*?)</pubDate>", blk)
                s_m = re.search(r"<source[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</source>", blk)
                t = t_m.group(1) if t_m else ""
                lk = l_m.group(1) if l_m else ""
                desc = d_m.group(1) if d_m else ""
                dt_s = parse_rss_date(p_m.group(1) if p_m else "")
                src = strip_html(s_m.group(1)) if s_m else default_src
                add_article(t, desc, lk, src or default_src, dt_s)
        except Exception as e:
            print(f"[warn] rss {default_src}: {e}", file=sys.stderr)

    return articles, sorted(sources_ok)


def build_company_index(meta):
    code_set = set()
    code_to_name = {}
    name_to_code = {}
    for c in meta.get("companies", []):
        code = str(c["c"]).strip()
        name = str(c["n"]).strip()
        code_set.add(code)
        code_to_name[code] = name
        # Register safe short names (remove -KY suffix alias too)
        clean_n = re.sub(r"-KY$|\*$", "", name)
        for cand in (name, clean_n):
            if len(cand) >= 2 and cand not in PROSE_AMBIGUOUS_COMPANY_NAMES:
                # Prefer longer/exact if collision
                if cand not in name_to_code:
                    name_to_code[cand] = code
    # Sort names longest-first for greedy safe matching
    sorted_names = sorted(name_to_code.keys(), key=len, reverse=True)
    return code_set, code_to_name, name_to_code, sorted_names


def clean_headline_for_matching(title):
    """Strip trailing ' - Publisher' or '｜ColumnName' from headlines so broker names never match stocks."""
    s = re.sub(r"\s*[-－—]\s*[^-－—]{2,22}$", "", str(title or "")).strip()
    s = re.sub(r"\s*[｜|]\s*[^｜|]{2,22}$", "", s).strip()
    return s


def extract_title_codes(article, code_set, code_to_name, name_to_code, name_regex):
    """High-precision extraction of companies explicitly named IN THE HEADLINE."""
    found = []
    seen = set()
    clean_t = clean_headline_for_matching(article["title"])

    def add_c(c):
        if c in code_set and c not in seen:
            seen.add(c)
            found.append(c)

    # 1) Explicit 4-digit codes in headline (e.g., 穎崴(6515), 【2465 麗臺】)
    for m in re.finditer(r"(?:[（(【\[]|\b)(\d{4})(?:-TW|\.TW|[）)】\]]|\s+[\u4e00-\u9fff]{2,5})", clean_t):
        cand = m.group(1)
        if not (1990 <= int(cand) <= 2035):
            add_c(cand)

    # 2) Structured cnyes tags whose company name actually appears in headline!
    for c in article.get("explicitCodes") or []:
        if c not in code_set:
            continue
        nm = re.sub(r"-KY$|\*$", "", code_to_name.get(c, ""))
        if nm and nm in clean_t:
            add_c(c)

    # 3) Verified non-ambiguous company names in headline (longest-first regex + compound-word guard)
    if name_regex is not None:
        for m in name_regex.finditer(clean_t):
            nm = m.group(0)
            st_i, ed_i = m.start(), m.end()
            prev_ch = clean_t[st_i - 1] if st_i > 0 else ""
            next_ch = clean_t[ed_i] if ed_i < len(clean_t) else ""
            # Compound-word & ASCII word-boundary false-positive guards (e.g. 'AES' inside 'LAES')
            if nm.isascii() and (
                (prev_ch and prev_ch.isascii() and prev_ch.isalnum())
                or (next_ch and next_ch.isascii() and next_ch.isalnum())
            ):
                continue
            if nm == "南亞" and prev_ch == "東":
                continue
            if nm == "力成" and prev_ch in ("實", "能", "動", "助"):
                continue
            if nm == "國巨" and next_ch == "頭":
                continue
            if nm == "台揚" and next_ch == "名":
                continue
            if nm == "中光" and next_ch == "電":
                continue
            c = name_to_code.get(nm)
            if c:
                add_c(c)

    return found


def extract_verified_codes(article, code_set, name_to_code, name_regex):
    found = []
    seen = set()

    def add_c(c):
        if c in code_set and c not in seen:
            seen.add(c)
            found.append(c)

    # 1) Explicit structured codes from cnyes (highest precision!)
    for c in article.get("explicitCodes") or []:
        add_c(c)

    clean_title = clean_headline_for_matching(article["title"])
    full_txt = clean_title + " " + article["body"]

    # 2) Explicit code patterns like (2330), 【2465 麗臺】, 2330-TW, 3081.TW
    for m in re.finditer(r"(?:[（(【\[]|\b)(\d{4})(?:-TW|\.TW|[）)】\]]|\s+[\u4e00-\u9fff]{2,5})", full_txt):
        cand = m.group(1)
        if not (1990 <= int(cand) <= 2035):  # avoid calendar years!
            add_c(cand)

    return found


def discover_member_additions(
    theme_id,
    theme_name,
    title_hits,
    base_codes,
    prev_auto_members,
    comp_ic,
    code_set,
    code_to_name,
    today_str,
    max_auto=6,
):
    """
    Detect companies that transformed/pivoted into or were explicitly cited by a theme.
    Strictly title-anchored (or >=2 distinct explicit non-mega-cap citations) to prevent noise.
    Returns (updated_auto_members_list, newly_added_events_list).
    """
    by_code = {}
    for m in prev_auto_members or []:
        c = m.get("code")
        if c and c in code_set and c not in base_codes:
            by_code[c] = dict(m)

    # Pass 1: Title-anchored pivot / citation matches
    candidates = {}
    body_counts = {}
    body_sample = {}

    for a in title_hits:
        ct = a["_clean_title"]
        matched_tids = a.get("_matched_tids") or set()
        # M x N roundup guard: if headline mixes >=2 distinct themes AND lists >=2 stocks, skip!
        if len(matched_tids) >= 2 and len(a["_title_codes"]) >= 2:
            continue
        has_sub = bool(SUBSIDIARY_PIVOT_RE.search(ct))
        has_pivot = bool(PIVOT_ACTION_RE.search(ct))
        has_cite = bool(CITATION_SIGNAL_RE.search(ct))
        if has_sub or has_pivot or has_cite:
            for c in a["_title_codes"]:
                if c in base_codes or comp_ic.get(c) == "17":
                    continue
                # Cross-theme guard: if headline mentions >=2 themes without explicit pivot/sub verb,
                # skip stocks that already belong to one of the OTHER mentioned themes!
                if len(matched_tids) >= 2 and not has_pivot and not has_sub:
                    other_tids = matched_tids - {theme_id}
                    if any(c in a["_theme_base_map"].get(ot, set()) for ot in other_tids):
                        continue
                kind = "subsidiary" if has_sub else ("pivot" if has_pivot else "citation")
                # Prefer subsidiary/pivot over citation if same stock appears in multiple articles
                prev_cand = candidates.get(c)
                rank_map = {"citation": 1, "pivot": 2, "subsidiary": 3}
                if not prev_cand or rank_map.get(kind, 0) > rank_map.get(prev_cand["kind"], 0):
                    candidates[c] = {"kind": kind, "article": a}

        # Track repeated explicit citations across >= 2 distinct theme-title articles
        for c in set(a["_codes"]):
            if c in base_codes or c in MEGA_CAP_INDEX_PROXIES or comp_ic.get(c) == "17":
                continue
            body_counts[c] = body_counts.get(c, 0) + 1
            if c not in body_sample:
                body_sample[c] = a

    for c, cnt in sorted(body_counts.items(), key=lambda kv: kv[1], reverse=True):
        if cnt >= 2 and c not in candidates:
            candidates[c] = {"kind": "citation", "article": body_sample[c]}

    new_events = []
    # Sort: subsidiary > pivot > citation, then newest article date
    kind_rank = {"subsidiary": 3, "pivot": 2, "citation": 1}
    ordered = sorted(
        candidates.items(),
        key=lambda kv: (kind_rank.get(kv[1]["kind"], 0), kv[1]["article"]["date"]),
        reverse=True,
    )
    for c, info in ordered:
        a = info["article"]
        kind = info["kind"]
        stage = "🐣 轉投資／母以子貴" if kind == "subsidiary" else ("🔄 轉型切入" if kind == "pivot" else "📰 新聞點名")
        short_title = a["_clean_title"][:44]
        rec = {
            "code": c,
            "stage": stage,
            "role": short_title,
            "autoAdded": True,
            "autoKind": kind,
            "addedAt": by_code[c]["addedAt"] if c in by_code and by_code[c].get("addedAt") else today_str,
            "lastCitedAt": today_str,
            "sourceTitle": a["title"],
            "sourceUrl": a["url"],
            "sourceName": a["sourceName"],
            "mentionedInNews": True,
        }
        if c in by_code:
            # Upgrade weaker signal (citation -> pivot -> subsidiary) if stronger signal appears later
            if kind_rank.get(kind, 0) > kind_rank.get(by_code[c].get("autoKind", "citation"), 0):
                by_code[c] = rec
            else:
                by_code[c]["lastCitedAt"] = today_str
                by_code[c]["sourceTitle"] = a["title"]
                by_code[c]["sourceUrl"] = a["url"]
                by_code[c]["sourceName"] = a["sourceName"]
        elif len(by_code) < max_auto:
            by_code[c] = rec
            new_events.append(
                {
                    "date": today_str,
                    "themeId": theme_id,
                    "themeName": theme_name,
                    "code": c,
                    "companyName": code_to_name.get(c, c),
                    "kind": kind,
                    "stage": stage,
                    "sourceTitle": a["title"],
                    "sourceUrl": a["url"],
                    "sourceName": a["sourceName"],
                }
            )

    out_list = sorted(
        by_code.values(),
        key=lambda m: (kind_rank.get(m.get("autoKind", "citation"), 0), m.get("lastCitedAt", ""), m.get("addedAt", "")),
        reverse=True,
    )
    return out_list[:max_auto], new_events


def extract_all_codes_for_open_mining(article, code_set, name_to_code, name_regex):
    """For open-domain mining, combine explicit codes + safe >=3-char company names in clean title."""
    found = extract_verified_codes(article, code_set, name_to_code, name_regex)
    seen = set(found)
    clean_title = re.sub(r"\s*[-｜|]\s*[^-｜|]{2,22}$", "", article["title"]).strip()
    if name_regex is not None:
        for m in name_regex.finditer(clean_title):
            nm = m.group(0)
            if len(nm) >= 3:
                st_i, ed_i = m.start(), m.end()
                prev_ch = clean_title[st_i - 1] if st_i > 0 else ""
                next_ch = clean_title[ed_i] if ed_i < len(clean_title) else ""
                if nm.isascii() and (
                    (prev_ch and prev_ch.isascii() and prev_ch.isalnum())
                    or (next_ch and next_ch.isascii() and next_ch.isalnum())
                ):
                    continue
                c = name_to_code.get(nm)
                if c and c in code_set and c not in seen:
                    seen.add(c)
                    found.append(c)
    return found


THEME_SIGNAL_RE = re.compile(
    r"概念|族群|供應鏈|商機|點火|飆|受惠|題材|大漲|漲價|漲停|出貨|爆發|轉強|強勢|走揚|歡呼|領軍|拉抬|急單|潮|大咬|起飛|攻勢|趨勢"
)
MARKET_WRAP_NOISE_RE = re.compile(r"盤中速報|台股開盤|台股盤前|台股收盤|開高走低|台北金融科技展|黑名單|豁免名單|今日漲停股|利空淬煉|A股|陸股|港股|滬深|講美股|美股焦點")


def kw_in_text(kw, text, text_lower):
    if re.search(r"^[A-Za-z0-9\- ]+$", kw):
        # Word-boundary check for short ASCII acronyms like BBU, TGV, SMR, CCL, SiC, GaN, AEC, CXL, ESL
        return bool(re.search(r"(?<![A-Za-z0-9])" + re.escape(kw.lower()) + r"(?![A-Za-z0-9])", text_lower))
    return kw.lower() in text_lower


def is_covered_by_existing(phrase, radar_terms):
    pl = phrase.lower()
    for kws in BUILTIN_KEYWORDS.values():
        for kw in kws:
            if kw.lower() in pl or pl in kw.lower():
                return True
    for kw in radar_terms:
        if kw.lower() in pl or pl in kw.lower():
            return True
    return False


def normalize_mined_phrase(raw):
    s = raw.strip(" 「」『』【】()（）・·-—:：,，、!！?？")
    # Strip leading counts / noise prefixes repeatedly
    prefix_re = re.compile(
        r"^(?:\d+檔|\d+大|這幾檔|這\d+檔|這檔|台系|台灣|台股|最新|今年|明年|202\d年?|爆紅|火紅|黑馬|焦點|熱門|點火|受惠|領軍|搶進|押寶|大漲|飆漲|強攻|必漲|超夯|夯|大|小|新|最|這|其|相關)+"
    )
    for _ in range(3):
        ns = prefix_re.sub("", s).strip(" ·-")
        if ns == s:
            break
        s = ns
    return s


def slug_id(name):
    # Deterministic readable slug using UTF-8 hex suffix if non-ASCII
    ascii_part = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    if len(ascii_part) >= 3:
        return f"auto-open-{ascii_part[:28]}"
    h = "".join(f"{b:02x}" for b in name.encode("utf-8"))[:16]
    return f"auto-open-{h}"


def main():
    if not META_PATH.exists():
        print(f"[error] {META_PATH} not found; run fetch_industry_data.py first.", file=sys.stderr)
        sys.exit(1)

    meta = json.loads(META_PATH.read_text(encoding="utf-8"))
    code_set, code_to_name, name_to_code, sorted_names = build_company_index(meta)
    name_regex = re.compile("|".join(re.escape(n) for n in sorted_names)) if sorted_names else None

    today_str = datetime.now(TZ_TW).strftime("%Y-%m-%d")
    now_iso = datetime.now(TZ_TW).isoformat(timespec="seconds")

    # Load existing auto_themes.json to preserve historical discoveries incrementally
    prev_data = {}
    if AUTO_THEMES_PATH.exists():
        try:
            prev_data = json.loads(AUTO_THEMES_PATH.read_text(encoding="utf-8"))
        except Exception:
            prev_data = {}
    existing_by_id = {t["id"]: t for t in prev_data.get("themes", []) if isinstance(t, dict) and t.get("id")}
    prev_builtin_adds = prev_data.get("builtin_additions") if isinstance(prev_data.get("builtin_additions"), dict) else {}
    prev_member_updates = list(prev_data.get("recent_member_updates", []))
    scan_history = list(prev_data.get("scan_history", []))

    print("1) Collecting live Taiwan financial news...")
    articles, sources_ok = collect_news()
    print(f"   Collected {len(articles)} unique articles from {sources_ok}")

    # Pre-extract verified codes, headline-anchored companies, and matched theme IDs (for M x N & cross-theme guards)
    comp_ic = {str(c["c"]): str(c["ic"]) for c in meta.get("companies", [])}
    theme_kw_by_id = {bid: kws for bid, kws in BUILTIN_KEYWORDS.items()}
    theme_base_map = {t["id"]: {m["code"] for m in t.get("members", [])} for t in meta.get("builtin_themes", [])}
    for s in EMERGING_RADAR:
        theme_kw_by_id[s["id"]] = s["title_keywords"]
        theme_base_map[s["id"]] = {m["code"] for m in s.get("seeds", [])}
    for a in articles:
        a["_clean_title"] = clean_headline_for_matching(a["title"])
        a["_t_low"] = a["title"].lower()
        a["_full_low"] = (a["title"] + " " + a["body"]).lower()
        a["_codes"] = extract_verified_codes(a, code_set, name_to_code, name_regex)
        a["_title_codes"] = extract_title_codes(a, code_set, code_to_name, name_to_code, name_regex)
        a["_open_codes"] = extract_all_codes_for_open_mining(a, code_set, name_to_code, name_regex)
        a["_matched_tids"] = {
            tid for tid, kws in theme_kw_by_id.items() if any(kw_in_text(kw, a["title"], a["_t_low"]) for kw in kws)
        }
        a["_theme_base_map"] = theme_base_map

    # Track hot built-in themes AND auto-detect company pivots / citations for ALL 15 built-in themes!
    builtin_by_id = {t["id"]: t for t in meta.get("builtin_themes", [])}
    builtin_additions = {}
    all_new_member_events = []
    hot_builtin = []
    for bid, kws in BUILTIN_KEYWORDS.items():
        bt = builtin_by_id.get(bid)
        if not bt:
            continue
        hits = [
            a for a in articles
            if not MARKET_WRAP_NOISE_RE.search(a["title"])
            and any(kw_in_text(kw, a["title"], a["_t_low"]) for kw in kws)
        ]
        hits.sort(key=lambda x: x["date"], reverse=True)
        if hits:
            hot_builtin.append(
                {
                    "id": bid,
                    "name": bt["name"],
                    "hits": len(hits),
                    "latestTitle": hits[0]["title"],
                    "latestUrl": hits[0]["url"],
                    "latestDate": hits[0]["date"],
                }
            )
        base_codes = {m["code"] for m in bt.get("members", [])}
        updated_adds, evs = discover_member_additions(
            bid,
            bt["name"],
            hits,
            base_codes,
            prev_builtin_adds.get(bid, []),
            comp_ic,
            code_set,
            code_to_name,
            today_str,
            max_auto=6,
        )
        if updated_adds:
            builtin_additions[bid] = updated_adds
        all_new_member_events.extend(evs)
    hot_builtin.sort(key=lambda x: x["hits"], reverse=True)

    added_names = []
    updated_names = []

    # ── Layer 1: Curated Emerging Theme Radar ────────────────────
    print("2) Running Layer-1 Emerging Theme Radar (24 next-wave themes)...")
    radar_all_kws = []
    for spec in EMERGING_RADAR:
        radar_all_kws.extend(spec["title_keywords"])
        radar_all_kws.extend(spec["body_keywords"])
        excl = spec.get("exclude_title_keywords") or []

        def _ok_article(a):
            if MARKET_WRAP_NOISE_RE.search(a["title"]):
                return False
            if excl and any(kw_in_text(ek, a["title"], a["_t_low"]) for ek in excl):
                return False
            return True

        title_hits = [
            a for a in articles
            if _ok_article(a) and any(kw_in_text(kw, a["title"], a["_t_low"]) for kw in spec["title_keywords"])
        ]
        signal_title_hits = [a for a in title_hits if THEME_SIGNAL_RE.search(a["title"])]
        body_hits = [
            a for a in articles
            if _ok_article(a) and any(kw_in_text(kw, a["title"] + " " + a["body"], a["_full_low"]) for kw in spec["body_keywords"])
        ]
        # Union preserving title_hits priority
        hit_urls = set()
        hits = []
        for a in signal_title_hits + title_hits + body_hits:
            if a["url"] not in hit_urls:
                hit_urls.add(a["url"])
                hits.append(a)

        # High-precision Activation Gate:
        # >= 1 theme-signal title hit OR >= 2 direct title hits!
        if len(signal_title_hits) >= 1 or len(title_hits) >= 2:
            hits.sort(key=lambda x: x["date"], reverse=True)
            title_hits.sort(key=lambda x: x["date"], reverse=True)

            # Verified core seeds + high-precision title-anchored pivot/citation member enrichment
            seed_members = [dict(m) for m in spec["seeds"] if m["code"] in code_set]
            seed_codes = {m["code"] for m in seed_members}
            prev_t = existing_by_id.get(spec["id"])
            prev_auto = [m for m in (prev_t.get("members", []) if prev_t else []) if m.get("autoAdded")]
            auto_adds, evs = discover_member_additions(
                spec["id"],
                spec["name"],
                title_hits,
                seed_codes,
                prev_auto,
                comp_ic,
                code_set,
                code_to_name,
                today_str,
                max_auto=5,
            )
            all_new_member_events.extend(evs)

            # Mark seed members that were also explicitly mentioned in today's headlines
            title_mentioned = set()
            for a in title_hits:
                title_mentioned.update(a["_title_codes"])
            for m in seed_members:
                if m["code"] in title_mentioned:
                    m["mentionedInNews"] = True
            members = seed_members + auto_adds

            top_articles = [
                {"title": a["title"], "url": a["url"], "sourceName": a["sourceName"], "date": a["date"]}
                for a in hits[:5]
            ]
            lead = top_articles[0]
            if prev_t:
                prev_t["lastSeenAt"] = today_str
                prev_t["hitCount"] = len(hits)
                prev_t["source"] = {"title": lead["title"], "url": lead["url"], "sourceName": lead["sourceName"]}
                prev_t["articles"] = top_articles
                prev_t["members"] = members
                updated_names.append(spec["name"])
            else:
                existing_by_id[spec["id"]] = {
                    "id": spec["id"],
                    "name": spec["name"],
                    "category": spec["category"],
                    "tagline": spec["tagline"],
                    "description": spec["description"],
                    "autoDiscovered": True,
                    "discoveryMode": "radar",
                    "discoveredAt": today_str,
                    "lastSeenAt": today_str,
                    "hitCount": len(hits),
                    "source": {"title": lead["title"], "url": lead["url"], "sourceName": lead["sourceName"]},
                    "articles": top_articles,
                    "members": members,
                }
                added_names.append(spec["name"])

    # ── Layer 2: Open-Domain Concept Phrase Miner (Unforeseen Themes) ──
    print("3) Running Layer-2 Open-Domain Concept Miner...")
    phrase_buckets = {}
    concept_re = re.compile(r"([\u4e00-\u9fffA-Za-z0-9·\-]{2,10})(?:概念股|供應鏈|受惠股|題材股)")
    for a in articles:
        for m in concept_re.finditer(a["title"]):
            phrase = normalize_mined_phrase(m.group(1))
            if not (2 <= len(phrase) <= 8):
                continue
            if phrase in OPEN_MINER_STOPWORDS or phrase.upper() in OPEN_MINER_STOPWORDS:
                continue
            if not re.search(r"[\u4e00-\u9fff]{2,}", phrase):
                continue
            if is_covered_by_existing(phrase, radar_all_kws):
                continue
            phrase_buckets.setdefault(phrase, []).append(a)

    for phrase, hits in phrase_buckets.items():
        # Dedupe articles
        uniq = []
        seen_u = set()
        for a in hits:
            if a["url"] not in seen_u:
                seen_u.add(a["url"])
                uniq.append(a)
        if len(uniq) < 2:
            continue
        # Require >= 3 verified TWSE/TPEx stocks across matching articles
        code_counts = {}
        for a in uniq:
            for c in a["_open_codes"]:
                code_counts[c] = code_counts.get(c, 0) + 1
        top_codes = [c for c, _ in sorted(code_counts.items(), key=lambda kv: kv[1], reverse=True)][:12]
        if len(top_codes) < 3:
            continue

        tid = slug_id(phrase)
        uniq.sort(key=lambda x: x["date"], reverse=True)
        top_articles = [
            {"title": a["title"], "url": a["url"], "sourceName": a["sourceName"], "date": a["date"]}
            for a in uniq[:5]
        ]
        lead = top_articles[0]
        if tid in existing_by_id:
            t = existing_by_id[tid]
            t["lastSeenAt"] = today_str
            t["hitCount"] = len(uniq)
            t["source"] = {"title": lead["title"], "url": lead["url"], "sourceName": lead["sourceName"]}
            t["articles"] = top_articles
            ex_codes = {m["code"] for m in t.get("members", [])}
            for c in top_codes:
                if c not in ex_codes and len(t["members"]) < 14:
                    t["members"].append({"code": c, "stage": "新聞點名", "role": f"財經新聞提及之{phrase}相關股", "mentionedInNews": True})
            updated_names.append(phrase)
        else:
            existing_by_id[tid] = {
                "id": tid,
                "name": phrase,
                "category": "新聞自動發現",
                "tagline": f"財經新聞自動發掘之新興市場題材（近 7 日 {len(uniq)} 篇報導）",
                "description": f"每日自動掃描台股財經新聞時發現「{phrase}」題材升溫，以下成分股為自動萃取並經上市櫃 2,005 檔主檔核對之真實股號，可隨時於頁面上自行增刪調整。",
                "autoDiscovered": True,
                "discoveryMode": "open_mining",
                "discoveredAt": today_str,
                "lastSeenAt": today_str,
                "hitCount": len(uniq),
                "source": {"title": lead["title"], "url": lead["url"], "sourceName": lead["sourceName"]},
                "articles": top_articles,
                "members": [
                    {"code": c, "stage": "新聞點名", "role": f"財經新聞提及之{phrase}相關股", "mentionedInNews": True}
                    for c in top_codes
                ],
            }
            added_names.append(phrase)

    # Sort persisted auto themes: newest lastSeenAt first, then hitCount desc
    themes_out = sorted(
        existing_by_id.values(),
        key=lambda t: (t.get("lastSeenAt", ""), t.get("hitCount", 0)),
        reverse=True,
    )

    # Merge recent_member_updates (keep latest 25 deduped by themeId+code)
    merged_updates = list(all_new_member_events) + prev_member_updates
    dedup_updates = []
    seen_ev = set()
    for ev in merged_updates:
        k = (ev.get("themeId"), ev.get("code"))
        if k in seen_ev:
            continue
        seen_ev.add(k)
        dedup_updates.append(ev)
        if len(dedup_updates) >= 25:
            break

    # Update 14-day scan history (merge same-day added list so later daily runs keep today's discoveries visible!)
    prev_today = next((h for h in scan_history if h.get("date") == today_str), None)
    merged_added = list(prev_today.get("added", [])) if prev_today else []
    for nm in added_names:
        if nm not in merged_added:
            merged_added.append(nm)
    merged_mem = list(prev_today.get("membersAdded", [])) if prev_today else []
    for ev in all_new_member_events:
        lbl = f"{ev['code']} {ev['companyName']}→{ev['themeName']}"
        if lbl not in merged_mem:
            merged_mem.append(lbl)
    merged_updated = [nm for nm in updated_names if nm not in merged_added]
    scan_entry = {
        "date": today_str,
        "ranAt": now_iso,
        "articles": len(articles),
        "added": merged_added,
        "updated": merged_updated,
        "membersAdded": merged_mem,
    }
    scan_history = [h for h in scan_history if h.get("date") != today_str]
    scan_history.insert(0, scan_entry)
    scan_history = scan_history[:14]

    out_payload = {
        "updated_at": now_iso,
        "last_scan_date": today_str,
        "articles_scanned": len(articles),
        "sources_used": sources_ok,
        "themes": themes_out,
        "builtin_additions": builtin_additions,
        "recent_member_updates": dedup_updates,
        "hot_builtin": hot_builtin[:10],
        "scan_history": scan_history,
    }

    AUTO_THEMES_PATH.write_text(json.dumps(out_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    total_builtin_adds = sum(len(v) for v in builtin_additions.values())
    print(f"4) Wrote {AUTO_THEMES_PATH} ({AUTO_THEMES_PATH.stat().st_size // 1024} KB)")
    print(
        f"   Auto themes: {len(themes_out)} | Builtin auto-members: {total_builtin_adds} | "
        f"New member events today: {len(all_new_member_events)}"
    )
    print("   Top hot built-in themes:", [(x["name"], x["hits"]) for x in hot_builtin[:6]])


if __name__ == "__main__":
    main()
