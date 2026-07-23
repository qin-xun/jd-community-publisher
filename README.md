<div align="center">

# 京东金融基金圈自动发帖 Skill

### 可复用的 Playwright CDP 浏览器自动化技能包 — 适配任意 AI Agent 框架

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue.svg)](#)
[![Playwright](https://img.shields.io/badge/Playwright-CDP-2EAD53.svg)](https://playwright.dev/)

</div>

> 连接已登录的 Chrome，自动生成基金圈风格的帖子并发布 — 无需 API Key，无需无头浏览器农场，纯 CDP 驱动。

---

## ✨ 功能特性

- **🔌 CDP 连接** — 通过 Chrome DevTools Protocol 连接你已登录的 Chrome。不需要单独的无头浏览器，不需要重新登录，不需要管理 Cookie。
- **🤖 内容生成器** — 内置 6 种帖子风格，基于社区真实帖子语气分析，生成自然、有人味的基金动态 — 不是机器人味的"投资报告"。
- **📊 分析模式** — 接收结构化市场数据 JSON（MA/MACD/KDJ/RSI/布林带/资金流向），自动编织成社区风格的分析帖。适合有实时行情数据的 AI Agent 调用。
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

> 💡 本包**不包含** Chrome 本体 — 它是 200MB+ 的专有软件。启动脚本会自动检测你已安装的 Chrome，详见 [Chrome 检测](#-chrome-检测)。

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

# 5. 发布第一条帖子
node index.js "定投这东西，说白了就是跟自己较劲，管住手就赢了一半 📈"
```

---

## 📖 用法

### 直接发布

```bash
# 发布指定文案
node index.js "你的文案内容"

# 带标题
node index.js --title "今日复盘" "新能源终于支棱起来了"
```

### 自动生成 + 发布

```bash
# 随机生成一条基金动态并发布
node index.js --generate

# 只生成不发布（预览）
node index.js --generate --dry-run

# 根据基金数据生成
node index.js --generate --fund "黄金" --change "+1.5%"

# 指定帖子类型
node index.js --generate --type "吐槽"
# 可选类型: 吐槽 | 复盘 | 互动 | 短评 | 基金

# 指定主题
node index.js --generate --topic "科技板块"

# 组合使用
node index.js --generate --type "基金" --fund "新能源" --change "-2.3%" --dry-run
```

### 分析模式（结构化数据 → 社区帖）

当 AI Agent 有实时行情数据时，构造 JSON 传入即可：

```bash
# 通过命令行参数传入
node index.js --analysis '{"fundName":"黄金ETF华安","currentPrice":8.37,"changePct":"-0.6%","rsiValue":30.7,"macdSignal":"即将金叉","recommendation":"观望"}' --dry-run

# 通过文件传入
node index.js --analysis-file analysis.json
```

<details>
<summary><b>📋 分析 JSON 结构（点击展开）</b></summary>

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

### 环境诊断

```bash
node index.js --doctor
```

检查项：Node 版本 → playwright-core 加载 → 生成器工作 → Chrome CDP 连接 → 京东页面找到 → iframe 加载 → 发布按钮存在 → 弹窗状态。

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

本包附带 `SKILL.md` 文件，任何支持 skill 文件的 Agent 框架都可以直接消费。该文件包含：

- **元数据**（名称、描述、版本、许可证）YAML 前置
- **触发词**，让 Agent 知道何时激活此 skill
- **前置条件**和快速开始清单
- **完整用法文档**（所有 CLI 参数）
- **分析 JSON 结构**，用于 AI 驱动发帖
- **DOM 选择器参考**，方便调试
- **技术备注**（iframe 穿透、Vue 响应式输入、成功检测）

在支持 skill 的 Agent 框架中使用：

1. 将此目录放入 Agent 的 skill 搜索路径
2. 确保已运行 `npm install`（安装 `playwright-core`）
3. 确保 Chrome CDP 正在运行（`scripts/start-chrome`）
4. Agent 检测到触发词后调用 `node index.js` 并传入相应参数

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
