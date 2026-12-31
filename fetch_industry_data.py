#!/usr/bin/env python3
"""
Fetch full Taiwan listed (TWSE) + OTC (TPEx) industry map, 15 built-in themes,
latest financial snapshots (6 industry types), and 20-day post-market
institutional flow (三大法人買賣超) into industry/data/.

Designed to run incrementally in GitHub Actions daily post-market (~5s/day)
and backfill 20 trading days cleanly on initial bootstrap.
"""
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

BASE_DIR = pathlib.Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "industry" / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

COMPANIES_OUT = DATA_DIR / "meta_companies.json"
FLOW_OUT = DATA_DIR / "flow_20d.json"

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)
TZ_TW = timezone(timedelta(hours=8))

INDUSTRIES = {
    "01": {"name": "水泥工業", "cluster": "傳產製造", "desc": "水泥與預拌混凝土，營建景氣的原料端"},
    "02": {"name": "食品工業", "cluster": "生活服務", "desc": "食品飲料製造，從統一、味全到鮮活果汁"},
    "03": {"name": "塑膠工業", "cluster": "傳產製造", "desc": "塑化原料與塑膠製品，台塑四寶是主體"},
    "04": {"name": "紡織纖維", "cluster": "傳產製造", "desc": "紗線、布料到成衣代工的紡織供應鏈"},
    "05": {"name": "電機機械", "cluster": "傳產製造", "desc": "重電、工具機、自動化設備與機械零組件"},
    "06": {"name": "電器電纜", "cluster": "傳產製造", "desc": "電線電纜與家電，華新、大亞、聲寶在此"},
    "08": {"name": "玻璃陶瓷", "cluster": "傳產製造", "desc": "玻璃、磁磚與衛浴陶瓷，家數最少的類別之一"},
    "09": {"name": "造紙工業", "cluster": "傳產製造", "desc": "紙漿、工業用紙與家用紙品"},
    "10": {"name": "鋼鐵工業", "cluster": "傳產製造", "desc": "鋼鐵冶煉與加工，中鋼為龍頭"},
    "11": {"name": "橡膠工業", "cluster": "傳產製造", "desc": "輪胎與橡膠製品，正新、建大在此"},
    "12": {"name": "汽車工業", "cluster": "傳產製造", "desc": "整車與汽車零組件，東陽、堤維西等 AM 廠"},
    "14": {"name": "建材營造", "cluster": "金融·地產·運輸", "desc": "建設公司與營造廠，房市景氣的直接反映"},
    "15": {"name": "航運業", "cluster": "金融·地產·運輸", "desc": "貨櫃、散裝、航空與物流，長榮、陽明在此"},
    "16": {"name": "觀光餐旅", "cluster": "生活服務", "desc": "飯店、餐飲與旅行社，晶華、雄獅在此"},
    "17": {"name": "金融保險業", "cluster": "金融·地產·運輸", "desc": "金控、銀行、保險與證券，資本額最大的類別"},
    "18": {"name": "貿易百貨", "cluster": "金融·地產·運輸", "desc": "百貨、超商與貿易商，統一超、遠百在此"},
    "20": {"name": "其他業", "cluster": "金融·地產·運輸", "desc": "無法歸入既有類別的公司，組成最雜"},
    "21": {"name": "化學工業", "cluster": "傳產製造", "desc": "特用化學、肥料、油漆與化學原料"},
    "22": {"name": "生技醫療業", "cluster": "生活服務", "desc": "製藥、醫材與生技新藥，家數多、規模小"},
    "23": {"name": "油電燃氣業", "cluster": "傳產製造", "desc": "煉油、瓦斯與汽電共生，台塑化為龍頭"},
    "24": {"name": "半導體業", "cluster": "電子科技", "desc": "IC 設計、晶圓代工、封測與設備，台積電在此"},
    "25": {"name": "電腦及週邊設備業", "cluster": "電子科技", "desc": "筆電、伺服器、主機板與品牌廠，鴻海系以外的主力"},
    "26": {"name": "光電業", "cluster": "電子科技", "desc": "面板、LED、光學鏡頭與太陽能"},
    "27": {"name": "通信網路業", "cluster": "電子科技", "desc": "電信業者與網通設備，中華電、智邦在此"},
    "28": {"name": "電子零組件業", "cluster": "電子科技", "desc": "被動元件、PCB、連接器、電源，家數最多的類別"},
    "29": {"name": "電子通路業", "cluster": "電子科技", "desc": "IC 通路與電子產品經銷，聯強、文曄在此"},
    "30": {"name": "資訊服務業", "cluster": "電子科技", "desc": "軟體、系統整合與遊戲研發"},
    "31": {"name": "其他電子業", "cluster": "電子科技", "desc": "電子代工與設備，鴻海、漢唐在此"},
    "32": {"name": "文化創意業", "cluster": "生活服務", "desc": "遊戲、出版、影視與文創通路，鈊象、誠品生活在此"},
    "33": {"name": "農業科技業", "cluster": "生活服務", "desc": "農產、飼料與農業生技，僅上櫃有掛牌"},
    "35": {"name": "綠能環保業", "cluster": "傳產製造", "desc": "再生能源、儲能與環保工程，2024 年新增類別"},
    "36": {"name": "數位雲端業", "cluster": "電子科技", "desc": "雲端服務、電商平台與數位支付，2024 年新增類別"},
    "37": {"name": "運動休閒業", "cluster": "生活服務", "desc": "健身器材、自行車與運動用品，2024 年新增類別"},
    "38": {"name": "居家生活業", "cluster": "生活服務", "desc": "家具、家飾與生活用品通路，2024 年新增類別"},
    "91": {"name": "存託憑證", "cluster": "金融·地產·運輸", "desc": "外國企業在台發行的 TDR"},
}


def _m(code, stage, role):
    return {"code": code, "stage": stage, "role": role}


