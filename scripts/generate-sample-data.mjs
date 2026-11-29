import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// 真实技术清单：id, name, quadrant, ring, description, angle
// id 只用于文件名与 radar.json 登记，不写进 frontmatter。
const T = [
  ['mise','mise','tools','trial','工具链版本管理器，统一 Node、pnpm 等运行时版本',0.15],
  ['git','Git','tools','adopt','分布式版本控制系统，日常代码管理与协作的基础',0.40],
  ['linux','Linux','platforms','adopt','开源操作系统，日常开发与服务器运行环境',0.50],
  ['codex','Codex','tools','adopt','AI 编程助手，用于辅助编码与自动化任务',0.65],
  ['vscode','VS Code','tools','adopt','主力代码编辑器，支持调试与扩展工作流',0.90],
  ['obsidian','Obsidian','tools','adopt','本地 Markdown 笔记工具，用于技术知识沉淀',0.55],
  ['github','GitHub','platforms','adopt','代码托管与协作平台，承载仓库、Issues 与 Actions',0.75],
  ['agentic-workflow','Agentic Workflows','techniques','trial','多步推理与工具调用编排的智能体工作流',0.55],
  ['tdd','TDD','techniques','trial','测试驱动开发，先写测试再实现',0.65],
  ['ddd','DDD (Domain-Driven Design)','techniques','trial','领域驱动设计，强调限界上下文与聚合划分',0.35],
  ['java','Java','languages-and-frameworks','adopt','通用编程语言，常用于后端服务与企业应用',0.45],
  ['python','Python','languages-and-frameworks','adopt','通用编程语言，用于后端、数据处理与脚本',0.15],
  ['markdown','Markdown','techniques','adopt','轻量级标记语言，用于文档、笔记与技术写作',0.25],
  ['harness-engineering','Harness Engineering','techniques','trial','围绕 AI 智能体构建上下文、工具与反馈循环的工程实践',0.45],
  ['user-story','User Story','techniques','trial','用用户视角描述项目需求与验收场景',0.75],
  ['ci-cd','CI/CD','techniques','adopt','持续集成与持续交付，自动化构建、测试与发布',0.85],
  ['software-design-principles','Software Design Principles','techniques','trial','软件设计原则，如高内聚低耦合、SOLID 与职责分离',0.15],
  ['microservices','Microservices','techniques','assess','将系统拆分为独立部署的小型服务的架构风格',0.6],
  ['uv','uv','tools','assess','Python 项目与依赖管理工具，统一虚拟环境、依赖解析与脚本执行',0.35],
];

const BLIP_NUMBERS = {
  mise: 1,
  git: 2,
  linux: 3,
  codex: 4,
  vscode: 5,
  obsidian: 6,
  github: 7,
  'agentic-workflow': 8,
  tdd: 9,
  ddd: 10,
  java: 11,
  python: 12,
  markdown: 13,
  'harness-engineering': 14,
  'user-story': 15,
  'ci-cd': 16,
  'software-design-principles': 17,
  microservices: 18,
  uv: 19,
};

