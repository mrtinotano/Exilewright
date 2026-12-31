<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Exilewright 標誌">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>適用於 Windows 與 macOS 的免費流亡黯道 2（Path of Exile 2、PoE2）build 規劃器、DPS 計算器與 3D 模擬器。</b><br>
  以遊戲本身的數值規劃天賦樹、裝備、寶石與輔助寶石，再讓你的 build 對抗遊戲中的怪物。 另有最佳化工具、遊戲上方查價與物品過濾器編輯器。
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="最新版本"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="下載次數">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows 與 macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="十一種語言">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="MIT 授權"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="在 Ko-fi 支持"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.th.md">ไทย</a> ·
  <b>繁體中文</b> ·
  <a href="README.tr.md">Türkçe</a>
</p>

<p align="center">
  <a href="https://mrtinotano.github.io/Exilewright/"><b>網站</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>下載</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">回報錯誤</a> ·
  <a href="https://ko-fi.com/adriamartin">贊助</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="模擬器：衝來的怪物群遭遇烈焰之牆、彗星與冰霜新星">
</p>

## 亮點
- **規劃 build：** 天賦樹、昇華、裝備、技能與輔助寶石，使用遊戲實際採用的數值。
- **最佳化：** 分配你的天賦點數、挑選輔助寶石，並在交易網站上依你想要的數值尋找裝備。
- **3D 試玩：** 模擬器讓你的 build 對抗遊戲中的怪物，並使用遊戲本身的技能效果。
- **遊玩輔助工具：** 疊加在遊戲上的裝備比較與查價，以及物品過濾器建立工具。
- **支援遊戲的十一種語言：** English、Español、Português、Français、Deutsch、Русский、日本語、한국어、ไทย、
  繁體中文與 Türkçe，並使用遊戲本身的用語。
- **隱私：** 無需帳號、無遙測；你的 build 只會留在你的電腦上。

所有數值都來自遊戲本身的資料（見 `poe2_data/README.md`）。

粉絲自製作品，與 Grinding Gear Games 無關，亦未獲其認可。Path of Exile、其資料與圖像為 (c)
Grinding Gear Games 所有；輔助寶石數值的解讀來自 Path of Building Community（MIT）。請見 `LICENSE` 與 `NOTICE.md`。