BUILTIN_THEMES = [
    {
        "id": "optical-communication",
        "name": "光通訊",
        "category": "AI 基礎建設",
        "tagline": "AI 資料中心用光傳資料：雷射、光模組、光纖連接",
        "description": "AI 資料中心對 800G 以上高速光模組的需求，是這一輪光通訊行情的主要驅動。供應鏈從上游雷射磊晶與晶粒、中游光主動與被動元件，到下游光收發模組組裝與光纖連接。",
        "source": {"title": "光通訊概念股有哪些？光收發模組與 VCSEL 20 檔名單", "url": "https://finlab.finance/stocks/themes/optical-communication", "sourceName": "FinLab"},
        "members": [
            _m("3081", "雷射磊晶", "III-V 族化合物半導體磊晶片"),
            _m("2455", "雷射磊晶", "砷化鎵／磷化銦磊晶片"),
            _m("3105", "雷射磊晶", "化合物半導體晶圓代工"),
            _m("4991", "雷射磊晶", "磊晶與光通訊元件"),
            _m("3234", "雷射元件", "雷射主動元件與光電零組件占 ~95%，InP 連續波雷射代工"),
            _m("4979", "光收發模組", "光引擎與光收發模組"),
            _m("4977", "光收發模組", "光收發模組占營收 ~97%（400G/800G 約六成）"),
            _m("3450", "光收發模組", "雷射元件封裝與光模組（控股興櫃小金雞源傑科技 7917 過半股權）"),
            _m("6426", "光學濾光片", "DWDM 與 1.6T 光通訊薄膜濾光片（占營收 99.8%）"),
            _m("3363", "光纖連接", "光纖陣列與封裝元件"),
            _m("3163", "光纖連接", "光纖陣列與被動元件"),
            _m("6442", "光纖連接", "光通訊連接與模組"),
            _m("4903", "光纖光纜", "光纖光纜與光通訊基礎建設"),
            _m("7717", "光纖連接", "光纖被動元件"),
            _m("6526", "光通訊 IC", "網通與光通訊晶片"),
        ],
    },
    {
        "id": "silicon-photonics",
        "name": "矽光子 · CPO",
        "category": "AI 基礎建設",
        "tagline": "在矽晶片上做光學元件，把光引擎與運算晶片封在一起",
        "description": "矽光子是在矽晶圓上做出波導、調變器與光偵測器；CPO（共同封裝光學）進一步把光引擎與交換器／運算晶片封裝在一起，降低高速傳輸的功耗。",
        "source": {"title": "矽光子概念股名單與龍頭：台積電、聯亞等 16 家台廠分 5 層看", "url": "https://www.pocket.tw/school/articles/7688/", "sourceName": "口袋學堂"},
        "members": [
            _m("3081", "雷射光源", "InP 磊晶與連續波雷射"),
            _m("2455", "雷射光源", "InP／砷化鎵磊晶片"),
            _m("3234", "雷射光源", "CW Laser 連續波雷射與 InP 後段代工"),
            _m("2330", "製造與封裝", "矽光子晶片製造、COUPE 光引擎平台"),
            _m("3711", "製造與封裝", "光引擎與先進封裝"),
            _m("3363", "耦光連接", "光纖陣列單元（FAU）"),
            _m("3163", "耦光連接", "CPO 光纖陣列與光學連接元件"),
            _m("6442", "耦光連接", "高芯數光纖與多芯連接器"),
            _m("3008", "耦光連接", "光纖陣列光學元件"),
            _m("2345", "交換器平台", "800G／1.6T CPO 共同封裝光學交換器"),
            _m("4977", "光模組/ELSFP", "博通 51.2T CPO 與外置雷射光源模組合作夥伴"),
            _m("3450", "光源封裝", "外部雷射光源封裝（控股興櫃小金雞源傑科技 7917，專攻矽基光引擎 SiP OE）"),
            _m("4979", "光模組", "光收發模組"),
            _m("6451", "光源封裝", "鴻海集團光收發模組與 CPO 先進封裝廠（集團持股逾五成）"),
            _m("6830", "檢測設備", "MSS HG 光損定位矽光子檢測設備與分析服務"),
            _m("2317", "🐣 母以子貴", "鴻海集團控股 CPO 封裝廠訊芯-KY(6451) 逾五成"),
        ],
    },
    {
        "id": "ai-server",
        "name": "AI 伺服器",
        "category": "AI 基礎建設",
        "tagline": "整櫃式 AI 伺服器的組裝、交換器、電源與機構件",
        "description": "AI 晶片需要伺服器與整櫃系統承載：組裝廠把 GPU、CPU、記憶體、網路與電源整合成機櫃交付雲端客戶，交換器、電源、滑軌與機殼等零組件同步受惠。",
        "source": {"title": "2026 年 AI 概念股總整理：AI 伺服器、散熱、電源供應鏈", "url": "https://www.pocket.tw/school/articles/6775/", "sourceName": "口袋學堂"},
        "members": [
            _m("2317", "整櫃組裝", "AI 伺服器機櫃組裝"),
            _m("2382", "整櫃組裝", "AI 伺服器組裝"),
            _m("3231", "整櫃組裝", "AI 伺服器組裝"),
            _m("6669", "整櫃組裝", "雲端伺服器"),
            _m("2356", "整櫃組裝", "伺服器組裝"),
            _m("3706", "整櫃組裝", "神雲科技伺服器占集團營收 >91%，北美 CSP AI 液冷機櫃"),
            _m("7711", "整櫃組裝", "AI 伺服器主板與整機系統（AI 占比 60%～80%）"),
            _m("3693", "準系統/機殼", "客製化 AI 伺服器準系統與機殼占 75%～80%"),
            _m("3564", "網安/伺服器", "AI 伺服器占營收 ~22% ＋ 雙相浸沒式液冷"),
            _m("2376", "整櫃組裝", "伺服器與主機板"),
            _m("2345", "網路交換", "資料中心交換器"),
            _m("5274", "關鍵晶片", "全球 AI 伺服器遠端管理晶片 BMC 龍頭"),
            _m("6231", "系統韌體", "伺服器 BIOS 與 OpenBMC 韌體（伺服器/嵌入式占 ~45%）"),
            _m("2308", "電源", "伺服器電源與資料中心方案"),
            _m("2301", "電源", "AI 伺服器電源櫃與 BBU 整合"),
            _m("6409", "電源/UPS", "高功率 On-line UPS 外包與 800V HVDC 電源機架開發"),
            _m("2383", "板材", "高頻高速銅箔基板"),
            _m("6274", "板材", "高速交換器與 AI 伺服器 M8 銅箔基板"),
            _m("6672", "板材", "AI 伺服器 400V/800V 電源材料與特規散熱 CCL"),
            _m("2368", "主機板PCB", "全球 AI 伺服器主板與交換器 PCB 龍頭"),
            _m("2313", "主機板PCB", "AI 伺服器高階多層板與 OAM 加速卡板"),
            _m("4958", "主機板PCB", "高階 AI 伺服器 PCB 與 ABF 載板"),
            _m("3044", "主機板PCB", "AI 伺服器與高階記憶體模組板"),
            _m("3715", "主機板PCB", "高階 AI 伺服器與車用多層板"),
            _m("3665", "高速線束", "GB200/300 高速銅纜 AEC 與電源線束"),
            _m("3533", "高速連接器", "AI 伺服器 CPU Socket 龍頭"),
            _m("3017", "散熱機櫃", "AI 伺服器液冷與機殼散熱整合"),
            _m("2059", "機構件", "伺服器滑軌"),
            _m("6805", "機構件", "伺服器滑軌與液冷快接頭"),
            _m("8210", "機構件", "全球 AI 伺服器機殼龍頭"),
            _m("3013", "機構件", "伺服器機殼"),
            _m("3515", "🐣 母以子貴", "控股 AI 伺服器純度 60~80% 小金雞永擎(7711) 約 50%"),
            _m("2357", "🐣 母以子貴", "直接控股興櫃小金雞台智雲(7735，持股 >74%，主權 AI 算力)，並間接控股華擎(3515)→永擎(7711)"),
            _m("6121", "🐣 母以子貴", "持有伺服器 BBU 備援電池龍頭 AES-KY(6781) 逾 60%"),
            _m("4938", "🐣 轉投資", "2026/02 斥資 12.1 億認購系統電(5309)私募約 9% 成最大單一股東，強攻 AI 伺服器 BBU 與美國製造"),
            _m("5309", "🐣 轉投資", "AI 伺服器 BBU 備援電池廠，掌握加百裕(3323)約兩成股權並獲和碩(4938)入股"),
        ],
    },
    {
        "id": "advanced-packaging",
        "name": "先進封裝 · CoWoS",
        "category": "AI 基礎建設",
        "tagline": "把 GPU 與 HBM 拼在同一底座的封裝產能與設備",
        "description": "CoWoS 決定 AI 晶片能不能量產出貨。供應鏈分技術平台、封測、ABF 載板、濕製程與取放設備、測試介面等層，越靠近平台與產能連動越直接。",
        "source": {"title": "先進封裝概念股有哪些？CoWoS、CoPoS 供應鏈 24 檔", "url": "https://blog.bei-sin.com/stock-knowledge/taiwan-advanced-packaging-concept-stocks-cowos-copos/", "sourceName": "北信股市分析"},
        "members": [
            _m("2330", "技術平台", "CoWoS、SoIC 技術擁有者"),
            _m("3711", "封測", "先進封裝與測試"),
            _m("6239", "封測", "記憶體封測、面板級封裝"),
            _m("3374", "封測", "台積電系先進晶圓級封裝測試"),
            _m("2449", "測試", "AI 晶片測試"),
            _m("6223", "測試介面", "高階 VPC／MEMS 晶圓測試探針卡龍頭"),
            _m("6515", "測試介面", "AI 晶片高頻高速測試座 Socket"),
            _m("6510", "測試介面", "先進製程晶圓測試板與探針卡"),
            _m("2360", "測試設備", "AI GPU／CoWoS 系統級測試（SLT）設備龍頭"),
            _m("7769", "測試設備", "AI 晶片主動溫控分選機（ATC Handler）龍頭"),
            _m("3037", "載板", "ABF 載板"),
            _m("8046", "載板", "ABF 載板"),
            _m("3189", "載板", "IC 載板"),
            _m("3131", "設備", "濕製程清洗蝕刻設備（100% 控股濕製程特化小金雞添鴻科技）"),
            _m("3583", "設備", "濕製程與貼合設備"),
            _m("6187", "設備", "點膠與檢測設備"),
            _m("6640", "設備", "晶粒取放與黏晶設備"),
            _m("2467", "設備", "壓膜與烘烤設備"),
            _m("3580", "設備", "先進封裝電漿蝕刻與濺鍍設備"),
            _m("5443", "設備", "先進封裝研磨與 AOI 檢測設備（直接控股均華 6640 約 56.8%）"),
            _m("8064", "設備", "先進封裝與 FOPLP 雷射搬運自動化設備"),
            _m("7734", "設備", "全球 CoWoS／HBM 封裝除泡與翹曲抑制設備龍頭（前興櫃股王）"),
            _m("7795", "設備", "全球高階 ABF 載板與先進封裝真空壓模設備龍頭（長興小金雞）"),
            _m("6830", "材料分析", "先進製程與 CoWoS 材料分析 MA／FA 龍頭"),
            _m("2404", "無塵室廠務", "台積電先進製程與 CoWoS 無塵室機電統包核心"),
            _m("6139", "無塵室廠務", "半導體與 CoWoS／HBM 無塵室統包（高科技占比 >97%）"),
            _m("5536", "無塵室廠務", "半導體無塵室機電整合（控股朋億* 6613 55.5% → 銳澤 7703 41.5%）"),
            _m("6613", "無塵室廠務", "聖暉*旗下半導體濕製程化學供應龍頭，並控股銳澤(7703) 41.5%"),
            _m("7703", "無塵室廠務", "朋億*控股 41.5% 之高科技廠房氣體二次配工程龍頭，隨先進製程赴美日擴廠"),
            _m("6196", "無塵室廠務", "半導體設備代工與 CoWoS 廠務系統整合"),
            _m("6691", "無塵室廠務", "晶圓廠與先進封裝高科技機電無塵室工程"),
            _m("6667", "無塵室廠務", "高科技廠務供應系統占 ~80%，CoWoS 二次配與綠色製程"),
            _m("1717", "🐣 母以子貴", "控股先進封裝真空壓模龍頭長廣(7795) ＋ 本業先進封裝材料"),
            _m("1303", "🐣 母以子貴", "控股 ABF 載板大廠南電(8046) ＋ 上游電子材料綜效"),
            _m("2303", "🐣 轉投資", "策略持股欣興(3037)／智原(3035) 並切入矽中介層"),
            _m("5483", "🐣 母以子貴", "為先進製程特氣廠台特化(4772)大股東（持股 ~29~30%），並控股環球晶(6488)"),
            _m("7777", "🐣 轉投資", "能率集團創投，早期策略投資長廣(7795)、汎銓(6830)與上品(4770)"),
        ],
    },
    {
        "id": "liquid-cooling",
        "name": "液冷散熱",
        "category": "AI 基礎建設",
        "tagline": "GPU 功耗破千瓦，冷卻液直接接觸發熱元件",
        "description": "AI 伺服器從氣冷轉向液冷：水冷板貼在晶片上，冷卻液經快接頭與分歧管流到 CDU，再透過熱交換器交給機房冷卻水。台廠涵蓋冷板模組、CDU 熱交換、快接頭機櫃、均熱片與風扇四層。",
        "source": {"title": "AI 散熱族群概念股有哪些？奇鋐、雙鴻、台達電供應鏈全指南", "url": "https://www.pocket.tw/school/articles/7940/", "sourceName": "口袋學堂"},
        "members": [
            _m("3017", "冷板模組", "散熱模組與水冷板"),
            _m("3324", "冷板模組", "水冷板、CDU、散熱模組"),
            _m("3483", "冷板模組", "散熱模組"),
            _m("8996", "CDU 熱交換", "板式熱交換器與 CDU"),
            _m("2308", "CDU 熱交換", "電源加散熱全端方案"),
            _m("2301", "CDU 熱交換", "AI 伺服器液冷 CDU 與電源整合方案"),
            _m("6805", "快接頭機櫃", "液冷快接頭"),
            _m("3013", "快接頭機櫃", "液冷機櫃與機殼"),
            _m("3653", "均熱片風扇", "均熱片"),
            _m("2486", "均熱片風扇", "均熱片與導線架"),
            _m("2421", "均熱片風扇", "散熱風扇"),
            _m("6230", "均熱片風扇", "熱導管與散熱模組"),
            _m("6125", "🐣 母以子貴", "旗下興櫃小金雞金運科技主打 2.5MW 液冷 CDU 與資料中心散熱"),
            _m("3691", "🐣 母以子貴", "透過華旭先進(6682，持股 ~34.5%)轉投資興櫃液冷小金雞碩通(7929)，並代理美商 Parker 液冷快接頭"),
            _m("2406", "🐣 母以子貴", "為碩禾(3691)最大法人股東（持股 ~33.8%），間接享有興櫃液冷小金雞碩通(7929)轉型效益"),
        ],
    },
    {
        "id": "asic-ip",
        "name": "ASIC · 矽智財 IP",
        "category": "AI 基礎建設",
        "tagline": "雲端大廠自研晶片的設計服務與設計模組授權",
        "description": "雲端業者自研 AI ASIC，台廠卡在設計服務（把晶片從規格做到量產）與矽智財 IP（高速介面、處理器、嵌入式記憶體等標準模組授權收權利金）兩層。",
        "source": {"title": "2027 台灣 AI 概念股：ASIC、矽智財 IP 與產業鏈解析", "url": "https://www.gliserland.com/2027%e5%8f%b0%e7%81%a3ai%e6%a6%82%e5%bf%b5%e8%82%a1%e6%9c%89%e5%93%aa%e4%ba%9b%ef%bc%9f100%e6%aa%94%e4%bb%a5%e4%b8%8a%e4%ba%ba%e5%b7%a5%e6%99%ba%e6%85%a7%e7%9b%b8%e9%97%9c%e8%82%a1%e7%a5%a8%e4%bb%8b/", "sourceName": "Gliserland"},
        "members": [
            _m("2454", "設計服務", "客製化 AI 晶片與終端 AI"),
            _m("3661", "設計服務", "北美雲端客戶 AI 晶片設計"),
            _m("3443", "設計服務", "先進製程 ASIC 設計到量產"),
            _m("3035", "設計服務", "ASIC 設計服務與 IP"),
            _m("6643", "矽智財 IP", "高速介面 IP"),
            _m("6533", "矽智財 IP", "RISC-V 處理器 IP"),
            _m("3529", "矽智財 IP", "嵌入式非揮發性記憶體 IP"),
            _m("2330", "製造", "先進製程晶圓代工"),
            _m("2303", "🐣 母以子貴", "為智原(3035) 主要大股東（持股約 14%）與封裝代工夥伴"),
        ],
    },
    {
        "id": "memory-hbm",
        "name": "記憶體 · HBM",
        "category": "AI 基礎建設",
        "tagline": "HBM 排擠產能，DRAM 與 NAND 供給跟著吃緊",
        "description": "HBM 本體由海外三大原廠生產，台股多半是「被 HBM 帶動」：原廠產能優先排給 HBM，一般 DRAM 與利基型記憶體供給變少，帶動南亞科、華邦電等原廠與模組、控制 IC、封測廠。",
        "source": {"title": "記憶體概念股有哪些？原廠、控制 IC、模組、封測四層台股一次看", "url": "https://www.bnext.com.tw/article/93187/memory-concept-stocks-dram-nand-taiwan-2027", "sourceName": "數位時代"},
        "members": [
            _m("2408", "原廠", "DRAM 原廠（旗下興櫃小金雞補丁科 7947 專攻 HBM／3D 堆疊客製記憶體 IC）"),
            _m("2344", "原廠", "客製化記憶體與 Flash"),
            _m("2337", "原廠", "NOR Flash 與 ROM"),
            _m("6770", "原廠", "記憶體晶圓代工"),
            _m("3006", "利基設計", "利基型 DRAM 設計"),
            _m("5351", "利基設計", "利基型 DRAM 設計"),
            _m("8299", "控制與模組", "NAND 控制晶片與 SSD"),
            _m("3260", "控制與模組", "DRAM 模組與 SSD"),
            _m("4967", "控制與模組", "記憶體模組"),
            _m("5289", "控制與模組", "工業級記憶體模組"),
            _m("6239", "封測", "記憶體封裝測試"),
        ],
    },
    {
        "id": "leo-satellite",
        "name": "低軌衛星",
        "category": "太空與國防",
        "tagline": "衛星本體元件、太空用電路板與地面接收終端",
        "description": "低軌衛星主打低延遲、高頻寬與全球覆蓋。台廠優勢在可量產、可認證的硬體節點：射頻微波元件、高頻 PCB 與板材、星間光通訊、地面站與用戶終端。",
        "source": {"title": "低軌衛星概念股有哪些？華通、敬鵬、昇達科 4 大供應鏈一次看", "url": "https://www.bnext.com.tw/article/93249/leo-satellite-concept-stocks-spacex-starmind-taiwan", "sourceName": "數位時代"},
        "members": [
            _m("3491", "射頻微波", "微波與毫米波通訊元件"),
            _m("3105", "射頻微波", "低軌衛星 GaAs／GaN 射頻功率放大器晶圓代工"),
            _m("2455", "射頻微波", "低軌衛星與微波通訊 GaAs／InP 磊晶片"),
            _m("6284", "射頻微波", "高頻天線與一體成型電感打入美系低軌衛星供應鏈"),
            _m("2313", "衛星板材", "低軌衛星 PCB"),
            _m("2367", "衛星板材", "衛星與地面設備 PCB"),
            _m("2355", "衛星板材", "低軌衛星用 PCB"),
            _m("2383", "衛星板材", "高頻銅箔基板 CCL"),
            _m("7717", "星間光通訊", "衛星雷射通訊光纖元件"),
            _m("6285", "地面終端", "用戶終端與地面站天線"),
            _m("2314", "地面終端", "低軌衛星收發機與地面接收設備"),
            _m("4916", "地面終端", "美系低軌衛星地面設備與航太模組代工"),
            _m("3138", "地面終端", "陣列天線"),
            _m("2485", "地面終端", "地面接收 LNB 與微波模組"),
            _m("6190", "地面終端", "終端電源線"),
            _m("5243", "衛星機構件", "鴻海集團旗下，切入美系低軌衛星地面設備機構件"),
            _m("2412", "通訊服務", "衛星通訊服務"),
            _m("3023", "🐣 母以子貴", "旗下興櫃小金雞睿信電子專攻低軌衛星通訊、航太與國防高階線束"),
            _m("2317", "🐣 母以子貴", "鴻海集團布局低軌衛星零組件、乙盛-KY(5243) 與地面設備"),
            _m("5543", "🐣 母以子貴", "透過桓鼎能源控股興櫃電池小金雞佐茂(7854，持股 23.14%)，切入低軌衛星與無人機電源"),
        ],
    },
    {
        "id": "drone",
        "name": "無人機 · 軍工",
        "category": "太空與國防",
        "tagline": "國防採購、非紅供應鏈與出口量產",
        "description": "無人機題材由國軍採購、政府產業政策與海外「非紅供應鏈」訂單推動。台廠分整機製造、航太機體與維修、光學影像與通訊零組件。",
        "source": {"title": "無人機概念股有哪些？20 檔供應鏈與營收占比", "url": "https://stock-news.bei-sin.com/stock-list/drone-concept-stocks-taiwan-supply-chain/", "sourceName": "北信股市分析"},
        "members": [
            _m("8033", "整機", "軍用與 FPV 無人機整機"),
            _m("3718", "整機", "監偵型與微型無人機（子公司）"),
            _m("6418", "整機", "訓練用無人機"),
            _m("5314", "整機", "奪國防部 2.47 億無人機標案，切入反無人機／無人艇並控股詠昇(6418) ~25%"),
            _m("2634", "航太機體", "航太製造與系統整合"),
            _m("2645", "航太機體", "無人機製造與航太維修"),
            _m("2630", "航太機體", "複材機體與後勤維修"),
            _m("4916", "軍工航太", "美系軍工航太與無人機系統代工"),
            _m("1504", "動力系統", "開發高功率無人機馬達動力系統，跨足軍工與無人載具"),
            _m("3019", "光學通訊", "光學鏡頭與偵察影像"),
            _m("2374", "光學通訊", "影像模組"),
            _m("5222", "光學通訊", "射頻與微波通訊元件"),
            _m("3023", "🐣 母以子貴", "旗下興櫃小金雞睿信電子專攻國防陸海空載具與航太高階線束"),
            _m("1536", "🐣 轉投資", "攜手格斯科技等組無人載具非紅供應鏈聯盟，跨足無人機業務"),
            _m("1316", "🐣 母以子貴", "上曜集團母公司，聯手旗下世紀*(5314)跨足 AI 無人機／無人艇並入股詠昇(6418)"),
            _m("3005", "🐣 轉投資", "聯華神通集團強固電腦大廠，斥資 1.5 億持股未上市軍用無人機廠神耀科技 ~17%"),
            _m("3706", "🐣 轉投資", "聯華神通集團成員，策略持股並出任未上市軍用無人機廠神耀科技董事"),
            _m("1229", "🐣 母以子貴", "聯華神通集團投控核心，旗下神通資科主導未上市軍用無人機標案廠神耀科技"),
            _m("5543", "🐣 母以子貴", "透過桓鼎能源控股興櫃電池小金雞佐茂(7854，持股 23.14%)，切入無人機與衛星電源"),
        ],
    },
    {
        "id": "robot",
        "name": "機器人 · 實體 AI",
        "category": "實體 AI",
        "tagline": "AI 從雲端走向工廠：關節、視覺、協作與人形機器人",
        "description": "機器人供應鏈分上游關鍵零組件（減速機、伺服馬達、線性傳動、關節晶片）、中游 AI 視覺與安全控制器、下游協作與人形機器人整機。",
        "source": {"title": "2026 機器人概念股攻略：龍頭清單與供應鏈整理", "url": "https://news.tvbs.com.tw/money/3196926", "sourceName": "TVBS 新聞"},
        "members": [
            _m("2049", "關鍵零組件", "滾珠螺桿、線性滑軌、關節模組"),
            _m("4583", "關鍵零組件", "行星減速機"),
            _m("4571", "關鍵零組件", "機器人諧波減速機與精密傳動齒輪"),
            _m("1597", "關鍵零組件", "微型線性滑軌"),
            _m("4540", "關鍵零組件", "滾珠螺桿與線性滑軌傳動元件"),
            _m("1590", "關鍵零組件", "工業自動化氣動元件與線性滑軌龍頭"),
            _m("4576", "關鍵零組件", "驅動器與馬達"),
            _m("4590", "關鍵零組件", "機器狗與關節動力模組"),
            _m("2464", "關鍵零組件", "諧波減速機（盟英）與半導體自動化"),
            _m("6907", "關鍵零組件", "人形機器人關節／靈巧手 MCU"),
            _m("7750", "視覺與整合", "CNC 運動控制小腦與機械手臂"),
            _m("8234", "視覺與整合", "功能安全控制器（創博）"),
            _m("6166", "視覺與整合", "邊緣 AI 控制平台與 AMR"),
            _m("6215", "視覺與整合", "機器人系統整合與數據採集"),
            _m("2359", "視覺與整合", "3D 機器視覺與 AI 感知"),
            _m("2374", "視覺與整合", "3D 雙目視覺模組與近接感測"),
            _m("4585", "整機", "內建視覺協作與輪式人形機器人"),
            _m("1536", "關鍵零組件", "減速齒輪與傳動件"),
            _m("2233", "關鍵零組件", "開發人形機器人關節模組與微型諧波減速機，打入北美供應鏈"),
            _m("1504", "關鍵零組件", "機器人關節伺服馬達與精密驅動模組"),
            _m("2317", "整機", "機器人組裝與 AMR"),
            _m("2354", "整機", "機構件與量產組裝"),
            _m("6125", "視覺與整合", "智慧物流與 AMR 整合"),
            _m("2308", "視覺與整合", "工業自動化與馬達驅動"),
            _m("2395", "視覺與整合", "邊緣 AI 控制器"),
            _m("6188", "🐣 母以子貴", "直接持有協作與人形機器人小金雞達明(4585) 約 66.7% 股權"),
            _m("2382", "🐣 母以子貴", "廣達集團持有廣明(6188) ~30%，間接控股達明機器人(4585)"),
            _m("5392", "🐣 母以子貴", "旗下興櫃規劃小金雞毅金精密（協作手臂齒輪箱）＋轉投資美廠 Mantis Robotics"),
            _m("2250", "🐣 轉投資", "能率集團機器人精密齒輪與減速機聯盟成員"),
            _m("3515", "🐣 母以子貴", "旗下興櫃小金雞東擎(7710) 攻機器人載具與強固邊緣 AIoT"),
            _m("2376", "🐣 母以子貴", "旗下興櫃小金雞技宸(7939) 攻工業機器人／AMR 與 AOI 視覺"),
            _m("7777", "🐣 轉投資", "能率集團創投，策略投資美國人形機器人 Agility Robotics 與 AI 視覺鑫蘊林科"),
        ],
    },
    {
        "id": "edge-ai",
        "name": "邊緣 AI",
        "category": "實體 AI",
        "tagline": "AI 運算搬到設備端：工業電腦與邊緣控制器",
        "description": "邊緣 AI 把推論部署在接近資料來源的設備，而不是全送回雲端。台灣工業電腦聚落完整，從邊緣運算主機、強固型電腦到工業記憶體與感測。",
        "source": {"title": "Agentic AI 大火紅，邊緣商機爆發台廠串聯聚落", "url": "https://inews.setn.com/news/1957488", "sourceName": "三立 iNEWS"},
        "members": [
            _m("2395", "邊緣運算", "工業電腦與邊緣 AI 平台"),
            _m("6166", "邊緣運算", "嵌入式系統與 Edge AI"),
            _m("6414", "邊緣運算", "工業電腦與系統整合"),
            _m("8234", "邊緣運算", "工業電腦與智慧自動化"),
            _m("6922", "邊緣運算", "強固型邊緣 AI 電腦"),
            _m("3088", "邊緣運算", "工業電腦"),
            _m("3022", "邊緣運算", "工業電腦"),
            _m("8050", "邊緣運算", "工業電腦、網安設備與邊緣 AI 系統"),
            _m("2397", "邊緣運算", "佳世達集團工業電腦與邊緣 AI，並控股其陽(3564) 51.3%"),
            _m("2454", "晶片", "終端 AI 晶片"),
            _m("5289", "周邊", "工業級記憶體模組"),
            _m("2357", "終端", "AI PC 與工作站"),
            _m("3515", "🐣 母以子貴", "旗下興櫃小金雞東擎(7710) 強固型邊緣 AIoT 平台"),
            _m("2376", "🐣 母以子貴", "旗下興櫃小金雞技宸(7939) 邊緣 AI 與智慧製造"),
            _m("2352", "🐣 母以子貴", "大艦隊控股友通(2397) 45.1%／其陽(3564)／邁達特(6112)／振樺電(8114)"),
            _m("2374", "🐣 母以子貴", "直接持有興櫃小金雞禾蒼科技(7919) 29.79%（集團 ~40%），攻 Edge AI／VLM 車載安控"),
        ],
    },
    {
        "id": "ipc",
        "name": "IPC · 工業電腦",
        "category": "實體 AI",
        "tagline": "純工業電腦聚落：強固邊緣運算、工業自動化、網安與 POS 系統",
        "description": "專注台灣純工業電腦（IPC）核心供應鏈，涵蓋嵌入式主機、強固型電腦、工業自動化控制、OT 網安硬體與智慧零售 POS，排除跨題材大型消費電子與晶片權值股，精準反映工業電腦族群資金輪動。",
        "source": {"title": "邊緣 AI 與智慧製造驅動台灣 IPC 工業電腦聚落升級", "url": "https://inews.setn.com/news/1957488", "sourceName": "三立 iNEWS"},
        "members": [
            _m("2395", "IPC 龍頭", "全球工業電腦龍頭、邊緣 AI 與工業物聯網平台"),
            _m("6414", "IPC 龍頭", "鴻海集團工業電腦龍頭、智慧製造與雲端整合"),
            _m("6166", "邊緣 IPC", "嵌入式運算、邊緣 AI 與機器人控制器"),
            _m("8050", "邊緣 IPC", "工業電腦、網安設備與邊緣 AI 系統"),
            _m("8234", "自動化 IPC", "工業電腦、工業自動化與機器人控制平台"),
            _m("6579", "邊緣 IPC", "華碩集團工業電腦與邊緣 AI 系統"),
            _m("6245", "網安 IPC", "網安硬體與邊緣運算 IPC 龍頭"),
            _m("6922", "強固 IPC", "強固型無風扇邊緣 AI 電腦與車載運算"),
            _m("3416", "強固 IPC", "強固型平板與軍工／倉儲工業電腦"),
            _m("3022", "邊緣 IPC", "工業電腦、網通與醫療 IPC"),
            _m("3479", "醫療/零售 IPC", "仁寶集團工業電腦、醫療與智慧零售 IPC"),
            _m("3088", "自動化 IPC", "工業電腦與智慧交通／工廠自動化"),
            _m("2397", "邊緣 IPC", "佳世達集團工業電腦與嵌入式系統"),
            _m("3005", "強固 IPC", "強固型軍工／警用電腦與邊緣運算"),
            _m("8114", "POS/測試 IPC", "POS、KIOSK 與半導體測試工業電腦"),
            _m("6206", "POS IPC", "POS 端點銷售系統與工業電腦"),
            _m("5258", "支付 IPC", "金融支付終端與嵌入式 IPC"),
            _m("6416", "網安 IPC", "樺漢集團網安工業電腦與 OT 資安"),
            _m("3564", "網安 IPC", "友通集團網安與邊緣運算伺服器 IPC"),
            _m("5474", "影像 IPC", "影音擷取與邊緣 AI 影像運算平台"),
            _m("3594", "邊緣 IPC", "工業電腦與邊緣 AIoT 應用平台"),
            _m("3577", "自動化 IPC", "工業自動化控制器 PAC 與 IIoT 模組"),
            _m("8076", "POS IPC", "POS、工業電腦與終端系統"),
            _m("6160", "強固 IPC", "工業用強固行動電腦與自動辨識終端"),
        ],
    },
    {
        "id": "power-grid",
        "name": "重電 · 電網儲能",
        "category": "能源與車用",
        "tagline": "強韌電網、AI 用電與美國變壓器缺貨",
        "description": "台電十年強韌電網計畫、AI 資料中心與半導體擴廠用電、美國電力變壓器交期拉長，三股需求推升重電四雄與線纜、儲能供應鏈。",
        "source": {"title": "重電概念股有哪些？重電四雄、線纜八雄與強韌電網", "url": "https://stock-news.bei-sin.com/stock-list/taiwan-heavy-electric-concept-stocks-power-grid/", "sourceName": "北信股市分析"},
        "members": [
            _m("1519", "重電設備", "大型變壓器，外銷美國"),
            _m("1503", "重電設備", "變壓器與電廠統包"),
            _m("1513", "重電設備", "GIS 氣體絕緣開關"),
            _m("1514", "重電設備", "配電盤與科技廠電力設備"),
            _m("1504", "重電設備", "馬達與電力設備"),
            _m("2371", "重電設備", "變壓器與智慧電網"),
            _m("1609", "線纜儲能", "電線電纜、太陽能與儲能"),
            _m("1605", "線纜儲能", "電線電纜與能源布局"),
            _m("1618", "線纜儲能", "台電強韌電網 345kV 超高壓與 161kV 電纜寡占廠"),
            _m("1608", "線纜儲能", "台電強韌電網 345kV 超高壓與 161kV 電纜主力"),
            _m("1612", "線纜儲能", "台電 161kV 高壓電纜與資料中心電力線纜"),
            _m("1615", "線纜儲能", "台電強韌電網 161kV 中高壓電力電纜"),
            _m("2308", "線纜儲能", "儲能系統與電源管理"),
            _m("6869", "🐣 母以子貴", "直接持有興櫃大型儲能小金雞台普威能源(7921，2026/05 登錄興櫃) 62.4% 股權"),
        ],
    },
    {
        "id": "ev-auto",
        "name": "車用電子 · 電動車",
        "category": "能源與車用",
        "tagline": "電源、線束、傳動與車燈：台廠卡中上游零組件",
        "description": "台灣電動車供應鏈集中在中上游材料、電子零組件與模組整合：車用電源與充電、高壓線束、傳動齒輪、車燈與塑膠件、電池材料。",
        "source": {"title": "電動車概念股有哪些：台灣電動車供應鏈完整解析", "url": "https://my-finance.com.tw/tw/News_Detail/2287", "sourceName": "MY-Learning 理財通"},
        "members": [
            _m("2317", "整車平台", "MIH 電動車平台"),
            _m("2308", "電源充電", "車用電源與充電設備"),
            _m("3665", "線束連接", "高壓線束與車用連接"),
            _m("1536", "傳動零件", "電動車齒輪與傳動件"),
            _m("1522", "傳動零件", "車燈與車用零件"),
            _m("1319", "傳動零件", "汽車塑膠件與售後市場"),
            _m("3552", "車用電子", "ADAS 感測"),
            _m("2355", "車用PCB", "全球車用電路板主力大廠"),
            _m("3715", "車用PCB", "車用高階多層 PCB 與電動車控制板"),
            _m("2327", "車用電子", "車用被動元件"),
            _m("4739", "電池材料", "電池正極材料前驅物"),
            _m("4721", "電池材料", "電池材料"),
        ],
    },
    {
        "id": "quantum",
        "name": "量子 · 後量子密碼",
        "category": "安全與量子",
        "tagline": "量子運算的矛與後量子加密的盾，早期題材看純度",
        "description": "量子題材分兩條線：量子電腦硬體與後量子密碼 PQC（矽 IP 信任根、安全晶片、加密設備、遷移服務）。台廠多屬周邊與防護端，屬早期題材。",
        "source": {"title": "量子安全成資金避風港，後量子加密概念股整理", "url": "https://abmedia.io/pqc-related-stocks", "sourceName": "鏈新聞 ABMedia"},
        "members": [
            _m("3529", "矽 IP 與信任根", "旗下子公司熵碼科技(PUFsecurity) PUFpqc 通過 NIST 驗證，切入伺服器與 AI 晶片"),
            _m("2379", "矽 IP 與信任根", "網通晶片與安全功能"),
            _m("5274", "安全晶片", "伺服器管理晶片 BMC"),
            _m("4919", "安全晶片", "微控制器與安全晶片"),
            _m("2344", "安全晶片", "安全記憶體"),
            _m("6590", "加密設備", "金融加密與 HSM"),
            _m("3704", "加密設備", "網通與資安設備"),
            _m("6245", "網安設備", "網路安全平台"),
            _m("6526", "網安設備", "網通晶片"),
            _m("7765", "遷移服務", "PQC 遷移與資安服務"),
            _m("8272", "遷移服務", "身分認證與 PQC 軟體"),
            _m("7714", "遷移服務", "代理並結盟池安量子資安(CHELPIS) PQC 方案，搶攻金融與政府量子遷移"),
            _m("6829", "量子硬體", "超低溫與精密設備"),
            _m("3498", "量子硬體", "光耦合與矽光子封裝設備"),
            _m("2312", "量子硬體", "通訊系統整合"),
            _m("2382", "量子硬體", "伺服器與研發合作"),
            _m("2374", "🐣 轉投資", "2026/12 攜手興櫃宏羚(7885)斥資 6,000 萬入股誠雲科技 ~32%（未上市），切入 Kyber 後量子資安平台"),
            _m("5392", "🐣 轉投資", "能率集團母公司，旗下佳能(2374)與興櫃宏羚(7885)聯手入股未上市 PQC 資安廠誠雲科技 ~32%"),
            _m("2412", "🐣 母以子貴", "直接持股中華資安(7765) 56.68%，中華電信研究院自研 NIST 驗證 PQC 函式庫"),
            _m("6214", "🐣 轉投資", "旗下子公司智慧資安(uniXecure)戰略結盟台灣 NIST 認證 PQC 新創池安量子資安(CHELPIS)"),
        ],
    },
    {
        "id": "cybersecurity",
        "name": "資安",
        "category": "安全與量子",
        "tagline": "AI 攻擊升級，監控、檢測與零信任預算剛性成長",
        "description": "資安支出從買防火牆移向持續監控、身分驗證、漏洞管理與事件應變。台廠分核心資安服務、AI 資安軟體、代理整合、加密認證。",
        "source": {"title": "2026 資安概念股：台美股名單、AI 資安、後量子加密一次看", "url": "https://www.businessweekly.com.tw/business/blog/3023737", "sourceName": "商業周刊"},
        "members": [
            _m("7765", "核心資安", "資安監控、檢測與自研產品"),
            _m("6690", "核心資安", "SOC 委外監控與滲透測試"),
            _m("7714", "核心資安", "網路資安軟硬體、授權保固與監控服務（資安占比 >92%）"),
            _m("7823", "AI 資安", "AI 資安軟體"),
            _m("6902", "AI 資安", "防詐資安軟體 Whoscall 與企業／AI Agent 防詐"),
            _m("6590", "加密認證", "金融加密與 HSM"),
            _m("8272", "加密認證", "身分認證與數位簽章"),
            _m("6865", "加密認證", "FIDO 零信任數位身分安全與資安軟體服務"),
            _m("2471", "加密認證", "PKI 加密認證、資安方案與企業軟體"),
            _m("6214", "代理整合", "資安代理與零信任導入"),
            _m("3029", "代理整合", "資安產品代理與整合"),
            _m("2480", "代理整合", "防火牆、檢測與監控整合"),
            _m("6112", "代理整合", "資訊服務與資安整合"),
            _m("6811", "代理整合", "企業多雲（>70%）、AI 落地與資安代管 MDR"),
            _m("6614", "代理整合", "政府／金融核心系統整合與資安防護建置"),
            _m("6163", "代理整合", "電信／金融資安整合與後量子密碼 PQC 導入"),
            _m("6245", "網安設備", "網路安全平台"),
            _m("6416", "網安設備", "網安設備"),
            _m("3564", "網安設備", "網路安全硬體平台 ODM（網安營收占比 ~72%）"),
            _m("8050", "網安設備", "企業級網路安全與 SD-WAN 設備（網安營收占比 >50%）"),
            _m("3664", "網安設備", "零信任資安與負載平衡設備（獲樺漢 6414 透過超恩策略持股 10.32%）"),
            _m("2453", "代理整合", "系統整合與資安服務"),
            _m("2468", "代理整合", "資安建置、雲端架構與企業系統整合"),
            _m("6752", "AI 資安", "資安與企業軟體"),
            _m("2353", "🐣 母以子貴", "直接持有純資安龍頭安碁資訊(6690) 51.87% ＋ 宏碁資訊(6811)"),
            _m("2412", "🐣 母以子貴", "直接持有純資安龍頭中華資安(7765) 56.68% ＋ 資拓宏宇(6614)"),
            _m("4904", "🐣 母以子貴", "100% 持股興櫃小金雞數聯資安(7974，2026/12 登錄興櫃)，搶攻企業與主權 AI 資安"),
            _m("2397", "🐣 母以子貴", "控股純網安硬體大廠其陽(3564) 51.26%"),
            _m("2352", "🐣 母以子貴", "集團大艦隊控股友通→其陽(3564) 網安與邁達特(6112) 資安"),
            _m("6414", "🐣 母以子貴", "為瑞祺電通(6416)最大股東（持股 27.27%），並透過超恩策略持股安瑞-KY(3664) 10.32%"),
            _m("2374", "🐣 轉投資", "2026/12 攜手興櫃宏羚(7885)入股端點與後量子資安廠誠雲科技 ~32%（未上市）"),
            _m("5392", "🐣 轉投資", "能率集團母公司，旗下佳能(2374)與興櫃宏羚(7885)聯手入股未上市資安廠誠雲科技 ~32%"),
            _m("7777", "🐣 轉投資", "能率集團永續型創投，策略投資 AI 資安廠奧義賽博-KY(7823)"),
            _m("6180", "🐣 轉投資", "孵化並持股未上市資安與雲端服務商果核數位（攜手驊宏資、三商電策略入股）"),
            _m("6148", "🐣 轉投資", "策略持股未上市資安與雲端廠果核數位 ~30%，深化資安系統整合"),
            _m("2427", "🐣 轉投資", "策略持股未上市資安與雲端廠果核數位 ~30%，深耕金融與政府資安建置"),
        ],
    },
]


