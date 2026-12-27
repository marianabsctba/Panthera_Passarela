/* O navegador grava MP4 em fatias (moof), que alguns aplicativos recusam. Aqui elas viram um MP4 comum, com o índice no começo e sem recomprimir nada. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const nome = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
  function caixas(d, de, ate) {
    const l = []; for (let o = de; o + 8 <= ate;) { let n = d.getUint32(o), h = 8; if (n === 1) { n = Number(d.getBigUint64(o + 8)); h = 16; } if (!n) n = ate - o; if (n < h || o + n > ate) throw new Error('MP4 cortado'); l.push({ k: nome(d, o + 4), o, h, n, fim: o + n }); o += n; } return l;
  }
  const dentro = (d, c, ...ks) => { for (const k of ks) { c = c && caixas(d, c.o + c.h, c.fim).find((x) => x.k === k); } return c; };
  const u32 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return b; };
  function unir(l) { const r = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of l) { r.set(x, o); o += x.length; } return r; }
  const caixa = (k, ...l) => { const c = unir(l); return unir([u32(c.length + 8), Uint8Array.from(k, (x) => x.charCodeAt(0)), c]); };

  function lerPista(d, trak, trex) {
    const tkhd = dentro(d, trak, 'tkhd'), mdhd = dentro(d, trak, 'mdia', 'mdhd'), elst = dentro(d, trak, 'edts', 'elst'), id = d.getUint32(tkhd.o + (d.getUint8(tkhd.o + 8) ? 28 : 20)), x = trex.find((c) => d.getUint32(c.o + 12) === id); let pula = 0;
    if (elst) { const v = d.getUint8(elst.o + 8), n = d.getUint32(elst.o + 12); for (let i = 0; i < n; i++) { const m = v ? Number(d.getBigInt64(elst.o + 16 + i * 20 + 8)) : d.getInt32(elst.o + 16 + i * 12 + 4); if (m > 0) pula = m; } }
    return { id, trak, tkhd, mdhd, pula, escala: d.getUint32(mdhd.o + (d.getUint8(mdhd.o + 8) ? 28 : 20)), padrao: x ? { dura: d.getUint32(x.o + 20), tam: d.getUint32(x.o + 24), marca: d.getUint32(x.o + 28) } : { dura: 0, tam: 0, marca: 0 }, amostras: [], pedacos: [], inicio: null };
  }
  function lerFatia(d, moof, pistas) {
    let fimAnterior = moof.o;
    for (const traf of caixas(d, moof.o + moof.h, moof.fim).filter((c) => c.k === 'traf')) {
      const h = dentro(d, traf, 'tfhd'), f = d.getUint32(h.o + 8) & 0xffffff, p = pistas.find((x) => x.id === d.getUint32(h.o + 12)); if (!p) throw new Error('pista desconhecida');
      let o = h.o + 16, base = f & 0x20000 ? moof.o : fimAnterior; const pad = { ...p.padrao }; if (f & 1) { base = Number(d.getBigUint64(o)); o += 8; } if (f & 2) o += 4; if (f & 8) { pad.dura = d.getUint32(o); o += 4; } if (f & 16) { pad.tam = d.getUint32(o); o += 4; } if (f & 32) pad.marca = d.getUint32(o);
      const td = dentro(d, traf, 'tfdt'), quando = td ? (d.getUint8(td.o + 8) ? Number(d.getBigUint64(td.o + 12)) : d.getUint32(td.o + 12)) : null;
      if (quando !== null) { if (p.inicio === null) p.inicio = quando; else { const ult = p.amostras.at(-1), falta = quando - p.inicio - p.amostras.reduce((s, a) => s + a.dura, 0); if (ult) ult.dura = Math.max(0, ult.dura + falta); } }
      let pos = base;
      for (const r of caixas(d, traf.o + traf.h, traf.fim).filter((c) => c.k === 'trun')) {
        const g = d.getUint32(r.o + 8), v = g >>> 24, n = d.getUint32(r.o + 12); let q = r.o + 16, primeira = null; if (g & 1) { pos = base + d.getInt32(q); q += 4; } if (g & 4) { primeira = d.getUint32(q); q += 4; }
        const ped = { p, o: pos, n, tam: 0 };
        for (let i = 0; i < n; i++) {
          const a = { dura: pad.dura, tam: pad.tam, marca: i === 0 && primeira !== null ? primeira : pad.marca, cto: 0 }; if (g & 0x100) { a.dura = d.getUint32(q); q += 4; } if (g & 0x200) { a.tam = d.getUint32(q); q += 4; } if (g & 0x400) { a.marca = d.getUint32(q); q += 4; } if (g & 0x800) { a.cto = v ? d.getInt32(q) : d.getUint32(q); q += 4; }
          p.amostras.push(a); ped.tam += a.tam;
        }
        pos += ped.tam; if (pos > d.byteLength) throw new Error('MP4 cortado'); if (n) p.pedacos.push(ped);
      }
      fimAnterior = pos;
    }
  }
  /* [quantas, valor] seguidas iguais. */
  const juntas = (l) => { const r = []; for (const v of l) if (r.length && r.at(-1)[1] === v) r.at(-1)[0]++; else r.push([1, v]); return r; };
  const comDuracao = (d, c, em0, em1, valor) => { const b = new Uint8Array(d.buffer, d.byteOffset + c.o, c.n).slice(), v = new DataView(b.buffer); if (b[8]) v.setBigUint64(em1, BigInt(valor)); else v.setUint32(em0, valor); return b; };

  function emendar(entrada) {
    const d = new DataView(entrada), topo = caixas(d, 0, d.byteLength), moov = topo.find((c) => c.k === 'moov'), fatias = topo.filter((c) => c.k === 'moof'); if (!moov || !fatias.length) return entrada;
    const filhos = caixas(d, moov.o + moov.h, moov.fim), mvhd = filhos.find((c) => c.k === 'mvhd'), mvex = filhos.find((c) => c.k === 'mvex'), trex = mvex ? caixas(d, mvex.o + mvex.h, mvex.fim).filter((c) => c.k === 'trex') : [];
    const todas = filhos.filter((c) => c.k === 'trak').map((c) => lerPista(d, c, trex)); for (const m of fatias) lerFatia(d, m, todas); const pistas = todas.filter((p) => p.amostras.length); if (!pistas.length) return entrada;
    const cru = (c) => new Uint8Array(entrada, c.o, c.n), escala = d.getUint32(mvhd.o + (d.getUint8(mvhd.o + 8) ? 28 : 20)), zero = Math.min(...pistas.map((p) => (p.inicio || 0) / p.escala));
    const pedacos = pistas.flatMap((p) => p.pedacos).sort((a, b) => a.o - b.o); let fim = 0;
    for (const p of pistas) { p.dura = p.amostras.reduce((s, a) => s + a.dura, 0); p.espera = Math.round(((p.inicio || 0) / p.escala - zero) * escala); p.mostra = Math.round((p.dura - p.pula) / p.escala * escala); fim = Math.max(fim, p.espera + p.mostra); }
    const ftyp = caixa('ftyp', Uint8Array.from('isom', (x) => x.charCodeAt(0)), u32(512), Uint8Array.from('isomiso2avc1mp41', (x) => x.charCodeAt(0)));
    const montar = (inicioDados) => {
      let o = inicioDados; for (const x of pedacos) { x.novo = o; o += x.tam; }
      const traks = pistas.map((p) => {
        const minf = dentro(d, p.trak, 'mdia', 'minf'), stbl = dentro(d, minf, 'stbl'), stsd = dentro(d, stbl, 'stsd'), a = p.amostras, chaves = a.flatMap((x, i) => (x.marca & 0x10000 ? [] : [i + 1])), tempos = juntas(a.map((x) => x.dura)), porPedaco = p.pedacos.flatMap((x, i, l) => (i && l[i - 1].n === x.n ? [] : [i + 1, x.n, 1])), partes = [cru(stsd), caixa('stts', u32(0, tempos.length, ...tempos.flat()))];
        if (a.some((x) => x.cto)) { const l = juntas(a.map((x) => x.cto)); partes.push(caixa('ctts', u32(1 << 24, l.length, ...l.flat()))); }
        if (chaves.length < a.length) partes.push(caixa('stss', u32(0, chaves.length, ...chaves)));
        partes.push(caixa('stsc', u32(0, porPedaco.length / 3, ...porPedaco)), caixa('stsz', u32(0, 0, a.length, ...a.map((x) => x.tam))), caixa('stco', u32(0, p.pedacos.length, ...p.pedacos.map((x) => x.novo))));
        const outras = (c, fora) => caixas(d, c.o + c.h, c.fim).filter((x) => !fora.includes(x.k)).map(cru), cortes = [...(p.espera > 0 ? [p.espera, -1, 65536] : []), p.mostra, p.pula, 65536], edts = p.espera > 0 || p.pula ? [caixa('edts', caixa('elst', u32(0, cortes.length / 3, ...cortes)))] : [];
        return caixa('trak', comDuracao(d, p.tkhd, 28, 36, p.espera + p.mostra), ...edts, caixa('mdia', comDuracao(d, p.mdhd, 24, 32, p.dura), ...outras(dentro(d, p.trak, 'mdia'), ['mdhd', 'minf']), caixa('minf', ...outras(minf, ['stbl']), caixa('stbl', ...partes))));
      });
      return caixa('moov', comDuracao(d, mvhd, 24, 32, fim), ...traks);
    };
    /* O tamanho do índice não depende dos endereços: a primeira montagem só mede. */
    const comeco = ftyp.length + montar(0).length + 8, total = pedacos.reduce((s, x) => s + x.tam, 0);
    return unir([ftyp, montar(comeco), u32(total + 8, 0x6d646174), ...pedacos.map((x) => new Uint8Array(entrada, x.o, x.tam))]).buffer;
  }
  P.mp4 = { emendar, caixas, dentro };
})(typeof globalThis !== 'undefined' ? globalThis : this);
