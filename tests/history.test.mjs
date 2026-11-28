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

const labels = {
  adopt: 'Adopt',
  trial: 'Trial',
  assess: 'Assess',
  caution: 'Caution',
};

async function historyModule() {
  return server.ssrLoadModule('/src/lib/history.ts');
}

test('derives an initial entry and ring transitions from the version chain', async () => {
  const { deriveHistories } = await historyModule();
  const versions = [
    {
      version: 'Vol. 01',
      date: '2026-05-01',
      blips: [
        { id: 'python', number: 1, angle: 0.2, ring: 'trial' },
        { id: 'rust', number: 2, angle: 0.4, ring: 'assess' },
      ],
    },
    {
      version: 'Vol. 02',
      date: '2026-11-27',
      baseVersion: 'Vol. 01',
      blips: [
        { id: 'python', number: 1, angle: 0.2, ring: 'adopt' },
        { id: 'rust', number: 2, angle: 0.4, ring: 'assess' },
      ],
    },
  ];

  const histories = deriveHistories(versions, labels);

  assert.deepEqual(histories.get('python'), [
    { date: '2026-05', ring: 'trial', note: 'Vol. 01 纳入雷达（Trial）' },
    { date: '2026-11', ring: 'adopt', note: 'Vol. 02：Trial → Adopt' },
  ]);
  assert.equal(histories.get('rust').length, 1);
});

test('a removed and reintroduced technology starts a new history', async () => {
  const { deriveHistories } = await historyModule();
  const versions = [
    {
      version: 'Vol. 01',
      date: '2026-01-01',
      blips: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
    },
    { version: 'Vol. 02', date: '2026-05-01', baseVersion: 'Vol. 01', blips: [] },
    {
      version: 'Vol. 03',
      date: '2026-11-01',
      baseVersion: 'Vol. 02',
      blips: [{ id: 'python', number: 1, angle: 0.2, ring: 'adopt' }],
    },
  ];

  const histories = deriveHistories(versions, labels);

  assert.deepEqual(histories.get('python'), [
    { date: '2026-01', ring: 'trial', note: 'Vol. 01 纳入雷达（Trial）' },
    { date: '2026-11', ring: 'adopt', note: 'Vol. 03 纳入雷达（Adopt）' },
  ]);
});

test('historiesUntil hides changes after a historical version', async () => {
  const { deriveHistories, historiesUntil } = await historyModule();
  const versions = [
    {
      version: 'Vol. 01',
      date: '2026-05-01',
      blips: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
    },
    {
      version: 'Vol. 02',
      date: '2026-11-27',
      baseVersion: 'Vol. 01',
      blips: [{ id: 'python', number: 1, angle: 0.2, ring: 'adopt' }],
    },
  ];

  const histories = deriveHistories(versions, labels);
  const atFirstVersion = historiesUntil(histories, '2026-05-01');

  assert.equal(atFirstVersion.get('python').length, 1);
  assert.equal(histories.get('python').length, 2);
});
