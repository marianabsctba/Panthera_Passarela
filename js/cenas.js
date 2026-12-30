/* Fundos em movimento. Toda cena recebe t de 0 a 1 e termina igual ao começo, para o GIF repetir sem salto. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const TAU = Math.PI * 2, { sin, cos, hypot, atan2, exp, abs, min, max } = Math;
  const suave = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
  const volta = (x) => ((x % 1) + 1) % 1;

  /* ---------- cor: tudo sai de uma cor só ---------- */
  const PALETAS = { 'Rosa metálico': '#ff1fa8', Roxo: '#8b3dff', Azul: '#1f7bff', Verde: '#12c98a', Dourado: '#e8a51c', Vermelho: '#ff2d3f', Prata: '#a9adb5' };
  function tons(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), a = max(r, g, b), z = min(r, g, b), d = a - z, l = (a + z) / 2;
    const s = d ? d / (1 - abs(2 * l - 1)) : 0, h = !d ? 0 : a === r ? 60 * (((g - b) / d + 6) % 6) : a === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
    const tom = (luz, sat = s) => { const c = (1 - abs(2 * luz - 1)) * sat, x = c * (1 - abs(h / 60 % 2 - 1)), m = luz - c / 2; return [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][h / 60 | 0].map((v) => Math.round((v + m) * 255)); };
    const css = (v) => '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
    const base = tom(min(.6, max(.42, l))), tela = [8, 5, 8].map((v, i) => Math.round(v * .7 + tom(.03)[i] * .5));
    const pontos = [[0, tela], [.22, tom(.13)], [.48, tom(.33)], [.7, base], [.87, tom(.8)], [1, tom(.96)]], rampa = new Uint8Array(768);
    for (let i = 0; i < 256; i++) {
      const v = i / 255, k = pontos.findIndex((q) => q[0] >= v), [p1, c1] = pontos[max(1, k)], [p0, c0] = pontos[max(1, k) - 1], f = (v - p0) / (p1 - p0);
      for (let c = 0; c < 3; c++) rampa[i * 3 + c] = c0[c] + (c1[c] - c0[c]) * f;
    }
    /* Texto branco no selo só quando o contraste passa de 3:1. */
    const [lr, lg, lb] = base.map((v) => (v / 255 <= .03928 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4)), brancoServe = 1.05 / (.2126 * lr + .7152 * lg + .0722 * lb + .05) >= 3;
    return { rampa, tela: css(tela), escuro: css(tom(.16)), medio: css(tom(.33)), base: css(base), claro: css(tom(.8)), vivo: css(tom(.7)), luz: css(tom(.96)), sobreBase: brancoServe ? '#ffffff' : '#0b070a' };
  }

  /* Degradê metálico que desliza; o padrão se repete, então t=0 e t=1 são iguais. */
  function metal(c, x0, y0, x1, y1, t, cores) {
    const dx = x1 - x0, dy = y1 - y0, g = c.createLinearGradient(x0 - dx * (1 - t), y0 - dy * (1 - t), x1 + dx * t, y1 + dy * t);
    for (let r = 0; r < 2; r++) cores.forEach((cor, i) => g.addColorStop((r + i / (cores.length - 1)) / 2, cor));
    return g;
  }

  /* ---------- luz líquida: cada cena diz o brilho (0 a 1) de um ponto; o centro do cartão é x = 0,5 e y = 0,625 ---------- */
  const faixa = (fase, nitidez) => (.5 + .5 * sin(fase)) ** nitidez;
  const CAMPOS = {
    fitas(x, y, T) {
      const a = x + .1 * sin(TAU * y * .9 + T) + .04 * sin(TAU * (x * 1.3 - y * .7) - T + 1), b = y + .13 * sin(TAU * x * .75 + T + 2) + .035 * sin(TAU * (x * 1.6 + y) + T);
      const m = .5 + .5 * sin(TAU * (a * .8 + b * .6) + T + .7);
      return faixa(TAU * (b * 3.1 - a * 2) - T, 2.4 + 4 * m) * (1.02 - .5 * m);
    },
    ondas(x, y, T) {
      const dx = x - .5, dy = y - .625, r = hypot(dx, dy), q = atan2(dy, dx);
      return faixa(TAU * (r * 6.4 + .16 * sin(3 * q + T) + .09 * sin(5 * q - T)) - T * 2, 5) * (.55 + .45 * sin(q * 2 + T + r * 5)) * exp(-r * .7) * 1.15;
    },
    espiral(x, y, T) {
      const dx = x - .5, dy = y - .625, r = hypot(dx, dy) + .02, q = atan2(dy, dx);
      return faixa(q * 5 + 9 * Math.log(r) - T * 2 + .5 * sin(q * 2 + T), 4) * suave((r - .1) / .2) * (.62 + .38 * sin(q - T));
    },
    liquido(x, y, T) {
      let a = x * 2.1, b = y * 2.1;
      for (let i = 1; i < 4; i++) { const n = a + .62 / i * sin(i * 1.7 * b + T + i * 1.3); b += .62 / i * cos(i * 1.5 * a - T + i); a = n; }
      return faixa(TAU * (a * .95 + b * .8) + T, 3.6) * (.72 + .28 * sin(a * 3 - b * 2 + T));
    },
    aurora(x, y, T) {
      let v = 0;
      for (let i = 0; i < 3; i++) {
        const topo = .5 + i * .05 + .07 * sin(TAU * x * (1 + i * .5) + T * (i % 2 ? -1 : 1) + i * 2) + .03 * sin(TAU * x * 2.7 + T + i), d = topo - y;
        v += (d > 0 ? exp(-d * 4.2) : exp(d * 34)) * (.45 + .55 * faixa(TAU * (x * (5 + i * 2) + .25 * sin(TAU * x * 2 + T)) + T * (i % 2 ? -1 : 1), 1.4)) * .55;
      }
      return min(1, v);
    },
    relevo(x, y, T) {
      const a = sin(TAU * (x * .9 + .1 * sin(T)) + T) + cos(TAU * (y * .85 - x * .3) - T) + .7 * sin(TAU * (x * .6 + y * 1.1) + T + 1.5), f = volta(a * 2.6), d = min(f, 1 - f);
      return exp(-d * d * 95) * (.6 + .4 * sin(a * 2 + T)) * .95 + .1 * (.5 + .5 * sin(a * 2));
    }
  };

  let luz, lc;
  /* A luz é calculada em 1/4 do tamanho e ampliada: fica macia e rápida. */
  let img;
  function prepararLuz(l, a) {
    if (!luz) { luz = document.createElement('canvas'); lc = luz.getContext('2d'); }
    if (luz.width !== l || luz.height !== a) { luz.width = l; luz.height = a; }
    img = lc.createImageData(l, a); return img.data;
  }
  function soltarLuz(c, L, A) { lc.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(luz, 0, 0, L, A); }
  function campo(c, L, A, t, cor, f) {
    const l = Math.round(L / 4), a = Math.round(A / 4), lado = min(l, a), d = prepararLuz(l, a), T = t * TAU, r = cor.rampa;
    for (let y = 0, i = 0; y < a; y++) {
      const v = (y - a / 2) / lado + .625;
      for (let x = 0; x < l; x++, i += 4) { const k = (min(1, max(0, f((x - l / 2) / lado + .5, v, T))) * 255 | 0) * 3; d[i] = r[k]; d[i + 1] = r[k + 1]; d[i + 2] = r[k + 2]; d[i + 3] = 255; }
    }
    soltarLuz(c, L, A);
  }

  /* ---------- cenas desenhadas ---------- */
  function garras(c, L, A, t, cor) {
    for (const [cx, fase, lado] of [[170, 0, 1], [L - 170, .5, -1]]) {
      const f = volta(t + fase), some = 1 - suave((f - .6) / .3), rasgo = suave(f / .18); if (some <= 0) continue;
      c.save(); c.translate(cx, A / 2); c.scale(lado * 1.5, 1.5); c.rotate(.42); c.globalAlpha = some;
      for (let i = 0; i < 4; i++) {
        const comp = [520, 660, 640, 500][i], x = (i - 1.5) * 86, anda = min(1, max(0, rasgo * 1.3 - i * .1)); if (!anda) continue;
        c.save(); c.beginPath(); c.rect(-460, -comp / 2 - 50, 920, (comp + 100) * anda); c.clip();
        c.beginPath(); c.moveTo(x, -comp / 2); c.quadraticCurveTo(x + 62, 0, x - 22, comp / 2); c.quadraticCurveTo(x - 2, 0, x, -comp / 2);
        c.shadowColor = cor.base; c.shadowBlur = 44; c.fillStyle = metal(c, x - 50, -comp / 2, x + 50, comp / 2, volta(t * 2), [cor.base, cor.luz, cor.claro, cor.base]); c.fill(); c.restore();
      }
      c.restore();
    }
  }
  const FAISCAS = (() => { let s = 7; const n = () => (s = s * 16807 % 2147483647) / 2147483647; return Array.from({ length: 110 }, () => ({ q: n() * TAU, v: 1 + (n() * 2 | 0), f: n(), w: .6 + n() * 1.6 })); })();
  function velocidade(c, L, A, t, cor) {
    c.lineCap = 'round'; c.shadowColor = cor.base; c.shadowBlur = 12;
    for (const p of FAISCAS) {
      const alcance = hypot(L, A) / 2, k = volta(p.f + t * p.v), r0 = 130 + alcance * k * k, r1 = 130 + alcance * min(1, k + .09) ** 2, x = cos(p.q), y = sin(p.q);
      c.globalAlpha = suave(k / .15) * (1 - suave((k - .75) / .25)) * .95; c.lineWidth = p.w * (1.5 + 5 * k); c.strokeStyle = p.w > 1.5 ? cor.luz : p.w > 1 ? cor.claro : cor.base;
      c.beginPath(); c.moveTo(L / 2 + x * r0, A / 2 + y * r0); c.lineTo(L / 2 + x * r1, A / 2 + y * r1); c.stroke();
    }
    c.globalAlpha = 1; c.shadowBlur = 0;
  }
  /* Fogos: metade estoura perto das bordas, onde a foto não cobre. */
  function fogos(c, L, A, t, cor) {
    const k = min(L, A) / 1200; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const f = volta(t + i * .382), p = f / .8; if (p >= 1) continue;
      const a = sorteio(i + 1), b = sorteio(i + 31), beira = i % 4, x = (beira === 0 ? .06 : beira === 1 ? .94 : a) * L, y = (beira === 2 ? .06 : beira === 3 ? .92 : b) * A;
      const r = (150 + 90 * a) * k * (1 - (1 - p) ** 3), rabo = max(.35, 1 - .5 * (1 - p)); c.globalAlpha = 1 - suave((p - .55) / .45); c.strokeStyle = [cor.base, cor.claro, '#ffd36b', cor.luz][i % 4]; c.shadowColor = cor.base; c.shadowBlur = 12; c.lineWidth = 6 * k * (1.2 - p * .6);
      for (let j = 0; j < 18; j++) { const q = j * TAU / 18 + a, g = r * (j % 2 ? 1 : .62), cai = 40 * k * p * p; c.beginPath(); c.moveTo(x + cos(q) * g * rabo, y + sin(q) * g * rabo + cai * .8); c.lineTo(x + cos(q) * g, y + sin(q) * g + cai); c.stroke(); }
    }
    c.globalAlpha = 1; c.shadowBlur = 0;
  }
  const sorteio = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- chuva Matrix ---------- */
  const SINAIS = [...'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z:.=*+<>¦'], LADO = 48, moldes = new Map();
  /* Cada sinal é desenhado uma vez, com o brilho, e depois só copiado. Linha 0: ponta; 1: perto dela; 2: rastro. */
  function molde(cor) {
    if (moldes.has(cor.base)) return moldes.get(cor.base);
    const m = document.createElement('canvas'), c = m.getContext('2d'); m.width = LADO * SINAIS.length; m.height = LADO * 3; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 27px "MS Gothic","Yu Gothic","Hiragino Sans","Noto Sans CJK JP",monospace';
    [['#ffffff', cor.claro, 15], [cor.claro, cor.base, 9], [cor.base, cor.base, 5]].forEach(([tinta, luz, raio], y) => SINAIS.forEach((s, x) => {
      c.save(); c.beginPath(); c.rect(x * LADO, y * LADO, LADO, LADO); c.clip(); c.translate((x + .5) * LADO, (y + .5) * LADO); c.scale(-1, 1); c.shadowColor = luz; c.shadowBlur = raio; c.fillStyle = tinta; c.fillText(s, 0, 0); if (!y) c.fillText(s, 0, 0); c.restore();
    }));
    if (moldes.size > 8) moldes.clear(); moldes.set(cor.base, m); return m;
  }
  /* Cada coluna repete gotas a cada "volta" casas e desce uma volta inteira por laço. */
  function gotas(c, L, A, t, cor, { tam, forca, pula, semente }) {
    const m = molde(cor), k = min(L, A) / 1200 * tam, cw = 25 * k, ch = 29 * k, n = Math.ceil(L / cw), linhas = Math.ceil(A / ch), lado = LADO * k;
    for (let j = 0; j < n; j++) {
      const a = sorteio(j * 3 + semente), b = sorteio(j * 5 + semente + 11); if (b < pula) continue;
      const volta_ = 17 + Math.floor(a * 26), rastro = volta_ * (.55 + .35 * b), ponta = Math.floor((b * 7 + t) * volta_);
      for (let i = 0; i < linhas; i++) {
        const d = (((ponta - i) % volta_) + volta_) % volta_; if (d > rastro) continue;
        const troca = 2 + Math.floor(sorteio(i * 31 + j * 17) * 5), passo = Math.floor(volta(t + sorteio(i * 7 + j)) * troca), s = Math.floor(sorteio(i * 13.7 + j * 71.3 + (d ? passo : ponta % volta_) * 5.1 + semente) * SINAIS.length);
        c.globalAlpha = forca * (d < 3 ? 1 : max(.08, (1 - d / rastro) ** 1.15)); c.drawImage(m, s * LADO, (d === 0 ? 0 : d < 4 ? 1 : 2) * LADO, LADO, LADO, (j + .5) * cw - lado / 2, (i + .5) * ch - lado / 2, lado, lado);
      }
    }
    c.globalAlpha = 1;
  }
  function matrix(c, L, A, t, cor) {
    c.fillStyle = '#010502'; c.fillRect(0, 0, L, A);
    gotas(c, L, A, t, cor, { tam: .62, forca: .34, pula: .1, semente: 500 }); gotas(c, L, A, t, cor, { tam: 1.12, forca: 1, pula: .12, semente: 1 });
  }
  const matrixNaFrente = (c, L, A, t, cor) => gotas(c, L, A, t, cor, { tam: 1.12, forca: .9, pula: .58, semente: 77 });

  /* ---------- fofos: fundo em tom pastel; as fileiras das pontas caem no meio das bordas do cartão ---------- */
  const BORDA = 32;
  const FORMAS = {
    estrela(c, r) { for (let i = 0; i < 10; i++) { const q = i * TAU / 10 - TAU / 4, k = i % 2 ? r * .52 : r; c.lineTo(cos(q) * k, sin(q) * k); } c.closePath(); },
    coracao(c, r) { c.moveTo(0, r * .9); c.bezierCurveTo(-r * 1.7, -r * .25, -r * .75, -r * 1.25, 0, -r * .4); c.bezierCurveTo(r * .75, -r * 1.25, r * 1.7, -r * .25, 0, r * .9); },
    patinha(c, r) {
      c.ellipse(0, r * .38, r * .58, r * .48, 0, 0, TAU);
      for (const [x, y, g] of [[-.74, -.1, -.4], [-.28, -.58, -.12], [.28, -.58, .12], [.74, -.1, .4]]) { c.moveTo(x * r, y * r); c.ellipse(x * r, y * r, r * .2, r * .29, g, 0, TAU); }
    },
    flor(c, r) { for (let i = 0; i < 5; i++) { const q = i * TAU / 5, x = cos(q) * r * .56, y = sin(q) * r * .56; c.moveTo(x, y); c.arc(x, y, r * .43, 0, TAU); } },
    nuvem(c, r) { for (const [x, y, k] of [[-.75, .15, .42], [-.2, -.2, .58], [.42, -.05, .48], [.88, .2, .36], [0, .25, .4]]) { c.moveTo(x * r, y * r); c.arc(x * r, y * r, k * r, 0, TAU); } }
  };
  /* A linha da mesma cor arredonda as pontas. */
  function carimbo(c, forma, x, y, r, giro, cor, macio = 0) {
    if (r <= .5) return;
    c.save(); c.translate(x, y); c.rotate(giro); c.beginPath(); FORMAS[forma](c, r); c.fillStyle = c.strokeStyle = cor; c.fill();
    if (macio) { c.lineWidth = r * macio; c.lineJoin = 'round'; c.stroke(); } c.restore();
  }
  function pastel(c, L, A, cor) { const g = c.createLinearGradient(0, 0, L, A); g.addColorStop(0, cor.luz); g.addColorStop(1, cor.claro); c.fillStyle = g; c.fillRect(0, 0, L, A); }
  const sorte = sorteio;

  /* Colunas que sobem (ou linhas que andam) uma casa por volta: o laço fecha sem salto. */
  function fileiras(L, A, passo, casa, t, desenhar) {
    const n = max(1, Math.round((L - BORDA * 2) / passo)), m = max(1, Math.round(A / casa)), h = A / m;
    for (let j = 0; j <= n; j++) for (let k = -1; k <= m + 1; k++) desenhar(BORDA + j * (L - BORDA * 2) / n, (k + sorte(j + 3) - t) * h, j, k);
  }
  const ENFEITES = {
    estrelinhas(c, L, A, t, cor) {
      const n = Math.round(L / 118), m = Math.round(A / 118);
      for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) {
        const s = j * 57 + k * 131, a = sorte(s), b = sorte(s + 9), q = sorte(s + 21), brilho = .5 + .5 * sin(TAU * (t * (q > .6 ? 2 : 1) + b));
        const x = (j + .2 + .6 * a) * L / n, y = (k + .2 + .6 * b) * A / m;
        carimbo(c, 'estrela', x, y, (13 + 21 * q) * (.45 + .55 * brilho), .35 * sin(TAU * (t + a)), [cor.base, '#ffffff', cor.vivo][s % 3], .35);
      }
    },
    coracoes(c, L, A, t, cor) {
      fileiras(L, A, 112, 150, t, (x, y, j) => carimbo(c, 'coracao', x + 9 * sin(TAU * (t + j * .37)), y, [30, 20, 26][j % 3] * (1 + .1 * sin(TAU * (t * 2 + j * .21))), .22 * sin(TAU * (t + j * .29)), [cor.base, '#ffffff', cor.vivo][j % 3]));
    },
    patinhas(c, L, A, t, cor) {
      /* Cada passo pousa em um lado, como quem anda. */
      fileiras(L, A, 128, 170, t, (x, y, j) => [0, .5].forEach((p, i) => carimbo(c, 'patinha', x + (i ? 15 : -15), y + p * A / max(1, Math.round(A / 170)), 27, i ? .16 : -.16, j % 2 ? '#ffffff' : cor.base)));
    },
    florzinhas(c, L, A, t, cor) {
      const n = Math.round((L - BORDA * 2) / 122), m = Math.round((A - BORDA * 2) / 122);
      for (let j = 0; j <= n; j++) for (let k = 0; k <= m; k++) {
        const x = BORDA + j * (L - BORDA * 2) / n, y = BORDA + k * (A - BORDA * 2) / m, s = (j + k * 2) % 3, r = [31, 24, 28][s] * (1 + .07 * sin(TAU * (t + (j + k) * .17)));
        carimbo(c, 'flor', x, y, r, (j + k) % 2 ? t * TAU / 5 : -t * TAU / 5, ['#ffffff', cor.base, cor.vivo][s]); c.fillStyle = s ? '#ffffff' : cor.base; c.beginPath(); c.arc(x, y, r * .3, 0, TAU); c.fill();
      }
    },
    bolhas(c, L, A, t, cor) {
      fileiras(L, A, 104, 140, t, (x, y, j) => {
        const r = [30, 17, 24, 13][j % 4], xx = x + 10 * sin(TAU * (t + j * .31)); c.save(); c.beginPath(); c.arc(xx, y, r, 0, TAU); c.globalAlpha = .45; c.fillStyle = j % 2 ? '#ffffff' : cor.vivo; c.fill();
        c.globalAlpha = .95; c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke(); c.beginPath(); c.arc(xx - r * .35, y - r * .35, r * .2, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.restore();
      });
    },
    nuvens(c, L, A, t, cor) {
      const m = Math.round((A - BORDA * 2) / 118), n = Math.round(L / 230), l = L / n;
      for (let k = 0; k <= m; k++) for (let j = -3; j <= n + 1; j++) {
        const lado = k % 2 ? 1 : -1, y = BORDA + k * (A - BORDA * 2) / m, x = (j + sorte(k + 5) + lado * t) * l;
        carimbo(c, 'nuvem', x, y + 5 * sin(TAU * (t + k * .3)), k % 2 ? 36 : 44, 0, '#ffffff'); carimbo(c, 'estrela', x + l / 2, y, 11 + 5 * sin(TAU * (t + k * .4)), 0, cor.base, .35);
      }
    }
  };

  /* ---------- mistura: a pessoa empurra a tinta com o mouse ---------- */
  /* O mapa guarda, para cada ponto do cartão, de onde a cor dele veio. As cores continuam correndo por dentro do desenho. */
  const G = 96, mapaLiso = () => new Float32Array(G * G * 2);
  function ler(mapa, x, y, eixo) {
    const a = min(1, max(0, x)) * (G - 1), b = min(1, max(0, y)) * (G - 1), i = min(G - 2, a | 0), j = min(G - 2, b | 0), u = a - i, v = b - j, k = (j * G + i) * 2 + eixo;
    return (mapa[k] * (1 - u) + mapa[k + 2] * u) * (1 - v) + (mapa[k + G * 2] * (1 - u) + mapa[k + G * 2 + 2] * u) * v;
  }
  /* Arrasta a tinta de (x0,y0) até (x1,y1), de 0 a 1 no cartão. Devolve um mapa novo. */
  function mesclar(mapa, x0, y0, x1, y1, L, A, raio = .13) {
    const lado = min(L, A), px = L / lado, py = A / lado, passos = min(40, max(1, Math.ceil(hypot((x1 - x0) * px, (y1 - y0) * py) / (raio * .35)))), dx = (x1 - x0) * px / passos, dy = (y1 - y0) * py / passos;
    for (let p = 1; p <= passos; p++) {
      const cx = x0 + (x1 - x0) * p / passos, cy = y0 + (y1 - y0) * p / passos, novo = mapa.slice();
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
        const x = i / (G - 1), y = j / (G - 1), d = ((x - cx) * px) ** 2 + ((y - cy) * py) ** 2; if (d > raio * raio * 6) continue;
        const f = exp(-d / (raio * raio)), ox = x - dx * f / px, oy = y - dy * f / py, k = (j * G + i) * 2;
        novo[k] = ler(mapa, ox, oy, 0) - dx * f; novo[k + 1] = ler(mapa, ox, oy, 1) - dy * f;
      }
      mapa = novo;
    }
    return mapa;
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  /* Roda de cores sem emenda: a última volta para a primeira. */
  function roda(cores) {
    const l = cores.map(rgb), r = new Uint8Array(768);
    for (let i = 0; i < 256; i++) { const p = i / 256 * l.length, k = p | 0, f = suave((p - k - .22) / .56), a = l[k], b = l[(k + 1) % l.length]; for (let c = 0; c < 3; c++) r[i * 3 + c] = a[c] + (b[c] - a[c]) * f; }
    return r;
  }
  function tinta(u, v, t) { const T = t * TAU; return volta(u * .55 + v * .75 + .13 * sin(TAU * (v * .8 - u * .35) + T) + .07 * sin(TAU * (u * 1.5 + v * .5) - T) + t); }
  function tintaComum(c, L, A, t, m) {
    const l = Math.round(L / 4), a = Math.round(A / 4), lado = min(l, a), d = prepararLuz(l, a), r = roda(m.cores);
    for (let y = 0, i = 0; y < a; y++) for (let x = 0; x < l; x++, i += 4) {
      const X = (x + .5) / l, Y = (y + .5) / a, k = (tinta((x - l / 2) / lado + .5 + ler(m.mapa, X, Y, 0), (y - a / 2) / lado + .625 + ler(m.mapa, X, Y, 1), t) * 256 & 255) * 3;
      d[i] = r[k]; d[i + 1] = r[k + 1]; d[i + 2] = r[k + 2]; d[i + 3] = 255;
    }
    soltarLuz(c, L, A);
  }
  function mistura(c, L, A, t, cor, m) {
    if (!P.amoeba?.pintar(c, L, A, t, m)) tintaComum(c, L, A, t, m);
    if (ENFEITES[m.enfeite]) ENFEITES[m.enfeite](c, L, A, t, { ...cor, base: '#ffffff', vivo: '#ffffff' });
  }
  /* Diz se o fundo é claro, para a frase escolher a cor. */
  function claro(cena, m) {
    if (cena !== 'mistura') return P.cenas.LISTA[cena][2] === 'Fofos' || P.cenas.LISTA[cena][3] === 'claro';
    return m.cores.reduce((s, h) => { const [r, g, b] = rgb(h); return s + (.3 * r + .59 * g + .11 * b) / 255; }, 0) / m.cores.length > .55;
  }

  const doCampo = (nome) => (c, L, A, t, cor) => campo(c, L, A, t, cor, CAMPOS[nome]);
  const fofo = (nome) => (c, L, A, t, cor) => { pastel(c, L, A, cor); ENFEITES[nome](c, L, A, t, cor); };
  P.cenas = {
    LISTA: {
      matrix: ['Matrix', matrix, 'Ciber'],
      fitas: ['Fitas', doCampo('fitas'), 'Luz'], liquido: ['Metal líquido', doCampo('liquido'), 'Luz'], ondas: ['Ondas', doCampo('ondas'), 'Luz'], espiral: ['Espiral', doCampo('espiral'), 'Luz'],
      aurora: ['Aurora', doCampo('aurora'), 'Luz'], relevo: ['Relevo', doCampo('relevo'), 'Luz'], velocidade: ['Velocidade', velocidade, 'Luz'], garras: ['Garras', garras, 'Luz'], fogos: ['Fogos', fogos, 'Luz'], limpo: ['Sem desenho', () => {}, 'Luz'],
      estrelinhas: ['Estrelinhas', fofo('estrelinhas'), 'Fofos'], coracoes: ['Corações', fofo('coracoes'), 'Fofos'], patinhas: ['Patinhas', fofo('patinhas'), 'Fofos'],
      florzinhas: ['Florzinhas', fofo('florzinhas'), 'Fofos'], bolhas: ['Bolhas', fofo('bolhas'), 'Fofos'], nuvens: ['Nuvens', fofo('nuvens'), 'Fofos'],
      mistura: ['Misturar com o mouse', mistura, 'Sua mistura']
    },
    mapaLiso, mesclar, tinta, claro, carimbo, sorte, SINAIS, matrixNaFrente,
    PALETAS, tons, metal, suave, volta, TAU
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
