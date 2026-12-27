/* Certificado animado: a pessoa põe a imagem do certificado que já tem e escolhe estilo, textos, selo e brilho. Tudo fecha o laço em t = 1, e t = 0 mostra a peça completa. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, volta, metal, carimbo, sorte } = P.cenas, { sin, cos, min, max, abs, PI } = Math;
  const SERIFA = 'Georgia,"Times New Roman",serif', RETA = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', MAQUINA = '"Cascadia Code",Consolas,"Courier New",monospace', EMOJI = ',"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const ESTILOS = { classico: 'Clássico', ouro: 'Ouro', tech: 'Tecnológico', limpo: 'Limpo', neon: 'Neon', festa: 'Colorido' };
  const SELOS = { medalha: 'Medalha com fitas', lacre: 'Lacre de cera', estouro: 'Selo recortado', escudo: 'Escudo', nenhum: 'Sem selo' };
  const SIMBOLOS = { estrela: ['★ Estrela', '★'], certo: ['✓ Certo', '✓'], capelo: ['🎓 Formatura', '🎓'], trofeu: ['🏆 Troféu', '🏆'], cadeado: ['🔐 Segurança', '🔐'], codigo: ['💻 Código', '💻'], nuvem: ['☁️ Nuvem', '☁️'], foguete: ['🚀 Foguete', '🚀'], livro: ['📚 Estudo', '📚'], coracao: ['♥ Coração', '♥'], nada: ['Sem símbolo', ''] };
  const LUGARES = { bd: ['Embaixo, à direita', 1, 1], be: ['Embaixo, à esquerda', -1, 1], cd: ['Em cima, à direita', 1, -1], ce: ['Em cima, à esquerda', -1, -1] };
  const BRILHOS = { varre: 'Luz passando', holo: 'Holográfico', estrelas: 'Estrelinhas', nenhum: 'Sem brilho' };
  /* Aparece enquanto nada foi escrito, para mostrar onde cada texto fica. */
  const EXEMPLO = { nome: 'Seu nome', curso: 'Nome do curso', detalhe: 'Instituição · carga horária · ano', temas: 'Tema 1, Tema 2, Tema 3' };
  const suave = (v) => { v = min(1, max(0, v)); return v * v * (3 - 2 * v); };
  const cx = (c, x, y, l, a, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, max(0, l), max(0, a), r); c.fill(); };
  const lisa = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  const tons = (hex) => { const n = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)), f = (v) => `rgb(${n.map((x) => Math.round(v < 0 ? x * (1 + v) : x + (255 - x) * v)).join(',')})`; return { base: hex, claro: f(.55), luz: f(.85), escuro: f(-.4), clara: .3 * n[0] + .59 * n[1] + .11 * n[2] > 158 }; };
  function cabe(c, s, tam, larg, peso, fonte) { const por = () => { c.font = `${peso} ${tam}px ${fonte}${EMOJI}`; }; for (por(); c.measureText(s).width > larg && tam > 9; por()) tam--; return tam; }
  const textos = (x) => { const d = Object.fromEntries(Object.keys(EXEMPLO).map((k) => [k, (x?.[k] || '').trim()])); return Object.values(d).some(Boolean) ? d : { ...EXEMPLO }; };
  const lista = (s) => s.split(/[,;]/).map((x) => x.trim()).filter(Boolean).slice(0, 5);

  /* Como cada estilo pinta o papel. (x, y, l, a) é a peça toda, e b é a imagem. */
  const JEITO = {
    classico: (cor) => ({ fonte: SERIFA, titulo: cor.escuro, tinta: '#2b2118', fraca: '#6d5f4c', ficha: cor.medio, naFicha: '#ffffff' }),
    ouro: () => ({ fonte: SERIFA, titulo: '#f4d58a', tinta: '#ffffff', fraca: '#d9c79c', ficha: '#e2b64f', naFicha: '#1d1503' }),
    tech: (cor) => ({ fonte: MAQUINA, titulo: cor.vivo, tinta: '#ffffff', fraca: '#a9b8c4', ficha: '#17222c', naFicha: cor.claro, lado: true }),
    limpo: (cor) => ({ fonte: RETA, titulo: cor.medio, tinta: '#17131c', fraca: '#5d5766', ficha: cor.luz, naFicha: cor.escuro, lado: true }),
    neon: (cor) => ({ fonte: RETA, titulo: '#ffffff', tinta: '#ffffff', fraca: cor.claro, ficha: cor.medio, naFicha: '#ffffff' }),
    festa: () => ({ fonte: RETA, titulo: '#3b1f57', tinta: '#2a153f', fraca: '#59436f', ficha: '#ffffff', naFicha: '#3b1f57' })
  };
  const PAPEL = {
    classico(c, x, y, l, a, t, cor) {
      cx(c, x, y, l, a, 14, '#fbf5e6'); lisa(c); c.strokeStyle = metal(c, x, y, x + l, y + a, t, [cor.escuro, cor.base, cor.vivo, cor.base, cor.escuro]); c.lineWidth = 5; c.strokeRect(x + 9, y + 9, l - 18, a - 18); c.lineWidth = 1.5; c.strokeRect(x + 17, y + 17, l - 34, a - 34);
      for (const [h, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) carimbo(c, 'estrela', x + 13 + h * (l - 26), y + 13 + v * (a - 26), 13, TAU * t / 5, cor.medio, .2);
    },
    ouro(c, x, y, l, a, t) { cx(c, x, y, l, a, 22, metal(c, x, y, x + l, y + a, t, ['#8a6420', '#f8e3a4', '#c8942f', '#fff6d8', '#8a6420'])); lisa(c); const g = c.createLinearGradient(x, y, x + l, y + a); g.addColorStop(0, '#241a08'); g.addColorStop(.5, '#0f0b05'); g.addColorStop(1, '#241a08'); cx(c, x + 11, y + 11, l - 22, a - 22, 13, g); },
    tech(c, x, y, l, a, t, cor) {
      cx(c, x, y, l, a, 10, '#0a0f14'); lisa(c); c.save(); c.beginPath(); c.roundRect(x, y, l, a, 10); c.clip(); c.strokeStyle = cor.medio; c.globalAlpha *= .35; c.lineWidth = 1.5; for (let k = 0; k <= l / 40; k++) { c.beginPath(); c.moveTo(x + k * 40, y); c.lineTo(x + k * 40, y + a); c.stroke(); } for (let k = 0; k <= a / 40 + 1; k++) { c.beginPath(); c.moveTo(x, y + (k - 1 + t) * 40); c.lineTo(x + l, y + (k - 1 + t) * 40); c.stroke(); } c.restore();
      c.strokeStyle = cor.vivo; c.lineWidth = 6; const q = 34 + 8 * sin(TAU * t); for (const [h, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = x + 7 + h * (l - 14), py = y + 7 + v * (a - 14), sx = h ? -1 : 1, sy = v ? -1 : 1; c.beginPath(); c.moveTo(px + sx * q, py); c.lineTo(px, py); c.lineTo(px, py + sy * q); c.stroke(); }
    },
    limpo(c, x, y, l, a, t, cor) { cx(c, x, y, l, a, 24, '#ffffff'); lisa(c); c.save(); c.beginPath(); c.roundRect(x, y, l, a, 24); c.clip(); c.fillStyle = metal(c, x, 0, x + l, 0, t, [cor.base, cor.vivo, cor.claro, cor.vivo, cor.base]); c.fillRect(x, y, l, 13); c.restore(); },
    neon(c, x, y, l, a, t, cor) { cx(c, x, y, l, a, 26, '#08060c'); const p = (l + a) * 2; c.strokeStyle = cor.base; c.shadowColor = cor.base; c.shadowBlur = 26 + 10 * sin(TAU * t); c.shadowOffsetY = 0; c.lineWidth = 6; c.beginPath(); c.roundRect(x + 7, y + 7, l - 14, a - 14, 20); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([p * .09, p * .41]); c.lineDashOffset = -p * .5 * t; c.stroke(); c.setLineDash([]); lisa(c); },
    festa(c, x, y, l, a, t) {
      cx(c, x, y, l, a, 30, metal(c, x, y, x + l, y + a, t, ['#ffc2dd', '#d9c8ff', '#b9ecff', '#fff0b8', '#ffc2dd'])); lisa(c); c.save(); c.beginPath(); c.roundRect(x, y, l, a, 30); c.clip();
      for (let k = 0; k < 34; k++) { const px = x + l * sorte(k), py = y + a * volta(sorte(k + 40) + t), s = ['#ff4f9a', '#7b4dff', '#18b6e8', '#ffb300', '#2fc26b'][k % 5]; c.save(); c.globalAlpha *= .75; c.translate(px, py); c.rotate(TAU * (sorte(k + 80) + t)); c.fillStyle = s; c.fillRect(-7, -4, 14, 8); c.restore(); } c.restore();
    }
  };

  /* O papel, o título e os textos. d é o que vale para todos; x, o que é de cada imagem. */
  function pintar(c, b, x, y, l, a, t, cor, d, doCert, inteiro) {
    const estilo = PAPEL[d.estilo] ? d.estilo : 'classico', j = JEITO[estilo](cor), s = textos(doCert), by = b.y + b.a, m = 36, larg = l - m * 2, px = j.lado ? x + m : x + l / 2; c.save(); PAPEL[estilo](c, x, y, l, a, t, cor);
    c.textBaseline = 'middle'; c.textAlign = j.lado ? 'left' : 'center'; const topo = b.y - y; if (d.titulo) { const r = d.titulo.toUpperCase(); c.fillStyle = j.titulo; if (estilo === 'neon') { c.shadowColor = cor.base; c.shadowBlur = 18; } cabe(c, r, 44, larg, 800, j.fonte); c.fillText(r, px, y + topo / 2 + 6); lisa(c); }
    c.strokeStyle = estilo === 'ouro' ? '#e2b64f' : estilo === 'festa' ? '#ffffff' : cor.base; c.lineWidth = 4; c.strokeRect(b.x - 2, b.y - 2, b.l + 4, b.a + 4);
    const fichas = lista(s.temas), partes = [[s.nome, 46], [s.curso, 78], [s.detalhe, 46], [fichas.length, 72]].filter((p) => p[0]), total = partes.reduce((n, p) => n + p[1], 0); let yy = by + 6 + (y + a - 22 - by - 6 - total) / 2;
    if (s.nome) { c.fillStyle = j.fraca; cabe(c, s.nome, 36, larg, 600, j.fonte); c.fillText(s.nome, px, yy + 23); yy += 46; }
    if (s.curso) { c.fillStyle = j.tinta; const r = (estilo === 'tech' ? '> ' : '') + s.curso, tam = cabe(c, r, 58, larg - (estilo === 'tech' ? 40 : 0), 800, j.fonte); c.fillText(r, px, yy + 40); if (estilo === 'tech' && (inteiro || volta(t * 3) < .55)) { c.fillStyle = cor.vivo; c.fillRect(px + c.measureText(r).width + 8, yy + 40 - tam * .42, tam * .5, tam * .84); } yy += 78; }
    if (s.detalhe) { c.fillStyle = j.fraca; cabe(c, s.detalhe, 31, larg, 500, j.fonte); c.fillText(s.detalhe, px, yy + 23); yy += 46; }
    if (fichas.length) {
      c.font = `700 29px ${j.fonte}${EMOJI}`; const w = fichas.map((q) => c.measureText(q).width + 40), soma = w.reduce((n, q) => n + q + 12, -12), e = min(1, larg / soma); c.save(); c.translate(j.lado ? px : px - soma * e / 2, yy + 42); c.scale(e, e); c.textAlign = 'center'; let q = 0;
      /* Uma onda passa pelas fichas, uma de cada vez. */
      fichas.forEach((nome, k) => { const v = inteiro ? 0 : max(0, sin(TAU * (t - .08 - k * .09))) ** 8; c.save(); c.translate(q + w[k] / 2, -7 * v); c.scale(1 + .08 * v, 1 + .08 * v); cx(c, -w[k] / 2, -26, w[k], 52, estilo === 'tech' ? 8 : 26, j.ficha); if (estilo === 'tech') { c.strokeStyle = cor.base; c.lineWidth = 2; c.stroke(); } c.fillStyle = j.naFicha; c.fillText(nome, 0, 2); c.restore(); q += w[k] + 12; }); c.restore();
    }
    c.restore();
  }

  /* Texto em volta do selo. Ele se repete até dar a volta e gira só o pedaço de uma repetição. */
  function roda(c, texto, r, tam, t, cor) {
    const s = `${texto.toUpperCase()} • `; c.font = `800 ${tam}px ${RETA}`; const letras = [...s], w = letras.map((q) => c.measureText(q).width), soma = w.reduce((n, q) => n + q, 0), vezes = max(1, Math.round(TAU * r / soma)), k = TAU / vezes / max(1, soma); c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle';
    /* Texto comprido demais para uma volta encolhe. */
    const e = min(1, TAU * r / (soma * vezes)); for (let v = 0; v < vezes; v++) { let q = 0; letras.forEach((x, n) => { c.save(); c.rotate(TAU * (v + t) / vezes + (q + w[n] / 2) * k); c.translate(0, -r); c.scale(e, e); c.fillText(x, 0, 0); c.restore(); q += w[n]; }); }
  }
  function recorte(c, r, pontas, fundo) { c.beginPath(); for (let k = 0; k < pontas * 2; k++) { const q = k * PI / pontas, s = k % 2 ? r * fundo : r; c.lineTo(cos(q) * s, sin(q) * s); } c.closePath(); }
  function selo(c, r, t, d, inteiro) {
    const k = tons(d.cor), tinta = k.clara ? '#2a1a05' : '#ffffff', brilho = c.createLinearGradient(-r, -r, r, r); brilho.addColorStop(0, k.claro); brilho.addColorStop(.45, k.base); brilho.addColorStop(1, k.escuro); c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 20; c.shadowOffsetY = 7; let dentro = .62;
    if (d.selo === 'medalha') { for (const s of [-1, 1]) { c.save(); c.rotate(s * (.36 + .05 * sin(TAU * t + s))); c.fillStyle = s < 0 ? k.escuro : k.base; c.beginPath(); c.moveTo(-r * .27, r * .5); c.lineTo(r * .27, r * .5); c.lineTo(r * .27, r * 1.72); c.lineTo(0, r * 1.5); c.lineTo(-r * .27, r * 1.72); c.fill(); c.restore(); } c.save(); c.rotate(TAU * t / 20); recorte(c, r * 1.04, 20, .9); c.fillStyle = brilho; c.fill(); c.restore(); }
    if (d.selo === 'estouro') { c.save(); c.rotate(TAU * t / 12); recorte(c, r * 1.1, 12, .86); c.fillStyle = brilho; c.fill(); c.restore(); }
    if (d.selo === 'lacre') { c.fillStyle = brilho; c.beginPath(); for (let q = 0; q < 72; q++) { const g = TAU * q / 72, s = r * (1.03 + .045 * sin(g * 5 + 1) + .03 * sin(g * 8 + 3)); c.lineTo(cos(g) * s, sin(g) * s); } c.closePath(); c.fill(); lisa(c); c.strokeStyle = k.escuro; c.lineWidth = r * .05; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.stroke(); }
    if (d.selo === 'escudo') { dentro = .8; const f = (s) => { c.beginPath(); c.moveTo(0, -r * 1.12 * s); c.quadraticCurveTo(r * .5 * s, -r * .84 * s, r * .95 * s, -r * .82 * s); c.lineTo(r * .95 * s, r * .1 * s); c.quadraticCurveTo(r * .85 * s, r * .85 * s, 0, r * 1.2 * s); c.quadraticCurveTo(-r * .85 * s, r * .85 * s, -r * .95 * s, r * .1 * s); c.lineTo(-r * .95 * s, -r * .82 * s); c.quadraticCurveTo(-r * .5 * s, -r * .84 * s, 0, -r * 1.12 * s); c.closePath(); }; f(1); c.fillStyle = brilho; c.fill(); lisa(c); f(.88); c.strokeStyle = k.claro; c.lineWidth = r * .045; c.stroke(); }
    lisa(c); const escudo = d.selo === 'escudo'; if (!escudo) { c.fillStyle = k.escuro; c.globalAlpha *= .32; c.beginPath(); c.arc(0, 0, r * dentro, 0, TAU); c.fill(); c.globalAlpha /= .32; c.strokeStyle = k.claro; c.lineWidth = r * .03; c.stroke(); if (d.seloTexto) roda(c, d.seloTexto, r * .755, r * .185, inteiro ? 0 : t, tinta); }
    const s = SIMBOLOS[d.simbolo]?.[1]; if (s) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = escudo ? tinta : '#ffffff'; c.font = `800 ${r * (escudo ? .85 : .74)}px ${RETA}${EMOJI}`; c.fillText(s, 0, escudo ? -r * .16 : r * .05); }
    if (escudo && d.seloTexto) { const q = d.seloTexto.toUpperCase(); cx(c, -r * 1.12, r * .36, r * 2.24, r * .4, r * .08, k.escuro); c.fillStyle = '#ffffff'; cabe(c, q, Math.round(r * .27), r * 2.05, 800, RETA); c.textAlign = 'center'; c.fillText(q, 0, r * .575); }
  }
  /* O selo e o brilho ficam por cima da imagem. O selo levanta e carimba uma vez por volta. */
  function porCima(c, b, x, y, l, a, t, d, inteiro) {
    if (d.brilho === 'holo') P.social.reflexo(c, x, y, l, a, t);
    if (d.brilho === 'varre') { c.save(); c.beginPath(); c.roundRect(x, y, l, a, 22); c.clip(); const p = x - l * .5 + l * 2 * volta(t + .75), g = c.createLinearGradient(p, y, p + l * .3, y + l * .12); g.addColorStop(0, '#ffffff00'); g.addColorStop(.5, '#ffffff66'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(x, y, l, a); c.restore(); }
    if (d.brilho === 'estrelas') { c.save(); for (let q = 0; q < 16; q++) { const v = max(0, sin(TAU * (t + sorte(q)))) ** 3; if (v < .05) continue; const lado = q % 4, u = sorte(q + 30), px = lado < 2 ? x + l * u : x + (lado === 2 ? 14 : l - 14), py = lado < 2 ? y + (lado ? a - 14 : 14) : y + a * u; c.globalAlpha = v; c.shadowColor = '#ffd24a'; c.shadowBlur = 14; carimbo(c, 'estrela', px, py, 26 * v, TAU * t / 5, '#fff3c0', .2); } c.restore(); }
    if (!SELOS[d.selo] || d.selo === 'nenhum') return;
    const [, h, v] = LUGARES[d.lugar] || LUGARES.bd, r = min(b.l, b.a) * .19 * d.tam, folga = r * .92, sx = h > 0 ? b.x + b.l - folga : b.x + folga, sy = v > 0 ? b.y + b.a - r * (d.selo === 'medalha' ? 1.72 : 1.05) : b.y + r * .55;
    const sobe = inteiro ? 0 : suave((t - .34) / .14) * (t < .5 ? 1 : 1 - suave((t - .5) / .05)), bate = t > .54 && t < .8 ? (t - .54) / .26 : -1; c.save(); c.translate(sx, sy);
    if (bate >= 0 && !inteiro) { c.globalAlpha *= 1 - bate; c.strokeStyle = tons(d.cor).claro; c.lineWidth = 7 * (1 - bate) + 1; c.beginPath(); c.arc(0, 0, r * (1.1 + .7 * bate), 0, TAU); c.stroke(); c.globalAlpha /= max(1e-3, 1 - bate); }
    c.rotate(.1 * h + .12 * sobe); c.scale(1 + .3 * sobe, 1 + .3 * sobe); selo(c, r, t, d, inteiro); c.restore();
  }
  /* Outros arquivos podem trazer estilos prontos. */
  function juntar(l) { for (const [k, x] of Object.entries(l)) { ESTILOS[k] = x.nome; PAPEL[k] = x.papel; JEITO[k] = x.jeito; } }
  P.certificado = { juntar, ESTILOS, SELOS, SIMBOLOS, LUGARES, BRILHOS, EXEMPLO, textos, lista, pintar, porCima };
})(typeof globalThis !== 'undefined' ? globalThis : this);
