/* Neve: flocos de seis pontas, cada um de um jeito, no fundo e na frente da foto. Tudo fecha o laço em t = 1. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, sorte, volta, LISTA } = P.cenas, { sin, cos, min, max, round, PI } = Math;
  /* Braço que sobe do centro até 100: [altura, comprimento] de cada par de galhos, e o enfeite da ponta. */
  const MODELOS = [
    { galhos: [[34, 20], [54, 28], [74, 18]], miolo: 14, ponta: '' }, { galhos: [[46, 34], [70, 22]], miolo: 0, ponta: 'bola' },
    { galhos: [[28, 16], [44, 22], [60, 26], [78, 14]], miolo: 0, ponta: '' }, { galhos: [[60, 30]], miolo: 30, ponta: 'losango' }, { galhos: [[40, 26], [80, 20]], miolo: 20, ponta: 'bola' }
  ];
  function floco(c, { galhos, miolo, ponta }, cor, larg = 8) {
    c.strokeStyle = c.fillStyle = cor; c.lineWidth = larg; c.lineCap = c.lineJoin = 'round';
    for (let k = 0; k < 6; k++) {
      c.save(); c.rotate(k * PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -96); for (const [y, l] of galhos) for (const s of [-1, 1]) { c.moveTo(0, -y); c.lineTo(s * l * .87, -y - l * .5); } c.stroke();
      if (miolo) { c.beginPath(); c.moveTo(0, -miolo); c.lineTo(miolo * .866, -miolo / 2); c.stroke(); }
      if (ponta === 'bola') { c.beginPath(); c.arc(0, -96, 8, 0, TAU); c.fill(); } if (ponta === 'losango') { c.beginPath(); c.moveTo(0, -106); c.lineTo(11, -90); c.lineTo(0, -74); c.lineTo(-11, -90); c.closePath(); c.fill(); } c.restore();
    }
  }
  /* Cada floco é desenhado uma vez, com um halo leve, e depois só copiado. */
  const LADO = 260, moldes = new Map();
  function molde(n, cor, halo) {
    const k = n + cor + halo; if (moldes.has(k)) return moldes.get(k); if (moldes.size > 60) moldes.clear(); const m = document.createElement('canvas'), c = m.getContext('2d'); m.width = m.height = LADO; c.translate(LADO / 2, LADO / 2); c.shadowColor = halo; c.shadowBlur = 12; floco(c, MODELOS[n], cor); moldes.set(k, m); return m;
  }
  /* Camadas de longe para perto: [por coluna, menor, maior, força, voltas]. Colunas descem casas inteiras por laço. */
  function cair(c, L, A, t, camadas, cor, halo) {
    const u = min(L, A) / 1200; c.save(); c.imageSmoothingQuality = 'high';
    camadas.forEach(([casaX, casaY, menor, maior, forca], q) => {
      const n = max(1, round(L / (casaX * u))), m = max(1, round(A / (casaY * u))), h = A / m;
      for (let j = 0; j < n; j++) for (let k = -1; k <= m; k++) {
        /* O desenho segue o floco: quem sai embaixo é igual ao que entra em cima. */
        const s = j * 57 + q * 331, a = sorte(s + 1), b = sorte(s + 9), r = (menor + (maior - menor) * sorte(s + 21)) * u, x = (j + .5 + (a - .5) * .6) * L / n + 16 * u * sin(TAU * (t + b)), y = (k + b + t) * h;
        c.globalAlpha = forca; if (r < 9 * u) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); continue; }
        c.save(); c.translate(x, y); c.rotate((j % 2 ? 1 : -1) * (t + b) * PI / 3); const l = r * LADO / 100; c.drawImage(molde((j * 2 + q) % MODELOS.length, cor, halo), -l / 2, -l / 2, l, l); c.restore();
      }
    });
    c.restore();
  }
  const PERTO = [[70, 170, 3, 7, .75], [120, 230, 14, 22, .7], [150, 260, 26, 44, 1]];
  /* Noite: céu da cor escolhida, montes de neve e flocos brancos. */
  function noite(c, L, A, t, cor) {
    const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, cor.tela); g.addColorStop(.55, cor.escuro); g.addColorStop(1, cor.medio); c.fillStyle = g; c.fillRect(0, 0, L, A);
    const u = min(L, A) / 1200; for (const [alto, onda, fase, tom] of [[150, 30, 1, cor.vivo], [100, 26, 3.4, cor.claro], [58, 18, 5, '#ffffff']]) { c.fillStyle = tom; c.beginPath(); c.moveTo(0, A); for (let k = 0; k <= 40; k++) c.lineTo(L * k / 40, A - (alto + onda * sin(k / 40 * TAU * 1.5 + fase)) * u); c.lineTo(L, A); c.fill(); }
    cair(c, L, A, t, PERTO, '#ffffff', cor.vivo);
  }
  /* Dia: flocos brancos e coloridos no tom pastel. */
  function dia(c, L, A, t, cor) {
    const g = c.createLinearGradient(0, 0, L, A); g.addColorStop(0, cor.luz); g.addColorStop(1, cor.claro); c.fillStyle = g; c.fillRect(0, 0, L, A);
    cair(c, L, A, t, [PERTO[0], [130, 240, 16, 30, 1]], '#ffffff', cor.vivo); cair(c, L, A, volta(t + .5), [[170, 280, 26, 42, .9]], cor.base, '#ffffff');
  }
  LISTA.nevando = ['Noite de neve', noite, 'Neve']; LISTA.flocos = ['Flocos de neve', dia, 'Neve', 'claro'];
  P.neve = { MODELOS, floco, noite, dia, naFrente: (c, L, A, t, cor) => cair(c, L, A, t, [[100, 210, 3, 7, .9], [190, 330, 20, 46, .95]], '#ffffff', cor.medio) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
