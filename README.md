<div align="center">

# 京东金融基金圈自动发帖 Skill

### 可复用的 Playwright CDP 浏览器自动化技能包 — 适配任意 AI Agent 框架

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue.svg)](#)
[![Playwright](https://img.shields.io/badge/Playwright-CDP-2EAD53.svg)](https://playwright.dev/)

</div>

> 一个基金咨询 + 持仓描述发布平台：在对话框里说出你想聊的基金、板块、涨跌、操作意图（加仓/减仓/持有），Skill 自动拉取实时行情数据、生成社区风格帖子、一键发布到京东金融基金圈。无需 API Key，纯 CDP 驱动。

---

## ✨ 功能特性

- **💬 对话式发布** — 安装 Skill 后，直接在任意对话框用自然语言说出你想聊的内容，AI 自动理解意图、拉取数据、生成帖子、发布。不用敲命令行。
- **🔌 CDP 连接** — 通过 Chrome DevTools Protocol 连接你已登录的 Chrome。不需要单独的无头浏览器，不需要重新登录，不需要管理 Cookie。
- **📊 数据源联动** — 自动对接京东金融持仓读取（jd-holdings-analyzer）和 A 股行情数据（westock：板块轮动、资金流向、技术指标），用真实数据驱动帖子内容，不是空口白话。
- **🤖 内容生成器** — 内置 6 种帖子风格，基于社区真实帖子语气分析，生成自然、有人味的基金动态 — 不是机器人味的"投资报告"。
- **📈 分析模式** — 接收结构化市场数据 JSON（MA/MACD/KDJ/RSI/布林带/资金流向），自动编织成社区风格的分析帖。适合有实时行情数据的 AI Agent 调用。
- **🌍 跨平台** — 提供 Windows（`.bat`/`.ps1`）、macOS、Linux（`.sh`）三套 Chrome 启动脚本，自动检测标准安装路径下的 Chrome。
- **🧩 Agent 就绪** — 附带 `SKILL.md` 文件，兼容任何支持 skill 文件的 Agent 框架。零硬编码路径，完全可移植。
- **🔒 安全** — 所有操作均在本地（127.0.0.1:9222），不存储任何凭证。自动生成的内容不含具体买卖建议，合规友好。

---

## 📋 前置条件

| 条件 | 最低要求 | 检查方式 |
|------|---------|---------|
| **Node.js** | >= 18 | `node -v` |
| **Google Chrome** | 任意近期版本 | 已安装即可 |
| **京东金融账号** | 已登录 | 在 Chrome 中打开 `https://jdjr.jd.com/` |
| **westock 数据源**（可选） | MCP 已连接 | 用于拉取实时行情、板块轮动、资金流向 |
| **jd-holdings-analyzer**（可选） | 本地 Skill 已安装 | 用于读取京东金融持仓数据 |

> 💡 本包**不包含** Chrome 本体 — 它是 200MB+ 的专有软件。启动脚本会自动检测你已安装的 Chrome，详见 [Chrome 检测](#-chrome-检测)。
>
> 💡 westock 和 jd-holdings-analyzer 为可选项 — 不接入也能用（手动输入内容发布），接入后可实现数据驱动自动生成。

---

## 🚀 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/qin-xun/jd-community-publisher.git
cd jd-community-publisher

# 2. 安装依赖
npm install

# 3. 启动 Chrome 调试模式（Windows）
scripts\start-chrome.bat
# macOS / Linux
chmod +x scripts/start-chrome.sh && scripts/start-chrome.sh

# 4. 在弹出的 Chrome 窗口中登录京东金融

# 5. 安装为 Agent Skill（复制到 skill 目录），然后在对话框输入：
#    "帮我发个基金圈：定投这东西，说白了就是跟自己较劲 📈"
```

---

## 📖 用法

### 对话式使用（推荐）

安装 Skill 后，**直接在任意对话框用自然语言输入**你想发的内容。AI 会自动理解你的意图，拉取实时行情数据，生成社区风格的帖子，一键发布到基金圈。

#### 场景一：吐槽基金涨跌

```
我想说一下黄金基金，贵金属板块今天跌了0.6%，吐槽一下
```

> AI 理解意图 → 拉取黄金 ETF 实时数据（RSI、MACD、资金流向）→ 生成吐槽风格帖子 → 发布

生成的帖子示例：
> "又绿了，黄金今天-0.6%，从4月10块跌到现在8.37已经16%了。钱包在滴血但人还得稳住，装死中，等反弹。📉"

#### 场景二：结合持仓描述操作意图

```
我的新能源基金今天涨了1.5%，想加仓，帮我发个基金圈说说
```

> AI 理解意图 → 可联动 jd-holdings-analyzer 读取持仓 → 生成基金动态帖 → 发布

生成的帖子示例：
> "终于回血了 📈 新能源今天+1.5%，没白等。比想象中强，之前的判断没错。准备加一点，方向对了就稳住。"

#### 场景三：分析型发帖（数据驱动）

```
帮我分析一下半导体板块的走势，发个基金圈帖子
```

> AI 理解意图 → 通过 westock 拉取半导体 ETF 的 K 线、技术指标、资金流向、板块轮动数据 → 生成分析型帖子 → 发布

生成的帖子示例：
> "半导体ETF现在1.127，今天-0.9%。技术面看，RSI才28.3超卖了，MACD绿柱在缩短有金叉迹象，KDJ超卖区了。不过主力5日净流出3.89亿，资金面不太好。个人觉得不急，再等等。大家怎么看？"

#### 场景四：纯情绪表达

```
今天大A又绿了，心态崩了，帮我发个基金圈发泄一下
```

> AI 理解意图 → 生成短评/吐槽风格帖子 → 发布

#### 场景五：复盘反思

```
这波科技板块调整给我上了一课，仓位管理太重要了，帮我发个复盘帖
```

> AI 理解意图 → 生成复盘反思风格帖子 → 发布

---

### 数据源联动

本 Skill 不只是个发帖工具 — 它是一个**基金咨询 + 持仓描述发布平台**，能联动多个数据源，用真实市场数据驱动帖子内容：

| 数据源 | 类型 | 提供什么 | 联动方式 |
|--------|------|---------|---------|
| **jd-holdings-analyzer** | 本地 Skill | 京东金融持仓列表（基金名称、金额、持仓收益、收益率） | AI 先读取持仓，再根据持仓情况生成帖子 |
| **westock MCP** | 行情数据源 | A 股/ETF 实时行情、K 线、技术指标（MACD/KDJ/RSI/布林带）、资金流向、板块轮动、龙虎榜 | AI 拉取市场数据，生成数据驱动的分析帖 |
| **用户对话输入** | 自然语言 | 基金名称、板块、涨跌、操作意图（加仓/减仓/持有）、情绪倾向 | AI 从对话中提取关键信息，驱动内容生成 |

**典型联动流程：**

```
用户对话输入                    数据源                     内容生成器                   发布
───────────────               ──────────                ──────────                 ──────────
"黄金基金跌了，          →   westock 拉取黄金ETF        →   generator.generateAnalysis()  →   CDP 发布到
 想减仓，帮我说说"            K线/技术指标/资金流向          生成分析型帖子                   京东基金圈
                             jd-holdings-analyzer
                             读取黄金持仓收益情况
```

> 💡 不接入数据源也能用 — 直接在对话框说出完整内容（如"帮我发个基金圈：定投这东西就是跟自己较劲"），AI 会直接发布你说的内容。

---

### 直接发布（精确控制）

如果你想完全控制发帖内容，也可以让 AI 直接发布你指定的话：

```
帮我发个基金圈：定投这东西，说白了就是跟自己较劲，管住手就赢了一半 📈
```

### 预览不发布

在任何场景下，加上"先看看"或"预览一下"即可只生成不发布：

```
帮我生成一个黄金基金的吐槽帖，先看看效果不发
```

### 环境诊断

如果发帖不成功，可以让 AI 运行环境诊断：

```
帮我检查一下基金圈发帖环境是否正常
```

检查项：Node 版本 → playwright-core 加载 → 生成器工作 → Chrome CDP 连接 → 京东页面找到 → iframe 加载 → 发布按钮存在 → 弹窗状态。

---

### 底层 CLI（Agent 内部调用）

以上对话式用法在底层通过 `node index.js` 执行。AI Agent 会根据你的对话意图自动构造参数：

```bash
# 直接发布指定内容
node index.js "你的文案内容"

# 自动生成 + 发布
node index.js --generate
node index.js --generate --fund "黄金" --change "+1.5%"
node index.js --generate --type "吐槽"   # 吐槽|复盘|互动|短评|基金
node index.js --generate --dry-run        # 只生成不发布

# 分析模式（结构化市场数据 → 社区帖）
node index.js --analysis '{"fundName":"黄金ETF","currentPrice":8.37,"changePct":"-0.6%","rsiValue":30.7,"recommendation":"观望"}'

# 环境诊断
node index.js --doctor
```

<details>
<summary><b>📋 分析 JSON 结构（点击展开）</b></summary>

当 AI Agent 通过 westock 拉取到市场数据后，会构造以下 JSON 传入生成器：

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `fundName` | string | 基金/ETF 名称 | `"黄金ETF华安"` |
| `fundCode` | string | 基金代码 | `"sh518880"` |
| `currentPrice` | number | 当前价格 | `8.37` |
| `changePct` | string | 今日涨跌幅 | `"-0.6%"` |
| `trendDesc` | string | 趋势描述 | `"从4月10元跌到8.37"` |
| `maSignal` | string | 均线信号 | `"多头排列"` |
| `macdSignal` | string | MACD 信号 | `"即将金叉"` |
| `kdjSignal` | string | KDJ 信号 | `"超卖"` |
| `rsiValue` | number | RSI 数值 | `30.7` |
| `bollPosition` | string | 布林带位置 | `"中下轨之间"` |
| `sectorName` | string | 板块名称 | `"贵金属"` |
| `sectorTrend` | string | 板块趋势 | `"调整中"` |
| `fundFlow` | string | 资金方向 | `"净流出"` |
| `fundFlowDesc` | string | 资金明细 | `"主力5日净流出3.89亿"` |
| `recommendation` | string | 操作建议 | `"观望"` |
| `reasoning` | string | 建议理由 | `"技术面超卖但主力仍在出货"` |
| `keyPoints` | string[] | 关键要点 | `["RSI超卖","MACD金叉迹象"]` |

</details>

---

## 🎭 内容生成器

内置 6 种帖子风格，源自社区真实帖子语气分析：

| 类型 | 风格 | 示例 |
|------|------|------|
| **吐槽** | 情绪宣泄 | "支棱起来了，持仓今天+1.5% 📈 继续拿。" |
| **复盘** | 经验总结 | "这波调整给我上了一课，仓位管理太重要了。" |
| **互动** | 讨论引战 | "大家觉得科技到位了吗？你们觉得呢？" |
| **短评** | 一句话情绪 | "服了这基怎么又绿了？？？？？" |
| **基金** | 数据结合 | "终于回血了 📈 黄金今天+1.5%，没白等。" |
| **分析** | 结构化数据 | "黄金ETF现在8.37，RSI才30.7超卖了..." |

语气指南（完整版见 [`references/tone-guide.md`](references/tone-guide.md)）：
- 说话像人，不像报告（"大A支棱了" 而不是 "市场表现亮眼"）
- 情绪真实 — 涨了开心，跌了吐槽
- 短句为主（1-4 句，不写长文）
- 口语化用词（"大A" "回血" "装死" "躺平"）
- 适度 emoji（1-2 个，不刷屏）

---

## 🏗️ 工作原理

```
┌─────────────┐     CDP      ┌──────────────┐     DOM      ┌───────────────┐
│  index.js    │──────────────│   Chrome      │─────────────│  京东基金圈     │
│              │  127.0.0.1   │  (已登录)      │             │  iframe        │
│  ┌────────┐  │    :9222     │               │             │  content.jr.   │
│  │generator│  │             │  jdjr.jd.com  │             │  jd.com/jrq   │
│  │  .js   │  │             │               │             │                │
│  └────────┘  │             └──────────────┘             └───────────────┘
└─────────────┘
```

**执行流程：**

1. `connectOverCDP` → 连接运行中的 Chrome（127.0.0.1:9222）
2. 查找 `jdjr.jd.com` 页面标签
3. 进入基金圈 iframe（`content.jr.jd.com/jrq`）
4. 如果 `--generate` → 调用 `generator.generate()` 生成内容
5. 如果 `--analysis` → 解析 JSON → `generator.generateAnalysis()`
6. 检查发帖弹窗是否打开；未打开则 `click({ force: true })` 点击 `img.publish`
7. 将内容输入 `textarea.rp-textarea`（Vue 原生 setter + `dispatchEvent('input')`）
8. 双重验证输入（`textarea.value` + `div.rp-editor.innerText`）
9. 点击 `div.pc-fbq-publish` 发布按钮
10. 检测结果：弹窗关闭 + 输入框清空 + Toast 积分提示 = 成功

**关键 DOM 选择器：**

| 元素 | 选择器 |
|------|--------|
| 发布按钮（入口） | `img.publish` / `img[src*="ic_fabuqi"]` |
| 发帖弹窗 | `div.pc-fbq` |
| 文本输入框 | `textarea.rp-textarea` |
| 发布按钮（弹窗内） | `div.pc-fbq-publish` |

---

## 🔍 Chrome 检测

本包**不包含** Chrome 本体。启动脚本会自动检测标准安装路径下的 Chrome：

| 平台 | 检测路径 |
|------|---------|
| **Windows** | `%ProgramFiles%\Google\Chrome\Application\chrome.exe`、`%ProgramFiles(x86)%\...`、`%LocalAppData%\...` |
| **macOS** | `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` |
| **Linux** | `/usr/bin/google-chrome`、`/usr/bin/google-chrome-stable`、`/usr/bin/chromium`、`/snap/bin/chromium` |

可通过 `CHROME_PATH` 环境变量覆盖：

```bash
# Windows
set CHROME_PATH=C:\MyPath\chrome.exe && scripts\start-chrome.bat

# macOS / Linux
CHROME_PATH=/opt/chrome/chrome ./scripts/start-chrome.sh
```

---

## ⚙️ 配置

所有配置通过环境变量（均可选）。在项目根目录创建 `.env` 文件：

```bash
# .env
CDP_URL=http://127.0.0.1:9222
CDP_PORT=9222
CHROME_PATH=                    # 留空则自动检测
CHROME_PROFILE=~/.chrome-debug-profile
PROXY_SERVER=                   # 如 http://127.0.0.1:7890
JD_URL=https://jdjr.jd.com/
```

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `CDP_URL` | `http://127.0.0.1:9222` | Chrome CDP 端点 |
| `CDP_PORT` | `9222` | Chrome 调试端口 |
| `CHROME_PATH` | 自动检测 | 自定义 Chrome 路径 |
| `CHROME_PROFILE` | `~/.chrome-debug-profile` | Chrome 用户数据目录 |
| `PROXY_SERVER` | （无） | HTTP/SOCKS5 代理 |
| `JD_URL` | `https://jdjr.jd.com/` | 目标 URL |

---

## 📁 项目结构

```
jd-community-publisher/
├── README.md               # 本文件
├── SKILL.md                # Agent skill 元数据 + 执行说明
├── package.json            # Node.js 包配置（playwright-core 依赖）
├── LICENSE                 # MIT 许可证
├── index.js                # 主脚本：CDP 连接、DOM 自动化、参数解析
├── generator.js            # 内容生成器：6 种帖子风格 + 分析模式
├── scripts/
│   ├── start-chrome.bat    # Chrome CDP 启动器 — Windows 入口
│   ├── start-chrome.ps1    # Chrome CDP 启动器 — Windows PowerShell
│   └── start-chrome.sh     # Chrome CDP 启动器 — macOS / Linux
└── references/
    └── tone-guide.md       # 社区语气指南（基于真实帖子分析）
```

---

## 🤖 作为 Agent Skill 使用

本包附带 `SKILL.md` 文件，任何支持 skill 文件的 Agent 框架都可以直接消费。安装后用户只需在对话框用自然语言输入，Agent 自动完成数据拉取 → 内容生成 → 发布的全流程。

**安装步骤：**

1. 将此目录放入 Agent 的 skill 搜索路径
2. 运行 `npm install`（安装 `playwright-core`）
3. 运行 `scripts/start-chrome` 启动 Chrome CDP
4. 在 Chrome 中登录京东金融

**安装后即可对话使用：**

```
用户: 黄金基金今天跌了0.6%，帮我吐槽一下发基金圈
Agent: [理解意图] → [拉取westock数据] → [生成帖子] → [CDP发布] → "已发布到基金圈 ✅"
```

**SKILL.md 包含：**

- **元数据**（名称、描述、版本、许可证）YAML 前置
- **触发词**，让 Agent 知道何时激活此 skill
- **前置条件**和快速开始清单
- **完整用法文档**（对话式 + 底层 CLI 参数）
- **分析 JSON 结构**，用于 AI 驱动发帖
- **DOM 选择器参考**，方便调试
- **技术备注**（iframe 穿透、Vue 响应式输入、成功检测）

---

## 🔒 安全与合规

- **纯本地** — 所有 CDP 操作目标为 `127.0.0.1:9222`，无外部网络请求
- **不存凭证** — 不存储任何 Cookie、Token 或登录信息
- **内容可控** — 可手动输入精确文案，也可自动生成
- **无股票推荐** — 自动生成内容不含具体买卖建议
- **分析帖** — 基于公开市场数据，作为个人观点分享，不构成投资建议

---

## 🤝 贡献

欢迎贡献！感兴趣的方面：

- **新帖子风格** — 在 `generator.js` 中添加社区风格
- **平台支持** — 改进 Chrome 检测以覆盖更多安装路径
- **选择器健壮性** — 京东金融 DOM 会变，帮忙保持选择器最新
- **语气指南** — 在 `references/tone-guide.md` 中补充更多真实示例

```bash
# Fork → 分支 → 提交 → PR
git checkout -b feature/new-post-style
# 修改代码
npm run doctor   # 验证环境正常
git commit -m "新增帖子风格"
git push origin feature/new-post-style
```

---

## 📄 许可证

[MIT](LICENSE) — 随便用，京东改了 DOM 别找我。

---

<div align="center">

**免责声明：** 本工具仅供学习和自动化用途。使用者需遵守京东金融社区规范。自动生成的内容基于市场数据，作为个人观点分享，不构成投资建议。

</div>
