'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const s of ['cenas', 'corporativo', 'natureza', 'letreirao', 'enfeites']) require(`../js/${s}.js`);
const { natureza, cenas, enfeites } = Panthera;

test('todo efeito realista da lista tem o seu desenho, e o contrário também', () => {
  const fundos = Object.entries(cenas.LISTA).filter(([, x]) => x[2] === 'Realistas').map(([k]) => k), frente = Object.keys(natureza.FRENTE).map((k) => 'f_' + (k === 'chuvarada' ? 'chuva' : k));
  assert.deepEqual([...fundos, ...frente].sort(), Object.keys(natureza.CENAS).sort()); for (const k of Object.keys(natureza.FRENTE)) assert.ok(enfeites.CHUVAS[k]);
});

test('sem WebGL, o fundo vira outro desenho em vez de sumir', () => {
  const antes = cenas.LISTA.aurora[1]; let usou = 0; cenas.LISTA.aurora[1] = () => usou++; cenas.LISTA.fogo[1]({}, 100, 100, 0, cenas.tons('#ff1fa8')); cenas.LISTA.aurora[1] = antes; assert.equal(usou, 1);
});