> **早期版本。** Exilewright 還是一個年輕的工具：有些地方尚未完全正常，部分數值也可能有誤差。我們正盡快改進。
> 如果發現哪裡不對，請
> [提出 issue](https://github.com/mrtinotano/Exilewright/issues/new/choose)。

## 目錄
- [安裝](#安裝)
- [規劃器](#規劃器)
- [匯入與匯出](#匯入與匯出)
- [最佳化工具](#最佳化工具)
- [配置產生器](#配置產生器)
- [AI 聊天](#ai-聊天)
- [疊加在遊戲上：裝備比較與查價](#疊加在遊戲上裝備比較與查價)
- [物品過濾器](#物品過濾器)
- [模擬器](#模擬器)
- [設定](#設定)
- [隱私](#隱私)
- [意見回饋](#意見回饋)
- [開發者須知](#開發者須知)
- [支持](#支持)

## 安裝
| Windows | macOS |
|---|---|
| [**下載 Exilewright-setup.exe**](https://github.com/mrtinotano/Exilewright/releases) | [**下載 Exilewright.dmg**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. 從 [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) 下載 **Exilewright-setup.exe**。
2. 執行它。不需要管理員權限，並會將 Exilewright 加入「開始」功能表。

由於尚未簽署，Windows 可能會警告無法辨識此應用程式：點選「其他資訊」→「仍要執行」。
也正因如此，請只從本儲存庫的 Releases 下載（[網站](https://mrtinotano.github.io/Exilewright/)上的
按鈕也是從該處下載相同的檔案）：來自其他地方的副本無法與正版區分
（見 [SECURITY.md](../SECURITY.md)）。

**macOS**
1. 從 [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) 下載 **Exilewright.dmg**。
2. 開啟後將 Exilewright 拖曳到「應用程式」。它已由 Apple 簽署並公證。

在 macOS 上，你的 build 儲存在 `~/Library/Application Support/Exilewright`；疊加在遊戲上的視窗、隨系統啟動，
以及從帳號匯入 Path of Building 2 的功能僅限 Windows。

- 它會在自己的視窗中開啟（WebView2，Windows 的一部分），並沿用上次的大小與位置。
- 你的 build 與設定儲存在 `%LOCALAPPDATA%\Exilewright`。
- **更新：** 開啟時，以及視窗回到最前面時（最多每半分鐘一次），它會檢查是否有
  較新的版本。頂端列會顯示提示與一個下載並安裝的按鈕；應用程式會自行關閉並
  重新開啟。

## 規劃器
**角色面板**（左側）
- 等級會隨天賦樹提高，每級一點天賦點數。真實角色還會有任務給予的點數，所以請
  輸入角色的等級（從 Path of Building 2 匯入的 build 會帶有它自己的等級）。
- 元素抗性會套用遊戲中依區域等級計算的懲罰（起初沒有，從 65 級起為 -60%），並以
  角色等級視為區域等級。
- **劇情獎勵**列出任務永久留在角色身上的效果（+100 精魂、抗性、祭壇
  選擇⋯），依各自所屬區域的等級計算。
- 光環技能（各種淨化、紀律）會依其寶石等級提供抗性與能量護盾。

**天賦樹**：職業與昇華的天賦樹，以及遊戲兩組武器組各自的點數。將游標移到
天賦上，即可在配置前看到它的改變；也能依名稱搜尋天賦。

<p align="center"><img src="../site/media/tree.webp" width="820" alt="搜尋天賦樹並查看某個天賦增加了什麼"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="貼上在遊戲中複製的物品並查看它增加了什麼"></p>

**裝備**：如同遊戲背包的紙娃娃。
- 在遊戲中以 Ctrl+C 複製的物品可以直接貼上。
- 兩組武器組（分頁 I 與 II）：數值會跟隨手持的那一組，雙手武器會同時顯示在兩隻手上。

<p align="center"><img src="../site/media/skills.webp" width="820" alt="技能寶石與其輔助寶石，以及各技能的數值"></p>

**技能**：技能寶石與其輔助寶石，與遊戲中相同。
- 輔助寶石只能放在遊戲允許的地方（技能類型、每個系列限一個、由屬性決定的輔助容量），
  並且只作用於寶石中它能輔助的部分。
- 寶石品質的運作方式與遊戲相同，包含古靈軍團的替代品質。
- 每顆寶石可搭配武器組 I、II 或兩者使用，如同遊戲中的「使用的武器組：」。
- 持續型寶石有「啟用」核取方塊，與遊戲相同。
- 手上武器無法使用的技能，會以該武器顯示其數值與原因；它不會有 DPS。
- 會觸發其他技能的技能（先祖戰吼、X 時施放⋯）會在詳細資訊面板中為每個被觸發的技能
  提供一個分頁。

## 匯入與匯出
兩者都在頂端列。

- **Path of Building 2 代碼與連結：** pobb.in、poe.ninja、Maxroll 與 poe2db；可從 pastebin 與 rentry 匯入。
- **在同一台電腦上以 Path of Building 2 儲存的 build。** 若要帶入你帳號的角色，請先在 Path of Building 2
  中匯入並儲存，再於「匯入」中選取。
- 匯入時，技能會依遊戲技能面板的順序列出，而武器提供的攻擊（錘之打擊、
  加農炮的爆彈投擲⋯）會放在其所屬的武器組中。
- **JSON 檔案**，用於在電腦之間移動 build。
- **供遊戲使用的 .build 檔案**（匯出）：儲存 build 供遊戲內的 build 規劃器使用（0.5 以上，位於
  `Documents/My Games/Path of Exile 2/BuildPlanner`）：包含天賦樹、昇華，以及帶輔助寶石的寶石。寶石等級與裝備
  會以備註形式寫入，因為該格式沒有對應的欄位。

## 最佳化工具
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="最佳化工具為某個技能的傷害分配天賦點數"></p>

它有自己的分頁。它針對螢幕上的 build 與單一目標進行運算：技能的每秒傷害或每秒使用次數、耐久度、生命、
能量護盾、護甲、閃避、抗性⋯

- **天賦樹：** 把點數花在最能提升目標的天賦上，可從目前的天賦樹或
  職業起點開始。它能找到不錯的路徑，但不保證是最佳解，而且只計算規劃器能計算的內容
  （它能完整計算的十個核心天賦，以及在技能分頁勾選了「條件」的條件效果會計入）。
- **輔助寶石：** 在遊戲規則範圍內，嘗試技能可搭配的每一種輔助寶石，包含單獨與組合使用。
- **交易網站上的裝備：** 計算欄位中每個詞綴的價值，搜尋官方交易網站，
  並依物品對 build 造成的改變進行排名。
  - 未登入時，網站只接受簡單的搜尋，因此應用程式會要求各個最佳詞綴數值最高的物品。
    Path of Building 產生的加權搜尋則會以一個連結在網站上開啟。
  - 或者使用**選擇的詞綴：** 物品必須具備你選擇的每個詞綴，且各自至少達到你輸入的數值。
    「裝備」分頁在物品下方也有相同功能。
  - 應用程式會遵守網站的頻率限制，所以一次搜尋需要幾秒鐘。

## 配置產生器
<p align="center"><img src="../site/media/maker.webp" width="820" alt="配置產生器以弒血連斬與充能斬為核心打造決鬥者"></p>

有自己的分頁。它會圍繞你列出的技能打造一個全新的角色：

- **技能：** 一個或多個，可用十一種語言中的任何一種輸入。每個造成傷害的技能都有自己的輔助寶石；天賦樹與裝備以相同權重
  提高所有技能的傷害，也提高角色的生存能力。
- **職業與昇華：** 選一個、只選職業（會試過它的每個昇華並留下最好的），或交給技能決定。
- **其餘由計算決定：** 所有技能都能使用且給它們最多傷害的武器、天賦樹與昇華點數、裝備、珠寶和精魂增益。
  若某個技能的魔力撐不住，配置會說明。
- **在模擬器中測試：** 配置會在那裡清掉一張有怪物與首領的地圖。測試顯示的結果（走路佔多少時間、擊中真正維持住哪些異常狀態）
  會回饋到天賦樹與裝備；能更快清完又不會更常死亡的輔助、增益或第二個技能會被採用。
- **給我驚喜！** 以一個隨機技能做同樣的事，並選適合它的職業。
- **它會說明配置：** 玩法（技能、持續效果、移動、傷害與數值）以及每個選擇的原因：比較過的武器、嘗試過的每個昇華、貢獻最大
  的天賦、每個輔助增加的部分。建立時顯示，並保存在配置的筆記中。
- 需要幾分鐘，技能多時更久（兩個約十分鐘）。結果是一個新配置，已儲存並開啟；你原本的配置不會改變。

## AI 聊天
<p align="center"><img src="../site/media/chat.webp" width="820" alt="Claude Code 以增加最多傷害的輔助填滿無情刺穿的兩個空插槽"></p>

有自己的分頁，可與你選擇的 AI 討論目前開啟的配置。每則訊息都會附上規劃器所描述的配置：職業與昇華、天賦、技能與輔助、
裝備及其詞綴，以及規劃器的數值。

- **在這台電腦上：** 你自己的模型伺服器，Ollama 或 LM Studio。沒有任何資料離開電腦。
- **使用 API 金鑰：** Claude（Anthropic）、ChatGPT（OpenAI）或 Gemini（Google）。由提供者向你的金鑰收費；金鑰只存在這台
  電腦，也只會傳給該提供者。
- **使用你的訂閱：** Claude Code（Claude Pro / Max / Ultra）或 Codex（ChatGPT Plus / Pro），提供者自己的程式，由你自行安裝並在終端機
  中登入。應用程式只傳送你的訊息：Claude Code 在關閉所有工具的情況下執行，Codex 則在空資料夾中的唯讀沙箱裡執行。
- **你要求時它就修改配置：** 天賦（連同從已點處出發的路徑）、職業與昇華、技能與輔助、裝備（依名稱或遊戲中的文字）。每項修
  改都像你自己點擊一樣經過檢查，每一輪修改都是一步復原（Ctrl+Z）。
- **它會製作物品並比較：** 帶有其基底可擁有之詞綴、取最佳數值的稀有或魔法物品；要選擇時，它會試一個變更，並讀取之後規劃器的數值。
- **用量：** 每則回答都會顯示它的 token 數；使用 API 金鑰時，顯示依提供者牌價估算的費用；使用訂閱時，顯示方案
  額度已用多少及何時重置。**停止** 可中途結束回答。
- **歷史記錄：** 每段對話都存在這台電腦上，可以再次開啟繼續，或在不需要時刪除。
- AI 對遊戲的了解來自它自己的訓練，可能已經過時；配置的數值來自規劃器。

**如何連線**（[網站上的逐步說明](https://mrtinotano.github.io/Exilewright/zh/#ai-chat)）：
1. **在這台電腦上：** 安裝 Ollama 或 LM Studio，下載模型並讓它保持執行（LM Studio 還要啟動本機伺服器）。在**連線**
   選擇它，再選擇模型。
2. **使用 API 金鑰：** 在 Anthropic、OpenAI 或 Google AI Studio 建立金鑰。在**連線**選擇該供應商，貼上金鑰並按下
   **儲存金鑰**。
3. **使用你的訂閱：** 安裝 Claude Code 或 Codex，在終端機執行一次 `claude` 或 `codex` 並登入。重新啟動 Exilewright，
   在**連線**選擇它。

## 疊加在遊戲上：裝備比較與查價
兩者都在「設定」中開啟，並且需在遊戲處於視窗全螢幕時使用（獨佔全螢幕下不會繪製任何內容）。
結果會顯示在游標旁的小視窗中。

**裝備比較**：這件物品比角色身上穿的更好嗎？
- 將游標移到遊戲中的物品上（地上、背包或倉庫中的物品，或商人販售的物品），然後按 Ctrl+C。
  應用程式會把物品放到 build 中所有適合的欄位，並計算有它與沒有它時的 build。
- 規劃器無法讀取角色實際穿戴的裝備，所以會從 build 的裝備開始；為空欄位複製的
  第一件物品會被視為正在穿戴的那件。或者改為與 build 本身的「裝備」比較。
- build 中沒有技能時，只會評估防禦與武器本身的傷害。規劃器無法計算的詞綴
  會列為未計入。

<p align="center"><img src="../site/media/compare.png" width="440" alt="比較視窗：一頂頭盔與角色身上穿戴的比較"></p>

**查價**：將游標移到物品上並按下快捷鍵（預設為 Ctrl+D，可更改）。
- 應用程式會向遊戲送出一次 Ctrl+C，並在官方交易網站上搜尋與你的物品相似的物品，做法與 Exiled Exchange 2
  相同：同一件傳奇、同一種武器或護甲類型，或同一個基底，連同其詞綴與傷害或
  防禦，每項最多比你的低 10%（設定：「數值下探」）。
- 它會列出要價最低的 5 件（每位賣家一筆刊登），並提供一個按鈕，可在網站上開啟相同的搜尋。
- **通貨與可堆疊的物品**（符文、精華、預兆、碎片⋯）會依遊戲的通貨交換
  （[poe2scout](https://poe2scout.com)）與交易網站的大宗交換定價，並計算你的堆疊總值。
- **未鑑定物品、技能寶石與換界石**會與相似的物品比較定價（基底與物品等級；等級與
  品質；階級與換界石提供的效果）。
- **深入搜尋**（設定）：找不到結果時，它會自動降低每一行的下限，或略過
  其中一行，以找出最接近的刊登。

<p align="center"><img src="../site/media/price.png" width="478" alt="查價視窗：一件傳奇物品在交易網站上的標價"></p>

**使用控制器時**：用控制器選取物品，讓滑鼠游標不要停在任何物品上，然後在鍵盤上按 Ctrl+C 或
快捷鍵。視窗會顯示在畫面頂端中央。

**依循 GGG 的規則打造**：按一次鍵，查一件物品。應用程式絕不讀取遊戲的記憶體或畫面，也絕不移動
滑鼠，符合 [GGG 對工具的規範](https://www.pathofexile.com/developer/docs)，因此不會掃描
整個背包。

## 物品過濾器
<p align="center"><img src="../site/media/filter.webp" width="820" alt="製作物品過濾器規則"></p>

它有自己的分頁。逐條規則建立過濾器：
- **篩選條件：** 來自遊戲資料的物品類別與基底、稀有度、物品與區域等級、品質、堆疊數量、
  換界石階級。
- **顯示方式：** 文字、邊框與背景顏色、文字大小、掉落音效、光柱、小地圖圖示。

可直接儲存到 `Documents/My Games/Path of Exile 2`，或下載。在遊戲中：選項 → 遊戲 → 物品過濾器。

## 模擬器
它有自己的分頁：在 3D 房間中，讓你 build 的技能對抗遊戲中的怪物。

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="模擬器中技能擊中怪物"></p>

### 畫面
配置與遊戲相仿：生命與能量護盾球、魔力、精魂與盛怒、以遊戲圖示顯示的增益與異常狀態，
以及位於中央的技能列。將游標移到技能上即可顯示其資訊；按鍵說明在
**?** 按鈕之後。

開啟模擬器時，側邊面板只顯示遊玩中會改變的項目（抗性、速度、承受傷害、恢復、
持續傷害⋯），上升為綠色、下降為紅色，其下則是各技能目前的每秒傷害。

場景中的按鈕：
- **敵人**：要放置的怪物、其等級、地圖，以及一個讓怪物像木樁一樣站著不動的核取方塊。
- **≡**：最近幾次命中、擊殺與承受傷害的戰鬥紀錄，並附上各技能的總計。
- **暫停**：時間、敵人與數值全部靜止。

### 操作
在「設定」中選擇，與遊戲的兩種配置相同：

| | 點擊移動 | W A S D |
|---|---|---|
| 移動 | 點擊（移動預設在滑鼠左鍵） | W A S D |
| 技能列 | 滑鼠左鍵、中鍵與右鍵，Q W E R T | 滑鼠按鍵，Q E R T F |

- 每個欄位都有你點擊它時放入的技能。
- **Ctrl+點擊**放置敵人，**Alt+拖曳**轉動鏡頭。
- 生命與魔力藥劑在 **1** 與 **2**，切換武器組則使用遊戲的按鍵。
- **控制器：** 左搖桿移動，右搖桿瞄準（否則以最近的敵人為目標），A X Y RB RT LB LT
  與右搖桿按下用於技能列，B 翻滾，方向鍵飲用藥劑。遊戲的控制器按鍵配置存放在
  它的程式中，所以這個配置是模擬器自己的。

### 敵人與地圖
- 敵人是遊戲中的怪物，具有各自的等級、生命、防禦與速度。你進入其仇恨範圍或擊中牠們後，
  牠們就會衝向你，並在你進入攻擊範圍後發動攻擊。
- **地圖：** 貼上遊戲中的換界石（對它按 Ctrl+C，任何遊戲語言皆可），或手動選擇其階級
  與詞綴。階級決定怪物的等級；怪物的詞綴會套用在每個敵人身上，玩家的
  詞綴則套用在你的角色身上。其點燃、冰緩與感電地面是房間中的一塊區域，會對你造成相應效果。
- 未模擬：地圖的獎勵，以及區域不時對玩家施加的詛咒（其數值不在
  遊戲的資料表中）。

### 你的角色
- **技能：** 手動使用的技能放在技能列上。持續型技能（光環、捷、增益、保留的召喚物、X 時施放）
  會在你的精魂足以負擔時啟用，依 build 的順序，而放在元技能寶石中的技能則由它來使用。
- **使用技能時移動：** 會讓你定身的技能會在整個使用時間內定身；不會的技能則依其
  自身的懲罰減慢你的速度。
- **魔力與盛怒：** 每次使用都依 Path of Building 2 的算法消耗魔力，而魔力依 build 的
  速率回復。盛怒依 build 所述獲得、提升攻擊傷害，並在 4 秒內沒有獲得時消失。
- **藥劑與護符：** 飲用會消耗充能並在其持續時間內恢復，擊殺則依怪物的
  稀有度補充充能。護符在其條件發生時（被冰凍、被點燃、被暈眩⋯）會自動使用。
- **打到你的攻擊：** 怪物的攻擊會依你的門檻、迴避與減傷，帶來遊戲中的異常狀態（點燃、感電、冰緩、冰凍、沉重暈眩、流血、中毒）。
  你的護甲、閃避、偏斜、格擋與抗性都會計入。

### 你的攻擊
- 命中會造成技能本身的傷害，並經過怪物防禦的減免：護甲、閃避、抗性與穿透。
- **異常狀態與狀態**遵循遊戲的規則與各怪物的門檻：感電、點燃、冰緩、冰凍、暈眩、
  流血、中毒、護甲破壞、觸電、被釘身、癱瘓、致盲、阻礙、曝曬⋯
- **詛咒與印記**會套用其寶石的效果（對較稀有的怪物效果較低）。
- **條件會計入：** 天賦樹與裝備對處於某狀態的敵人（被冰凍、滿血、稀有⋯）
  以及你自己處於某狀態時（近期擊殺過、低血量、被包圍⋯）的加成。

### 具有專屬機制的技能
每個技能都遵循其寶石本身的數值：連鎖、投射物、引信、詛咒延遲、持續時間、冷卻、充能。許多
技能還有自己的機制，例如：
- **圖騰與召喚物：** 每顆寶石召喚出的遊戲怪物，依其等級，具有各自的攻擊或法術、生命，
  以及你的召喚物詞綴。比起你，更靠近某個召喚物的敵人會攻擊它。
- **地面上的增益：** 鬥旗、咒符、奉獻地面、地脈。
- **能量與觸發：** X 時施放與各種祈願會依敵人的怪物強度獲得能量，並觸發其法術。
- **地面與遺留物：** 冰晶、旋風、碎裂地面、裂縫、長矛之錐的
  長矛、骨牢、毒素植栽的膿包、屍體核心。
- **消耗狀態或充能：** 元素崩裂、咒術枯萎、狙擊、碎骨、汲取異常狀態、各種波動。
- **死亡或引爆時的爆炸：** 屍體爆破、活體引爆、鮮血之捷、死懼碎擊、排斥。

當遊戲資料遺漏某個數值（時間、數量）時，程式碼會在 `note:` 註解中說明。使用
模擬器自訂值而非遊戲數值的數字，會以「~」標示。

### 技能外觀與遊戲一致
超過九十個技能使用遊戲本身的效果、顏色、時機與形狀，取自其特效檔案，並對照
遊戲的技能影片檢查過。尚未完成的技能則使用其元素較簡單的效果。

## 設定
它有自己的分頁：
- 查價的快捷鍵、聯盟、賣家與 ±%，以及裝備比較。
- 模擬器的按鍵。
- 一般：隨 Windows 啟動、只在通知區域顯示圖示（不顯示工作列按鈕），以及語言。

## 隱私
- 沒有帳號、遙測或分析。
- 你的 build 與設定留在你的電腦上（`%LOCALAPPDATA%\Exilewright`）。其中的 `log.txt` 記錄上次執行時出了什麼
  問題，且絕不會離開你的電腦。
- 它會向 GitHub 檢查自身是否有新版本，並且只有在你選擇更新時才會下載。
- 其他一切只有在你要求時才會送出：透過你選擇的網站匯入或分享的 build（pobb.in、
  poe.ninja、Maxroll、poe2db、pastebin、rentry）、你為物品查價或搜尋裝備時的官方交易網站，
  以及你為通貨或可堆疊物品查價時的 poe2scout。
- AI 聊天只會把你的訊息與開啟的配置送給你連接的 AI：你電腦上的模型伺服器、你儲存了 API 金鑰的提供者
  （Anthropic、OpenAI、Google；金鑰留在你的電腦，只會傳給該提供者），或你以訂閱登入的提供者自己的程式（Claude Code、Codex）。

## 意見回饋
發現錯誤、與遊戲不符的數值，或有想法？
[提出 issue](https://github.com/mrtinotano/Exilewright/issues/new/choose)（每種情況都有對應的表單）。

本專案不接受 pull request：它們會被自動關閉，請改為撰寫 issue。

## 開發者須知
### 從原始碼執行
- `python serve.py` 會在 http://127.0.0.1:8765 提供規劃器給瀏覽器使用（`start.cmd` 或
  `python serve.py open` 也會在該處開啟）。
- `python serve.py app` 會在自己的視窗中開啟（需要 `pip install pywebview`）。
- 在瀏覽器中建立的 build 只會留在瀏覽器：請用「匯出」與「匯入」帶過來。
- 應用程式所需的資料（`poe2_data/available/`，包含圖片）已在儲存庫中，所以複製後即可直接執行。
- 疊加在遊戲上的功能需要有 tkinter 的 Python；在 Windows 以外，請以
  `python3 serve.py overlay` 啟動伺服器。

### 建置發行版
`packaging/build_app.py` 會產生 `dist/Exilewright/Exilewright.exe`、可攜式 zip 與安裝程式（`packaging/installer.iss`，需要
Inno Setup 6）。它需要 Python 3.14 (python.org) 與 pywebview，版本依 `packaging/requirements.txt`（見
`packaging/build_app.py` 開頭）。在 macOS 上它會產生 `dist/Exilewright.app` 與 `dist/Exilewright.dmg`，使用
`packaging/requirements-mac.txt`：手動執行的工作流程 `.github/workflows/mac.yml` 會建置、簽署並公證。版本號是
`serve.py` 中的 `VERSION`：視窗標題、更新檢查與安裝程式都從這裡取得。

### 遊戲改版後重新產生資料
需要已安裝流亡黯道 2。
```
cd poe2_data/_tool
npm i
node extract.mjs "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2" ..
python -I available.py
python -I uniques.py
python -I mutated.py
python images.py "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2"   # needs Pillow
python -I pob2.py
```
- 一切都來自遊戲本身的資料表，涵蓋其十一種語言：寶石及其各等級數值、物品、傳奇、
  天賦樹與模擬器的怪物。
- `available.py` 結尾有一個自我檢查，若改版重新命名了它需要的欄位就會失敗。
- `pob2.py` 從 Path of Building 2 讀取資料表沒有說明的兩件事：每個輔助寶石的數值對
  計算有什麼作用（`pob2.json`），以及交易網站為每個物品詞綴編的編號（`trade_mods.json`）。

`AGENTS.md` 為程式開發助手說明專案的結構與規則。

## 支持
Exilewright 是免費的。如果它對你有幫助，而你想表達謝意，可以
[在 Ko-fi 請我喝杯咖啡](https://ko-fi.com/adriamartin)。謝謝！

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="在 Ko-fi 請我喝杯咖啡"></a>
