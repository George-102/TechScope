# TechScope 真实数据替换指南（精简版）

> 数据模型：**每个技术一个 Markdown，只写 5 个字段**。  
> 历史不手写——由版本快照自动派生。  
> 卷期：每半年一期，**4 月 / 10 月**发布，Like Thoughtworks。  
> 不需要 `id` / `proficiency` / `experience` / `evidence` / `resources` / `tags` / `isNew` / `history`。

当前真实清单（19 项）：`mise` · `git` · `linux` · `codex` · `vscode` · `obsidian` · `github` · `agentic-workflow` · `tdd` · `ddd` · `java` · `python` · `markdown` · `harness-engineering` · `user-story` · `ci-cd` · `software-design-principles` · `microservices` · `uv`。

---

## 1. 最小模板

新建 `src/content/technologies/rust.md`：

```markdown
---
name: "Rust"
quadrant: languages-and-frameworks
ring: assess
description: "系统级编程语言，关注内存安全与并发模型"
lastUpdated: "2026-11-28"
---

自上次评估以来，Rust 的内存安全模型与工具链持续成熟。我们保持其在 Assess，重点观察它在特定场景下的投入产出比。

目前仍未出现足够强的项目需求，来支撑更深入的实践投入。下一步将继续关注生态变化，再决定是否进入 Trial。
```

复制这个文件，改 5 个字段 + 写几段正文即可。**不再写 `## Overview` / `## Next Steps` 标题**；正文本身就是多段叙述，像 Thoughtworks Radar 一样说明判断与取舍。

---

## 2. 字段说明

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 技术显示名，保留英文原名（如 `Python`、`Docker`） |
| `quadrant` | 是 | 四选一，见下表 |
| `ring` | 是 | 四选一，见下表 |
| `description` | 是 | 一句话摘要，用于卡片、搜索与 tooltip；详情页显示的是下方正文 |
| `lastUpdated` | 是 | 实际修改日期 `YYYY-MM-DD`；与卷期发布日无关 |

`---` 之后的正文写 2–3 段话，像 Thoughtworks 的 blip 描述一样说明「为什么在这个环、有什么取舍」。正文会出现在：

- 技术详情页（标题下方，取代 `description`）
- 雷达点击节点后的详情抽屉
- 象限页：默认显示正文首段预览，点击「展开更多」查看完整正文与历史

### 文件名 = id

- `rust.md` → id 是 `rust`
- 只能用小写字母、数字、连字符：`agentic-rag` ✅ / `Agentic_RAG` ❌ / `mise--dev` ❌
- 文件名一旦发布就不要改

### quadrant 四选一

| 值 | 含义 |
| --- | --- |
| `techniques` | 技术实践：DDD、TDD、CI/CD、RAG |
| `tools` | 工具：Git、Docker、VS Code、pnpm |
| `platforms` | 平台与基础设施：Linux、PostgreSQL、Redis、AWS |
| `languages-and-frameworks` | 语言与框架：Python、TypeScript、React、Astro |

### ring 四选一

| 值 | 含义 | 判断标准 |
| --- | --- | --- |
| `adopt` | 熟练应用 | 已独立用于实际项目，理解核心原理 |
| `trial` | 实践验证 | 已在项目/Demo 中使用，正在验证 |
| `assess` | 学习研究 | 已了解原理，正在调研或做小试验 |
| `caution` | 暂缓投入 | 明确判断不适合当前路线 |

---

## 3. 卷期规则：每半年一期，4 月 / 10 月

`src/lib/volume.ts` 定义了排期，规则与 Thoughtworks 一致：

| 时间段 | 卷期 | 固定发布日 |
| --- | --- | --- |
| 1–3 月 | 仍属上一年 H2 | 上一年 `10-01` |
| 4–9 月 | 当年 H1 | 当年 `04-01` |
| 10–12 月 | 当年 H2 | 当年 `10-01` |

示例：

- `2026-05-20` → `Vol. 2026 H1`，`2026-04-01`
- `2026-11-28` → `Vol. 2026 H2`，`2026-10-01`
- `2027-01-15` → `Vol. 2026 H2`，`2026-10-01`

工具函数：`volumeForDate(date)`、`previousVolume(info)`、`nextVolume(info)`、`volumeSlug(version)`。

**当期 volume 是「活的」**：4 月或 10 月发布后，半年内你可以随时改 Markdown 的 `ring` / `description` / `lastUpdated`，不新建 volume。网站构建后，当期历史以该 volume 的固定发布月记录「当前状态」。

---

## 4. 历史是自动生成的

**不要写 `history`。** 构建时沿版本链自动推导：

1. 技术首次出现的 volume → `Vol. 2026 H1 纳入雷达（Trial）`
2. 下一期 ring 变化 → `Vol. 2026 H2：Trial → Adopt`
3. 移除后重新加入 → 记为新起点

