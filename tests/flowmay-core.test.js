'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const HTML_PATH = path.resolve(__dirname, '..', 'index.html');

function loadApp() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'index.html enthält einen <script>-Block');
  const mod = { exports: {} };
  new Function('module', m[1])(mod);
  return mod.exports;
}

function expectedConfig(level) {
  if (level <= 2) return { size: 4, pairs: 3 };
  if (level <= 6) return { size: 4, pairs: 4 };
  if (level <= 15) return { size: 5, pairs: 4 + (level % 2) };
  if (level <= 30) return { size: 6, pairs: 5 + (level % 2) };
  if (level <= 55) return { size: 7, pairs: 6 + (level % 2) };
  if (level <= 60) return { size: 8, pairs: 7 + (level % 2) };
  if (level <= 70) return { size: 9, pairs: 8 + (level % 2) };
  return { size: 10, pairs: 9 + (level % 2) };
}

function neighbors(size, idx) {
  const r = Math.floor(idx / size);
  const c = idx % size;
  const out = [];
  if (r > 0) out.push(idx - size);
  if (r < size - 1) out.push(idx + size);
  if (c > 0) out.push(idx - 1);
  if (c < size - 1) out.push(idx + 1);
  return out;
}

test('SYMBOLS: 10 eindeutige Symbole', () => {
  const { core } = loadApp();
  assert.equal(core.SYMBOLS.length, 10);
  assert.equal(new Set(core.SYMBOLS).size, 10);
});

test('levelConfig: Größe und Paarzahl folgen dem Schema für Level 1–300', () => {
  const { core } = loadApp();
  for (let level = 1; level <= 300; level++) {
    assert.deepEqual(core.levelConfig(level), expectedConfig(level), `Level ${level}`);
  }
});

test('generateLevel: deterministisch für Level 1–300, schnell genug', () => {
  const { core } = loadApp();
  const t0 = Date.now();
  for (let level = 1; level <= 300; level++) {
    const a = core.generateLevel(level);
    const b = core.generateLevel(level);
    assert.deepEqual(a, b, `Level ${level} zweimal identisch`);
  }
  const elapsed = Date.now() - t0;
  assert.ok(elapsed < 2000, `600 Generierungen unter 2 s (war ${elapsed} ms)`);
});

test('generateLevel: Lösung ist gültig (Abdeckung, Pfade, Endpunkte, Filter)', () => {
  const { core } = loadApp();
  const levels = [];
  for (let level = 1; level <= 120; level++) levels.push(level);
  levels.push(250, 300);
  for (const level of levels) {
    const lvl = core.generateLevel(level);
    const cfg = expectedConfig(level);
    assert.equal(lvl.level, level);
    assert.equal(lvl.size, cfg.size, `Level ${level} Größe`);
    assert.equal(lvl.pairs.length, cfg.pairs, `Level ${level} Paaranzahl`);
    const n = lvl.size;
    const total = n * n;
    const owner = new Array(total).fill(-1);
    const endpoints = new Set();
    let longCount = 0;
    lvl.pairs.forEach((pair, color) => {
      const sol = pair.solution;
      assert.ok(Array.isArray(sol), `Level ${level} Farbe ${color} Lösung`);
      assert.ok(sol.length >= 2, `Level ${level} Farbe ${color} Länge >= 2`);
      if (sol.length >= 3) longCount++;
      assert.equal(sol[0], pair.a, `Level ${level} Farbe ${color} Start = a`);
      assert.equal(sol[sol.length - 1], pair.b, `Level ${level} Farbe ${color} Ende = b`);
      assert.notEqual(pair.a, pair.b);
      for (let i = 0; i < sol.length; i++) {
        const cell = sol[i];
        assert.ok(Number.isInteger(cell) && cell >= 0 && cell < total);
        assert.equal(owner[cell], -1, `Level ${level} Zelle ${cell} doppelt belegt`);
        owner[cell] = color;
        if (i > 0) {
          const prev = sol[i - 1];
          const adj = Math.abs(prev - cell) === 1 && Math.floor(prev / n) === Math.floor(cell / n)
            || Math.abs(prev - cell) === n;
          assert.ok(adj, `Level ${level} Farbe ${color} Zellen ${prev}->${cell} nicht benachbart`);
        }
      }
      for (const ep of [pair.a, pair.b]) {
        assert.ok(!endpoints.has(ep), `Level ${level} Endpunkt ${ep} doppelt`);
        endpoints.add(ep);
      }
      if (sol.length > 2) {
        const adjEp = neighbors(n, pair.a).includes(pair.b);
        assert.ok(!adjEp, `Level ${level} Farbe ${color}: Endpunkte direkt benachbart bei Länge ${sol.length}`);
      }
      // Keine Selbstberührung: max. 2 orthogonale Nachbarn derselben Farbe
      const inPath = new Set(sol);
      for (const cell of sol) {
        const same = neighbors(n, cell).filter((nb) => inPath.has(nb)).length;
        assert.ok(same <= 2, `Level ${level} Farbe ${color} Zelle ${cell} hat ${same} gleiche Nachbarn`);
      }
    });
    assert.ok(owner.every((c) => c !== -1), `Level ${level} alle Zellen belegt`);
    assert.ok(longCount * 2 >= cfg.pairs, `Level ${level} mindestens halbe Pfade Länge >= 3`);
  }
});

