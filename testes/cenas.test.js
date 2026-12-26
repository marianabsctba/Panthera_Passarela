'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/cenas.js');
const { tons, PALETAS } = Panthera.cenas;

test('qualquer cor gera tons válidos e texto legível', () => {
  const luz = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const cor of [...Object.values(PALETAS), '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#808080']) {
    const k = tons(cor);
    for (const n of ['tela', 'escuro', 'medio', 'base', 'claro', 'luz']) assert.match(k[n], /^#[0-9a-f]{6}$/, cor + ' ' + n);
    assert.ok(contraste(k.claro, k.tela) > 7, cor + ' claro sobre o fundo');
    assert.ok(contraste(k.sobreBase, k.base) >= 3, cor + ' selo ' + contraste(k.sobreBase, k.base));
  }
});
