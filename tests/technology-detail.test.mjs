import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const astroRequire = createRequire(require.resolve('astro/package.json'));
const { createServer } = astroRequire('vite');

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

test.after(async () => {
  await server.close();
});

const ringLabels = {
  adopt: 'Adopt',
  trial: 'Trial',
  assess: 'Assess',
  caution: 'Caution',
};

const technology = {
  id: 'mise',
  number: 68,
  name: 'mise',
  quadrant: 'tools',
  ring: 'adopt',
  proficiency: 'advanced',
  descriptionHtml: '<p>A unified development environment tool.</p>',
  experience: 'Used across local projects.',
  evidence: [{ type: 'github', title: 'Project', url: 'https://example.com' }],
  resources: [{ type: 'doc', title: 'Docs', url: 'https://example.com/docs' }],
  lastUpdated: '2026-11-27',
  isNew: false,
  history: [
    { date: '2026-09', ring: 'trial', note: 'Validated in a small project.' },
    { date: '2026-11', ring: 'adopt', note: 'Adopted for daily development.' },
  ],
  tags: ['environment'],
};

async function render(overrides = {}, headingLevel) {
  const { renderTechnologyDetail } = await server.ssrLoadModule(
    '/src/components/radar/technology-detail.ts',
  );
  return renderTechnologyDetail({ ...technology, ...overrides }, ringLabels, headingLevel);
}

test('technology detail shows only the ring, numbered name, description, and collapsed history', async () => {
  const html = await render();

  assert.match(html, />\s*Adopt\s*</);
  assert.match(html, /68\. mise/);
  assert.match(html, /A unified development environment tool\./);
  assert.match(html, /<details/);
  assert.doesNotMatch(html, /<details[^>]*\sopen(?:\s|>)/);
  assert.doesNotMatch(html, /Advanced|实践经历|能力证明|学习资源|2026-11-27|#environment/);
});

test('technology detail omits history when no entries exist', async () => {
  const html = await render({ history: [] });

  assert.doesNotMatch(html, /<details|Blip history/);
  assert.match(html, /68\. mise/);
});

test('standalone technology detail uses a page heading', async () => {
  const html = await render({}, 'h1');

  assert.match(html, /<h1 id="technology-detail-title"/);
  assert.doesNotMatch(html, /<h2 id="technology-detail-title"/);
});

test('technology detail escapes content and labels history rings', async () => {
  const html = await render({
    name: '<script>alert("name")</script>',
    descriptionHtml: '<p>Use <code>env</code> &amp; shell defaults.</p>',
    history: [{ date: '2026-11', ring: 'adopt', note: '<b>Ready</b> & stable.' }],
  });

  assert.match(html, /&lt;script&gt;alert\(&quot;name&quot;\)&lt;\/script&gt;/);
  assert.match(html, /Use <code>env<\/code> &amp; shell defaults\./);
  assert.match(html, /2026-11 · Adopt/);
  assert.match(html, /&lt;b&gt;Ready&lt;\/b&gt; &amp; stable\./);
  assert.doesNotMatch(html, /<script>|<b>Ready<\/b>/);
});
