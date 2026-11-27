import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// id, name, quadrant, ring, proficiency, description, experience, tags, angle, docs
const T = [
  ['ci-cd','CI/CD','techniques','adopt','advanced','持续集成与持续交付','为个人项目配置自动构建、测试与发布流水线','devops,automation',0.20,'https://docs.github.com/en/actions'],
  ['ddd','DDD','techniques','trial','intermediate','领域驱动设计','在业务项目中尝试限界上下文与聚合划分','architecture',0.35,'https://www.domainlanguage.com/ddd/'],
  ['tdd','TDD','techniques','trial','intermediate','测试驱动开发','在部分模块中实践先写测试再实现','testing',0.65,'https://www.agiledata.org/essays/tdd.html'],
  ['rag','RAG','techniques','assess','intermediate','检索增强生成','了解向量检索与上下文拼接的基本原理','ai,llm',0.25,'https://python.langchain.com/docs/'],
  ['agentic-workflow','Agentic Workflow','techniques','assess','beginner','智能体工作流','调研多步推理与工具调用的编排模式','ai,agent',0.55,'https://docs.anthropic.com/en/docs/build-with-claude/overview'],
  ['solid','SOLID','techniques','assess','intermediate','面向对象设计原则','阅读并尝试在代码评审中应用 SOLID','design',0.80,'https://en.wikipedia.org/wiki/SOLID'],

  ['git','Git','tools','adopt','expert','分布式版本控制系统','日常使用分支管理与代码评审工作流','vcs',0.15,'https://git-scm.com/doc'],
  ['docker','Docker','tools','adopt','advanced','容器化工具','使用容器封装本地开发与部署环境','devops',0.40,'https://docs.docker.com/'],
  ['vscode','VS Code','tools','adopt','advanced','代码编辑器','主力开发环境，配置调试与扩展工作流','editor',0.65,'https://code.visualstudio.com/docs'],
  ['pnpm','pnpm','tools','adopt','advanced','包管理器','用于多项目依赖管理与磁盘空间优化','package-manager',0.90,'https://pnpm.io/'],
  ['mise','mise','tools','trial','intermediate','运行时版本管理器，用于统一项目与团队的工具链版本。\n\n通过配置文件固定 Node、pnpm 等运行时版本，减少本地开发与 CI/CD 之间的环境差异。\n\n- 支持多版本工具链切换\n- 可与项目目录和 CI/CD 配置集成\n- 适合替代分散的版本管理脚本','统一管理 Node、pnpm 等工具链版本','toolchain',0.30,'https://mise.jdx.dev/'],
  ['obsidian','Obsidian','tools','assess','intermediate','本地 Markdown 笔记工具','用于技术笔记与知识沉淀','notes',0.50,'https://help.obsidian.md/'],
  ['codex','Codex','tools','assess','beginner','AI 编程助手','探索 AI 辅助编码与自动化任务执行','ai,tool',0.80,'https://developers.openai.com/codex/'],

  ['linux','Linux','platforms','adopt','advanced','开源操作系统','日常开发环境与服务器运维基础','os',0.50,'https://www.kernel.org/doc/'],
  ['postgresql','PostgreSQL','platforms','trial','intermediate','关系型数据库','在项目中实践数据建模与查询优化','database',0.25,'https://www.postgresql.org/docs/'],
  ['github-actions','GitHub Actions','platforms','trial','intermediate','CI/CD 平台','用于自动化构建、测试与 Pages 部署','devops',0.70,'https://docs.github.com/en/actions'],
  ['redis','Redis','platforms','assess','intermediate','内存数据结构存储','了解缓存、会话与队列的使用场景','database,cache',0.40,'https://redis.io/docs/'],
  ['aws','AWS','platforms','assess','beginner','云服务平台','学习基础云服务与部署模型','cloud',0.75,'https://docs.aws.amazon.com/'],
  ['kubernetes','Kubernetes','platforms','caution','beginner','容器编排平台','已完成基础学习，现阶段暂不深入投入','cloud,orchestration',0.55,'https://kubernetes.io/docs/'],

  ['python','Python','languages-and-frameworks','adopt','advanced','通用编程语言','用于后端开发、数据处理与 AI 应用','language,backend',0.15,'https://docs.python.org/3/'],
  ['typescript','TypeScript','languages-and-frameworks','adopt','advanced','带类型的 JavaScript 超集','用于前端与工具链开发，保障类型安全','language,frontend',0.40,'https://www.typescriptlang.org/docs/'],
  ['javascript','JavaScript','languages-and-frameworks','adopt','advanced','Web 脚本语言','浏览器端与 Node.js 运行时基础语言','language,frontend',0.65,'https://developer.mozilla.org/en-US/docs/Web/JavaScript'],
  ['tailwind-css','Tailwind CSS','languages-and-frameworks','adopt','intermediate','实用类优先的 CSS 框架','用于快速构建一致的界面样式','css,frontend',0.90,'https://tailwindcss.com/docs'],
  ['react','React','languages-and-frameworks','trial','intermediate','UI 组件库','在有交互需求的项目中使用组件化开发','frontend',0.20,'https://react.dev/'],
  ['astro','Astro','languages-and-frameworks','trial','intermediate','静态站点生成框架','用于构建内容驱动的个人网站','frontend,ssg',0.55,'https://docs.astro.build/'],
  ['fastapi','FastAPI','languages-and-frameworks','trial','intermediate','Python Web 框架','用于构建类型安全的 API 服务','backend,python',0.85,'https://fastapi.tiangolo.com/'],
  ['nextjs','Next.js','languages-and-frameworks','assess','beginner','React 全栈框架','调研服务端渲染与路由约定','frontend',0.45,'https://nextjs.org/docs'],
  ['cpp','C++','languages-and-frameworks','caution','intermediate','系统级编程语言','具备基础能力，当前路线暂不深入','language,system',0.70,'https://en.cppreference.com/'],
];

