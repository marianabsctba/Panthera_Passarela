/* Pinta o cartão inteiro em um instante t do laço. A prévia, o PNG e o GIF usam esta mesma função. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const { metal, suave, volta, TAU } = P.cenas;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif';
  const FORMATOS = { imagem: ['Igual à imagem'], retrato: ['Retrato 4:5', 1080, 1350], quadrado: ['Quadrado', 1080, 1080], stories: ['Stories 9:16', 1080, 1920], paisagem: ['Paisagem 16:9', 1920, 1080] };
  const RECORTES = { original: ['Inteira, sem corte', 0], retrato: ['Retrato', 4 / 5], quadrada: ['Quadrada', 1], paisagem: ['Paisagem', 16 / 9], circulo: ['Círculo', 1] };
  const BORDAS = { metal: ['Metálica', 9], branca: ['Branca', 14], nenhuma: ['Sem moldura', 0] };
  const VAO = 44, MARGEM = 72, TEXTO = 130, LADO = 1200, ATRASO = 8, QUADROS = 36, POR_FOTO = 24, TROCA = 1 / 6;

  const uma = (e) => e.modo === 'uma' && e.fotos.length > 1;
  const quadros = (e) => (uma(e) ? Math.max(QUADROS, e.fotos.length * POR_FOTO) : QUADROS);

  /* Reparte as fotos em linhas e fica com a divisão que deixa a menor foto maior. */
  function arrumar(razoes, l, a, iguais) {
    const n = razoes.length; let melhor = null;
    for (let corte = 0; corte < 1 << (n - 1); corte++) {
      const linhas = [[0]];
      for (let i = 1; i < n; i++) if (corte >> (i - 1) & 1) linhas.push([i]); else linhas[linhas.length - 1].push(i);
      let alturas = linhas.map((k) => (l - VAO * (k.length - 1)) / k.reduce((s, i) => s + razoes[i], 0));
      if (iguais) alturas = alturas.map(() => Math.min(...alturas));
      const livre = a - VAO * (linhas.length - 1), f = Math.min(1, livre / alturas.reduce((s, x) => s + x, 0));
      if (livre <= 0 || Math.min(...alturas) <= 0) continue;
      alturas = alturas.map((x) => x * f);
      const areas = linhas.flatMap((k, j) => k.map((i) => alturas[j] ** 2 * razoes[i])), nota = Math.min(...areas) + .3 * areas.reduce((s, x) => s + x, 0) / n;
      if (!melhor || nota > melhor.nota + 1e-6) melhor = { nota, linhas, alturas };
    }
    const caixas = []; let y = (a - melhor.alturas.reduce((s, x) => s + x, 0) - VAO * (melhor.linhas.length - 1)) / 2;
    melhor.linhas.forEach((k, j) => {
      const h = melhor.alturas[j]; let x = (l - h * k.reduce((s, i) => s + razoes[i], 0) - VAO * (k.length - 1)) / 2;
      for (const i of k) { caixas[i] = { x, y, l: h * razoes[i], a: h }; x += h * razoes[i] + VAO; }
      y += h + VAO;
    });
    return caixas;
  }

  /* Fotos arrumadas em uma área de l por a. */
  function dispor(e, l, a) {
    const fixa = RECORTES[e.recorte][1], razoes = e.fotos.map((f) => fixa || Math.min(3.5, Math.max(.3, f.img.width / f.img.height)));
    return uma(e) ? razoes.map((r) => arrumar([r], l, a, true)[0]) : razoes.length ? arrumar(razoes, l, a, !!fixa) : [];
  }
  /* Largura e altura do cartão. Igual à imagem: ele abraça as fotos e o fundo fica só nas bordas. */
  function medidas(e) {
    if (e.formato !== 'imagem') return FORMATOS[e.formato].slice(1);
    const l = e.fotos.length ? dispor(e, LADO, LADO) : [{ x: 0, y: 0, l: LADO * .8, a: LADO }];
    const vao = (p, t) => Math.max(...l.map((b) => b[p] + b[t])) - Math.min(...l.map((b) => b[p]));
    return [Math.round(vao('x', 'l')) + MARGEM * 2, Math.round(vao('y', 'a')) + MARGEM * 2 + (e.frase ? TEXTO : 0)];
  }
  /* Onde cada foto fica no cartão. */
  function caixas(e) {
    const [L, A] = medidas(e), texto = e.frase ? TEXTO : 0;
    const l = (L - MARGEM * 2) * e.tamanho, a = (A - MARGEM * 2 - texto) * e.tamanho, x0 = (L - l) / 2, y0 = (A - texto - a) / 2;
    return dispor(e, l, a).map((c) => ({ ...c, x: c.x + x0, y: c.y + y0 }));
  }

  /* Pedaço da imagem que aparece na caixa. */
  function corte(f, b) {
    const escala = Math.max(b.l / f.img.width, b.a / f.img.height) * f.zoom, l = b.l / escala, a = b.a / escala;
    return { escala, l, a, sobraX: Math.max(0, f.img.width - l), sobraY: Math.max(0, f.img.height - a) };
  }

  function contorno(c, e, b, folga) {
    c.beginPath();
    if (e.recorte === 'circulo') c.arc(b.x + b.l / 2, b.y + b.a / 2, b.l / 2 + folga, 0, TAU);
    else c.roundRect(b.x - folga, b.y - folga, b.l + folga * 2, b.a + folga * 2, Math.min(36, b.l * .08, b.a * .08) + folga);
  }
  function quadro(c, e, f, b, t) {
    const cor = e.cor, borda = BORDAS[e.borda][1];
    if (borda) {
      c.save(); const claro = P.cenas.claro(e.cena, e.mistura);
      /* Em fundo claro, brilho branco e curto: o colorido encobriria os desenhos. */
      c.shadowColor = claro ? (e.borda === 'metal' ? '#ffffff' : 'rgba(0,0,0,.3)') : e.borda === 'metal' ? cor.base : 'rgba(0,0,0,.6)'; c.shadowBlur = claro ? 20 : 56; c.fillStyle = cor.tela; contorno(c, e, b, borda); c.fill(); c.restore();
      if (e.borda === 'metal') {
        const giro = c.createConicGradient(t * TAU, b.x + b.l / 2, b.y + b.a / 2);
        [cor.medio, cor.base, cor.luz, cor.claro, cor.medio, cor.luz, cor.base, cor.medio].forEach((k, i, l) => giro.addColorStop(i / (l.length - 1), k)); c.fillStyle = giro;
      } else c.fillStyle = '#ffffff';
      contorno(c, e, b, borda); c.fill();
    }
    c.save(); contorno(c, e, b, 0); c.clip();
    if (borda) { c.fillStyle = cor.escuro; c.fillRect(b.x, b.y, b.l, b.a); }
    if (f) { const k = corte(f, b); c.imageSmoothingQuality = 'high'; c.drawImage(f.img, k.sobraX * f.fx, k.sobraY * f.fy, k.l, k.a, b.x, b.y, b.l, b.a); }
    c.restore();
  }

  /* Na troca, a foto é pintada à parte e só depois fica translúcida, para a moldura não vazar por baixo. */
  let apoio;
  function comForca(c, L, A, forca, pintar) {
    if (forca >= 1) return pintar(c);
    if (forca <= 0) return;
    if (!apoio) apoio = document.createElement('canvas');
    apoio.width = L; apoio.height = A; pintar(apoio.getContext('2d'));
    c.save(); c.globalAlpha = forca; c.drawImage(apoio, 0, 0); c.restore();
  }

  /* No modo uma por vez, diz qual foto aparece e quanto a próxima já entrou. */
  function vez(n, t) { const p = volta(t) * n, i = Math.min(n - 1, Math.floor(p)); return { i, prox: (i + 1) % n, k: suave((p - i - 1 + TROCA) / TROCA) }; }

  function frase(c, e, L, A, t) {
    const claro = P.cenas.claro(e.cena, e.mistura), cor = e.cor;
    if (e.cena !== 'mistura' && !claro) { const g = c.createLinearGradient(0, A - 330, 0, A); g.addColorStop(0, e.cor.tela + '00'); g.addColorStop(.55, e.cor.tela + 'd0'); g.addColorStop(1, e.cor.tela); c.fillStyle = g; c.fillRect(0, A - 330, L, 330); }
    let tam = 84; const letra = () => { c.font = `800 ${tam}px ${FONTE}`; };
    for (letra(); c.measureText(e.frase).width > L - 160 && tam > 20; letra()) tam -= 2;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = claro ? '#ffffff' : e.cena === 'mistura' ? cor.tela : cor.base; c.shadowBlur = 34;
    c.fillStyle = metal(c, 120, 0, L - 120, 0, t, claro ? [cor.medio, cor.medio, cor.escuro, cor.medio, cor.medio] : ['#ffffff', '#ffffff', cor.claro, '#ffffff', '#ffffff']);
    /* Contorno claro: a frase continua legível em cima dos desenhos. */
    if (claro) { c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeText(e.frase, L / 2, A - 104); }
    c.fillText(e.frase, L / 2, A - 104); c.restore();
  }

  /* fixa mostra sempre a mesma foto, enquanto ela é ajustada. */
  function pintar(c, t, e, fixa = -1) {
    const [L, A] = medidas(e); t = volta(t);
    const giros = Math.max(1, Math.round(quadros(e) / QUADROS)), tf = volta(t * giros), lugares = caixas(e);
    c.save(); c.setTransform(c.canvas.width / L, 0, 0, c.canvas.height / A, 0, 0); c.globalAlpha = 1;
    c.fillStyle = e.cor.tela; c.fillRect(0, 0, L, A);
    c.save(); P.cenas.LISTA[e.cena][1](c, L, A, tf, e.cor, e.mistura); c.restore();
    if (e.frase) frase(c, e, L, A, tf);
    if (uma(e)) {
      const { i, prox, k } = fixa >= 0 ? { i: fixa, prox: fixa, k: 0 } : vez(e.fotos.length, t), a = lugares[i], b = lugares[prox];
      const iguais = Math.abs(a.l - b.l) < 1 && Math.abs(a.a - b.a) < 1 && e.borda !== 'nenhuma';
      comForca(c, L, A, iguais ? 1 : 1 - k, (d) => quadro(d, e, e.fotos[i], a, tf));
      comForca(c, L, A, k, (d) => quadro(d, e, e.fotos[prox], b, tf));
    } else e.fotos.forEach((f, i) => quadro(c, e, f, lugares[i], tf));
    c.restore();
  }

  /* 1 nos pontos cobertos por foto. */
  function mascara(e, l, a) {
    const tela = document.createElement('canvas'); tela.width = l; tela.height = a;
    const c = tela.getContext('2d'), [L, A] = medidas(e); c.scale(l / L, a / A); c.fillStyle = '#fff';
    for (const b of caixas(e)) { contorno(c, e, b, 0); c.fill(); }
    const d = c.getImageData(0, 0, l, a).data, m = new Uint8Array(l * a);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    return m;
  }

  P.cartao = { pintar, medidas, caixas, contorno, corte, arrumar, vez, uma, quadros, mascara, FORMATOS, RECORTES, BORDAS, VAO, QUADROS, ATRASO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
