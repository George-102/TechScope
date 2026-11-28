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

async function volumeModule() {
  return server.ssrLoadModule('/src/lib/volume.ts');
}

test('maps dates to the April / October volume schedule', async () => {
  const { volumeForDate } = await volumeModule();

  assert.deepEqual(
    (({ version, date, half }) => ({ version, date, half }))(volumeForDate('2026-05-20')),
    { version: 'Vol. 2026 H1', date: '2026-04-01', half: 'H1' },
  );
  assert.deepEqual(
    (({ version, date, half }) => ({ version, date, half }))(volumeForDate('2026-11-28')),
    { version: 'Vol. 2026 H2', date: '2026-10-01', half: 'H2' },
  );
  assert.deepEqual(
    (({ version, date, half }) => ({ version, date, half }))(volumeForDate('2027-01-15')),
    { version: 'Vol. 2026 H2', date: '2026-10-01', half: 'H2' },
  );
});

test('walks previous and next volumes', async () => {
  const { volumeForDate, previousVolume, nextVolume } = await volumeModule();
  const h1 = volumeForDate('2026-04-01');
  const h2 = volumeForDate('2026-10-01');

  assert.equal(nextVolume(h1).version, 'Vol. 2026 H2');
  assert.equal(previousVolume(h2).version, 'Vol. 2026 H1');
  assert.equal(previousVolume(h1).version, 'Vol. 2025 H2');
  assert.equal(nextVolume(h2).version, 'Vol. 2027 H1');
});

test('produces stable route slugs from volume names', async () => {
  const { volumeSlug, volumeForDate } = await volumeModule();

  assert.equal(volumeSlug('Vol. 2026 H1'), 'vol-2026-h1');
  assert.equal(volumeForDate('2026-10-01').slug, 'vol-2026-h2');
});
