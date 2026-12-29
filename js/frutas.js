/* Frutas com cara de gente, para o fundo e para cair na frente da foto. Cada uma é desenhada em uma caixa de -100 a 100. Tudo fecha o laço em t = 1. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, sorte, volta, LISTA } = P.cenas, { sin, cos, abs, min, max, round, PI } = Math;
  const TINTA = '#2b1710', oval = (c, x, y, a, b, g = 0) => { c.beginPath(); c.ellipse(x, y, a, b, g, 0, TAU); };
  const cheia = (c, cor, larg = 7) => { c.fillStyle = cor; c.fill(); if (larg) { c.lineWidth = larg; c.strokeStyle = TINTA; c.stroke(); } };
  const risco = (c, pontos, larg = 6, cor = TINTA) => { c.beginPath(); pontos.forEach((p) => c.lineTo(...p)); c.lineWidth = larg; c.strokeStyle = cor; c.stroke(); };
  const arco = (c, x, y, r, a, b, larg = 6) => { c.beginPath(); c.arc(x, y, r, a, b); c.lineWidth = larg; c.strokeStyle = TINTA; c.stroke(); };

  /* ---------- caras: pose 1 é a mesma cara no outro momento, como uma piscada ---------- */
  function olhos(c, x, y, d, r, pose, olhar = 0) { for (const s of [-1, 1]) if (pose) arco(c, x + s * d, y + r * .3, r * .8, PI * 1.1, PI * 1.9); else { oval(c, x + s * d, y, r, r * 1.12); cheia(c, '#ffffff', 4); oval(c, x + s * d + olhar * r * .35, y + r * .15, r * .5, r * .55); cheia(c, TINTA, 0); oval(c, x + s * d + olhar * r * .35 - r * .18, y - r * .1, r * .18, r * .18); cheia(c, '#ffffff', 0); } }
  function risada(c, x, y, l, a) { c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y + a * .25, x + l, y); c.quadraticCurveTo(x + l * .8, y + a, x, y + a); c.quadraticCurveTo(x - l * .8, y + a, x - l, y); c.closePath(); cheia(c, '#7a1420', 5); c.save(); c.clip(); oval(c, x, y + a * 1.05, l * .6, a * .42); cheia(c, '#ff6f86', 0); c.restore(); }
  const bochechas = (c, x, y, d, cor = 'rgba(255,90,110,.5)') => { for (const s of [-1, 1]) { oval(c, x + s * d, y, 11, 7); cheia(c, cor, 0); } };
  const folha = (c, x, y, l, a, g, cor) => { c.save(); c.translate(x, y); c.rotate(g); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -a, l, 0); c.quadraticCurveTo(l * .5, a, 0, 0); cheia(c, cor, 5); c.restore(); };

  const FRUTAS = {
    /* Banana de óculos escuros, que se acha. */
    banana: { nome: 'Banana', danca: 'ginga', pintar(c, pose) {
      c.beginPath(); c.moveTo(-30, -84); c.quadraticCurveTo(-24, -96, -8, -90); c.bezierCurveTo(48, -52, 74, 4, 40, 58); c.bezierCurveTo(18, 90, -22, 96, -52, 78); c.quadraticCurveTo(-60, 68, -48, 62); c.bezierCurveTo(-14, 52, 2, 26, -2, -8); c.bezierCurveTo(-5, -38, -16, -58, -30, -84); c.closePath(); cheia(c, '#ffd52e');
      c.save(); c.clip(); c.lineWidth = 9; c.strokeStyle = '#e8a90f'; c.beginPath(); c.moveTo(-10, -84); c.bezierCurveTo(42, -40, 54, 14, 22, 58); c.bezierCurveTo(4, 78, -20, 84, -50, 74); c.stroke(); c.fillStyle = '#6b431c'; c.fillRect(-40, -104, 44, 24); c.fillRect(-70, 58, 22, 30); c.restore();
      c.save(); c.translate(22, -14); c.rotate(.2); c.beginPath(); c.roundRect(-44, -14, 40, 27, [4, 4, 14, 14]); c.roundRect(4, -14, 40, 27, [4, 4, 14, 14]); cheia(c, '#17131c', 4); c.fillStyle = '#17131c'; c.fillRect(-46, -16, 92, 8); risco(c, [[-34, -4], [-24, 6]], 4, '#ffffff'); risco(c, [[14, -4], [24, 6]], 4, '#ffffff'); c.restore();
      if (pose) risada(c, 18, 20, 17, 21); else { c.beginPath(); c.moveTo(2, 24); c.quadraticCurveTo(20, 38, 34, 20); c.lineWidth = 6; c.strokeStyle = TINTA; c.stroke(); }
    } },
    /* Jaca pesada e mal-humorada. */
    jaca: { nome: 'Jaca', danca: 'pesada', pintar(c, pose) {
      c.beginPath(); c.roundRect(-9, -99, 18, 26, 5); cheia(c, '#7a4f22', 6); folha(c, 6, -82, 52, 17, -.3, '#3f9b3a');
      c.beginPath(); const n = 26; for (let k = 0; k < n * 2; k++) { const q = k * PI / n, r = k % 2 ? 1 : 1.1; c.lineTo(cos(q) * 70 * r, 10 + sin(q) * 80 * r); } c.closePath(); c.lineJoin = 'round'; cheia(c, '#a3b52e');
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = i * 17 + (j % 2 ? 8.5 : 0), y = 10 + j * 17; if ((x / 60) ** 2 + ((y - 10) / 70) ** 2 > 1 || (abs(x) < 44 && y > -24 && y < 52)) continue; c.beginPath(); c.moveTo(x - 6, y + 5); c.lineTo(x, y - 6); c.lineTo(x + 6, y + 5); c.closePath(); cheia(c, '#74861a', 0); }
      olhos(c, 0, -6, 23, 15, pose, 1); risco(c, [[-44, -30], [-10, -18]], 9); risco(c, [[44, -30], [10, -18]], 9); arco(c, 0, 48, 17, PI * 1.15, PI * 1.85, 7);
    } },
    /* Pepino de bigode, assustado com os problemas. */
    pepino: { nome: 'Pepino', danca: 'rola', pintar(c, pose) {
      c.save(); c.rotate(.16); c.beginPath(); c.roundRect(-40, -94, 80, 188, 40); cheia(c, '#3f9d3c'); c.save(); c.clip(); c.lineCap = 'round'; for (const x of [-26, -9, 9, 26]) risco(c, [[x, -86], [x, -48]], 5, '#8fd36b'); for (const x of [-26, -9, 9, 26]) risco(c, [[x, 60], [x, 86]], 5, '#8fd36b'); c.restore();
      for (const [x, y] of [[-27, -38], [28, -44], [-29, 48], [27, 54], [0, 66]]) { oval(c, x, y, 4, 4); cheia(c, '#256b28', 0); }
      olhos(c, 0, -18, 17, 15, pose, 0); for (const s of [-1, 1]) risco(c, [[s * 9, -43], [s * 27, -39]], 6);
      c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(10, 2, 26, 6, 36, 20); c.bezierCurveTo(24, 28, 8, 28, 0, 20); c.bezierCurveTo(-8, 28, -24, 28, -36, 20); c.bezierCurveTo(-26, 6, -10, 2, 0, 12); cheia(c, TINTA, 0); oval(c, 0, 38, 8, pose ? 5 : 10); cheia(c, '#7a1420', 4); c.restore();
    } },
    /* Abacaxi que ri de tudo. */
    abacaxi: { nome: 'Abacaxi', danca: 'pula', pintar(c, pose) {
      for (const [g, l] of [[-2.35, 46], [-.8, 46], [-2.05, 56], [-1.1, 56], [-1.57, 62]]) folha(c, 0, -34, l, 13, g, '#36a04a');
      oval(c, 0, 32, 54, 65); cheia(c, '#ffb627'); c.save(); c.clip(); for (let k = -6; k <= 6; k++) { risco(c, [[k * 24 - 80, -50], [k * 24 + 80, 114]], 4, '#d9801a'); risco(c, [[k * 24 + 80, -50], [k * 24 - 80, 114]], 4, '#d9801a'); } c.restore(); oval(c, 0, 28, 38, 36); cheia(c, '#ffc750', 0);
      olhos(c, 0, 14, 18, 13, !pose, 0); risada(c, 0, 33, 24, pose ? 22 : 28); bochechas(c, 0, 34, 36);
    } },
    /* Fatia de melancia banguela. */
    melancia: { nome: 'Melancia', danca: 'ginga', pintar(c, pose) {
      const fatia = (r, cor, larg) => { c.beginPath(); c.arc(0, -42, r, 0, PI); c.closePath(); cheia(c, cor, larg); }; c.lineJoin = 'round'; fatia(96, '#2f9443', 7); fatia(82, '#e9f7cf', 0); fatia(73, '#ff4d5e', 0);
      for (const [x, y] of [[-54, -26], [54, -26], [-42, 2], [42, 2], [-28, 21], [28, 21]]) { oval(c, x, y, 4, 7); cheia(c, TINTA, 0); }
      olhos(c, 0, -20, 19, 13, pose, -1); risada(c, 0, -2, 22, 20); c.fillStyle = '#ffffff'; c.fillRect(-13, 1, 9, 8); c.fillRect(5, 1, 9, 8);
    } },
    /* Abacate com sono: o caroço é a barriga. */
    abacate: { nome: 'Abacate', danca: 'pesada', pintar(c, pose) {
      const corpo = (k, cor, larg) => { c.beginPath(); c.moveTo(0, 12 - 104 * k); c.bezierCurveTo(44 * k, 12 - 104 * k, 40 * k, 12 - 42 * k, 58 * k, 12 - 8 * k); c.bezierCurveTo(88 * k, 12 + 50 * k, 44 * k, 12 + 84 * k, 0, 12 + 84 * k); c.bezierCurveTo(-44 * k, 12 + 84 * k, -88 * k, 12 + 50 * k, -58 * k, 12 - 8 * k); c.bezierCurveTo(-40 * k, 12 - 42 * k, -44 * k, 12 - 104 * k, 0, 12 - 104 * k); c.closePath(); cheia(c, cor, larg); };
      corpo(1, '#3c7a34', 7); corpo(.86, '#d9ec8f', 0); oval(c, 0, 52, 30, 30); cheia(c, '#8a5427', 5); oval(c, -9, 42, 8, 6, -.6); cheia(c, '#b87a45', 0);
      olhos(c, 0, -34, 17, 13, pose, 0); if (!pose) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 17, -34, 14, PI, TAU); c.closePath(); cheia(c, '#b9d06a', 4); } arco(c, 0, -14, 9, .15 * PI, .85 * PI, 5); bochechas(c, 0, -14, 28);
    } },
    /* Limão de cara azeda. */
    limao: { nome: 'Limão', danca: 'treme', pintar(c, pose) {
      c.beginPath(); c.moveTo(-94, 6); c.quadraticCurveTo(-78, -2, -70, -20); c.bezierCurveTo(-44, -78, 44, -78, 70, -20); c.quadraticCurveTo(78, -2, 94, 6); c.quadraticCurveTo(78, 14, 70, 32); c.bezierCurveTo(44, 90, -44, 90, -70, 32); c.quadraticCurveTo(-78, 14, -94, 6); c.closePath(); c.lineJoin = 'round'; cheia(c, '#8ed12f'); oval(c, -28, -34, 18, 9, -.5); cheia(c, '#d3f58d', 0); folha(c, 60, -30, 44, 15, -.7, '#36a04a');
      c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) risco(c, [[s * 42, -16], [s * 16, -3], [s * 42, 10]], 8); const f = pose ? 4 : -4; c.beginPath(); c.moveTo(-28, 36); for (let k = 1; k <= 6; k++) c.quadraticCurveTo(-28 + k * 9.3 - 4.6, 36 + (k % 2 ? -11 : 11) + f, -28 + k * 9.3, 36); c.lineWidth = 7; c.strokeStyle = TINTA; c.stroke();
    } },
    /* Maracujá enrugado, com cara de quem já viu tudo. */
    maracuja: { nome: 'Maracujá', danca: 'pula', pintar(c, pose) {
      risco(c, [[0, -66], [6, -94]], 9, '#5d7a2a'); folha(c, 4, -78, 48, 15, .15, '#36a04a'); oval(c, 0, 8, 76, 76); cheia(c, '#f2b632'); c.lineCap = 'round'; for (const [x, y, r] of [[-46, -30, 14], [44, -36, 13], [0, -48, 16], [-54, 34, 11], [54, 34, 11]]) { c.beginPath(); c.arc(x, y, r, PI * 1.15, PI * 1.85); c.lineWidth = 5; c.strokeStyle = '#b97a12'; c.stroke(); }
      olhos(c, 0, -4, 27, 15, pose, 0); for (const s of [-1, 1]) { oval(c, s * 27, -4, 23, 21); c.lineWidth = 6; c.strokeStyle = '#8b1e3f'; c.stroke(); } risco(c, [[-5, -6], [5, -6]], 6, '#8b1e3f'); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 28); c.quadraticCurveTo(s * 18, 20, s * 34, 36); c.quadraticCurveTo(s * 16, 42, 0, 34); cheia(c, '#ffffff', 4); } arco(c, 0, 42, 12, .15 * PI, .85 * PI, 5);
    } }
  };
  const NOMES = Object.keys(FRUTAS);

  /* Cada fruta é desenhada uma vez por pose e depois só copiada. */
  const LADO = 260, moldes = new Map();
  function molde(nome, pose) {
    const k = nome + pose; if (moldes.has(k)) return moldes.get(k); const m = document.createElement('canvas'), c = m.getContext('2d'); m.width = m.height = LADO; c.translate(LADO / 2, LADO / 2); c.scale(1.1, 1.1); c.lineJoin = c.lineCap = 'round'; FRUTAS[nome].pintar(c, pose); moldes.set(k, m); return m;
  }
  /* A mesma dança em qualquer fruta: f adianta ou atrasa o passo. */
  function passo(danca, t, f) {
    const s = sin(TAU * (t + f)), d = sin(TAU * (t * 2 + f)), pulo = abs(sin(TAU * (t + f)));
    if (danca === 'ginga') return { x: 6 * s, y: -5 * abs(d), giro: .3 * s, sx: 1, sy: 1 };
    if (danca === 'pesada') return { x: 0, y: -10 * pulo, giro: .07 * s, sx: 1.12 - .14 * pulo, sy: .88 + .16 * pulo };
    if (danca === 'rola') return { x: 0, y: 0, giro: .55 * s, sx: 1, sy: 1 };
    if (danca === 'treme') return { x: 2.5 * sin(TAU * (t * 9 + f)), y: 0, giro: .1 * sin(TAU * (t * 6 + f)), sx: 1 + .05 * d, sy: 1 - .05 * d };
    return { x: 0, y: -13 * pulo, giro: .14 * s, sx: 1.06 - .08 * pulo, sy: .94 + .08 * pulo };
  }
  function fruta(c, nome, x, y, r, t, f, vira) {
    const p = passo(FRUTAS[nome].danca, t, f), k = r / 100, pose = volta(t * 2 + f * 3) > .74 ? 1 : 0, l = LADO / 1.1 * k; c.save(); c.translate(x + p.x * k * 2, y + p.y * k * 2 + r * (1 - p.sy)); c.rotate(p.giro); c.scale(vira ? -p.sx : p.sx, p.sy); c.drawImage(molde(nome, pose), -l / 2, -l / 2, l, l); c.restore();
  }
  /* As fileiras das pontas cabem na borda que sobra em volta da foto. sobra traz a menor e a maior folga: com mais espaço, frutas maiores. */
  function fundo(nomes) {
    return (c, L, A, t, cor, mistura, sobra) => {
      const g = c.createLinearGradient(0, 0, L, A); g.addColorStop(0, cor.luz); g.addColorStop(1, cor.claro); c.fillStyle = g; c.fillRect(0, 0, L, A); c.imageSmoothingQuality = 'high';
      const r = sobra ? min(74, max(36, sobra[0] * .5, sobra[1] * .2)) : 39, beira = r * 1.05, casa = r * 2.6, n = max(1, round((L - beira * 2) / casa)), m = max(1, round((A - beira * 2) / casa));
      for (let k = 0; k <= m; k++) for (let j = 0; j <= n; j++) { const s = j * 57 + k * 131; fruta(c, nomes[(j + k * 3) % nomes.length], beira + j * (L - beira * 2) / n, beira + k * (A - beira * 2) / m, r, t, (j + k) % 2 / 2 + sorte(s) * .12, nomes.length < 2 && (j + k) % 2); }
    };
  }
  LISTA.salada = ['Salada de frutas', fundo(NOMES), 'Frutas', 'claro'];
  for (const k of NOMES) LISTA[k] = [FRUTAS[k].nome, fundo([k]), 'Frutas', 'claro'];
  /* Na frente da foto, elas despencam girando. */
  function cair(c, L, A, t) {
    const k = min(L, A) / 1200, n = max(4, round(L / 170)), h = A / 2; c.save(); c.imageSmoothingQuality = 'high';
    for (let j = 0; j < n; j++) for (let i = -1; i < 3; i++) { const s = sorte(j * 7 + 2), f = sorte(j * 13 + 5), l = LADO / 1.1 * (.5 + .22 * f) * k; c.save(); c.translate((j + .5 + (f - .5) * .5) * L / n, (i + s + t) * h); c.rotate(TAU * (s + t * (j % 2 ? 1 : -1))); c.drawImage(molde(NOMES[(j * 3) % NOMES.length], 0), -l / 2, -l / 2, l, l); c.restore(); } c.restore();
  }
  P.frutas = { FRUTAS, passo, cair };
})(typeof globalThis !== 'undefined' ? globalThis : this);
