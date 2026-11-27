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

async function markdown() {
  return server.ssrLoadModule('/src/lib/markdown.ts');
}

test('Markdown renders paragraphs, emphasis, lists, and safe links', async () => {
  const { renderMarkdown } = await markdown();
  const html = renderMarkdown(
    'First paragraph with **strong** text.\n\nSecond paragraph with [docs](https://example.com/docs).\n\n- One\n- Two',
  );

  assert.match(html, /<p>First paragraph with <strong>strong<\/strong> text\.<\/p>/);
  assert.match(html, /<p>Second paragraph with <a href="https:\/\/example\.com\/docs">docs<\/a>\.<\/p>/);
  assert.match(html, /<ul>\s*<li>One<\/li>\s*<li>Two<\/li>\s*<\/ul>/);
});

test('Markdown escapes raw HTML and rejects dangerous link targets', async () => {
  const { renderMarkdown } = await markdown();
  const html = renderMarkdown(
    '<script>alert("xss")</script>\n\n[bad](javascript:alert("xss"))',
  );

  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /href="javascript:/i);
});

test('Markdown summary uses the first paragraph as plain text', async () => {
  const { getMarkdownSummary } = await markdown();
  const summary = getMarkdownSummary(
    '# Heading\n\nA **compact** summary with [a link](https://example.com).\n\nMore detail.',
  );

  assert.equal(summary, 'A compact summary with a link.');
});

test('Markdown summary truncates long text without cutting words', async () => {
  const { getMarkdownSummary } = await markdown();
  const summary = getMarkdownSummary('A useful description that should be shortened for cards.', 24);

  assert.equal(summary, 'A useful description…');
});
