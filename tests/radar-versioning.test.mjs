import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const categories = JSON.parse(
  readFileSync(new URL('../src/data/categories.json', import.meta.url), 'utf8'),
);

test('unchanged technologies keep coordinates when another technology leaves their ring', async () => {
  const { buildOfficialLayout } = await server.ssrLoadModule(
    '/src/lib/thoughtworks/layout.ts',
  );
  const previousBlips = [
    { id: 'python', quadrant: 'languages-and-frameworks', ring: 'adopt' },
    { id: 'typescript', quadrant: 'languages-and-frameworks', ring: 'adopt' },
    { id: 'javascript', quadrant: 'languages-and-frameworks', ring: 'adopt' },
  ];
  const previousPositions = buildOfficialLayout(previousBlips, categories);
  const previousById = new Map(
    previousPositions.map((position) => [position.id, position]),
  );
  const nextPositions = buildOfficialLayout(
    [previousBlips[0], previousBlips[2]],
    categories,
    previousById,
  );
  const nextById = new Map(nextPositions.map((position) => [position.id, position]));

  assert.deepEqual(nextById.get('python'), previousById.get('python'));
  assert.deepEqual(nextById.get('javascript'), previousById.get('javascript'));
});

test('a new technology avoids coordinates pinned by unchanged technologies', async () => {
  const { buildOfficialLayout } = await server.ssrLoadModule(
    '/src/lib/thoughtworks/layout.ts',
  );
  const previousBlips = [
    { id: 'python', quadrant: 'languages-and-frameworks', ring: 'adopt' },
    { id: 'typescript', quadrant: 'languages-and-frameworks', ring: 'adopt' },
  ];
  const previousPositions = buildOfficialLayout(previousBlips, categories);
  const previousById = new Map(
    previousPositions.map((position) => [position.id, position]),
  );
  const nextById = new Map(
    buildOfficialLayout(
      [
        ...previousBlips,
        { id: 'rust', quadrant: 'languages-and-frameworks', ring: 'adopt' },
      ],
      categories,
      previousById,
    ).map((position) => [position.id, position]),
  );
  const rust = nextById.get('rust');

  assert.notEqual(rust.x, previousById.get('python').x);
  assert.notEqual(rust.y, previousById.get('python').y);
  assert.notEqual(rust.x, previousById.get('typescript').x);
  assert.notEqual(rust.y, previousById.get('typescript').y);
});

test('blip numbers stay attached to technology ids across volume ordering', async () => {
  const { getGlobalBlipNumbers } = await server.ssrLoadModule(
    '/src/lib/thoughtworks/numbering.ts',
  );
  const numbers = getGlobalBlipNumbers([
    { id: 'rust', number: 20, quadrant: 'languages-and-frameworks' },
    { id: 'python', number: 10, quadrant: 'languages-and-frameworks' },
  ]);

  assert.equal(numbers.get('python'), 10);
  assert.equal(numbers.get('rust'), 20);
});

test('adjacent volumes classify shared, added, removed, and ring-moved technologies', async () => {
  const { compareRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  const changes = compareRadarVersions(
    {
      version: 'Vol. 22',
      date: '2026-09-01',
      blips: [
        { id: 'python', number: 1, angle: 0.2, ring: 'trial' },
        { id: 'rust', number: 2, angle: 0.4, ring: 'assess' },
        { id: 'java', number: 3, angle: 0.6, ring: 'caution' },
      ],
    },
    {
      version: 'Vol. 23',
      date: '2026-10-01',
      blips: [
        { id: 'python', number: 1, angle: 0.2, ring: 'adopt' },
        { id: 'rust', number: 2, angle: 0.4, ring: 'assess' },
        { id: 'go', number: 4, angle: 0.8, ring: 'trial' },
      ],
    },
  );

  assert.deepEqual(changes.added, [{ id: 'go', type: 'added', ring: 'trial' }]);
  assert.deepEqual(changes.removed, [
    { id: 'java', type: 'removed', previousRing: 'caution' },
  ]);
  assert.deepEqual(changes.movedIn, [
    { id: 'python', type: 'moved-in', previousRing: 'trial', ring: 'adopt' },
  ]);
  assert.deepEqual(changes.movedOut, []);
  assert.deepEqual(changes.unchanged, [
    { id: 'rust', type: 'unchanged', previousRing: 'assess', ring: 'assess' },
  ]);
  assert.equal(changes.previousVersion, 'Vol. 22');
  assert.equal(changes.byId.python.type, 'moved-in');
});

test('a snapshot keeps the ring recorded when a technology was added', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  const versions = resolveRadarVersions({
    current: {
      version: 'Vol. 02',
      date: '2026-11-27',
      title: 'Technology Radar',
      tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
      baseVersion: 'Vol. 01',
      blips: [{ id: 'python', number: 1, angle: 0.2 }],
    },
    snapshots: [
      {
        version: 'Vol. 01',
        date: '2026-10-01',
        added: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
        removed: [],
        overrides: {},
      },
    ],
    technologyRings: new Map([['python', 'adopt']]),
  });

  assert.equal(versions[0].blips[0].ring, 'trial');
  assert.equal(versions[1].blips[0].ring, 'adopt');
});

