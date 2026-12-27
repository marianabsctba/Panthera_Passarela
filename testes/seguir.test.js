'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const s of ['cenas', 'letreirao', 'enfeites', 'cartao', 'recorte']) require(`../js/${s}.js`);
const { acompanhar, alisar } = Panthera.recorte, { vestidoEm, queda } = Panthera.cartao;
/* cena(k) diz onde estão os rostos no quadro k. */
const rodar = (n, cena) => { let buscas = 0; const todos = (k) => { buscas++; return cena(k); }, perto = (k, r) => cena(k).filter((q) => Math.hypot(q.px - r.px, q.py - r.py) < r.olhos * 3).sort((p, q) => Math.hypot(p.px - r.px, p.py - r.py) - Math.hypot(q.px - r.px, q.py - r.py))[0]; return acompanhar(n, todos, perto).then((l) => ({ l, buscas })); };
const r = (px, py, olhos = 40) => ({ px, py, olhos, giro: 0 });

test('cada pessoa tem a sua trilha, mesmo andando', async () => {
  const { l, buscas } = await rodar(60, (k) => [r(100 + k * 9, 200), r(900 - k * 6, 600, 60)]); assert.equal(l.length, 2); assert.ok(buscas < 8);
  assert.ok(l[0].every((q, k) => q.px === 100 + k * 9) && l[1].every((q, k) => q.px === 900 - k * 6));
});

test('quem entra no meio é achado desde a entrada, e quem sai some', async () => {
  const { l } = await rodar(60, (k) => (k >= 17 && k < 45 ? [r(300 + k * 3, 300)] : [])); assert.equal(l.length, 1); assert.deepEqual([l[0].findIndex(Boolean), l[0].findLastIndex(Boolean)], [17, 44]);
});

test('uma piscada do detector não troca de pessoa e é preenchida', async () => {
  const { l } = await rodar(40, (k) => (k > 19 && k < 23 ? [] : [r(300 + k * 4, 300)])); assert.equal(l.length, 1); const s = alisar(l[0]); assert.ok(s.every(Boolean)); s.forEach((q, k) => assert.ok(Math.abs(q.px - 300 - k * 4) < .01));
  const longa = alisar(Array.from({ length: 30 }, (_, k) => (k > 5 && k < 20 ? null : r(k, 0)))); assert.equal(longa.filter((q) => !q).length, 14);
});

test('alisar tira o tremor sem atrasar', () => {
  const s = alisar(Array.from({ length: 50 }, (_, k) => r(k * 10 + (k % 2 ? 4 : -4), 0))); s.slice(1, -1).forEach((q, k) => assert.ok(Math.abs(q.px - (k + 1) * 10) < .01));
});

test('os óculos vão ao rosto do quadro que está na tela, com o ajuste feito à mão', () => {
  const f = { img: { width: 400, height: 400 }, quadros: Array(50).fill(0), zoom: 1, fx: .5, fy: .5, fundo: 'original' }, trilha = Array.from({ length: 50 }, (_, k) => (k < 40 ? { x: .2 + k * .01, y: .5, l: .2, giro: k } : null));
  const e = { formato: 'imagem', recorte: 'original', borda: 'metal', tamanho: 1, frase: '', modo: 'juntas', fotos: [f], itens: [] }, i = { tipo: 'oculos', auto: true, foto: f, trilha }, a = vestidoEm(e, i, 0), b = vestidoEm(e, i, .5), c = vestidoEm(e, { ...i, desvio: { dx: 1, dy: 0, tam: 2, giro: 5 } }, .5);
  assert.ok(b.x > a.x && b.giro === 25); assert.equal(vestidoEm(e, i, .9), null); assert.ok(Math.abs(c.tam / b.tam - 2) < 1e-9 && c.giro === 30); assert.ok(Math.abs((c.x - b.x) / (b.x - a.x) - .2 / .25) < 1e-6);
  const longo = { ...e, fotos: [{ ...f, quadros: Array(100).fill(0) }] }; assert.ok(queda({ ...longo, agora: .15 }, longo.fotos[0], 0) >= Panthera.enfeites.POUSO); assert.ok(Math.abs(queda({ ...longo, agora: 1 }, longo.fotos[0], 0) - 1) < 1e-9);
});
