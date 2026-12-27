/* Certificados engraçados: estilos com clima de filme (paródia, sem nome, logotipo nem personagem de verdade), piadas prontas e um desenho para quem não quer usar foto. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { TAU, volta, metal, sorte, carimbo } = P.cenas, { sin, cos, max, min, floor, PI } = Math;
  const SERIFA = 'Georgia,"Times New Roman",serif', RETA = 'Inter,"Segoe UI",Roboto,Arial,sans-serif', MAQUINA = '"Cascadia Code",Consolas,"Courier New",monospace', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const recorta = (c, x, y, l, a, r) => { c.beginPath(); c.roundRect(x, y, l, a, r); c.clip(); };

  /* O que se mexe no papel de cada estilo. */
  const ESTRELADO = (c, x, y, l, a, t) => { for (let k = 0; k < 80; k++) { c.globalAlpha = .35 + .65 * (.5 + .5 * sin(TAU * (t + sorte(k)))); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + l * sorte(k + 9), y + a * sorte(k + 200), 1 + 2.2 * sorte(k + 400), 0, TAU); c.fill(); } };
  const ANIMA = {
    espaco(c, x, y, l, a, t) { ESTRELADO(c, x, y, l, a, t); c.globalAlpha = 1; for (const [px, cor] of [[x + 13, '#3aa0ff'], [x + l - 13, '#ff3b3b']]) { c.shadowColor = cor; c.shadowBlur = 22 + 8 * sin(TAU * t * 3); c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = 13; c.beginPath(); c.moveTo(px, y + 24); c.lineTo(px, y + a - 74); c.stroke(); c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke(); c.lineCap = 'butt'; c.strokeStyle = '#a7adb8'; c.lineWidth = 15; c.beginPath(); c.moveTo(px, y + a - 68); c.lineTo(px, y + a - 18); c.stroke(); } },
    magia(c, x, y, l, a, t) { const g = c.createRadialGradient(x + l / 2, y + a / 2, a * .25, x + l / 2, y + a / 2, Math.hypot(l, a) * .56); g.addColorStop(0, '#7a4a1000'); g.addColorStop(1, '#6b3a0cb0'); c.fillStyle = g; c.fillRect(x, y, l, a); for (let k = 0; k < 16; k++) { const v = volta(t + sorte(k)); c.globalAlpha = sin(PI * v) * .9; carimbo(c, 'estrela', x + l * sorte(k + 60), y + a * (1 - v), 12 * sin(PI * v), TAU * v, '#c98a12', .2); } },
    familia(c, x, y, l, a, t) { c.strokeStyle = '#ffffff12'; c.lineWidth = 2; for (let k = -1; k <= l / 34 + 1; k++) { c.beginPath(); c.moveTo(x + (k + t) * 34, y); c.lineTo(x + (k + t) * 34, y + a); c.stroke(); } },
    dino(c, x, y, l, a, t) { for (let k = 0; k < 26; k++) { const beira = k % 2, px = beira ? x + l * sorte(k) : x + (k % 4 ? l : 0), py = beira ? y + (k % 4 > 1 ? a : 0) : y + a * sorte(k); c.save(); c.translate(px, py); c.rotate(TAU * sorte(k + 30) + .12 * sin(TAU * (t + sorte(k)))); c.fillStyle = ['#2f7d3a', '#1f5f2c', '#4c9b45'][k % 3]; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26, -26, 74, 0); c.quadraticCurveTo(26, 26, 0, 0); c.fill(); c.restore(); } },
    codigo(c, x, y, l, a, t) { c.font = `700 22px ${MAQUINA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = max(1, floor(l / 30)), m = floor(a / 26) + 1; for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const v = volta(t * (1 + j % 2) - k / m + sorte(j)); c.globalAlpha = .06 + .5 * max(0, 1 - v * 3); c.fillStyle = v < .04 ? '#d8ffe4' : '#22d05f'; c.fillText('01アイウエオ<>/{}'[floor(sorte(j * 31 + k) * 13)], x + (j + .5) * l / n, y + k * 26 + 12); } },
    heroi(c, x, y, l, a, t) { c.save(); c.translate(x + l / 2, y + a / 2); c.rotate(TAU * t / 8); c.fillStyle = '#ffffff30'; const r = Math.hypot(l, a); for (let k = 0; k < 16; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, TAU * k / 16, TAU * (k + .5) / 16); c.fill(); } c.restore(); c.fillStyle = '#d3203a2e'; for (let j = 0; j < l / 26; j++) for (let k = 0; k < a / 26; k++) { c.beginPath(); c.arc(x + j * 26 + (k % 2) * 13, y + k * 26, 5, 0, TAU); c.fill(); } },
    pirata(c, x, y, l, a, t) { c.strokeStyle = '#7a4a1a55'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); for (let u = 0; u <= l; u += 14) c.lineTo(x + u, y + a * (k + .5) / 5 + 9 * sin(u / 70 + k * 2 + TAU * t)); c.stroke(); } c.strokeStyle = '#b3261e'; c.lineWidth = 6; c.setLineDash([16, 14]); c.lineDashOffset = -60 * t; c.strokeRect(x + 12, y + 12, l - 24, a - 24); c.setLineDash([]); },
    terror(c, x, y, l, a, t) { c.fillStyle = '#a30d14'; for (let k = 0; k <= l / 30; k++) { const h = 12 + 22 * sorte(k) * (.75 + .25 * sin(TAU * (t + sorte(k + 9)))); c.beginPath(); c.roundRect(x + k * 30 - 4, y - 20, 24, h + 20, 12); c.fill(); } c.fillRect(x, y, l, 14); c.globalAlpha = .25 * max(0, sin(TAU * t * 3)) ** 6; c.fillStyle = '#ffffff'; c.fillRect(x, y, l, a); },
    agente(c, x, y, l, a, t) { c.strokeStyle = '#ffffff14'; c.lineWidth = 26; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x + l * .82, y + a * .5, (k + t) * 90 + 1, 0, TAU); c.stroke(); } },
    navio(c, x, y, l, a, t) { for (let k = 0; k < 4; k++) { c.fillStyle = ['#ffffff22', '#7fd0f333', '#ffffff1c', '#0b3a5c66'][k]; c.beginPath(); c.moveTo(x, y + a); for (let u = 0; u <= l + 12; u += 12) c.lineTo(x + u, y + a * (.72 + k * .06) + 13 * sin(TAU * (u / l * (2 + k % 2) + t * (k % 2 ? 1 : -1)) + k)); c.lineTo(x + l, y + a); c.fill(); } }
  };
  /* [nome no seletor, papel, borda metálica, jeito das letras, cor do tema, fundo do cartão, bichos do desenho, cores do desenho] */
  const jeito = (fonte, titulo, tinta, fraca, ficha, naFicha, lado = false) => ({ fonte, titulo, tinta, fraca, ficha, naFicha, lado });
  const FILMES = {
    espaco: ['🚀 Guerra no espaço', ['#05060f', '#0d1030'], ['#3a3f52', '#c9cfdd', '#3a3f52'], jeito(RETA, '#ffd83b', '#ffd83b', '#d5dbea', '#ffd83b', '#05060f'), '#1f7bff', 'galaxia', ['🚀', '🤖', '👽', '🪐', '☄️'], ['#05060f', '#2a1f6b']],
    magia: ['🪄 Escola de bruxaria', ['#f1dfb4', '#d9b978'], ['#5a1020', '#c9962f', '#5a1020'], jeito(SERIFA, '#5a1020', '#2d1608', '#6b4320', '#5a1020', '#f7e6bd'), '#8a1f2f', 'nevoa', ['🧙', '🦉', '🧪', '🕯️', '📜'], ['#1b0f2e', '#5b2a52']],
    familia: ['🌹 A família', ['#0b0809', '#1c1214'], ['#5b0f14', '#c9a45a', '#5b0f14'], jeito(SERIFA, '#ffffff', '#ffffff', '#d2c4b4', '#8f1620', '#ffffff'), '#8f1620', 'fumaca', ['🤵', '🌹', '🎩', '🍝', '🐈'], ['#120c0c', '#5b0f14']],
    dino: ['🦖 Ilha dos dinossauros', ['#fff3c9', '#f2c766'], ['#1f5f2c', '#8fc04f', '#1f5f2c'], jeito(RETA, '#a8261c', '#23210f', '#5a5023', '#1f5f2c', '#ffffff'), '#2f8d3a', 'lava', ['🦖', '🦕', '🥚', '🌋', '🌴'], ['#0f3a22', '#e39a2d']],
    codigo: ['💊 Realidade simulada', ['#020603', '#06140a'], ['#0b4a22', '#3dff86', '#0b4a22'], jeito(MAQUINA, '#3dff86', '#eafff1', '#8fe0ab', '#0b4a22', '#c9ffdb', true), '#12c98a', 'matrix', ['🕶️', '💊', '🐇', '🥄', '☎️'], ['#020603', '#0b4a22']],
    heroi: ['🦸 Super-herói', ['#ffd83b', '#ff9f1c'], ['#d3203a', '#ffffff', '#1f4fd0', '#ffffff', '#d3203a'], jeito(RETA, '#d3203a', '#14214f', '#3a3155', '#1f4fd0', '#ffffff'), '#d3203a', 'velocidade', ['🦸', '💥', '⚡', '🛡️', '🦹'], ['#1f4fd0', '#d3203a']],
    pirata: ['🏴‍☠️ Piratas', ['#efd9a5', '#cfa862'], ['#4a2c12', '#a8763a', '#4a2c12'], jeito(SERIFA, '#6b1c12', '#2d1a0a', '#66451f', '#4a2c12', '#f7e6bd'), '#1f6f8a', 'agua', ['🏴‍☠️', '🦜', '🗺️', '⚓', '💰'], ['#0b3a4c', '#1f8aa0']],
    terror: ['🔪 Terror', ['#0a0607', '#1d0b0d'], ['#3a0508', '#a30d14', '#3a0508'], jeito(SERIFA, '#ffffff', '#ffffff', '#d8b6b6', '#a30d14', '#ffffff'), '#a30d14', 'nevoa', ['👻', '🎃', '🔪', '🦇', '🕸️'], ['#0a0607', '#4a0a10']],
    agente: ['🕴️ Agente secreto', ['#15161b', '#2b2d36'], ['#55575f', '#f2f2f2', '#55575f'], jeito(RETA, '#ff4040', '#ffffff', '#c8cad2', '#ffffff', '#15161b', true), '#8a8f9c', 'paineis', ['🕵️', '🕶️', '💼', '🍸', '🏎️'], ['#15161b', '#5a5f70']],
    navio: ['🚢 O naufrágio', ['#0b2f4e', '#1f6f9c'], ['#8a6420', '#f8e3a4', '#8a6420'], jeito(SERIFA, '#f8e3a4', '#ffffff', '#cfe8f7', '#f8e3a4', '#0b2f4e'), '#1f7cb8', 'tempestade', ['🚢', '🧊', '🎻', '🌊', '🛟'], ['#071c33', '#2f8ab8']]
  };
  const papel = (k) => (c, x, y, l, a, t) => {
    const [, fundo, borda] = FILMES[k]; c.fillStyle = metal(c, x, y, x + l, y + a, t, borda); c.beginPath(); c.roundRect(x, y, l, a, 18); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0;
    c.save(); recorta(c, x + 7, y + 7, l - 14, a - 14, 12); const g = c.createLinearGradient(x, y, x + l * .4, y + a); g.addColorStop(0, fundo[0]); g.addColorStop(1, fundo[1]); c.fillStyle = g; c.fillRect(x, y, l, a); ANIMA[k](c, x + 7, y + 7, l - 14, a - 14, t); c.restore();
  };

  /* estilo: [título, curso, detalhe, temas, símbolo, texto do selo] */
  const PIADAS = {
    ciber: [
      ['Certificado de culpa', 'Mestre em Culpar o DNS', 'Universidade do Não Fui Eu · 404 h', 'Era DNS, Sempre é DNS, Eu avisei', 'nuvem', 'Sempre é DNS', 'classico'],
      ['Certificado de bravura', 'Sobrevivente do Deploy de Sexta', 'Instituto do Rollback · 17h59', 'Coragem, Café, Rollback', 'foguete', 'Sem dormir', 'ouro'],
      ['Acesso concedido', 'Doutor em Ctrl+C e Ctrl+V', 'Faculdade Achei na Internet · 2 h', 'Copiar, Colar, Rezar', 'codigo', 'Funcionou', 'tech'],
      ['Fuga concluída', 'Saiu do Vim sem Ajuda', 'Três dias e duas noites · :q!', ':wq, ESC ESC ESC, Choro', 'trofeu', 'Livre', 'tech'],
      ['Certificado de desconfiança', 'Não Clicou no Link', 'Academia do Phishing · prêmio de R$ 0,00', 'Desconfiar, Denunciar, Apagar', 'cadeado', 'Não caiu', 'ouro'],
      ['Pós-graduação', 'Senha no Post-it, com Ênfase em Monitor', 'Escola 123456 · 8 caracteres', 'Letra maiúscula, Número, Ponto de exclamação', 'cadeado', 'Muito fraca', 'neon'],
      ['Tese aprovada', 'Na Minha Máquina Funciona', 'Laboratório Localhost · 127.0.0.1', 'Localhost, Fé, Cache limpo', 'certo', 'Aqui rodou', 'limpo'],
      ['Feito inédito', 'Leu os Termos de Uso até o Fim', 'Turma de um aluno · 847 páginas', 'Paciência, Colírio, Advogado', 'livro', 'Li e aceito', 'classico'],
      ['Certificado de resistência', '97 Abas Abertas sem Travar', 'Instituto da Memória RAM · 32 GB', 'Música em alguma aba, Fecho depois', 'estrela', 'RAM no limite', 'festa'],
      ['Formação completa', 'Já Tentou Desligar e Ligar de Novo?', 'Suporte Técnico da Família · vitalício', 'Impressora, Wi-Fi da tia, Natal', 'coracao', 'Resolvido', 'limpo'],
      ['Reconhecimento', 'Fez Backup e Testou o Backup', 'Associação dos Mitos e Lendas · 2026', 'Prudência, Paz, Sono tranquilo', 'trofeu', 'Caso raro', 'ouro']
    ],
    espaco: [
      ['Ordem do firewall estelar', 'Cavaleiro da Porta 443', 'Academia da Galáxia do Suporte · turma do sabre USB', 'Uso da Porta, Meditação em logs, Pilotar servidor', 'foguete', 'A porta esteja aberta'],
      ['Missão cumprida', 'Destruiu a Estrela do Malware', 'Aliança do Plantão · há muito tempo, num rack distante', 'Mira, Patch, Fuga rápida', 'estrela', 'Bip bop aprovado'],
      ['Alerta do conselho', 'Resistiu ao Lado Sombrio do Admin', 'Templo do Menor Privilégio · nível mestre', 'sudo com calma, Autocontrole', 'cadeado', 'Sem root']
    ],
    magia: [
      ['Escola de magia e suporte', 'Bacharel em Feitiços de Terminal', 'Torre do Servidor Assombrado · 7 anos', 'Sudo Luminoso, Formatus Totalis, Backupiosa', 'livro', 'Nota máxima'],
      ['Diploma encantado', 'Defesa Contra os Anexos das Trevas', 'Escola de Magia e Suporte · sala proibida', 'Macro maldita, Boleto amaldiçoado', 'cadeado', 'Anexo banido'],
      ['Poções avançadas', 'Transformou Café em Código', 'Masmorra do Data Center · 3 caldeirões', 'Café forte, Café duplo, Café', 'estrela', 'Poção certa']
    ],
    familia: [
      ['A família do SOC', 'O Poderoso Plantão', 'Uma proposta que ninguém consegue recusar · 3h da manhã', 'Respeito, Silêncio sobre a senha, Macarrão', 'coracao', 'Da família'],
      ['Honra ao mérito', 'Conselheiro da Família do Backup', 'Negócios são negócios · RAID é outra coisa', 'Lealdade, Redundância, Azeite', 'trofeu', 'Com respeito'],
      ['Um favor lhe foi feito', 'Liberou a Porta e Não Fez Perguntas', 'Padaria e Firewall Irmãos · 1972', 'Discrição, Regra temporária de 2019', 'cadeado', 'Você me deve']
    ],
    dino: [
      ['Ilha do COBOL perdido', 'Domador de Sistema Legado', 'Reserva Pré-histórica do Código · 65 milhões de horas', 'COBOL, Windows XP, Não encosta', 'estrela', 'Ainda roda'],
      ['Expedição concluída', 'Paleontólogo de Código sem Comentário', 'Escavação do Repositório Antigo · 1998', 'Pincel, Coragem, git blame', 'livro', 'Fóssil raro'],
      ['Alerta de cerca desligada', 'O Bug Sempre Encontra um Caminho', 'Centro de Controle da Ilha · sem energia', 'Correr, Esconder, Reiniciar', 'codigo', 'Corra']
    ],
    codigo: [
      ['Você foi escolhido', 'Viu o Código e Preferiu Dormir', 'Simulação 7.0 · versão de testes', 'Desviar de reunião, Telefone fixo, Óculos', 'codigo', 'Acorde às 6h'],
      ['Verdade revelada', 'A Colher Não Existe, o Chamado Sim', 'Escola do Coelho Branco · fila de 312', 'Pílula de café, Chamados, Déjà vu', 'certo', 'Chamado aberto'],
      ['Falha na simulação', 'Déjà Vu: o Mesmo Alerta de Ontem', 'Central de Falsos Positivos · em repetição', 'Silenciar, Silenciar, Silenciar', 'nuvem', 'De novo']
    ],
    heroi: [
      ['Liga dos plantonistas', 'Capitão Patch de Segurança', 'Com grandes acessos vêm grandes auditorias · edição 1', 'Capa, Atualização, Café a jato', 'trofeu', 'Salvou o dia'],
      ['Identidade secreta', 'De Dia Analista, de Noite Também', 'Torre do Plantão · sem folga', 'Visão de log, Superpaciência', 'estrela', 'Sem capa'],
      ['Origem do herói', 'Foi Picado por um Bug Radioativo', 'Laboratório de Homologação · em produção', 'Sentido de phishing, Subir em rack', 'codigo', 'Pow']
    ],
    pirata: [
      ['Carta de navegação', 'Terror dos Sete Logs', 'Navio Pérola do Suporte · mar aberto', 'Bússola quebrada, Papagaio, SIEM', 'trofeu', 'Yo ho ho'],
      ['Mapa do tesouro', 'Achou a Flag Enterrada', 'Ilha do CTF · o X marca a porta', 'Pá, grep, Teimosia', 'estrela', 'X marca aqui'],
      ['Motim no convés', 'Expulsou o Malware pela Prancha', 'Porto da Quarentena · maré alta', 'Prancha, Isolamento, Rum sem álcool', 'cadeado', 'Ao mar']
    ],
    terror: [
      ['Sobreviveu', 'Ouviu "é Rapidinho" e Não Correu', 'Mansão da Reunião das 18h · sexta-feira 13', 'Gritar no mudo, Câmera desligada', 'coracao', 'Ainda vivo'],
      ['A ligação veio de dentro', 'O Ataque Vinha da Rede Interna', 'Cabana do Servidor Esquecido · meia-noite', 'Lanterna, Log de acesso, Não se separar', 'cadeado', 'Está aqui'],
      ['Não abra esta porta', 'Encontrou a Porta 23 Aberta', 'Porão do Data Center · luz piscando', 'Telnet, Pânico, Fechar bem devagar', 'codigo', 'Feche logo']
    ],
    agente: [
      ['Ultrassecreto', 'Agente com Licença para Resetar Senhas', 'Serviço Secreto do Suporte · mesa 00', 'Terno, Crachá, Batido e não mexido: o café', 'cadeado', 'Confidencial'],
      ['Dossiê encerrado', 'Descobriu Quem Clicou no Link', 'Departamento do Eu Não Fui · caso 404', 'Interrogatório, Cabeçalho de e-mail', 'certo', 'Caso fechado'],
      ['Missão quase possível', 'Este Alerta se Autodestruirá em 5 Segundos', 'Agência do Teto Baixo · corda e fé', 'Máscara de borracha, Corda, Suor', 'foguete', 'Aceita']
    ],
    navio: [
      ['Medalha da orquestra', 'Ficou até o Servidor Afundar', 'Companhia dos Inafundáveis · 2h20', 'Violino, Colete, Sem plano B', 'trofeu', 'Inafundável'],
      ['Vigia da proa', 'Viu o Iceberg no Painel e Avisou', 'Torre de Observação · ninguém leu o e-mail', 'Binóculo, Alerta, Eu disse', 'estrela', 'Eu avisei'],
      ['História de amor', 'Cabia Mais Um Naquele Backup', 'Porta Flutuante Ltda. · 1,44 MB', 'Nadar, Compactar, Dividir a porta', 'coracao', 'Tinha espaço']
    ]
  };
  const lista = (k) => (PIADAS[k] || []).map(([titulo, curso, detalhe, temas, simbolo, seloTexto, estilo = k]) => ({ titulo, curso, detalhe, temas, simbolo, seloTexto, estilo }));
  /* Desenho parado para ocupar o lugar da foto. */
  function desenho(c, L, A, k) {
    const f = FILMES[k], bichos = f?.[6] || ['💻', '☕', '🔐', '🐛', '🔥'], cores = f?.[7] || ['#12091c', '#8a1f6b'], g = c.createLinearGradient(0, 0, L * .3, A); g.addColorStop(0, cores[0]); g.addColorStop(1, cores[1]); c.fillStyle = g; c.fillRect(0, 0, L, A);
    c.save(); c.translate(L / 2, A * .52); c.fillStyle = '#ffffff12'; for (let q = 0; q < 14; q++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, TAU * q / 14, TAU * (q + .5) / 14); c.fill(); } c.restore();
    const luz = c.createRadialGradient(L / 2, A / 2, 10, L / 2, A / 2, A * .6); luz.addColorStop(0, '#ffffff66'); luz.addColorStop(1, '#ffffff00'); c.fillStyle = luz; c.fillRect(0, 0, L, A); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
    for (const [n, x, y, s, q] of [[1, .15, .27, .2, -.18], [2, .85, .27, .2, .16], [3, .17, .77, .2, .14], [4, .84, .77, .2, -.14], [0, .5, .52, .58, 0]]) { c.save(); c.translate(L * x, A * y); c.rotate(q); c.font = `${A * s}px ${EMOJI}`; c.fillText(bichos[n], 0, 0); c.restore(); }
    c.shadowColor = 'transparent';
  }
  if (P.certificado) P.certificado.juntar(Object.fromEntries(Object.entries(FILMES).map(([k, x]) => [k, { nome: x[0], papel: papel(k), jeito: () => x[3] }])));
  P.diploma = { FILMES, PIADAS, lista, desenho };
})(typeof globalThis !== 'undefined' ? globalThis : this);
