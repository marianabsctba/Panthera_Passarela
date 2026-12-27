'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const s of ['cenas', 'letreirao', 'enfeites', 'cartao', 'filme', 'video']) require(`../js/${s}.js`);
const { programa, comSom } = Panthera.video;
const filme = (n, x = {}) => ({ img: { width: 4, height: 3 }, quadros: Array(n).fill(0), arquivo: { type: 'video/mp4' }, inicio: 1, zoom: 1, fx: .5, fy: .5, ...x });
const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);

test('a animação se repete até a duração pedida, e o curto não passa de 6 segundos', () => {
  const { voltas } = Panthera.video; assert.deepEqual([6, 15, 30, 60].map((s) => voltas(2.88, s)), [2, 5, 10, 21]);
  for (const v of [2.88, 4, 7.5, 40]) for (const s of [6, 15, 30, 60]) { const n = voltas(v, s); assert.ok(Number.isInteger(n) && n >= 1); if (s === 6 && n > 1) assert.ok(n * v < 6); }
});

test('um vídeo sozinho toca uma vez, no ritmo original', () => {
  const [p] = programa({ modo: 'juntas', fotos: [filme(50)], itens: [] }); perto(p.ritmo, 1); assert.equal(p.toques.length, 1); perto(p.toques[0].dura, 4);
});

test('o vídeo curto repete o som junto com a imagem', () => {
  const p = programa({ modo: 'juntas', fotos: [filme(100), filme(20)], itens: [] })[1]; assert.equal(p.toques.length, 5); perto(p.toques[4].quando, 6.4); perto(p.ritmo, 1);
});

test('uma por vez, o som só toca enquanto o vídeo aparece', () => {
  const [p] = programa({ modo: 'uma', segundos: 2, fotos: [filme(1, { quadros: undefined }), filme(20)], itens: [] }); assert.deepEqual(p.toques.map((t) => +t.quando.toFixed(2)), [2, 3.6]); perto(p.toques.at(-1).quando + p.toques.at(-1).dura, 4);
});

test('GIF, vídeo mudo e figurinha não roubam o som', () => {
  const gif = filme(20, { arquivo: { type: 'image/gif', name: 'a.gif' } }), v = filme(20), itens = [{ midia: filme(30) }];
  assert.deepEqual(comSom({ modo: 'juntas', fotos: [gif, v], itens }), [v]); assert.deepEqual(comSom({ modo: 'juntas', fotos: [gif, { ...v, mudo: true }], itens }), [itens[0].midia]); assert.deepEqual(comSom({ modo: 'antes', fotos: [gif, gif, v], itens: [] }), []);
});
