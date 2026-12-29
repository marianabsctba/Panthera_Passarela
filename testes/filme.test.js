'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const s of ['cenas', 'letreirao', 'enfeites', 'cartao', 'filme', 'destinos']) require(`../js/${s}.js`);
const { trecho, escolher, escala, ehVideo } = Panthera.filme, { quadros, tocando } = Panthera.cartao, { LISTA, comecar, apertar } = Panthera.destinos;
const filme = (n) => ({ img: { width: 4, height: 3 }, quadros: Array.from({ length: n }, (_, i) => i), zoom: 1, fx: .5, fy: .5 });

test('o trecho fica dentro do vídeo e não passa de 8 segundos', () => {
  assert.deepEqual(trecho(10, 0, 4), { inicio: 0, duracao: 4, n: 50 }); assert.equal(trecho(60, 0, 30).n, 100); assert.equal(trecho(5, 4, 3).inicio, 2); assert.equal(trecho(.05, 0, 4).n, 2);
});

test('do GIF, cada instante pega o quadro que está na tela', () => {
  assert.deepEqual(escolher([.1, .2, .5], 0, 7), [0, 0, 1, 2, 2, 2, 2]); assert.deepEqual(escolher([.1, .2, .5], .15, 2), [1, 2]);
});

test('os quadros cabem na memória', () => {
  for (const [l, a, n] of [[3840, 2160, 100], [1080, 1920, 50], [320, 240, 100]]) { const k = escala(l, a, n); assert.ok(k <= 1 && l * k * a * k * 4 * n <= 150e6 + 1); }
  assert.ok(ehVideo({ type: 'video/mp4' }) && ehVideo({ type: '', name: 'a.MOV' }) && !ehVideo({ type: 'image/gif', name: 'a.gif' }));
});

test('o GIF dura o tempo do vídeo e o mais curto repete inteiro', () => {
  const e = { modo: 'juntas', fotos: [filme(100), filme(20)], itens: [] }; assert.equal(quadros(e), 100); assert.equal(quadros({ ...e, fotos: [filme(20)] }), 40);
  assert.equal(quadros({ ...e, fotos: [{ img: {} }], itens: [{ midia: filme(60) }] }), 60);
  const vistos = Array.from({ length: 100 }, (_, i) => tocando({ ...e, agora: i / 100 }, e.fotos[0])); assert.deepEqual(vistos, e.fotos[0].quadros);
  const curtos = Array.from({ length: 100 }, (_, i) => tocando({ ...e, agora: i / 100 }, e.fotos[1])); assert.equal(curtos.filter((x, i) => x === 0 && curtos[i - 1] !== 0).length, 5);
});

test('todo destino aperta até caber ou desiste', () => {
  for (const [nome, d] of Object.entries(LISTA)) {
    if (!d.max) continue; assert.ok(d.formato in Panthera.cartao.FORMATOS && d.minimo <= d.lado, nome);
    for (const [n, porPonto] of [[36, .1], [100, .4], [600, .3]]) {
      const L = 1080, A = 1080; let p = comecar(d, L, A, n, porPonto > .3), i = 0; assert.ok(n / p.passo <= (d.quadros || Infinity), nome);
      for (; p && i < 12; i++) { const peso = L * A * p.k ** 2 * n / p.passo * porPonto; if (peso <= d.max) break; const q = apertar(d, p, d.max / peso, L, A); if (q) assert.ok(q.k < p.k || q.passo > p.passo || q.perda > p.perda, nome); p = q; }
      assert.ok(i < 12, nome); if (p) assert.ok(Math.max(L, A) * p.k <= d.lado + 1 && Math.max(L, A) * p.k >= d.minimo - 1, nome);
    }
  }
});
