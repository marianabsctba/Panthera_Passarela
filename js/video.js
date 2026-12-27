/* Baixa o cartão em vídeo, com o som dos vídeos que estão nele. Grava em tempo real, neste navegador. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { cartao, filme } = P, SEG = cartao.ATRASO / 100;
  /* LADO é o maior lado do vídeo. */
  const LADO = 1280, CURTO = 5.9, MAXIMO_SOM = 600;
  /* Entre desenhar e gravar passam uns 50 ms. Sem descontar, a boca fica atrás da voz. */
  const ADIANTE = .05;
  const TIPOS = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const tipo = () => (raiz.MediaRecorder && raiz.HTMLCanvasElement?.prototype.captureStream ? TIPOS.find((t) => MediaRecorder.isTypeSupported(t)) : undefined);
  const falante = (f) => !!f?.quadros && !!f.arquivo && filme.ehVideo(f.arquivo) && !f.mudo;
  /* O som vem dos vídeos da moldura; se não houver, dos que são figurinha. */
  function comSom(e) {
    const vistas = (cartao.duas(e) ? e.fotos.slice(0, 2) : e.fotos).filter(falante); return vistas.length ? vistas : (e.itens || []).map((i) => i.midia).filter(falante);
  }
  /* Quando cada vídeo toca, em segundos, e em que ritmo: o mesmo dos quadros. */
  function programa(e) {
    const total = cartao.quadros(e) * SEG;
    return comSom(e).map((f) => {
      const n = f.quadros.length * SEG, i = e.fotos.indexOf(f), toques = [];
      if (cartao.uma(e) && i >= 0) { const janela = cartao.porFoto(e) * SEG; for (let t = 0; t < janela - .01; t += n) toques.push({ quando: i * janela + t, dura: Math.min(n, janela - t) }); return { f, ritmo: 1, toques }; }
      const vezes = Math.max(1, Math.round(total / n)), dura = total / vezes; for (let k = 0; k < vezes; k++) toques.push({ quando: k * dura, dura }); return { f, ritmo: n / dura, toques, lado: cartao.duas(e) ? i : -1 };
    });
  }
  /* null quando o vídeo não tem som ou o navegador não consegue ler. */
  async function ouvir(ctx, f) { if (f.total > MAXIMO_SOM) return null; try { return await ctx.decodeAudioData(await f.arquivo.arrayBuffer()); } catch { return null; } }
  function tocar(ctx, saida, { f, ritmo, toques, lado }, som, t0, total) {
    const lados = ctx.createGain(); lados.connect(saida);
    /* No antes e depois, o som acompanha o lado que aparece mais. */
    if (lado === 0 || lado === 1) lados.gain.setValueCurveAtTime(Float32Array.from({ length: 80 }, (_, i) => { const v = cartao.divisor(Math.min(.9999, i / 79)); return lado ? 1 - v : v; }), t0, total);
    for (const { quando, dura } of toques) {
      const s = ctx.createBufferSource(), g = ctx.createGain(), a = t0 + quando, b = a + dura, ponta = Math.min(.015, dura / 4); s.buffer = som; s.playbackRate.value = ritmo; s.connect(g).connect(lados);
      /* Entrada e saída curtas, para o corte não estalar. */
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + ponta); g.gain.setValueAtTime(1, b - ponta); g.gain.linearRampToValueAtTime(0, b); s.start(a, f.inicio, dura * ritmo);
    }
  }
  const par = (n) => Math.max(2, Math.round(n / 2) * 2), limite = (p, ms) => Promise.race([p, new Promise((_, falha) => setTimeout(() => falha(new Error('demorou')), ms))]);

  /* Devolve { blob, ext, som, mudos }. som diz se saiu com áudio; mudos conta os vídeos sem som legível. */
  /* Quantas vezes a animação se repete para chegar perto da duração pedida. Até 6 segundos, nunca passa: é o limite do WhatsApp para tocar como GIF. */
  const voltas = (volta, segundos) => Math.max(1, segundos <= 6 ? Math.floor(CURTO / volta) : Math.round(segundos / volta));
  async function gravar(e, aviso, sinal, segundos = 15, leve = false) {
    const curto = segundos <= 6;
    const mimeType = tipo(), [L, A] = cartao.medidas(e), k = Math.min(1, LADO / Math.max(L, A)), tela = document.createElement('canvas'), c = tela.getContext('2d'); tela.width = par(L * k); tela.height = par(A * k);
    const lista = programa(e), volta = cartao.quadros(e) * SEG, inteiro = volta * voltas(volta, segundos); let total = inteiro, ctx, gravador, tudo;
    try {
      let sons = [], saida, mistura; if (lista.length) { ctx = new AudioContext(); await limite(ctx.resume(), 3000); sons = await Promise.all(lista.map((p) => ouvir(ctx, p.f))); if (sons.some(Boolean)) { total = volta;
        /* O silêncio constante faz a trilha existir desde o começo; sem ele o gravador fica esperando. */
        saida = ctx.createMediaStreamDestination(); mistura = ctx.createDynamicsCompressor(); mistura.connect(saida); const nada = ctx.createConstantSource(); nada.offset.value = 0; nada.connect(mistura); nada.start();
      } }
      sinal?.throwIfAborted(); cartao.pintar(c, 0, e); tudo = tela.captureStream(30); if (saida) for (const t of saida.stream.getAudioTracks()) tudo.addTrack(t);
      gravador = new MediaRecorder(tudo, { mimeType, videoBitsPerSecond: leve ? 4e6 : 7e6, audioBitsPerSecond: 160e3 }); const partes = [], fim = new Promise((ok, falha) => { gravador.onstop = ok; gravador.onerror = (x) => falha(x.error || new Error('a gravação falhou')); }); gravador.ondataavailable = (x) => { if (x.data.size) partes.push(x.data); };
      let andando = false; gravador.onstart = () => { andando = true; }; gravador.start();
      /* O gravador só começa quando chega um quadro novo, então a tela é repintada até lá. */
      for (let i = 0; !andando; i++) { if (i > 250) throw new Error('o gravador não começou'); sinal?.throwIfAborted(); cartao.pintar(c, 0, e); await new Promise((r) => setTimeout(r, 20)); }
      const agora = saida ? () => ctx.currentTime : () => performance.now() / 1000, t0 = agora() + .04; lista.forEach((p, i) => { if (sons[i]) tocar(ctx, mistura, p, sons[i], t0, volta); });
      /* O gravador já guardou um pouco do primeiro quadro; no curto, o fim compensa para não passar de 6 segundos. */
      const ate = curto && total < CURTO ? total - .2 : total;
      let quadros = 0; for (let t = 0; t < ate; t = agora() - t0) { sinal?.throwIfAborted(); cartao.pintar(c, Math.min(total - .001, Math.max(0, t + ADIANTE)) / volta % 1, e); quadros++; aviso?.(Math.max(0, t) / total); await new Promise((r) => setTimeout(r, 12)); }
      gravador.stop(); await fim; const type = mimeType.split(';')[0]; let blob = new Blob(partes, { type });
      /* Se a emenda não entender o arquivo, vai o original. */
      if (type === 'video/mp4') try { blob = new Blob([P.mp4.emendar(await blob.arrayBuffer())], { type }); } catch (x) { console.warn(x.message); }
      return { blob, ext: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm', som: !!saida, mudos: sons.filter((s) => !s).length, quadros, total };
    } finally { if (gravador && gravador.state !== 'inactive') gravador.stop(); tudo?.getTracks().forEach((t) => t.stop()); ctx?.close(); }
  }
  P.video = { gravar, voltas, programa, comSom, tipo, MAXIMO_SOM };
})(typeof globalThis !== 'undefined' ? globalThis : this);