def fetch_json(url, timeout=25, retries=2):
    """Fetch JSON via urllib with automatic curl --http1.1 fallback (handles TPEx TLS/HTTP2 quirks on Windows)."""
    use_curl_first = "tpex.org.tw" in url and os.name == "nt"
    last_err = None
    for attempt in range(retries + 1):
        try:
            if use_curl_first or attempt >= 1:
                out = subprocess.check_output(
                    ["curl", "-s", "--http1.1", "-A", UA, "--max-time", str(timeout), url],
                    stderr=subprocess.DEVNULL,
                )
                txt = out.decode("utf-8", errors="ignore").strip()
                if not txt:
                    raise ValueError("empty response")
                return json.loads(txt)
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode("utf-8", errors="ignore"))
        except Exception as e:
            last_err = e
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")


def to_num(raw):
    if raw is None:
        return None
    s = str(raw).replace(",", "").replace("%", "").strip()
    if not s or s in ("-", "--", "N/A", "NaN"):
        return None
    try:
        v = float(s)
        return v if v == v else None
    except Exception:
        return None


def pick_num(row, keys):
    for k in keys:
        if k in row:
            v = to_num(row[k])
            if v is not None:
                return v
    return None


def roc_to_iso(raw):
    s = str(raw or "").strip()
    if len(s) == 7 and s.isdigit():
        return f"{int(s[:3]) + 1911}-{s[3:5]}-{s[5:7]}"
    if len(s) == 8 and s.isdigit():
        return f"{s[:4]}-{s[4:6]}-{s[6:8]}"
    return ""


