'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const s of ['cenas', 'letreirao', 'enfeites', 'cartao', 'recorte']) require(`../js/${s}.js`);
const { firmar, juntarCaixas } = Panthera.recorte, { noCartao } = Panthera.cartao;

test('o contorno para de piscar e o movimento não deixa rastro', () => {
  const m = (...v) => Float32Array.from(v), r = firmar(m(.4, 0, 1), m(.6, 1, 0), m(.4, 1, 0)); assert.ok(r[0] < .56 && r[0] > .4); assert.equal(r[1], 1); assert.equal(r[2], 0); assert.deepEqual([...firmar(undefined, m(.25), undefined)], [.25]); assert.equal(firmar(m(1), m(0), m(1))[0], 1);
});

test('o caminho da pessoa cobre todos os quadros em que ela aparece', () => {
  const j = juntarCaixas([{ x: .1, y: .3, l: .2, a: .7 }, null, { x: .5, y: .2, l: .3, a: .8 }]); assert.deepEqual(Object.values(j).map((v) => +v.toFixed(6)), [.1, .2, .7, .8]); assert.equal(juntarCaixas([null]), null);
});

test('saindo da moldura, um ponto do vídeo vai para o mesmo lugar que na foto', () => {
  const onde = { x: .2, y: .1, l: .5, a: .9 }, img = { width: 400, height: 300 }, b = { x: 10, y: 20, l: 500, a: 400 }, base = { img, zoom: 1, fx: .5, fy: .5, fundo: 'sai' };
  assert.deepEqual(noCartao({ borda: 'metal' }, { ...base, quadros: [img], corte: { soltas: [null], onde } }, b, .4, .3), noCartao({ borda: 'metal' }, { ...base, corte: { solta: img, onde } }, b, .4, .3));
});
