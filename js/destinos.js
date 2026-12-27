/* Para onde o GIF vai: formato, peso máximo e como apertar até caber. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, MB = 1e6;
  /* nome, formato que combina, peso máximo, maior lado, menor lado aceitável, máximo de quadros, recado */
  const LISTA = {
    '': { nome: 'Nenhum, eu escolho a qualidade' },
    linkedin: { nome: 'LinkedIn, publicação', formato: 'retrato', max: 5 * MB, lado: 1350, minimo: 420, quadros: 250, recado: 'Retrato 4:5 com até 5 MB. No LinkedIn, envie pelo botão de foto.' },
    whatsapp: { nome: 'WhatsApp', formato: 'imagem', max: 5 * MB, lado: 900, minimo: 320, video: true, recado: 'Sai em vídeo MP4, porque o WhatsApp transforma GIF em foto parada. Envie como foto ou vídeo, não como documento. Na duração de até 6 segundos, ele oferece um botão GIF, que faz repetir sozinho.' },
    x: { nome: 'X (Twitter)', formato: 'imagem', max: 5 * MB, lado: 1080, minimo: 420, quadros: 350, recado: 'Até 5 MB, para funcionar também no celular.' },
    discord: { nome: 'Discord', formato: 'imagem', max: 20 * MB, lado: 1350, minimo: 420, recado: 'Até 20 MB, o limite da conta gratuita.' },
    emoji: { nome: 'Emoji do Slack', formato: 'quadrado', max: 128e3, lado: 128, minimo: 80, quadros: 50, recado: 'Quadradinho de até 128 pixels e 128 KB. Fica melhor com um rosto ou desenho bem grande.' },
    email: { nome: 'E-mail', formato: 'imagem', max: 1 * MB, lado: 600, minimo: 240, recado: 'Até 1 MB. Alguns programas de e-mail mostram só o primeiro quadro.' }
  };
  /* Primeira tentativa. Vídeo muda a tela inteira a cada quadro, então já começa menor. */
  function comecar(d, L, A, quadros, filme) {
    const maior = Math.max(L, A), passo = Math.max(1, Math.ceil(quadros / (d.quadros || Infinity))); let k = Math.min(1, d.lado / maior);
    if (filme) k = Math.max(d.minimo / maior, Math.min(k, Math.sqrt(d.max / (.35 * L * A * quadros / passo)) * 1.1)); return { k, passo };
  }
  /* razao é o peso permitido dividido pelo que saiu. Tira quadros antes de encolher demais; null quando não há mais o que apertar. */
  function apertar(d, { k, passo }, razao, L, A) {
    const menor = d.minimo / Math.max(L, A), noFim = k <= menor * 1.001; if (noFim && passo >= 8) return null;
    if (noFim || (passo < 2 && razao < .5)) { razao *= (passo + 1) / passo * .9; passo++; } return { k: Math.max(menor, k * Math.min(1, Math.sqrt(razao) * .94)), passo };
  }
  P.destinos = { LISTA, comecar, apertar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