def roc_period(y_raw, q_raw):
    y = to_num(y_raw)
    q = to_num(q_raw)
    if y is None or q is None:
        return ""
    return f"{int(y) + 1911}Q{int(q)}"


def clean_url(raw):
    w = str(raw or "").strip()
    if not w or w == "-":
        return ""
    return w if w.lower().startswith(("http://", "https://")) else f"https://{w}"


def fetch_companies_and_snapshots():
    print("1/3 Fetching TWSE + TPEx company rosters...", flush=True)
    twse_raw = fetch_json("https://openapi.twse.com.tw/v1/opendata/t187ap03_L")
    tpex_raw = fetch_json("https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O")

    companies = {}
    max_date = ""
    for r in twse_raw:
        code = str(r.get("公司代號") or "").strip()
        if not code:
            continue
        dd = roc_to_iso(r.get("出表日期"))
        if dd > max_date:
            max_date = dd
        cap_ntd = to_num(r.get("實收資本額")) or 0.0
        companies[code] = {
            "c": code,
            "n": str(r.get("公司簡稱") or "").strip(),
            "fn": str(r.get("公司名稱") or "").strip(),
            "ic": str(r.get("產業別") or "").strip().zfill(2),
            "m": "L",
            "cap": round(cap_ntd / 1e8, 2),
            "ld": str(r.get("上市日期") or "").strip(),
            "w": clean_url(r.get("網址")),
        }

    for r in tpex_raw:
        code = str(r.get("SecuritiesCompanyCode") or "").strip()
        if not code or code in companies:
            continue
        dd = roc_to_iso(r.get("Date"))
        if dd > max_date:
            max_date = dd
        cap_ntd = to_num(r.get("Paidin.Capital.NTDollars")) or 0.0
        companies[code] = {
            "c": code,
            "n": str(r.get("CompanyAbbreviation") or "").strip(),
            "fn": str(r.get("CompanyName") or "").strip(),
            "ic": str(r.get("SecuritiesIndustryCode") or "").strip().zfill(2),
            "m": "O",
            "cap": round(cap_ntd / 1e8, 2),
            "ld": str(r.get("DateOfListing") or "").strip(),
            "w": clean_url(r.get("WebAddress")),
        }

    if len(companies) < 1500:
        raise RuntimeError(f"Roster too small: {len(companies)}")
    print(f"    Loaded {len(companies)} companies (dataDate={max_date})", flush=True)

    # Financial snapshots from official TWSE + TPEx OpenAPI bulk feeds
    print("2/3 Fetching financial snapshots (rev, val, is, bs across 6 industry types)...", flush=True)
    snaps = {code: {} for code in companies}

    # Monthly revenue
    for url in (
        "https://openapi.twse.com.tw/v1/opendata/t187ap05_L",
        "https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap05_O",
    ):
        try:
            for r in fetch_json(url):
                code = str(r.get("公司代號") or r.get("SecuritiesCompanyCode") or "").strip()
                if code not in snaps:
                    continue
                ym_n = to_num(r.get("資料年月"))
                if ym_n is not None:
                    snaps[code]["rym"] = f"{int(ym_n // 100) + 1911}-{int(ym_n % 100):02d}"
                snaps[code]["rev"] = to_num(r.get("營業收入-當月營收"))
                snaps[code]["ryoy"] = to_num(r.get("營業收入-去年同月增減(%)"))
                snaps[code]["rcum"] = to_num(r.get("累計營業收入-前期比較增減(%)"))
        except Exception as e:
            print(f"    WARN rev feed failed {url}: {e}", flush=True)

    # Valuation (PE / PB / Yield / Close)
    for url, kind in (
        ("https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL", "twse_px"),
        ("https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL", "twse_val"),
        ("https://www.tpex.org.tw/openapi/v1/tpex_mainboard_daily_close_quotes", "tpex_px"),
        ("https://www.tpex.org.tw/openapi/v1/tpex_mainboard_peratio_analysis", "tpex_val"),
    ):
        try:
            for r in fetch_json(url):
                code = str(r.get("Code") or r.get("SecuritiesCompanyCode") or "").strip()
                if code not in snaps:
                    continue
                if kind == "twse_px":
                    cl = to_num(r.get("ClosingPrice"))
                    if cl is not None:
                        snaps[code]["cl"] = cl
                elif kind == "twse_val":
                    snaps[code]["vd"] = roc_to_iso(r.get("Date"))
                    snaps[code]["pe"] = to_num(r.get("PEratio"))
                    snaps[code]["pb"] = to_num(r.get("PBratio"))
                    snaps[code]["yld"] = to_num(r.get("DividendYield"))
                elif kind == "tpex_px":
                    cl = to_num(r.get("Close"))
                    if cl is not None:
                        snaps[code]["cl"] = cl
                elif kind == "tpex_val":
                    snaps[code]["vd"] = roc_to_iso(r.get("Date"))
                    snaps[code]["pe"] = to_num(r.get("PriceEarningRatio"))
                    snaps[code]["pb"] = to_num(r.get("PriceBookRatio"))
                    snaps[code]["yld"] = to_num(r.get("YieldRatio"))
                    snaps[code]["dps"] = to_num(r.get("DividendPerShare"))
        except Exception as e:
            print(f"    WARN val feed failed {url}: {e}", flush=True)

    # Income statement & Balance sheet across all 6 industry types
    is_types = ("ci", "basi", "bd", "fh", "ins", "mim")
    for t in is_types:
        for url in (
            f"https://openapi.twse.com.tw/v1/opendata/t187ap06_L_{t}",
            f"https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap06_O_{t}",
        ):
            try:
                rows = fetch_json(url, timeout=20, retries=1)
                if not isinstance(rows, list):
                    continue
                for r in rows:
                    code = str(r.get("公司代號") or r.get("SecuritiesCompanyCode") or "").strip()
                    if code not in snaps:
                        continue
                    snaps[code]["isp"] = roc_period(r.get("年度") or r.get("Year"), r.get("季別") or r.get("Season"))
                    snaps[code]["eps"] = pick_num(r, ["基本每股盈餘（元）", "基本每股盈餘(元)", "基本每股盈餘"])
                    inet = to_num(r.get("利息淨收益"))
                    noni = to_num(r.get("利息以外淨損益"))
                    rev_ytd = pick_num(r, ["營業收入", "淨收益", "收益", "收入"])
                    if rev_ytd is None and inet is not None and noni is not None:
                        rev_ytd = inet + noni
                    snaps[code]["rytd"] = rev_ytd
                    snaps[code]["gytd"] = pick_num(r, ["營業毛利（毛損）淨額", "營業毛利(毛損)淨額", "營業毛利"])
                    snaps[code]["oytd"] = pick_num(r, ["營業利益（損失）", "營業利益(損失)", "營業利益"])
                    snaps[code]["nytd"] = pick_num(r, ["本期淨利（淨損）", "本期稅後淨利（淨損）", "本期淨利(淨損)", "稅後淨利"])
            except Exception:
                pass

        for url in (
            f"https://openapi.twse.com.tw/v1/opendata/t187ap07_L_{t}",
            f"https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap07_O_{t}",
        ):
            try:
                rows = fetch_json(url, timeout=20, retries=1)
                if not isinstance(rows, list):
                    continue
                for r in rows:
                    code = str(r.get("公司代號") or r.get("SecuritiesCompanyCode") or "").strip()
                    if code not in snaps:
                        continue
                    snaps[code]["bsp"] = roc_period(r.get("年度") or r.get("Year"), r.get("季別") or r.get("Season"))
                    snaps[code]["ast"] = pick_num(r, ["資產總計", "資產總額"])
                    snaps[code]["lib"] = pick_num(r, ["負債總計", "負債總額"])
                    snaps[code]["eq"] = pick_num(r, ["權益總計", "權益總額"])
                    snaps[code]["ca"] = to_num(r.get("流動資產"))
                    snaps[code]["clb"] = to_num(r.get("流動負債"))
                    snaps[code]["bvps"] = to_num(r.get("每股參考淨值"))
            except Exception:
                pass

    # Fallback EPS / Op / Net from t187ap14_L / O for any missing codes
    for url in (
        "https://openapi.twse.com.tw/v1/opendata/t187ap14_L",
        "https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap14_O",
    ):
        try:
            for r in fetch_json(url, timeout=20, retries=1):
                code = str(r.get("公司代號") or r.get("SecuritiesCompanyCode") or "").strip()
                if code not in snaps:
                    continue
                s = snaps[code]
                if not s.get("isp"):
                    s["isp"] = roc_period(r.get("年度") or r.get("Year"), r.get("季別") or r.get("Season"))
                if s.get("eps") is None:
                    s["eps"] = pick_num(r, ["基本每股盈餘(元)", "基本每股盈餘（元）", "基本每股盈餘"])
                if s.get("rytd") is None:
                    s["rytd"] = to_num(r.get("營業收入"))
                if s.get("oytd") is None:
                    s["oytd"] = to_num(r.get("營業利益"))
                if s.get("nytd") is None:
                    s["nytd"] = to_num(r.get("稅後淨利"))
        except Exception:
            pass

    # Merge compact snapshot into companies list
    # f array format: [rym, revK, ryoy, rcum, isp, eps, rytdK, gytdK, oytdK, nytdK, bsp, astK, libK, eqK, caK, clbK, bvps, vd, cl, pe, pb, yld, dps]
    def rd(v, d=2):
        return round(v, d) if v is not None else None

    comp_list = []
    for code in sorted(companies.keys()):
        c = companies[code]
        s = snaps.get(code, {})
        c["f"] = [
            s.get("rym") or "",
            rd(s.get("rev"), 0),
            rd(s.get("ryoy"), 2),
            rd(s.get("rcum"), 2),
            s.get("isp") or "",
            rd(s.get("eps"), 2),
            rd(s.get("rytd"), 0),
            rd(s.get("gytd"), 0),
            rd(s.get("oytd"), 0),
            rd(s.get("nytd"), 0),
            s.get("bsp") or "",
            rd(s.get("ast"), 0),
            rd(s.get("lib"), 0),
            rd(s.get("eq"), 0),
            rd(s.get("ca"), 0),
            rd(s.get("clb"), 0),
            rd(s.get("bvps"), 2),
            s.get("vd") or "",
            rd(s.get("cl"), 2),
            rd(s.get("pe"), 2),
            rd(s.get("pb"), 2),
            rd(s.get("yld"), 2),
            rd(s.get("dps"), 2),
        ]
        comp_list.append(c)

    present_ics = sorted({c["ic"] for c in comp_list})
    ind_list = []
    for ic in present_ics:
        meta = INDUSTRIES.get(ic) or {"name": f"產業別 {ic}", "cluster": "金融·地產·運輸", "desc": ""}
        ind_list.append({"code": ic, **meta})

    out_obj = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S"),
        "data_date": max_date,
        "industries": ind_list,
        "builtin_themes": BUILTIN_THEMES,
        "companies": comp_list,
    }
    return companies, out_obj


