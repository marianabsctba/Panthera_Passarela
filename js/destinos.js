/* Para onde o GIF vai: formato, peso máximo e como apertar até caber. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, MB = 1e6;
  /* nome, formato que combina, peso máximo, maior lado, menor lado aceitável, máximo de quadros, recado */
  const LISTA = {
    '': { nome: 'Nenhum, eu escolho a qualidade' },
    linkedin: { nome: 'LinkedIn, publicação', formato: 'retrato', max: 5 * MB, lado: 1350, minimo: 540, quadros: 250, recado: 'Retrato 4:5 com até 5 MB. No LinkedIn, envie pelo botão de foto. Quer a melhor qualidade? Use "Baixar vídeo" e publique o vídeo.' },
    whatsapp: { nome: 'WhatsApp', formato: 'imagem', max: 5 * MB, lado: 900, minimo: 320, video: true, recado: 'Sai em vídeo MP4, porque o WhatsApp transforma GIF em foto parada. Envie como foto ou vídeo, não como documento. Na duração de até 6 segundos, ele oferece um botão GIF, que faz repetir sozinho.' },
    x: { nome: 'X (Twitter)', formato: 'imagem', max: 5 * MB, lado: 1080, minimo: 420, quadros: 350, recado: 'Até 5 MB, para funcionar também no celular.' },
    discord: { nome: 'Discord', formato: 'imagem', max: 20 * MB, lado: 1350, minimo: 420, recado: 'Até 20 MB, o limite da conta gratuita.' },
    emoji: { nome: 'Emoji do Slack', formato: 'quadrado', max: 128e3, lado: 128, minimo: 80, quadros: 50, recado: 'Quadradinho de até 128 pixels e 128 KB. Fica melhor com um rosto ou desenho bem grande.' },
    email: { nome: 'E-mail', formato: 'imagem', max: 1 * MB, lado: 600, minimo: 240, recado: 'Até 1 MB. Alguns programas de e-mail mostram só o primeiro quadro.' }
  };
  /* Quanto o arquivo costuma cair com cada força de compressão. A mais leve já entra em todo GIF. */
  const PERDAS = { 8: .62, 14: .47, 22: .42 }, LEVE = 8, PASSOS = [1, 1.5, 2, 3, 4, 6, 8], { log2, max, min, sqrt, ceil } = Math;
  /* Primeira tentativa. Vídeo muda a tela inteira a cada quadro, então já começa menor. */
  function comecar(d, L, A, quadros, filme) {
    const maior = max(L, A), passo = max(1, ceil(quadros / (d.quadros || Infinity))); let k = min(1, d.lado / maior);
    if (filme) k = max(d.minimo / maior, min(k, sqrt(d.max / (.22 * L * A * quadros / passo)) * 1.1)); return { k, passo, perda: LEVE };
  }
  /* razao é o peso permitido dividido pelo que saiu. Entre compressão, quadros e tamanho, fica com a mistura que menos aparece; null quando não há mais o que apertar. */
  function apertar(d, p, razao, L, A) {
    const maior = max(L, A), cheio = min(1, d.lado / maior), menor = d.minimo / maior, ultima = 22; if (p.k <= menor * 1.001 && p.passo >= 8 && p.perda >= ultima) return null;
    let melhor = null; for (const passo of new Set([p.passo, ...PASSOS.filter((x) => x > p.passo)])) for (const perda of [8, 14, 22]) {
      if (perda < p.perda) continue; const k = min(cheio, p.k * (razao * .95 * PERDAS[p.perda] / PERDAS[perda] * (passo / p.passo) ** .8) ** (1 / 1.7)); if (k < menor || (k >= p.k && passo === p.passo && perda === p.perda)) continue;
      const custo = 2.2 * log2(cheio / k) ** 1.5 + 1.1 * log2(passo) ** 1.3 + { 8: 0, 14: .06, 22: .2 }[perda]; if (!melhor || custo < melhor.custo) melhor = { custo, k, passo, perda };
    }
    return melhor ? { k: melhor.k, passo: melhor.passo, perda: melhor.perda } : { k: menor, passo: max(8, p.passo), perda: ultima };
  }
  P.destinos = { LISTA, LEVE, comecar, apertar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
