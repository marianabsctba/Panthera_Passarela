/* Pinta o cartão inteiro em um instante t do laço. A prévia, o PNG e o GIF usam esta mesma função. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const { metal, suave, volta, TAU } = P.cenas;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif';
  const FORMATOS = { imagem: ['Igual à imagem'], retrato: ['Retrato 4:5', 1080, 1350], quadrado: ['Quadrado', 1080, 1080], stories: ['Stories 9:16', 1080, 1920], paisagem: ['Paisagem 16:9', 1920, 1080] };
  const RECORTES = { original: ['Inteira, sem corte', 0], retrato: ['Retrato', 4 / 5], quadrada: ['Quadrada', 1], paisagem: ['Paisagem', 16 / 9], circulo: ['Círculo', 1] };
  /* [nome, espessura, sobra dos lados, sobra em cima, sobra embaixo] */
  const BORDAS = {
    metal: ['Metálica', 9], branca: ['Branca', 14], fina: ['Linha fina', 5], neon: ['Neon piscando', 9], pisca: ['Pisca-pisca', 8], polaroid: ['Polaroid', 24, 16, 16, 86], filme: ['Filme de cinema', 14, 6, 44, 44],
    tv: ['TV antiga', 30, 22, 30, 66], cracha: ['Crachá balançando', 34, 26, 128, 196], evento: ['Cartão de evento', 20, 16, 20, 300], carta: ['Carta colecionável', 26, 22, 96, 300], certificado: ['Certificado animado', 30, 26, 100, 300], pergaminho: ['Pergaminho que desenrola', 40, 26, 40, 40], pergaminholado: ['Pergaminho que abre para o lado', 40, 40, 26, 26], celular: ['Celular', 20, 12, 12, 12], linux: ['Janela Linux', 14, 8, 62, 76], windows: ['Janela Windows retrô', 14, 8, 66, 80], mac: ['Janela Mac com doca', 14, 8, 62, 122], nenhuma: ['Sem moldura', 0]
  };
  const EFEITOS = { '': 'Nenhum', brilho: 'Brilho passando', holografica: 'Figurinha holográfica', glitch: 'Glitch hacker', varredura: 'Varredura de segurança', verde: 'Visão Matrix', antiga: 'Envelhecida, à luz de vela', tres: '3D com profundidade', barras: '3D saindo das barras', dramatico: 'Zoom dramático', tantan: 'Zoom dramático com TAN TAN TAAAN', zoom: 'Zoom lento', balanco: 'Balancinho', batida: 'Batida de coração' };
  const LETRAS = { brilho: 'Brilho', maquina: 'Letra por letra', pular: 'Pulando', onda: 'Em onda', neon: 'Neon piscando', arcoiris: 'Arco-íris', glitch: 'Glitch hacker', decifrar: 'Decifrando', placa: 'Letras gigantes no morro' };
  const VAO = 48, MARGEM = 72, TEXTO = 130, LADO = 1200, ATRASO = 8, QUADROS = 36, SEGUNDOS = 2, TROCA = 4;

  const uma = (e) => e.modo === 'uma' && e.fotos.length > 1;
  /* Antes e depois: as duas primeiras fotos dividem a mesma moldura. */
  const duas = (e) => e.modo === 'antes' && e.fotos.length > 1;
  /* A pessoa escolhe quantos segundos cada foto fica; a troca dura sempre 4 quadros. */
  const porFoto = (e) => Math.max(TROCA + 2, Math.round((e.segundos || SEGUNDOS) * 100 / ATRASO));
  /* Vídeos e GIFs que decidem a duração. Uma por vez, cada vídeo toca só no tempo dele. */
  const filmes = (e) => [...(uma(e) ? [] : duas(e) ? e.fotos.slice(0, 2) : e.fotos), ...(e.itens || []).map((i) => i.midia)].filter((f) => f?.quadros).map((f) => f.quadros.length);
  const quadros = (e) => Math.max(QUADROS, uma(e) || duas(e) ? (duas(e) ? 2 : e.fotos.length) * porFoto(e) : 0, ...filmes(e).map((n) => n * Math.ceil(QUADROS / n)));
  /* O quadro do vídeo neste instante. O mais curto se repete um número inteiro de vezes. */
  const posicao = (e, m) => { const n = m.quadros.length; return Math.floor((e.agora || 0) * n * Math.max(1, Math.round(quadros(e) / n)) + 1e-6) % n; };
  const indice = (e, f, tz) => (uma(e) ? Math.floor(tz * porFoto(e) + 1e-6) % f.quadros.length : posicao(e, f));
  const tocando = (e, m) => (m.quadros ? m.quadros[posicao(e, m)] : m.img);
  const imagem = (e, f, tz) => (f.quadros ? f.quadros[indice(e, f, tz)] : f.img);
  const sobra = (e) => { const [, , x = 0, c = 0, b = 0] = BORDAS[e.borda] || []; return { x, c, b }; };
  const redonda = (e) => e.recorte === 'circulo' && !sobra(e).x;

  /* Reparte as fotos em linhas e fica com a divisão que deixa a menor foto maior. */
  function arrumar(razoes, l, a, iguais, vx = VAO, vy = VAO) {
    const n = razoes.length; let melhor = null;
    for (let corte = 0; corte < 1 << (n - 1); corte++) {
      const linhas = [[0]];
      for (let i = 1; i < n; i++) if (corte >> (i - 1) & 1) linhas.push([i]); else linhas[linhas.length - 1].push(i);
      let alturas = linhas.map((k) => (l - vx * (k.length - 1)) / k.reduce((s, i) => s + razoes[i], 0));
      if (iguais) alturas = alturas.map(() => Math.min(...alturas));
      const livre = a - vy * (linhas.length - 1), f = Math.min(1, livre / alturas.reduce((s, x) => s + x, 0));
      if (livre <= 0 || Math.min(...alturas) <= 0) continue;
      alturas = alturas.map((x) => x * f);
      const areas = linhas.flatMap((k, j) => k.map((i) => alturas[j] ** 2 * razoes[i])), nota = Math.min(...areas) + .3 * areas.reduce((s, x) => s + x, 0) / n;
      if (!melhor || nota > melhor.nota + 1e-6) melhor = { nota, linhas, alturas };
    }
    const caixas = []; let y = (a - melhor.alturas.reduce((s, x) => s + x, 0) - vy * (melhor.linhas.length - 1)) / 2;
    melhor.linhas.forEach((k, j) => {
      const h = melhor.alturas[j]; let x = (l - h * k.reduce((s, i) => s + razoes[i], 0) - vx * (k.length - 1)) / 2;
      for (const i of k) { caixas[i] = { x, y, l: h * razoes[i], a: h }; x += h * razoes[i] + vx; }
      y += h + vy;
    });
    return caixas;
  }

  /* Fotos arrumadas em uma área de l por a. */
  function dispor(e, l, a) {
    const fixa = RECORTES[e.recorte][1], razoes = e.fotos.map((f) => fixa || Math.min(3.5, Math.max(.3, f.img.width / f.img.height)));
    const { x, c, b } = sobra(e);
    if (duas(e)) { const [b] = arrumar([razoes[0]], l, a, true); return razoes.map(() => ({ ...b })); }
    return uma(e) ? razoes.map((r) => arrumar([r], l, a, true)[0]) : razoes.length ? arrumar(razoes, l, a, !!fixa, VAO + x * 2, VAO + c + b) : [];
  }
  /* Largura e altura do cartão. Igual à imagem: ele abraça as fotos e o fundo fica só nas bordas. */
  function medidas(e) {
    if (e.formato !== 'imagem') return FORMATOS[e.formato].slice(1);
    const l = e.fotos.length ? dispor(e, LADO, LADO) : [{ x: 0, y: 0, l: LADO * .8, a: LADO }];
    const vao = (p, t) => Math.max(...l.map((b) => b[p] + b[t])) - Math.min(...l.map((b) => b[p]));
    const { x, c, b } = sobra(e);
    return [Math.round(vao('x', 'l')) + (MARGEM + x) * 2, Math.round(vao('y', 'a')) + MARGEM * 2 + c + b + (e.frase ? TEXTO : 0)];
  }
  /* Onde cada foto fica no cartão. */
  function caixas(e) {
    const [L, A] = medidas(e), texto = e.frase ? TEXTO : 0;
    const s = sobra(e), alto = A - MARGEM * 2 - texto - s.c - s.b, l = (L - (MARGEM + s.x) * 2) * e.tamanho, a = alto * e.tamanho, x0 = (L - l) / 2, y0 = MARGEM + s.c + (alto - a) / 2;
    /* px e py afastam a foto do lugar de sempre, em partes do cartão. Ela para antes de sair dele ou de tapar a frase. Dividindo a moldura, vale o da primeira. */
    const folga = 18 + (BORDAS[e.borda]?.[1] || 0), prende = (v, de, ate) => Math.max(Math.min(v, Math.max(ate, de)), Math.min(ate, de));
    return dispor(e, l, a).map((c, i) => {
      const f = e.fotos[uma(e) || duas(e) ? 0 : i], x = c.x + x0, y = c.y + y0;
      return { ...c, x: f.px ? prende(x + f.px * L, Math.min(x, folga + s.x), Math.max(x, L - folga - s.x - c.l)) : x, y: f.py ? prende(y + f.py * A, Math.min(y, folga + s.c), Math.max(y, A - texto - folga - s.b - c.a)) : y };
    });
  }

  /* Pedaço da imagem que aparece na caixa. */
  function corte(f, b) {
    const escala = Math.max(b.l / f.img.width, b.a / f.img.height) * f.zoom, l = b.l / escala, a = b.a / escala;
    return { escala, l, a, sobraX: Math.max(0, f.img.width - l), sobraY: Math.max(0, f.img.height - a) };
  }

  function contorno(c, e, b, folga) {
    c.beginPath();
    if (redonda(e)) c.arc(b.x + b.l / 2, b.y + b.a / 2, b.l / 2 + folga, 0, TAU);
    else c.roundRect(b.x - folga, b.y - folga, b.l + folga * 2, b.a + folga * 2, (/^(polaroid|filme|carta|certificado|pergaminho|pergaminholado|linux|windows|mac)$/.test(e.borda) ? 4 : Math.min(36, b.l * .08, b.a * .08)) + folga);
  }
  /* Pontos espaçados por igual em volta da foto, para as lâmpadas. */
  function volteio(e, b, folga, passo) {
    if (redonda(e)) { const r = b.l / 2 + folga, n = Math.max(8, Math.round(TAU * r / passo / 4) * 4); return Array.from({ length: n }, (_, i) => [b.x + b.l / 2 + r * Math.cos(i * TAU / n), b.y + b.a / 2 + r * Math.sin(i * TAU / n)]); }
    const x = b.x - folga, y = b.y - folga, l = b.l + folga * 2, a = b.a + folga * 2, n = Math.max(8, Math.round((l + a) * 2 / passo / 4) * 4), r = Math.min(36, b.l * .08, b.a * .08) + folga;
    return Array.from({ length: n }, (_, i) => {
      let d = i * (l + a) * 2 / n, p = d < l ? [d, 0] : (d -= l) < a ? [l, d] : (d -= a) < l ? [l - d, a] : [0, a - (d - l)];
      const cx = Math.min(l - r, Math.max(r, p[0])), cy = Math.min(a - r, Math.max(r, p[1])), dx = p[0] - cx, dy = p[1] - cy, h = Math.hypot(dx, dy);
      if (dx && dy) p = [cx + dx / h * r, cy + dy / h * r]; return [x + p[0], y + p[1]];
    });
  }
  /* ---------- glitch: a imagem falha em três momentos e volta ao normal ---------- */
  const falha = (t) => (t > .1 && t < .22) || (t > .5 && t < .56) || (t > .76 && t < .88);
  let canais = new WeakMap(), pedaco;
  function separar(img, passageira) {
    if (canais.has(img)) return canais.get(img);
    /* De vídeo, guarda só o último quadro. */
    if (passageira) canais = new WeakMap();
    const k = Math.min(1, 1100 / Math.max(img.width, img.height)), l = Math.max(1, Math.round(img.width * k)), a = Math.max(1, Math.round(img.height * k));
    const par = ['#ff0000', '#00ffff'].map((cor) => { const m = document.createElement('canvas'), c = m.getContext('2d'); m.width = l; m.height = a; c.drawImage(img, 0, 0, l, a); c.globalCompositeOperation = 'multiply'; c.fillStyle = cor; c.fillRect(0, 0, l, a); c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0, l, a); return m; });
    canais.set(img, { par, k }); return canais.get(img);
  }
  function foto(c, e, t, img, sx, sy, sl, sa, x, y, l, a, passageira) {
    if (e.efeito !== 'glitch' || !falha(t) || e.inteiro) return c.drawImage(img, sx, sy, sl, sa, x, y, l, a);
    const { par: [r, z], k } = separar(img, passageira), q = Math.floor(t * 18), sorte = P.cenas.sorte; if (!pedaco) pedaco = document.createElement('canvas'); pedaco.width = Math.ceil(l) + 160; pedaco.height = Math.ceil(a); const d = pedaco.getContext('2d');
    for (let i = 0, p = 0; p < 1; i++) {
      const h = Math.min(1 - p, .03 + sorte(q * 13 + i) * .13), forte = sorte(q * 29 + i * 3) > .55, dx = 80 + (forte ? (sorte(q * 7 + i) - .5) * 120 : 0), racha = 6 + (forte ? 20 : 6) * sorte(q + i * 5);
      d.globalCompositeOperation = 'source-over'; d.drawImage(z, sx * k, (sy + p * sa) * k, sl * k, h * sa * k, dx + racha, p * a, l, h * a + 1); d.globalCompositeOperation = 'lighter'; d.drawImage(r, sx * k, (sy + p * sa) * k, sl * k, h * sa * k, dx - racha, p * a, l, h * a + 1); p += h;
    }
    c.drawImage(pedaco, x - 80, y);
    c.save(); for (let i = 0; i < 5; i++) { c.globalAlpha = .75; c.fillStyle = [e.cor.base, '#00ffff', '#ff0055', '#ffffff'][i % 4]; c.fillRect(x + sorte(q * 3 + i) * l * .8, y + sorte(q * 5 + i * 7) * a, l * (.05 + .2 * sorte(q + i)), 5 + 11 * sorte(i + q * 2)); } c.restore();
  }
  function linhaDeVarredura(c, e, b, t) {
    const y = b.y + b.a * (.5 - .5 * Math.cos(TAU * t)), desce = Math.sin(TAU * t) >= 0 ? -1 : 1, cor = e.cor, g = c.createLinearGradient(0, y, 0, y + desce * b.a * .2); g.addColorStop(0, cor.base + '99'); g.addColorStop(1, cor.base + '00'); c.fillStyle = g; c.fillRect(b.x, Math.min(y, y + desce * b.a * .2), b.l, b.a * .2);
    c.shadowColor = cor.base; c.shadowBlur = 24; c.fillStyle = cor.luz; c.fillRect(b.x, y - 3, b.l, 6); c.shadowBlur = 8; c.strokeStyle = cor.claro; c.lineWidth = 7; const m = Math.min(b.l, b.a), f = m * (.1 + .012 * Math.sin(TAU * t * 2)), w = m * .12;
    for (const [px, py, sx, sy] of [[b.x + f, b.y + f, 1, 1], [b.x + b.l - f, b.y + f, -1, 1], [b.x + f, b.y + b.a - f, 1, -1], [b.x + b.l - f, b.y + b.a - f, -1, -1]]) { c.beginPath(); c.moveTo(px + sx * w, py); c.lineTo(px, py); c.lineTo(px, py + sy * w); c.stroke(); }
  }
  /* ---------- crachá ---------- */
  function caberEm(c, s, tam, largura, peso) { do { c.font = `${peso} ${tam}px ${FONTE}`; tam -= 2; } while (c.measureText(s).width > largura && tam > 14); }
  function cracha(c, e, b, x, y, l, a, t) {
    const cor = e.cor, m = x + l / 2, d = { empresa: 'PANTHERA SEC', nome: 'Seu nome', cargo: 'Segurança da informação', ...e.cracha }, tinta = cor.sobreBase;
    c.save(); c.shadowColor = 'transparent'; c.lineWidth = 26; c.strokeStyle = cor.base; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(m + k * 78, y - 110); c.lineTo(m + k * 6, y - 8); c.stroke(); } c.restore();
    caixote(c, x, y, l, a, 34, '#fbf9fb'); c.shadowColor = 'transparent'; c.save(); c.clip(); c.fillStyle = metal(c, x, 0, x + l, 0, t, [cor.base, cor.vivo, cor.base]); c.fillRect(x, y, l, 104); c.fillStyle = cor.base; c.fillRect(x, y + a - 16, l, 16); c.restore();
    caixote(c, m - 48, y + 14, 96, 16, 8, '#1a1118'); caixote(c, m - 15, y - 22, 30, 46, 8, '#b9b3b8'); caixote(c, m - 8, y - 12, 16, 26, 5, '#7d767c');
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tinta; caberEm(c, d.empresa, 40, l - 60, 800); c.fillText(d.empresa, m, y + 68);
    const by = b.y + b.a; c.fillStyle = '#1a1118'; caberEm(c, d.nome, 62, l - 60, 800); c.fillText(d.nome, m, by + 54); c.fillStyle = cor.medio; caberEm(c, d.cargo, 34, l - 60, 600); c.fillText(d.cargo, m, by + 102);
    c.fillStyle = '#1a1118'; const larg = Math.min(330, l * .6); for (let i = 0, p = 0; p < larg; i++) { const w = 3 + Math.floor(P.cenas.sorte(i + 5) * 3) * 3; c.fillRect(m - larg / 2 + p, by + 130, Math.min(w, larg - p), 38); p += w + 3 + Math.floor(P.cenas.sorte(i + 60) * 2) * 3; }
  }
  /* ---------- cartão de evento: a foto em cima e o ingresso embaixo ---------- */
  const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  /* Aceita 15/03, 15/03/2027 e 15 a 17/03. Outro texto aparece como foi escrito. */
  function dataDoEvento(s) { const r = /^\s*(.{1,12}?)\s*\/\s*(\d{1,2})(?:\s*\/\s*\d{2,4})?\s*$/.exec(s), m = r && MESES[r[2] - 1]; return m ? [r[1], m] : [s, '']; }
  function emDuas(c, s, largura, tam) {
    for (; ; tam -= 2) {
      c.font = `800 ${tam}px ${FONTE}`; const l = ['']; for (const p of s.split(/\s+/)) { const junto = (l.at(-1) + ' ' + p).trim(); if (l.at(-1) && c.measureText(junto).width > largura) l.push(p); else l[l.length - 1] = junto; }
      if (tam <= 16 || (l.length < 3 && l.every((x) => c.measureText(x).width <= largura))) return { l: l.slice(0, 2), tam };
    }
  }
  function ingresso(c, e, b, x, y, l, a, t) {
    const cor = e.cor, d = { nome: 'Nome do evento', data: '15/03', hora: '19h', local: 'Cidade ou on-line', papel: 'EU VOU!', ...e.evento }, by = b.y + b.a, corte = by + 196, r = 17;
    /* Os dois furos do ingresso deixam ver o fundo. */
    c.fillStyle = '#fbf9fb'; c.beginPath(); c.roundRect(x, y, l, a, 34); c.fill(); c.shadowColor = 'transparent';
    c.save(); c.beginPath(); c.roundRect(x, y, l, a, 34); c.clip(); c.fillStyle = metal(c, x, 0, x + l, 0, t, [cor.base, cor.vivo, cor.base]); c.fillRect(x, corte, l, y + a - corte); c.restore();
    for (const px of [x, x + l]) { c.fillStyle = cor.tela; c.beginPath(); c.arc(px, corte, r, px === x ? -Math.PI / 2 : Math.PI / 2, px === x ? Math.PI / 2 : Math.PI * 1.5); c.fill(); }
    c.save(); c.setLineDash([12, 11]); c.lineWidth = 4; c.strokeStyle = '#fbf9fb'; c.beginPath(); c.moveTo(x + r + 10, corte); c.lineTo(x + l - r - 10, corte); c.stroke(); c.restore();
    const [dia, mes] = dataDoEvento(d.data), w = Math.min(156, l * .27), px = x + Math.min(30, l * .05), py = by + 26, alto = 144; caixote(c, px, py, w, alto, 20, cor.base);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor.sobreBase; caberEm(c, dia, mes ? 84 : 56, w - 20, 800); c.fillText(dia, px + w / 2, py + (mes ? 58 : 74)); if (mes) { caberEm(c, mes, 40, w - 20, 800); c.fillText(mes, px + w / 2, py + 116); }
    const tx = px + w + Math.min(28, l * .04), larg = x + l - Math.min(30, l * .05) - tx, onde = [d.hora, d.local].filter(Boolean).join(' · '), n = emDuas(c, d.nome, larg, 60), vao = 10; caberEm(c, onde, 38, larg, 600); const alturaNome = n.l.length * n.tam * 1.1, topo = py + (alto - alturaNome - vao - 38) / 2;
    c.textAlign = 'left'; c.fillStyle = cor.medio; c.fillText(onde, tx, topo + alturaNome + vao + 19, larg); c.fillStyle = '#1a1118'; c.font = `800 ${n.tam}px ${FONTE}`; n.l.forEach((s, i) => c.fillText(s, tx, topo + (i + .5) * n.tam * 1.1, larg));
    c.textAlign = 'center'; c.fillStyle = cor.sobreBase; caberEm(c, d.papel, 60, l - 90, 800); c.fillText(d.papel, x + l / 2, (corte + y + a) / 2 + 3);
  }
  const caixote = (c, x, y, l, a, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, l, a, r); c.fill(); };
  const apagado = (t) => (t > .12 && t < .16) || (t > .2 && t < .23) || (t > .62 && t < .65);
  function moldura(c, e, b, t, f) {
    const cor = e.cor, borda = BORDAS[e.borda][1], claro = P.cenas.claro(e.cena, e.mistura); if (!borda) return;
    if (P.pergaminho?.eh(e.borda)) return P.pergaminho.moldura(c, e.borda, b, t, e.inteiro);
    const { x: sx, c: sc, b: sb } = sobra(e);
    c.save();
    if (sx) {
      const x = b.x - borda, y = b.y - borda - (sc > 40 ? sc - borda : 0), l = b.l + borda * 2, topo = b.y - y, base = { polaroid: 92, filme: 44, tv: 74, celular: 20, cracha: 196, evento: 300, carta: 300, certificado: 300, linux: 72, windows: 76, mac: 118 }[e.borda], a = topo + b.a + base;
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 8;
      if (/^(linux|windows|mac)$/.test(e.borda)) P.ciber.janela(c, e.borda, b, x, y, l, a, t, cor, e.inteiro);
      if (e.borda === 'carta') P.social.carta(c, b, x, y, l, a, t, cor, e.carta, e.inteiro);
      if (e.borda === 'certificado') P.certificado.pintar(c, b, x, y, l, a, t, cor, e.certificado, f?.cert || (!f || f === e.fotos[0] ? e.certSolto : null) || (e.fotos.some((x) => x.cert) ? {} : null), e.inteiro);
      if (e.borda === 'cracha') cracha(c, e, b, x, y, l, a, t);
      if (e.borda === 'evento') ingresso(c, e, b, x, y, l, a, t);
      if (e.borda === 'polaroid') caixote(c, x, y, l, a, 8, '#fbf8f4');
      if (e.borda === 'filme') {
        caixote(c, x, y, l, a, 6, '#0c0a0d'); c.shadowColor = 'transparent'; c.beginPath(); c.rect(x, y, l, a); c.clip();
        const n = Math.round(l / 46), p = l / n; for (let i = -1; i <= n; i++) for (const yy of [y + 11, y + a - 33]) caixote(c, x + (i + t + .25) * p, yy, p * .5, 22, 5, '#f4eef2');
      }
      if (e.borda === 'tv') {
        c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#cfc6cb'; const m = b.x + b.l / 2; c.beginPath(); c.moveTo(m - 70, y - 48); c.lineTo(m, y + 4); c.lineTo(m + 86, y - 40); c.stroke();
        const g = c.createLinearGradient(0, y, 0, y + a); g.addColorStop(0, '#8a5a3b'); g.addColorStop(1, '#5a3622'); caixote(c, x, y, l, a, 40, g); c.shadowColor = 'transparent';
        const yy = b.y + b.a + 38; for (const [i, k] of [[0, .1], [1, .6]]) { const xx = b.x + b.l - 40 - i * 62; caixote(c, xx - 20, yy - 20, 40, 40, 20, '#2b1910'); c.strokeStyle = '#f0d9b5'; c.lineWidth = 5; const q = k * TAU + .5 * Math.sin(TAU * t); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 13 * Math.cos(q), yy + 13 * Math.sin(q)); c.stroke(); }
        for (let i = 0; i < 6; i++) caixote(c, b.x + 20 + i * 20, yy - 16, 8, 32, 4, '#2b1910');
      }
      if (e.borda === 'celular') { const r = Math.min(36, b.l * .08, b.a * .08) + 20; caixote(c, x + l - 2, b.y + b.a * .22, 9, Math.min(110, b.a * .16), 4, '#5b555a'); caixote(c, x, y, l, a, r, '#0b0a0c'); c.shadowColor = 'transparent'; c.lineWidth = 4; c.strokeStyle = '#8d868c'; c.stroke(); }
    } else if (e.borda === 'neon') {
      const fraco = apagado(t); c.globalAlpha *= fraco ? .35 : 1; contorno(c, e, b, borda); c.lineJoin = 'round'; c.shadowColor = cor.base; c.shadowBlur = fraco ? 0 : 46; c.strokeStyle = cor.base; c.lineWidth = 16; c.stroke(); if (!fraco) c.stroke();
      c.shadowBlur = 0; c.strokeStyle = cor.luz; c.lineWidth = 6; c.stroke();
    } else if (e.borda === 'pisca') {
      contorno(c, e, b, borda + 6); c.strokeStyle = '#14532d'; c.lineWidth = 7; c.stroke();
      volteio(e, b, borda + 6, 58).forEach(([x, y], i) => { const k = P.enfeites.FESTA[i % 4], aceso = .5 + .5 * Math.sin(TAU * (t * 2 + i % 2 / 2)) > .4; c.shadowColor = k; c.shadowBlur = aceso ? 28 : 0; c.globalAlpha = 1; c.fillStyle = k; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); c.shadowBlur = 0; if (!aceso) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); } else { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x - 3, y - 3, 4, 0, TAU); c.fill(); } });
    } else {
      /* Em fundo claro, brilho branco e curto: o colorido encobriria os desenhos. */
      c.shadowColor = claro ? (e.borda === 'metal' ? '#ffffff' : 'rgba(0,0,0,.3)') : e.borda === 'metal' ? cor.base : 'rgba(0,0,0,.6)'; c.shadowBlur = claro ? 20 : 56; c.fillStyle = cor.tela; contorno(c, e, b, borda); c.fill(); c.shadowBlur = 0;
      if (e.borda === 'metal') {
        const giro = c.createConicGradient(t * TAU, b.x + b.l / 2, b.y + b.a / 2);
        [cor.medio, cor.base, cor.luz, cor.claro, cor.medio, cor.luz, cor.base, cor.medio].forEach((k, i, l) => giro.addColorStop(i / (l.length - 1), k)); c.fillStyle = giro;
      } else c.fillStyle = '#ffffff';
      contorno(c, e, b, borda); c.fill();
    }
    c.restore();
  }
  const FUNDOS = { original: 'Original', sem: 'Sem fundo', sai: 'Saindo da moldura', figurinha: 'Figurinha com contorno' };
  const salta = (f) => !!f?.corte && (f.fundo === 'sai' || f.fundo === 'figurinha');
  /* ---------- zoom dramático: três trancos para a frente e a volta ---------- */
  const TRANCOS = [[.44, .35], [.56, .4], [.68, .6]], FIM = .93, ehDrama = (e) => (e.efeito === 'dramatico' || e.efeito === 'tantan') && !e.inteiro;
  const tranco = (t) => 1 + TRANCOS.reduce((s, [q, d]) => s + (t > q ? d * (suave((t - q) / .04) + .2 * Math.sin(Math.PI * Math.min(1, (t - q) / .1))) : 0), 0) * (1 - suave((t - FIM) / (1 - FIM)));
  /* O zoom vai nos óculos, quando a foto tem; senão, no meio, um pouco acima do centro. */
  function lente(c, e, f, b, t) {
    if (!ehDrama(e)) return; const [L, A] = medidas(e), l = (e.itens || []).filter((i) => i.tipo === 'oculos' && donos(e, i, f, b)).map((i) => vestido(e, i, f, b, t)).filter(Boolean); let z = tranco(t), x = b.x + b.l / 2, y = b.y + b.a * .4;
    if (l.length) { const xs = l.map((i) => i.x * L), ys = l.map((i) => i.y * A); x = (Math.min(...xs) + Math.max(...xs)) / 2; y = (Math.min(...ys) + Math.max(...ys)) / 2; }
    /* Em grupo, o zoom para antes de cortar alguém. */
    if (l.length > 1) { const meia = Math.max(...l.map((i) => Math.abs(i.x * L - x) + P.enfeites.OCULOS.w * i.tam * Math.min(L, A) / 2400)), cabe = Math.max(1.12, Math.min(x - b.x, b.x + b.l - x) / meia); z = 1 + (z - 1) * Math.min(1, (cabe - 1) / 1.35); }
    c.translate(x, y); c.scale(z, z); c.translate(-x, -y);
  }
  /* ---------- 3D: a pessoa e o fundo dela se movem separados ---------- */
  const eh3d = (e, f) => (e.efeito === 'tres' || e.efeito === 'barras') && !!f?.corte && !f.quadros;
  /* Quanto a pessoa já saiu das barras: 0 atrás, 1 na frente. */
  const saida = (e, t) => (e.inteiro ? 1 : suave((t - .2) / .3) * (1 - suave((t - .84) / .14)));
  const naFrente = (e, t) => (e.inteiro ? 1 : suave((t - .22) / .1) * (1 - suave((t - .88) / .1)));
  /* Lados em que a pessoa já vem cortada pela foto: ali ela não pode passar da moldura. */
  function cortada(f, b) {
    const { onde: o } = f.corte; if (salta(f)) return { esq: o.x < .004, dir: o.x + o.l > .996, topo: o.y < .004 };
    const k = corte(f, b), w = f.img.width, h = f.img.height, x = k.sobraX * f.fx, y = k.sobraY * f.fy, d = w * .004; return { esq: o.x * w <= x + d, dir: (o.x + o.l) * w >= x + k.l - d, topo: o.y * h <= y + d };
  }
  function corpoEm(e, f, b) { const { onde: o } = f.corte, p = noCartao(e, f, b, o.x, o.y), q = noCartao(e, f, b, o.x + o.l, o.y + o.a), x0 = Math.max(b.x, p.x), x1 = Math.min(b.x + b.l, q.x); return { x0, x1, meio: (x0 + x1) / 2, topo: salta(f) ? p.y : Math.max(b.y, p.y), base: b.y + b.a }; }
  /* Movimento da pessoa. No das barras, a cabeça para um pouco acima da moldura e não sai do cartão. */
  function passo(c, e, f, b, t, tz) {
    const base = b.y + b.a;
    if (e.efeito === 'tres') { const s = e.inteiro ? 0 : Math.sin(TAU * t), q = e.inteiro ? 0 : Math.cos(TAU * t), z = 1.085 + .02 * q, x = b.x + b.l / 2; c.translate(x + b.l * .03 * s, base); c.scale(z, z); c.translate(-x, -base); return; }
    const p = corpoEm(e, f, b), k = cortada(f, b), v = saida(e, tz), alto = b.y - (k.topo ? 0 : 56), livre = Math.min(k.esq ? 9 : (p.meio - b.x + 56) / (p.meio - p.x0), k.dir ? 9 : (b.x + b.l + 56 - p.meio) / (p.x1 - p.meio));
    const cheio = Math.max(1.08, Math.min(1.5, livre, Math.max(1.16, (base - alto) / Math.max(1, base - p.topo)))), z = 1 + (cheio - 1) * v, desce = k.topo ? 0 : Math.max(0, alto - (base - (base - p.topo) * cheio)) * v;
    c.translate(p.meio, base + desce); c.scale(z, z); c.translate(-p.meio, -base);
  }
  function corpo(c, e, f, b, t, tz) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.imageSmoothingQuality = 'high'; passo(c, e, f, b, t, tz);
    if (salta(f)) { const { img, s, x, y } = solto(e, f, b); c.drawImage(img, x, y, img.width * s, img.height * s); } else { const k = corte(f, b); c.drawImage(f.corte.solta, k.sobraX * f.fx, k.sobraY * f.fy, k.l, k.a, b.x, b.y, b.l, b.a); }
    c.restore();
  }
  /* O que fica dentro da moldura no 3D. */
  function dentro(c, e, f, b, t, tz) {
    if (f.fundo === 'original') {
      const s = e.efeito === 'tres' && !e.inteiro ? Math.sin(TAU * t) : 0, z = e.efeito === 'tres' ? 1.07 - .01 * (e.inteiro ? 0 : Math.cos(TAU * t)) : 1, k = corte(f, b), r = f.corte.fundo.width / f.img.width, x = b.x + b.l / 2, y = b.y + b.a / 2;
      c.save(); c.imageSmoothingQuality = 'high'; c.translate(x - b.l * .025 * s, y); c.scale(z, z); c.translate(-x, -y); c.drawImage(f.corte.fundo, k.sobraX * f.fx * r, k.sobraY * f.fy * r, k.l * r, k.a * r, b.x, b.y, b.l, b.a); c.restore();
    }
    if (e.efeito === 'tres') { if (!salta(f)) corpo(c, e, f, b, t, tz); return; }
    corpo(c, e, f, b, t, tz); const p = corpoEm(e, f, b), g = Math.max(10, b.l * .024), d = Math.max(b.l * .1, (p.x1 - p.x0) * .27); c.fillStyle = '#ffffff';
    for (const lado of [-1, 1]) c.fillRect(Math.min(b.x + b.l * .92, Math.max(b.x + b.l * .08, p.meio + lado * d)) - g / 2, b.y, g, b.a);
  }
  /* A pessoa por cima das barras e da moldura; embaixo ela continua presa na foto. */
  function sair(c, e, f, b, t, tz) {
    const forca = naFrente(e, tz); if (forca <= 0) return; const k = cortada(f, b), x0 = k.esq ? b.x : b.x - 400, x1 = k.dir ? b.x + b.l : b.x + b.l + 400, y0 = k.topo ? b.y : b.y - 2000, baixo = redonda(e) ? b.a / 2 : 40;
    c.save(); contorno(c, e, b, 0); if (!(k.topo && redonda(e))) { const y = k.topo ? b.y + 40 : y0; c.rect(x0, y, x1 - x0, b.y + b.a - baixo - y); } c.clip(); c.globalAlpha *= forca; corpo(c, e, f, b, t, tz); c.restore();
  }
  /* Óculos têm uma foto. Sem ela, valem para a foto que está embaixo deles. */
  function donos(e, i, f, b) { if (i.foto) return i.foto === f; const [L, A] = medidas(e), x = i.x * L, y = i.y * A; return x >= b.x && x <= b.x + b.l && y >= b.y && y <= b.y + b.a; }
  /* Leva os óculos para um rosto r da foto. O desvio é o ajuste feito à mão, medido em larguras dos óculos. */
  function noRosto(e, f, b, r, desvio) {
    const [L, A] = medidas(e), p = noCartao(e, f, b, r.x, r.y), largura = r.l * f.img.width * p.s, { dx = 0, dy = 0, tam = 1, giro = 0 } = desvio || {};
    return { x: (p.x + dx * largura) / L, y: (p.y + dy * largura) / A, tam: Math.min(3, Math.max(.08, largura * tam / (P.enfeites.OCULOS.w * Math.min(L, A) / 1200))), giro: r.giro + giro, base: { x: p.x, y: p.y, largura } };
  }
  /* Os óculos no quadro do vídeo que está na tela; null quando o rosto não aparece. */
  function vestido(e, i, f, b, tz) {
    if (!i.trilha || !i.auto || !f?.quadros) return i; const r = i.trilha[indice(e, f, tz)]; return r ? { ...i, ...noRosto(e, f, b, r, i.desvio), livre: true } : null;
  }
  /* O mesmo, para quem está fora do desenho e só sabe a hora. */
  function vestidoEm(e, i, t, fixa = -1) {
    const n = e.fotos.indexOf(i.foto); if (n < 0) return i; t = volta(t); const sozinha = uma(e) && fixa < 0; if ((fixa >= 0 && fixa !== n) || (sozinha && vez(e.fotos.length, t).i !== n)) return null;
    return vestido({ ...e, agora: t }, i, e.fotos[n], caixas(e)[n], sozinha ? t * e.fotos.length - n : volta(t * Math.max(1, Math.round(quadros(e) / QUADROS))));
  }
  /* Em vídeo longo, os óculos descem uma vez só, em pouco mais de um segundo. */
  function queda(e, f, t) {
    if (!f?.quadros || uma(e)) return t; const { POUSO, SAIDA } = P.enfeites, dura = quadros(e) * ATRASO / 100, a = Math.min(POUSO, 1.2 / dura), b = Math.max(SAIDA, 1 - .3 / dura), q = e.agora;
    return q < a ? q / a * POUSO : q < b ? POUSO + (q - a) / (b - a) * (SAIDA - POUSO) : SAIDA + (q - b) / (1 - b) * (1 - SAIDA);
  }
  /* Movimento da moldura inteira. */
  function mover(c, e, b, t) {
    const mx = b.x + b.l / 2, my = b.y + b.a / 2;
    if (e.efeito === 'balanco' || e.efeito === 'batida') { c.translate(mx, my); if (e.efeito === 'balanco') c.rotate(.022 * Math.sin(TAU * t)); else { const p = Math.max(0, Math.sin(TAU * t * 2)) ** 6 + .6 * Math.max(0, Math.sin(TAU * t * 2 - 1.1)) ** 6; c.scale(1 + .025 * p, 1 + .025 * p); } c.translate(-mx, -my); }
    if (e.borda === 'cracha') { const py = b.y - 230; c.translate(mx, py); c.rotate(.026 * Math.sin(TAU * t)); c.translate(-mx, -py); }
  }
  const lento = (t) => 1.06 - .06 * Math.cos(TAU * t);
  /* Os óculos acompanham tudo o que mexe na foto. */
  function vestir(c, e, i, f, b, tf, t, L, A) {
    if (f) i = vestido(e, i, f, b, t); if (!i) return; c.save();
    if (f) { mover(c, e, b, tf); if (P.pergaminho?.eh(e.borda)) P.pergaminho.prender(c, e.borda, b, tf, e.inteiro, true); lente(c, e, f, b, t); if (eh3d(e, f)) passo(c, e, f, b, tf, t); if (e.efeito === 'zoom' && !salta(f)) { const z = lento(tf), x = b.x + b.l * f.fx, y = b.y + b.a * f.fy; c.translate(x, y); c.scale(z, z); c.translate(-x, -y); } }
    /* Rosto cortado pela moldura corta os óculos também; por cima eles podem chegar. */
    if (i.livre) { c.beginPath(); const alem = salta(f) ? 400 : 0; c.rect(b.x - alem, -A, b.l + alem * 2, A + b.y + b.a); c.clip(); }
    P.enfeites.item(c, i, L, A, queda(e, f, t), e.inteiro || i.firme); c.restore();
  }
  function solto(e, f, b) {
    const { onde } = f.corte, img = f.quadros ? null : f.fundo === 'sai' ? f.corte.solta : f.corte.contorno, larg = f.img.width, alt = f.img.height, px = onde.l * larg, py = onde.a * alt, alto = b.a + (e.borda === 'cracha' ? 0 : sobra(e).c + 56), s = Math.min(alto / py, (b.l + 70) / px) * f.zoom;
    return { img, s, larg, alt, x: b.x + b.l / 2 + (f.fx - .5) * b.l * .6 - (onde.x * larg + px / 2) * s, y: b.y + b.a - (onde.y * alt + py) * s };
  }
  /* Leva um ponto da foto, de 0 a 1, para o cartão. */
  function noCartao(e, f, b, x, y) {
    if (salta(f)) { const p = solto(e, f, b); return { x: p.x + x * p.larg * p.s, y: p.y + y * p.alt * p.s, s: p.s }; }
    const k = corte(f, b); return { x: b.x + (x * f.img.width - k.sobraX * f.fx) * k.escala, y: b.y + (y * f.img.height - k.sobraY * f.fy) * k.escala, s: k.escala };
  }
  /* Contorno branco de um quadro de vídeo, feito na hora para não ocupar memória com todos. */
  let ultimoContorno = {};
  function contornar(solta, onde) {
    if (ultimoContorno.solta === solta) return ultimoContorno.pronto; const nova = () => { const m = document.createElement('canvas'); m.width = solta.width; m.height = solta.height; return m; }, branca = nova(), a = branca.getContext('2d'), pronto = nova(), d = pronto.getContext('2d'), g = Math.max(solta.width * onde.l, solta.height * onde.a) * .012;
    a.drawImage(solta, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#ffffff'; a.fillRect(0, 0, solta.width, solta.height); for (let i = 0; i < 24; i++) d.drawImage(branca, Math.cos(i * TAU / 24) * g, Math.sin(i * TAU / 24) * g); d.drawImage(solta, 0, 0); ultimoContorno = { solta, pronto }; return pronto;
  }
  /* A pessoa sem fundo neste instante; null quando ela não está no quadro. */
  function pessoa(e, f, tz) { if (!f.quadros) return salta(f) ? solto(e, f, { x: 0, y: 0, l: 1, a: 1 }).img : f.corte.solta; const s = f.corte.soltas[indice(e, f, tz)]; return s && f.fundo === 'figurinha' ? contornar(s, f.corte.onde) : s; }
  /* Deforma a imagem antes de desenhar. Enquanto o rosto é procurado, ela aparece normal; se não houver rosto, a careta vai para o meio. */
  function careta(e, f, img, tz, desenhar) {
    let l = e.careta && P.careta ? (f.quadros ? f.seguido === f.quadros && f.trilhas : f.rostos) : null; if (e.careta && P.careta && !P.careta.NOMES[e.careta][2]) l = [];
    if (l) img = P.careta.pintar(img, e.careta, !l.length ? [P.careta.PADRAO] : f.quadros ? l.map((x) => x[indice(e, f, tz)]) : l, volta(tz), e.forca, e.inteiro);
    /* A tela da careta é sempre a mesma: o glitch não pode reaproveitar a anterior. */
    if (l) canais.delete(img); desenhar(img, img.width / f.img.width);
  }
  /* A pessoa pisa na base da moldura e a cabeça passa da borda de cima. */
  function pular(c, e, f, b, t, tz) {
    const { s, x, y, larg, alt } = solto(e, f, b), img = pessoa(e, f, tz); if (!img) return;
    c.save(); c.beginPath(); c.rect(b.x - 400, b.y - 2000, b.l + 800, 2000 + b.a); c.clip(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 22; c.imageSmoothingQuality = 'high'; lente(c, e, f, b, tz); if (eh3d(e, f)) passo(c, e, f, b, t, tz); careta(e, f, img, tz, (img) => foto(c, e, t, img, 0, 0, img.width, img.height, x, y, larg * s, alt * s, !!f.quadros || !!e.careta)); c.restore();
  }
  let cenario;
  function quadro(c, e, f, b, t, tz = t) {
    const cor = e.cor, mx = b.x + b.l / 2, my = b.y + b.a / 2; c.save();
    mover(c, e, b, t);
    /* No pisca-pisca e no neon, a luz fica por cima da beirada da foto. */
    const porCima = e.borda === 'pisca' || e.borda === 'neon'; if (!porCima) moldura(c, e, b, t, f); const rola = P.pergaminho?.eh(e.borda); if (rola) { c.save(); P.pergaminho.prender(c, e.borda, b, t, e.inteiro, salta(f)); }
    c.save(); contorno(c, e, b, 0); c.clip();
    if (BORDAS[e.borda][1]) { c.fillStyle = cor.escuro; c.fillRect(b.x, b.y, b.l, b.a); }
    const semFundo = f?.corte && f.fundo !== 'original'; if (semFundo) c.drawImage(cenario, 0, 0);
    if (f) {
      const k = corte(e.efeito === 'zoom' ? { ...f, zoom: f.zoom * lento(t) } : f, b); c.imageSmoothingQuality = 'high'; c.save(); lente(c, e, f, b, tz); if (eh3d(e, f)) dentro(c, e, f, b, t, tz); else if (!salta(f)) { const img = semFundo ? pessoa(e, f, tz) : imagem(e, f, tz), r = img ? img.width / f.img.width : 1; if (img) careta(e, f, img, tz, (img, r) => foto(c, e, t, img, k.sobraX * f.fx * r, k.sobraY * f.fy * r, k.l * r, k.a * r, b.x, b.y, b.l, b.a, !!f.quadros || !!e.careta)); } c.restore();
      if (ehDrama(e)) { const g = c.createRadialGradient(mx, my, Math.min(b.l, b.a) * .3, mx, my, Math.hypot(b.l, b.a) / 2); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#000000'); c.save(); c.globalAlpha *= Math.min(.7, (tranco(tz) - 1) * .55); c.fillStyle = g; c.fillRect(b.x, b.y, b.l, b.a); c.restore(); }
      if (e.efeito === 'verde') { c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = cor.base; c.fillRect(b.x, b.y, b.l, b.a); c.globalCompositeOperation = 'multiply'; c.fillStyle = cor.claro; c.fillRect(b.x, b.y, b.l, b.a); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < b.a; y += 7) c.fillRect(b.x, b.y + y, b.l, 3); c.restore(); }
      if (e.efeito === 'antiga') P.pergaminho.envelhecer(c, b, t, e.inteiro);
      if (e.efeito === 'varredura') { c.save(); linhaDeVarredura(c, e, b, t); c.restore(); }
      if (e.efeito === 'brilho') { const p = b.x - b.l * .7 + (b.l * 2.4) * suave(t / .6), g = c.createLinearGradient(p, b.y, p + b.l * .32, b.y + b.l * .16); g.addColorStop(0, '#ffffff00'); g.addColorStop(.5, '#ffffffa0'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(b.x, b.y, b.l, b.a); }
      if (e.efeito === 'holografica') { c.globalCompositeOperation = 'overlay'; c.globalAlpha *= .6; c.fillStyle = metal(c, b.x, b.y, b.x + b.l, b.y + b.a, t, ['#ff5fa8', '#ffe66b', '#6bffb8', '#5fb8ff', '#c77bff', '#ff5fa8']); c.fillRect(b.x, b.y, b.l, b.a); }
    }
    if (e.borda === 'tv') { c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < b.a; y += 8) c.fillRect(b.x, b.y + y, b.l, 3); const y = b.y - 160 + (b.a + 160) * t, g = c.createLinearGradient(0, y, 0, y + 160); g.addColorStop(0, '#ffffff00'); g.addColorStop(.8, '#ffffff38'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(b.x, y, b.l, 160); }
    c.restore();
    if (e.borda === 'celular') caixote(c, mx - Math.min(70, b.l * .13), b.y + 14, Math.min(140, b.l * .26), 26, 13, '#0b0a0c');
    if (porCima) moldura(c, e, b, t); if (eh3d(e, f) && e.efeito === 'barras') sair(c, e, f, b, t, tz); else if (salta(f)) pular(c, e, f, b, t, tz); if (e.borda === 'carta') P.social.reflexo(c, b.x - 26, b.y - 96, b.l + 52, b.a + 396, t);
    if (rola) { c.restore(); P.pergaminho.fechar(c, e.borda, b, t, e.inteiro); }
    if (e.borda === 'certificado') P.certificado.porCima(c, b, b.x - 30, b.y - 100, b.l + 60, b.a + 400, t, e.certificado, e.inteiro); c.restore();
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

  /* Troca em cortina: a próxima foto entra pela direita. Cada ponto muda uma vez só, e o GIF fica bem mais leve do que na troca suave. */
  function cortina(c, L, A, k, sai, entra) { const x = L * (1 - k); for (const [x0, l, pintar] of [[0, x, sai], [x, L - x, entra]]) if (l > 0) { c.save(); c.beginPath(); c.rect(x0, 0, l, A); c.clip(); pintar(c); c.restore(); } }
  /* No modo uma por vez, diz qual foto aparece e quanto a próxima já entrou. */
  function vez(n, t, TROCA = 1 / 6) { const p = volta(t) * n, i = Math.min(n - 1, Math.floor(p)); return { i, prox: (i + 1) % n, k: suave((p - i - 1 + TROCA) / TROCA) }; }

  /* ---------- antes e depois ---------- */
  /* Onde está a divisória, de 0 a 1. Começa no meio, mostra o antes, varre para o depois e volta. */
  const PARADAS = [[0, .5], [.16, .96], [.36, .96], [.62, .04], [.84, .04], [1, .5]];
  function divisor(t) { const i = Math.max(1, PARADAS.findIndex(([q]) => q >= t)), [q0, v0] = PARADAS[i - 1], [q1, v1] = PARADAS[i]; return v0 + (v1 - v0) * suave((t - q0) / (q1 - q0)); }
  const divisa = (e, b, t) => b.x + b.l * (e.inteiro ? .5 : divisor(volta(t)));
  /* Deixa pintar só no lado da foto i, acompanhando o movimento da moldura. */
  function noLado(c, e, b, t, tf, i, alem) {
    const x = divisa(e, b, t), m = c.getTransform(), x0 = i ? x : b.x - (alem ? 400 : 0), x1 = i ? b.x + b.l + (alem ? 400 : 0) : x, y0 = b.y - (alem ? 2000 : 0); mover(c, e, b, tf); c.beginPath(); c.rect(x0, y0, x1 - x0, b.y + b.a - y0); c.clip(); c.setTransform(m);
  }
  function antesDepois(c, e, b, t, tf) {
    const [f, g] = e.fotos, alem = (k) => salta(k) || (eh3d(e, k) && e.efeito === 'barras');
    quadro(c, e, alem(f) ? null : f, b, tf); if (alem(f)) { c.save(); noLado(c, e, b, t, tf, 0, true); quadro(c, e, f, b, tf); c.restore(); }
    c.save(); noLado(c, e, b, t, tf, 1, alem(g)); quadro(c, e, g, b, tf); c.restore();
  }
  function divisoria(c, e, b, t, tf) {
    const x = divisa(e, b, t), y = b.y + b.a / 2, r = Math.min(40, b.l * .06), tam = Math.max(24, Math.min(46, b.l * .046)), bola = redonda(e), dx = bola ? b.l * .15 : 26, cy = bola ? b.y + b.a * .25 : e.memeCima ? b.y + b.a - 26 - tam * .85 : b.y + 26 + tam * .85;
    c.save(); mover(c, e, b, tf); if (P.pergaminho?.eh(e.borda)) P.pergaminho.prender(c, e.borda, b, tf, e.inteiro); contorno(c, e, b, 0); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle';
    (e.rotulos || []).forEach((s, i) => {
      if (!s) return; c.save(); c.beginPath(); c.rect(i ? x : b.x, b.y, i ? b.x + b.l - x : x - b.x, b.a); c.clip();
      caberEm(c, s, Math.round(tam), b.l * .36, 800); const w = c.measureText(s).width + tam * 1.3, x0 = i ? b.x + b.l - dx - w : b.x + dx; caixote(c, x0, cy - tam * .85, w, tam * 1.7, tam * .85, i ? e.cor.base : 'rgba(10,6,9,.82)'); c.fillStyle = i ? e.cor.sobreBase : '#ffffff'; c.fillText(s, x0 + w / 2, cy + tam * .06); c.restore();
    });
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 18; caixote(c, x - 4, b.y, 8, b.a, 0, '#ffffff'); caixote(c, x - r, y - r, r * 2, r * 2, r, '#ffffff'); c.shadowBlur = 0;
    c.strokeStyle = e.cor.medio; c.lineWidth = r * .17; c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .28, y - r * .3); c.lineTo(x + s * r * .6, y); c.lineTo(x + s * r * .28, y + r * .3); c.stroke(); }
    c.restore(); if (P.pergaminho?.eh(e.borda)) { c.save(); mover(c, e, b, tf); P.pergaminho.fechar(c, e.borda, b, tf, e.inteiro); c.restore(); }
  }

  const pedacos = (s) => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('pt').segment(s)].map((x) => x.segment) : [...s]);
  function frase(c, e, L, A, t) {
    const claro = P.cenas.claro(e.cena, e.mistura), cor = e.cor;
    if (e.cena !== 'mistura' && !claro) { const g = c.createLinearGradient(0, A - 330, 0, A); g.addColorStop(0, e.cor.tela + '00'); g.addColorStop(.55, e.cor.tela + 'd0'); g.addColorStop(1, e.cor.tela); c.fillStyle = g; c.fillRect(0, A - 330, L, 330); }
    /* As frutas têm contorno escuro: uma faixa clara separa a frase delas. */
    if (P.cenas.LISTA[e.cena][2] === 'Frutas') { const g = c.createLinearGradient(0, A - 220, 0, A); g.addColorStop(0, cor.luz + '00'); g.addColorStop(.4, cor.luz + 'e8'); g.addColorStop(1, cor.luz); c.fillStyle = g; c.fillRect(0, A - 220, L, 220); }
    if (e.letra === 'placa') { c.save(); P.letreirao.frase(c, e.frase, L / 2, A - 58, L - 190, 118, t, e.inteiro, claro ? cor.medio : undefined); c.restore(); return; }
    let tam = 84; const letra = () => { c.font = `800 ${tam}px ${FONTE}`; };
    for (letra(); c.measureText(e.frase).width > L - 160 && tam > 20; letra()) tam -= 2;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = claro ? '#ffffff' : e.cena === 'mistura' ? cor.tela : cor.base; c.shadowBlur = 34;
    c.fillStyle = metal(c, 120, 0, L - 120, 0, t, claro ? [cor.medio, cor.medio, cor.escuro, cor.medio, cor.medio] : ['#ffffff', '#ffffff', cor.claro, '#ffffff', '#ffffff']);
    /* Contorno claro: a frase continua legível em cima dos desenhos. */
    if (claro) { c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.lineJoin = 'round'; }
    const y = A - 104, anima = e.letra || 'brilho';
    if (anima === 'brilho') { if (claro) c.strokeText(e.frase, L / 2, y); c.fillText(e.frase, L / 2, y); c.restore(); return; }
    if (anima === 'glitch') {
      const f = falha(t) && !e.inteiro, q = Math.floor(t * 18), s = P.cenas.sorte, px = f ? (s(q) - .5) * 26 : 0; if (claro) c.strokeText(e.frase, L / 2 + px, y);
      if (f) { const tinta = c.fillStyle; c.shadowBlur = 0; c.fillStyle = '#00ffff'; c.fillText(e.frase, L / 2 + px - 9 - 8 * s(q + 3), y - 3); c.fillStyle = '#ff0055'; c.fillText(e.frase, L / 2 + px + 9 + 8 * s(q + 5), y + 3); c.fillStyle = tinta; }
      c.fillText(e.frase, L / 2 + px, y); c.restore(); return;
    }
    const l = pedacos(e.frase), x0 = (L - c.measureText(e.frase).width) / 2; c.textAlign = 'left'; let antes = '', fim = x0;
    const n = e.inteiro || anima !== 'maquina' ? l.length : Math.min(l.length, Math.floor(t / .55 * (l.length + 1)));
    if (anima === 'neon') { if (apagado(t)) { c.globalAlpha = .4; c.shadowBlur = 0; } else { c.shadowColor = claro ? '#ffffff' : cor.base; c.shadowBlur = 50; } }
    const letras = l.slice(0, n).map((s, i) => { const x = x0 + c.measureText(antes).width; antes += s; fim = x0 + c.measureText(antes).width; return { s, x, i, y: y + (anima === 'pular' ? -30 * Math.max(0, Math.sin(TAU * (t * 2 - i / l.length))) : anima === 'onda' ? 13 * Math.sin(TAU * (t - i * .09)) : 0) }; });
    if (claro) for (const k of letras) c.strokeText(k.s, k.x, k.y);
    if (anima === 'decifrar' && !e.inteiro) for (const k of letras) if (k.s.trim() && (t < .08 + .45 * k.i / l.length || t > .95)) { const w = c.measureText(k.s).width, s = P.cenas.SINAIS; k.s = s[Math.floor(P.cenas.sorte(k.i * 9 + Math.floor(t * 18) * 4) * s.length)]; k.x += (w - c.measureText(k.s).width) / 2; }
    for (const k of letras) { if (anima === 'arcoiris') c.fillStyle = `hsl(${(k.i / l.length - t + 1) % 1 * 360} 95% ${claro ? 45 : 68}%)`; c.fillText(k.s, k.x, k.y); }
    if (anima === 'maquina' && !e.inteiro && (n < l.length || t * 8 % 1 < .5)) c.fillRect(fim + 8, y - tam * .42, 7, tam * .8);
    c.restore();
  }

  /* fixa mostra sempre a mesma foto, enquanto ela é ajustada. */
  function pintar(c, t, e, fixa = -1) {
    const [L, A] = medidas(e); t = volta(t); e = { ...e, agora: t };
    const giros = Math.max(1, Math.round(quadros(e) / QUADROS)), tf = volta(t * giros), lugares = caixas(e);
    c.save(); c.setTransform(c.canvas.width / L, 0, 0, c.canvas.height / A, 0, 0); c.globalAlpha = 1;
    c.fillStyle = e.cor.tela; c.fillRect(0, 0, L, A);
    c.save(); const livres = lugares.length ? [Math.min(...lugares.map((b) => b.x)), Math.min(...lugares.map((b) => b.y))].map((v) => v - 14 - sobra(e).x) : null; P.cenas.LISTA[e.cena][1](c, L, A, tf, e.cor, e.mistura, livres && [Math.min(...livres), Math.max(...livres)]); c.restore();
    /* Guarda o fundo já pintado: ele aparece dentro da moldura quando a foto perde o dela. */
    if (e.fotos.some((f) => f.corte && f.fundo !== 'original')) { cenario ||= document.createElement('canvas'); cenario.width = L; cenario.height = A; cenario.getContext('2d').drawImage(c.canvas, 0, 0, L, A); }
    /* Fogo, névoa e afins passam na frente da foto, mas não tapam a frase. */
    const cobre = !!P.natureza?.FRENTE[e.chuva]; if (e.frase && !cobre) frase(c, e, L, A, tf);
    /* Uma por vez, os trancos e os óculos seguem o tempo de cada foto. */
    const par = duas(e) && fixa < 0, naVez = duas(e) ? fixa : !uma(e) ? -1 : fixa >= 0 ? fixa : vez(e.fotos.length, t).i, tz = naVez < 0 || fixa >= 0 ? tf : volta(t) * e.fotos.length - naVez;
    if (par) antesDepois(c, e, lugares[0], t, tf);
    else if (uma(e) || duas(e)) {
      const { i, prox, k } = fixa >= 0 ? { i: fixa, prox: fixa, k: 0 } : vez(e.fotos.length, t, TROCA / porFoto(e)), a = lugares[i], b = lugares[prox];
      const iguais = Math.abs(a.l - b.l) < 1 && Math.abs(a.a - b.a) < 1 && e.borda !== 'nenhuma' && e.borda !== 'neon' && !e.fotos[i].corte && !e.fotos[prox].corte;
      const sai = (d) => quadro(d, e, e.fotos[i], a, tf, tz), entra = (d) => quadro(d, e, e.fotos[prox], b, tf, fixa >= 0 ? tz : 0);
      if (e.troca === 'suave') { comForca(c, L, A, iguais ? 1 : 1 - k, sai); comForca(c, L, A, k, entra); } else cortina(c, L, A, k, sai, entra);
    } else e.fotos.forEach((f, i) => quadro(c, e, f, lugares[i], tf));
    if (e.chuva) P.enfeites.chuva(c, L, A, tf, e.chuva, e.cor);
    if (e.frase && cobre) frase(c, e, L, A, tf);
    const tan = e.efeito === 'tantan' && ehDrama(e) && tz < FIM && ['', 'TAN', 'TAN TAN', 'TAN TAN TAAAN!'][TRANCOS.filter(([q]) => tz > q).length], caindo = (e.itens || []).find((i) => i.tipo === 'oculos' && i.mov === 'cair' && !i.firme), tq = caindo ? queda(e, caindo.foto, tf) : 0, pousou = e.inteiro || !caindo || (tq > P.enfeites.POUSO && tq < P.enfeites.SAIDA);
    if (e.memeCima || e.memeBaixo || tan) {
      const q = lugares.length ? lugares : [{ x: 80, y: 80, l: L - 160, a: A - 160 }], x0 = Math.min(...q.map((b) => b.x)), x1 = Math.max(...q.map((b) => b.x + b.l)), y0 = Math.min(...q.map((b) => b.y)), y1 = Math.max(...q.map((b) => b.y + b.a));
      for (const [s, y, fim] of [[e.memeCima || (e.memeBaixo && tan), y0 + 18, false], [e.memeBaixo ? pousou && e.memeBaixo : tan, y1 - 18, true]]) P.enfeites.meme(c, s, (x0 + x1) / 2, y, x1 - x0 - 50, y1 - y0, fim, tf, e.inteiro);
    }
    if (par) divisoria(c, e, lugares[0], t, tf);
    if (e.tracos) P.enfeites.tracos(c, e.tracos, L, A, tf, e.inteiro);
    for (const i of e.itens || []) {
      if (i.tipo !== 'oculos') { P.enfeites.item(c, i.midia ? { ...i, img: tocando(e, i.midia) } : i, L, A, tf, e.inteiro); continue; }
      const n = naVez >= 0 ? naVez : e.fotos.findIndex((f, k) => donos(e, i, f, lugares[k])); if (naVez >= 0 && i.foto && i.foto !== e.fotos[n]) continue;
      if (par && n > 1) continue;
      c.save(); if (par && n >= 0) noLado(c, e, lugares[n], t, tf, n, true); vestir(c, e, i, e.fotos[n], lugares[n], tf, tz, L, A); c.restore();
    }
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

  P.cartao = { pintar, noRosto, vestidoEm, queda, tocando, medidas, caixas, contorno, corte, porFoto, arrumar, vez, uma, duas, divisor, eh3d, saida, quadros, mascara, FORMATOS, RECORTES, BORDAS, EFEITOS, LETRAS, FUNDOS, salta, noCartao, dataDoEvento, tranco, TROCA, VAO, QUADROS, ATRASO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
