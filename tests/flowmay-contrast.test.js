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

function luminance(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  ));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

const TOKENS = ['bg', 'panel', 'board', 'line', 'line-strong', 'text', 'muted', 'accent', 'accent-solid', 'accent-ink', 'good', 'pipe-ink'];

test('THEMES: beide Themes haben alle Tokens und 10 Pipe-Farben', () => {
  const { themes } = loadApp();
  for (const name of ['hell', 'dunkel']) {
    const t = themes[name];
    assert.ok(t, 'Theme ' + name + ' existiert');
    for (const token of TOKENS) {
      assert.equal(typeof t[token], 'string', name + '.' + token);
      assert.match(t[token], /^#[0-9a-fA-F]{3,6}$/, name + '.' + token + ' ist Hex-Farbe');
    }
    assert.ok(Array.isArray(t.pipes) && t.pipes.length === 10, name + '.pipes hat 10 Farben');
    t.pipes.forEach((p, i) => assert.match(p, /^#[0-9a-fA-F]{3,6}$/, name + '.pipes[' + i + ']'));
    assert.equal(new Set(t.pipes).size, 10, name + ': alle 10 Pipe-Farben paarweise verschieden');
  }
});

for (const name of ['hell', 'dunkel']) {
  test('Kontraste Theme ' + name, () => {
    const { themes } = loadApp();
    const t = themes[name];
    const check = (fg, bg, min, label) => {
      const ratio = contrast(t[fg], t[bg]);
      assert.ok(ratio >= min, name + ': ' + label + ' ' + ratio.toFixed(2) + ' >= ' + min + ' (' + t[fg] + ' auf ' + t[bg] + ')');
    };

    for (const surface of ['bg', 'panel', 'board']) {
      check('text', surface, 4.5, 'Text auf ' + surface);
      check('muted', surface, 4.5, 'Muted auf ' + surface);
    }
    for (const surface of ['board', 'panel']) {
      check('line', surface, 3, 'Linie auf ' + surface);
      check('line-strong', surface, 3, 'Starke Linie auf ' + surface);
    }
    check('accent', 'panel', 3, 'Akzent auf Panel');
    check('accent-ink', 'accent-solid', 4.5, 'Akzent-Text auf Akzent-Button');
    check('good', 'panel', 4.5, 'Gut-Farbe auf Panel');
    t.pipes.forEach((pipe, i) => {
      const r = contrast(pipe, t.board);
      assert.ok(r >= 3, name + ': Rohr ' + i + ' auf Board ' + r.toFixed(2) + ' >= 3 (' + pipe + ')');
      const ri = contrast(t['pipe-ink'], pipe);
      assert.ok(ri >= 4.5, name + ': Symbolfarbe auf Rohr ' + i + ' ' + ri.toFixed(2) + ' >= 4.5 (' + pipe + ')');
    });
  });
}

test('Kontraste: Fokusring (accent) sichtbar auf Board und Panel', () => {
  const { themes } = loadApp();
  for (const name of ['hell', 'dunkel']) {
    const t = themes[name];
    for (const surface of ['board', 'panel', 'bg']) {
      const ratio = contrast(t.accent, t[surface]);
      assert.ok(ratio >= 3, name + ': Fokusring auf ' + surface + ' ' + ratio.toFixed(2) + ' >= 3');
    }
  }
});