def fetch_flow_day(date_iso, roster_codes):
    ymd = date_iso.replace("-", "")
    slash = date_iso.replace("-", "/")
    t86 = fetch_json(f"https://www.twse.com.tw/rwd/zh/fund/T86?date={ymd}&selectType=ALLBUT0999&response=json", timeout=25)
    mi = fetch_json(f"https://www.twse.com.tw/rwd/zh/afterTrading/MI_INDEX?date={ymd}&type=ALLBUT0999&response=json", timeout=25)
    tpex_insti = fetch_json(f"https://www.tpex.org.tw/www/zh-tw/insti/dailyTrade?date={slash}&type=Daily&sect=AL&id=&response=json", timeout=25)
    tpex_quotes = fetch_json(f"https://www.tpex.org.tw/www/zh-tw/afterTrading/dailyQuotes?date={slash}&type=AL&id=&response=json", timeout=25)

    twse_rows = t86.get("data") or [] if t86.get("stat") == "OK" else []
    tpex_insti_rows = ((tpex_insti.get("tables") or [{}])[0]).get("data") or []
    if not twse_rows and not tpex_insti_rows:
        return None  # Holiday or pre-publication
    if not twse_rows or not tpex_insti_rows:
        print(f"    WARN {date_iso} partial data (twse={len(twse_rows)}, tpex={len(tpex_insti_rows)})", flush=True)
        return None

    insti = {}
    for r in twse_rows:
        if len(r) < 19:
            continue
        code = str(r[0]).strip()
        if code not in roster_codes:
            continue
        insti[code] = (
            (to_num(r[4]) or 0.0) + (to_num(r[7]) or 0.0),  # foreign
            to_num(r[10]) or 0.0,                           # trust
            to_num(r[11]) or 0.0,                           # dealer
            to_num(r[18]) or 0.0,                           # net
        )
    for r in tpex_insti_rows:
        if len(r) < 24:
            continue
        code = str(r[0]).strip()
        if code not in roster_codes:
            continue
        insti[code] = (
            to_num(r[10]) or 0.0,
            to_num(r[13]) or 0.0,
            to_num(r[22]) or 0.0,
            to_num(r[23]) or 0.0,
        )

    quotes = {}
    mi_table = None
    for tb in mi.get("tables") or []:
        flds = tb.get("fields") or []
        if "證券代號" in flds and "收盤價" in flds:
            mi_table = tb
            break
    for r in (mi_table.get("data") or [] if mi_table else []):
        if len(r) < 11:
            continue
        code = str(r[0]).strip()
        if code not in roster_codes:
            continue
        sign_raw = str(r[9] or "")
        sgn = 1.0 if "+" in sign_raw else (-1.0 if "-" in sign_raw else 0.0)
        quotes[code] = (
            to_num(r[8]) or 0.0,          # close
            sgn * (to_num(r[10]) or 0.0), # change
            to_num(r[4]) or 0.0,          # tradeValue (NTD)
        )
    for r in (((tpex_quotes.get("tables") or [{}])[0]).get("data") or []):
        if len(r) < 10:
            continue
        code = str(r[0]).strip()
        if code not in roster_codes:
            continue
        quotes[code] = (
            to_num(r[2]) or 0.0,
            to_num(r[3]) or 0.0,
            to_num(r[9]) or 0.0,
        )

    if len(quotes) < 1000:
        return None

    # Per-stock record in NT$ 萬元 (10,000 NTD) for compact JSON storage
    day_stocks = {}
    for code, (cl, chg, tv) in quotes.items():
        fr, tr, dl, nt = insti.get(code, (0.0, 0.0, 0.0, 0.0))
        day_stocks[code] = (
            int(round(nt * cl / 1e4)),   # net (萬)
            int(round(fr * cl / 1e4)),   # foreign (萬)
            int(round(tr * cl / 1e4)),   # trust (萬)
            int(round(dl * cl / 1e4)),   # dealer (萬)
            int(round(tv / 1e4)),        # tradeValue (萬)
            int(round(cl * 100)),        # close * 100
            int(round(chg * 100)),       # change * 100
        )
    return day_stocks