test('isWin / allConnected / uncoveredCells', () => {
  const { core } = loadApp();
  const open = { size: 2, pairs: [{ a: 0, b: 3, solution: [0, 1, 3] }] };
  assert.equal(core.allConnected(open, [[0, 1, 3]]), true);
  assert.equal(core.uncoveredCells(open, [[0, 1, 3]]), 1);
  assert.equal(core.isWin(open, [[0, 1, 3]]), false);
  assert.equal(core.allConnected(open, [[]]), false);
  assert.equal(core.allConnected(open, [[0, 3]]), false);
  assert.equal(core.allConnected(open, [[3, 1, 0]]), true);
  assert.equal(core.allConnected(open, [[0, 1, 2, 3]]), false);

  const full = { size: 2, pairs: [{ a: 0, b: 1, solution: [0, 2, 3, 1] }] };
  assert.equal(core.allConnected(full, [[0, 2, 3, 1]]), true);
  assert.equal(core.uncoveredCells(full, [[0, 2, 3, 1]]), 0);
  assert.equal(core.isWin(full, [[0, 2, 3, 1]]), true);
  // Verbunden, aber Zelle fehlt
  assert.equal(core.isWin(open, [[0, 1, 3]]), false);
  // Doppelte Zelle / Überlappung verhindert den Sieg
  const dup = { size: 2, pairs: [{ a: 0, b: 1, solution: [0, 2, 3, 1] }, { a: 3, b: 0, solution: [3, 2, 0] }] };
  assert.equal(core.isWin(dup, [[0, 2, 3, 1], [3, 2, 0]]), false);
});

test('computeStars', () => {
  const { core } = loadApp();
  assert.equal(core.computeStars(false, false), 3);
  assert.equal(core.computeStars(true, false), 2);
  assert.equal(core.computeStars(false, true), 2);
  assert.equal(core.computeStars(true, true), 1);
});

test('recordResult: funktionaler Merge (Sterne max, Zeit min)', () => {
  const { core } = loadApp();
  const original = { 1: { stars: 2, bestTime: 60 } };
  const snapshot = JSON.parse(JSON.stringify(original));

  const a = core.recordResult(original, 1, 3, 70);
  assert.deepEqual(original, snapshot, 'Eingabe bleibt unverändert');
  assert.deepEqual(a.levels['1'], { stars: 3, bestTime: 60 });
  assert.equal(a.newBestTime, false);
  assert.equal(a.newBestStars, true);

  const b = core.recordResult(original, 1, 1, 50);
  assert.deepEqual(b.levels['1'], { stars: 2, bestTime: 50 });
  assert.equal(b.newBestTime, true);
  assert.equal(b.newBestStars, false);

  const equal = core.recordResult(original, 1, 2, 60);
  assert.deepEqual(equal.levels['1'], { stars: 2, bestTime: 60 });
  assert.equal(equal.newBestTime, false);
  assert.equal(equal.newBestStars, false);

  const c = core.recordResult(original, 2, 2, 30);
  assert.deepEqual(c.levels['2'], { stars: 2, bestTime: 30 });
  assert.equal(c.newBestTime, true);
  assert.equal(c.newBestStars, true);
  assert.deepEqual(original, snapshot, 'Eingabe bleibt unverändert (auch neues Level)');
});