// 正文：参考 Thoughtworks Radar 的叙述方式，用两段话说明判断与取舍。
const BODY = {
  mise: [
    'mise 已从单一运行时版本管理器扩展为覆盖环境变量、任务执行与工具链配置的统一入口。我们将其放在试验（Trial）环，因为它已经能够替代多套分散脚本，但仍需在实际项目中验证跨平台表现与团队协作的稳定性。',
    '对于同时维护多个项目、需要在 Node、Python 等运行时之间切换的环境，mise 的收益最明显：配置可以随仓库提交，本地与 CI 的行为更一致。采用前应确认 shell 初始化方式与现有版本管理器的兼容性，并评估成员的学习成本。',
  ],
  git: [
    'Git 是代码协作的基础设施，其核心模型多年来没有发生根本变化。分支、合并、变基与代码评审共同构成了可追溯的变更历史，我们持续将其保留在采纳（Adopt）环。',
    '随着仓库规模与并行开发强度上升，真正影响效率的不是命令熟练度，而是分支策略、提交粒度与评审规则。建议把这些约定固化到模板、钩子和自动化检查中，减少对个人习惯的依赖。',
  ],
  linux: [
    'Linux 是开发与生产环境最常见的底座。容器、云主机与本地开发环境都要求开发者理解进程、文件系统、权限与网络工具，我们保持其在采纳（Adopt）环。',
    '对于需要定位线上问题或维护自动化脚本的团队，Linux 熟练度直接决定排障速度。建议把常用操作沉淀为可复现的脚本与文档，而不是依赖个别成员的经验。',
  ],
  codex: [
    'Codex 已从代码补全工具扩展为能够执行任务级修改的编程助手。我们将其提升到采纳（Adopt）环，因为在边界清晰、结果可验证的任务中，它已经能够稳定减少重复劳动。',
    '使用时应把生成结果视为待审查的补丁：明确任务范围、保留测试与类型检查，并要求人工复核关键逻辑。对于安全敏感或需求模糊的场景，仍需谨慎控制自动化程度。',
  ],
  vscode: [
    'VS Code 是当前的主力编辑环境，并通过远程开发、容器开发与 AI 扩展覆盖了更多工作流。我们保持其在采纳（Adopt）环，因为它能在本地与远程环境之间提供一致的编辑体验。',
    '对于团队协作，真正的差异来自扩展与配置是否可复现。建议把设置、推荐扩展与调试配置纳入版本控制，减少新成员的环境搭建成本。',
  ],
  obsidian: [
    'Obsidian 已从一个纯粹的本地 Markdown 编辑器，演变为了一个高度可定制的、本地优先的“第二大脑”与知识管理平台。我们将其保留在采纳（Adopt）环，因为它将开发者碎片化的文档需求（工作日志、架构决策记录 ADR、代码库笔记和任务跟踪）整合到了一个快速、离线可用的工具链中。Obsidian 采用纯文本格式，天生对 Git 友好且具备未来适应性。它还通过双向链接和图谱视图增加了一层个人知识管理能力，而这在标准 Wiki 中通常是缺失的。',
    '对于希望标准化个人或项目文档的团队来说，Obsidian 已成为我们推荐的默认选项。在复杂的、多语言的微服务环境中，当开发者需要梳理跨服务依赖关系并保留架构上下文时，它特别有用。最重要的是，它支持丰富的插件生态（如 Dataview、Excalidraw、Git），且不会将你的数据锁定在专有格式中，因此团队无需一次性完成所有迁移。',
  ],
  github: [
    'GitHub 把代码托管、协作评审与自动化整合在同一平台。Issues、Pull Requests 与 Actions 的组合已经能够覆盖大部分工程治理需求，我们保持其在采纳（Adopt）环。',
    '对于个人或小团队，优先把重复流程沉淀为仓库模板与可复用 Action，比逐仓库手工配置更可持续。采用时需要注意权限边界与敏感信息管理，避免自动化扩大误操作的影响面。',
  ],
  'agentic-workflow': [
    '智能体工作流正从演示型编排走向更完整的任务执行：工具调用、状态管理与失败恢复逐渐形成可复用的模式。我们将其放在试验（Trial）环，开始在边界清晰的任务中验证可靠性。',
    '当前的主要挑战不是模型能力，而是任务分解、上下文控制与可观测性。对于重复性高、结果可验证的流程，可以先用小范围试点；对于高风险或强依赖人工判断的场景，仍应保留人工兜底。',
  ],
  tdd: [
    '测试驱动开发常被当作设计工具，而不仅是质量保障手段。先写测试再实现，有助于澄清接口边界、异常路径与验收条件，我们保持其在试验（Trial）环。',
    'TDD 的收益依赖测试质量与重构节奏：测试过细会增加维护成本，过粗则无法提供反馈。建议在核心领域逻辑中优先实践，并把测试命名与断言风格纳入团队约定。',
  ],
  ddd: [
    '领域驱动设计是应对复杂业务边界的重要方法。限界上下文、聚合与领域事件提供了共同语言，我们保持其在试验（Trial）环，在真实需求中验证建模收益。',
    'DDD 不适合机械套用：如果业务规则简单或团队缺少领域专家，完整的方法论仪式可能得不偿失。建议从识别变化点和边界开始，用可验证的模型改进而不是术语数量衡量成效。',
  ],
  java: [
    'Java 在企业后端与长生命周期服务中依然稳固。成熟的类型系统、工具链与运行时治理，使其适合需要稳定演进和长期维护的系统，我们将其保留在采纳（Adopt）环。',
    '采用 Java 的关键在于工程约束：依赖管理、模块边界、可观测性与升级节奏需要提前设计。对于新项目，应结合团队经验与生态成熟度选择框架，而不是仅凭语言偏好。',
  ],
  python: [
    'Python 覆盖脚本、数据处理与后端服务，并在 AI 与自动化场景中保持强势。语法简洁与生态完整使其适合快速验证想法，我们保持其在采纳（Adopt）环。',
    '随着项目规模扩大，工程化配套比语言本身的灵活性更重要：依赖锁定、类型提示、测试与打包缺一不可。建议在项目早期就建立这些约束，避免后期重构成本。',
  ],
  markdown: [
    'Markdown 是技术写作的默认格式。它足够轻量，能同时服务于文档、笔记、代码仓库说明与静态站点生成，我们保持其在采纳（Adopt）环。',
    '真正影响长期可维护性的不是语法，而是结构与约定：标题层级、链接策略、代码块标注与模板一致性都需要明确。建议把写作规范固化到模板与检查工具中。',
  ],
  'harness-engineering': [
    'harness engineering 正从提示词技巧演变为围绕 AI 智能体构建上下文、工具与反馈循环的系统实践。我们将其放在试验（Trial）环，开始在受控任务中验证可复用性。',
    '这一领域的核心资产包括测试夹具、记忆机制、权限边界与可观测性，而不是单条提示词。采用时应先定义成功标准与失败兜底，再逐步扩大自动化范围，避免把不确定性引入关键流程。',
  ],
  'user-story': [
    '用户故事是连接业务目标与实现细节的有效载体。它以用户视角描述需求与验收场景，我们保持其在试验（Trial）环，在需求梳理中持续校准粒度。',
    '用户故事的价值取决于验收标准是否清晰：过于抽象会留下解释空间，过于细碎则会退化为任务清单。建议配合示例、边界条件与非目标一起使用，并在开发前完成澄清。',
  ],
  'ci-cd': [
    'CI/CD 已从独立流水线演进为交付流程的基础设施。构建、测试、发布与回滚被纳入同一条可重复路径，我们保持其在采纳（Adopt）环。',
    '自动化程度越高，流水线本身越需要被维护：质量门禁、缓存策略、密钥管理与回滚演练都应在设计范围内。建议把流水线配置视为代码，纳入评审与版本管理。',
  ],
  'software-design-principles': [
    '设计原则为团队提供判断取舍的共同语言。高内聚低耦合、职责分离与 SOLID 等原则帮助识别变化点，我们保持其在试验（Trial）环，在具体重构中验证适用性。',
    '原则不能替代权衡：过度抽象与过度拆分同样会提高复杂度。建议在评审中明确原则背后的代价与收益，把真正有效的经验沉淀为可检查的团队约定。',
  ],
  microservices: [
    '微服务是处理组织边界与独立演进的一种架构选择，但行业对它的代价有了更清醒的认识。我们将其保留在评估（Assess）环，重点观察服务边界、数据一致性与运维成本。',
    '微服务适合团队规模较大、业务边界清晰且具备平台能力的场景；对于早期产品，单体或模块化单体通常更经济。采用前应先明确拆分收益，并准备好可观测性、发布治理与故障隔离。',
  ],
  uv: [
    'uv 是 Python 项目与依赖管理工具，通过统一虚拟环境、依赖解析和脚本执行，显著简化了从安装到运行的流程。我们将其放在评估（Assess）环，观察它能否在现有 Python 工程规范中稳定替代多套工具的组合。',
    '它的价值在新建项目和需要快速切换环境的场景中最明显；对于已有复杂依赖锁定流程的项目，迁移成本和团队约定仍需验证。采用前应先确认与现有 CI、编辑器工具链的兼容性。',
  ],
};

const contentDir = fileURLToPath(new URL('../src/content/technologies/', import.meta.url));
const dataPath = fileURLToPath(new URL('../src/data/radar.json', import.meta.url));

for (const [id, name, quadrant, ring, description] of T) {
  const frontmatter = [
    '---',
    `name: ${JSON.stringify(name)}`,
    `quadrant: ${quadrant}`,
    `ring: ${ring}`,
    `description: ${JSON.stringify(description)}`,
    'lastUpdated: "2026-11-28"',
    '---',
    '',
    BODY[id].join('\n\n'),
    '',
  ].join('\n');

  writeFileSync(`${contentDir}${id}.md`, frontmatter, 'utf-8');
}

const radar = {
  version: 'Vol. 2026 H2',
  date: '2026-10-01',
  title: 'Technology Radar',
  tagline: 'PERSONAL TECHNOLOGY LANDSCAPE · 2026',
  removed: [],
  blips: T.map(([id, , , , , angle]) => ({
    id,
    number: BLIP_NUMBERS[id],
    angle,
  })),
};

writeFileSync(dataPath, `${JSON.stringify(radar, null, 2)}\n`, 'utf-8');
console.log(`Generated ${T.length} technologies and radar.json`);
