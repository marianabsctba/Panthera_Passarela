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
    return { rampa, tela: css(tela), escuro: css(tom(.16)), medio: css(tom(.33)), base: css(base), claro: css(tom(.8)), luz: css(tom(.96)), sobreBase: brancoServe ? '#ffffff' : '#0b070a' };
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
  function campo(c, L, A, t, cor, f) {
    const l = Math.round(L / 4), a = Math.round(A / 4), lado = min(l, a);
    if (!luz) { luz = document.createElement('canvas'); lc = luz.getContext('2d'); }
    if (luz.width !== l || luz.height !== a) { luz.width = l; luz.height = a; }
    const img = lc.createImageData(l, a), d = img.data, T = t * TAU, r = cor.rampa;
    for (let y = 0, i = 0; y < a; y++) {
      const v = (y - a / 2) / lado + .625;
      for (let x = 0; x < l; x++, i += 4) { const k = (min(1, max(0, f((x - l / 2) / lado + .5, v, T))) * 255 | 0) * 3; d[i] = r[k]; d[i + 1] = r[k + 1]; d[i + 2] = r[k + 2]; d[i + 3] = 255; }
    }
    lc.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(luz, 0, 0, L, A);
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
  const doCampo = (nome) => (c, L, A, t, cor) => campo(c, L, A, t, cor, CAMPOS[nome]);
  P.cenas = {
    LISTA: {
      fitas: ['Fitas', doCampo('fitas')], liquido: ['Metal líquido', doCampo('liquido')], ondas: ['Ondas', doCampo('ondas')], espiral: ['Espiral', doCampo('espiral')],
      aurora: ['Aurora', doCampo('aurora')], relevo: ['Relevo', doCampo('relevo')], velocidade: ['Velocidade', velocidade], garras: ['Garras', garras], limpo: ['Sem desenho', () => {}]
    },
    PALETAS, tons, metal, suave, volta, TAU
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
