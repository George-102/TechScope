# TechScope PRD v0.1

> 个人技术雷达（Personal Technology Radar）产品需求与数据模型定义
> 日期：2026-11-27 · 基线：`thought.md` · 状态：待评审
>
> 注：数据模型已简化。当前实际字段以 `DATA_GUIDE.md` 为准：仅 `name` / `quadrant` / `ring` / `description` / `lastUpdated`，`id` 由文件名派生，`history` 由版本链自动派生；不再使用 proficiency / evidence / experience / tags / isNew / 手写 history。卷期改为半年一期，固定 4 月 / 10 月发布，当期 volume 在半年内持续修改；独立的「成长轨迹」聚合页与时间线功能已取消，仅保留每项技术的 Blip history；「学习路线」功能与其数据已移除，档案页只保留技术清单。

---

## 1. 项目定位

**一句话**：用结构化、可视化的方式，持续记录个人技术认知、实践经验与投入优先级，部署为可公开访问的静态网站。

**核心区分**：

| 维度 | Thoughtworks Radar | TechScope |
| --- | --- | --- |
| 表达对象 | 团队对技术采用的集体判断 | 个人的认知、经验与投入优先级 |
| 数据粒度 | 技术名 + 环 + 象限 | 追加掌握程度、实践证据、成长历史 |
| 时间维度 | 每期发布快照 | 连续时间线 + 版本快照并存 |
| 演进方向 | 企业技术治理 | Personal → Team → Organization |

**目标（Phase 1）**：一个能上线、可交互、数据驱动的个人技术雷达。

**非目标（Phase 1）**：后端服务、用户系统、多人协作、CMS 后台、动态数据库。

---

## 2. 已锁定决策

| 决策项 | 结论 |
| --- | --- |
| 首版范围 | 先出 PRD + 数据模型，评审后进入 MVP |
| 界面语言 | 中文界面 + 英文技术名（象限/环/按钮中文，Python/Docker 等保留原名） |
| 初始数据 | 由助手生成 20–30 条示例，用户校正等级与描述 |
| 视觉风格 | 致敬 Thoughtworks：浅色底、四象限配色、细同心圆、克制排版 |
| 技术栈 | Astro + TypeScript + D3.js + SVG + Tailwind CSS + pnpm + mise |
| 部署 | GitHub Actions → GitHub Pages（静态，无服务端） |
| 项目名 | TechScope |

**两项优化决策**（相对 `thought.md` 的调整）：

1. **不引入 React**：D3 渲染通过 Astro `<script>` 以原生 TypeScript 实现，避免为单个交互组件引入 React 运行时。文档中的 `RadarChart.tsx` 改为 `radar.ts`。
2. **数据分层去重**：`radar.json` 只存版本元信息与 blip 布局；技术元数据以 Markdown frontmatter 为唯一事实来源；构建期按 `id` 合并。避免两处维护同一字段。

---

## 3. 概念模型

### 3.1 四象限（Quadrants）

| ID | 中文名 | 含义 | 示例 |
| --- | --- | --- | --- |
| `techniques` | 技术实践 | 方法、方法论、工程实践 | DDD · TDD · RAG · Agentic Workflow · CI/CD · SOLID |
| `tools` | 工具 | 开发工具与软件 | Git · Docker · mise · VS Code · pnpm · Obsidian |
| `platforms` | 平台与基础设施 | 运行时、数据设施、云平台 | Linux · PostgreSQL · Redis · GitHub Actions · Kubernetes |
| `languages-and-frameworks` | 语言与框架 | 编程语言、库、应用框架 | Python · TypeScript · React · Astro · FastAPI |

### 3.2 四环（Rings）

沿用 Thoughtworks 名称，赋予个人语义。**最内环为 Adopt，最外环为 Caution**（与截图一致）。