const BLIP_NUMBERS = {
  'ci-cd': 1,
  ddd: 2,
  tdd: 3,
  rag: 4,
  'agentic-workflow': 5,
  solid: 6,
  linux: 7,
  postgresql: 8,
  'github-actions': 9,
  redis: 10,
  aws: 11,
  kubernetes: 12,
  git: 13,
  docker: 14,
  vscode: 15,
  pnpm: 16,
  mise: 17,
  obsidian: 18,
  codex: 19,
  python: 20,
  typescript: 21,
  javascript: 22,
  'tailwind-css': 23,
  react: 24,
  astro: 25,
  fastapi: 26,
  nextjs: 27,
  cpp: 28,
};

function buildHistory(ring) {
  if (ring === 'adopt') {
    return [
      { date: '2025-05', ring: 'assess', note: '开始学习基础语法与核心概念' },
      { date: '2025-10', ring: 'trial', note: '在实际项目中验证适用场景' },
      { date: '2026-11', ring: 'adopt', note: '已具备独立使用能力并有项目证据' },
    ];
  }
  if (ring === 'trial') {
    return [
      { date: '2025-11', ring: 'assess', note: '完成调研与小型试验' },
      { date: '2026-06', ring: 'trial', note: '开始在项目中使用并验证最佳实践' },
    ];
  }
  if (ring === 'caution') {
    return [
      { date: '2025-08', ring: 'trial', note: '完成基础学习并做过试验' },
      { date: '2026-03', ring: 'caution', note: '判断暂不适合当前投入方向' },
    ];
  }
  return [{ date: '2026-01', ring: 'assess', note: '正在调研原理与适用场景' }];
}

function nextStep(ring) {
  if (ring === 'adopt') return '- 持续跟踪生态变化，沉淀可复用的工程实践。';
  if (ring === 'trial') return '- 扩大使用范围，整理适用场景与踩坑记录。';
  if (ring === 'caution') return '- 保持最低关注，等待路线或场景变化再评估。';
  return '- 完成一个可运行的小项目，再决定是否进入 Trial。';
}

const contentDir = fileURLToPath(new URL('../src/content/technologies/', import.meta.url));
const dataPath = fileURLToPath(new URL('../src/data/radar.json', import.meta.url));

for (const [id, name, quadrant, ring, proficiency, description, experience, tagsCsv, angle, docs] of T) {
  const evidence = [
    { type: 'github', title: `${name} 实践项目`, url: 'https://github.com/George-102' },
  ];
  const resources = [{ type: 'doc', title: `${name} 官方文档`, url: docs }];
  const frontmatter = [
    '---',
    `id: ${JSON.stringify(id)}`,
    `name: ${JSON.stringify(name)}`,
    `quadrant: ${quadrant}`,
    `ring: ${ring}`,
    `proficiency: ${proficiency}`,
    `description: ${JSON.stringify(description)}`,
    `experience: ${JSON.stringify(experience)}`,
    `evidence: ${JSON.stringify(evidence)}`,
    `resources: ${JSON.stringify(resources)}`,
    'lastUpdated: "2026-11-27"',
    `isNew: ${ring === 'assess'}`,
    `history: ${JSON.stringify(buildHistory(ring))}`,
    `tags: ${JSON.stringify(tagsCsv.split(','))}`,
    '---',
    '',
    '## Overview',
    '',
    `${description}。${experience}。`,
    '',
    '## Next Steps',
    '',
    nextStep(ring),
    '',
  ].join('\n');

  writeFileSync(`${contentDir}${id}.md`, frontmatter, 'utf-8');
}

const radar = {
  version: 'Vol. 01',
  date: '2026-11-27',
  title: 'Technology Radar',
  tagline: 'PERSONAL TECHNOLOGY LANDSCAPE · 2026',
  baseVersion: 'Vol. 00',
  removed: [],
  blips: T.map(([id, , , , , , , , angle]) => ({
    id,
    number: BLIP_NUMBERS[id],
    angle,
  })),
};

writeFileSync(dataPath, `${JSON.stringify(radar, null, 2)}\n`, 'utf-8');
console.log(`Generated ${T.length} technologies and radar.json`);
