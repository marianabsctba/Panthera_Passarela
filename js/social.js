/* Conversa de mensagens, conquista de videogame e carta colecionável. Tudo fecha o laço em t = 1, e t = 0 mostra a peça completa. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, volta, metal, carimbo } = P.cenas, { sin, cos, min, max, floor, abs, PI } = Math;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const letra = (c, tam, peso = 700) => { c.font = `${peso} ${tam}px ${FONTE},${EMOJI}`; }, sombra = (c) => { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.shadowOffsetY = 9; }, lisa = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  const cx = (c, x, y, l, a, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, max(0, l), max(0, a), r); c.fill(); };
  const suave = (v) => { v = min(1, max(0, v)); return v * v * (3 - 2 * v); }, textos = (i) => i.texto.split('→').map((x) => x.trim());
  const clara = (cor) => { const [r, g, b] = [1, 3, 5].map((k) => parseInt(cor.slice(k, k + 2), 16)); return .3 * r + .59 * g + .11 * b > 158; }, tinta = (cor) => (clara(cor) ? '#1a0b14' : '#ffffff');
  function cabe(c, s, tam, larg, peso = 700) { for (letra(c, tam, peso); c.measureText(s).width > larg && tam > 12; letra(c, tam, peso)) tam--; return tam; }
  function linhas(c, s, larg) { const l = ['']; for (const p of s.split(/\s+/)) { const j = (l.at(-1) + ' ' + p).trim(); if (l.at(-1) && c.measureText(j).width > larg) l.push(p); else l[l.length - 1] = j; } return l; }

  /* Quando cada mensagem chega. Antes das que vêm do outro lado, os três pontinhos. */
  const CHEGA = [.2, .42, .68];
  /* Alfinete com a ponta em (0, 0). */
  function alfinete(c, r, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * .35, -r * .8, -r, -r * 1.15, -r, -r * 1.85); c.arc(0, -r * 1.85, r, PI, TAU); c.bezierCurveTo(r, -r * 1.15, r * .35, -r * .8, 0, 0); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -r * 1.85, r * .42, 0, TAU); c.fill();
  }
  /* Caminho inventado, que chega ao alfinete em (0, 0). */
  const ROTA = [[-330, 92], [-236, 92], [-196, 22], [-96, 40], [-60, 78], [0, 0]], TRECHOS = ROTA.slice(1).map((p, k) => Math.hypot(p[0] - ROTA[k][0], p[1] - ROTA[k][1])), INTEIRA = TRECHOS.reduce((a, b) => a + b, 0);
  function naRota(v) { let d = min(1, max(0, v)) * INTEIRA; for (let k = 0; k < TRECHOS.length; k++) { if (d <= TRECHOS[k] || k === TRECHOS.length - 1) { const q = min(1, d / TRECHOS[k]), [a, b] = [ROTA[k], ROTA[k + 1]]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; } d -= TRECHOS[k]; } }

  const FORMAS = {
    /* Localização de mentira: o mapa é inventado e nada é lido do aparelho. */
    mapa: {
      medir(c, i) { const [a = '', b = '', d = ''] = textos(i); return { a, b, d, w: 760, h: 300 + (a ? 66 : 14) + (b ? 44 : 0) + (d ? 50 : 0) + 18 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, alto = 300, ox = x + m.w * .56, oy = y + 172; sombra(c); cx(c, x, y, m.w, m.h, 30, '#ffffff'); lisa(c);
        c.save(); c.beginPath(); c.roundRect(x, y, m.w, alto, [30, 30, 0, 0]); c.clip(); c.fillStyle = '#e9ece6'; c.fillRect(x, y, m.w, alto); c.translate(ox, oy);
        c.fillStyle = '#bfe3b4'; c.beginPath(); c.roundRect(-300, -170, 150, 120, 22); c.fill(); c.beginPath(); c.roundRect(120, 40, 180, 120, 22); c.fill(); c.fillStyle = '#a9d8f2'; c.beginPath(); c.moveTo(90, -210); c.bezierCurveTo(140, -120, 250, -120, 350, -60); c.lineTo(350, -210); c.fill();
        c.lineCap = c.lineJoin = 'round'; for (const [larg, cor] of [[30, '#cfd3cc'], [22, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = larg; for (const r of [[[-450, 92], [-236, 92], [-196, 22], [-96, 40], [-60, 78], [0, 0], [60, -70], [350, 10]], [[-236, 92], [-190, 140]], [[-196, 22], [-130, -220]], [[60, -70], [40, -220]], [[-60, 78], [-20, 140]], [[60, -70], [90, 140]]]) { c.beginPath(); r.forEach((p) => c.lineTo(...p)); c.stroke(); } }
        c.strokeStyle = i.cor; c.lineWidth = 9; c.setLineDash([1, 19]); c.lineDashOffset = -40 * t * 3; c.beginPath(); ROTA.forEach((p) => c.lineTo(...p)); c.stroke(); c.setLineDash([]);
        for (let k = 0; k < 2; k++) { const v = volta(t * 2 + k / 2); c.globalAlpha = .55 * (1 - v); c.strokeStyle = i.cor; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 14 + 74 * v, 7 + 37 * v, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
        /* Quem vem chegando anda, desiste perto do fim e volta. */
        const v = .46 - .4 * cos(TAU * t), [px, py] = naRota(v); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, 27, 0, TAU); c.fill(); c.fillStyle = '#000000'; letra(c, 36); c.save(); c.translate(px, py + 2); if (sin(TAU * t) > 0) c.scale(-1, 1); c.fillText('🐢', 0, 0); c.restore();
        const pulo = inteiro ? 0 : abs(sin(TAU * t * 2)); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 24 - 9 * pulo, 9 - 3 * pulo, 0, 0, TAU); c.fill(); c.translate(0, -26 * pulo); alfinete(c, 44, i.cor); c.restore();
        c.textAlign = 'left'; c.textBaseline = 'middle'; let yy = y + alto; if (m.a) { c.fillStyle = '#17131c'; cabe(c, m.a, 46, m.w - 60, 800); c.fillText(m.a, x + 30, yy + 44); yy += 66; } else yy += 14; if (m.b) { c.fillStyle = '#5d5766'; cabe(c, m.b, 32, m.w - 60, 500); c.fillText(m.b, x + 30, yy + 21); yy += 44; } if (m.d) { c.fillStyle = clara(i.cor) ? '#17131c' : i.cor; cabe(c, m.d, 32, m.w - 60, 700); c.fillText(m.d, x + 30, yy + 23); }
      }
    },
    /* Etiqueta pequena, só com o alfinete e o nome do lugar. */
    lugar: {
      medir(c, i) { const s = textos(i).join(' ') || ' '; const tam = cabe(c, s, 50, 860, 800); return { s, tam, w: c.measureText(s).width + 142, h: 100 }; },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, pulo = inteiro ? 0 : abs(sin(TAU * t * 2)); sombra(c); cx(c, x, -50, m.w, 100, 50, '#ffffff'); lisa(c); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + 58, 31, 15 - 5 * pulo, 5, 0, 0, TAU); c.fill(); c.save(); c.translate(x + 58, 30 - 12 * pulo); alfinete(c, 23, i.cor); c.restore(); c.fillStyle = '#17131c'; c.textAlign = 'left'; c.textBaseline = 'middle'; letra(c, m.tam, 800); c.fillText(m.s, x + 100, 3);
      }
    },
    conversa: {
      medir(c, i) {
        const [nome = '', ...m] = textos(i); letra(c, 38, 600); let y = 128; const l = m.slice(0, 3).map((s, k) => ({ s, k })).filter((x) => x.s).map(({ s, k }) => { const q = linhas(c, s, 470).slice(0, 4), b = { l: q, minha: k === 1, k, y, w: max(...q.map((x) => c.measureText(x).width)) + 56, h: q.length * 48 + 34 }; y += b.h + 16; return b; });
        return { nome: nome || 'Contato', l, w: 720, h: y + 14 };
      },
      pintar(c, i, m, t, inteiro) {
        const x = -m.w / 2, y = -m.h / 2, fim = inteiro || t < .06, agora = m.l.find((b) => !b.minha && t < CHEGA[b.k] && t > CHEGA[b.k] - .15), digita = !fim && !!agora; sombra(c); cx(c, x, y, m.w, m.h, 30, '#15131b'); lisa(c); c.save(); c.beginPath(); c.roundRect(x, y, m.w, m.h, 30); c.clip(); c.fillStyle = '#24202d'; c.fillRect(x, y, m.w, 104); c.restore();
        c.fillStyle = i.cor; c.beginPath(); c.arc(x + 62, y + 52, 34, 0, TAU); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tinta(i.cor); letra(c, 36, 800); c.fillText([...m.nome][0].toUpperCase(), x + 62, y + 54); c.textAlign = 'left'; c.fillStyle = '#ffffff'; cabe(c, m.nome, 36, m.w - 160); c.fillText(m.nome, x + 114, y + 37); c.fillStyle = digita ? '#5fe39a' : '#a49dae'; letra(c, 25, 500); c.fillText(digita ? 'digitando…' : 'on-line', x + 114, y + 75);
        for (const b of m.l) {
          const h = CHEGA[b.k], bx = b.minha ? x + m.w - 24 - b.w : x + 24, by = y + b.y; if (!fim && t < h) { if (b === agora) { cx(c, bx, by, 118, 66, 26, '#332e3d'); for (let p = 0; p < 3; p++) { c.fillStyle = '#c9c2d4'; c.beginPath(); c.arc(bx + 34 + p * 25, by + 33 - 8 * max(0, sin(TAU * (t * 9 - p * .16))), 7.5, 0, TAU); c.fill(); } } continue; }
          const v = fim ? 1 : suave((t - h) / .045), s = .6 + .4 * v; c.save(); c.globalAlpha *= v; c.translate(b.minha ? bx + b.w : bx, by + b.h); c.scale(s, s); cx(c, b.minha ? -b.w : 0, -b.h, b.w, b.h, b.minha ? [28, 28, 6, 28] : [28, 28, 28, 6], b.minha ? i.cor : '#332e3d'); c.fillStyle = b.minha ? tinta(i.cor) : '#ffffff'; letra(c, 38, 600); b.l.forEach((q, n) => c.fillText(q, (b.minha ? -b.w : 0) + 28, -b.h + 42 + n * 48)); c.restore();
        }
      }
    },
    /* O aviso nasce como um círculo, abre com o texto e solta brilhos. */
    conquista: {
      medir(c, i) { const [a = '', b = '', d = ''] = textos(i); letra(c, 46, 800); const w = c.measureText(b).width; letra(c, 28, 600); return { a, b, d, w: min(980, max(w, c.measureText(a).width) + 210 + (d ? 150 : 40)), h: 156 }; },
      pintar(c, i, m, t, inteiro) {
        const fim = inteiro || t < .06, some = fim ? 1 : t < .14 ? 1 - suave((t - .06) / .07) : suave((t - .2) / .06), abre = fim ? 1 : t < .14 ? 1 - suave((t - .06) / .05) : suave((t - .27) / .12); if (some <= 0) return; const l = m.h + (m.w - m.h) * abre, x = -l / 2, y = -m.h / 2, r = m.h / 2, mx = x + r;
        c.save(); c.scale(some, some); sombra(c); cx(c, x, y, l, m.h, r, '#1b1922'); lisa(c); c.lineWidth = 4; c.strokeStyle = '#ffffff30'; c.stroke();
        c.save(); c.translate(mx, 0); c.rotate(TAU * t / 12); c.fillStyle = i.cor; c.globalAlpha *= .35; for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -r + 9); c.lineTo(13, -r + 9); c.fill(); } c.restore();
        const g = c.createLinearGradient(mx - 50, -50, mx + 50, 50); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, i.cor); g.addColorStop(1, i.cor); c.fillStyle = g; c.beginPath(); c.arc(mx, 0, 54, 0, TAU); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; letra(c, 58); c.fillStyle = '#ffffff'; c.save(); c.translate(mx, 4); c.rotate(.12 * sin(TAU * t * 2)); c.fillText('🏆', 0, 0); c.restore();
        if (abre > .02) { c.save(); c.beginPath(); c.roundRect(x, y, l, m.h, r); c.clip(); c.globalAlpha *= suave((abre - .4) / .6); c.textAlign = 'left'; const larg = m.w - m.h - (m.d ? 170 : 54), tx = x + m.h + 6; c.fillStyle = clara(i.cor) || i.cor === '#ffffff' ? i.cor : '#ffd86b'; cabe(c, m.a, 28, larg, 600); c.fillText(m.a, tx, -30); c.fillStyle = '#ffffff'; cabe(c, m.b, 46, larg, 800); c.fillText(m.b, tx, 20); if (m.d) { c.textAlign = 'right'; c.fillStyle = i.cor; cabe(c, m.d, 44, 124, 800); c.fillText(m.d, x + m.w - 34, 4); } c.restore(); }
        for (let k = 0; k < 7; k++) { const v = volta(t * 2 + k / 7), q = k * TAU / 7 + .4; c.globalAlpha = some * sin(PI * v) * abre; carimbo(c, 'estrela', mx + cos(q) * (r * .6 + 62 * v), sin(q) * (r * .6 + 62 * v), 15 * (1 - .4 * v), q, k % 2 ? '#ffffff' : i.cor, .35); } c.restore();
      }
    }
  };

  /* ---------- carta colecionável: (x, y, l, a) é a caixa toda, e b é a foto ---------- */
  const CARTA = { nome: 'A Lenda do SOC', raridade: 'Lendária', poder1: 'Café 99', poder2: 'Paciência 3', poder3: 'Leitura de logs 87', frase: 'Já viu coisas que o firewall não acreditaria.' };
  /* "Café 99" vira nome e valor. Sem número, vira só o nome. */
  function poder(s) { const m = /^(.*?)[\s:→]*?(\d{1,3})\s*$/.exec(s); return m && m[1].trim() ? { nome: m[1].trim(), valor: +m[2] } : { nome: s.trim(), valor: null }; }
  function carta(c, b, x, y, l, a, t, cor, dados, inteiro) {
    const d = { ...CARTA, ...dados }, by = b.y + b.a, topo = b.y - y, p = min(1, l / 620), brilho = [cor.base, '#fff3c4', cor.vivo, '#ffffff', cor.base];
    cx(c, x, y, l, a, 40, metal(c, x, y, x + l, y + a, t, brilho)); lisa(c); cx(c, x + 13, y + 13, l - 26, a - 26, 29, cor.escuro); c.save(); c.beginPath(); c.roundRect(x + 13, y + 13, l - 26, a - 26, 29); c.clip(); const f = c.createLinearGradient(x, y, x + l, y + a); f.addColorStop(0, cor.medio); f.addColorStop(.5, cor.escuro); f.addColorStop(1, cor.medio); c.fillStyle = f; c.fillRect(x, y, l, a); c.restore();
    c.textBaseline = 'middle'; c.textAlign = 'right'; const r = d.raridade.toUpperCase(); cabe(c, r, 29, l * .32, 800); const rl = c.measureText(r).width + 32; cx(c, x + l - 30 - rl, y + topo / 2 - 14, rl, 44, 22, metal(c, x + l - rl - 30, 0, x + l - 30, 0, t, brilho)); c.fillStyle = '#1a0b14'; c.fillText(r, x + l - 46, y + topo / 2 + 9); c.textAlign = 'left'; c.fillStyle = '#ffffff'; cabe(c, d.nome, 46, l - rl - 84, 800); c.fillText(d.nome, x + 34, y + topo / 2 + 8);
    c.lineWidth = 5; c.strokeStyle = metal(c, b.x, b.y, b.x + b.l, by, volta(t + .3), brilho); c.strokeRect(b.x - 2, b.y - 2, b.l + 4, b.a + 4);
    const l3 = [d.poder1, d.poder2, d.poder3].map(poder).filter((q) => q.nome), alto = d.frase ? 69 : 86, y0 = by + 48;
    l3.forEach((q, k) => {
      const yy = y0 + k * alto, meio = x + l * .5, larg = l * .5 - 116 * p, v = q.valor === null ? 0 : min(1, q.valor / 100), enche = inteiro || t < .06 ? 1 : suave((t - .1 - k * .07) / .32); c.textAlign = 'left'; c.fillStyle = '#ffffff'; cabe(c, q.nome, 42, q.valor === null ? l - 70 : l * .5 - 48, 700); c.fillText(q.nome, x + 34, yy); if (q.valor === null) return;
      cx(c, meio, yy - 13, larg, 26, 13, 'rgba(255,255,255,.16)'); cx(c, meio, yy - 13, max(26, larg * v * enche), 26, 13, metal(c, meio, 0, meio + larg, 0, t, [cor.base, cor.vivo, cor.luz, cor.vivo, cor.base])); c.textAlign = 'right'; c.fillStyle = '#ffffff'; letra(c, 42, 800); c.fillText(String(Math.round(q.valor * enche)), x + l - 34, yy);
    });
    if (d.frase) { c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.82)'; const s = `“${d.frase}”`; let tam = 36; const fonte = () => { c.font = `italic 500 ${tam}px Georgia,"Times New Roman",serif`; }; for (fonte(); c.measureText(s).width > l - 70 && tam > 13; fonte()) tam--; c.fillText(s, x + l / 2, y + a - 42); }
  }
  /* Reflexo que atravessa a carta inteira, por cima da foto. */
  function reflexo(c, x, y, l, a, t) {
    c.save(); c.beginPath(); c.roundRect(x, y, l, a, 40); c.clip(); c.globalCompositeOperation = 'overlay'; const k = (l + a) * (volta(t) * 1.7 - .35), g = c.createLinearGradient(x + k - 240, y, x + k, y + 240); ['#ffffff00', '#ff5fa899', '#ffe66bbb', '#ffffffee', '#6bffd9bb', '#7f8bff99', '#ffffff00'].forEach((q, n) => g.addColorStop(n / 6, q)); c.fillStyle = g; c.fillRect(x, y, l, a);
    c.globalCompositeOperation = 'source-over'; for (let q = 0; q < 9; q++) { const s = P.cenas.sorte, v = max(0, sin(TAU * (t + s(q)))) ** 3; if (v < .05) continue; c.globalAlpha = v; carimbo(c, 'estrela', x + l * s(q + 20), y + a * s(q + 40), 20 * v, 0, '#ffffff', .22); } c.restore();
  }
  const BARALHO = {
    raridade: ['Lendária', 'Rara', 'Épica', 'Mítica', 'Edição café', 'Comum, mas querida', 'Única no plantão'],
    poder: ['Café 99', 'Paciência 3', 'Leitura de logs 87', 'Ctrl+C 100', 'Reuniões 12', 'Sono 98', 'Desculpas criativas 91', 'Senha forte 8', 'Resistência à segunda 4', 'Culpar o DNS 100', 'Memes por hora 95', 'Backup em dia 1', 'Sair do vim 0', 'Fé no deploy 77', 'Abas abertas 97', 'Ler a documentação 6', 'Caçar bug 93', 'Pix rápido 89'],
    frase: ['Já viu coisas que o firewall não acreditaria.', 'Funciona melhor depois das 10h.', 'Reinicia e resolve.', 'Nunca clicou no link. Quase nunca.', 'Alimenta-se de café e alertas.', 'Dizem que uma vez leu os termos de uso.', 'O estagiário tem medo. O DNS também.', 'Sobreviveu a três migrações.']
  };
  P.social = { FORMAS, CARTA, BARALHO, poder, carta, reflexo };
})(typeof globalThis !== 'undefined' ? globalThis : this);
