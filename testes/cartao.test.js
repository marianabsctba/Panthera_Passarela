'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/cenas.js');
require('../js/cartao.js');
const { arrumar, medidas, caixas, corte, vez, quadros } = Panthera.cartao;
const foto = (width, height) => ({ img: { width, height }, zoom: 1, fx: .5, fy: .4 });

test('de 1 a 9 fotos, nenhuma sai da área nem fica sobre outra', () => {
  const tamanhos = [[800, 1000], [1600, 900], [500, 500], [3000, 400], [300, 1600], [900, 1200], [1200, 900], [640, 480], [1000, 1000]];
  for (const formato of ['imagem', 'retrato', 'quadrado', 'stories', 'paisagem']) for (const recorte of ['original', 'retrato', 'quadrada', 'paisagem', 'circulo']) for (let n = 1; n <= 9; n++) {
    const e = { formato, recorte, tamanho: 1, frase: 'oi', modo: 'juntas', fotos: tamanhos.slice(0, n).map((m) => foto(...m)) }, [L, A] = medidas(e), l = caixas(e);
    assert.equal(l.length, n);
    l.forEach((a, i) => {
      assert.ok(a.l > 0 && a.a > 0 && a.x >= 71 && a.y >= 71 && a.x + a.l <= L - 71 && a.y + a.a <= A - 201, `${formato} ${recorte} ${n}`);
      l.slice(i + 1).forEach((b) => assert.ok(a.x + a.l < b.x || b.x + b.l < a.x || a.y + a.a < b.y || b.y + b.a < a.y, `${formato} ${recorte} ${n} sobrepôs`));
    });
  }
});

test('no formato da imagem, o fundo fica só nas bordas', () => {
  for (const m of [[1600, 900], [900, 1600], [1000, 1000], [4000, 1500]]) {
    const e = { formato: 'imagem', recorte: 'original', tamanho: 1, frase: '', modo: 'juntas', fotos: [foto(...m)] }, [L, A] = medidas(e), [b] = caixas(e);
    for (const folga of [b.x, b.y, L - b.x - b.l, A - b.y - b.a]) assert.ok(Math.abs(folga - 72) < 2, m + ' folga ' + folga);
  }
});

test('imagem inteira não perde nada no corte', () => {
  const f = foto(1600, 900), [b] = arrumar([16 / 9], 900, 900), k = corte(f, b);
  assert.ok(k.sobraX < 1e-6 && k.sobraY < 1e-6);
});

test('uma por vez passa por todas e volta à primeira sem salto', () => {
  assert.deepEqual([0, .25, .5, .75].map((t) => vez(4, t).i), [0, 1, 2, 3]);
  const fim = vez(4, .999999); assert.equal(fim.prox, 0); assert.ok(fim.k > .999); assert.equal(vez(4, 0).k, 0);
  assert.equal(quadros({ modo: 'uma', fotos: Array(4) }), 96); assert.equal(quadros({ modo: 'juntas', fotos: Array(4) }), 36);
});