| ID | 中文名 | 个人语义 | 判定标准 |
| --- | --- | --- | --- |
| `adopt` | 熟练应用 | 已独立用于实际项目，理解核心原理 | 有可验证的项目/代码证据 |
| `trial` | 实践验证 | 已在项目中使用，正在验证适用场景 | 有 Demo 或真实使用记录 |
| `assess` | 学习研究 | 已了解原理，正在读文档/做调研 | 有笔记、学习记录或小型试验 |
| `caution` | 暂缓投入 | 暂不投入更多时间，或判断不适合当前路线 | 有明确的放弃/暂缓理由 |

> 术语统一为 **Caution**，不使用 `thought.md` 表格中出现的 `Hold`。

### 3.3 两个独立维度

**`ring` ≠ `proficiency`**。必须分开记录：

- `ring` 回答「这项技术是否值得我继续投入」——投入优先级。
- `proficiency` 回答「我掌握得怎么样」——能力水平（`beginner` / `intermediate` / `advanced` / `expert`）。

典型组合：`Caution + Expert`（已掌握但判断不再投入）、`Assess + Intermediate`（了解较多但无实践）。

---

## 4. 信息架构与路由

| 路由 | 页面 | 阶段 | 核心内容 |
| --- | --- | --- | --- |
| `/` | Overview | Phase 1 | 版本号、技术总数、象限/环分布、最近更新、方向摘要 |
| `/radar` | Radar | Phase 1 | 交互式雷达图、筛选、搜索、详情面板、列表切换 |
| `/technologies/[id]` | 技术详情 | Phase 1 | 介绍、掌握程度、实践经历、证据、资源、下一步 |
| `/technologies` | 技术档案列表 | Phase 2 | 卡片/表格全量浏览与排序 |
| `/evolution` | 成长历史 | Phase 2 | 单技术状态变化时间线 + 全量变更流 |
| `/roadmap` | 学习路线 | Phase 2 | 待投入技术、目标环、优先级 |
| `/about` | 关于 | Phase 2 | 个人背景、技术理念、证据入口 |

Phase 1 交付：`/`、`/radar`、`/technologies/[id]` 三个路由 + 全站布局。其余路由先建占位导航，Phase 2 填充。

---

## 5. 数据模型（核心）

### 5.1 文件职责

```
src/
├── content/technologies/*.md   # 技术元数据 + 详情正文（唯一事实来源）
├── data/
│   ├── radar.json              # 版本元信息 + blip 布局（angle）
│   └── categories.json         # 象限、环、能力等级的 ID → 中文名映射
└── lib/radar.ts                # 构建期合并、校验、统计、坐标计算
```

**规则**：技术属性（name / ring / proficiency / evidence / history …）只写在 Markdown frontmatter；`radar.json` 不重复这些字段，只保存 `id` 与布局 `angle`。构建期按 `id` 合并为 `Blip[]` 供页面消费。

### 5.2 TypeScript 类型

```ts
export type QuadrantId =
  | 'techniques'
  | 'tools'
  | 'platforms'
  | 'languages-and-frameworks';

export type RingId = 'adopt' | 'trial' | 'assess' | 'caution';

export type Proficiency = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Evidence {
  type: 'github' | 'blog' | 'project' | 'doc' | 'talk';
  title: string;
  url: string;
}

export interface HistoryEntry {
  date: string;        // YYYY-MM
  ring: RingId;
  note: string;
}

// Markdown frontmatter 的完整字段
export interface TechnologyMeta {
  id: string;                  // URL slug，小写连字符
  name: string;                // 保留英文原名
  quadrant: QuadrantId;
  ring: RingId;
  proficiency: Proficiency;
  description: string;         // 一句话简介
  experience: string;          // 实践经历概述
  evidence: Evidence[];        // 能力证明
  resources: Evidence[];       // 学习资源
  lastUpdated: string;         // YYYY-MM-DD
  isNew: boolean;              // 本期是否新增
  history: HistoryEntry[];     // 状态变化轨迹
  tags?: string[];             // 搜索与筛选辅助
}

// radar.json 中的布局条目
export interface BlipLayout {
  id: string;
  number: number;             // 跨版本固定编号
  angle: number;               // 0–1，环内相对角度；固定值保证 SSR/CSR 一致
}

export interface RadarVersion {
  version: string;             // e.g. "Vol. 01"
  date: string;                // YYYY-MM-DD
  title: string;
  tagline?: string;
  baseVersion?: string;        // 相邻上一版；首版省略
  removed?: string[];          // 相对上一版移除的技术 id
  blips: BlipLayout[];         // 当前版本完整节点列表
}

export interface SnapshotBlipLayout extends BlipLayout {
  ring: RingId;                // 新增当期的初始环，避免历史随元数据漂移
}

export interface RadarSnapshot {
  version: string;
  date: string;
  baseVersion?: string;
  added: SnapshotBlipLayout[]; // 相对上一版新增
  removed: string[];
  overrides: Record<string, RingId>;
}

// 运行时合并结果
export interface Blip extends TechnologyMeta, BlipLayout {}
```

