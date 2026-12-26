/* Temas prontos: cada um escolhe fundo, moldura, frase e enfeites que combinam. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, hoje = new Date(), ano = hoje.getFullYear() + (hoje.getMonth() > 5 ? 1 : 0);
  const f = (texto, x, y, mov, tam = 1) => ({ tipo: 'figura', texto, x, y, mov, tam, giro: 0 });
  const s = (texto, x, y, tam, giro = 0) => { const [, forma, cor, mov, emoji] = P.enfeites.SELOS.find((k) => k[0] === texto); return { tipo: 'selo', texto, forma, cor, mov, emoji, x, y, tam, giro }; };
  P.temas = {
    matrix: { nome: '🟢 Matrix', cor: '#00e65c', cena: 'matrix', borda: 'neon', frase: 'Acorde, Neo...', letra: 'decifrar', chuva: '', efeito: 'glitch', recorta: true, itens: [] },
    soc: { nome: '🚨 Alerta do SOC', cor: '#ff2d3f', cena: 'matrix', borda: 'neon', frase: '', letra: 'glitch', chuva: '', efeito: 'varredura', itens: [s('Muita competência em um só lugar', .5, .86, 1.15)] },
    cracha: { nome: '🪪 Crachá', cor: '#ff1fa8', cena: 'fitas', borda: 'cracha', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [] },
    meme: { nome: '😂 Meme', cor: '#8b3dff', cena: 'velocidade', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: '', memeCima: 'Mandei o treinamento de phishing', memeBaixo: 'Clicaram no link do treinamento', itens: [] },
    deal: { nome: '😎 Deal with it', cor: '#ff1fa8', cena: 'fitas', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: 'dramatico', memeBaixo: 'Deal with it', itens: [{ tipo: 'oculos', texto: '', cor: '#0b0a0c', mov: 'cair', auto: true, x: .5, y: .42, tam: 1, giro: 0 }] },
    novela: { nome: '😱 Novela', cor: '#ff2d3f', cena: 'velocidade', borda: 'tv', frase: 'Continua no próximo capítulo', letra: 'maquina', chuva: '', efeito: 'tantan', itens: [] },
    tres: { nome: '🕶️ 3D', cor: '#1f7bff', cena: 'velocidade', borda: 'branca', frase: '', letra: 'brilho', chuva: '', efeito: 'barras', itens: [] },
    antes: { nome: '🔀 Antes e depois', cor: '#ff1fa8', cena: 'fitas', borda: 'metal', frase: '', letra: 'brilho', chuva: '', efeito: '', modo: 'antes', itens: [] },
    evento: { nome: '🎟️ Evento', cor: '#8b3dff', cena: 'liquido', borda: 'evento', frase: '', letra: 'brilho', chuva: '', efeito: '', itens: [] },
    ano: { nome: '🎆 Ano Novo', cor: '#e8a51c', cena: 'fogos', borda: 'metal', frase: `Feliz ${ano}!`, letra: 'pular', chuva: 'confete', efeito: '', itens: [f('🥂', .1, .1, 'balancar'), f('🎉', .9, .1, 'pulsar')] },
    natal: { nome: '🎄 Natal', cor: '#ff2d3f', cena: 'estrelinhas', borda: 'pisca', frase: 'Feliz Natal!', letra: 'onda', chuva: 'neve', efeito: '', itens: [f('🎅', .1, .9, 'pular'), f('🎄', .9, .9, 'balancar')] },
    aniversario: { nome: '🎂 Aniversário', cor: '#ff1fa8', cena: 'mistura', enfeite: 'bolhas', borda: 'branca', frase: 'Parabéns!', letra: 'arcoiris', chuva: 'confete', efeito: '', itens: [f('🎂', .1, .9, 'pular'), f('🎈', .9, .12, 'flutuar', 1.2)] },
    bebe: { nome: '🍼 Chá de bebê', cor: '#1f7bff', cena: 'nuvens', borda: 'branca', frase: 'Chá de bebê', letra: 'onda', chuva: '', efeito: '', itens: [f('🧸', .1, .9, 'balancar', 1.1), f('🍼', .9, .12, 'flutuar')] },
    trabalho: { nome: '💼 Open to work', cor: '#12c98a', cena: 'fitas', borda: 'metal', frase: 'Bora trabalhar?', letra: 'brilho', chuva: '', efeito: 'brilho', itens: [s('OPEN TO WORK', .9, .1, .95)] },
    contratando: { nome: '📣 Contratando', cor: '#8b3dff', cena: 'liquido', borda: 'neon', frase: 'Vem para o time!', letra: 'pular', chuva: '', efeito: '', itens: [s('ESTAMOS CONTRATANDO', .92, .08, .75), s('VAGA ABERTA', .08, .9, .8, -8)] },
    certificado: { nome: '🏆 Certificação', cor: '#e8a51c', cena: 'velocidade', borda: 'metal', frase: 'Mais uma para a conta', letra: 'brilho', chuva: 'estrelas', efeito: 'brilho', itens: [s('PASSEI!', .9, .1, 1, 8), f('🏆', .1, .9, 'pular', 1.2)] },
    sexta: { nome: '🔥 Deploy na sexta', cor: '#ff2d3f', cena: 'relevo', borda: 'tv', frase: 'Confia', letra: 'neon', chuva: 'bug', efeito: '', itens: [s('CUIDADO: DEPLOY NA SEXTA', .5, .22, .9, -7), f('🔥', .9, .9, 'tremer', 1.2)] }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
