/* O que vai por cima da foto: figurinhas, selos, traços do pincel e chuva. Tudo fecha o laço em t = 1. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  const { suave, volta, TAU, carimbo, sorte, matrixNaFrente } = P.cenas, { sin, cos, PI, min, max, hypot, abs, round, ceil } = Math;
  const FONTE = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const FESTA = ['#ff3b4e', '#ffd23f', '#2ee07a', '#3fa9ff', '#ff6cc6', '#ffffff'];

  const FIGURAS = ['👑', '🕶️', '🎀', '❤️', '🔥', '🚀', '💎', '⭐', '🎉', '🥂', '🏆', '💼', '📣', '☕', '🐆', '🦄', '🍼', '🧸', '🎂', '🎈', '🎄', '🎅', '💅', '🧠', '👀', '🐛', '💸', '🫠'];
  /* [texto, forma, cor, movimento, emoji do centro, nome do botão] */
  const SELOS = [
    ['10.000 → seguidores', 'contador', '#ff1fa8', 'parado', '', '🔢 Contador'], ['31/12 → para o Ano Novo', 'contador', '#e8a51c', 'parado', '', '⏳ Faltam quantos dias'],
    ['OPEN TO WORK', 'giratorio', '#1f8a4c', 'parado', '💼'], ['#OPENTOWORK', 'pilula', '#1f8a4c', 'pulsar'], ['#CONTRATANDO', 'pilula', '#7a35e0', 'pulsar'], ['VAGA ABERTA', 'explosao', '#ff2d6f', 'pulsar'],
    ['ESTAMOS CONTRATANDO', 'giratorio', '#7a35e0', 'parado', '📣'], ['Disponível para freela', 'balao', '#1f7bff', 'flutuar'], ['PASSEI!', 'explosao', '#e8a51c', 'balancar'], ['Funciona na minha máquina', 'carimbo', '#d3203a', 'carimbar'],
    ['CUIDADO: DEPLOY NA SEXTA', 'faixa', '#ffd23f', 'parado'], ['Não é bug, é feature', 'balao', '#12a877', 'balancar'], ['Podia ser um e-mail', 'carimbo', '#d3203a', 'carimbar'], ['Funciono a café ☕', 'pilula', '#6b4226', 'tremer'],
    ['ACEITO PIX', 'explosao', '#12a877', 'pulsar'], ['Sênior em Ctrl+C', 'pilula', '#1f7bff', 'pular'], ['Aprovado pela minha mãe', 'carimbo', '#1f7bff', 'carimbar'], ['Já tentou reiniciar?', 'balao', '#7a35e0', 'pular'],
    ['HOJE NÃO TEM REUNIÃO', 'faixa', '#ff6cc6', 'parado'], ['SOBREVIVI A ' + new Date().getFullYear(), 'giratorio', '#ff2d6f', 'parado', '🫠'], ['Muita competência em um só lugar', 'alerta', '#ff2d3f', 'parado'], ['Usuário clicou no link', 'alerta', '#ff2d3f', 'tremer'], ['Analista sem café há 3 horas', 'alerta', '#ff9f1a', 'parado'], ['Sexta, 17h58: novo incidente', 'alerta', '#ff2d3f', 'tremer'],
    ['whoami → a lenda do SOC', 'terminal', '#19e36b', 'parado'], ['sudo contratar --agora → permissão concedida', 'terminal', '#19e36b', 'parado'],
    ['Seu nome → Seu cargo', 'tarja', '#1f5fbf', 'parado', '', '🪪 Nome e cargo'],
    ['Funcionário toma café → Especialistas afirmam: era o quinto do dia → Home office → 24°', 'jornal', '#14284f', 'parado', '', '📺 Telejornal'],
    ['Urgente → Analista chega no horário → Colegas ainda não acreditam no que viram → Café acabou no 3º andar', 'plantao', '#c8102e', 'parado', '', '🚨 Plantão urgente'],
    ['DEV → 2 → BUG → 7', 'placar', '#14284f', 'parado', '', '⚽ Placar'],
    ['Seu escritório → Seg: chuva de e-mails → Ter: reunião o dia todo → Sex: deploy com trovoadas', 'tempo', '#14284f', 'parado', '', '🌦️ Previsão do tempo'],
    ['Valendo um milhão: quem derrubou a produção? → O estagiário → O DNS → Sempre foi o DNS', 'quiz', '#1b1464', 'parado', '', '❓ Quiz'],
    ['Quem deve sair hoje? → Reunião das 18h → Café da firma → 97', 'votacao', '#6a35c9', 'parado', '', '🗳️ Votação'],
    ['Reunião que podia ser e-mail → 2 horas → 5 minutos → Ligue já e ganhe uma ata que ninguém vai ler', 'vendas', '#d3203a', 'parado', '', '📞 Televendas'],
    ['CAM 03 → Copa do escritório', 'camera', '#ff2d3f', 'parado', '', '📹 Câmera de segurança'],
    ['[suspira em corporativês] → Vamos alinhar isso offline', 'legenda', '#ffd23f', 'parado', '', '💬 Legenda dramática'],
    ['BUGLYWOOD', 'letreiro', '#f7f6f1', 'parado', '', '🎬 Letreiro no morro'],
    ['Erro fatal → O estagiário não está respondendo → Culpar o DNS', 'erro', '#d3203a', 'parado', '', '🪟 Janela de erro'],
    ['Seu computador precisou parar e pensar na vida. Já voltamos. → concluído → CAFE_INSUFICIENTE', 'telaazul', '#0a63c9', 'parado', '', '💙 Tela azul'],
    ['Atualizando a pessoa… → Não desligue, falta só um pouquinho', 'atualiza', '#1f9bff', 'parado', '', '🔄 Atualizando'],
    ['Copiando arquivos… → Café → Meu sangue', 'copiando', '#1c3fc4', 'parado', '', '📁 Copiando arquivos'],
    ['Iniciando o café → Carregando a paciência → Montando a segunda-feira → Encontrar motivação', 'boot', '#3ddc84', 'parado', '', '🖥️ Inicialização'],
    ['Eu uso Linux, aliás → Você nem perguntou', 'pinguim', '#c2410c', 'parado', '', '🐧 Pinguim do Linux'],
    ['Seus arquivos foram sequestrados → Pague 3 coxinhas para recuperar → ou use o backup', 'resgate', '#ff2d3f', 'parado', '', '🔒 Resgate de arquivos'],
    ['admin → 123456 → ACESSO LIBERADO, SOCORRO', 'senha', '#19e36b', 'parado', '', '🔑 Tela de senha'],
    ['Não sou um robô → Só movido a café', 'robo', '#12a150', 'parado', '', '🤖 Não sou um robô'],
    ['Parabéns! Você ganhou um celular → Clique aqui → GOLPE', 'golpe', '#e0162b', 'parado', '', '🎣 Olha o golpe'],
    ['Chefe → Deu tudo certo no deploy? → Defina certo → Tô ligando 📞', 'conversa', '#1f8a5c', 'parado', '', '💬 Conversa'],
    ['Conquista desbloqueada → Sobreviveu ao plantão → +100', 'conquista', '#e8a51c', 'parado', '', '🏆 Conquista'],
    ['Decreto real → Fica proibido deploy na sexta → Quem desobedecer vira plantonista → Ass.: a Coroa', 'pergaminho', '#a3182c', 'parado', '', '📜 Pergaminho na lateral'],
    ['Triângulo das Bermudas do Wi-Fi → Entre o bug e o deploy → Chega em 404 min', 'mapa', '#e0218a', 'parado', '', '🗺️ Mapa de mentira'],
    ['Mundo da Lua, 3º andar', 'lugar', '#e0218a', 'parado', '', '📍 Mundo da Lua, 3º andar'],
    ['127.0.0.1, lar doce lar', 'lugar', '#12a56c', 'parado', '', '📍 127.0.0.1, lar doce lar'],
    ['Nuvem, lado da janela', 'lugar', '#1f7cf2', 'parado', '', '📍 Nuvem, lado da janela'],
    ['Onde Judas perdeu o backup', 'lugar', '#d3203a', 'parado', '', '📍 Onde Judas perdeu o backup'],
    ['Já tô chegando (mentira)', 'lugar', '#e8791c', 'parado', '', '📍 Já tô chegando (mentira)'],
    ['Enfiei o pé na jaca', 'balao', '#7a8a14', 'pular'], ['Resolvendo pepino', 'pilula', '#2f8a34', 'tremer'], ['A preço de banana', 'explosao', '#ffd52e', 'pulsar'], ['Descascando abacaxi', 'carimbo', '#c2620a', 'carimbar'],
    ['Seu texto', 'texto', '#ffffff', 'parado', '', '✍️ Texto solto'],
    ['Escreva o seu', 'pilula', '#ff1fa8', 'pulsar']
  ];
  const MOVIMENTOS = { parado: 'Parado', pulsar: 'Pulsar', balancar: 'Balançar', pular: 'Pular', flutuar: 'Flutuar', girar: 'Girar', tremer: 'Tremer', carimbar: 'Carimbar', cair: 'Descer do alto' };
  const NOMES = { texto: 'Texto solto', conversa: 'Conversa de mensagens', conquista: 'Conquista de videogame', pergaminho: 'Pergaminho na lateral', mapa: 'Mapa de lugar inventado', lugar: 'Etiqueta de lugar inventado', pilula: 'Etiqueta', terminal: 'Terminal', contador: 'Contador', alerta: 'Alerta de SOC', balao: 'Balão de fala', carimbo: 'Carimbo', explosao: 'Explosão', giratorio: 'Selo giratório', faixa: 'Faixa de isolamento', tarja: 'Tarja com nome e cargo', jornal: 'Telejornal', plantao: 'Plantão urgente', placar: 'Placar', tempo: 'Previsão do tempo', quiz: 'Quiz', votacao: 'Votação', vendas: 'Televendas', camera: 'Câmera de segurança', legenda: 'Legenda dramática', letreiro: 'Letreiro no morro', erro: 'Janela de erro', telaazul: 'Tela azul', atualiza: 'Atualizando', copiando: 'Copiando arquivos', boot: 'Inicialização', pinguim: 'Pinguim do Linux', resgate: 'Resgate de arquivos', senha: 'Tela de senha', robo: 'Não sou um robô', golpe: 'Olha o golpe' };
  /* Formas que ocupam a imagem de ponta a ponta. */
  const LARGOS = ['jornal', 'plantao', 'tempo', 'quiz', 'votacao', 'vendas', 'camera', 'letreiro', 'boot'];
  const CHUVAS = { '': 'Nada', ...P.natureza?.FRENTE, matrix: 'Matrix', frutas: 'Frutas caindo 🍌', pinguins: 'Marcha dos pinguins 🐧', confete: 'Confete', flocos: 'Flocos de neve ❄️', neve: 'Neve em bolinhas', coracoes: 'Corações', estrelas: 'Estrelinhas', petalas: 'Pétalas', dinheiro: 'Dinheiro 💸', cafe: 'Café ☕', bug: 'Bugs 🐛' };
  const PINCEIS = { neon: 'Neon', estrelas: 'Estrelinhas', coracoes: 'Corações', arcoiris: 'Arco-íris' };

  /* Quando o que desce do alto pousa e quando vai embora. */
  const POUSO = .38, SAIDA = .93;
  function mexer(nome, t, inteiro) {
    const m = { dx: 0, dy: 0, esc: 1, giro: 0, alfa: 1, alto: 0 }, s = sin(TAU * t), d = sin(TAU * t * 2);
    if (nome === 'pulsar') m.esc = 1 + .08 * d; else if (nome === 'balancar') m.giro = .16 * d; else if (nome === 'pular') m.dy = -34 * abs(d);
    else if (nome === 'flutuar') { m.dy = 14 * s; m.giro = .05 * cos(TAU * t); } else if (nome === 'girar') m.giro = TAU * t; else if (nome === 'tremer') { m.dx = 5 * sin(TAU * t * 9); m.giro = .035 * sin(TAU * t * 7); }
    else if (nome === 'carimbar' && !inteiro) { m.esc = 1 + 1.1 * (1 - suave(t / .1)); m.alfa = suave(t / .06) * (1 - suave((t - .92) / .08)); m.giro = t > .1 && t < .2 ? .03 * sin((t - .1) * 10 * TAU) : 0; }
    else if (nome === 'cair' && !inteiro) m.alto = t < POUSO ? 1 - t / POUSO : suave((t - SAIDA) / (1 - SAIDA));
    return m;
  }

  /* ---------- selos ---------- */
  const luz = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (.3 * r + .59 * g + .11 * b) / 255; };
  const tinta = (cor) => (luz(cor) > .62 ? '#1a0b14' : '#ffffff');
  const letra = (c, tam, peso = 800) => { c.font = `${peso} ${tam}px ${FONTE},${EMOJI}`; };
  function linhas(c, texto, largura) {
    const l = ['']; for (const p of texto.split(/\s+/)) { const junto = (l.at(-1) + ' ' + p).trim(); if (l.at(-1) && c.measureText(junto).width > largura) l.push(p); else l[l.length - 1] = junto; } return l;
  }
  function bloco(c, texto, tam, largura) { letra(c, tam); const l = linhas(c, texto, largura); return { l, tam, w: max(...l.map((x) => c.measureText(x).width)), h: l.length * tam * 1.14 }; }
  function escrever(c, b, cor) { letra(c, b.tam); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor; b.l.forEach((x, i) => c.fillText(x, 0, (i - (b.l.length - 1) / 2) * b.tam * 1.14 + b.tam * .04)); }
  const sombra = (c) => { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16; c.shadowOffsetY = 5; }, semSombra = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
  const FORMAS = {
    pilula: {
      medir: (c, i) => { const b = bloco(c, i.texto, 46, 560); return { b, w: b.w + 64, h: b.h + 34 }; },
      pintar(c, i, m) { sombra(c); c.fillStyle = i.cor; c.beginPath(); c.roundRect(-m.w / 2, -m.h / 2, m.w, m.h, min(m.h / 2, 48)); c.fill(); semSombra(c); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke(); escrever(c, m.b, tinta(i.cor)); }
    },
    carimbo: {
      medir: (c, i) => { const b = bloco(c, i.texto.toUpperCase(), 46, 430); return { b, w: b.w + 66, h: b.h + 50 }; },
      pintar(c, i, m) {
        c.fillStyle = 'rgba(255,255,255,.93)'; c.beginPath(); c.roundRect(-m.w / 2, -m.h / 2, m.w, m.h, 14); c.fill(); c.strokeStyle = i.cor; c.lineWidth = 7; c.stroke();
        c.lineWidth = 2.5; c.beginPath(); c.roundRect(-m.w / 2 + 11, -m.h / 2 + 11, m.w - 22, m.h - 22, 7); c.stroke(); escrever(c, m.b, i.cor);
      }
    },
    explosao: {
      medir: (c, i) => { const b = bloco(c, i.texto, 48, 200), r = hypot(b.w, b.h) / 2 + 46; return { b, r, w: r * 2, h: r * 2 }; },
      pintar(c, i, m, t) {
        const n = 16, passo = TAU / n; sombra(c); c.fillStyle = i.cor; c.beginPath();
        for (let k = 0; k < n * 2; k++) { const q = k * passo / 2 + t * passo * 2, r = k % 2 ? m.r * .84 : m.r; c.lineTo(cos(q) * r, sin(q) * r); }
        c.closePath(); c.fill(); semSombra(c); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.stroke(); escrever(c, m.b, tinta(i.cor));
      }
    },
    balao: {
      medir: (c, i) => { const b = bloco(c, i.texto, 44, 400); return { b, w: b.w + 60, h: b.h + 46 }; },
      pintar(c, i, m) {
        const x = -m.w / 2, y = -m.h / 2; sombra(c); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(x, y, m.w, m.h, 30); c.moveTo(x + 44, y + m.h - 4); c.lineTo(x + 30, y + m.h + 34); c.lineTo(x + 92, y + m.h - 4); c.fill(); semSombra(c); escrever(c, m.b, luz(i.cor) > .62 ? '#1a0b14' : i.cor);
      }
    },
    /* O texto entra duas vezes no anel, então meia volta já fecha o laço. */
    giratorio: {
      medir: (c, i) => { letra(c, 38); const w = c.measureText(i.texto + '  ✦  ').width, r = max(86, w / PI); return { r, w: (r + 42) * 2, h: (r + 42) * 2 }; },
      pintar(c, i, m, t) {
        sombra(c); c.fillStyle = i.cor; c.beginPath(); c.arc(0, 0, m.r + 42, 0, TAU); c.fill(); semSombra(c); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, m.r - 14, 0, TAU); c.fill();
        letra(c, 38); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tinta(i.cor); const s = [...(i.texto + '  ✦  ')], larg = s.map((x) => c.measureText(x).width), total = larg.reduce((a, x) => a + x, 0);
        for (let v = 0; v < 2; v++) { let a = 0; s.forEach((x, k) => { c.save(); c.rotate(PI * (v + (a + larg[k] / 2) / total) + t * PI); c.fillText(x, 0, -m.r - 13); c.restore(); a += larg[k]; }); }
        c.font = `${(m.r - 14) * 1.05}px ${EMOJI}`; c.fillStyle = '#1a0b14'; c.fillText(i.emoji || '✨', 0, m.r * .06);
      }
    },
    /* Fita de isolamento: o texto corre uma repetição por volta. */
    faixa: {
      medir: () => ({ w: 2600, h: 82 }),
      pintar(c, i, m, t) {
        sombra(c); c.fillStyle = i.cor; c.fillRect(-m.w / 2, -m.h / 2, m.w, m.h); semSombra(c); c.fillStyle = tinta(i.cor); c.fillRect(-m.w / 2, -m.h / 2 + 6, m.w, 4); c.fillRect(-m.w / 2, m.h / 2 - 10, m.w, 4);
        letra(c, 44); c.textAlign = 'left'; c.textBaseline = 'middle'; const s = i.texto + '   ✦   ', w = c.measureText(s).width; for (let x = -m.w / 2 - t * w; x < m.w / 2; x += w) c.fillText(s, x, 3);
      }
    }
  };
  FORMAS.alerta = {
    medir: (c, i) => { const b = bloco(c, i.texto, 42, 470); return { b, w: 570, h: b.h + 168 }; },
    pintar(c, i, m, t) {
      const x = -m.w / 2, y = -m.h / 2, aceso = volta(t * 3) < .55; c.shadowColor = i.cor; c.shadowBlur = aceso ? 34 : 14; c.fillStyle = '#14090d'; c.beginPath(); c.roundRect(x, y, m.w, m.h, 18); c.fill(); c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = i.cor; c.stroke();
      c.save(); c.clip(); c.fillStyle = i.cor; c.fillRect(x, y, m.w, 58); c.restore(); c.textAlign = 'left'; c.textBaseline = 'middle'; letra(c, 29); c.fillStyle = tinta(i.cor); c.fillText('AMEAÇA DETECTADA', x + 66, y + 31);
      c.globalAlpha *= aceso ? 1 : .25; c.beginPath(); c.moveTo(x + 37, y + 14); c.lineTo(x + 54, y + 44); c.lineTo(x + 20, y + 44); c.closePath(); c.fill(); c.globalAlpha /= aceso ? 1 : .25; c.fillStyle = i.cor; c.fillRect(x + 35, y + 24, 4, 10); c.fillRect(x + 35, y + 37, 4, 4);
      c.save(); c.translate(0, y + 58 + 22 + m.b.h / 2); escrever(c, m.b, '#ffffff'); c.restore();
      const by = y + m.h - 72, w = m.w - 56; c.textAlign = 'left'; letra(c, 21, 600); c.fillStyle = '#c9b8be'; c.fillText('Severidade 10 de 10', x + 28, by + 46); c.textAlign = 'right'; c.fillText('SOC, agora', x + 28 + w, by + 46);
      c.fillStyle = '#3a1d25'; c.beginPath(); c.roundRect(x + 28, by, w, 16, 8); c.fill(); c.save(); c.clip(); c.fillStyle = i.cor; c.fillRect(x + 28, by, w * (.86 + .14 * sin(TAU * t)), 16); c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = -1; k < w / 40 + 1; k++) { const p = x + 28 + (k + t * 2 % 1) * 40; c.beginPath(); c.moveTo(p, by + 16); c.lineTo(p + 14, by); c.lineTo(p + 28, by); c.lineTo(p + 14, by + 16); c.fill(); } c.restore();
    }
  };
  /* Antes da seta é o comando; depois, a resposta. */
  const mono = (c, tam) => { c.font = `700 ${tam}px Consolas,"Cascadia Mono",Menlo,"DejaVu Sans Mono",monospace`; };
  FORMAS.terminal = {
    medir: (c, i) => { mono(c, 32); const l = i.texto.split('→').flatMap((x, k) => linhas(c, (k ? '' : '$ ') + x.trim(), 560)); return { l, w: max(360, ...l.map((x) => c.measureText(x).width)) + 60, h: l.length * 44 + 82 }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, y = -m.h / 2; sombra(c); c.fillStyle = '#07110b'; c.beginPath(); c.roundRect(x, y, m.w, m.h, 16); c.fill(); semSombra(c); c.lineWidth = 3; c.strokeStyle = i.cor; c.stroke();
      ['#ff5f57', '#febc2e', '#28c840'].forEach((k, n) => { c.fillStyle = k; c.beginPath(); c.arc(x + 28 + n * 26, y + 27, 8, 0, TAU); c.fill(); });
      mono(c, 32); c.textAlign = 'left'; c.textBaseline = 'middle'; const total = m.l.join('').length; let livre = inteiro ? total : Math.floor(min(1, t / .6) * total), cx = x + 30, cy = y + 72;
      m.l.forEach((s, n) => { if (livre <= 0 && n) return; const p = s.slice(0, max(0, livre)); livre -= s.length; c.fillStyle = n ? '#eafff1' : i.cor; cy = y + 74 + n * 44; c.fillText(p, x + 30, cy); cx = x + 32 + c.measureText(p).width; });
      if (volta(t * 5) < .6) { c.fillStyle = i.cor; c.fillRect(cx, cy - 15, 15, 30); }
    }
  };
  /* ---------- contador: um número que sobe ou os dias que faltam para uma data ---------- */
  /* O laço começa no valor final, para a imagem parada já dizer tudo. */
  const subida = (t) => (t < .08 ? 1 : t < .16 ? 1 - suave((t - .08) / .08) : t < .62 ? 1 - (1 - (t - .16) / .46) ** 3 : 1);
  /* Dias de hoje até a data; sem ano, vale a próxima vez que ela chega. null quando não é data. */
  function diasAte(texto, hoje = new Date()) {
    const r = /^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\s*$/.exec(texto); if (!r) return null;
    const agora = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()), em = (ano) => { const d = new Date(Date.UTC(ano, r[2] - 1, +r[1])); return d.getUTCDate() === +r[1] && d.getUTCMonth() === r[2] - 1 ? round((d - agora) / 864e5) : null; };
    if (r[3]) return em(r[3].length === 2 ? 2000 + +r[3] : +r[3]);
    /* Oito anos bastam para achar o próximo 29 de fevereiro. */
    for (let k = 0; k <= 8; k++) { const n = em(hoje.getFullYear() + k); if (n !== null && n >= 0) return n; } return null;
  }
  function contar(texto, k, hoje) {
    const [valor, ...resto] = texto.split('→').map((x) => x.trim()), legenda = resto.join(' '), dias = diasAte(valor, hoje);
    if (dias !== null) return dias < 0 ? { numero: 'Já foi!', legenda } : !dias ? { numero: 'É hoje!', legenda } : { cima: dias === 1 ? 'Falta' : 'Faltam', numero: String(dias + round((1 - k) * 12)), legenda: ((dias === 1 ? 'dia ' : 'dias ') + legenda).trim() };
    const r = /\d+(?:[.,]\d+)*/.exec(valor); if (!r) return { numero: valor, legenda };
    const milhar = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(r[0]), n = milhar ? r[0].replaceAll('.', '').replace(',', '.') : r[0].replace(',', '.'), casas = (n.split('.')[1] || '').length; if (Number.isNaN(+n)) return { numero: valor, legenda };
    return { numero: valor.slice(0, r.index) + (k >= 1 ? r[0] : (+n * k).toLocaleString('pt-BR', { useGrouping: milhar, minimumFractionDigits: casas, maximumFractionDigits: casas })) + valor.slice(r.index + r[0].length), legenda };
  }
  FORMAS.contador = {
    medir: (c, i) => { const f = contar(i.texto, 1), larga = (s) => c.measureText(s.replace(/\d/g, '8')).width; let tam = 150; for (letra(c, tam); larga(f.numero) > 620 && tam > 44; letra(c, tam)) tam -= 6; const n = larga(f.numero), b = bloco(c, f.legenda, 46, max(540, n)); return { b, tam, topo: f.cima ? 52 : 0, w: max(260, n, b.w) + 80, h: (f.cima ? 52 : 0) + tam * 1.04 + (f.legenda ? b.h + 8 : 0) + 48 }; },
    pintar(c, i, m, t, inteiro) {
      const f = contar(i.texto, inteiro ? 1 : subida(t)), x = -m.w / 2, y = -m.h / 2, cor = luz(i.cor) < .25 ? '#ffffff' : i.cor; sombra(c); c.fillStyle = 'rgba(12,7,11,.94)'; c.beginPath(); c.roundRect(x, y, m.w, m.h, 34); c.fill(); semSombra(c); c.lineWidth = 6; c.strokeStyle = i.cor; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; if (f.cima) { letra(c, 46); c.fillStyle = '#ffffff'; c.fillText(f.cima, 0, y + 24 + 26); }
      /* Um pulinho quando chega ao valor. */
      const z = inteiro ? 1 : 1 + .1 * sin(PI * min(1, max(0, (t - .58) / .12))); c.save(); c.translate(0, y + 24 + m.topo + m.tam * .54); c.scale(z, z); letra(c, m.tam); c.shadowColor = i.cor; c.shadowBlur = 26; c.fillStyle = cor; c.fillText(f.numero, 0, 0); c.restore();
      if (f.legenda) { c.save(); c.translate(0, y + m.h - 24 - m.b.h / 2); escrever(c, m.b, '#ffffff'); c.restore(); }
    }
  };
  /* ---------- tarja de nome e cargo, como nos telejornais: recolhe e abre no começo do laço ---------- */
  FORMAS.tarja = {
    medir: (c, i) => {
      const [nome, ...resto] = i.texto.split('→').map((x) => x.trim()), cargo = resto.join(' '), cabe = (s, tam, peso) => { for (letra(c, tam, peso); c.measureText(s).width > 780 && tam > 22; letra(c, tam, peso)) tam -= 2; return { s, tam, peso, w: c.measureText(s).width }; };
      const a = cabe(nome, 62, 800), b = cargo ? cabe(cargo, 40, 600) : null; return { a, b, w: max(a.w, b?.w || 0) + 94, h: a.tam * 1.2 + (b ? b.tam * 1.3 : 0) + 44 };
    },
    pintar(c, i, m, t, inteiro) {
      const k = inteiro ? 1 : t < .06 ? 1 - suave(t / .06) : suave((t - .07) / .15), x = -m.w / 2, y = -m.h / 2, barra = 18; c.save(); sombra(c); c.fillStyle = '#ffffff'; c.fillRect(x, y, max(barra, m.w * k), m.h); semSombra(c); c.fillStyle = i.cor; c.fillRect(x, y, barra, m.h);
      c.beginPath(); c.rect(x, y, m.w * k, m.h); c.clip(); c.textAlign = 'left'; c.textBaseline = 'middle'; letra(c, m.a.tam, m.a.peso); c.fillStyle = '#15171c'; c.fillText(m.a.s, x + barra + 34, y + 22 + m.a.tam * .62);
      if (m.b) { letra(c, m.b.tam, m.b.peso); c.fillStyle = luz(i.cor) > .62 ? '#4a4f5a' : i.cor; c.fillText(m.b.s, x + barra + 34, y + 22 + m.a.tam * 1.2 + m.b.tam * .66); } c.restore();
    }
  };
  /* ---------- letreiros de TV: os textos vêm separados por setas ---------- */
  const TV = 1040, partes = (i) => i.texto.split('→').map((x) => x.trim()), abre = (t, inteiro, atraso = 0) => (inteiro ? 1 : t < .05 ? 1 - suave(t / .05) : suave((t - .06 - atraso) / .12));
  /* Uma linha grande quando cabe; senão, duas. */
  function manchete(c, texto, largura) {
    const s = texto.toUpperCase(); for (let tam = 60; ; tam -= 2) { letra(c, tam); const l = linhas(c, s, largura); if (tam <= 24 || (l.every((x) => c.measureText(x).width <= largura) && l.length <= (tam > 46 ? 1 : 2))) return { l, tam, h: l.length * tam * 1.12 + 28 }; }
  }
  function caber(c, s, tam, peso, largura) { for (letra(c, tam, peso); c.measureText(s).width > largura && tam > 16; letra(c, tam, peso)) tam -= 1; return tam; }
  /* Caixa que se abre da esquerda para a direita, com o texto preso dentro dela. */
  function caixa(c, x, y, l, a, cor, k, dentro) { if (k <= 0) return; c.save(); c.beginPath(); c.rect(x, y, l * k, a); c.fillStyle = cor; c.fill(); c.clip(); c.textBaseline = 'middle'; c.textAlign = 'left'; dentro(); c.restore(); }
  const escreverManchete = (c, m, x, y) => { letra(c, m.tam); m.l.forEach((s, n) => c.fillText(s, x, y + 14 + (n + .54) * m.tam * 1.12)); };
  function solENuvem(c, x, y, t) {
    c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = '#ffc62b'; c.lineWidth = 5; c.lineCap = 'round'; for (let k = 0; k < 8; k++) { const q = (k + t) * TAU / 8; c.beginPath(); c.moveTo(12 + cos(q) * 27, -9 + sin(q) * 27); c.lineTo(12 + cos(q) * 35, -9 + sin(q) * 35); c.stroke(); }
    c.beginPath(); c.arc(12, -9, 20, 0, TAU); c.fill(); c.translate(3 * sin(TAU * t), 0); c.fillStyle = '#ffffff'; for (const [a, b, r] of [[-26, 14, 13], [-9, 5, 18], [11, 13, 14]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } c.beginPath(); c.roundRect(-39, 11, 64, 16, 8); c.fill(); c.restore();
  }
  FORMAS.jornal = {
    medir: (c, i) => { const [titulo, linha, lugar_, grau] = partes(i), clima = lugar_ || grau ? 232 : 0, w = i.larg || TV, m = manchete(c, titulo || ' ', w - clima - 56), h2 = linha ? 58 : 0; return { titulo, linha, lugar_, grau, clima, m, h1: max(m.h, clima ? 88 : 0), h2, w, h: max(m.h, clima ? 88 : 0) + h2 }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, y = -m.h / 2, k = abre(t, inteiro), k2 = abre(t, inteiro, .07), x1 = x + m.clima + (m.clima ? 8 : 0), l1 = m.w - (x1 - x), fundo = i.cor, tom = tinta(fundo);
      if (m.clima) caixa(c, x, y, m.clima, m.h, fundo, k, () => {
        const meio = m.lugar_ ? y + (m.h - 40) / 2 : y; if (m.grau) { const cy = m.lugar_ ? meio + 4 : 0; solENuvem(c, x + 62, cy, t); c.fillStyle = tom; c.fillRect(x + 114, cy - 28, 2, 56); caber(c, m.grau, 54, 600, 96); c.fillText(m.grau, x + 126, cy + 3); }
        if (m.lugar_) { const topo = m.grau ? y + m.h - 46 : y; c.fillStyle = tom; if (m.grau) c.fillRect(x + 12, topo, m.clima - 24, 2); c.textAlign = 'center'; caber(c, m.lugar_, 29, 600, m.clima - 28); c.fillText(m.lugar_, x + m.clima / 2, m.grau ? topo + 25 : 0); }
      });
      caixa(c, x1, y, l1, m.h1, fundo, k, () => { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x1, y, l1, 3); c.fillStyle = tom; escreverManchete(c, m.m, x1 + 22, y + (m.h1 - m.m.h) / 2); });
      if (m.linha) caixa(c, x1, y + m.h1, l1, m.h2, '#ffffff', k2, () => { c.fillStyle = '#15171c'; caber(c, m.linha, 38, 600, l1 - 44); c.fillText(m.linha, x1 + 22, y + m.h1 + m.h2 / 2 + 2); });
    }
  };
  FORMAS.plantao = {
    medir: (c, i) => { const [chamada, titulo, linha, corre] = partes(i), w = i.larg || TV, m = manchete(c, titulo || ' ', w - 52), a = chamada ? 66 : 0, b = linha ? 58 : 0, d = corre ? 54 : 0; return { chamada, linha, corre, m, a, b, d, w, h: a + m.h + b + d }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, k = abre(t, inteiro), k2 = abre(t, inteiro, .07), tom = tinta(i.cor); let y = -m.h / 2;
      if (m.chamada) { const s = m.chamada.toUpperCase(), tam = caber(c, s, 44, 900, 700), l = c.measureText(s).width + 92, pisca = !inteiro && volta(t * 3) > .62; caixa(c, x, y, l, m.a, pisca ? '#ffffff' : '#ffd23f', k, () => { c.fillStyle = i.cor; c.beginPath(); c.arc(x + 36, y + m.a / 2, pisca ? 8 : 13, 0, TAU); c.fill(); c.fillStyle = '#15171c'; letra(c, tam, 900); c.fillText(s, x + 66, y + m.a / 2 + 3); }); y += m.a; }
      caixa(c, x, y, m.w, m.m.h, i.cor, k, () => { const p = x + (volta(t) * 1.6 - .3) * m.w, g = c.createLinearGradient(p - 160, 0, p + 160, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, m.w, m.m.h); c.fillStyle = tom; escreverManchete(c, m.m, x + 26, y); }); y += m.m.h;
      if (m.linha) { caixa(c, x, y, m.w, m.b, '#ffffff', k2, () => { c.fillStyle = '#15171c'; caber(c, m.linha, 38, 600, m.w - 52); c.fillText(m.linha, x + 26, y + m.b / 2 + 2); }); y += m.b; }
      /* O letreiro anda uma repetição inteira por volta. */
      if (m.corre) caixa(c, x, y, m.w, m.d, '#0d0f14', k2, () => { letra(c, 32, 600); const s = m.corre + '     ', w = c.measureText(s).width + 26; for (let p = x - volta(t) * w; p < x + m.w; p += w) { c.fillStyle = '#ffd23f'; c.fillRect(p + 6, y + m.d / 2 - 6, 12, 12); c.fillStyle = '#ffffff'; c.fillText(s, p + 32, y + m.d / 2 + 2); } });
    }
  };
  FORMAS.placar = {
    medir: (c, i) => { const [a, ga, b, gb] = partes(i).map((s) => s.toUpperCase()); letra(c, 50); const l = (s, m) => max(m, c.measureText(s || '').width + 44), w = [l(a, 130), l(ga, 84), l(gb, 84), l(b, 130)]; return { s: [a, ga, gb, b], l: w, w: w.reduce((p, q) => p + q, 0) + 16, h: 88 }; },
    pintar(c, i, m, t, inteiro) {
      let x = -m.w / 2; const y = -m.h / 2; sombra(c); c.fillStyle = '#ffffff'; c.fillRect(x, y, m.w, m.h); semSombra(c); c.textAlign = 'center'; c.textBaseline = 'middle'; x += 5;
      m.s.forEach((s, n) => { const l = m.l[n], gol = n === 1 || n === 2; if (n === 2) x += 6; c.fillStyle = gol ? '#ffffff' : i.cor; c.fillRect(x, y + 5, l, m.h - 10); const z = gol && n === 2 && !inteiro && t > .4 && t < .6 ? 1 + .3 * sin((t - .4) / .2 * PI) : 1; c.save(); c.translate(x + l / 2, 3); c.scale(z, z); letra(c, 50); c.fillStyle = gol ? '#15171c' : tinta(i.cor); c.fillText(s || '', 0, 0); c.restore(); x += l; });
      c.fillStyle = '#9aa0ab'; c.fillRect(-m.w / 2 + 5 + m.l[0] + m.l[1] + 1, -16, 4, 32);
    }
  };
  /* ---------- previsão do tempo: cada dia é escrito como "Seg: texto" ---------- */
  const nuvem = (c, tom) => { c.fillStyle = tom; for (const [x, y, r] of [[-22, 6, 17], [2, -8, 24], [25, 5, 18]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.beginPath(); c.roundRect(-39, 2, 82, 21, 10); c.fill(); };
  const CEUS = [
    (c, t) => { c.strokeStyle = '#7cc4ff'; c.lineWidth = 5; c.lineCap = 'round'; for (let k = 0; k < 5; k++) { const y = 26 + volta(t * 3 + k * .37) * 24; c.globalAlpha = 1 - volta(t * 3 + k * .37) * .8; c.beginPath(); c.moveTo(-26 + k * 14, y); c.lineTo(-30 + k * 14, y + 10); c.stroke(); } c.globalAlpha = 1; nuvem(c, '#e4eaf3'); },
    (c, t) => { c.scale(1.1, 1.1); solENuvem(c, 0, 8, t); },
    (c, t) => { nuvem(c, '#8d98ad'); c.fillStyle = volta(t * 4) < .55 ? '#ffd23f' : '#a8892a'; c.beginPath(); for (const [x, y] of [[6, 14], [-12, 38], [1, 38], [-7, 60], [19, 31], [6, 31], [16, 14]]) c.lineTo(x, y); c.fill(); }
  ];
  FORMAS.tempo = {
    medir: (c, i) => { const w = i.larg || TV, [onde, ...dias] = partes(i), l = dias.filter(Boolean).map((s) => { const [, dia, texto] = /^([^:]{1,14}):\s*(.+)$/.exec(s) || [0, '', s]; letra(c, 32, 700); return { dia, texto, col: linhas(c, texto, w / dias.filter(Boolean).length - 40).slice(0, 3) }; }); return { onde, l, w, h: 66 + (l.length ? 158 + max(...l.map((x) => x.col.length)) * 37 : 0) }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, y = -m.h / 2, k = abre(t, inteiro), k2 = abre(t, inteiro, .06), tom = tinta(i.cor), n = m.l.length, cw = m.w / n;
      caixa(c, x, y, m.w, 66, '#ffffff', k, () => { c.fillStyle = '#15171c'; letra(c, 36, 900); c.fillText('PREVISÃO DO TEMPO', x + 24, y + 35); const a = c.measureText('PREVISÃO DO TEMPO').width; if (m.onde) { c.fillStyle = luz(i.cor) > .62 ? '#4a4f5a' : i.cor; c.textAlign = 'right'; caber(c, m.onde, 34, 700, m.w - a - 80); c.fillText(m.onde, x + m.w - 24, y + 35); } });
      if (n) caixa(c, x, y + 66, m.w, m.h - 66, i.cor, k2, () => m.l.forEach((d, j) => {
        const cx = x + (j + .5) * cw, topo = y + 66; if (j) { c.fillStyle = tom; c.globalAlpha = .3; c.fillRect(x + j * cw - 1, topo + 18, 2, m.h - 102); c.globalAlpha = 1; } c.textAlign = 'center'; c.fillStyle = tom; letra(c, 32, 900); c.fillText(d.dia.toUpperCase(), cx, topo + 28);
        c.save(); c.translate(cx, topo + 82); CEUS[j % 3](c, t); c.restore(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tom; letra(c, 32, 700); d.col.forEach((s, q) => c.fillText(s, cx, topo + 164 + q * 37));
      }));
    }
  };
  /* ---------- quiz: a luz passeia pelas opções e para na última, que é a certa ---------- */
  FORMAS.quiz = {
    medir: (c, i) => { const w = i.larg || TV, [pergunta, ...op] = partes(i); letra(c, 42); return { q: linhas(c, pergunta || ' ', w - 90).slice(0, 3), op: op.filter(Boolean), get h1() { return this.q.length * 48 + 36; }, w, h: linhas(c, pergunta || ' ', w - 90).slice(0, 3).length * 48 + 36 + op.filter(Boolean).length * 72 }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2 + 6, w = m.w - 12, y = -m.h / 2, certa = m.op.length - 1, fim = inteiro || t < .06 || t > .62, vez = fim ? certa : t > .22 ? Math.floor((t - .22) / .4 * 7) % max(1, m.op.length) : -1, borda = '#ffd23f', tom = tinta(i.cor);
      const placa = (yy, a, cor) => { c.beginPath(); c.moveTo(x, yy + a / 2); c.lineTo(x + 30, yy); c.lineTo(x + w - 30, yy); c.lineTo(x + w, yy + a / 2); c.lineTo(x + w - 30, yy + a); c.lineTo(x + 30, yy + a); c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = borda; c.stroke(); };
      c.textBaseline = 'middle'; placa(y, m.h1, i.cor); c.fillStyle = tom; c.textAlign = 'center'; letra(c, 42); m.q.forEach((s, n) => c.fillText(s, 0, y + 18 + (n + .53) * 48));
      m.op.forEach((s, n) => { const yy = y + m.h1 + 8 + n * 72, acesa = n === vez, verde = acesa && fim && (inteiro || t < .06 || volta(t * 6) > .3), cor = verde ? '#16a34a' : acesa ? '#e8960c' : i.cor; placa(yy, 62, cor); c.textAlign = 'left'; letra(c, 38, 900); c.fillStyle = acesa ? '#ffffff' : borda; c.fillText('ABC'[n] + ':', x + 46, yy + 33); caber(c, s, 38, 700, w - 160); c.fillStyle = acesa ? '#ffffff' : tom; c.fillText(s, x + 104, yy + 33); });
    }
  };
  /* ---------- votação: o último texto é a porcentagem da primeira opção ---------- */
  FORMAS.votacao = {
    medir: (c, i) => { const [pergunta, a, b, p] = partes(i), m = manchete(c, pergunta || ' ', (i.larg || TV) - 52), n = min(100, max(0, parseFloat((p || '50').replace(',', '.')) || 0)); return { m, l: [[a || '', n], [b || '', 100 - n]], w: i.larg || TV, h: m.h + 164 }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, y = -m.h / 2, k = inteiro ? 1 : subida(t); caixa(c, x, y, m.w, m.m.h, i.cor, 1, () => { c.fillStyle = tinta(i.cor); escreverManchete(c, m.m, x + 26, y); }); c.fillStyle = '#ffffff'; c.fillRect(x, y + m.m.h, m.w, 164);
      m.l.forEach(([s, n], j) => {
        const yy = y + m.m.h + 14 + j * 72, larg = m.w - 200, na = max(0, n / 100 * larg * k), escrita = (cor) => { c.fillStyle = cor; c.textAlign = 'left'; c.textBaseline = 'middle'; caber(c, s, 38, 800, larg - 40); c.fillText(s, x + 40, yy + 33); };
        c.fillStyle = '#e6e8ee'; c.fillRect(x + 20, yy, larg, 62); escrita('#15171c'); c.save(); c.beginPath(); c.rect(x + 20, yy, na, 62); c.clip(); c.fillStyle = j ? '#6b7280' : i.cor; c.fillRect(x + 20, yy, na, 62); escrita(j ? '#ffffff' : tinta(i.cor)); c.restore();
        c.textAlign = 'right'; letra(c, 46, 900); c.fillStyle = '#15171c'; c.fillText((n * k).toLocaleString('pt-BR', { maximumFractionDigits: k < 1 || Number.isInteger(n) ? 0 : 1 }) + '%', x + m.w - 22, yy + 34);
      });
    }
  };
  /* ---------- televendas: produto, preço de antes, preço de agora e a chamada que corre ---------- */
  FORMAS.vendas = {
    medir: (c, i) => { const w = i.larg || TV, [produto, de, por, chama] = partes(i), e = w * .6, m = manchete(c, produto || ' ', e - 50); return { m, de, por, chama, e, w, a: max(m.h + (de ? 52 : 0) + 10, 170), h: max(m.h + (de ? 52 : 0) + 10, 170) + (chama ? 58 : 0) }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2, y = -m.h / 2, k = abre(t, inteiro), bate = inteiro ? 0 : abs(sin(TAU * t * 2));
      caixa(c, x, y, m.w, m.a, '#ffd23f', k, () => { c.fillStyle = '#15171c'; const topo = y + (m.a - m.m.h - (m.de ? 46 : 0)) / 2; escreverManchete(c, m.m, x + 26, topo); if (m.de) { const s = 'De ' + m.de; caber(c, s, 38, 700, m.e - 60); const yy = topo + m.m.h + 16; c.fillText(s, x + 26, yy); const a = c.measureText('De ').width, b = c.measureText(s).width; c.fillStyle = i.cor; c.fillRect(x + 22 + a, yy - 3, b - a + 8, 5); } });
      if (m.por && k > .95) { const cx = x + m.e + (m.w - m.e) / 2, cy = y + m.a / 2, l = m.w - m.e - 34; c.save(); c.translate(cx, cy); c.rotate(-.04); c.scale(1 + .05 * bate, 1 + .05 * bate); sombra(c); c.fillStyle = i.cor; c.beginPath(); c.roundRect(-l / 2, -68, l, 136, 18); c.fill(); semSombra(c); c.fillStyle = tinta(i.cor); c.textAlign = 'center'; c.textBaseline = 'middle'; letra(c, 32, 800); c.fillText('POR APENAS', 0, -38); caber(c, m.por.toUpperCase(), 72, 900, l - 36); c.fillText(m.por.toUpperCase(), 0, 22); c.restore(); }
      if (m.chama) caixa(c, x, y + m.a, m.w, 58, i.cor, k, () => { letra(c, 34, 800); const s = m.chama.toUpperCase() + '   ★   ', w = c.measureText(s).width; c.fillStyle = tinta(i.cor); for (let p = x - volta(t) * w; p < x + m.w; p += w) c.fillText(s, p, y + m.a + 31); });
    }
  };
  /* ---------- câmera de segurança ---------- */
  FORMAS.camera = {
    medir: (c, i) => { const [cam, lugar_] = partes(i); return { cam, lugar_, w: i.larg || TV, h: 96 }; },
    pintar(c, i, m, t, inteiro) {
      const x = -m.w / 2 + 30, y = -20, dir = m.w / 2 - 30; mono(c, 40); c.textBaseline = 'middle'; c.shadowColor = '#000000'; c.shadowBlur = 10; c.fillStyle = '#ffffff'; c.textAlign = 'left'; if (inteiro || volta(t * 3) < .6) { c.fillStyle = i.cor; c.beginPath(); c.arc(x + 14, y, 14, 0, TAU); c.fill(); } c.fillStyle = '#ffffff'; c.fillText('REC  ' + m.cam, x + 42, y); mono(c, 32); if (m.lugar_) c.fillText(m.lugar_, x, y + 46);
      c.textAlign = 'right'; mono(c, 40); const q = Math.floor(volta(t) * 36); c.fillText('03:14:' + String(7 + Math.floor(q * .08)).padStart(2, '0') + ':' + String(Math.floor(q * .08 % 1 * 30)).padStart(2, '0'), dir, y); semSombra(c);
    }
  };
  /* ---------- legenda: o som entre colchetes e a fala embaixo ---------- */
  FORMAS.legenda = {
    medir: (c, i) => { const [som, fala] = partes(i), l = [[som, 42, true], [fala, 50, false]].filter((x) => x[0]).flatMap(([s, tam, so]) => { letra(c, tam, 700); return linhas(c, s, 860).map((x) => ({ s: x, tam, so, w: c.measureText(x).width })); }); return { l, w: max(80, ...l.map((x) => x.w)) + 48, h: l.reduce((s, x) => s + x.tam * 1.34, 0) + 8 }; },
    pintar(c, i, m, t, inteiro) {
      let y = -m.h / 2; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of m.l) { const a = x.tam * 1.34; if (inteiro || x.so || t < .05 || t > .28) { c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(-x.w / 2 - 22, y, x.w + 44, a + 1); letra(c, x.tam, 700); c.fillStyle = x.so ? i.cor : '#ffffff'; c.fillText(x.s, 0, y + a * .53); } y += a; }
    }
  };
  /* Texto solto, sem etiqueta: o contorno mantém a leitura em qualquer foto. */
  const ESTILOS = { limpo: 'Limpo', impacto: 'Impacto', elegante: 'Elegante', mao: 'Escrito à mão', maquina: 'Máquina de escrever', neon: 'Neon', fundo: 'Com fundo' };
  const FONTES = { impacto: ['900', 'Impact,"Arial Narrow",Haettenschweiler,sans-serif'], elegante: ['italic 700', 'Georgia,"Times New Roman",serif'], mao: ['700', '"Segoe Print","Bradley Hand","Comic Sans MS",cursive'], maquina: ['700', '"Courier New",Courier,monospace'] };
  FORMAS.texto = {
    medir(c, i) { const tam = 92, [peso, fonte] = FONTES[i.estilo] || ['800', FONTE]; c.font = `${peso} ${tam}px ${fonte},${EMOJI}`; const l = linhas(c, i.estilo === 'impacto' ? i.texto.toUpperCase() : i.texto, 860); return { l, tam, fonte: c.font, w: max(60, ...l.map((x) => c.measureText(x).width)) + 56, h: l.length * tam * 1.16 + 36 }; },
    pintar(c, i, m, t) {
      const fundo = i.estilo === 'fundo', neon = i.estilo === 'neon'; if (fundo) { sombra(c); c.fillStyle = i.cor; c.beginPath(); c.roundRect(-m.w / 2, -m.h / 2, m.w, m.h, 22); c.fill(); semSombra(c); }
      c.font = m.fonte; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      m.l.forEach((x, n) => {
        const y = (n - (m.l.length - 1) / 2) * m.tam * 1.16 + m.tam * .04;
        if (neon) { c.shadowColor = i.cor; c.shadowBlur = 34 + 10 * sin(TAU * t * 2); c.strokeStyle = i.cor; c.lineWidth = 9; c.strokeText(x, 0, y); c.strokeText(x, 0, y); semSombra(c); c.fillStyle = '#ffffff'; }
        else { if (!fundo) { sombra(c); c.strokeStyle = tinta(i.cor); c.lineWidth = 13; c.strokeText(x, 0, y); semSombra(c); } c.fillStyle = fundo ? tinta(i.cor) : i.cor; }
        c.fillText(x, 0, y);
      });
    }
  };
  Object.assign(FORMAS, P.ciber?.FORMAS, P.social?.FORMAS, P.pergaminho?.FORMAS);
  FORMAS.letreiro = { medir: (c, i) => P.letreirao.medirMorro(i.texto, i.larg || TV), pintar: (c, i, m, t, inteiro) => P.letreirao.pintarMorro(c, i, m, t, inteiro) };
  /* ---------- óculos "deal with it": 28 por 5 quadradinhos ---------- */
  const PONTO = 14, OCULOS = { w: 28 * PONTO, h: 5 * PONTO };
  function oculos(c, i) {
    const q = (x, y, l, a = 1) => c.fillRect(x * PONTO - OCULOS.w / 2, y * PONTO - OCULOS.h / 2, l * PONTO + .5, a * PONTO + .5);
    sombra(c); c.fillStyle = i.cor; q(0, 0, 28); semSombra(c); q(0, 1, 1); q(27, 1, 1); q(13, 1, 2);
    for (const x of [3, 15]) { q(x, 1, 10, 2); q(x + 1, 3, 8); q(x + 2, 4, 6); }
    c.fillStyle = tinta(i.cor); for (const x of [3, 15]) for (let y = 1; y < 4; y++) { q(x + y, y, 1); q(x + y + 2, y, 1); }
  }
  /* Imagem, GIF ou vídeo da pessoa, solto como figurinha. */
  const tamanhoMidia = ({ width: l, height: a }) => { const k = 420 / max(l, a); return { w: l * k, h: a * k }; };
  const medir = (c, i) => (i.fantasia ? P.fantasias.CAIXA : i.tipo === 'oculos' ? OCULOS : i.tipo === 'figura' ? { w: 170, h: 170 } : i.tipo === 'midia' ? tamanhoMidia(i.midia.img) : FORMAS[i.forma].medir(c, i));
  /* Lugar e tamanho de um item. O item inteiro fica dentro do cartão sempre que cabe. */
  function lugar(c, i, L, A) {
    const m = medir(c, i), s = min(L, A) / 1200 * i.tam, q = i.giro * PI / 180, w = (abs(cos(q)) * m.w + abs(sin(q)) * m.h) * s / 2 + 8, h = (abs(sin(q)) * m.w + abs(cos(q)) * m.h) * s / 2 + 8;
    const dentro = (p, folga, total) => (i.livre || folga * 2 > total ? p * total : min(total - folga, max(folga, p * total)));
    return { m, s, q, x: dentro(i.x, w, L), y: dentro(i.y, h, A) };
  }
  /* Encosta o item na borda de cima ou de baixo da imagem b; os letreiros de TV ocupam a largura toda. */
  function encaixar(c, i, b, L, A) {
    if (i.forma === 'pergaminho') return naLateral(c, i, b, L, A);
    /* tamDele guarda o tamanho escolhido, para o letreiro crescer de volta quando houver espaço. */
    i.tam = i.tamDele ??= i.tam; let s = min(L, A) / 1200 * i.tam; const largo = LARGOS.includes(i.forma); if (largo) i.larg = max(520, b.l / s); const m = medir(c, i), cabe = b.l * .95 / (m.w * s);
    /* Em foto estreita, o letreiro encolhe até a largura dela. */
    if (!largo && cabe < 1) { i.tam *= cabe; s *= cabe; }
    const folga = i.forma === 'letreiro' ? 0 : 26 * s;
    i.x = (i.encaixa === 'topo' && !largo ? b.x + folga + m.w * s / 2 : b.x + b.l / 2) / L; i.y = (i.encaixa === 'topo' ? b.y + folga + m.h * s / 2 : b.y + b.a - folga - m.h * s / 2) / A;
  }
  /* O pergaminho corre a altura da imagem, encostado em um dos lados, e avança um pouco pela margem para tapar menos. */
  function naLateral(c, i, b, L, A) {
    i.tam = i.tamDele ??= i.tam; const u = min(L, A) / 1200, w = () => medir(c, i).w * u * i.tam; if (w() > b.l * .42) i.tam *= b.l * .42 / w();
    const s = u * i.tam, meia = w() / 2; i.alto = max(420, b.a / s - 12); i.y = (b.y + b.a / 2) / A; i.x = (i.encaixa === 'esquerda' ? max(b.x - 40 + meia, 8 + meia) : min(b.x + b.l + 40 - meia, L - 8 - meia)) / L;
  }
  function item(c, i, L, A, t, inteiro) {
    /* A fantasia só aparece depois de achar o rosto. */
    if (i.procurando) return;
    const { m, s, q, x, y } = lugar(c, i, L, A), v = mexer(i.mov, t, inteiro); if (v.alfa <= 0) return;
    c.save(); c.translate(x + v.dx * s, y + v.dy * s - v.alto * (y + m.h * s)); c.rotate(q + v.giro); c.scale(s * v.esc, s * v.esc); c.globalAlpha = v.alfa;
    if (i.fantasia) P.fantasias.pintar(c, i.fantasia, t); else if (i.tipo === 'oculos') oculos(c, i); else if (i.tipo === 'figura') { c.font = `140px ${EMOJI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; sombra(c); c.fillText(i.texto, 0, 8); } else if (i.tipo === 'midia') { c.imageSmoothingQuality = 'high'; sombra(c); c.drawImage(i.img || i.midia.img, -m.w / 2, -m.h / 2, m.w, m.h); } else FORMAS[i.forma].pintar(c, i, m, t, inteiro);
    c.restore();
  }
  function tocou(c, i, L, A, x, y) { const p = lugar(c, i, L, A), dx = x - p.x, dy = y - p.y, u = (dx * cos(p.q) + dy * sin(p.q)) / p.s, v = (dy * cos(p.q) - dx * sin(p.q)) / p.s; return abs(u) <= p.m.w / 2 && abs(v) <= p.m.h / 2; }
  function marcar(c, i, L, A, k = 2) { const p = lugar(c, i, L, A); c.save(); c.translate(p.x, p.y); c.rotate(p.q); c.setLineDash([14, 10]); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.shadowColor = '#000'; c.shadowBlur = 6; c.strokeRect(-p.m.w * p.s / 2 - 8, -p.m.h * p.s / 2 - 8, p.m.w * p.s + 16, p.m.h * p.s + 16); c.restore();
    const h = puxador(c, i, L, A); c.save(); c.translate(h.x, h.y); c.scale(k / 2, k / 2); c.translate(-h.x, -h.y); c.shadowColor = '#000'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(h.x, h.y, 24, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#c4107c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (const l of [-1, 1]) { c.moveTo(h.x + 2 * l, h.y + 2 * l); c.lineTo(h.x + 11 * l, h.y + 11 * l); c.moveTo(h.x + 11 * l, h.y + 3 * l); c.lineTo(h.x + 11 * l, h.y + 11 * l); c.lineTo(h.x + 3 * l, h.y + 11 * l); } c.stroke(); c.restore(); }
  /* A bolinha que muda o tamanho fica no canto de baixo do item, sem sair do cartão. */
  function puxador(c, i, L, A) { const p = lugar(c, i, L, A), u = p.m.w * p.s / 2 + 8, v = p.m.h * p.s / 2 + 8, lim = (n, total) => min(total - 30, max(30, n)); return { x: lim(p.x + u * cos(p.q) - v * sin(p.q), L), y: lim(p.y + u * sin(p.q) + v * cos(p.q), A), cx: p.x, cy: p.y }; }

  /* ---------- pincel: o traço se desenha, fica e some ---------- */
  function andar(pontos, passo) {
    const l = [pontos[0]]; let resto = passo;
    for (let i = 1; i < pontos.length; i++) { let [x0, y0] = pontos[i - 1]; const [x1, y1] = pontos[i]; let d = hypot(x1 - x0, y1 - y0); while (d >= resto && d > 0) { x0 += (x1 - x0) * resto / d; y0 += (y1 - y0) * resto / d; l.push([x0, y0]); d = hypot(x1 - x0, y1 - y0); resto = passo; } resto -= d; }
    return l;
  }
  function tracos(c, lista, L, A, t, inteiro) {
    if (!lista.length) return;
    const k = min(L, A) / 1200, feitos = lista.map((r) => ({ ...r, l: andar(r.pontos.map(([x, y]) => [x * L, y * A]), r.tipo === 'neon' || r.tipo === 'arcoiris' ? 6 * k : 46 * k) })), total = feitos.reduce((s, r) => s + r.l.length, 0);
    let livre = inteiro ? total : ceil(total * min(1, t / .5)); c.save(); c.globalAlpha = inteiro ? 1 : 1 - suave((t - .92) / .08); c.lineCap = c.lineJoin = 'round';
    for (const r of feitos) {
      const l = r.l.slice(0, max(0, livre)); livre -= r.l.length; if (!l.length) break; const g = r.grosso * k;
      if (r.tipo === 'neon') {
        c.save(); c.beginPath(); l.forEach((p) => c.lineTo(...p)); if (l.length === 1) c.lineTo(l[0][0] + .1, l[0][1]);
        c.shadowColor = r.cor; c.shadowBlur = 30 * k; c.strokeStyle = r.cor; c.lineWidth = g; c.stroke(); c.stroke(); c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.lineWidth = g * .4; c.stroke(); c.restore();
      } else if (r.tipo === 'arcoiris') {
        for (let i = 0; i < max(1, l.length - 1); i++) { const p = l[i], q = l[i + 1] || [p[0] + .1, p[1]]; c.strokeStyle = `hsl(${(i * 3 - t * 360 + 3600) % 360} 95% 62%)`; c.lineWidth = g; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
      } else l.forEach(([x, y], i) => {
        const b = .5 + .5 * sin(TAU * (t * 2 + sorte(i + 1))); c.save(); c.shadowColor = r.cor; c.shadowBlur = 14 * k;
        carimbo(c, r.tipo === 'estrelas' ? 'estrela' : 'coracao', x + (sorte(i + 40) - .5) * g, y + (sorte(i + 80) - .5) * g, g * (.75 + .6 * sorte(i + 7)) * (.65 + .35 * b), (sorte(i + 3) - .5) * .9, i % 3 ? r.cor : '#ffffff', r.tipo === 'estrelas' ? .35 : 0); c.restore();
      });
    }
    c.restore();
  }

  /* ---------- chuva na frente da foto ---------- */
  function chuva(c, L, A, t, tipo, cor) {
    if (!tipo) return; if (tipo === 'matrix') return matrixNaFrente(c, L, A, t, cor); if (tipo === 'flocos') return P.neve.naFrente(c, L, A, t, cor); if (tipo === 'frutas') return P.frutas.cair(c, L, A, t); if (tipo === 'pinguins') return P.ciber.fila(c, L, A, t, cor); if (P.natureza?.FRENTE[tipo]) return void P.natureza.naFrente(c, L, A, t, tipo, cor);
    const n = round(L / 88), h = A / 3, k = min(L, A) / 1200;
    for (let j = 0; j < n; j++) for (let i = -2; i < 3; i++) {
      const s = sorte(j * 7 + 2), f = sorte(j * 13 + 5), y = (i + s + t) * h, x = (j + .5 + (f - .5) * .7) * L / n + 22 * k * sin(TAU * (t + f)), r = (13 + 13 * f) * k;
      if (tipo === 'confete') { c.save(); c.translate(x, y); c.rotate(TAU * (f + t * (j % 2 ? 1 : -1))); c.scale(1, cos(TAU * (t * 2 + s))); c.fillStyle = FESTA[j % 6]; c.fillRect(-r * .8, -r * .5, r * 1.6, r); c.restore(); }
      else if (tipo === 'neve') { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(x, y, r * .5, 0, TAU); c.fill(); }
      else if (tipo === 'petalas') { c.save(); c.translate(x, y); c.rotate(TAU * f + sin(TAU * (t + s))); c.fillStyle = j % 2 ? '#ffb7d5' : '#ffd9e8'; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * .6, 0, 0, TAU); c.fill(); c.restore(); }
      else if (tipo === 'coracoes' || tipo === 'estrelas') carimbo(c, tipo === 'estrelas' ? 'estrela' : 'coracao', x, y, r, .4 * sin(TAU * (t + f)), tipo === 'estrelas' ? (j % 2 ? '#ffe27a' : '#ffffff') : ['#ff4f8b', '#ffffff', '#ff8fc0'][j % 3], tipo === 'estrelas' ? .35 : 0);
      else if (j % 2) { c.save(); c.translate(x, y); c.rotate(.35 * sin(TAU * (t + f))); c.font = `${(44 + 22 * f) * k}px ${EMOJI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText({ dinheiro: '💸', cafe: '☕', bug: '🐛' }[tipo], 0, 0); c.restore(); }
    }
  }

  /* ---------- texto de meme: branco com contorno preto, e um tremor no fim ---------- */
  function meme(c, texto, x, y, largura, alto, embaixo, t, inteiro) {
    if (!texto) return;
    const s = texto.toUpperCase(), fonte = (n) => { c.font = `900 ${n}px Impact,Anton,"Arial Narrow",${FONTE}`; }; let tam = min(150, alto * .19), l;
    for (; ; tam -= 3) { fonte(tam); l = linhas(c, s, largura); if (tam < 24 || (l.length <= 2 && l.every((p) => c.measureText(p).width <= largura))) break; }
    const treme = !inteiro && t > .7 && t < .92 ? tam * .05 : 0, q = Math.floor(t * 36);
    c.save(); c.translate(x + (sorte(q) - .5) * 2 * treme, y + (sorte(q + 50) - .5) * 2 * treme); c.rotate((sorte(q + 90) - .5) * treme * .006); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = tam * .17; c.strokeStyle = '#000000'; c.fillStyle = '#ffffff';
    l.forEach((p, i) => { const yy = (embaixo ? i - l.length + .5 : i + .5) * tam * 1.06; c.strokeText(p, 0, yy); c.fillText(p, 0, yy); }); c.restore();
  }

  P.enfeites = { puxador, ESTILOS, LARGOS, encaixar, contar, diasAte, subida, OCULOS, POUSO, SAIDA, NOMES, FIGURAS, SELOS, MOVIMENTOS, CHUVAS, PINCEIS, FESTA, FONTE, mexer, item, tocou, marcar, lugar, andar, tracos, chuva, meme };
})(typeof globalThis !== 'undefined' ? globalThis : this);
