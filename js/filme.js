/* Abre vídeo e GIF animado como uma lista de quadros, tudo neste navegador. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { min, max, round, floor } = Math;
  /* Um quadro do GIF final a cada 80 ms, até 8 segundos. */
  const PASSO = .08, LIMITE = 8, MEMORIA = 150e6, LADO = 1100;
  const ehVideo = (a) => a.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(a.name || ''), podeAnimar = (a) => /^image\/(gif|webp)$/.test(a.type), leGif = () => 'ImageDecoder' in raiz;

  /* Ajusta o trecho pedido ao que o arquivo tem. */
  function trecho(total, inicio, duracao) {
    const d = max(PASSO * 2, min(LIMITE, total, duracao)), i = max(0, min(total - d, inicio)); return { inicio: i, duracao: d, n: max(2, min(LIMITE / PASSO, round(d / PASSO))) };
  }
  /* Quanto encolher para os n quadros caberem na memória. */
  const escala = (l, a, n) => min(1, LADO / max(l, a), Math.sqrt(MEMORIA / 4 / n / (l * a)));
  const encolher = (l, a, n) => { const k = escala(l, a, n); return { resizeWidth: max(1, round(l * k)), resizeHeight: max(1, round(a * k)), resizeQuality: 'high' }; };
  /* Para cada instante pedido, o quadro do GIF que está na tela. fins guarda quando cada um termina. */
  const escolher = (fins, inicio, n) => Array.from({ length: n }, (_, k) => { const t = inicio + k * PASSO + 1e-6, i = fins.findIndex((f) => f > t); return i < 0 ? fins.length - 1 : i; });

  async function gif(arquivo, inicio, duracao, aviso) {
    const d = new ImageDecoder({ data: await arquivo.arrayBuffer(), type: arquivo.type });
    try {
      await d.tracks.ready; await d.completed; const quantos = min(1500, d.tracks.selectedTrack.frameCount); if (quantos < 2) return null;
      const fins = []; let soma = 0, l, a;
      /* Como nos navegadores, tempo quase zero vale 100 ms. */
      for (let i = 0; i < quantos; i++) { const { image } = await d.decode({ frameIndex: i }), s = (image.duration || 0) / 1e6; l = image.displayWidth; a = image.displayHeight; image.close(); fins.push(soma += s < .015 ? .1 : s); if (i % 10 === 0) aviso?.(i / quantos / 2); }
      const q = trecho(soma, inicio, duracao), quais = escolher(fins, q.inicio, q.n), prontos = new Map();
      for (const i of quais) if (!prontos.has(i)) { const { image } = await d.decode({ frameIndex: i }); prontos.set(i, await createImageBitmap(image, encolher(l, a, q.n))); image.close(); aviso?.(.5 + prontos.size / q.n / 2); }
      return { quadros: quais.map((i) => prontos.get(i)), total: soma, inicio: q.inicio, duracao: q.duracao };
    } finally { d.close(); }
  }

  const ate = (el, evento, prazo = 10000) => new Promise((ok, falha) => {
    const fim = (f, v) => { clearTimeout(r); el.removeEventListener(evento, bom); el.removeEventListener('error', ruim); f(v); }, bom = () => fim(ok), ruim = () => fim(falha, new Error('vídeo não abriu')), r = setTimeout(ruim, prazo); el.addEventListener(evento, bom); el.addEventListener('error', ruim);
  });
  async function video(arquivo, inicio, duracao, aviso) {
    const v = document.createElement('video'), url = URL.createObjectURL(arquivo), ir = async (t) => { const p = ate(v, 'seeked'); v.currentTime = t; await p; };
    try {
      v.muted = v.playsInline = true; v.preload = 'auto'; const pronto = ate(v, 'loadeddata', 20000); v.src = url; v.load(); await pronto;
      /* Vídeo gravado no navegador só revela a duração depois de ir até o fim. */
      if (!Number.isFinite(v.duration)) await ir(1e7); const total = Number.isFinite(v.duration) ? v.duration : v.currentTime; if (!v.videoWidth || !total) throw new Error('vídeo sem imagem');
      const q = trecho(total, inicio, duracao), { resizeWidth: l, resizeHeight: a } = encolher(v.videoWidth, v.videoHeight, q.n), c = document.createElement('canvas'), g = c.getContext('2d'), quadros = []; c.width = l; c.height = a; g.imageSmoothingQuality = 'high';
      for (let i = 0; i < q.n; i++) { await ir(min(total - .001, q.inicio + i * PASSO + .001)); g.drawImage(v, 0, 0, l, a); quadros.push(await createImageBitmap(c)); aviso?.((i + 1) / q.n); }
      return { quadros, total, inicio: q.inicio, duracao: q.duracao };
    } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
  }
  /* Devolve null quando o arquivo é uma imagem parada. */
  const abrir = (arquivo, inicio = 0, duracao = ehVideo(arquivo) ? 4 : LIMITE, aviso) => (ehVideo(arquivo) ? video(arquivo, inicio, duracao, aviso) : podeAnimar(arquivo) && leGif() ? gif(arquivo, inicio, duracao, aviso) : Promise.resolve(null));
  const fechar = (quadros) => { for (const q of new Set(quadros)) q.close(); };
  P.filme = { abrir, fechar, trecho, escolher, escala, ehVideo, leGif, PASSO, LIMITE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