### 5.3 `radar.json` 示例

```json
{
  "version": "Vol. 01",
  "date": "2026-11-27",
  "title": "Technology Radar",
  "tagline": "PERSONAL TECHNOLOGY LANDSCAPE · 2026",
  "baseVersion": "Vol. 00",
  "removed": [],
  "blips": [
    { "id": "python", "number": 20, "angle": 0.42 },
    { "id": "docker", "number": 14, "angle": 0.18 }
  ]
}
```

### 5.4 Markdown frontmatter 示例

文件：`src/content/technologies/python.md`

```yaml
---
id: python
name: Python
quadrant: languages-and-frameworks
ring: adopt
proficiency: advanced
description: 通用编程语言，用于后端、数据分析与 AI 应用
experience: 2 年项目实践，覆盖数据处理与 AI 应用开发
evidence:
  - type: github
    title: 个人项目仓库
    url: https://github.com/George-102
resources:
  - type: doc
    title: Python 官方文档
    url: https://docs.python.org/
lastUpdated: 2026-11-27
isNew: false
history:
  - date: 2025-05
    ring: assess
    note: 开始学习基础语法
  - date: 2025-10
    ring: trial
    note: 用于数据分析与项目开发
  - date: 2026-11
    ring: adopt
    note: 可独立构建实际项目
tags: [backend, data, ai]
---

## Overview
正文内容：技术介绍、使用场景、技术评价。

## Next Steps
下一步学习计划。
```

### 5.5 构建期校验

`src/lib/radar.ts` 在构建时执行：

1. 每个版本中的 `id` 必须存在对应 Markdown 文件。
2. `quadrant` / `ring` / `proficiency` 值必须在允许枚举内。
3. 同一版本内 `id` 与 `number` 唯一，`angle` 落在 `[0, 1]`。
4. 同一技术跨版本必须保留原 `number`，且编号移除后不得分配给其他技术；当前版本不能静默遗漏继承项。
5. `baseVersion` 必须存在且不能形成循环；所有快照必须位于当前版本的同一条线性继承链；新增、移除和覆盖项必须引用已登记技术。
6. 统计各象限、各环数量，供 Overview 使用。
7. 校验失败直接抛出，阻断构建。

### 5.6 版本快照

```
data/
├── radar.json                 # 当前版本
└── snapshots/
    ├── vol-01.json            # 冻结快照
    └── vol-02.json
```

发布新版本时：先将当前版本转换为相对上一版的差异快照，再更新当前数据。历史快照通过 `baseVersion` 指向上一版，只记录 `added`、`removed` 和环状态 `overrides`；共同技术自动继承，不要求同环。**禁止直接覆盖历史或改动已发布技术的固定编号。**

构建时从首版逐期解析。与上一版同象限、同环的技术复用原坐标；换环或换象限时保留编号并重新布局；新增节点避开同环已有节点。页面展示相对上一版的新增、移除、环内移动和不变数量。

---

