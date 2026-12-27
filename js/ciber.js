/* Pacote ciber: janelas no jeito de cada sistema, fundos de computador e letreiros de piada. Tudo fecha o laço em t = 1, e t = 0 mostra o letreiro completo. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, volta, sorte, LISTA } = P.cenas, { sin, cos, abs, min, max, floor, ceil, PI } = Math;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const letra = (c, tam, peso = 700) => { c.font = `${peso} ${tam}px ${FONTE},${EMOJI}`; }, mono = (c, tam) => { c.font = `700 ${tam}px Consolas,"Cascadia Mono",Menlo,"DejaVu Sans Mono",monospace`; };
  const partes = (i, ...padrao) => { const l = i.texto.split('→').map((x) => x.trim()); return padrao.map((x, k) => l[k] || (l.length > 1 || k === 0 ? '' : x)); };
  const sombra = (c) => { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.shadowOffsetY = 9; }, lisa = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; };
  const cx = (c, x, y, l, a, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, max(0, l), max(0, a), r); c.fill(); };
  function linhas(c, s, larg) { const l = ['']; for (const p of s.split(/\s+/)) { const j = (l.at(-1) + ' ' + p).trim(); if (l.at(-1) && c.measureText(j).width > larg) l.push(p); else l[l.length - 1] = j; } return l; }
  /* Encolhe a letra até o texto caber. */
  function cabe(c, s, tam, larg, fonte = letra) { for (fonte(c, tam); c.measureText(s).width > larg && tam > 12; fonte(c, tam)) tam--; return tam; }
  const suave = (v) => { v = min(1, max(0, v)); return v * v * (3 - 2 * v); }, escuro = (cor) => { const [r, g, b] = [1, 3, 5].map((k) => parseInt(cor.slice(k, k + 2), 16)); return .3 * r + .59 * g + .11 * b < 165; };
  const esq = (c) => { c.textAlign = 'left'; c.textBaseline = 'middle'; }, meio = (c) => { c.textAlign = 'center'; c.textBaseline = 'middle'; };

  /* ---------- peças ---------- */
  function seta(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); for (const [a, b] of [[0, 0], [0, 46], [11, 36], [19, 54], [28, 50], [20, 33], [35, 33]]) c.lineTo(a, b); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#111111'; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); c.restore(); }
  function relevo(c, x, y, l, a, fundo = true) { c.fillStyle = '#c3c7cb'; c.fillRect(x, y, l, a); c.fillStyle = fundo ? '#ffffff' : '#7b7f84'; c.fillRect(x, y, l, 4); c.fillRect(x, y, 4, a); c.fillStyle = fundo ? '#5c6066' : '#ffffff'; c.fillRect(x, y + a - 4, l, 4); c.fillRect(x + l - 4, y, 4, a); }
  function barraRetro(c, x, y, l, titulo, a = 46) {
    const g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, '#0a1f8f'); g.addColorStop(1, '#3f9bea'); c.fillStyle = g; c.fillRect(x, y, l, a); esq(c); c.fillStyle = '#ffffff'; cabe(c, titulo, a * .56, l - a * 3 - 24); c.fillText(titulo, x + 14, y + a / 2 + 1);
    const q = a - 12; for (let k = 0; k < 3; k++) { const bx = x + l - (3 - k) * (q + 3) - 4, by = y + 6; relevo(c, bx, by, q, q); c.strokeStyle = '#101010'; c.lineWidth = 4; c.lineCap = 'butt'; c.beginPath(); if (k === 0) { c.moveTo(bx + 9, by + q - 11); c.lineTo(bx + q - 13, by + q - 11); } else if (k === 1) c.rect(bx + 10, by + 10, q - 20, q - 20); else { c.moveTo(bx + 10, by + 10); c.lineTo(bx + q - 10, by + q - 10); c.moveTo(bx + q - 10, by + 10); c.lineTo(bx + 10, by + q - 10); } c.stroke(); }
  }
  /* Um pinguim de cachecol, com 200 de altura. (x, y) é o chão entre os pés. */
  function pinguim(c, x, y, s, t, { acena = false, cor = '#ff1fa8' } = {}) {
    const p = sin(TAU * t); c.save(); c.translate(x, y); c.scale(s, s); c.rotate(p * .07);
    for (const l of [-1, 1]) { c.fillStyle = '#ff9d1c'; c.beginPath(); c.ellipse(l * 28, -6 - max(0, l * p) * 13, 29, 12, 0, 0, TAU); c.fill(); }
    const g = c.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, '#39405a'); g.addColorStop(.4, '#1c2030'); g.addColorStop(1, '#0b0d15'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -200); c.bezierCurveTo(58, -200, 58, -140, 62, -108); c.bezierCurveTo(92, -40, 66, -8, 0, -8); c.bezierCurveTo(-66, -8, -92, -40, -62, -108); c.bezierCurveTo(-58, -140, -58, -200, 0, -200); c.fill();
    for (const l of [-1, 1]) { c.save(); c.translate(l * 60, -108); c.rotate(l * (acena && l > 0 ? -2.1 + .35 * sin(TAU * t * 2) : -.28 - .18 * p * l)); c.fillStyle = '#141825'; c.beginPath(); c.ellipse(0, 34, 15, 43, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -58, 48, 46, 0, 0, TAU); c.fill(); for (const l of [-1, 1]) { c.beginPath(); c.ellipse(l * 18, -152, 23, 27, 0, 0, TAU); c.fill(); } const pisca = abs(t * 2 % 1 - .5) < .05; c.fillStyle = '#10131c'; for (const l of [-1, 1]) { c.beginPath(); c.ellipse(l * 15, -155, 8, pisca ? 2 : 10, 0, 0, TAU); c.fill(); } if (!pisca) { c.fillStyle = '#ffffff'; for (const l of [-1, 1]) { c.beginPath(); c.arc(l * 15 + 3, -159, 3, 0, TAU); c.fill(); } }
    c.fillStyle = '#ff9d1c'; c.beginPath(); c.moveTo(-19, -140); c.quadraticCurveTo(0, -153, 19, -140); c.quadraticCurveTo(0, -116, -19, -140); c.fill(); c.strokeStyle = '#b85f00'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-15, -139); c.quadraticCurveTo(0, -132, 15, -139); c.stroke();
    cx(c, -57, -119, 114, 21, 10, cor); c.save(); c.translate(38, -104); c.rotate(-.16 + .18 * p); cx(c, -10, 0, 21, 48, 6, cor); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-10, 32, 21, 6); c.restore(); c.restore();
  }

  /* ---------- letreiros ---------- */
  const F = {
    /* A janela de erro que se multiplica. */
    erro: {
      medir: (c, i) => { const [titulo, texto, botao] = partes(i, 'Erro', 'Algo deu errado', 'OK'); letra(c, 36, 600); const l = linhas(c, texto || ' ', 500).slice(0, 4), a = 46 + max(110, l.length * 44 + 40) + 82; return { titulo, l, botao: botao || 'OK', a, w: 680 + 6 * 24, h: a + 6 * 22 }; },
      pintar(c, i, m, t, inteiro) {
        const n = inteiro || t < .06 ? 7 : t < .12 ? 1 : min(7, 1 + floor((t - .12) / .075)); for (let k = 0; k < n; k++) {
          const x = -m.w / 2 + k * 24, y = -m.h / 2 + k * 22; if (k === n - 1) sombra(c); relevo(c, x, y, 680, m.a); lisa(c); barraRetro(c, x + 6, y + 6, 668, m.titulo); if (k < n - 1) continue; const topo = y + 52, alto = m.a - 134, my = topo + alto / 2;
          c.fillStyle = i.cor; c.beginPath(); c.arc(x + 80, my, 42, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 64, my - 16); c.lineTo(x + 96, my + 16); c.moveTo(x + 96, my - 16); c.lineTo(x + 64, my + 16); c.stroke();
          esq(c); c.fillStyle = '#101010'; letra(c, 36, 600); m.l.forEach((s, j) => c.fillText(s, x + 148, my + (j - (m.l.length - 1) / 2) * 44)); relevo(c, x + 230, y + m.a - 74, 220, 56); meio(c); c.fillStyle = '#101010'; cabe(c, m.botao, 30, 196); c.fillText(m.botao, x + 340, y + m.a - 45);
        }
      }
    },
    telaazul: {
      medir: (c, i) => { const [texto, fim, codigo] = partes(i, 'O computador precisou descansar', 'concluído', ''); letra(c, 38, 600); const l = linhas(c, texto || ' ', 740).slice(0, 3); return { l, fim: fim || 'concluído', codigo, w: 830, h: 176 + l.length * 48 + 66 + (codigo ? 138 : 20) }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, p = inteiro || t < .06 ? 100 : floor(100 * suave((t - .08) / .8)); sombra(c); cx(c, x, y, m.w, m.h, 14, i.cor); lisa(c); esq(c); c.fillStyle = '#ffffff'; letra(c, 124, 500); c.fillText(':(', x + 40, y + 88); letra(c, 38, 600); let yy = y + 184; for (const s of m.l) { c.fillText(s, x + 44, yy); yy += 48; } letra(c, 34, 700); const s = `${p}% ${m.fim}`; cabe(c, s, 34, 740); c.fillText(s, x + 44, yy + 14);
        if (m.codigo) { const q = 108, qy = yy + 52; c.fillStyle = '#ffffff'; c.fillRect(x + 44, qy, q, q); c.fillStyle = i.cor; const n = 13, z = (q - 12) / n; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const canto = [[0, 0], [n - 5, 0], [0, n - 5]].find(([u, v]) => a >= u && a < u + 5 && b >= v && b < v + 5), aceso = canto ? max(abs(a - canto[0] - 2), abs(b - canto[1] - 2)) !== 1 : sorte(a * 17 + b * 5) > .5; if (aceso) c.fillRect(x + 50 + a * z, qy + 6 + b * z, z + .5, z + .5); } c.fillStyle = '#ffffff'; letra(c, 26, 600); const l = linhas(c, 'Código do erro: ' + m.codigo, 580).slice(0, 3); l.forEach((s2, k) => c.fillText(s2, x + 176, qy + q / 2 + (k - (l.length - 1) / 2) * 34)); }
      }
    },
    atualiza: {
      medir: (c, i) => { const [a, b] = partes(i, 'Atualizando', 'Não desligue'); letra(c, 46, 700); const w = c.measureText(a + ' 99%').width; letra(c, 33, 500); return { a, b, w: min(960, max(480, w, c.measureText(b).width) + 100), h: b ? 300 : 246 }; },
      pintar(c, i, m, t, inteiro) {
        const y = -m.h / 2, p = inteiro || t < .05 ? 99 : min(99, floor(100 * (1 - (1 - min(1, (t - .05) / .6)) ** 2))); sombra(c); cx(c, -m.w / 2, y, m.w, m.h, 26, 'rgba(8,12,26,.88)'); lisa(c);
        for (let k = 0; k < 6; k++) { const v = volta(t * 2 - k * .085), q = -PI / 2 + TAU * (v + .06 * sin(TAU * v)); c.fillStyle = k % 2 ? '#ffffff' : i.cor; c.globalAlpha = 1 - k * .1; c.beginPath(); c.arc(cos(q) * 46, y + 84 + sin(q) * 46, 9, 0, TAU); c.fill(); } c.globalAlpha = 1; meio(c); c.fillStyle = '#ffffff'; const s = `${m.a} ${p}%`; cabe(c, s, 46, m.w - 60); c.fillText(s, 0, y + 184); if (m.b) { c.fillStyle = 'rgba(255,255,255,.8)'; cabe(c, m.b, 33, m.w - 60, (q, z) => letra(q, z, 500)); c.fillText(m.b, 0, y + 242); }
      }
    },
    copiando: {
      medir: (c, i) => { const [a, b, d] = partes(i, 'Copiando', 'Café', 'Sangue'); return { a, b, d, w: 800, h: 366 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2; sombra(c); relevo(c, x, y, m.w, m.h); lisa(c); barraRetro(c, x + 6, y + 6, m.w - 12, m.a);
        const pasta = (px, aberta) => { c.fillStyle = '#c98f12'; c.beginPath(); c.roundRect(px - 56, y + 92, 48, 26, 6); c.roundRect(px - 56, y + 104, 112, 74, 6); c.fill(); c.fillStyle = '#ffd255'; c.beginPath(); if (aberta) { c.moveTo(px - 38, y + 122); c.lineTo(px + 74, y + 122); c.lineTo(px + 56, y + 180); c.lineTo(px - 56, y + 180); } else c.roundRect(px - 56, y + 116, 112, 64, 6); c.fill(); };
        pasta(x + 130, true); pasta(x + m.w - 130, true); for (let k = 0; k < 4; k++) { const v = volta(t * 2 + k / 4), px = x + 150 + v * (m.w - 300), py = y + 128 - sin(PI * v) * 56; c.save(); c.globalAlpha = min(1, v * 9, (1 - v) * 9); c.translate(px, py); c.rotate(-.35 + v * .8); c.fillStyle = '#ffffff'; c.strokeStyle = '#5c6066'; c.lineWidth = 3; c.beginPath(); c.rect(-18, -23, 36, 46); c.fill(); c.stroke(); c.fillStyle = i.cor; for (let q = 0; q < 4; q++) c.fillRect(-11, -14 + q * 9, 22 - (q === 3 ? 9 : 0), 4); c.restore(); }
        meio(c); c.fillStyle = '#101010'; for (const [s, px] of [[m.b, x + 130], [m.d, x + m.w - 130]]) { cabe(c, s, 28, 230); c.fillText(s, px, y + 208); }
        const f = [.96, .22, .55, .34, .8, .12, .6, .96], u = inteiro ? 0 : t * 7, k = min(6, floor(u)), v = f[k] + (f[k + 1] - f[k]) * suave((u - k) * 2.2); relevo(c, x + 40, y + 238, m.w - 80, 50, false); c.fillStyle = i.cor; for (let q = 0, n = floor((m.w - 96) / 26); q < n; q++) if (q / n < v) c.fillRect(x + 50 + q * 26, y + 246, 21, 34);
        esq(c); c.fillStyle = '#101010'; letra(c, 30, 600); c.fillText('Tempo restante: ' + ['1 segundo', '2 horas', '5 minutos', '3 dias', '12 segundos', '7 anos', 'sei lá'][k], x + 40, y + 324);
      }
    },
    /* Inicialização: as linhas aparecem uma a uma, e a última falha. */
    boot: {
      medir: (c, i) => { const l = i.texto.split('→').map((x) => x.trim()).filter(Boolean).slice(0, 4); if (!l.length) l.push(' '); return { l, w: i.larg || 1040, h: (l.length * 50 + 44) * 1.35 }; },
      pintar(c, i, m, t, inteiro) {
        c.save(); c.scale(1.35, 1.35); m = { l: m.l, w: m.w / 1.35, h: m.h / 1.35 }; const x = -m.w / 2, y = -m.h / 2, n = m.l.length; c.fillStyle = 'rgba(6,8,11,.9)'; c.fillRect(x, y, m.w, m.h); esq(c); let ultima = -1; m.l.forEach((s, k) => {
          const h = .1 + k * .17; if (!inteiro && t >= .05 && t < h) return; ultima = k; const falha = n > 1 && k === n - 1, espera = !inteiro && t >= .05 && t < h + .1, yy = y + 47 + k * 50; mono(c, 35); c.fillStyle = '#d5dbe3'; c.fillText('[', x + 26, yy); c.fillText(']', x + 190, yy); c.textAlign = 'center'; c.fillStyle = espera ? '#ffd23f' : falha ? '#ff4d5e' : i.cor; c.fillText(espera ? '***'.slice(0, 1 + floor(t * 36) % 3).padEnd(3) : falha ? 'FALHOU' : 'OK', x + 117, yy); esq(c); c.fillStyle = '#ffffff'; cabe(c, s, 35, m.w - 270, mono); c.fillText(s, x + 226, yy);
        }); if (volta(t * 4) < .5 && ultima >= 0) { c.fillStyle = i.cor; c.fillRect(x + m.w - 42, y + 32 + ultima * 50, 17, 32); } c.restore();
      }
    },
    pinguim: {
      medir: (c, i) => { const [a, b] = partes(i, 'Usa Linux', ''); letra(c, 42, 800); const l = linhas(c, a || ' ', 430).slice(0, 3); let w = max(...l.map((s) => c.measureText(s).width)); letra(c, 30, 500); const m = b ? linhas(c, b, 430).slice(0, 2) : []; w = max(180, w, ...m.map((s) => c.measureText(s).width)); const a2 = l.length * 50 + m.length * 38 + 48; return { l, m, bw: w + 60, ba: a2, w: 200 + w + 80, h: max(250, a2 + 70) }; },
      pintar(c, i, m, t) {
        const x = -m.w / 2, y = -m.h / 2; pinguim(c, x + 100, y + m.h - 4, 1.18, t * 2 % 1, { acena: true }); const bx = x + 212, by = y; sombra(c); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(bx, by, m.bw, m.ba, 26); c.fill(); lisa(c); c.beginPath(); c.moveTo(bx + 6, by + m.ba - 62); c.lineTo(bx - 40, by + m.ba - 6); c.lineTo(bx + 46, by + m.ba - 12); c.fill();
        esq(c); c.fillStyle = escuro(i.cor) ? i.cor : '#1a1d28'; letra(c, 42, 800); let yy = by + 49; for (const s of m.l) { c.fillText(s, bx + 30, yy); yy += 50; } c.fillStyle = '#4a5060'; letra(c, 30, 500); yy -= 6; for (const s of m.m) { c.fillText(s, bx + 30, yy); yy += 38; }
      }
    },
    resgate: {
      medir: (c, i) => { const [a, b, d] = partes(i, 'SEUS ARQUIVOS FORAM SEQUESTRADOS', 'Pague 3 coxinhas', ''); letra(c, 44, 900); const l = linhas(c, a.toUpperCase() || ' ', 560).slice(0, 3); letra(c, 32, 500); const m = b ? linhas(c, b, 560).slice(0, 2) : []; return { l, m, d, w: 880, h: max(280, l.length * 50 + m.length * 40 + 162) }; },
      pintar(c, i, m, t) {
        const x = -m.w / 2, y = -m.h / 2, v = .5 + .5 * sin(TAU * t * 2); c.shadowColor = i.cor; c.shadowBlur = 22 + 34 * v; cx(c, x, y, m.w, m.h, 18, '#14060a'); lisa(c); c.lineWidth = 7; c.strokeStyle = i.cor; c.stroke(); const lx = x + 138, ly = y + m.h / 2 - 34 + 5 * sin(TAU * t * 2); c.lineWidth = 20; c.strokeStyle = '#d7dbe6'; c.beginPath(); c.arc(lx, ly - 22, 40, PI, TAU); c.lineTo(lx + 40, ly + 6); c.moveTo(lx - 40, ly - 22); c.lineTo(lx - 40, ly + 6); c.stroke(); cx(c, lx - 66, ly, 132, 104, 16, i.cor); c.fillStyle = '#14060a'; for (const l of [-1, 1]) { c.beginPath(); c.arc(lx + l * 24, ly + 42, 13, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(lx, ly + 54); c.lineTo(lx + 9, ly + 70); c.lineTo(lx - 9, ly + 70); c.fill(); for (let k = -2; k <= 2; k++) c.fillRect(lx + k * 12 - 3, ly + 80, 6, 14);
        esq(c); c.fillStyle = '#ff6f80'; letra(c, 44, 900); let yy = y + 56; for (const s of m.l) { cabe(c, s, 44, 570, (q, z) => letra(q, z, 900)); c.fillText(s, x + 268, yy); yy += 50; } c.fillStyle = '#ffffff'; letra(c, 32, 500); for (const s of m.m) { c.fillText(s, x + 268, yy); yy += 40; }
        const r = 10799 - floor(volta(t) * 36) * 7, d2 = (n) => String(n).padStart(2, '0'); mono(c, 56); c.fillStyle = v > .4 ? '#ffd23f' : '#c9960c'; const s = `${d2(floor(r / 3600))}:${d2(floor(r / 60) % 60)}:${d2(r % 60)}`; c.fillText(s, x + 268, y + m.h - 50); if (m.d) { const w = c.measureText(s).width; c.fillStyle = '#d9b9bf'; cabe(c, m.d, 27, 540 - w, (q, z) => letra(q, z, 500)); c.fillText(m.d, x + 294 + w, y + m.h - 48); }
      }
    },
    senha: {
      medir: (c, i) => { const [a, b, d] = partes(i, 'admin', '123456', 'ACESSO LIBERADO'); return { a, b, d, w: 720, h: 420 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, fim = inteiro || t < .05, n = fim ? m.b.length : floor(m.b.length * min(1, max(0, (t - .12) / .34))), ok = fim || t > .58; sombra(c); cx(c, x, y, m.w, m.h, 24, '#10141f'); lisa(c); c.lineWidth = 3; c.strokeStyle = '#38415a'; c.stroke(); esq(c);
        [['Usuário', m.a, 0], ['Senha', m.b.slice(0, n), 1]].forEach(([rotulo, valor, k]) => { const yy = y + 28 + k * 134; c.fillStyle = '#9aa6c2'; letra(c, 27, 600); c.fillText(rotulo, x + 40, yy + 16); cx(c, x + 40, yy + 38, m.w - 80, 76, 12, '#1c2333'); c.lineWidth = 3; c.strokeStyle = k && !ok ? i.cor : '#38415a'; c.stroke(); c.fillStyle = '#ffffff'; cabe(c, valor, 40, m.w - 130, mono); c.fillText(valor, x + 62, yy + 78); if (k && !ok && volta(t * 6) < .6) c.fillRect(x + 66 + c.measureText(valor).width, yy + 57, 4, 40); });
        const esc = ok ? 1 + (fim ? 0 : .12 * max(0, 1 - (t - .58) / .08)) : 1; c.save(); c.translate(0, y + 350); c.scale(esc, esc); if (ok) { c.shadowColor = i.cor; c.shadowBlur = 30; } cx(c, -m.w / 2 + 40, -38, m.w - 80, 76, 12, ok ? i.cor : '#2a3145'); lisa(c); meio(c); const s = ok ? m.d : 'Verificando' + '.'.repeat(1 + floor(volta(t) * 24) % 3); c.fillStyle = ok ? (escuro(i.cor) ? '#ffffff' : '#07110b') : '#9aa6c2'; cabe(c, s, 36, m.w - 130, (q, z) => letra(q, z, 800)); c.fillText(s, 0, 2); c.restore();
      }
    },
    robo: {
      medir: (c, i) => { const [a, b] = partes(i, 'Não sou um robô', ''); letra(c, 42, 600); return { a, b, w: min(900, max(500, c.measureText(a).width) + 290), h: b ? 214 : 168 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, fim = inteiro || t < .06, certo = fim || t > .52, roda = !certo && t > .32, my = y + 84; sombra(c); cx(c, x, y, m.w, m.h, 10, '#f9f9fb'); lisa(c); c.lineWidth = 3; c.strokeStyle = '#cfd3dc'; c.stroke();
        if (certo) { const v = fim ? 1 : suave((t - .52) / .08); c.strokeStyle = i.cor; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 44, my + 2); c.lineTo(x + 44 + 20 * min(1, v * 2), my + 2 + 20 * min(1, v * 2)); if (v > .5) c.lineTo(x + 64 + 40 * (v - .5) * 2, my + 22 - 46 * (v - .5) * 2); c.stroke(); } else if (roda) { c.strokeStyle = i.cor; c.lineWidth = 9; c.lineCap = 'round'; const q = TAU * t * 5; c.beginPath(); c.arc(x + 74, my, 27, q, q + 4.2); c.stroke(); } else { c.strokeStyle = '#8d94a5'; c.lineWidth = 5; c.beginPath(); c.roundRect(x + 44, my - 30, 60, 60, 6); c.stroke(); }
        esq(c); c.fillStyle = '#1d212b'; cabe(c, m.a, 42, m.w - 270, (q, z) => letra(q, z, 600)); c.fillText(m.a, x + 134, my + 2); if (m.b && certo) { c.fillStyle = '#5c6476'; cabe(c, m.b, 28, m.w - 90, (q, z) => letra(q, z, 500)); c.fillText(m.b, x + 44, y + 172); }
        const rx = x + m.w - 78, ry = my + 4 * sin(TAU * t * 2); c.strokeStyle = '#8d94a5'; c.lineWidth = 5; c.beginPath(); c.moveTo(rx, ry - 34); c.lineTo(rx, ry - 50); c.stroke(); c.fillStyle = i.cor; c.beginPath(); c.arc(rx, ry - 53, 8, 0, TAU); c.fill(); cx(c, rx - 42, ry - 36, 84, 70, 16, '#5b6a8f'); cx(c, rx - 31, ry - 22, 62, 30, 13, '#151a28'); c.fillStyle = '#7fe9ff'; for (const l of [-1, 1]) { c.beginPath(); c.arc(rx + l * 14, ry - 7, volta(t * 2) > .92 ? 2 : 7, 0, TAU); c.fill(); } cx(c, rx - 18, ry + 17, 36, 6, 3, '#dfe6f5');
        if (!fim && t < .95) { const v = suave((t - .06) / .22), s = suave((t - .7) / .25); seta(c, x + m.w * .72 + (x + 78 - x - m.w * .72) * v + s * 330, y + m.h + 40 + (my + 6 - y - m.h - 40) * v + s * 140, 1.1 - (t > .29 && t < .34 ? .15 : 0)); }
      }
    },
    golpe: {
      medir: (c, i) => { const [a, b, d] = partes(i, 'Você ganhou um prêmio!', 'Clique aqui', 'GOLPE'); letra(c, 40, 700); const l = linhas(c, a || ' ', 560).slice(0, 3); return { l, b: b || 'Clique aqui', d: d || 'GOLPE', w: 820, h: l.length * 48 + 196 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, fim = inteiro || t < .05, k = fim ? 1 : suave((t - .52) / .07); sombra(c); cx(c, x, y, m.w, m.h, 24, '#ffffff'); lisa(c); cx(c, x + 30, y + 30, 112, 112, 24, '#ffe2ef'); c.save(); c.translate(x + 86, y + 90); c.rotate(.09 * sin(TAU * t * 4)); cx(c, -34, -12, 68, 46, 5, '#ff2f92'); cx(c, -40, -26, 80, 20, 5, '#ff62ae'); c.fillStyle = '#ffd23f'; c.fillRect(-7, -26, 14, 60); c.lineWidth = 7; c.strokeStyle = '#ffd23f'; for (const l of [-1, 1]) { c.beginPath(); c.ellipse(l * 14, -36, 14, 8, l * .5, 0, TAU); c.stroke(); } c.restore();
        esq(c); c.fillStyle = '#8a90a0'; letra(c, 25, 500); c.fillText('premio-confiavel@naoegolpe.example', x + 172, y + 44); c.fillStyle = '#171a22'; letra(c, 40, 700); m.l.forEach((s, n) => c.fillText(s, x + 172, y + 90 + n * 48)); const by = y + m.h - 92, aperta = !fim && t > .44 && t < .5 ? 5 : 0; letra(c, 34, 700); const bw = min(600, c.measureText(m.b).width + 90); cx(c, x + 172, by + aperta, bw, 64, 32, '#1f6bff'); meio(c); c.fillStyle = '#ffffff'; cabe(c, m.b, 34, bw - 50); c.fillText(m.b, x + 172 + bw / 2, by + 33 + aperta);
        if (!fim && t < .52) { const v = suave((t - .08) / .32); seta(c, x + m.w - 60 + (x + 172 + bw * .6 - x - m.w + 60) * v, y + m.h + 60 + (by + 30 - y - m.h - 60) * v, 1.2); }
        if (k > 0 && (fim || t > .52)) { const s = fim ? 1 : 1 + 1.4 * (1 - k); c.save(); c.globalAlpha = k; c.translate(x + m.w * .62, y + m.h * .56); c.rotate(-.17); c.scale(s, s); let tam = 104; letra(c, tam, 900); while (c.measureText(m.d).width > 540 && tam > 30) letra(c, tam -= 3, 900); const w = c.measureText(m.d).width + 56, a = tam * 1.3; cx(c, -w / 2, -a / 2, w, a, 16, 'rgba(255,255,255,.86)'); c.lineWidth = 11; c.strokeStyle = i.cor; c.stroke(); meio(c); c.fillStyle = i.cor; c.fillText(m.d, 0, 5); c.restore(); }
      }
    }
  };

  /* ---------- molduras: (x, y, l, a) é a caixa toda, e b é a foto ---------- */
  function janela(c, tipo, b, x, y, l, a, t, cor, inteiro) {
    const topo = b.y - y, pe = b.y + b.a, rod = y + a - pe, s = min(1, l / 620);
    if (tipo === 'linux') {
      cx(c, x, y, l, a, 18, '#241b26'); lisa(c); c.lineWidth = 3; c.strokeStyle = '#5d4a61'; c.stroke(); meio(c); c.fillStyle = '#ffffff'; cabe(c, 'voce@linux: ~/fotos', 27, l - 210); c.fillText('voce@linux: ~/fotos', x + l / 2, y + topo / 2); [['#6b5a70', 0], ['#6b5a70', 1], ['#ff6a2b', 2]].forEach(([k, n]) => { const px = x + l - 106 + n * 38, py = y + topo / 2; c.fillStyle = k; c.beginPath(); c.arc(px, py, 14, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); if (n === 0) { c.moveTo(px - 5, py + 4); c.lineTo(px + 5, py + 4); } else if (n === 1) c.rect(px - 5, py - 5, 10, 10); else { c.moveTo(px - 5, py - 5); c.lineTo(px + 5, py + 5); c.moveTo(px + 5, py - 5); c.lineTo(px - 5, py + 5); } c.stroke(); });
      const cmd = 'sudo ./arrasar --agora', n = inteiro || t < .05 ? cmd.length : floor(cmd.length * min(1, max(0, (t - .1) / .5))), pr = 'voce@linux:~$ ', tam = cabe(c, pr + cmd + ' _', 32, l - 60, mono), my = pe + rod / 2 + 2; mono(c, tam); esq(c); c.fillStyle = '#7ee787'; c.fillText(pr, x + 24, my); const w = c.measureText(pr).width; c.fillStyle = '#ffffff'; c.fillText(cmd.slice(0, n), x + 24 + w, my); if (volta(t * 5) < .6) c.fillRect(x + 28 + w + c.measureText(cmd.slice(0, n)).width, my - tam * .48, tam * .5, tam * .92);
    }
    if (tipo === 'windows') {
      relevo(c, x, y, l, a); lisa(c); barraRetro(c, x + 7, y + 7, l - 14, 'foto_da_lenda.exe', topo - 13); const my = pe + rod / 2, bw = 150 * s; relevo(c, x + 12, my - 24, bw, 48); const cores = ['#ff4d5e', '#25b34b', '#ffb800', '#2f7bff']; c.save(); c.translate(x + 38, my); c.transform(1, -.12, 0, 1, 0, 0); cores.forEach((k, n) => { c.fillStyle = k; c.beginPath(); c.arc((n % 2 ? 9 : -9), n > 1 ? 9 : -9, 7.5, 0, TAU); c.fill(); }); c.restore(); esq(c); c.fillStyle = '#101010'; cabe(c, 'Iniciar', 27, bw - 60); c.fillText('Iniciar', x + 60, my + 1);
      const px = x + 24 + bw, pw = l - bw - 40 - 120 * s, v = inteiro || t < .04 ? 1 : volta(t); if (pw > 60) { relevo(c, px, my - 21, pw, 42, false); c.fillStyle = '#1c3fc4'; for (let k = 0, n = floor((pw - 14) / 22); k < n; k++) if (k / n < v) c.fillRect(px + 8 + k * 22, my - 14, 17, 28); } relevo(c, x + l - 12 - 112 * s, my - 24, 112 * s, 48, false); meio(c); c.fillStyle = '#101010'; cabe(c, '17:59', 27, 112 * s - 16); c.fillText(volta(t * 2) < .5 ? '17:59' : '17 59', x + l - 12 - 56 * s, my + 1);
    }
    if (tipo === 'mac') {
      cx(c, x, y, l, a, 22, '#ecebf0'); lisa(c); c.lineWidth = 2; c.strokeStyle = '#bdbac4'; c.stroke(); ['#ff5f57', '#febc2e', '#28c840'].forEach((k, n) => { c.fillStyle = k; c.beginPath(); c.arc(x + 32 + n * 34, y + topo / 2, 11.5, 0, TAU); c.fill(); }); meio(c); c.fillStyle = '#46434e'; cabe(c, 'Foto linda', 28, l - 260); c.fillText('Foto linda', x + l / 2, y + topo / 2);
      /* Doca: a onda passa pelos ícones, e um deles pula. */
      const n = max(3, min(9, floor((l - 60) / 84))), p = min(84, (l - 50) / n), dy = pe + rod - 14, dw = n * p + 18, onda = inteiro ? -9 : -2 + (n + 4) * volta(t); cx(c, x + l / 2 - dw / 2, dy - 78, dw, 78, 22, 'rgba(90,84,110,.28)');
      const icones = [['#ff5f8f', '♥'], ['#2f9bff', '✉'], ['#34c759', '☎'], ['#ff9f0a', '♫'], ['#5e5ce6', '★'], ['#111318', '>_'], ['#14b8c4', '☁'], ['#ff453a', '▶'], ['#8e8e93', '⚙']];
      for (let k = 0; k < n; k++) { const e = 1 + .42 * Math.exp(-((k - onda) ** 2) / 1.1), pulo = !inteiro && k === 5 % n ? 24 * abs(sin(TAU * t * 2)) * (t > .2 && t < .7 ? 1 : 0) : 0, z = (p - 24) * e, ix = x + l / 2 + (k - (n - 1) / 2) * p, iy = dy - 10 - z - pulo; const g = c.createLinearGradient(0, iy, 0, iy + z); g.addColorStop(0, icones[k][0] + 'cc'); g.addColorStop(1, icones[k][0]); cx(c, ix - z / 2, iy, z, z, z * .24, '#ffffff'); cx(c, ix - z / 2, iy, z, z, z * .24, g); c.fillStyle = '#ffffff'; c.font = `700 ${z * .5}px "Segoe UI Symbol","Apple Symbols",${FONTE}`; c.fillText(icones[k][1], ix, iy + z * .53); }
    }
  }

  /* ---------- fundos ---------- */
  function base(c, L, A, cor) { const g = c.createLinearGradient(0, 0, L, A); g.addColorStop(0, cor.escuro); g.addColorStop(1, cor.tela); c.fillStyle = g; c.fillRect(0, 0, L, A); }
  const REGISTRO = ['iniciando o café', 'montando /dev/sofa', 'carregando paciência', 'ssh: conexão aceita', 'procurando o cabo', 'firewall: ativo', 'backup concluído', 'cron: hora do lanche', 'kernel: tudo bem por aqui', 'dns: sempre ele', 'limpando /tmp', 'sudo: senha aceita', 'gato no teclado', 'usb: conectado', 'fsck: disco feliz', 'reza do plantão: ok'];
  function registros(c, L, A, t, cor) {
    c.fillStyle = cor.tela; c.fillRect(0, 0, L, A); const alt = 40, n = 16, col = 520; mono(c, 24); esq(c); for (let q = 0; q < ceil(L / col); q++) { const sobe = volta(t + sorte(q + 3)) * n * alt; for (let k = -n; k < ceil(A / alt) + n; k++) { const z = ((k % n) + n) % n, y = k * alt - sobe; if (y < -alt || y > A + alt) continue; const s = REGISTRO[(z * 5 + q * 3) % n], ruim = (z + q) % 7 === 3; c.globalAlpha = .85; c.fillStyle = ruim ? '#ff5a6b' : cor.vivo; c.fillText(ruim ? '[ERRO]' : '[ OK ]', q * col + 16, y); c.globalAlpha = .5; c.fillStyle = cor.luz; c.fillText(s, q * col + 116, y); } } c.globalAlpha = 1;
  }
  function janelas(c, L, A, t, cor) {
    base(c, L, A, cor); const n = 16; for (let k = 0; k < n; k++) { const z = .55 + .6 * k / n, l = 250 * z, a = 170 * z, v = volta(t + sorte(k + 2)), x = (sorte(k * 7) * 1.15 - .1) * L + 26 * sin(TAU * (t + sorte(k))), y = A + 40 - v * (A + a + 80); c.save(); c.globalAlpha = .4 + .55 * k / n; c.translate(x, y); c.rotate(.12 * sin(TAU * (t + sorte(k + 5)))); relevo(c, 0, 0, l, a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, cor.medio); g.addColorStop(1, cor.vivo); c.fillStyle = g; c.fillRect(6, 6, l - 12, 28 * z); c.fillStyle = '#ffffff'; for (let q = 0; q < 3; q++) c.fillRect(l - 24 - q * 20 * z, 11, 13 * z, 13 * z); c.fillStyle = cor.escuro; for (let q = 0; q < 3; q++) c.fillRect(20, (58 + q * 28) * z, l * [.7, .5, .62][q], 11 * z); c.restore(); }
  }
  function pinguins(c, L, A, t, cor) {
    const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, cor.tela); g.addColorStop(.6, cor.escuro); g.addColorStop(1, cor.medio); c.fillStyle = g; c.fillRect(0, 0, L, A); for (let k = 0; k < 40; k++) { c.globalAlpha = .35 + .55 * sin(TAU * (t + sorte(k))) ** 2; c.fillStyle = cor.luz; c.beginPath(); c.arc(sorte(k + 9) * L, sorte(k + 60) * A, 2 + 3 * sorte(k + 90), 0, TAU); c.fill(); } c.globalAlpha = 1;
    const fila = 4, alt = A / fila; for (let j = 0; j < fila; j++) { const s = .62 + .1 * j, passo = 210 * s / .7, n = ceil(L / passo) + 2, d = j % 2 ? -1 : 1, y = (j + 1) * alt - 14; c.fillStyle = cor.luz; c.globalAlpha = .16; c.fillRect(0, y - 5, L, 9); c.globalAlpha = 1; for (let k = -1; k < n; k++) pinguim(c, (k + .5 + d * volta(t)) * passo, y, s, volta(t * 4.5 + k * .5), { cor: cor.vivo }); }
  }
  /* Os mesmos pinguins passando na frente da foto. Vizinhos pisam trocado, e o passo e meio do laço faz um virar o outro. */
  function fila(c, L, A, t, cor) { const s = min(L, A) / 1100, passo = 270 * s, n = ceil(L / passo) + 1; for (let k = -1; k < n; k++) pinguim(c, (k + .5 + volta(t)) * passo, A - 10 * s, s, volta(t * 4.5 + k * .5), { cor: cor.vivo }); }
  Object.assign(LISTA, { registros: ['Registros do sistema', registros, 'Ciber'], janelas: ['Janelas voando', janelas, 'Ciber'], pinguins: ['Marcha dos pinguins', pinguins, 'Ciber'] });
  P.ciber = { FORMAS: F, janela, pinguim, fila };
})(typeof globalThis !== 'undefined' ? globalThis : this);