THEME_GLOBAL_BENCHMARKS = {
    "optical-communication": {"us": ["LITE", "COHR", "ANET"], "jp": ["5803.T", "5802.T"], "us_lbl": "LITE/COHR/ANET", "jp_lbl": "藤倉/住友電"},
    "silicon-photonics":     {"us": ["COHR", "LITE", "AVGO", "NVDA"], "jp": ["5803.T", "5801.T"], "us_lbl": "COHR/LITE/AVGO", "jp_lbl": "藤倉/古河電"},
    "ai-server":             {"us": ["NVDA", "SMCI", "VRT", "SMH"], "jp": ["6857.T", "8035.T"], "us_lbl": "NVDA/VRT/SMH", "jp_lbl": "愛德萬/東電"},
    "advanced-packaging":    {"us": ["TSM", "AMAT", "LRCX", "SMH"], "jp": ["6146.T", "6857.T", "8035.T"], "us_lbl": "TSM/AMAT/LRCX", "jp_lbl": "Disco/愛德萬/東電"},
    "liquid-cooling":        {"us": ["VRT", "NVDA", "ETN"], "jp": ["6501.T", "6503.T"], "us_lbl": "VRT/ETN/NVDA", "jp_lbl": "日立/三菱電機"},
    "asic-ip":               {"us": ["AVGO", "MRVL", "SNPS", "CDNS"], "jp": ["6723.T", "6920.T"], "us_lbl": "AVGO/MRVL/SNPS", "jp_lbl": "瑞薩/Lasertec"},
    "memory-hbm":            {"us": ["MU", "WDC", "SMH"], "jp": ["8035.T", "6857.T"], "us_lbl": "MU/WDC/SMH", "jp_lbl": "東電/愛德萬"},
    "leo-satellite":         {"us": ["UFO", "IRDM", "RKLB"], "jp": ["7011.T", "6701.T"], "us_lbl": "UFO/IRDM/RKLB", "jp_lbl": "三菱重工/NEC"},
    "drone":                 {"us": ["ITA", "AVAV", "KTOS"], "jp": ["7011.T", "7012.T", "7013.T"], "us_lbl": "ITA/AVAV/KTOS", "jp_lbl": "三菱/川崎/IHI"},
    "robot":                 {"us": ["BOTZ", "ROBO", "ISRG", "ROK"], "jp": ["6954.T", "6506.T", "6861.T"], "us_lbl": "BOTZ/ISRG/ROK", "jp_lbl": "Fanuc/安川/基恩斯"},
    "edge-ai":               {"us": ["QCOM", "NXPI", "NVDA", "SMH"], "jp": ["6723.T", "6981.T"], "us_lbl": "QCOM/NXPI/SMH", "jp_lbl": "瑞薩/村田"},
    "ipc":                   {"us": ["ROK", "BOTZ", "XLI"], "jp": ["6861.T", "6645.T", "6954.T"], "us_lbl": "ROK/BOTZ/XLI", "jp_lbl": "基恩斯/歐姆龍/Fanuc"},
    "power-grid":            {"us": ["GRID", "ETN", "PWR"], "jp": ["6501.T", "6504.T"], "us_lbl": "GRID/ETN/PWR", "jp_lbl": "日立/富士電機"},
    "ev-auto":               {"us": ["DRIV", "TSLA", "ON"], "jp": ["6902.T", "6594.T"], "us_lbl": "DRIV/TSLA/ON", "jp_lbl": "電裝/日本電產"},
    "quantum":               {"us": ["QTUM", "IBM", "IONQ"], "jp": ["6702.T", "6701.T"], "us_lbl": "QTUM/IBM/IONQ", "jp_lbl": "富士通/NEC"},
    "cybersecurity":         {"us": ["CIBR", "CRWD", "PANW", "HACK"], "jp": ["4704.T"], "us_lbl": "CIBR/CRWD/PANW", "jp_lbl": "趨勢科技(4704)"},
}


