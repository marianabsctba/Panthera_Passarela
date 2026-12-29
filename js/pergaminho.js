/* Pergaminho: a moldura que desenrola com a imagem, a tira com texto na lateral e a imagem envelhecida. Tudo fecha o laço em t = 1, e t = 0 mostra a peça aberta. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, sorte, carimbo } = P.cenas, { sin, cos, min, max, round, PI } = Math;
  const SERIFA = 'Georgia,"Times New Roman",serif', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"', FOLGA = 40, RAIO = 27;
  const suave = (v) => { v = min(1, max(0, v)); return v * v * (3 - 2 * v); };
  const lisa = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  /* Quanto está aberto: começa aberto, enrola depressa, desenrola devagar e fica. */
  const aberto = (t, inteiro) => (inteiro || t < .06 ? 1 : t < .2 ? 1 - suave((t - .06) / .14) : 1 - (1 - min(1, max(0, (t - .23) / .43))) ** 2.2);

  /* A folha corre de cima para baixo (l é a largura, a é o comprimento), com as beiradas compridas gastas. */
  function papel(c, x, y, l, a) {
    const n = max(4, round(a / 24)), beira = (k, lado) => (sorte(k * 3 + lado * 71) ** 2) * 9 + (sorte(k + lado * 37) > .93 ? 9 : 0);
    c.beginPath(); for (let k = 0; k <= n; k++) c.lineTo(x + beira(k, 1), y + a * k / n); for (let k = n; k >= 0; k--) c.lineTo(x + l - beira(k, 2), y + a * k / n); c.closePath();
    const g = c.createLinearGradient(x, 0, x + l, 0); for (const [q, cor] of [[0, '#cfa062'], [.07, '#e6c48a'], [.3, '#f5e2b6'], [.7, '#f3deaf'], [.93, '#e2bd80'], [1, '#c89657']]) g.addColorStop(q, cor);
    c.fillStyle = g; c.fill(); lisa(c); c.save(); c.clip();
    for (let k = 0; k < 9; k++) { const r = 30 + 80 * sorte(k + 11), px = x + l * sorte(k + 23), py = y + a * sorte(k + 47), m = c.createRadialGradient(px, py, 0, px, py, r); m.addColorStop(0, 'rgba(150,92,30,.17)'); m.addColorStop(.6, 'rgba(150,92,30,.08)'); m.addColorStop(1, 'rgba(150,92,30,0)'); c.fillStyle = m; c.fillRect(px - r, py - r, r * 2, r * 2); }
    c.lineWidth = 7; c.strokeStyle = 'rgba(104,56,14,.45)'; c.stroke(); c.restore();
  }
  /* Rolo deitado, com o centro em (0, 0). gira mexe os riscos do papel enrolado. */
  function rolo(c, comp, r, gira) {
    c.save(); c.shadowColor = 'rgba(40,18,0,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 7; const m = comp / 2, pau = c.createLinearGradient(0, -r * .6, 0, r * .6); pau.addColorStop(0, '#5b3215'); pau.addColorStop(.35, '#a8693a'); pau.addColorStop(1, '#3d1f0b'); c.fillStyle = pau;
    c.beginPath(); c.roundRect(-m - 20, -10, comp + 40, 20, 8); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (m + 21), 0, 11, 17, 0, 0, TAU); c.fill(); }
    const g = c.createLinearGradient(0, -r, 0, r); for (const [q, cor] of [[0, '#a87539'], [.25, '#f0d49c'], [.45, '#fbeecb'], [.75, '#d1a263'], [1, '#875520']]) g.addColorStop(q, cor); c.fillStyle = g; c.beginPath(); c.roundRect(-m, -r, comp, r * 2, 7); c.fill(); lisa(c);
    c.lineWidth = 2; for (let k = 0; k < 3; k++) { const q = gira + k * TAU / 3, v = sin(q); if (v <= .1) continue; c.strokeStyle = `rgba(110,62,18,${(.45 * v).toFixed(3)})`; c.beginPath(); c.moveTo(-m + 4, r * cos(q)); c.lineTo(m - 4, r * cos(q)); c.stroke(); }
    c.fillStyle = 'rgba(92,48,12,.35)'; c.fillRect(-m, -r + 3, 5, r * 2 - 6); c.fillRect(m - 5, -r + 3, 5, r * 2 - 6); c.restore();
  }
  /* A folha inteira já presa no quanto está aberta, mais o rolo de cima, que não sai do lugar. */
  function folha(c, x, y, l, a, k) {
    if (k > .002) { c.save(); c.beginPath(); c.rect(x - 60, y, l + 120, a * k); c.clip(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 26; papel(c, x, y, l, a); const g = c.createLinearGradient(0, y + a * k - 74, 0, y + a * k); g.addColorStop(0, 'rgba(70,34,4,0)'); g.addColorStop(1, 'rgba(70,34,4,.4)'); c.fillStyle = g; c.fillRect(x + 6, y + a * k - 74, l - 12, 74); c.restore(); }
  }
  const pe = (c, x, y, l, a, k, r) => { c.save(); c.translate(x + l / 2, y + a * k); rolo(c, l + 10, r * (1 + .75 * (1 - k)), a * k / r); c.restore(); };
  const cabeca = (c, x, y, l, r) => { c.save(); c.translate(x + l / 2, y); rolo(c, l + 10, r, .9); c.restore(); };

  /* ---------- moldura: b é a foto; de lado, tudo é girado e a folha corre da esquerda para a direita ---------- */
  const DE_LADO = 'pergaminholado', eh = (borda) => borda === 'pergaminho' || borda === DE_LADO;
  function comFolha(c, borda, b, fazer) {
    c.save(); if (borda === DE_LADO) { c.transform(0, 1, 1, 0, 0, 0); fazer(b.y - FOLGA, b.x - FOLGA, b.a + FOLGA * 2, b.l + FOLGA * 2); } else fazer(b.x - FOLGA, b.y - FOLGA, b.l + FOLGA * 2, b.a + FOLGA * 2); c.restore();
  }
  function moldura(c, borda, b, t, inteiro) {
    comFolha(c, borda, b, (x, y, l, a) => { folha(c, x, y, l, a, aberto(t, inteiro)); cabeca(c, x, y, l, RAIO); });
    c.save(); prender(c, borda, b, t, inteiro); c.strokeStyle = 'rgba(96,52,14,.75)'; c.lineWidth = 3; c.strokeRect(b.x - 9, b.y - 9, b.l + 18, b.a + 18); c.restore();
  }
  /* O que está na folha só aparece até onde ela já abriu. solta deixa a pessoa passar da borda de cima. */
  function prender(c, borda, b, t, inteiro, solta) {
    const k = aberto(t, inteiro), alem = 2000; c.beginPath();
    if (borda === DE_LADO) c.rect(b.x - FOLGA, b.y - alem, (b.l + FOLGA * 2) * k, b.a + alem * 2); else { const y = b.y - FOLGA - (solta ? alem : 0); c.rect(b.x - alem, y, b.l + alem * 2, b.y - FOLGA + (b.a + FOLGA * 2) * k - y); } c.clip();
  }
  const fechar = (c, borda, b, t, inteiro) => comFolha(c, borda, b, (x, y, l, a) => pe(c, x, y, l, a, aberto(t, inteiro), RAIO));

  /* ---------- efeito: a imagem vira desenho antigo, à luz de vela ---------- */
  function envelhecer(c, b, t, inteiro) {
    const vela = inteiro ? 0 : .5 * sin(TAU * t * 2) + .3 * sin(TAU * t * 5) + .2 * sin(TAU * t * 7); c.save(); const alfa = c.globalAlpha, tudo = (cor, a, modo) => { c.globalCompositeOperation = modo; c.globalAlpha = alfa * a; c.fillStyle = cor; c.fillRect(b.x, b.y, b.l, b.a); };
    tudo('#a9743a', .88, 'color'); tudo('#f3dcab', 1, 'multiply'); tudo('#8a5a24', .22, 'screen'); c.globalCompositeOperation = 'multiply'; c.globalAlpha = alfa;
    for (let k = 0; k < 8; k++) { const r = min(b.l, b.a) * (.1 + .16 * sorte(k + 3)), x = b.x + b.l * sorte(k + 31), y = b.y + b.a * sorte(k + 59), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(176,122,58,.34)'); g.addColorStop(.6, 'rgba(176,122,58,.16)'); g.addColorStop(1, 'rgba(176,122,58,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    const mx = b.x + b.l / 2, my = b.y + b.a / 2, R = Math.hypot(b.l, b.a) / 2, g = c.createRadialGradient(mx, my, R * (.5 + .04 * vela), mx, my, R * 1.02); g.addColorStop(0, 'rgba(90,44,8,0)'); g.addColorStop(.65, 'rgba(90,44,8,.42)'); g.addColorStop(1, 'rgba(48,20,2,.92)'); c.fillStyle = g; c.fillRect(b.x, b.y, b.l, b.a); c.restore();
  }

  /* ---------- tira da lateral: título, dois textos e assinatura, com lacre ---------- */
  const LARGURA = 490, R = 24, linhas = (c, s, larg) => { const l = ['']; for (const p of s.split(/\s+/)) { const j = (l.at(-1) + ' ' + p).trim(); if (l.at(-1) && c.measureText(j).width > larg) l.push(p); else l[l.length - 1] = j; } return l; };
  const guardadas = new Map();
  /* A letra cresce até encher a folha. */
  function arrumar(c, texto, alto) {
    const chave = texto + '|' + alto; if (guardadas.has(chave)) return guardadas.get(chave); if (guardadas.size > 60) guardadas.clear();
    const [a = '', b = '', d = '', e = ''] = texto.split('→').map((x) => x.trim()), larg = LARGURA - 84, partes = [[a, 58, '700'], [b, 42, '400'], [d, 42, '400'], [e, 38, 'italic 400']].filter((x) => x[0]); let m;
    for (let f = 1.5; ; f -= .05) {
      let h = 0; const l = partes.map(([s, base, peso], n) => { let tam = base * f; const fonte = () => { c.font = `${peso} ${tam}px ${SERIFA},${EMOJI}`; }, maior = () => max(...s.split(/\s+/).map((p) => c.measureText(p).width)); for (fonte(); maior() > larg && tam > 14; fonte()) tam -= 1; const q = linhas(c, s, larg), y = h + (n ? 26 * f : 0); h = y + q.length * tam * 1.2; return { q, tam, y, fonte: c.font }; });
      const cabe = h <= alto - 280; if (cabe || f <= .4) { m = { l, textoAlto: h }; break; }
    }
    guardadas.set(chave, m); return m;
  }
  const FORMAS = {
    pergaminho: {
      medir(c, i) { const h = round(max(420, i.alto || 960)); return { ...arrumar(c, i.texto, h), alto: h, w: LARGURA + 74, h: h + 12 }; },
      pintar(c, i, m, t, inteiro) {
        const k = aberto(t, inteiro), x = -LARGURA / 2, y = -m.alto / 2 + R, a = m.alto - R * 2 - 6; folha(c, x, y, LARGURA, a, k); c.save(); c.beginPath(); c.rect(x, y, LARGURA, max(0, a * k)); c.clip();
        c.strokeStyle = 'rgba(96,52,14,.5)'; c.lineWidth = 3; c.strokeRect(x + 23, y + 40, LARGURA - 46, a - 80); const topo = y + 46 + max(12, (a - 208 - m.textoAlto) / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#43210a';
        for (const p of m.l) { c.font = p.fonte; p.q.forEach((s, n) => c.fillText(s, 0, topo + p.y + (n + .55) * p.tam * 1.2)); }
        lacre(c, 0, y + a - 104, 50, i.cor, inteiro || t < .2 ? 1 : suave((t - .62) / .07)); c.restore(); pe(c, x, y, LARGURA, a, k, R); cabeca(c, x, y, LARGURA, R);
      }
    }
  };
  /* Cera carimbada: v vai de 0, no ar, a 1, no papel. */
  function lacre(c, x, y, r, cor, v) {
    if (v <= 0) return; c.save(); c.globalAlpha *= v; c.translate(x, y); c.scale(1.7 - .7 * v, 1.7 - .7 * v); c.shadowColor = 'rgba(40,10,0,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = cor; c.beginPath(); for (let k = 0; k < 40; k++) { const q = k * TAU / 40, s = r * (1 + .07 * sin(q * 5 + 1) + .05 * sin(q * 3)); c.lineTo(cos(q) * s, sin(q) * s); } c.closePath(); c.fill(); lisa(c);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(0, 0, r * .72, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(0, 1, r * .72, .1 * PI, .9 * PI); c.stroke(); carimbo(c, 'estrela', 0, 0, r * .46, 0, 'rgba(255,255,255,.88)', .42); c.restore();
  }
  P.pergaminho = { FORMAS, eh, aberto, moldura, prender, fechar, envelhecer };
})(typeof globalThis !== 'undefined' ? globalThis : this);
