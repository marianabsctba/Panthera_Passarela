/* Abre um PDF aqui mesmo, no navegador, e devolve a página pedida como imagem. O leitor só é carregado quando alguém escolhe um PDF. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, ehPdf = (a) => a.type === 'application/pdf' || /\.pdf$/i.test(a.name || '');
  const dica = (s) => Object.assign(new Error(s), { dica: s }), ESPERA = 45000;
  let leitor, simples = false;
  const pasta = () => new URL('lib/pdfjs/', document.baseURI).href;
  const carregar = () => (leitor ||= import(pasta() + 'pdf.min.mjs').catch((x) => { leitor = null; throw x; }));
  /* A política da página só aceita trabalhador criado por ela: este importa o do leitor. */
  function trabalhador() { const url = URL.createObjectURL(new Blob([`import ${JSON.stringify(pasta() + 'pdf.worker.min.mjs')};`], { type: 'text/javascript' })), w = new Worker(url, { type: 'module' }); return { w, fim() { w.terminate(); URL.revokeObjectURL(url); } }; }
  async function desenhar(arquivo, numero, lado, porta) {
    const lib = await carregar(), dados = new Uint8Array(await arquivo.arrayBuffer()), worker = porta ? new lib.PDFWorker({ port: porta }) : undefined;
    const pedido = lib.getDocument({ data: dados, worker, wasmUrl: pasta() + 'wasm/', standardFontDataUrl: pasta() + 'fontes/', useWorkerFetch: true, useSystemFonts: false, disableFontFace: true, enableXfa: false, stopAtErrors: false, verbosity: 0 });
    try {
      const doc = await pedido.promise, pagina = await doc.getPage(Math.min(numero, doc.numPages)), v = pagina.getViewport({ scale: 1 }), viewport = pagina.getViewport({ scale: lado / Math.max(v.width, v.height) });
      const tela = document.createElement('canvas'); tela.width = Math.max(1, Math.round(viewport.width)); tela.height = Math.max(1, Math.round(viewport.height));
      await pagina.render({ canvas: tela, viewport, background: '#ffffff' }).promise; return { tela, paginas: doc.numPages };
    } finally { pedido.destroy().catch(() => {}); }
  }
  async function pagina(arquivo, numero, lado) {
    let t; const jeito = (x) => { if (x?.name === 'PasswordException') return dica(`${arquivo.name || 'O PDF'} tem senha. Salve uma cópia sem senha e tente de novo.`); if (x?.name === 'InvalidPDFException') return dica(`${arquivo.name || 'O PDF'} parece estar com defeito. Tente baixar de novo ou use um print.`); return null; };
    if (!simples) {
      let relogio; try { t = trabalhador(); return await Promise.race([desenhar(arquivo, numero, lado, t.w), new Promise((_, nao) => { t.w.onerror = () => nao(new Error('trabalhador')); relogio = setTimeout(() => nao(dica('Este PDF demorou demais para abrir. Use um print dele.')), ESPERA); })]); }
      catch (x) { const d = jeito(x) || (x.dica && x); if (d) throw d; console.warn(x.message); } finally { clearTimeout(relogio); t?.fim(); }
    }
    /* Sem trabalhador, o leitor roda na própria página. */
    try { raiz.pdfjsWorker ||= await import(pasta() + 'pdf.worker.min.mjs'); const r = await desenhar(arquivo, numero, lado); simples = true; return r; } catch (x) { console.warn(x.message); throw jeito(x) || dica(`Não consegui ler ${arquivo.name || 'o PDF'}. Tire um print dele e coloque a imagem.`); }
  }
  P.pdf = { ehPdf, pagina };
})(typeof globalThis !== 'undefined' ? globalThis : this);
