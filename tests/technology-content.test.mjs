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
  name: 'mise',
  quadrant: 'tools',
  ring: 'trial',
  description: 'A **toolchain** manager.',
  lastUpdated: '2026-11-27',
};

async function schema() {
  const { technologySchema } = await server.ssrLoadModule(
    '/src/lib/technology-schema.ts',
  );
  return technologySchema;
}

test('technology schema accepts the five-field minimal model and trims text', async () => {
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

test('technology schema ignores hand-written history', async () => {
  const technologySchema = await schema();
  const result = technologySchema.safeParse({
    ...validTechnology,
    history: [{ date: '2026-11', ring: 'assess', note: 'legacy' }],
  });

  assert.equal(result.success, true);
  assert.equal(result.data.history, undefined);
});

test('technology schema rejects invalid quadrant and ring values', async () => {
  const technologySchema = await schema();

  assert.equal(
    technologySchema.safeParse({ ...validTechnology, quadrant: 'frontend' }).success,
    false,
  );
  assert.equal(
    technologySchema.safeParse({ ...validTechnology, ring: 'hold' }).success,
    false,
  );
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

test('technology ids are validated from file names before routes are generated', async () => {
  const { assertValidTechnologyIds } = await server.ssrLoadModule(
    '/src/lib/technology-schema.ts',
  );

  for (const id of ['Mise', 'runtime_manager', '-mise', 'mise-', 'mise--dev']) {
    assert.throws(
      () => assertValidTechnologyIds([{ id }]),
      /Invalid technology id/,
      id,
    );
  }
  assert.throws(
    () => assertValidTechnologyIds([{ id: 'mise' }, { id: 'mise' }]),
    /Duplicate technology id: mise/,
  );
  assert.doesNotThrow(() =>
    assertValidTechnologyIds([{ id: 'mise' }, { id: 'pnpm' }]),
  );
});
