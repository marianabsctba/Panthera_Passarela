'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/gif.js');

/* Decodificador mínimo, escrito à parte, para conferir o que o codificador gravou. */
function decodificar(b) {
  const larg = b[6] | b[7] << 8, alt = b[8] | b[9] << 8, geral = b.subarray(13, 781), tela = new Uint8Array(larg * alt * 3), quadros = [];
  let p = 781, transparente = -1;
  while (b[p] !== 0x3b) {
    if (b[p] === 0x21) { if (b[p + 1] === 0xf9) transparente = b[p + 3] & 1 ? b[p + 6] : -1; p += 2; while (b[p]) p += b[p] + 1; p++; continue; }
    assert.equal(b[p], 0x2c); const local = b[p + 9] & 0x80; p += 10; const paleta = local ? b.subarray(p, p + 768) : geral; if (local) p += 768; const min = b[p++], dados = [];
    while (b[p]) { dados.push(...b.subarray(p + 1, p + 1 + b[p])); p += b[p] + 1; } p++;
    let bits = 0, acum = 0, i = 0, tam = min + 1, tabela, antes = null; const saida = [];
    const zerar = () => { tabela = Array.from({ length: (1 << min) + 2 }, (_, k) => [k]); tam = min + 1; antes = null; };
    zerar();
    for (;;) {
      while (bits < tam) { acum |= dados[i++] << bits; bits += 8; }
      const c = acum & (1 << tam) - 1; acum >>>= tam; bits -= tam;
      if (c === 1 << min) { zerar(); continue; } if (c === (1 << min) + 1) break;
      const s = c < tabela.length ? tabela[c] : [...antes, antes[0]]; for (const x of s) saida.push(x);
      if (antes && tabela.length < 4096) tabela.push([...antes, s[0]]); if (tabela.length === 1 << tam && tam < 12) tam++; antes = s;
    }
    assert.equal(saida.length, larg * alt);
    saida.forEach((c, k) => { if (c !== transparente) tela.set(paleta.subarray(c * 3, c * 3 + 3), k * 3); }); quadros.push(tela.slice());
  }
  return quadros;
}

test('o GIF decodificado é igual ao desenho, dentro da margem da paleta', () => {
  const L = 160, A = 120, g = Panthera.gif.codificador();
  const quadro = (t) => { const q = new Uint8ClampedArray(L * A * 4); for (let i = 0; i < L * A; i++) { const x = i % L, y = i / L | 0, v = (x * 7 ^ y * 13) % 40; q.set([Math.min(255, x + v + t * 20), y, 120 + (x + y) % 90, 255], i * 4); } return q; };
  const originais = [0, 1, 2].map(quadro); g.iniciar(L, A, null); originais.forEach((q) => g.quadro(q, 8));
  const lidos = decodificar(g.terminar()); assert.equal(lidos.length, 3);
  lidos.forEach((q, k) => { let erro = 0; for (let i = 0; i < L * A; i++) for (let c = 0; c < 3; c++) erro += Math.abs(q[i * 3 + c] - originais[k][i * 4 + c]); assert.ok(erro / (L * A * 3) < 12, 'erro médio ' + erro / (L * A * 3)); });
});

test('a compressão deixa o GIF menor, sem estragar o desenho nem o transparente', () => {
  const L = 160, A = 120, quadro = (t) => { const q = new Uint8ClampedArray(L * A * 4); for (let i = 0; i < L * A; i++) { const x = i % L, y = i / L | 0, v = (x * 7919 ^ y * 104729) % 23, parado = x < 60; q.set([x + 40 + v + (parado ? 0 : t * 25), y + v, 120 + v, 255], i * 4); } return q; }, originais = [0, 1, 2].map(quadro);
  const pesos = [0, 8, 14, 22].map((perda) => {
    const g = Panthera.gif.codificador(); g.iniciar(L, A, null, perda); originais.forEach((q) => g.quadro(q, 8)); const b = g.terminar(), lidos = decodificar(b);
    lidos.forEach((q, k) => { let erro = 0; for (let i = 0; i < L * A; i++) for (let c = 0; c < 3; c++) erro += Math.abs(q[i * 3 + c] - originais[k][i * 4 + c]); assert.ok(erro / (L * A * 3) < 5 + perda * .6, `erro ${erro / (L * A * 3)} com ${perda}`); });
    for (let i = 0; i < L * A; i++) if (i % L < 60) assert.equal(lidos[2][i * 3], lidos[0][i * 3]); return b.length;
  });
  assert.ok(pesos[1] < pesos[0] * .9 && pesos[2] < pesos[1] && pesos[3] <= pesos[2], pesos.join(' '));
});

test('quadro repetido não pinta nada e continua válido', () => {
  const g = Panthera.gif.codificador(), q = new Uint8ClampedArray(32 * 32 * 4).map((_, i) => i % 251);
  g.iniciar(32, 32, new Uint8Array(1024).fill(1)); g.quadro(q, 8); g.quadro(q, 8);
  const [a, b] = decodificar(g.terminar()); assert.deepEqual(a, b);
});