## 6. 雷达图渲染与交互规范

### 6.1 几何布局

- SVG `viewBox="0 0 800 800"`，中心 `(400, 400)`。
- 象限分布（与截图一致）：

| 象限 | 位置 |
| --- | --- |
| Techniques | 左上 |
| Tools | 右上 |
| Platforms | 左下 |
| Languages & Frameworks | 右下 |

- 环半径（由内到外）：`Adopt 80` / `Trial 160` / `Assess 240` / `Caution 320`。
- 环标注位于象限边界，由内到外：`Adopt · Trial · Assess · Caution`。
- blip 坐标：`r = ringRadius - 40 + (indexInRing % 3) * 20`；`theta = quadrantStart + angle * 90°`。
- `angle` 从 `radar.json` 读取；缺省时按同环索引均匀分布并加固定种子微小抖动，保证 SSR 与 CSR 输出一致，避免 hydration 错位。
- 节点使用跨版本固定的 `number`；同一技术在相邻版本中保持同编号，换环时移动位置但不重新编号。

### 6.2 交互清单

| 交互 | 行为 |
| --- | --- |
| Hover | Tooltip：技术名、中文环名、掌握程度 |
| Click blip | 打开详情抽屉，显示简介、经历、证据、历史、资源 |
| 象限筛选 | 4 个 chip，多选；未选中项降透明度至 0.15 |
| 环筛选 | 4 个 chip，多选 |
| 搜索 | 按 `name` / `description` / `tags` 实时过滤 |
| 视图切换 | Radar ↔ List |
| 状态动画 | D3 transition 驱动 blip 在环间移动（版本切换时） |
| 键盘可达 | Tab 聚焦、Enter 打开、Esc 关闭详情 |

### 6.3 空状态与降级

- 无 JavaScript：显示静态 SVG 雷达图 + 纯技术列表（Astro SSR 输出）。
- 筛选无结果：显示「无匹配技术」与清除筛选按钮。

---

## 7. 视觉规范

| 项 | 值 |
| --- | --- |
| 页面背景 | `#FFFFFF` |
| 主文字 | `#1A1A1A` |
| 次文字 | `#6B6B6B` |
| 网格线 | `#E2E2E2` |
| Techniques | `#2E7D9A` |
| Tools | `#6B9E5C` |
| Platforms | `#D98B2B` |
| Languages & Frameworks | `#C6457A` |
| 强调色 | `#D40047`（按钮、链接 hover） |
| 字体 | `Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif` |
| 卡片圆角 | `4px`（克制，不用大圆角） |
| 响应式 | 桌面完整雷达；移动端 radar 横向滚动或缩放至视口宽 |

深色模式列入 Phase 2，不影响 Phase 1 结构。

---

## 8. 组件与目录结构

```
src/
├── components/
│   ├── radar/
│   │   ├── RadarChart.astro    # SVG 容器、静态兜底
│   │   ├── radar.ts            # D3 渲染、筛选、动画
│   │   ├── RadarFilters.astro  # 象限/环 chip + 搜索 + 视图切换
│   │   └── RadarTooltip.astro
│   ├── technology/
│   │   ├── TechnologyCard.astro
│   │   └── TechnologyDetail.astro
│   └── layout/
│       ├── Header.astro
│       ├── Footer.astro
│       └── StatCard.astro
├── content/technologies/       # 28 个 .md
├── data/
│   ├── radar.json
│   └── categories.json
├── lib/
│   ├── radar.ts                # 合并、校验、统计、坐标
│   └── types.ts
├── layouts/BaseLayout.astro
├── pages/
│   ├── index.astro
│   ├── radar.astro
│   └── technologies/[id].astro
└── styles/global.css
```

---

## 9. 部署方案

**前置**：仓库名未确认。若非 `username.github.io`，需在 `astro.config.mjs` 设置 `base: '/TechScope'`。

`.github/workflows/deploy.yml` 关键步骤：

