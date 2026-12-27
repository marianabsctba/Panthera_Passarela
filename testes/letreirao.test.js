'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/letreirao.js');
const { LETRAS, medir, queda, medirMorro } = Panthera.letreirao;

test('o alfabeto do letreiro tem todas as letras e números, com acento junto da letra', () => {
  for (const s of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') { const [w, ...p] = LETRAS[s]; assert.ok(w >= 0 && p.length && p.every((x) => x.length >= 4 && x.length % 2 === 0 && x.every(Number.isFinite)), s); }
  const m = medir('ação'); assert.equal(m.l.length, 4); assert.ok(m.l[1].acento && m.l[2].acento && !m.l[3].acento); assert.ok(m.topo > 0); assert.equal(medir('sol').topo, 0);
});

test('a letra que cai começa e termina no lugar, e o texto cabe na largura', () => {
  assert.equal(queda(0), 0); assert.equal(queda(1), 0); assert.ok(queda(.45) > .8); for (let t = 0; t < 1; t += .001) assert.ok(Math.abs(queda(t + .001) - queda(t)) < .04, `salto em ${t}`);
  for (const s of ['OI', 'FUNCIONA NA → MINHA MÁQUINA', 'W'.repeat(60), ' ', '→']) for (const k of medirMorro(s, 1040).ls) assert.ok(k.m.w * k.e <= 1040 * .87);
});
