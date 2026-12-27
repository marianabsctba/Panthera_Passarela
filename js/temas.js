/* Temas prontos: cada um escolhe fundo, moldura, frase e enfeites que combinam. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, hoje = new Date(), ano = hoje.getFullYear() + (hoje.getMonth() > 5 ? 1 : 0);
  const f = (texto, x, y, mov, tam = 1) => ({ tipo: 'figura', texto, x, y, mov, tam, giro: 0 });
  const s = (texto, x, y, tam, giro = 0) => { const [, forma, cor, mov, emoji] = P.enfeites.SELOS.find((k) => k[0] === texto); return { tipo: 'selo', texto, forma, cor, mov, emoji, x, y, tam, giro }; };
  const selo = (texto, forma, cor, x, y, mov = 'parado', tam = 1) => ({ tipo: 'selo', texto, forma, cor, mov, x, y, tam, giro: 0, encaixa: y > .5 ? 'baixo' : 'topo' }), tarja = (texto, cor) => selo(texto, 'tarja', cor, .5, .74);
  /* Nos temas com "Seu nome" e afins, os campos logo abaixo deles trocam o texto. */
  P.temas = {
    novocargo: { grupo: 'Corporativos', nome: '📈 Novo cargo', cor: '#1f5fbf', cena: 'linhas', borda: 'fina', frase: 'Novo cargo, novos desafios', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Seu nome → Seu novo cargo', '#1f5fbf')] },
    boasvindas: { grupo: 'Corporativos', nome: '👋 Boas-vindas', cor: '#0f9d8a', cena: 'degrade', borda: 'fina', frase: 'Boas-vindas ao time!', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Nome da pessoa → Cargo', '#0c8272')] },
    time: { grupo: 'Corporativos', nome: '👥 Conheça o time', cor: '#2c4a7c', cena: 'paineis', borda: 'fina', frase: 'Conheça quem faz', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Nome da pessoa → Cargo, área', '#2c4a7c')] },
    palestra: { grupo: 'Corporativos', nome: '🎤 Palestrante', cor: '#6a35c9', cena: 'rede', borda: 'fina', frase: 'Nos vemos no palco', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Seu nome → Tema da palestra', '#6a35c9')] },
    aovivo: { grupo: 'Corporativos', nome: '🔴 Ao vivo', cor: '#d3203a', cena: 'paineis', borda: 'fina', frase: 'Hoje, às 19h', letra: 'brilho', chuva: '', efeito: '', itens: [{ ...selo('AO VIVO', 'pilula', '#d3203a', .2, .13, 'pulsar') }, tarja('Nome do convidado → Tema da conversa', '#d3203a')] },
    lancamento: { grupo: 'Corporativos', nome: '🚀 Lançamento', cor: '#1f7bff', cena: 'degrade', borda: 'fina', frase: 'Chegou!', letra: 'brilho', chuva: '', efeito: 'brilho', itens: [selo('Nome do produto → O que ele resolve', 'tarja', '#1f5fbf', .5, .74)] },
    resultado: { grupo: 'Corporativos', nome: '📊 Resultados', cor: '#0f9d8a', cena: 'linhas', borda: 'fina', frase: 'Resultado de todo o time', letra: 'brilho', chuva: '', efeito: '', itens: [selo('100% → da meta batida', 'contador', '#19c9b0', .5, .74, 'parado', .8)] },
    anos: { grupo: 'Corporativos', nome: '🏢 Anos de empresa', cor: '#c98a12', cena: 'linhas', borda: 'fina', frase: 'Obrigado por fazer parte', letra: 'brilho', chuva: '', efeito: '', itens: [selo('5 anos → de empresa', 'contador', '#e8a51c', .5, .74, 'parado', .8)] },
    parceria: { grupo: 'Corporativos', nome: '🤝 Parceria', cor: '#2c4a7c', cena: 'rede', borda: 'fina', frase: 'Nova parceria', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Empresa A + Empresa B → Juntas a partir de hoje', '#2c4a7c')] },
    cliente: { grupo: 'Corporativos', nome: '⭐ Depoimento', cor: '#1f5fbf', cena: 'claras', borda: 'fina', frase: 'Obrigado pela confiança', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Nome do cliente → Cargo, empresa', '#1f5fbf')] },
    comunicado: { grupo: 'Corporativos', nome: '📢 Comunicado', cor: '#4a5568', cena: 'paineis', borda: 'fina', frase: 'Comunicado importante', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Assunto → Vale a partir de 01/02', '#4a5568')] },
    dica: { grupo: 'Corporativos', nome: '🔒 Dica de segurança', cor: '#0f7a5a', cena: 'rede', borda: 'fina', frase: 'Pense antes de clicar', letra: 'brilho', chuva: '', efeito: '', itens: [tarja('Recebeu um link estranho? → Avise o time de segurança', '#0f7a5a')] },
    jornal: { grupo: 'TV', nome: '📺 Telejornal', cor: '#1f5fbf', cena: 'paineis', borda: 'fina', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [selo('Funcionário toma café → Especialistas afirmam: era o quinto do dia → Home office → 24°', 'jornal', '#14284f', .5, .84)] },
    plantao: { grupo: 'TV', nome: '🚨 Plantão urgente', cor: '#d3203a', cena: 'paineis', borda: 'fina', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [selo('Urgente → Analista chega no horário → Colegas ainda não acreditam no que viram → Café acabou no 3º andar', 'plantao', '#c8102e', .5, .8)] },
    entrevista: { grupo: 'TV', nome: '🎙️ Entrevista', cor: '#0f9d8a', cena: 'degrade', borda: 'fina', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [selo('Testemunha do deploy → Viu tudo, mas prefere não se envolver', 'jornal', '#0b5b52', .5, .86), selo('AO VIVO', 'pilula', '#d3203a', .16, .11, 'pulsar')] },
    placar: { grupo: 'TV', nome: '⚽ Placar', cor: '#12c98a', cena: 'paineis', borda: 'fina', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [selo('DEV → 2 → BUG → 7', 'placar', '#14284f', .3, .12)] },
    matrix: { nome: '🟢 Matrix', cor: '#00e65c', cena: 'matrix', borda: 'neon', frase: 'Acorde, Neo...', letra: 'decifrar', chuva: '', efeito: 'glitch', recorta: true, itens: [] },
    soc: { nome: '🚨 Alerta do SOC', cor: '#ff2d3f', cena: 'matrix', borda: 'neon', frase: '', letra: 'glitch', chuva: '', efeito: 'varredura', itens: [s('Muita competência em um só lugar', .5, .86, 1.15)] },
    cracha: { grupo: 'Corporativos', nome: '🪪 Crachá', cor: '#ff1fa8', cena: 'fitas', borda: 'cracha', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [] },
    meme: { nome: '😂 Meme', cor: '#8b3dff', cena: 'velocidade', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: '', memeCima: 'Mandei o treinamento de phishing', memeBaixo: 'Clicaram no link do treinamento', itens: [] },
    deal: { nome: '😎 Deal with it', cor: '#ff1fa8', cena: 'fitas', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: 'dramatico', memeBaixo: 'Deal with it', itens: [{ tipo: 'oculos', texto: '', cor: '#0b0a0c', mov: 'cair', auto: true, x: .5, y: .42, tam: 1, giro: 0 }] },
    novela: { nome: '😱 Novela', cor: '#ff2d3f', cena: 'velocidade', borda: 'tv', frase: 'Continua no próximo capítulo', letra: 'maquina', chuva: '', efeito: 'tantan', itens: [] },
    tres: { nome: '🕶️ 3D', cor: '#1f7bff', cena: 'velocidade', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: 'barras', itens: [] },
    antes: { nome: '🔀 Antes e depois', cor: '#ff1fa8', cena: 'fitas', borda: 'metal', frase: '', letra: 'brilho', chuva: '', efeito: '', modo: 'antes', itens: [] },
    evento: { grupo: 'Corporativos', nome: '🎟️ Evento', cor: '#8b3dff', cena: 'liquido', borda: 'evento', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [] },
    ano: { nome: '🎆 Ano Novo', cor: '#e8a51c', cena: 'fogos', borda: 'metal', frase: `Feliz ${ano}!`, letra: 'pular', chuva: 'confete', efeito: '', itens: [f('🥂', .1, .1, 'balancar'), f('🎉', .9, .1, 'pulsar')] },
    natal: { nome: '🎄 Natal', cor: '#ff2d3f', cena: 'estrelinhas', borda: 'pisca', frase: 'Feliz Natal!', letra: 'onda', chuva: 'neve', efeito: '', itens: [f('🎅', .1, .9, 'pular'), f('🎄', .9, .9, 'balancar')] },
    aniversario: { nome: '🎂 Aniversário', cor: '#ff1fa8', cena: 'mistura', enfeite: 'bolhas', borda: 'branca', frase: 'Parabéns!', letra: 'arcoiris', chuva: 'confete', efeito: '', itens: [f('🎂', .1, .9, 'pular'), f('🎈', .9, .12, 'flutuar', 1.2)] },
    bebe: { nome: '🍼 Chá de bebê', cor: '#1f7bff', cena: 'nuvens', borda: 'branca', frase: 'Chá de bebê', letra: 'onda', chuva: '', efeito: '', itens: [f('🧸', .1, .9, 'balancar', 1.1), f('🍼', .9, .12, 'flutuar')] },
    trabalho: { grupo: 'Corporativos', nome: '💼 Open to work', cor: '#12c98a', cena: 'fitas', borda: 'metal', frase: 'Bora trabalhar?', letra: 'brilho', chuva: '', efeito: 'brilho', itens: [s('OPEN TO WORK', .9, .1, .95)] },
    contratando: { grupo: 'Corporativos', nome: '📣 Contratando', cor: '#8b3dff', cena: 'liquido', borda: 'neon', frase: 'Vem para o time!', letra: 'pular', chuva: '', efeito: '', itens: [s('ESTAMOS CONTRATANDO', .92, .08, .75), s('VAGA ABERTA', .08, .9, .8, -8)] },
    certificado: { grupo: 'Corporativos', nome: '🏆 Certificação', cor: '#e8a51c', cena: 'velocidade', borda: 'metal', frase: 'Mais uma para a conta', letra: 'brilho', chuva: 'estrelas', efeito: 'brilho', itens: [s('PASSEI!', .9, .1, 1, 8), f('🏆', .1, .9, 'pular', 1.2)] },
    sexta: { nome: '🔥 Deploy na sexta', cor: '#ff2d3f', cena: 'relevo', borda: 'tv', frase: 'Confia', letra: 'neon', chuva: 'bug', efeito: '', itens: [s('CUIDADO: DEPLOY NA SEXTA', .5, .22, .9, -7), f('🔥', .9, .9, 'tremer', 1.2)] }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