1. `actions/checkout@v4`
2. `pnpm/action-setup@v4` + `actions/setup-node@v4`（Node 22，缓存 pnpm）
3. `pnpm install --frozen-lockfile`
4. `pnpm build`（输出 `dist/`）
5. `actions/upload-pages-artifact@v3`
6. `actions/deploy-pages@v4`

仓库需开启 Settings → Pages → Source: GitHub Actions。`mise.toml` 锁定 Node 与 pnpm 版本。

---

## 10. 开发任务拆解

| # | 任务 | 验收标准 |
| --- | --- | --- |
| T1 | 初始化 Astro + TS + Tailwind + D3 + pnpm/mise | `pnpm dev` 与 `pnpm build` 均通过 |
| T2 | 定义 `types.ts` / `categories.json` / `lib/radar.ts` | 构建期校验生效，故意写错枚举会阻断构建 |
| T3 | 生成 28 条示例技术 Markdown + `radar.json` | 四象限四环均有分布，编号与 angle 无冲突 |
| T4 | 全站布局 + 中文导航 + 全局样式 | 首页、雷达页、详情页导航连通 |
| T5 | Overview 页面 | 版本号、总数、象限/环分布、最近更新正确渲染 |
| T6 | Radar SVG 静态渲染（D3） | 四象限、四环、28 个 blip 位置正确 |
| T7 | 交互层：hover / click / 筛选 / 搜索 / 视图切换 | 全部交互可用，键盘可达 |
| T8 | 技术详情页 | frontmatter 与正文正确渲染，证据链接可点击 |
| T9 | GitHub Actions + Pages 部署 | push 到 main 后站点可公开访问 |
| T10 | 用户校正数据 + 版本快照 | 真实技术清单替换示例，冻结 vol-01 |

---

## 11. 待确认事项

以下信息未提供，实现时先用占位值，收到后替换：

| 项 | 占位值 | 影响 |
| --- | --- | --- |
| GitHub 用户名 / 仓库名 | `George-102` / `TechScope` | Pages URL、base 路径、Actions |
| 真实技术清单与掌握程度 | 附录 A 示例 | 全部技术数据 |
| 可公开证据链接 | `https://github.com/George-102` | 详情页证据区 |
| 首版版本与日期 | `Vol. 01` / `2026-11-27` | 版本号、快照文件名 |

---

## 附录 A：首批示例技术（28 条）

仅供结构验证与视觉填充，**需用户校正 ring 与 proficiency**。

### Techniques（6）

| 技术 | ring | proficiency |
| --- | --- | --- |
| CI/CD | adopt | advanced |
| DDD | trial | intermediate |
| TDD | trial | intermediate |
| RAG | assess | intermediate |
| Agentic Workflow | assess | beginner |
| SOLID | assess | intermediate |

### Tools（7）

| 技术 | ring | proficiency |
| --- | --- | --- |
| Git | adopt | expert |
| Docker | adopt | advanced |
| VS Code | adopt | advanced |
| pnpm | adopt | advanced |
| mise | trial | intermediate |
| Obsidian | assess | intermediate |
| Codex | assess | beginner |

### Platforms（6）

| 技术 | ring | proficiency |
| --- | --- | --- |
| Linux | adopt | advanced |
| PostgreSQL | trial | intermediate |
| GitHub Actions | trial | intermediate |
| Redis | assess | intermediate |
| AWS | assess | beginner |
| Kubernetes | caution | beginner |

### Languages & Frameworks（9）

| 技术 | ring | proficiency |
| --- | --- | --- |
| Python | adopt | advanced |
| TypeScript | adopt | advanced |
| JavaScript | adopt | advanced |
| Tailwind CSS | adopt | intermediate |
| React | trial | intermediate |
| Astro | trial | intermediate |
| FastAPI | trial | intermediate |
| Next.js | assess | beginner |
| C++ | caution | intermediate |

**分布**：Adopt 10 · Trial 8 · Assess 8 · Caution 2。
