'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/mp4.js');
const { emendar, caixas, dentro } = Panthera.mp4;
const n32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeInt32BE(x | 0, i * 4)); return b; }, cx = (k, ...l) => { const c = Buffer.concat(l); return Buffer.concat([n32(c.length + 8), Buffer.from(k), c]); };
const trak = (id, escala) => cx('trak', cx('tkhd', n32(0, 0, 0, id, 0, 0, ...Array(15).fill(0))), cx('mdia', cx('mdhd', n32(0, 0, 0, escala, 0, 0)), cx('hdlr', n32(0)), cx('minf', cx('dinf', n32(0)), cx('stbl', cx('stsd', n32(0, id)), cx('stts', n32(0, 0))))));
/* Uma fatia com vídeo (pista 1) e som (pista 2); cada amostra é preenchida com um número só dela. */
function fatia(v, tv, a, ta) {
  const traf = (id, quando, l, dura, onde) => cx('traf', cx('tfhd', n32(0x20028, id, dura, 0x10000)), cx('tfdt', n32(0, quando)), cx('trun', n32(0x205, l.length, onde, 0x2000000, ...l.map((x) => x.length)))), monta = (o) => cx('moof', cx('mfhd', n32(0, 1)), traf(1, tv, v, 40, o), traf(2, ta, a, 100, o + Buffer.concat(v).length)), o = monta(0).length + 8; return Buffer.concat([monta(o), cx('mdat', ...v, ...a)]);
}
const am = (n, t) => Buffer.alloc(t, n);

test('as fatias viram um MP4 comum com as mesmas amostras, tempos e quadros-chave', () => {
  const v = [am(1, 9), am(2, 5), am(3, 7), am(4, 6)], a = [am(11, 3), am(12, 4), am(13, 2)];
  const cru = Buffer.concat([cx('ftyp', Buffer.from('isom')), cx('moov', cx('mvhd', n32(0, 0, 0, 1000, 0, ...Array(20).fill(0))), trak(1, 1000), trak(2, 1000), cx('mvex')), fatia(v.slice(0, 2), 0, a.slice(0, 1), 50), fatia(v.slice(2), 80, a.slice(1), 150)]);
  const s = emendar(new Uint8Array(cru).buffer), d = new DataView(s), topo = caixas(d, 0, s.byteLength); assert.deepEqual(topo.map((c) => c.k), ['ftyp', 'moov', 'mdat']);
  const traks = caixas(d, topo[1].o + 8, topo[1].fim).filter((c) => c.k === 'trak'), lista = (c, de) => Array.from({ length: (c.n - de) / 4 }, (_, i) => d.getUint32(c.o + de + i * 4)); assert.equal(traks.length, 2);
  [v, a].forEach((amostras, k) => {
    const t = (x) => dentro(d, traks[k], 'mdia', 'minf', 'stbl', x), tam = lista(t('stsz'), 20), onde = lista(t('stco'), 16), quebra = lista(t('stsc'), 16); assert.deepEqual(tam, amostras.map((x) => x.length));
    let i = 0; onde.forEach((o, p) => { let q = 0; for (let j = 0; j < quebra.length; j += 3) if (quebra[j] <= p + 1) q = quebra[j + 1]; for (let j = 0; j < q; j++, i++) { assert.deepEqual([...new Uint8Array(s, o, tam[i])], [...amostras[i]]); o += tam[i]; } }); assert.equal(i, amostras.length);
  });
  const video = (x) => dentro(d, traks[0], 'mdia', 'minf', 'stbl', x); assert.deepEqual(lista(video('stts'), 16), [4, 40]); assert.deepEqual(lista(video('stss'), 16), [1, 3]);
  /* O som começa 50 ms depois da imagem, e continua assim. */
  assert.deepEqual(lista(dentro(d, traks[1], 'edts', 'elst'), 16).slice(0, 2), [50, 0xffffffff]); assert.equal(d.getUint32(dentro(d, topo[1], 'mvhd').o + 24), 350);
});

test('MP4 que já é comum volta igual, e cortado dá erro em vez de sair estragado', () => {
  const bom = new Uint8Array(Buffer.concat([cx('ftyp', Buffer.from('isom')), cx('moov', n32(1)), cx('mdat', n32(1))])).buffer; assert.equal(emendar(bom), bom); assert.throws(() => emendar(bom.slice(0, -2)));
});