def fetch_global_benchmarks(dates, fallback_old=None):
    """抓 16 個純核心題材對應之美／日龍頭近 3 個月收盤，對齊台股 20 日零未來函數（美股 T-1、日股 T）。"""
    if not dates:
        return fallback_old
    try:
        import bisect
        import yfinance as yf
    except Exception as e:
        print(f"    WARN yfinance unavailable for global_bench: {e}", flush=True)
        return fallback_old

    syms = sorted({"SPY", "^N225"} | {s for cfg in THEME_GLOBAL_BENCHMARKS.values() for s in (cfg["us"] + cfg["jp"])})
    try:
        raw = yf.download(syms, period="3mo", auto_adjust=True, progress=False, threads=True)
        close_df = raw["Close"] if hasattr(raw.columns, "levels") else raw
        if close_df is None or close_df.empty:
            return fallback_old
        close_df = close_df.copy()
        close_df.index = close_df.index.strftime("%Y-%m-%d")
    except Exception as e:
        print(f"    WARN global_bench download failed: {e}", flush=True)
        return fallback_old

    feat = {}
    for s in syms:
        if s not in close_df.columns:
            continue
        ser = close_df[s].dropna()
        if len(ser) < 22:
            continue
        ds = list(ser.index)
        vals = [float(x) for x in ser.values]
        ma21 = [None] * len(vals)
        r20 = [None] * len(vals)
        for i in range(20, len(vals)):
            ma21[i] = sum(vals[i - 20 : i + 1]) / 21.0
            if vals[i - 20] > 0:
                r20[i] = (vals[i] - vals[i - 20]) / vals[i - 20] * 100.0
        feat[s] = (ds, vals, ma21, r20)

    def _lookup(sym, tw_date, strict_before):
        ft = feat.get(sym)
        if not ft:
            return None
        ds, vals, ma21, r20 = ft
        idx = (bisect.bisect_left(ds, tw_date) - 1) if strict_before else (bisect.bisect_right(ds, tw_date) - 1)
        if idx < 20 or ma21[idx] is None or r20[idx] is None:
            return None
        return (vals[idx] >= ma21[idx], r20[idx])

    def _basket(sym_list, tw_date, strict_before):
        res = [_lookup(s, tw_date, strict_before) for s in sym_list]
        res = [x for x in res if x is not None]
        if not res:
            return None
        ok = (sum(1 for x in res if x[0]) / len(res)) >= 0.5
        avg_r20 = round(sum(x[1] for x in res) / len(res), 1)
        return (ok, avg_r20)

    by_theme = {}
    meta_out = {tid: {"us": cfg["us_lbl"], "jp": cfg["jp_lbl"]} for tid, cfg in THEME_GLOBAL_BENCHMARKS.items()}
    for tid, cfg in THEME_GLOBAL_BENCHMARKS.items():
        series = []
        for d_iso in dates:
            u = _basket(cfg["us"], d_iso, strict_before=True)
            j = _basket(cfg["jp"], d_iso, strict_before=False)
            spy = _lookup("SPY", d_iso, strict_before=True)
            n225 = _lookup("^N225", d_iso, strict_before=False)
            if u is None or j is None:
                series.append(None)
                continue
            u_ok, u_r20 = u
            j_ok, j_r20 = j
            u_rs = bool(spy is not None and u_r20 > spy[1])
            j_rs = bool(n225 is not None and j_r20 > n225[1])
            if u_ok and j_ok and u_rs and j_rs:
                tier = "dual_alpha"
            elif u_ok and j_ok:
                tier = "dual"
            elif j_ok:
                tier = "jp"
            elif u_ok:
                tier = "us"
            else:
                tier = "weak"
            # Compact tuple: [tier, u_ok(0/1), u_r20, j_ok(0/1), j_r20, u_rs(0/1), j_rs(0/1)]
            series.append([tier, 1 if u_ok else 0, u_r20, 1 if j_ok else 0, j_r20, 1 if u_rs else 0, 1 if j_rs else 0])
        by_theme[tid] = series

    print(f"    Global benchmarks ready: {len(by_theme)} themes × {len(dates)} days ({len(feat)}/{len(syms)} tickers)", flush=True)
    return {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S"),
        "meta": meta_out,
        "by_theme": by_theme,
    }