日期取 volume 的发布月（`YYYY-MM-01` 的前 7 位）；环名取 `categories.json` 的 `label`。

出现在：技术详情页折叠区、雷达详情抽屉、象限页（默认首段预览 + 展开全文）。独立的「成长轨迹」聚合页与时间线功能已取消；历史卷期页只显示到该卷期日期为止的变更。

---

## 5. 怎样切换 volume

不需要为每次修改发新版。**只在 4 月 / 10 月切换**：

1. **冻结上一期**：把当前 `radar.json` 变成快照文件，例如 `src/data/snapshots/vol-2026-h2.json`

```json
{
  "version": "Vol. 2026 H2",
  "date": "2026-10-01",
  "added": [
    { "id": "python", "number": 12, "angle": 0.15, "ring": "adopt" },
    { "id": "new-tech", "number": 13, "angle": 0.3, "ring": "assess" }
  ],
  "removed": [],
  "overrides": {}
}
```

> `added` 写当时**所有**技术，每条带当时的 `ring`。这一步固定「上一期状态」。

2. **升当前版本**：`radar.json` 改为下一期

```json
{
  "version": "Vol. 2027 H1",
  "date": "2027-04-01",
  "title": "Technology Radar",
  "tagline": "PERSONAL TECHNOLOGY LANDSCAPE · 2027",
  "baseVersion": "Vol. 2026 H2",
  "removed": [],
  "blips": [
    { "id": "python", "number": 12, "angle": 0.15 },
    { "id": "new-tech", "number": 13, "angle": 0.3 }
  ]
}
```

3. 之后半年内只改 Markdown（改环、加技术、删技术），不再动快照。

当前示例数据：`Vol. 2026 H1`（快照 `vol-2026-h1.json`）→ `Vol. 2026 H2`（当前）。

---

## 6. `radar.json` 规则

| 字段 | 规则 |
| --- | --- |
| `version` | 形如 `Vol. 2026 H1` / `Vol. 2026 H2`，与 `date` 对应的半年卷期一致 |
| `date` | 固定发布日：`04-01` 或 `10-01` |
| `id` | 必须对应一个同名 `.md` 文件 |
| `number` | 正整数，**跨版本固定、唯一、移除后永不复用**；当前 19 项占 1–19，新增从 20 起 |
| `angle` | 填 0–1 即可；雷达坐标由官方布局算法生成，不用精调 |
| `blips` | 当前版本**完整**节点列表 |
| `removed` | 相对上一版移除的 id 列表 |

**新增技术**：建 `.md` + 在 `blips` 加一条。  
**删除技术**：删 `.md` + 从 `blips` 移除 + 把 id 加进 `removed`（三处都要）。  
**只建 `.md` 不登记**：详情页构建会崩。

硬规则：所有快照必须连成一条 `baseVersion` 链；`current.blips` 不能漏掉继承技术；编号不能变。

---

## 7. 验证

```bash
mise run verify
mise run dev
# http://127.0.0.1:4321/TechScope/radar
```

期望：0 errors、29 个测试通过、构建成功。

### 常见报错

| 报错 | 原因 / 修法 |
| --- | --- |
| `No technology markdown found for radar blip: X` | `radar.json` 有 X 但没有 `X.md` |
| `Cannot read properties of undefined (reading 'number')` | 有 `X.md` 但没登记进 `radar.json` |
| `Invalid technology id: ...` | 文件名不是小写 kebab-case |
| `Duplicate blip number N` | 编号重复，换一个未用过的 |
| `Blip number changed for X` | 改了已发布技术的编号，改回去 |
| `Current version is missing inherited technology: X` | 从 `blips` 删了 X 但没加进 `removed` |

---

## 8. 常用操作速查

| 想做的事 | 改哪里 |
| --- | --- |
| 半年内改环 / 描述 / 日期 | 对应 `.md` 的 frontmatter |
| 跨期切换 volume | 冻结上一期快照 → 升 `radar.json` 的 version/date/baseVersion |
| 加技术 | 新建 `.md` + `radar.json` 的 `blips` 加一条（新编号） |
| 删技术 | 删 `.md` + `blips` 移除 + `removed` 加 id |
| 改象限 | `.md` 的 `quadrant` |

---

## 9. 发布前检查

- [ ] 每个技术只有 5 个必要字段，没有手写 `history`
- [ ] `radar.json` 的 version/date 与半年卷期规则一致
- [ ] 文件名是小写 kebab-case，且与 `radar.json` 的 `id` 一致
- [ ] `mise run verify` 全绿
- [ ] `git status` 没有意外改动

**一句话：Markdown 写「现在是什么」，4 月 / 10 月冻结上一期；历史由卷期链自动算出，半年内随便改当期。**
