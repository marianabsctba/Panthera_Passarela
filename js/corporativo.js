/* Fundos sóbrios, para uso em empresa. Seguem a regra das outras cenas: t = 1 é igual a t = 0. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, volta, sorte, LISTA } = P.cenas, { sin, cos, hypot, min, max } = Math;
  function base(c, L, A, cor) { const g = c.createLinearGradient(0, 0, L, A); g.addColorStop(0, cor.escuro); g.addColorStop(1, cor.tela); c.fillStyle = g; c.fillRect(0, 0, L, A); }

  /* Pontos ligados por linhas, como um mapa de rede. */
  function rede(c, L, A, t, cor) {
    base(c, L, A, cor); const casa = 150, n = Math.ceil(L / casa) + 1, m = Math.ceil(A / casa) + 1, pontos = [];
    for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const s = j * 57 + k * 131, q = TAU * (t + sorte(s + 4)); pontos.push([(j - .25 + .8 * sorte(s)) * casa + 16 * cos(q), (k - .25 + .8 * sorte(s + 9)) * casa + 16 * sin(q), s]); }
    c.lineWidth = 2; c.strokeStyle = cor.vivo;
    pontos.forEach(([x, y, s], i) => { for (let j = i + 1; j < pontos.length; j++) {
      const [u, v, z] = pontos[j], d = hypot(u - x, v - y); if (d > 205) continue; c.globalAlpha = .6 * (1 - d / 205); c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
      /* Um sinal corre por algumas das linhas. */
      if (sorte(s + z * 3) > .8) { const k = volta(t + sorte(s + z)); c.globalAlpha = sin(k * TAU / 2) * min(1, (1 - d / 205) * 3); c.fillStyle = cor.luz; c.beginPath(); c.arc(x + (u - x) * k, y + (v - y) * k, 4.5, 0, TAU); c.fill(); }
    } });
    c.globalAlpha = 1; for (const [x, y, s] of pontos) { c.fillStyle = sorte(s + 7) > .7 ? cor.luz : cor.vivo; c.beginPath(); c.arc(x, y, 3.5 + 4 * sorte(s + 2), 0, TAU); c.fill(); }
  }
  /* Feixe de linhas finas que ondula devagar. */
  function linhas(c, L, A, t, cor) {
    base(c, L, A, cor); c.lineWidth = 2.2; const T = TAU * t, n = 44;
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1); c.strokeStyle = i % 6 ? cor.vivo : cor.luz; c.globalAlpha = .16 + .6 * sin(p * TAU / 2) ** 2; c.beginPath();
      for (let x = -20; x <= L + 20; x += 20) { const u = x / min(L, A); c.lineTo(x, A * (.5 + .34 * sin(u * 3.1 + T + p * 1.5)) + (p - .5) * A * (.62 + .5 * sin(u * 2.3 - T + p * 2.4))); } c.stroke();
    }
    c.globalAlpha = 1;
  }
  /* Manchas de luz grandes e macias. */
  function degrade(c, L, A, t, cor) {
    base(c, L, A, cor); const r = max(L, A);
    [[.12, .1, .62, cor.base, .85], [.92, .3, .55, cor.medio, 1], [.25, .95, .6, cor.medio, 1], [.88, .95, .5, cor.vivo, .6]].forEach(([x, y, k, tom, forca], i) => {
      const q = TAU * (t * (i % 2 ? 1 : -1) + i * .27), X = x * L + .11 * r * cos(q), Y = y * A + .11 * r * sin(q), g = c.createRadialGradient(X, Y, 0, X, Y, r * k); for (let s = 0; s <= 8; s++) g.addColorStop(s / 8, tom + Math.round(255 * forca * (.5 + .5 * cos(s / 8 * TAU / 2))).toString(16).padStart(2, '0')); c.fillStyle = g; c.fillRect(0, 0, L, A);
    });
  }
  /* Painéis diagonais que deslizam uma casa por volta. */
  function paineis(c, L, A, t, cor) {
    base(c, L, A, cor); const incl = A * .45;
    for (const [passo, larg, lado, forca, fase] of [[520, 300, 1, .5, 0], [390, 120, -1, .55, .4], [650, 26, 1, .95, .7]]) {
      const n = Math.ceil((L + incl) / passo) + 1; for (let i = -1; i <= n; i++) {
        const x = (i + volta(t * lado + fase)) * passo - incl, g = c.createLinearGradient(x, 0, x + larg, 0); g.addColorStop(0, cor.base); g.addColorStop(1, cor.medio); c.fillStyle = g; c.globalAlpha = forca; c.beginPath(); c.moveTo(x + incl, 0); c.lineTo(x + incl + larg, 0); c.lineTo(x + larg, A); c.lineTo(x, A); c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  /* Fundo branco com ondas claras em cima e embaixo. */
  function claras(c, L, A, t, cor) {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, L, A);
    for (const topo of [false, true]) [[.4, .22, cor.claro], [.29, .5, cor.vivo], [.17, .95, cor.base]].forEach(([alto, forca, tom], i) => {
      c.globalAlpha = forca; c.fillStyle = tom; c.beginPath(); c.moveTo(0, topo ? 0 : A);
      for (let x = 0; x <= L + 10; x += 10) { const h = A * alto * (topo ? .62 : 1) * (.62 + .3 * sin(x / L * TAU * (.7 + i * .2) + TAU * (i % 2 ? -t : t) + i * 1.8 + (topo ? 2.4 : 0))); c.lineTo(x, topo ? h : A - h); } c.lineTo(L + 10, topo ? 0 : A); c.fill();
    });
    c.globalAlpha = 1;
  }
  Object.assign(LISTA, { rede: ['Rede', rede, 'Corporativos'], linhas: ['Linhas finas', linhas, 'Corporativos'], degrade: ['Degradê suave', degrade, 'Corporativos'], paineis: ['Painéis', paineis, 'Corporativos'], claras: ['Branco com ondas', claras, 'Corporativos', 'claro'] });
})(typeof globalThis !== 'undefined' ? globalThis : this);
