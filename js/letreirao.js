/* Letras de placa gigante no alto do morro: brancas, retas, cada uma um pouco torta, com escoras atrás. O alfabeto é desenhado aqui, em traços. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { min, max, sin, PI } = Math, TAU = PI * 2;
  /* Cada letra: largura e traços, com 5 de altura. O que passa da altura é cortado reto. */
  const O = [.7, 0, 2.3, 0, 3, .7, 3, 4.3, 2.3, 5, .7, 5, 0, 4.3, 0, .7, .7, 0, 2.3, 0], PE = [0, 5, 0, 0, 2.3, 0, 3, .7, 3, 2.1, 2.3, 2.8, 0, 2.8];
  const LETRAS = {
    A: [3.4, [-.1, 6, 1.5, -1], [3.5, 6, 1.9, -1], [.7, 3.5, 2.7, 3.5]], B: [3, [0, 2.5, 0, 0, 2.3, 0, 2.9, .6, 2.9, 1.9, 2.3, 2.5, 0, 2.5, 0, 5, 2.3, 5, 3, 4.4, 3, 3.1, 2.3, 2.5], [0, 1, 0, 4]], C: [3, [3, 1.4, 3, .7, 2.3, 0, .7, 0, 0, .7, 0, 4.3, .7, 5, 2.3, 5, 3, 4.3, 3, 3.6]],
    D: [3, [0, 2, 0, 0, 2.2, 0, 3, .8, 3, 4.2, 2.2, 5, 0, 5, 0, 2]], E: [2.6, [2.6, 0, 0, 0, 0, 5, 2.6, 5], [0, 2.5, 2.1, 2.5]], F: [2.6, [2.6, 0, 0, 0, 0, 5], [0, 2.5, 2.1, 2.5]], G: [3, [3, 1.3, 3, .7, 2.3, 0, .7, 0, 0, .7, 0, 4.3, .7, 5, 2.3, 5, 3, 4.3, 3, 2.8, 2, 2.8]],
    H: [3, [0, 0, 0, 5], [3, 0, 3, 5], [0, 2.5, 3, 2.5]], I: [0, [0, 0, 0, 5]], J: [2.7, [2.7, 0, 2.7, 4.3, 2, 5, .7, 5, 0, 4.3, 0, 3.6]], K: [3.1, [0, 0, 0, 5], [3.7, -1, .5, 2.9], [1.2, 2.1, 3.7, 6]], L: [2.5, [0, 0, 0, 5, 2.5, 5]],
    M: [4.2, [0, 0, 0, 5], [4.2, 0, 4.2, 5], [-.2, -1, 2.1, 3.6, 4.4, -1]], N: [3.1, [0, 0, 0, 5], [3.1, 0, 3.1, 5], [-.3, -.9, 3.4, 5.9]], O: [3, O], P: [3, PE], Q: [3, O, [1.8, 3.4, 3.4, 5.2]], R: [3, PE, [1.4, 2.8, 3.4, 6.2]],
    S: [3, [3, 1.3, 3, .7, 2.3, 0, .7, 0, 0, .7, 0, 1.8, .7, 2.5, 2.3, 2.5, 3, 3.2, 3, 4.3, 2.3, 5, .7, 5, 0, 4.3, 0, 3.7]], T: [3, [0, 0, 3, 0], [1.5, 0, 1.5, 5]], U: [3, [0, 0, 0, 4.3, .7, 5, 2.3, 5, 3, 4.3, 3, 0]], V: [3.4, [-.1, -1, 1.5, 6], [3.5, -1, 1.9, 6]],
    W: [4.8, [-.2, -1, 1.2, 6], [2.4, -1, 1.2, 6], [2.4, -1, 3.6, 6], [5, -1, 3.6, 6]], X: [3.2, [-.4, -1, 3.6, 6], [3.6, -1, -.4, 6]], Y: [3.2, [-.4, -1, 1.6, 2.7, 1.6, 5], [3.6, -1, 1.6, 2.7]], Z: [2.9, [0, 0, 2.9, 0], [2.9, .1, 0, 4.9], [0, 5, 2.9, 5]],
    0: [3, O], 1: [1.2, [0, 1.1, 1.2, 0, 1.2, 5]], 2: [3, [0, 1.3, 0, .7, .7, 0, 2.3, 0, 3, .7, 3, 1.9, .1, 4.6], [0, 5, 3, 5]], 3: [3, [0, 1.2, 0, .7, .7, 0, 2.3, 0, 3, .7, 3, 1.8, 2.4, 2.5, 3, 3.2, 3, 4.3, 2.3, 5, .7, 5, 0, 4.3, 0, 3.8], [1.4, 2.5, 2.4, 2.5]], 4: [3, [2.2, 5, 2.2, 0, 0, 3.4, 3, 3.4]],
    5: [3, [2.9, 0, 0, 0, 0, 2.2, 2.3, 2.2, 3, 2.9, 3, 4.3, 2.3, 5, .7, 5, 0, 4.3, 0, 3.9]], 6: [3, [3, 1.1, 3, .7, 2.3, 0, .7, 0, 0, .7, 0, 4.3, .7, 5, 2.3, 5, 3, 4.3, 3, 3.1, 2.3, 2.4, 0, 2.4]], 7: [3, [0, 0, 3, 0], [3, 0, .9, 6]], 8: [3, O, [0, 2.5, 3, 2.5]], 9: [3, [0, 3.9, 0, 4.3, .7, 5, 2.3, 5, 3, 4.3, 3, .7, 2.3, 0, .7, 0, 0, .7, 0, 1.9, .7, 2.6, 3, 2.6]],
    '!': [0, [0, 0, 0, 2.7], [0, 5, 0, 5.01]], '?': [2.8, [0, 1.1, 0, .7, .7, 0, 2.1, 0, 2.8, .7, 2.8, 1.7, 1.4, 2.6, 1.4, 2.9], [1.4, 5, 1.4, 5.01]], '.': [0, [0, 5, 0, 5.01]], ',': [.3, [.3, 4.9, 0, 6]], ':': [0, [0, 1.4, 0, 1.41], [0, 4.6, 0, 4.61]], '-': [1.5, [0, 2.5, 1.5, 2.5]], '/': [2, [2.3, -1, -.3, 6]], '+': [2.2, [0, 2.5, 2.2, 2.5], [1.1, 1.4, 1.1, 3.6]]
  };
  const ACENTOS = { '\u0301': [-.4, -1.3, .6, -2.2], '\u0300': [.4, -1.3, -.6, -2.2], '\u0302': [-.9, -1.3, 0, -2.1, .9, -1.3], '\u0303': [-1, -1.4, -.4, -2, .4, -1.4, 1, -2], '\u0308': [-.7, -1.7, -.69, -1.7, null, .7, -1.7, .71, -1.7], '\u0327': [0, 5.6, .2, 6.5, -.5, 6.7] };
  const GROSSO = 1.25, VAO = .62, ESPACO = 2.2;
  const soma = (n) => { const v = sin(n * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

  /* Junta letra e acento. Sinal sem desenho próprio (emoji, por exemplo) usa a fonte da página. */
  function separar(texto) {
    const l = []; for (const s of texto.toUpperCase().normalize('NFD')) { if (ACENTOS[s] && l.length) l.at(-1).acento = ACENTOS[s]; else if (/\s/.test(s)) l.push({ vazio: true, w: ESPACO }); else l.push({ s, d: LETRAS[s], w: (LETRAS[s] ? LETRAS[s][0] : 4) + GROSSO }); } return l;
  }
  /* Medidas na escala 1: a altura de uma letra é 5 + GROSSO. */
  function medir(texto) { const l = separar(texto.trim() || ' '); let x = 0; for (const k of l) { k.x = x; x += k.w + VAO; } return { l, w: max(1, x - VAO), h: 5 + GROSSO, topo: l.some((k) => k.acento && k.acento[1] < 0) ? 2.1 : 0 }; }
  function risco(c, p) { c.beginPath(); let solta = true; for (let i = 0; i < p.length; i += 2) { if (p[i] === null) { solta = true; i--; continue; } if (solta) c.moveTo(p[i], p[i + 1]); else c.lineTo(p[i], p[i + 1]); solta = false; } c.stroke(); }
  function uma(c, k, cor) {
    c.fillStyle = c.strokeStyle = cor; c.lineWidth = GROSSO; c.lineCap = 'square'; c.lineJoin = 'miter'; c.miterLimit = 3; const g = GROSSO / 2;
    if (!k.d) { c.font = '900 6px Inter,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.s, 2, 2.6); }
    else { c.save(); c.beginPath(); c.rect(-3, -g, k.w + 6, 5 + GROSSO + (k.s === ',' ? 1 : 0)); c.clip(); for (const p of k.d.slice(1)) risco(c, p); c.restore(); }
    if (k.acento) { c.save(); c.translate(k.d ? k.d[0] / 2 : 2, 0); c.lineWidth = .85; risco(c, k.acento); c.restore(); }
  }
  /* Quem cai: a letra do meio para o fim despenca, balança e volta para o lugar. */
  function queda(t) { if (t < .3 || t > .92) return 0; if (t < .4) return ((t - .3) / .1) ** 2; if (t < .74) { const q = (t - .4) / .34; return 1 + .22 * sin(q * TAU * 2) * (1 - q); } const q = (t - .74) / .18; return 1 - q * q * (3 - 2 * q); }

  /* (x, y) é o canto de baixo à esquerda da linha, e e é a escala. chao(x) dá o desnível do morro. */
  function linha(c, m, x, y, e, t, { cor = '#f7f6f1', inteiro, cai = true, chao = () => 0, escora = true, semente = 0 } = {}) {
    const vivas = m.l.filter((k) => !k.vazio), solta = cai && !inteiro && vivas.length > 2 ? vivas[Math.floor(vivas.length * .62)] : null, brilho = ((t * 1.6) % 1.6) * 1.35 - .2;
    m.l.forEach((k, i) => {
      if (k.vazio) return; const px = x + k.x * e, meio = px + k.w * e / 2, py = y + chao(meio) + (soma(i + semente) - .5) * .5 * e, torta = (soma(i + semente + 40) - .5) * .07, q = k === solta ? queda(t) : 0;
      if (escora) { c.save(); c.strokeStyle = '#2b2622'; c.lineCap = 'butt'; c.lineWidth = .16 * e; for (const f of k.w < 2 ? [.5] : [.2, .8]) { const a = px + k.w * f * e; c.beginPath(); c.moveTo(a, py - 5.4 * e); c.lineTo(a, py + 1.1 * e); c.moveTo(a, py - 4 * e); c.lineTo(a + 1.5 * e, py + 1 * e); c.stroke(); } c.restore(); }
      c.save(); c.translate(px, py); /* Gira pelo pé esquerdo: a letra solta fica pendurada. */
      c.rotate(torta + q * .42); c.translate(GROSSO / 2 * e, -(5 + GROSSO / 2) * e + q * .5 * e); c.scale(e, e);
      for (let d = 4; d > 0; d--) { c.save(); c.translate(d * .085, d * .07); uma(c, k, d > 2 ? '#4b463f' : '#8d877c'); c.restore(); } uma(c, k, cor);
      /* Clarão que passa pela placa. */
      const luz = 1 - Math.abs((k.x + k.w / 2) / m.w - brilho) / .16; if (!inteiro && luz > 0) { c.globalAlpha = luz * .75; c.shadowColor = '#ffffff'; c.shadowBlur = 26; uma(c, k, '#ffffff'); }
      c.restore();
    });
  }

  /* Uma linha centralizada, para a frase embaixo da imagem. */
  function frase(c, texto, cx, base, largura, altura, t, inteiro, cor) { const m = medir(texto), e = min(largura / m.w, altura / (m.h + m.topo)); linha(c, m, cx - m.w * e / 2, base, e, t, { inteiro, cor }); }

  /* ---------- selo: o morro inteiro, com uma ou duas linhas ---------- */
  function medirMorro(texto, w) {
    const l = texto.split('→').map((x) => x.trim()).filter(Boolean).slice(0, 2).map(medir); if (!l.length) l.push(medir(' ')); const teto = l.length > 1 ? 150 : 210; let y = 26;
    const ls = l.map((m) => { const e = min(w * .86 / m.w, teto / m.h); y += (m.h + m.topo) * e; const r = { m, e, base: y }; y += 34; return r; }); return { ls, w, h: y + 62 };
  }
  function pintarMorro(c, i, m, t, inteiro) {
    const x = -m.w / 2, y = -m.h / 2, p = m.ls[0], onda = (q) => 15 * sin(q / m.w * TAU * .9 + .8) + 6 * sin(q / m.w * TAU * 2.7), crista = (q) => p.base + y - 16 + onda(q) + 70 * (q / m.w * 2) ** 4;
    /* Embaixo, os cantos acompanham a moldura. */
    c.save(); c.beginPath(); c.roundRect(x, y - 200, m.w, m.h + 200, 40); c.clip(); c.beginPath(); c.moveTo(x, y + m.h); for (let q = 0; q <= 60; q++) { const a = x + m.w * q / 60; c.lineTo(a, crista(a) + (soma(q + 9) - .5) * 9); } c.lineTo(x + m.w, y + m.h); c.closePath(); const g = c.createLinearGradient(0, y + p.base - 30, 0, y + m.h); g.addColorStop(0, '#7d7a45'); g.addColorStop(.45, '#4f5a30'); g.addColorStop(1, '#26301c'); c.fillStyle = g; c.fill(); c.clip();
    /* Mato: moitas escuras e capim claro, sempre nos mesmos lugares. */
    for (let k = 0; k < 420; k++) {
      const a = x + soma(k) * m.w, b = crista(a) + 4 + soma(k + 500) * (y + m.h - crista(a)), r = 2.5 + soma(k + 1000) * 6; c.fillStyle = soma(k + 1500) > .4 ? 'rgba(30,44,22,.55)' : 'rgba(190,176,104,.38)';
      c.beginPath(); c.arc(a, b, r, PI, TAU); c.arc(a + r * 1.1, b, r * .7, PI, TAU); c.fill();
    }
    c.restore(); m.ls.forEach((k, n) => linha(c, k.m, -k.m.w * k.e / 2, y + k.base, k.e, t, { cor: i.cor, inteiro, chao: onda, semente: n * 17, cai: n === m.ls.length - 1 }));
  }
  P.letreirao = { LETRAS, medir, queda, frase, medirMorro, pintarMorro };
})(typeof globalThis !== 'undefined' ? globalThis : this);
