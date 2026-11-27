我认为这个想法非常值得做，而且它可以发展成一个长期维护的个人技术资产。

你真正想做的，其实不只是一个 Technology Radar 的可视化网站，而是一个 **Personal Technology Radar（个人技术雷达）**：用结构化、可视化的方式记录你接触过的技术、掌握程度、实践经验、技术判断，以及未来值得投入时间的方向。

我建议你直接以 Thoughtworks Technology Radar 为设计参考，但不要完全照搬。可以把它设计成一个支持个人使用、未来可以扩展为团队或公司的技术资产管理平台。

## **一、先理解 Technology Radar 的设计思想**

[How to create your enterprise technology radar | Thoughtworks China](https://images.openai.com/static-rsc-4/xGTlKiOcVUd-70K7dE8tPPOwS0M72jB_Z185csYf7VmNQhCLDDALJ02n3z08xrAu_x9MPa7R2Dfw3UQV9h10k54tQJWC9DZbd5e_q22zmTkNRtNyYZwIdZuF6Ldf2EEX0xfx4aMZcEHxzhOWv-TpsAsSQau3m9_obdpf_i7vOA0?purpose=inline)

[thoughtworks.com](https://www.thoughtworks.com/en-cn/insights/blog/technology-strategy/how-to-create-your-enterprise-technology-radar?utm_source=chatgpt.com)

Thoughtworks 的 Technology Radar 有两个核心维度：

**1. Quadrants（象限）：按照技术领域分类**

经典的四个象限是：

| 象限                   | 含义           | 个人版示例                         |
| ---------------------- | -------------- | ---------------------------------- |
| Techniques             | 技术实践与方法 | DDD、TDD、RAG、Agentic Workflow    |
| Tools                  | 工具           | Git、Docker、mise、Codex           |
| Platforms              | 平台与基础设施 | Linux、Kubernetes、GitHub Actions  |
| Languages & Frameworks | 编程语言与框架 | Python、TypeScript、React、FastAPI |

**2. Rings（环）：按照技术采纳程度分类**

| 环     | Thoughtworks 原始含义      | 个人版建议               |
| ------ | -------------------------- | ------------------------ |
| Adopt  | 值得采纳，已经形成稳定实践 | 熟练使用，已用于实际项目 |
| Trial  | 值得尝试，正在验证价值     | 正在学习或项目实践       |
| Assess | 值得评估，需要进一步研究   | 已了解原理，尚未深入实践 |
| Hold   | 暂缓采用，谨慎投入         | 暂时不推荐投入更多时间   |

这里有一个非常重要的区别：

**Thoughtworks 的 Radar 主要表达技术团队对技术采用的集体判断，而你的个人 Radar 应该表达个人的技术认知、实践经验和投入优先级。**

因此，我建议保留四象限和四个环，但对环的定义进行个人化调整。

## **二、我建议你重新设计个人版的数据模型**

这里我认为是整个项目最值得认真设计的部分。

如果只是把 Python、React、Docker 等技术放进雷达图，你最终得到的只是一个技术收藏夹，而不是能力档案。

我建议每个技术节点（Blip）都包含以下信息：

| 字段        | 含义         | 示例                   |
| ----------- | ------------ | ---------------------- |
| name        | 技术名称     | Python                 |
| quadrant    | 所属象限     | Languages & Frameworks |
| ring        | 当前状态     | Adopt                  |
| description | 技术简介     | 通用编程语言           |
| proficiency | 掌握程度     | Advanced               |
| experience  | 实践经验     | 2 年                   |
| evidence    | 能力证明     | 项目、GitHub 仓库      |
| resources   | 学习资源     | 官方文档、技术文章     |
| lastUpdated | 最近更新时间 | 2026-11-27             |
| history     | 历史变化     | Trial → Adopt          |

### **1. 四个象限**

我建议第一版沿用 Thoughtworks 的四象限，方便理解，也方便未来扩展。

## **Techniques**

技术实践与方法论

DDD · TDD · RAG · Agentic Workflow · CI/CD · SOLID

## **Tools**

开发工具与软件

Git · Docker · mise · VS Code · Codex · Obsidian

## **Platforms**

平台与基础设施

Linux · AWS · PostgreSQL · Redis · Kubernetes

## **Languages & Frameworks**

语言与框架

Python · TypeScript · C++ · React · FastAPI · Astro

### **2. 四个环：重新定义个人能力状态**

我建议不要直接把 Thoughtworks 的 Adopt、Trial、Assess、Caution 等同于你的技术掌握程度。

可以保留原始名称，同时增加个人能力语义：

**Adopt**

熟练应用

已经具备独立使用能力，理解核心原理，并在实际项目中积累了经验。

**Trial**

实践验证

已经开始在项目中使用，正在验证技术的适用场景和最佳实践。

**Assess**

学习研究

已经了解基本原理，正在阅读资料、完成 Demo 或开展技术调研。

**Caution**

暂缓投入

暂时不准备投入更多时间，或者已经发现它不适合当前的技术路线。

另外，我建议单独设计 `proficiency` 字段，例如 Beginner、Intermediate、Advanced、Expert。

这样可以避免一个问题：你正在使用某个技术，不代表你已经掌握它；你熟练掌握某个技术，也不代表它就是未来值得重点投入的方向。

**技术投入状态和个人技术能力应该是两个不同维度。**

## **三、技术架构：我推荐 Astro + TypeScript + D3.js**

考虑到你已经接触过 Astro、pnpm、mise 和 GitHub Pages，我不建议为了这个项目重新引入一套复杂的技术栈。

## **推荐技术架构**

**Astro**

静态网站生成框架 · 页面与路由

**TypeScript**

数据模型与类型安全

**D3.js / SVG**

雷达图与交互可视化

**JSON / Markdown**

技术数据、能力档案、历史版本

**GitHub Actions → GitHub Pages**

自动构建与静态部署

具体技术选型：

| 技术         | 用途         | 推荐程度 |
| ------------ | ------------ | -------- |
| Astro        | 网站框架     | 必选     |
| TypeScript   | 类型系统     | 必选     |
| D3.js        | 雷达图可视化 | 推荐     |
| SVG          | 绘制雷达图   | 推荐     |
| Tailwind CSS | 页面样式     | 可选     |
| Markdown     | 技术详情文档 | 推荐     |
| JSON         | 雷达数据存储 | 必选     |

### **一个更省事的方案：直接复用 Thoughtworks 的开源项目**

[Living Documentation](https://images.openai.com/static-rsc-4/zwWnq41c1RrmTappWfWdz9T5LognFFJ1Jg1bpdr0oZZIsRnvLr6dkGlLpqfJj3MDpYaO-KCyYYXd4Ieb9umH0idZnwcYzUb9He8yvTX4915VXR1lEQFGOlZRD4PyNHmX-5Nluf9us6vXXK7T4X0XOZNVaj5DXhDyW0H8S6Qj8M4?purpose=inline)

**Build Your Own Radar**

Thoughtworks 官方开源项目

[GitHub 仓库](https://github.com/thoughtworks/build-your-own-radar?utm_source=chatgpt.com) · [在线演示](https://radar.thoughtworks.com/?utm_source=chatgpt.com)

我专门查了一下，这个项目本身就支持从 Google Sheets、CSV 或 JSON 数据生成交互式雷达图。它的基础数据结构包含：

```
name
ring
quadrant
isNew
description
```

所以你完全可以先用它快速验证雷达图效果，不需要从零实现雷达坐标、环形区域和节点布局。

GitHub+1



不过有两个注意事项：

- 它的开源许可证是 AGPL-3.0。如果你打算深度修改并长期维护，需要先评估许可证义务。
- 如果你想实现技术能力详情、个人学习档案、历史版本和独特 UI，我更倾向于自己实现 Astro + D3.js 版本，把雷达图当作一个独立组件。

我的建议是：**参考它的可视化实现，但自己掌握数据模型和业务逻辑。**

## **四、网站应该有哪些页面？**

我建议不要只做一个雷达图首页，而是把它设计成一个完整的个人技术能力档案网站。

# **Technology Radar**

Vol. 01

PERSONAL TECHNOLOGY LANDSCAPE · 2026

# **48**

Tracked Technologies

# **12**

Adopted Technologies

**Technology Radar**

[The Thoughtworks Technology Radar - by Abi Noda](https://images.openai.com/static-rsc-4/I59CQGMkChz4Zf9O_8RkRI8S5PDv3hbSgw1qEF8Zp_CHCr9yCsWvxB3_lNQXReRp6vvMAl8B89Ubx4f7zBAreT8HXfwkFa0E77GaWRTUAlBu1RqInzMWhXsqIOHr4z7QJCCVbskC2FR3iUfwfl9SAr6617gldxjWFnnu7pERsBo?purpose=inline)

[newsletter.getdx.com](https://newsletter.getdx.com/p/thoughtworks-tech-radar?utm_source=chatgpt.com)

交互式雷达图：支持点击节点、筛选象限、切换状态和搜索技术。

**Recent Updates**

- Python：Trial → Adopt

- Agentic Workflow：Assess → Trial

- mise：Assess → Trial

- Domain-Driven Design：Trial → Adopt

  以上是界面示意数据，不代表你的实际能力评价。

具体建议设计以下六个模块：

**1. Overview（总览）**

网站首页，展示：

- 当前 Radar 版本，例如 Vol. 01。
- 技术总数、四个象限的技术数量。
- 各个环的分布情况。
- 最近更新的技术。
- 个人技术发展方向。

**2. Radar（核心雷达图）**

这是整个网站最重要的功能。

交互建议：

- 点击技术节点，弹出详情面板。
- 鼠标悬停显示技术名称。
- 支持四象限筛选。
- 支持 Adopt、Trial、Assess、Caution 筛选。
- 支持技术名称搜索。
- 支持节点状态变化动画。
- 支持雷达图与技术列表切换。

**3. Technologies（技术档案）**

将所有技术以列表或卡片形式呈现。

每个技术都有自己的详情页，例如：

```
/technologies/python
```

内容包括：

- 技术介绍。
- 掌握程度。
- 实践经历。
- 使用场景。
- 相关项目。
- GitHub 仓库。
- 学习笔记。
- 技术评价。
- 下一步学习计划。

**4. Evolution（技术成长历史）**

这是我特别建议你加入的功能。

你可以记录每个技术的状态变化：

**Python 技术成长轨迹**

1. **2025-05 · Assess**

   开始学习 Python，掌握基础语法。

2. **2025-10 · Trial**

   开始使用 Python 进行数据分析和项目开发。

3. **2026-05 · Trial**

   深入学习高级 Python、异步编程和工程实践。

4. **2026-11 · Adopt**

   能够独立使用 Python 构建实际项目。

示意时间线，实际状态应根据项目证据确定。

以后你就能清楚地看到，自己过去一年究竟成长了多少。

**5. Learning Roadmap（学习路线）**

记录未来准备投入的技术：

- Next.js
- Kubernetes
- Agentic RAG
- Multi-Agent Systems
- Distributed Systems

可以与 Radar 联动，例如某个技术从 Assess 进入 Trial 时，自动成为当前实践目标。

**6. About（关于）**

介绍个人技术背景、研究方向、项目经历和技术理念。

未来团队版可以把它扩展为 Organization Profile。

## **五、数据存储：不要把技术信息直接写在页面组件里**

这是整个项目能否长期迭代的关键。

我建议采用 Data-driven Architecture（数据驱动架构）。

例如：

```
src/
├── components/
│   ├── radar/
│   │   ├── RadarChart.tsx
│   │   ├── RadarBlip.tsx
│   │   ├── RadarTooltip.tsx
│   │   └── RadarFilters.tsx
│   ├── technology/
│   │   └── TechnologyCard.astro
│   └── layout/
│
├── content/
│   └── technologies/
│       ├── python.md
│       ├── typescript.md
│       ├── docker.md
│       └── agentic-workflow.md
│
├── data/
│   ├── radar.json
│   ├── categories.json
│   └── history.json
│
├── layouts/
├── pages/
│   ├── index.astro
│   ├── radar.astro
│   ├── technologies/
│   ├── evolution.astro
│   └── roadmap.astro
│
└── styles/
```

其中，`radar.json` 负责雷达图的结构化数据。

例如：

```
{
  "version": "Vol. 01",
  "date": "2026-11-27",
  "technologies": [
    {
      "id": "python",
      "name": "Python",
      "quadrant": "languages-and-frameworks",
      "ring": "adopt",
      "proficiency": "advanced",
      "description": "A versatile programming language.",
      "experience": "Practical project development",
      "evidence": [
        {
          "type": "github",
          "url": "https://github.com/George-102"
        }
      ],
      "lastUpdated": "2026-11-27",
      "isNew": true
    }
  ]
}
```

每个技术的详细资料单独放在 Markdown 文件中，避免 JSON 越来越庞大。

例如 `python.md`：

```
---
title: Python
ring: adopt
quadrant: languages-and-frameworks
proficiency: advanced
---

## Overview

我的 Python 技术能力与实践经历。

## Experience

- 项目开发
- 数据分析
- AI 应用开发

## Projects

- 项目 A
- 项目 B

## Learning Resources

- Fluent Python
- Python 官方文档

## Next Steps

- 深入异步编程
- 深入理解 Python 内部机制
```

这样做的好处是：

1. 数据与 UI 完全解耦。
2. 修改技术状态不需要修改组件。
3. 可以轻松实现搜索、筛选和统计。
4. 可以通过 Git 追踪每次数据变化。
5. 将来可以替换前端框架，而不必重建数据。

## **六、GitHub Pages 部署方案**

适合第一阶段

你不需要购买服务器，也不需要数据库。

推荐采用：

**修改 JSON / Markdown**

**Git Commit & Push**

**GitHub Actions**

**Astro Build**

**GitHub Pages**

GitHub Pages 负责托管静态页面，GitHub Actions 负责自动构建和发布。

需要注意：GitHub Pages 本身不提供动态数据库或后台服务，所以第一版的数据修改通过 Git 提交完成即可。

以后如果想要一个 Web 管理后台，可以再考虑：

- Decap CMS：通过 Git 管理 Markdown 内容。
- GitHub Issues / Pull Requests：作为技术更新申请机制。
- Supabase：需要多人实时协作、用户权限和数据库时再引入。

第一阶段千万不要提前引入复杂的后端系统。

## **七、未来如何扩展为团队或公司版本？**

我认为你可以从一开始就给数据模型预留扩展空间，但暂时不需要实现团队功能。

Thoughtworks 的 Neal Ford 曾经专门讨论过这个问题：个人应该有一套帮助职业发展决策的 Radar，公司也应该有一套指导技术选型和技术方向的 Radar。两者的目标并不相同。

Thoughtworks Singapore+1



我建议未来扩展为三个层次：

| 版本               | 核心目标     | 主要功能                               |
| ------------------ | ------------ | -------------------------------------- |
| Personal Radar     | 个人能力管理 | 技术能力、实践经历、成长历史           |
| Team Radar         | 团队技术管理 | 技术栈、成员能力、技术评审             |
| Organization Radar | 企业技术治理 | 技术选型、技术标准、技术风险、技术战略 |

尤其是团队版，可以增加：

- 技术提案（Technology Proposal）。
- 技术评审（Technology Review）。
- 团队成员投票。
- 技术采纳决策记录。
- 技术生命周期管理。
- 不同项目的技术栈对比。

例如，团队成员提交一项技术提案，经过讨论后，将其从 Assess 调整为 Trial，最终由团队负责人审核。

这就从一个简单的技术展示网站，发展成了一个轻量级的 Technology Governance Platform（技术治理平台）。

## **八、实际开发路线**

我建议分三个阶段完成，不要一开始就追求大而全。

1. **Phase 1：MVP — 个人技术雷达**

   优先实现

   - 创建 Astro 项目。
   - 设计四象限雷达图。
   - 实现四个技术状态环。
   - 使用 JSON 管理技术数据。
   - 实现技术节点点击和详情展示。
   - 实现搜索与分类筛选。
   - 部署至 GitHub Pages。

   目标：先拥有一个真正可用的个人技术雷达。

2. **Phase 2：个人技术成长管理**

   - 建立独立的技术详情页。
   - 增加能力等级与实践证据。
   - 实现技术状态历史记录。
   - 增加技术成长时间线。
   - 增加学习路线管理。
   - 实现多个 Radar 版本切换。

   目标：让网站成为长期维护的个人技术档案。

3. **Phase 3：团队协作平台**

   - 引入用户身份与权限。
   - 实现技术提案与审核。
   - 实现多人协作更新。
   - 建立团队技术雷达。
   - 增加组织级技术治理功能。

   目标：从个人项目演进为可复用的产品。

## **九、我对这个项目的几个额外建议**

**1. 一定要保留历史版本。**

不要直接覆盖旧的 Radar 数据。

例如：

```
data/
├── current.json
└── snapshots/
    ├── vol-01.json
    ├── vol-02.json
    └── vol-03.json
```

这样你可以比较不同时间点的技术能力变化，甚至生成技术成长趋势图。

**2. 技术能力必须有证据。**

不要仅仅因为学习过 Python，就把 Python 放到 Adopt。

建议每个技术都尽可能关联：

- GitHub 项目。
- 实际开发经历。
- 技术博客。
- 学习笔记。
- 代码实践。
- 技术方案与设计文档。

这会让整个网站更有可信度，也能成为未来求职、实习和展示工程能力的材料。

**3. 不要把 Radar 做成普通的技能熟练度雷达图。**

传统技能雷达图通常是 Python 90 分、Java 80 分、C++ 70 分。

但 Technology Radar 的价值在于：它不仅记录你已经掌握什么，还记录你正在关注什么、正在实践什么，以及你认为哪些技术值得投入。

这两种设计理念有本质区别。

## **十、最终技术选型**

**Personal Technology Radar**

Recommended Stack

# **Astro + TypeScript + D3.js**

Static-first · Data-driven · Git-based · Extensible

| 模块            | 技术            |
| --------------- | --------------- |
| Framework       | Astro           |
| Language        | TypeScript      |
| Visualization   | D3.js + SVG     |
| Styling         | Tailwind CSS    |
| Content         | Markdown + JSON |
| Package Manager | pnpm            |
| Runtime Manager | mise            |
| CI/CD           | GitHub Actions  |
| Hosting         | GitHub Pages    |

**参考项目**

- [Thoughtworks Build Your Own Radar](https://github.com/thoughtworks/build-your-own-radar?utm_source=chatgpt.com)
- [D3.js 官方网站](https://d3js.org/?utm_source=chatgpt.com)
- [Astro 官方网站](https://astro.build/?utm_source=chatgpt.com)
- [Astro 部署到 GitHub Pages](https://docs.astro.build/en/guides/deploy/github/?utm_source=chatgpt.com)

**最后，我想强调一个产品设计上的建议：**

你可以把这个项目命名为 **My Tech Radar**，或者更有产品感一些，叫 **TechScope**。

我更倾向于 TechScope，因为未来它不必局限于个人技术能力记录，还可以扩展为团队技术资产管理和技术决策平台。

第一版就专注于一件事：**让你能够通过一个漂亮的交互式雷达图，清楚地知道自己现在掌握什么、正在研究什么，以及下一步应该学习什么。**

下一步，我建议先制定一份正式的 PRD，明确页面结构、交互设计、数据模型、组件划分和开发任务，再交给 Codex 按模块实现，避免一开始就让 AI 一次性生成整个项目。