test('a removed technology number cannot be reused by another technology', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  assert.throws(
    () => resolveRadarVersions({
      current: {
        version: 'Vol. 02',
        date: '2026-11-27',
        title: 'Technology Radar',
        tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
        baseVersion: 'Vol. 01',
        removed: ['python'],
        blips: [{ id: 'rust', number: 1, angle: 0.4 }],
      },
      snapshots: [
        {
          version: 'Vol. 01',
          date: '2026-10-01',
          added: [{ id: 'python', number: 1, angle: 0.2, ring: 'adopt' }],
          removed: [],
          overrides: {},
        },
      ],
      technologyRings: new Map([
        ['python', 'adopt'],
        ['rust', 'assess'],
      ]),
    }),
    /number 1.*python|python.*number 1/i,
  );
});

test('a technology id cannot change number after being removed and reintroduced', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  assert.throws(
    () => resolveRadarVersions({
      current: {
        version: 'Vol. 03',
        date: '2026-11-27',
        title: 'Technology Radar',
        tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
        baseVersion: 'Vol. 02',
        blips: [{ id: 'python', number: 2, angle: 0.4 }],
      },
      snapshots: [
        {
          version: 'Vol. 01',
          date: '2026-09-01',
          added: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
          removed: [],
          overrides: {},
        },
        {
          version: 'Vol. 02',
          date: '2026-10-01',
          baseVersion: 'Vol. 01',
          added: [],
          removed: ['python'],
          overrides: {},
        },
      ],
      technologyRings: new Map([['python', 'adopt']]),
    }),
    /number changed.*python|python.*number changed/i,
  );
});

test('version resolution follows baseVersion links instead of dates', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  const versions = resolveRadarVersions({
    current: {
      version: 'Vol. 03',
      date: '2026-10-01',
      title: 'Technology Radar',
      tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
      baseVersion: 'Vol. 02',
      blips: [
        { id: 'python', number: 1, angle: 0.2 },
        { id: 'rust', number: 2, angle: 0.4 },
      ],
    },
    snapshots: [
      {
        version: 'Vol. 01',
        date: '2026-12-01',
        added: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
        removed: [],
        overrides: {},
      },
      {
        version: 'Vol. 02',
        date: '2026-11-01',
        baseVersion: 'Vol. 01',
        added: [{ id: 'rust', number: 2, angle: 0.4, ring: 'assess' }],
        removed: [],
        overrides: {},
      },
    ],
    technologyRings: new Map([
      ['python', 'adopt'],
      ['rust', 'trial'],
    ]),
  });

  assert.deepEqual(versions.map((version) => version.version), [
    'Vol. 01',
    'Vol. 02',
    'Vol. 03',
  ]);
});

test('radar versions reject impossible calendar dates', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  assert.throws(
    () => resolveRadarVersions({
      current: {
        version: 'Vol. 01',
        date: '2026-02-30',
        title: 'Technology Radar',
        tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
        blips: [{ id: 'python', number: 1, angle: 0.2 }],
      },
      snapshots: [],
      technologyRings: new Map([['python', 'adopt']]),
    }),
    /Invalid radar date: 2026-02-30/,
  );
});

test('a new volume inherits shared technologies from its base volume', async () => {
  const { resolveRadarVersions } = await server.ssrLoadModule('/src/lib/versioning.ts');
  const versions = resolveRadarVersions({
    current: {
      version: 'Vol. 02',
      date: '2026-11-27',
      title: 'Technology Radar',
      tagline: 'PERSONAL TECHNOLOGY LANDSCAPE',
      baseVersion: 'Vol. 01',
      blips: [
        { id: 'python', number: 1, angle: 0.2 },
        { id: 'rust', number: 2, angle: 0.4 },
      ],
    },
    snapshots: [
      {
        version: 'Vol. 01',
        date: '2026-10-01',
        added: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
        removed: [],
        overrides: {},
      },
    ],
    technologyRings: new Map([
      ['python', 'adopt'],
      ['rust', 'assess'],
    ]),
  });

  assert.deepEqual(versions, [
    {
      version: 'Vol. 01',
      date: '2026-10-01',
      baseVersion: undefined,
      blips: [{ id: 'python', number: 1, angle: 0.2, ring: 'trial' }],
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
  ]);
});