test('sanitizeState: wirft nie und liefert saubere Defaults', () => {
  const { core } = loadApp();
  const empty = { version: 1, levels: {}, current: null };
  for (const bad of [null, undefined, 'x', 42, [], {}, true]) {
    const out = core.sanitizeState(bad);
    assert.equal(out.version, 1);
    assert.deepEqual(out.levels, {});
    assert.equal(out.current, null);
  }
  assert.deepEqual(core.sanitizeState({ levels: { 1: { stars: 9, bestTime: -5 }, x: {} } }), empty);
  assert.deepEqual(core.sanitizeState({ current: { level: 'foo' } }), empty);
  assert.deepEqual(
    core.sanitizeState({ current: { level: 2, paths: 'bad', usedHint: 'yes', usedReset: 1, elapsed: -5 } }),
    { version: 1, levels: {}, current: { level: 2, paths: [], usedHint: false, usedReset: false, elapsed: 0 } }
  );
  assert.deepEqual(core.sanitizeState({ levels: { 3: { stars: 2, bestTime: 12.5 } } }), {
    version: 1,
    levels: { 3: { stars: 2, bestTime: 12.5 } },
    current: null,
  });
  assert.deepEqual(core.sanitizeState({ levels: { 0: { stars: 1, bestTime: 5 }, '01': { stars: 1, bestTime: 5 } } }), empty);
});

test('sanitizeState: gültige Daten bleiben erhalten', () => {
  const { core } = loadApp();
  const raw = {
    version: 1,
    levels: { 1: { stars: 2, bestTime: 45 }, 2: { stars: 3, bestTime: 70 } },
    current: { level: 2, paths: [[0, 1], [2, 3]], usedHint: true, usedReset: false, elapsed: 12 },
  };
  assert.deepEqual(core.sanitizeState(raw), raw);
});

test('sanitizePaths: gültige Pfade bleiben, kaputte werden geleert', () => {
  const { core } = loadApp();
  const lvl = core.generateLevel(1);
  const n = lvl.size;
  const good = lvl.pairs.map((p) => p.solution.slice());
  assert.deepEqual(core.sanitizePaths(lvl, good), good);

  // falsche Struktur -> alle leer
  assert.deepEqual(core.sanitizePaths(lvl, 'nope'), lvl.pairs.map(() => []));
  assert.deepEqual(core.sanitizePaths(lvl, [[0]]), lvl.pairs.map(() => []));

  // Index außerhalb des Gitters
  const outOfRange = good.map((p) => p.slice());
  outOfRange[0] = [lvl.pairs[0].a, 999];
  assert.deepEqual(core.sanitizePaths(lvl, outOfRange)[0], []);
  assert.deepEqual(core.sanitizePaths(lvl, outOfRange).slice(1), good.slice(1));

  // nicht benachbarter Sprung
  const jump = good.map((p) => p.slice());
  const a0 = lvl.pairs[0].a;
  const nonNeighbor = [...Array(n * n).keys()].find(
    (c) => c !== a0 && !neighbors(n, a0).includes(c)
  );
  jump[0] = [a0, nonNeighbor];
  assert.deepEqual(core.sanitizePaths(lvl, jump)[0], []);

  // Duplikat innerhalb eines Pfads
  const repeat = good.map((p) => p.slice());
  repeat[0] = [lvl.pairs[0].a, neighbors(n, lvl.pairs[0].a)[0], lvl.pairs[0].a];
  assert.deepEqual(core.sanitizePaths(lvl, repeat)[0], []);

  // Zelle in zwei Pfaden: zweiter Pfad wird geleert, erster bleibt
  const overlap = good.map((p) => p.slice());
  const shared = good[0][0];
  const p1Start = lvl.pairs[1].a;
  if (neighbors(n, p1Start).includes(shared) || p1Start === shared) {
    overlap[1] = [p1Start];
  } else {
    // synthetischer Pfad von Endpunkt 1 zu einer Zelle von Pfad 0, falls benachbart
    const adj = neighbors(n, p1Start).find((c) => good[0].includes(c));
    if (adj !== undefined) overlap[1] = [p1Start, adj];
  }
  if (overlap[1].length && overlap[1].some((c) => good[0].includes(c))) {
    const res = core.sanitizePaths(lvl, overlap);
    assert.deepEqual(res[0], good[0]);
    assert.deepEqual(res[1], []);
  }

  // Teilpfad (nur ein Endpunkt) ist gültig
  const partial = lvl.pairs.map(() => []);
  partial[0] = [lvl.pairs[0].a];
  assert.deepEqual(core.sanitizePaths(lvl, partial), partial);

  // Pfad, der nicht an einem Endpunkt beginnt -> ungültig
  const midStart = lvl.pairs.map(() => []);
  const notEndpoint = [...Array(n * n).keys()].find((c) => c !== lvl.pairs[0].a && c !== lvl.pairs[0].b);
  midStart[0] = [notEndpoint];
  assert.deepEqual(core.sanitizePaths(lvl, midStart)[0], []);

  // falsche Paaranzahl -> alle leer
  assert.deepEqual(core.sanitizePaths(lvl, [[0], [1]]), lvl.pairs.map(() => []));
});