def update_flow_20d(companies, target_days=20):
    print(f"3/3 Updating {target_days}-day post-market institutional flow...", flush=True)
    roster_codes = set(companies.keys())

    # Load existing daily store if present (incremental update!)
    by_date = {}  # date -> {code: (netW, fW, tW, dW, tvW, cl100, ch100)}
    non_trading = set()
    old_global_bench = None
    if FLOW_OUT.exists():
        try:
            old = json.loads(FLOW_OUT.read_text("utf-8"))
            old_dates = old.get("dates") or []
            non_trading = set(old.get("non_trading") or [])
            old_global_bench = old.get("global_bench")
            old_stocks = old.get("stocks") or {}
            # Reconstruct per-date map from old compact format
            for i, d in enumerate(old_dates):
                by_date[d] = {}
            for code, rec in old_stocks.items():
                n_arr = rec.get("n") or []
                f_arr = rec.get("f") or []
                t_arr = rec.get("t") or []
                tv_arr = rec.get("tv") or []
                cl100 = int(rec.get("cl") or 0)
                ch_arr = rec.get("ch") or []
                for i, d in enumerate(old_dates):
                    if i < len(n_arr):
                        nw = int(n_arr[i])
                        fw = int(f_arr[i]) if i < len(f_arr) else 0
                        tw = int(t_arr[i]) if i < len(t_arr) else 0
                        dw = nw - fw - tw
                        tvw = int(tv_arr[i]) if i < len(tv_arr) else 0
                        ch100 = int(ch_arr[i]) if i < len(ch_arr) else 0
                        by_date[d][code] = (nw, fw, tw, dw, tvw, cl100, ch100)
            print(f"    Loaded {len(old_dates)} cached trading days.", flush=True)
        except Exception as e:
            print(f"    WARN could not load old flow_20d.json: {e}", flush=True)

    today_dt = datetime.now(TZ_TW).date()
    today_iso = today_dt.isoformat()
    fetched = 0
    for back in range(0, 45):
        if len(by_date) >= target_days and back > 5:
            break
        dt_cand = today_dt - timedelta(days=back)
        if dt_cand.weekday() >= 5:
            continue
        d_iso = dt_cand.isoformat()
        if d_iso in by_date or d_iso in non_trading:
            continue
        try:
            res = fetch_flow_day(d_iso, roster_codes)
            if res is None:
                if d_iso < today_iso:
                    non_trading.add(d_iso)
                print(f"    Skip {d_iso} (non-trading / not published)", flush=True)
            else:
                by_date[d_iso] = res
                fetched += 1
                print(f"    Fetched {d_iso}: {len(res)} stocks", flush=True)
            time.sleep(0.45)
        except Exception as e:
            print(f"    WARN {d_iso} fetch error: {e}", flush=True)
            time.sleep(1.0)

    dates = sorted(by_date.keys())[-target_days:]
    if not dates:
        raise RuntimeError("No trading days fetched for flow_20d!")

    # Aggregate market + per-industry + per-stock compact arrays (unit: NT$ 萬元)
    n_days = len(dates)
    market_daily = [[0, 0, 0, 0, 0, 0, 0, 0] for _ in range(n_days)]
    ind_codes = sorted({c["ic"] for c in companies.values()})
    ind_daily = {ic: [[0, 0, 0, 0, 0, 0, 0, 0] for _ in range(n_days)] for ic in ind_codes}

    stocks_out = {}
    for code in sorted(roster_codes):
        n_arr = [0] * n_days
        f_arr = [0] * n_days
        t_arr = [0] * n_days
        tv_arr = [0] * n_days
        ch_arr = [0] * n_days
        last_cl = 0
        any_val = False
        ic = companies[code]["ic"]
        for i, d in enumerate(dates):
            row = by_date[d].get(code)
            if not row:
                continue
            nw, fw, tw, dw, tvw, cl100, ch100 = row
            n_arr[i] = nw
            f_arr[i] = fw
            t_arr[i] = tw
            tv_arr[i] = tvw
            ch_arr[i] = ch100
            if cl100 > 0:
                last_cl = cl100
            if nw or fw or tw or tvw:
                any_val = True
            # Accumulate market & official industry
            for bucket in (market_daily[i], ind_daily[ic][i]):
                bucket[0] += nw
                bucket[1] += fw
                bucket[2] += tw
                bucket[3] += dw
                bucket[4] += tvw
                if ch100 > 0:
                    bucket[5] += 1
                elif ch100 < 0:
                    bucket[6] += 1
                else:
                    bucket[7] += 1
        if any_val or last_cl > 0:
            stocks_out[code] = {
                "n": n_arr,
                "f": f_arr,
                "t": t_arr,
                "tv": tv_arr,
                "ch": ch_arr,
                "cl": last_cl,
            }

    global_bench = fetch_global_benchmarks(dates, fallback_old=old_global_bench)

    flow_obj = {
        "updated_at": datetime.now(TZ_TW).strftime("%Y-%m-%d %H:%M:%S"),
        "unit": "wan_ntd",  # 1 = NT$10,000 (萬元)
        "dates": dates,
        "non_trading": sorted(non_trading)[-40:],
        "market": market_daily,
        "industries": ind_daily,
        "stocks": stocks_out,
        "global_bench": global_bench,
    }
    print(f"    Flow ready: {len(dates)} days ({dates[0]}..{dates[-1]}), {len(stocks_out)} active stocks (new={fetched})", flush=True)
    return flow_obj


def main():
    t0 = time.time()
    companies, meta_obj = fetch_companies_and_snapshots()
    flow_obj = update_flow_20d(companies, target_days=20)

    COMPANIES_OUT.write_text(json.dumps(meta_obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    FLOW_OUT.write_text(json.dumps(flow_obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(
        f"DONE in {time.time() - t0:.1f}s | "
        f"meta_companies.json={COMPANIES_OUT.stat().st_size/1024:.0f} KB | "
        f"flow_20d.json={FLOW_OUT.stat().st_size/1024:.0f} KB",
        flush=True,
    )


if __name__ == "__main__":
    main()
