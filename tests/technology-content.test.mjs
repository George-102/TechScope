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

const validTechnology = {
  id: 'mise',
  name: 'mise',
  quadrant: 'tools',
  ring: 'trial',
  proficiency: 'intermediate',
  description: 'A **toolchain** manager.\n\nSupports multiple projects.',
  experience: 'Used in local projects.',
  evidence: [{ type: 'github', title: 'Project', url: 'https://example.com/project' }],
  resources: [{ type: 'doc', title: 'Docs', url: 'https://example.com/docs' }],
  lastUpdated: '2026-11-27',
  isNew: false,
  history: [
    { date: '2026-05', ring: 'assess', note: 'Started evaluating.' },
    { date: '2026-11', ring: 'trial', note: 'Validated in a project.' },
  ],
  tags: ['toolchain'],
};

async function schema() {
  const { technologySchema } = await server.ssrLoadModule(
    '/src/lib/technology-schema.ts',
  );
  return technologySchema;
}

test('technology schema accepts valid real-world content and trims text', async () => {
  const technologySchema = await schema();
  const result = technologySchema.safeParse({
    ...validTechnology,
    name: '  mise  ',
    description: '  A **toolchain** manager.  ',
  });

  assert.equal(result.success, true);
  assert.equal(result.data.name, 'mise');
  assert.equal(result.data.description, 'A **toolchain** manager.');
});

test('technology schema rejects ids that are not URL-safe kebab case', async () => {
  const technologySchema = await schema();

  for (const id of ['Mise', 'runtime_manager', '-mise', 'mise-', 'mise--dev']) {
    assert.equal(technologySchema.safeParse({ ...validTechnology, id }).success, false, id);
  }
});

test('technology schema rejects non-HTTP evidence and resource links', async () => {
  const technologySchema = await schema();

  for (const url of ['javascript:alert(1)', 'mailto:test@example.com', '/relative']) {
    const result = technologySchema.safeParse({
      ...validTechnology,
      evidence: [{ type: 'doc', title: 'Unsafe', url }],
    });
    assert.equal(result.success, false, url);
  }
});

test('technology schema rejects impossible update dates', async () => {
  const technologySchema = await schema();

  for (const lastUpdated of ['2026-02-30', '2026-13-01', '2026-11', '11/27/2026']) {
    assert.equal(
      technologySchema.safeParse({ ...validTechnology, lastUpdated }).success,
      false,
      lastUpdated,
    );
  }
});

test('technology schema rejects invalid or out-of-order history months', async () => {
  const technologySchema = await schema();
  const invalidMonth = technologySchema.safeParse({
    ...validTechnology,
    history: [{ date: '2026-13', ring: 'assess', note: 'Invalid month.' }],
  });
  const outOfOrder = technologySchema.safeParse({
    ...validTechnology,
    history: [
      { date: '2026-11', ring: 'trial', note: 'Later.' },
      { date: '2026-05', ring: 'assess', note: 'Earlier.' },
    ],
  });

  assert.equal(invalidMonth.success, false);
  assert.equal(outOfOrder.success, false);
});

test('technology collection rejects duplicate ids before routes are generated', async () => {
  const { assertUniqueTechnologyIds } = await server.ssrLoadModule(
    '/src/lib/technology-schema.ts',
  );

  assert.throws(
    () => assertUniqueTechnologyIds([{ id: 'mise' }, { id: 'mise' }]),
    /Duplicate technology id: mise/,
  );
  assert.doesNotThrow(() => assertUniqueTechnologyIds([{ id: 'mise' }, { id: 'pnpm' }]));
});
