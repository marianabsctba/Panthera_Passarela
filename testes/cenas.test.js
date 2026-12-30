'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/cenas.js'); require('../js/amoeba.js');
const { tons, PALETAS, mapaLiso, mesclar, tinta, claro } = Panthera.cenas;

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

test('a pele da amoeba afunda no dedo, balança e volta a ficar parada', () => {
  const { pele, balancar, empacotar, G } = Panthera.amoeba, o = pele(), meio = (G / 2 | 0) * G + (G / 2 | 0); balancar(o, null, 1080, 1350); assert.equal(o.viva, false);
  for (let i = 0; i < 40; i++) balancar(o, [.5, .5], 1080, 1350); assert.ok(o.h[meio] < -.35, String(o.h[meio])); assert.ok(o.viva);
  let subiu = false, n = 0; while (o.viva && n++ < 900) { balancar(o, null, 1080, 1350); if (o.h[meio] > .01) subiu = true; } assert.ok(subiu, 'passa do ponto ao soltar'); assert.ok(n < 500, 'para sozinha: ' + n); assert.ok(o.h.every((x) => x === 0));
  for (let i = 0; i < 600; i++) balancar(o, [Math.sin(i) * .6 + .5, Math.cos(i * 3) * .6 + .5], 1920, 700); assert.ok(o.h.every((x) => Number.isFinite(x) && Math.abs(x) <= 1.5));
  const m = new Float32Array(G * G * 2); m[0] = 1.234; m[1] = -.5; const b = empacotar(m, 2, 8), le = (k) => ((b[k] * 256 + b[k + 1]) / 65535 * 2 - 1) * 8; assert.ok(Math.abs(le(0) - 1.234) < .001 && Math.abs(le(2) + .5) < .001);
});

test('a mistura empurra só perto do mouse e nunca estraga o mapa', () => {
  const G = 96, um = mesclar(mapaLiso(), .5, .5, .6, .5, 1080, 1080), em = (m, x, y) => m[(Math.round(y * (G - 1)) * G + Math.round(x * (G - 1))) * 2];
  assert.ok(em(um, .6, .5) < -.02, 'a cor vem da esquerda'); assert.equal(em(um, .05, .05), 0); assert.ok(mapaLiso().every((v) => v === 0));
  let m = um; for (let i = 0; i < 60; i++) m = mesclar(m, Math.sin(i) * .7 + .5, Math.cos(i * 2) * .7 + .5, Math.cos(i) * .7 + .5, Math.sin(i * 3) * .7 + .5, 1920, 700);
  assert.ok(m.every((v) => Number.isFinite(v) && Math.abs(v) < 5));
});

test('a tinta fecha o laço e a frase sabe se o fundo é claro', () => {
  for (const [u, v] of [[0, 0], [.3, .9], [1.4, -.2]]) assert.ok(Math.abs(Math.sin(Math.PI * (tinta(u, v, 0) - tinta(u, v, 1)))) < 1e-9);
  assert.equal(claro('coracoes'), true); assert.equal(claro('fitas'), false);
  assert.equal(claro('mistura', { cores: ['#ffd0e8', '#e0d0ff'] }), true); assert.equal(claro('mistura', { cores: ['#200010', '#001030'] }), false);
});

test('a borda do recorte encosta na borda da foto e ninguém vira pessoa à toa', () => {
  require('../js/recorte.js'); const { afinar, caixa } = Panthera.recorte, l = 60, a = 40, cinza = new Float32Array(l * a).map((_, i) => (i % l < 30 ? .2 : .8)), torta = new Float32Array(l * a).map((_, i) => Math.min(1, Math.max(0, (i % l - 24) / 8)));
  const fina = afinar(torta, cinza, l, a), linha = (x) => fina[20 * l + x]; assert.ok(linha(31) - linha(28) > .4, 'degrau onde a foto muda'); assert.ok(fina.every((v) => v >= 0 && v <= 1));
  assert.equal(caixa(new Float32Array(l * a), l, a), null); const c = caixa(torta, l, a); assert.ok(c.x > .4 && c.x + c.l === 1);
});

test('a página só pode se conectar com o próprio site', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8'); assert.match(html, /connect-src 'self';/); assert.match(html, /default-src 'none'/);
});
