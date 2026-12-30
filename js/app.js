(function () {
  'use strict';
  const { cartao, cenas, gif, enfeites, temas, recorte, filme, destinos, video } = Panthera, $ = (id) => document.getElementById(id);
  const MAXIMO = 9, LADO = 2000, FILMES = 3;
  const novo = (tag, texto) => { const e = document.createElement(tag); if (texto) e.textContent = texto; return e; };

  let fotos = [], escolhida = null, cor = cenas.tons('#ff1fa8'), cena = 'fitas', mistura = { cores: ['#ff9ccf', '#c9b0ff', '#a5e6f7'], mapa: cenas.mapaLiso(), enfeite: '', materia: 'amoeba', vidro: .6, glitter: .5 }, modo = 'juntas', pedido = null, segurarAte = 0;
  let itens = [], marcado = null, tracos = [], riscando = null, desenhando = false, careta = '', certSolto = null, corHex = '#ff1fa8', corLivre = false, temaAtual = null, firmeAte = 0;
  const VAGA = { img: { width: 4, height: 5 }, zoom: 1, fx: .5, fy: .5 };
  const estado = () => ({ fotos: [...fotos], cor, cena, mistura: { ...mistura, cores: [...mistura.cores] }, modo, formato: $('formato').value, recorte: $('recorte').value, borda: $('borda').value, tamanho: +$('tamanho').value, frase: $('frase').value.trim(),
    segundos: +$('segundos').value, troca: $('troca').value, efeito: $('efeito').value, chuva: $('chuva').value, letra: $('letra').value, rotulos: [$('rotulo-antes').value.trim(), $('rotulo-depois').value.trim()], memeCima: $('memeCima').value.trim(), memeBaixo: $('memeBaixo').value.trim(),
    certSolto, certificado: { ...Object.fromEntries(['titulo', 'estilo', 'selo', 'simbolo', 'seloTexto', 'lugar', 'cor', 'brilho'].map((k) => [k, $('certificado-' + k).value.trim()])), tam: +$('certificado-tam').value },
    careta, forca: +$('forca').value, carta: Object.fromEntries(['nome', 'raridade', 'poder1', 'poder2', 'poder3', 'frase'].map((k) => [k, $('carta-' + k).value.trim() || $('carta-' + k).placeholder])),
    cracha: Object.fromEntries(['empresa', 'nome', 'cargo'].map((k) => [k, $('cracha-' + k).value.trim() || $('cracha-' + k).placeholder])),
    evento: Object.fromEntries(['nome', 'data', 'hora', 'local', 'papel'].map((k) => [k, $('evento-' + k).value.trim() || $('evento-' + k).placeholder])), itens: itens.map((i) => ({ ...i })), tracos: tracos.map((r) => ({ ...r, pontos: [...r.pontos] })) });

  /* ---------- prévia ---------- */
  const tela = $('previa'), contexto = tela.getContext('2d'), parado = matchMedia('(prefers-reduced-motion: reduce)');
  let visivel = true, ultimo = 0, atual, separadas = true;
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; }).observe(tela);
  /* Enquanto uma foto é ajustada, a prévia fica parada nela. */
  let pausa = null;
  const instante = (agora) => (pausa ?? (parado.matches ? 0 : agora / (cartao.quadros(atual) * cartao.ATRASO * 10) % 1));
  /* Onde o item está agora: os óculos que seguem um rosto mudam de lugar a cada quadro. */
  const agoraEm = (i, agora = performance.now()) => (i.trilha ? cartao.vestidoEm(atual, i, instante(agora), fixa(agora)) : i);
  const fixa = (agora) => ((cartao.uma(atual) || cartao.duas(atual)) && agora < segurarAte ? fotos.indexOf(escolhida) : -1);
  function animar(agora) {
    requestAnimationFrame(animar);
    if (!atual || !visivel || pedido || agora - ultimo < 32) return;
    ultimo = agora;
    if (cena === 'mistura') { mexerPele(); pintarTinta(instante(agora)); }
    /* Enquanto a pessoa risca, o desenho aparece inteiro. */
    let e = desenhando ? { ...atual, inteiro: true } : atual;
    /* Enquanto os óculos são ajustados, eles e a foto ficam parados. */
    if (marcado?.tipo === 'oculos' && agora < firmeAte) e = { ...e, efeito: /^(dramatico|tantan|zoom|tres|barras)$/.test(e.efeito) ? '' : e.efeito, itens: e.itens.map((i, k) => (itens[k] === marcado ? { ...i, firme: true } : i)) };
    if (fotos.length) cartao.pintar(contexto, instante(agora), e, fixa(agora)); else vazio(instante(agora), e);
    const m = marcado && agoraEm(marcado, agora); if (m) enfeites.marcar(contexto, m, tela.width, tela.height, tela.width / (tela.clientWidth || tela.width));
  }
  /* Sem imagem, a moldura aparece com o convite dentro. */
  function vazio(t, base) {
    if (!VAGA.pronta) { VAGA.img = document.createElement('canvas'); VAGA.img.width = 4; VAGA.img.height = 5; VAGA.pronta = true; }
    const e = { ...base, fotos: [VAGA] }; cartao.pintar(contexto, t, e);
    const [b] = cartao.caixas(e); contexto.fillStyle = '#fff'; contexto.textAlign = 'center'; contexto.textBaseline = 'middle'; contexto.font = '700 52px Inter, "Segoe UI", sans-serif';
    contexto.fillText(modo === 'antes' ? 'Coloque duas imagens' : 'Coloque sua imagem', b.x + b.l / 2, b.y + b.a / 2, b.l * .85);
  }

  function mudou() {
    const parou = !!pedido; if (pedido) { pedido.abort(new DOMException('cancelado', 'AbortError')); pedido = null; botaoLivre(); }
    /* Quem dividia a moldura estava no mesmo ponto: ao separar, cada foto volta para o lugar dela. */
    if ((modo === 'juntas') !== separadas) { separadas = modo === 'juntas'; for (const f of fotos) f.px = f.py = 0; }
    itens = itens.filter((i) => !i.foto || fotos.includes(i.foto)); if (!itens.includes(marcado)) marcado = null;
    $('aviso-gif').textContent = parou ? 'O cartão mudou no meio do caminho, então parei. É só baixar de novo.' : ''; atual = estado(); if (acertarOculos()) atual = estado();
    const [L, A] = cartao.medidas(atual); if (tela.width !== L || tela.height !== A) { tela.width = L; tela.height = A; }
    $('dados-cracha').hidden = atual.borda !== 'cracha'; $('dados-evento').hidden = atual.borda !== 'evento'; $('dados-carta').hidden = atual.borda !== 'carta'; $('dados-certificado').hidden = atual.borda !== 'certificado'; mostrarCert(); $('misturador').hidden = cena !== 'mistura'; $('modo').hidden = fotos.length < 2;
    const par = cartao.duas(atual); $('rotulos').hidden = !par; $('ritmo').hidden = !cartao.uma(atual) && !par; $('troca').parentElement.hidden = !cartao.uma(atual); $('ritmo-texto').textContent = `${atual.segundos.toLocaleString('pt-BR')} s (GIF de ${(cartao.quadros(atual) * cartao.ATRASO / 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s)`;
    /* O estado leva cópias dos itens: depois do encaixe, é preciso copiar de novo. */
    if (encaixarItens()) atual = estado(); painelItem();
    for (const b of $('modo').children) b.setAttribute('aria-pressed', b.dataset.modo === modo);
    ajustes(); lembrar();
  }
  function sobras(f) { const i = fotos.indexOf(f); return i < 0 ? null : cartao.corte(f, cartao.caixas(atual)[i]); }
  function mostrarCert() {
    if (!escolhida?.cert && escolhida && escolhida === fotos[0] && certSolto) { escolhida.cert = certSolto; certSolto = null; }
    const x = (escolhida ? escolhida.cert : certSolto) || {}; for (const k of ['curso', 'nome', 'detalhe', 'temas']) { const q = $('certificado-' + k); if (q.value !== (x[k] || '')) q.value = x[k] || ''; }
    if (document.activeElement !== $('diploma-nome')) $('diploma-nome').value = x.nome || '';
    $('aviso-certificado').hidden = fotos.length < 2; $('aviso-certificado').textContent = `Textos da imagem ${fotos.indexOf(escolhida) + 1} de ${fotos.length}. Toque em outra miniatura para escrever os dela.`;
  }
  function ajustes() {
    const f = escolhida, i = fotos.indexOf(f); $('ajuste').hidden = !f;
    const soltas = fotos.some((x) => { const k = sobras(x); return cartao.salta(x) || k.sobraX > 1 || k.sobraY > 1; });
    tela.classList.toggle('vazia', !fotos.length); tela.classList.toggle('solta', !!fotos.length || !!itens.length); tela.classList.toggle('pincel', desenhando);
    $('ajuda').textContent = modo === 'antes' && fotos.length === 1 ? 'Agora coloque a imagem do depois.' : modo === 'antes' && fotos.length > 2 ? 'O antes e depois usa as duas primeiras imagens.' : desenhando ? 'Desenhe aqui em cima com o mouse ou o dedo.' : marcado && !marcado.fantasia ? 'Puxe a bolinha para mudar o tamanho.' : itens.length ? 'Arraste a imagem, os textos e as figurinhas.' : fotos.length && arrasta === 'lugar' ? 'Arraste a imagem para mudar de lugar.' : soltas ? 'Arraste a imagem para ajustar o recorte.' : '';
    $('baixar-png').disabled = !fotos.length; $('baixar-video').textContent = nomeVideo(); $('baixar-gif').textContent = nomeGif(); $('mandar').hidden = true; $('baixar-video').hidden = !video.tipo() || noZap();
    if (!f) return;
    const folhas = Math.min(f.pdf?.paginas || 0, 60); $('pagina-caixa').hidden = folhas < 2; if (folhas > 1) { if ($('pagina').length !== folhas) $('pagina').replaceChildren(...Array.from({ length: folhas }, (_, n) => new Option(`Página ${n + 1} de ${f.pdf.paginas}`, n + 1))); $('pagina').value = f.pdf.numero; $('paginas').hidden = fotos.length >= MAXIMO || !faltam(f).length; }
    $('tamanho-texto').textContent = `${Math.round($('tamanho').value * 100)}%`; $('cheia').hidden = +$('tamanho').value >= 1;
    $('antes').hidden = $('depois').hidden = fotos.length < 2; for (const b of $('arrastar').children) b.setAttribute('aria-pressed', b.dataset.arrasta === arrasta);
    const d = desvioDe(f), casa = Math.abs(d.px) < .005 && Math.abs(d.py) < .005 ? 4 : (d.py < -.005 ? 0 : d.py > .005 ? 6 : 3) + (d.px < -.005 ? 0 : d.px > .005 ? 2 : 1); [...$('lugar').children].forEach((b, n) => b.setAttribute('aria-pressed', n === casa));
    const k = sobras(f); $('zoom').value = f.zoom; $('fx').value = f.fx; $('fy').value = f.fy;
    painelTrecho(f); $('fundo-foto').value = f.fundo; $('fx').disabled = !cartao.salta(f) && k.sobraX <= 1; $('fy').disabled = cartao.salta(f) || k.sobraY <= 1; $('antes').disabled = i === 0; $('depois').disabled = i === fotos.length - 1;
  }

  /* ---------- imagens ---------- */
  function escolher(f) { if (f !== escolhida) $('aviso-recorte').textContent = ''; escolhida = f; segurarAte = performance.now() + 2500; miniaturas(); mudou(); }
  function miniaturas() {
    $('fotos').replaceChildren(...fotos.map((f, i) => {
      const li = novo('li'), b = novo('button'); b.type = 'button'; b.setAttribute('aria-pressed', f === escolhida); b.setAttribute('aria-label', `Ajustar imagem ${i + 1}, ${f.nome}`);
      b.append(f.mini); b.onclick = () => escolher(f); li.append(b); return li;
    }));
  }
  const temFilme = () => [...fotos, ...itens.map((i) => i.midia)].filter((f) => f?.quadros).length;
  async function abrirPdf(arquivo, numero = 1) {
    const { tela: folha, paginas } = await Panthera.pdf.pagina(arquivo, numero, LADO), img = await createImageBitmap(folha); folha.width = folha.height = 0;
    return { img, mini: miniatura(img), nome: arquivo.name || 'PDF', zoom: 1, fx: .5, fy: .4, fundo: 'original', pdf: { arquivo, paginas, numero } };
  }
  async function abrir(arquivo, aviso) {
    if (Panthera.pdf.ehPdf(arquivo)) { aviso('Abrindo o PDF… Na primeira vez demora um pouco mais.'); return abrirPdf(arquivo); }
    if (filme.ehVideo(arquivo) && temFilme() >= FILMES) throw new RangeError();
    const m = await filme.abrir(arquivo, undefined, undefined, (v) => aviso(`Abrindo… ${Math.round(v * 100)}%`)), animado = m && temFilme() < FILMES;
    if (animado) return { img: m.quadros[0], quadros: m.quadros, arquivo, total: m.total, inicio: m.inicio, duracao: m.duracao, mini: miniatura(m.quadros[0]), nome: arquivo.name || 'vídeo', zoom: 1, fx: .5, fy: .4, fundo: 'original' };
    if (m) { filme.fechar(m.quadros); throw new RangeError(); }
    let img = await createImageBitmap(arquivo); const k = LADO / Math.max(img.width, img.height);
    if (k < 1) { const menor = await createImageBitmap(img, { resizeWidth: Math.max(1, Math.round(img.width * k)), resizeHeight: Math.max(1, Math.round(img.height * k)), resizeQuality: 'high' }); img.close(); img = menor; }
    return { img, mini: miniatura(img), nome: arquivo.name || 'imagem', zoom: 1, fx: .5, fy: .4, fundo: 'original' };
  }
  function miniatura(img) {
    const mini = novo('canvas'), lado = Math.min(img.width, img.height); mini.width = mini.height = 128;
    mini.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) * .4, lado, lado, 0, 0, 128, 128); return mini;
  }
  /* O que dizer quando um arquivo não entra. */
  const queixa = (erros, cheios) => [erros.length ? `Não consegui abrir ${erros.join(', ')}. Tente JPG, PNG, WebP, PDF, GIF, MP4 ou WebM.` : '', cheios ? `Cabem até ${FILMES} vídeos ou GIFs animados.` : ''];
  const semGif = (a) => (a.type === 'image/gif' && !filme.leGif() ? 'Este navegador abre só o primeiro quadro do GIF. Tente no Chrome, no Edge ou no Firefox.' : '');

  /* ---------- trecho do vídeo ---------- */
  const seg = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' s';
  const textoTrecho = () => { $('inicio-texto').textContent = seg(+$('inicio').value); $('duracao-texto').textContent = seg(+$('duracao').value); };
  function painelTrecho(f) {
    $('trecho').hidden = !f.quadros || f.total < .4; if ($('trecho').hidden || f.cortando) return;
    $('duracao').max = Math.min(filme.LIMITE, f.total).toFixed(1); $('duracao').value = f.duracao; $('inicio').max = Math.max(0, f.total - f.duracao).toFixed(1); $('inicio').value = f.inicio; $('inicio').disabled = f.total - f.duracao < .1; $('som-caixa').hidden = !filme.ehVideo(f.arquivo); $('som').checked = !f.mudo; textoTrecho();
  }
  async function cortarTrecho(f) {
    const vez = f.cortando = {}, aviso = (s) => { if (f.cortando === vez) $('aviso-trecho').textContent = s; };
    try {
      const m = await filme.abrir(f.arquivo, +$('inicio').value, +$('duracao').value, (v) => aviso(`Cortando… ${Math.round(v * 100)}%`)); if (f.cortando !== vez || !fotos.includes(f)) { filme.fechar(m.quadros); return; }
      const velhos = f.quadros, soltas = f.corte?.soltas.filter(Boolean) || [], fundo = f.fundo; Object.assign(f, { corte: null, fundo: 'original', img: m.quadros[0], quadros: m.quadros, inicio: m.inicio, duracao: m.duracao, mini: miniatura(m.quadros[0]), rostos: null }); aviso(''); f.cortando = null;
      /* O trecho mudou: um par de óculos e uma fantasia ficam e procuram os rostos de novo. */
      const ficam = [false, true].map((k) => itens.find((i) => i.tipo === 'oculos' && !!i.fantasia === k && i.foto === f && i.auto)); itens = itens.filter((i) => ficam.includes(i) || i.tipo !== 'oculos' || i.foto !== f || !i.auto); for (const i of ficam) if (i) Object.assign(i, { foto: null, trilha: null, rosto: null });
      miniaturas(); mudou(); filme.fechar(velhos); filme.fechar(soltas); vestirOculos(); acharCaretas(); esquecer(); if (fundo !== 'original') trocarFundo(f, fundo);
    } catch { aviso('Não consegui cortar este trecho.'); if (f.cortando === vez) f.cortando = null; }
  }
  $('som').onchange = () => { escolhida.mudo = !$('som').checked; mudou(); };
  $('inicio').oninput = $('duracao').oninput = textoTrecho; $('inicio').onchange = $('duracao').onchange = () => cortarTrecho(escolhida);

  /* A primeira foto de verdade toma o lugar do desenho e herda os textos dele. */
  function trocarDesenho(f) { const d = fotos.find((x) => x.desenho); if (!d) return; f.cert = d.cert; fotos = fotos.filter((x) => x !== d); if (escolhida === d) escolhida = null; $('aviso-diploma').textContent = ''; }
  async function receber(arquivos) {
    if (!arquivos.length) return;
    $('aviso').textContent = 'Abrindo…'; const erros = []; let sobrou = false, cheios = false, gifParado = '';
    for (const a of arquivos) {
      if (fotos.length >= MAXIMO) { sobrou = true; break; }
      try { const f = await abrir(a, (s) => { $('aviso').textContent = s; }); trocarDesenho(f); gifParado ||= semGif(a); if (fotos.length < MAXIMO) fotos.push(f); else { f.img.close(); sobrou = true; } escolhida ||= f; } catch (x) { if (x.dica) gifParado ||= x.dica; else if (x instanceof RangeError) cheios = true; else erros.push(a.name); }
    }
    $('aviso').textContent = [...queixa(erros, cheios), gifParado, sobrou ? `Cabem até ${MAXIMO} imagens.` : ''].filter(Boolean).join(' ');
    miniaturas(); mudou(); recorteDoTema(); vestirOculos(); acharCaretas(); darProfundidade();
  }
  $('arquivo').onchange = (e) => { receber([...e.target.files]); e.target.value = ''; };
  addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('sobre'); });
  addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('sobre'); });
  addEventListener('drop', (e) => { e.preventDefault(); document.body.classList.remove('sobre'); receber([...e.dataTransfer.files]); });
  addEventListener('paste', (e) => { const l = [...e.clipboardData.files]; if (l.length) { e.preventDefault(); receber(l); } });

  for (const id of ['zoom', 'fx', 'fy']) $(id).oninput = () => { escolhida[id] = +$(id).value; segurarAte = performance.now() + 2500; mudou(); };
  function mover(passo) { const i = fotos.indexOf(escolhida); fotos.splice(i, 1); fotos.splice(i + passo, 0, escolhida); miniaturas(); mudou(); }
  $('antes').onclick = () => mover(-1);
  $('depois').onclick = () => mover(1);
  $('remover').onclick = () => { const i = fotos.indexOf(escolhida); fotos.splice(i, 1); escolhida = fotos[Math.min(i, fotos.length - 1)] || null; miniaturas(); mudou(); darProfundidade(); };

  /* Cada página do PDF vira uma imagem nova, com os mesmos textos e ajustes. */
  let vezDaPagina = 0;
  $('pagina').onchange = async () => {
    const f = escolhida, numero = +$('pagina').value, minha = ++vezDaPagina; $('aviso').textContent = 'Abrindo a página…';
    try {
      const n = await abrirPdf(f.pdf.arquivo, numero), i = fotos.indexOf(f); if (minha !== vezDaPagina || i < 0) { n.img.close(); return; }
      for (const k of ['zoom', 'fx', 'fy', 'px', 'py', 'cert']) n[k] = f[k]; fotos[i] = n; if (escolhida === f) escolhida = n; $('aviso').textContent = ''; miniaturas(); mudou(); vestirOculos(); acharCaretas(); darProfundidade();
    } catch (x) { if (minha === vezDaPagina) { $('aviso').textContent = x.dica || 'Não consegui abrir essa página.'; ajustes(); } }
  };

  /* As páginas deste PDF que ainda não estão no cartão. */
  const faltam = (f) => { const tem = new Set(fotos.filter((x) => x.pdf?.arquivo === f.pdf.arquivo).map((x) => x.pdf.numero)); return Array.from({ length: f.pdf.paginas }, (_, n) => n + 1).filter((n) => !tem.has(n)); };
  $('paginas').onclick = async () => {
    const f = escolhida, { arquivo, paginas } = f.pdf, querer = faltam(f).slice(0, MAXIMO - fotos.length), novas = []; let falhou = ''; $('paginas').disabled = $('pagina').disabled = true;
    for (const n of querer) { $('aviso').textContent = `Abrindo a página ${n} de ${paginas}…`; try { novas.push(await abrirPdf(arquivo, n)); } catch (x) { falhou = x.dica || `Não consegui abrir a página ${n}.`; break; } if (!fotos.includes(f)) break; }
    $('paginas').disabled = $('pagina').disabled = false; const cabem = fotos.includes(f) ? Math.max(0, MAXIMO - fotos.length) : 0; for (const x of novas.splice(cabem)) x.img.close();
    for (const x of novas) for (const k of ['zoom', 'fx', 'fy', 'cert']) x[k] = f[k];
    if (novas.length) { const doPdf = (x) => x.pdf?.arquivo === arquivo, onde = fotos.findIndex(doPdf), todas = [...fotos.filter(doPdf), ...novas].sort((a, b) => a.pdf.numero - b.pdf.numero); fotos = [...fotos.slice(0, onde), ...todas, ...fotos.slice(onde).filter((x) => !doPdf(x))]; }
    $('aviso').textContent = falhou || (fotos.includes(f) && faltam(f).length ? `Cabem até ${MAXIMO} imagens, então ${faltam(f).length > 1 ? `${faltam(f).length} páginas ficaram` : 'uma página ficou'} de fora.` : ''); miniaturas(); mudou(); vestirOculos(); acharCaretas(); darProfundidade();
  };

  /* ---------- recortar a pessoa ---------- */
  for (const [k, nome] of Object.entries(cartao.FUNDOS)) $('fundo-foto').add(new Option(nome, k));
  $('fundo-foto').onchange = () => trocarFundo(escolhida, $('fundo-foto').value);
  async function trocarFundo(f, querido) {
    const aviso = (s) => { $('aviso-recorte').textContent = s; };
    if (querido !== 'original' && !f.corte) {
      const meus = f.quadros; $('fundo-foto').disabled = true; aviso('Recortando… Na primeira vez demora um pouco mais.'); await new Promise((r) => setTimeout(r, 60));
      try {
        const novo_ = await (meus ? recorte.recortarVideo(meus, (v) => { if (f.quadros === meus) aviso(`Recortando a pessoa… ${Math.round(v * 100)}%`); }, f.seguido === meus ? f.trilhas : undefined) : recorte.recortar(f.img));
        /* O trecho mudou no meio do recorte: este já não serve. */
        if (f.quadros !== meus) { filme.fechar((novo_?.soltas || []).filter(Boolean)); $('fundo-foto').disabled = false; trocarFundo(f, querido); return; }
        f.corte = novo_; if (meus && novo_?.trilhas.length) { f.trilhas = novo_.trilhas; f.seguido = meus; } aviso(f.corte ? '' : `Não achei uma pessoa ${meus ? 'neste vídeo' : 'nesta imagem'}.`);
      }
      catch { if (f.quadros !== meus) { $('fundo-foto').disabled = false; trocarFundo(f, querido); return; } aviso(location.protocol === 'file:' ? 'O recorte só funciona na página publicada, não no arquivo aberto do computador.' : 'O recorte não funcionou neste navegador.'); }
      $('fundo-foto').disabled = false; if (!f.corte) { f.fundo = 'original'; mudou(); return; }
    } else aviso('');
    f.fundo = querido; segurarAte = performance.now() + 2500; mudou();
  }
  /* O 3D precisa da pessoa separada do fundo. */
  async function darProfundidade() {
    const aviso = (s) => { $('aviso-efeito').textContent = s; }, liga = () => /^(tres|barras)$/.test($('efeito').value); if (!liga() || !fotos.length) { aviso(''); return; }
    let erro = false; for (const f of [...fotos]) {
      if (f.corte || f.semPessoa || f.quadros || !fotos.includes(f)) continue; if (!liga()) return; aviso('Separando a pessoa do fundo… Na primeira vez demora um pouco mais.'); await new Promise((r) => setTimeout(r, 60));
      try { f.corte ||= await recorte.recortar(f.img); f.semPessoa = !f.corte; } catch { erro = true; break; } mudou();
    }
    if (!liga()) return; const sem = fotos.filter((f) => !f.corte || f.quadros).length, soFilme = fotos.every((f) => f.quadros);
    aviso(erro ? (location.protocol === 'file:' ? 'O 3D só funciona na página publicada, não no arquivo aberto do computador.' : 'O 3D não funcionou neste navegador.') : !sem ? '' : soFilme ? 'O 3D só funciona em foto, não em vídeo nem em GIF.' : sem === fotos.length ? 'Não achei uma pessoa na imagem. O 3D precisa de uma.' : 'Em algumas imagens não achei uma pessoa. Nelas o 3D não aparece.');
  }
  /* No tema Matrix, a chuva cai atrás de quem está na foto; sem ninguém, cai na frente. */
  async function recorteDoTema() {
    const k = temaAtual; if (!temas[k]?.recorta || !fotos.length) return;
    for (const f of [...fotos]) if (f.fundo === 'original') { await trocarFundo(f, 'sem'); f.doTema = f.fundo !== 'original'; if (temaAtual !== k) { if (f.doTema) { f.fundo = 'original'; f.doTema = false; } mudou(); return; } }
    if (fotos.every((f) => f.fundo === 'original')) { $('chuva').value = 'matrix'; $('aviso-recorte').textContent = ''; } mudou();
  }

  /* ---------- arrastar na prévia ---------- */
  let arrasto = null, arrasta = 'lugar', abriu = 0;
  /* Dividindo a moldura, as fotos mudam de lugar juntas. */
  const juntas = (f) => (modo === 'juntas' || fotos.length < 2 ? [f] : fotos);
  const caixaDe = (f) => cartao.caixas(atual)[fotos.indexOf(f)];
  /* O que está em cima da foto e foi posto à mão vai junto com ela. */
  function emCima(f) { const b = caixaDe(f), [L, A] = cartao.medidas(atual); return itens.filter((i) => !i.encaixa && !i.trilha && !(i.auto && i.foto) && (i.foto ? juntas(f).includes(i.foto) : i.x * L >= b.x && i.x * L <= b.x + b.l && i.y * A >= b.y && i.y * A <= b.y + b.a)).map((i) => ({ i, u: (i.x * L - b.x) / b.l, v: (i.y * A - b.y) / b.a, tam: i.tam, l: b.l })); }
  /* Põe cada coisa de volta no mesmo ponto da foto, na mesma proporção. */
  function recolocar(f, leva) { atual = estado(); const b = caixaDe(f), [L, A] = cartao.medidas(atual), lim = (v) => Math.min(1, Math.max(0, v)); for (const { i, u, v, tam, l } of leva) { i.x = lim((b.x + u * b.l) / L); i.y = lim((b.y + v * b.a) / A); i.tam = tam * b.l / l; if (i.tamDele) i.tamDele = i.tam; } }
  /* Quanto a foto está fora do lugar de sempre, já com o limite do cartão. */
  function desvioDe(f) { const [L, A] = cartao.medidas(atual), b = caixaDe(f), o = cartao.caixas({ ...atual, fotos: fotos.map((x) => ({ ...x, px: 0, py: 0 })) })[fotos.indexOf(f)]; return { px: (b.x - o.x) / L, py: (b.y - o.y) / A }; }
  function porLugar(f, px, py, leva) {
    for (const x of juntas(f)) { x.px = px; x.py = py; } recolocar(f, leva); segurarAte = performance.now() + 2500; mudou();
  }
  let tamanhoDe = 1;
  function mudarTamanho(v) {
    const vistos = new Set(), grupos = !fotos.length || !atual ? [] : (modo === 'juntas' ? fotos : [escolhida || fotos[0]]).map((f) => [f, emCima(f).filter(({ i }) => !vistos.has(i) && vistos.add(i))]);
    $('tamanho').value = tamanhoDe = v; for (const [f, leva] of grupos) recolocar(f, leva);
  }
  /* A imagem que ocupa o cartão todo não tem para onde ir: na primeira vez, ela encolhe. */
  function abrirEspaco(f, arrastando) {
    const [L, A] = cartao.medidas(atual), b = caixaDe(f); if ((arrastando && abriu) || +$('tamanho').value <= .8 || Math.min(L - b.l, A - b.a) > .25 * Math.min(L, A)) return;
    abriu = +$('tamanho').value; mudarTamanho(.8); $('aviso-lugar').textContent = 'Diminuí um pouco, para ela poder sair do meio. Mude o tamanho no controle aqui de cima.'; mudou();
  }
  /* No tamanho cheio a imagem ocupa o cartão, então ela volta para o meio. */
  function encher(v = 1) { mudarTamanho(v); abriu = 0; $('aviso-lugar').textContent = ''; for (const f of fotos) f.px = f.py = 0; mudou(); }
  $('cheia').onclick = () => encher();
  $('lugar').append(...['No alto, à esquerda', 'No alto', 'No alto, à direita', 'À esquerda', 'No meio', 'À direita', 'Embaixo, à esquerda', 'Embaixo', 'Embaixo, à direita'].map((nome, n) => {
    const b = novo('button'); b.type = 'button'; b.title = nome; b.setAttribute('aria-label', nome); b.onclick = () => { const f = escolhida, x = n % 3 - 1, y = Math.floor(n / 3) - 1; if (x || y) abrirEspaco(f); else if (abriu && fotos.length < 2 && +$('tamanho').value === .8) { encher(abriu); return; } porLugar(f, x, y, emCima(f)); }; return b;
  }));
  for (const b of $('arrastar').children) b.onclick = () => { arrasta = b.dataset.arrasta; mudou(); };
  let tocouItem = false;
  tela.onclick = () => { if (!fotos.length && !tocouItem && !desenhando) $('arquivo').click(); };
  tela.onpointerdown = (e) => {
    if (e.button) return;
    const r = tela.getBoundingClientRect(), k = tela.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; tocouItem = false;
    if (desenhando) { riscando = { tipo: $('pincel').value, cor: $('pincel-cor').value, grosso: +$('pincel-grosso').value, pontos: [[x / tela.width, y / tela.height]] }; tracos.push(riscando); tela.setPointerCapture(e.pointerId); mudou(); return; }
    if (marcado) {
      /* A bolinha do canto muda o tamanho, medindo a distância até o centro do item. */
      const i = agoraEm(marcado), h = i && enfeites.puxador(contexto, i, tela.width, tela.height); if (h && Math.hypot(x - h.x, y - h.y) < Math.max(30, 24 * k)) { if (marcado.trilha) pausa = instante(performance.now()); tocouItem = true; arrasto = { estica: marcado, cx: h.cx, cy: h.cy, d: Math.max(20, Math.hypot(x - h.cx, y - h.cy)), tam: i.tam }; tela.setPointerCapture(e.pointerId); return; }
    }
    const hora = performance.now(), aVista = !cartao.uma(atual) ? null : fotos[fixa(hora) >= 0 ? fixa(hora) : cartao.vez(fotos.length, instante(hora)).i];
    const alvo = itens.findLast((i) => (!aVista || !i.foto || i.foto === aVista) && agoraEm(i, hora) && enfeites.tocou(contexto, agoraEm(i, hora), tela.width, tela.height, x, y));
    if (alvo) { const p = enfeites.lugar(contexto, agoraEm(alvo, hora), tela.width, tela.height); if (alvo.trilha) pausa = instante(hora); tocouItem = true; marcado = alvo; arrasto = { item: alvo, dx: p.x - x, dy: p.y - y }; tela.setPointerCapture(e.pointerId); mudou(); return; }
    if (marcado) { marcado = null; mudou(); }
    if (!fotos.length) return;
    const agora = performance.now(), l = cartao.caixas(atual), presa = fixa(agora);
    const i = cartao.uma(atual) ? (presa >= 0 ? presa : cartao.vez(fotos.length, instante(agora), cartao.TROCA / cartao.porFoto(atual)).i) : cartao.duas(atual) && presa >= 0 ? presa : l.findIndex((b, n) => (!cartao.duas(atual) || n === (x < b.x + b.l * cartao.divisor(instante(agora)) ? 0 : 1)) && x >= b.x && x <= b.x + b.l && y >= b.y && y <= b.y + b.a);
    if (i < 0) return;
    escolher(fotos[i]); arrasto = { f: fotos[i], x: e.clientX, y: e.clientY, k, muda: arrasta === 'lugar' }; tela.setPointerCapture(e.pointerId);
  };
  tela.onpointermove = (e) => {
    if (arrasto?.estica) { const r = tela.getBoundingClientRect(), k = tela.width / r.width; if (marcado === arrasto.estica) ajustarItem('tam', Math.min(3, Math.max(.1, arrasto.tam * Math.hypot((e.clientX - r.left) * k - arrasto.cx, (e.clientY - r.top) * k - arrasto.cy) / arrasto.d))); return; }
    if (riscando || arrasto?.item) {
      const r = tela.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (riscando) { const [a, b] = riscando.pontos.at(-1); if (Math.hypot(x - a, y - b) > .004) riscando.pontos.push([x, y]); }
      else if (arrasto.item.trilha) { const p = agoraEm(arrasto.item); if (p) desviar(arrasto.item, p.base, x * tela.width + arrasto.dx, y * tela.height + arrasto.dy); }
      else { soltarOculos(arrasto.item); arrasto.item.x = Math.min(1, Math.max(0, x + arrasto.dx / tela.width)); arrasto.item.y = Math.min(1, Math.max(0, y + arrasto.dy / tela.height)); }
      mudou(); return;
    }
    if (!arrasto) return;
    if (arrasto.muda) {
      const { f, k } = arrasto, dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
      /* Um toque tremido não tira a foto do lugar. */
      if (!arrasto.andou) { if (Math.hypot(dx, dy) < 7) return; abrirEspaco(f, true); arrasto.andou = true; arrasto.leva = emCima(f); Object.assign(arrasto, desvioDe(f)); }
      const [L, A] = cartao.medidas(atual); porLugar(f, arrasto.px + dx * k / L, arrasto.py + dy * k / A, arrasto.leva); return;
    }
    const { f, k } = arrasto, s = sobras(f), lim = (v) => Math.min(1, Math.max(0, v)); if (!s) return;
    if (cartao.salta(f)) f.fx = lim(f.fx + (e.clientX - arrasto.x) * k / (cartao.caixas(atual)[fotos.indexOf(f)].l * .6));
    else if (s.sobraX > 1) f.fx = lim(f.fx - (e.clientX - arrasto.x) * k / s.escala / s.sobraX);
    if (!cartao.salta(f) && s.sobraY > 1) f.fy = lim(f.fy - (e.clientY - arrasto.y) * k / s.escala / s.sobraY);
    arrasto.x = e.clientX; arrasto.y = e.clientY; segurarAte = performance.now() + 2500; mudou();
  };
  tela.onpointerup = tela.onpointercancel = () => { if (arrasto?.andou && fotos.includes(arrasto.f)) { const d = desvioDe(arrasto.f); for (const x of juntas(arrasto.f)) Object.assign(x, d); } arrasto = riscando = pausa = null; };

  /* ---------- controles ---------- */
  for (const [id, lista] of [['formato', cartao.FORMATOS], ['recorte', cartao.RECORTES], ['borda', cartao.BORDAS], ['efeito', cartao.EFEITOS], ['letra', cartao.LETRAS], ['chuva', enfeites.CHUVAS]]) { for (const [k, nome] of Object.entries(lista)) $(id).add(new Option([nome].flat()[0], k)); $(id).onchange = mudou; }
  $('efeito').onchange = () => { mudou(); darProfundidade(); };
  for (const k of ['evento-nome', 'evento-data', 'evento-hora', 'evento-local', 'evento-papel', 'rotulo-antes', 'rotulo-depois', 'memeCima', 'memeBaixo', 'cracha-empresa', 'cracha-nome', 'cracha-cargo', 'carta-nome', 'carta-raridade', 'carta-poder1', 'carta-poder2', 'carta-poder3', 'carta-frase']) $(k).oninput = mudou;
  $('tamanho').oninput = () => { const v = +$('tamanho').value; $('tamanho').value = tamanhoDe; mudarTamanho(v); mudou(); };
  $('troca').onchange = $('segundos').oninput = $('frase').oninput = $('escala').onchange = mudou;
  $('modo').append(...[['juntas', 'Todas juntas'], ['uma', 'Uma por vez'], ['antes', 'Antes e depois']].map(([k, nome]) => { const b = novo('button', nome); b.type = 'button'; b.dataset.modo = k; b.onclick = () => { modo = k; segurarAte = 0; mudou(); }; return b; }));

  const botaoCena = ([k, [nome]]) => {
    const b = novo('button'), c = novo('canvas'); c.width = k === 'mistura' ? 750 : 240; c.height = 150; b.type = 'button'; b.dataset.cena = k; b.append(c, nome); b.onclick = () => { cena = k; marcarCena(); if (k === 'matrix') trocarCor('#00e65c', true); mudou(); }; return b;
  };
  for (const tipo of ['Sua mistura', 'Corporativos', 'Realistas', 'Ciber', 'Frutas', 'Neve', 'Fofos', 'Luz']) { const h = novo('h3', tipo); h.hidden = tipo === 'Sua mistura'; $('cenas').append(h, ...Object.entries(cenas.LISTA).filter(([, x]) => x[2] === tipo).map(botaoCena)); }
  const botoesCena = [...$('cenas').querySelectorAll('[data-cena]')];
  $('cenas').querySelector('[data-cena=mistura]').after($('misturador'));
  const marcarCena = () => { for (const b of botoesCena) b.setAttribute('aria-pressed', b.dataset.cena === cena); };
  function pintarCenas() {
    for (const b of botoesCena) {
      const c = b.firstChild.getContext('2d'), [, pintar, tipo] = cenas.LISTA[b.dataset.cena], L = tipo === 'Fofos' || tipo === 'Frutas' ? 560 : tipo === 'Ciber' || tipo === 'Neve' ? 900 : 1440, A = L * c.canvas.height / c.canvas.width;
      c.setTransform(c.canvas.width / L, 0, 0, c.canvas.width / L, 0, 0); c.fillStyle = cor.tela; c.fillRect(0, 0, L, A); c.save(); pintar(c, L, A, b.dataset.cena === 'tempestade' ? .13 : .3, cor, { ...mistura, enfeite: '' }); c.restore();
    }
  }
  let espera;
  function trocarCor(hex, livre) {
    cor = cenas.tons(hex); corHex = hex; corLivre = !!livre;
    for (const b of $('cores').querySelectorAll('button')) b.setAttribute('aria-pressed', !livre && b.dataset.cor === hex);
    $('cor-livre').parentElement.classList.toggle('marcada', !!livre);
    clearTimeout(espera); espera = setTimeout(pintarCenas, livre ? 120 : 0); mudou();
  }
  $('cores').prepend(...Object.entries(cenas.PALETAS).map(([nome, hex]) => {
    const b = novo('button'), k = cenas.tons(hex); b.type = 'button'; b.dataset.cor = hex; b.title = nome; b.setAttribute('aria-label', nome);
    b.style.background = `linear-gradient(135deg, ${k.medio}, ${k.base} 40%, ${k.luz} 55%, ${k.base} 75%)`; b.onclick = () => trocarCor(hex); return b;
  }));
  $('cor-livre').oninput = () => trocarCor($('cor-livre').value, true);

  /* ---------- figurinhas e selos ---------- */
  const CANTOS = [[.88, .12], [.12, .12], [.12, .7], [.88, .7], [.5, .14], [.5, .7]];
  function porItem(i) {
    if (itens.length >= 20) { $('aviso').textContent = 'Cabem até 20 figurinhas e selos.'; return; }
    const [x, y] = CANTOS[itens.length % CANTOS.length]; marcado = { x, y, tam: 1, giro: 0, ...i }; itens.push(marcado); lapis(false);
  }
  /* Formas com mais de um texto, guardados com uma seta entre eles. */
  const DUPLAS = { terminal: ['Comando', 'Resposta do terminal'], contador: ['Número ou data', 'Legenda'], tarja: ['Linha de cima', 'Linha de baixo'],
    jornal: ['Manchete', 'Linha de baixo', 'Cidade', 'Temperatura'], plantao: ['Chamada', 'Manchete', 'Linha de baixo', 'Letreiro que corre'], placar: ['Time da casa', 'Gols da casa', 'Visitante', 'Gols do visitante'],
    tempo: ['Lugar', 'Dia 1', 'Dia 2', 'Dia 3'], quiz: ['Pergunta', 'Opção A', 'Opção B', 'Opção C, a certa'], votacao: ['Pergunta', 'Opção 1', 'Opção 2', 'Votos da opção 1, em %'], vendas: ['Produto', 'De', 'Por', 'Chamada que corre'], camera: ['Câmera', 'Lugar'], legenda: ['Som ou clima', 'Fala'], conversa: ['Nome do contato', 'Mensagem que chega', 'Sua resposta', 'Última mensagem'], conquista: ['Aviso', 'Conquista', 'Pontos'], pergaminho: ['Título', 'Texto', 'Continuação', 'Assinatura'], mapa: ['Lugar que não existe', 'Onde fica', 'Previsão de chegada'], letreiro: ['Letreiro', 'Segunda linha'],
    erro: ['Título', 'Mensagem', 'Botão'], telaazul: ['Mensagem', 'Depois da porcentagem', 'Código do erro'], atualiza: ['Texto antes da porcentagem', 'Linha de baixo'], copiando: ['Título', 'De', 'Para'], boot: ['Linha 1', 'Linha 2', 'Linha 3', 'Linha que falha'], pinguim: ['Fala', 'Segunda linha'], resgate: ['Aviso', 'Pedido', 'Depois do relógio'], senha: ['Usuário', 'Senha', 'Resultado'], robo: ['Frase', 'Aparece depois'], golpe: ['Mensagem', 'Botão', 'Carimbo'] };
  const separar = (texto) => texto.split('→').map((x) => x.trim()), unir = (l) => { l = l.map((x) => x.replaceAll('→', ' ').trim()); while (l.length > 1 && !l.at(-1)) l.pop(); return (l[0] || ' ') + l.slice(1).map((x) => ' → ' + x).join(''); };
  const CAIXAS = ['item-texto', 'item-resposta', 'item-texto-3', 'item-texto-4'];
  function painelItem() {
    marcarFantasias();
    camposDoTema(); const i = marcado, solto = i?.forma === 'texto'; $('item').hidden = !i; if (!i) return;
    /* O painel do texto solto abre perto do botão de escrever. */
    const antesDe = solto ? $('escrever').nextElementSibling : $('selos'); if (antesDe !== $('item') && $('item').nextElementSibling !== antesDe) antesDe.before($('item'));
    $('item-largura').hidden = !daLargura(i); $('item-lado').hidden = i.forma !== 'pergaminho'; $('item-estilo-caixa').hidden = !solto; if (solto) $('item-estilo').value = i.estilo || 'limpo'; $('item-texto').maxLength = solto ? 140 : 60;
    $('item-texto-caixa').hidden = i.tipo !== 'selo'; $('item-cor-caixa').hidden = i.tipo === 'figura' || i.tipo === 'midia' || !!i.fantasia; $('aviso-oculos').hidden = i.tipo !== 'oculos'; 
    const dupla = i.tipo === 'selo' && DUPLAS[i.forma], textos = dupla ? separar(i.texto) : [i.texto]; $('item-forma-caixa').hidden = i.tipo !== 'selo'; $('item-resposta-caixa').hidden = !dupla; $('aviso-contador').hidden = i.forma !== 'contador'; $('item-texto-nome').textContent = dupla ? dupla[0] : solto ? 'Seu texto' : 'Texto do selo'; if (dupla) $('item-resposta-nome').textContent = dupla[1]; $('item-mais-caixa').hidden = !(dupla && dupla[2]); for (const n of [3, 4]) $('item-nome-' + n).textContent = (dupla && dupla[n - 1]) || ''; if (i.forma) $('item-forma').value = i.forma;
    CAIXAS.forEach((k, n) => { if (document.activeElement !== $(k)) $(k).value = (textos[n] || '').trim(); });
    if (i.cor) $('item-cor').value = i.cor; $('item-mov').value = i.mov; $('item-tam').value = i.tam; $('item-giro').value = i.giro; $('item-x').value = i.x; $('item-y').value = i.y;
  }
  $('selos').append(...enfeites.SELOS.map(([texto, forma, cor, mov, emoji, nome]) => { const b = novo('button', nome || (emoji ? emoji + ' ' : '') + texto); b.type = 'button'; b.onclick = () => porItem({ tipo: 'selo', texto, forma, cor, mov, emoji, ...(forma === 'faixa' ? { x: .5, giro: -7 } : enfeites.LARGOS.includes(forma) || forma === 'legenda' ? { encaixa: forma === 'camera' ? 'topo' : 'baixo' } : forma === 'pergaminho' ? { encaixa: 'direita' } : {}) }); return b; }));
  /* ---------- óculos: vão sozinhos para o rosto, até a pessoa mexer neles ---------- */
  /* Em vídeo, o ajuste à mão acompanha o rosto em vez de soltar os óculos. */
  function desviar(i, base, x, y, outros) { i.desvio = { dx: 0, dy: 0, tam: 1, giro: 0, ...i.desvio, dx: (x - base.x) / base.largura, dy: (y - base.y) / base.largura, ...outros }; }
  function soltarOculos(i) {
    i.encaixa = null; if (i.tipo !== 'oculos' || i.trilha) return; i.auto = false; firmeAte = performance.now() + 2500; if (i.foto) { escolhida = i.foto; segurarAte = firmeAte; }
  }
  /* Selos dos temas ficam presos à imagem, seja qual for o formato, até alguém arrastar. */
  function encaixarItens() {
    const l = itens.filter((i) => i.encaixa); if (!l.length) return false; const [L, A] = cartao.medidas(atual), q = cartao.caixas(atual); if (!q.length) return false;
    const x = Math.min(...q.map((b) => b.x)), y = Math.min(...q.map((b) => b.y)), b = { x, y, l: Math.max(...q.map((b) => b.x + b.l)) - x, a: Math.max(...q.map((b) => b.y + b.a)) - y }; contexto.save(); for (const i of l) enfeites.encaixar(contexto, i, b, L, A); contexto.restore(); return true;
  }
  function acertarOculos() {
    const l = itens.filter((i) => i.tipo === 'oculos' && i.auto && i.foto); if (!l.length) return false;
    const b = cartao.caixas(atual);
    for (const i of l) Object.assign(i, cartao.noRosto(atual, i.foto, b[fotos.indexOf(i.foto)], i.rosto || { x: .5, y: .42, l: .36, giro: 0 }, i.desvio));
    return true;
  }
  /* Óculos e fantasia podem ficar juntos no mesmo rosto; dois iguais, não. */
  const deOculos = (f, i, r) => itens.some((x) => x.tipo === 'oculos' && !!x.fantasia === !!i.fantasia && x.foto === f && (!r || x.rosto === r));
  const guardar = (x) => { if (itens.length < 20) x.fantasia ? itens.unshift(x) : itens.push(x); };
  /* Óculos, fantasia e careta usam a mesma busca. Sem o modelo, volta vazia, e a pessoa arrasta. */
  function trilhasDe(f, aviso) {
    const meus = f.quadros; if (f.seguido === meus) return Promise.resolve(f.trilhas);
    if (f.busca?.meus !== meus) { const busca = f.busca = { meus, avisos: [] }; busca.p = recorte.seguir(meus, (v) => { if (f.quadros === meus) for (const a of busca.avisos) a(v); }).then((l) => { if (f.quadros === meus) { f.trilhas = l; f.seguido = meus; } return l; }).catch(() => { f.busca = null; return []; }); }
    f.busca.avisos.push(aviso); return f.busca.p;
  }
  /* ---------- caretas ---------- */
  async function acharCaretas() {
    const aviso = (s) => { $('aviso-careta').textContent = s; }, precisa = () => careta && Panthera.careta.NOMES[careta][2]; aviso(''); if (!careta) return;
    if (!Panthera.careta.pronta()) { aviso('Este navegador não consegue deformar imagens. Tente no Chrome ou no Edge.'); return; }
    if (!fotos.length) { aviso('Agora coloque uma foto ou um vídeo.'); return; } if (!precisa()) return; let sem = 0;
    for (const f of [...fotos]) {
      if (f.quadros ? f.seguido !== f.quadros : !f.rostos) { aviso('Procurando o rosto…'); await new Promise((r) => setTimeout(r, 60)); if (f.quadros) await trilhasDe(f, (v) => { if (precisa()) aviso(`Seguindo o rosto… ${Math.round(v * 100)}%`); }); else try { f.rostos ||= await recorte.rostos(f.img); } catch { f.rostos = []; } mudou(); }
      if (!(f.quadros ? f.trilhas : f.rostos)?.length) sem++;
    }
    if (precisa()) aviso(sem ? `Não vi um rosto em ${fotos.length > 1 ? 'uma das imagens' : 'sua imagem'}, então deformei o meio dela.` : ''); else aviso('');
  }
  function marcarCaretas() { for (const b of $('caretas').children) b.setAttribute('aria-pressed', b.dataset.careta === careta); $('forca-caixa').hidden = !careta; }
  $('caretas').append(...Object.entries(Panthera.careta.NOMES).map(([k, [nome]]) => { const b = novo('button', nome); b.type = 'button'; b.dataset.careta = k; b.setAttribute('aria-pressed', false); b.onclick = () => { careta = careta === k ? '' : k; marcarCaretas(); mudou(); acharCaretas(); }; return b; }));
  $('forca').oninput = mudou;
  async function vestirOculos() {
    for (const i of itens.filter((x) => x.tipo === 'oculos' && !x.foto)) {
      if (!itens.includes(i)) continue;
      const aviso = (s) => { $(i.fantasia ? 'aviso-fantasia' : 'aviso-oculos').textContent = s; }, oque = i.fantasia ? 'a fantasia' : 'os óculos';
      const f = escolhida && !deOculos(escolhida, i) ? escolhida : fotos.find((x) => !deOculos(x, i)) || escolhida || fotos[0]; if (!f) return;
      const primeiro = !deOculos(f, i); i.foto = f; i.procurando = !!i.fantasia && i.auto; mudou(); if (!i.auto) continue;
      aviso('Procurando o rosto…'); await new Promise((r) => setTimeout(r, 60));
      if (f.quadros) {
        const meus = f.quadros; const trilhas = await trilhasDe(f, (v) => { const s = `Seguindo o rosto… ${Math.round(v * 100)}%`; aviso(s); if (!f.cortando) $('aviso-trecho').textContent = s; });
        if (!f.cortando) $('aviso-trecho').textContent = '';
        /* O trecho foi cortado de novo no meio da busca: a nova busca cuida disso. */
        if (f.quadros !== meus || !itens.includes(i)) continue;
        i.procurando = false; const usadas = new Set(itens.filter((x) => !!x.fantasia === !!i.fantasia).map((x) => x.trilha)), livres = trilhas.filter((t) => !usadas.has(t)), veste = (x, t) => Object.assign(x, { trilha: t, rosto: t.find(Boolean) });
        if (livres[0]) { veste(i, livres[0]); if (primeiro) for (const t of livres.slice(1)) guardar(veste({ ...i, auto: true }, t)); }
        aviso(livres[0] ? `Pronto: ${oque} ${i.fantasia ? 'segue' : 'seguem'} o rosto. Se precisar, arraste para acertar: vale para o vídeo todo.` : `Não vi um rosto no vídeo. Arraste ${oque}: vai ficar parado onde você deixar.`); mudou(); continue;
      }
      try { f.rostos ||= await recorte.rostos(f.img); } catch { /* sem o modelo, a pessoa arrasta */ }
      if (!itens.includes(i)) continue;
      i.procurando = false; const l = (f.rostos || []).filter((r) => !deOculos(f, i, r)); i.rosto = l[0];
      /* Na primeira vez, um par para cada rosto. */
      if (primeiro) for (const r of l.slice(1)) guardar({ ...i, rosto: r, auto: true });
      aviso(l[0] && !l[0].chute ? i.fantasia ? 'Para trocar só a de uma pessoa, toque nela na imagem e escolha outra. Dá para arrastar também.' : 'Se precisar, arraste os óculos até os olhos.' : `Não vi o rosto direito. Arraste ${oque} até ${i.fantasia ? 'a cabeça' : 'os olhos'}.`); mudou();
    }
  }
  /* ---------- fantasias: usam o mesmo encaixe dos óculos ---------- */
  const NOMES_FANTASIA = Object.keys(Panthera.fantasias.NOMES), fantasiados = () => itens.filter((i) => i.fantasia);
  function vestirFantasia(nome) {
    /* Com uma pessoa marcada, muda só a dela; sem ninguém marcado, muda todas. O mesmo botão de novo tira. */
    const um = marcado?.fantasia ? marcado : null, l = um ? [um] : fantasiados();
    if (l.length && l.every((i) => i.fantasia === nome)) { itens = itens.filter((i) => !l.includes(i)); $('aviso-fantasia').textContent = ''; mudou(); return; }
    for (const i of l) i.fantasia = nome;
    if (!um) { const falta = fotos.length ? fotos.filter((f) => !itens.some((i) => i.fantasia && i.foto === f)).length : l.length ? 0 : 1; for (let k = 0; k < falta; k++) guardar({ tipo: 'oculos', fantasia: nome, texto: '', cor: '#ff1fa8', mov: 'parado', auto: true, x: .5, y: .42, tam: 1, giro: 0 }); if (!fotos.length) $('aviso-fantasia').textContent = 'Agora coloque uma foto ou um vídeo com alguém.'; }
    lapis(false); return vestirOculos();
  }
  function marcarFantasias() { const l = marcado?.fantasia ? [marcado] : fantasiados(); for (const b of $('fantasias').querySelectorAll('button')) b.setAttribute('aria-pressed', !!l.length && l.some((i) => i.fantasia === b.dataset.fantasia)); $('fantasia-acoes').hidden = !fantasiados().length; }
  for (const [nome, filme_] of [['Clássicas', false], ['De filme', true]]) { const d = novo('div'); d.className = 'fichas'; d.append(...NOMES_FANTASIA.filter((k) => Panthera.fantasias.FILMES.includes(k) === filme_).map((k) => { const b = novo('button', Panthera.fantasias.NOMES[k]); b.type = 'button'; b.dataset.fantasia = k; b.onclick = () => vestirFantasia(k); return b; })); $('fantasias').append(novo('h3', nome), d); }
  $('fantasia-sortear').onclick = () => { const antes = fantasiados().map((i) => i.fantasia), l = NOMES_FANTASIA.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (l[0] === antes[0]) l.push(l.shift()); fantasiados().forEach((i, k) => { i.fantasia = l[k % l.length]; }); mudou(); };
  $('fantasia-tirar').onclick = () => { itens = itens.filter((i) => !i.fantasia); $('aviso-fantasia').textContent = ''; mudou(); };
  { const b = novo('button', '😎 Óculos deal with it'); b.type = 'button'; b.onclick = () => { porItem({ tipo: 'oculos', texto: '', cor: '#0b0a0c', mov: 'cair', auto: true, x: .5, y: .42 }); vestirOculos(); }; $('selos').prepend(b); }
  $('figuras').append(...enfeites.FIGURAS.map((texto) => { const b = novo('button', texto); b.type = 'button'; b.setAttribute('aria-label', 'Figurinha ' + texto); b.onclick = () => porItem({ tipo: 'figura', texto, mov: 'balancar' }); return b; }));
  $('figurinha').onchange = async (e) => {
    const [a] = e.target.files, aviso = (s) => { $('aviso-figurinha').textContent = s; }; e.target.value = ''; if (!a) return; aviso('Abrindo…');
    try { const m = await abrir(a, aviso); porItem({ tipo: 'midia', midia: m, texto: '', mov: 'parado' }); aviso(semGif(a)); } catch (x) { const cheio = x instanceof RangeError; aviso(x.dica || queixa(cheio ? [] : [a.name], cheio).join('')); }
  };
  $('emoji').onkeydown = (e) => { const texto = $('emoji').value.trim(); if (e.key !== 'Enter' || !texto) return; porItem({ tipo: 'figura', texto, mov: 'balancar' }); $('emoji').value = ''; };
  for (const [k, nome] of Object.entries(enfeites.MOVIMENTOS)) $('item-mov').add(new Option(nome, k));
  for (const k of CAIXAS) $(k).oninput = () => { const d = DUPLAS[marcado.forma]; marcado.texto = d ? unir(CAIXAS.slice(0, d.length).map((x) => $(x).value)) : $('item-texto').value.trim() || ' '; mudou(); };
  for (const [k, nome] of Object.entries(enfeites.NOMES)) $('item-forma').add(new Option(nome, k));
  $('item-forma').onchange = () => {
    const forma = $('item-forma').value, padrao = enfeites.SELOS.find((s) => s[1] === forma); if (!DUPLAS[forma]) marcado.texto = marcado.texto.replace(/\s*→\s*/g, ' ');
    marcado.forma = forma; marcado.mov = padrao[3]; if (!marcado.corDela) marcado.cor = padrao[2]; if (forma === 'faixa') marcado.x = .5; if (enfeites.LARGOS.includes(forma)) marcado.encaixa = forma === 'camera' ? 'topo' : 'baixo'; if (forma === 'pergaminho') marcado.encaixa = 'direita'; mudou();
  };
  for (const [k, nome] of Object.entries(enfeites.ESTILOS)) $('item-estilo').add(new Option(nome, k));
  $('item-estilo').onchange = () => { marcado.estilo = $('item-estilo').value; if (marcado.estilo === 'neon' && !marcado.corDela) marcado.cor = '#ff1fa8'; mudou(); };
  $('escrever').onclick = () => {
    const f = escolhida || fotos[0], b = f && caixaDe(f), [L, A] = cartao.medidas(atual), n = itens.filter((i) => i.forma === 'texto').length, antes = itens.length;
    porItem({ tipo: 'selo', forma: 'texto', texto: 'Seu texto', estilo: 'limpo', cor: '#ffffff', mov: 'parado', x: b ? (b.x + b.l / 2) / L : .5, y: b ? (b.y + b.a * [.8, .2, .5][n % 3]) / A : .5 }); if (itens.length > antes) { $('item-texto').focus({ preventScroll: true }); $('item-texto').select(); }
  };
  $('item-mov').onchange = () => { marcado.mov = $('item-mov').value; mudou(); };
  $('item-cor').oninput = () => { marcado.cor = $('item-cor').value; marcado.corDela = true; mudou(); };
  for (const k of ['tam', 'giro', 'x', 'y']) $('item-' + k).oninput = () => ajustarItem(k, +$('item-' + k).value);
  function ajustarItem(k, v) {
    if (marcado.trilha) {
      /* Os controles valem em relação ao primeiro momento em que o rosto aparece. */
      const i = marcado, [L, A] = cartao.medidas(atual), d = i.desvio || { tam: 1, giro: 0 }, limpo = cartao.noRosto(atual, i.foto, cartao.caixas(atual)[fotos.indexOf(i.foto)], i.rosto);
      desviar(i, i.base, (k === 'x' ? v : i.x) * L, (k === 'y' ? v : i.y) * A, { tam: k === 'tam' ? v / limpo.tam : d.tam, giro: k === 'giro' ? v - limpo.giro : d.giro });
    } else { if (k === 'x' || k === 'y' || marcado.tipo === 'oculos') soltarOculos(marcado); marcado[k] = v; if (k === 'tam') marcado.tamDele = v; } mudou();
  }
  /* O quadro fica com a largura da imagem que está mais perto dele. */
  const daLargura = (i) => i && i.tipo !== 'oculos' && i.forma !== 'faixa' && i.forma !== 'pergaminho' && !enfeites.LARGOS.includes(i.forma) && fotos.length > 0;
  function naLargura(i) {
    const [L, A] = cartao.medidas(atual), perto = (b) => Math.hypot(b.x + b.l / 2 - i.x * L, b.y + b.a / 2 - i.y * A), b = cartao.caixas(atual).sort((p, q) => perto(p) - perto(q))[0]; contexto.save(); const { m } = enfeites.lugar(contexto, i, L, A); contexto.restore();
    i.tam = i.tamDele = Math.min(3, Math.max(.1, b.l * (i.encaixa ? .95 : 1) / (m.w * Math.min(L, A) / 1200))); i.giro = 0; if (!i.encaixa) i.x = (b.x + b.l / 2) / L; mudou();
  }
  /* Volta a encostar, do lado contrário ao que está agora. */
  $('item-lado').onclick = () => { marcado.encaixa = marcado.x > .5 ? 'esquerda' : 'direita'; marcado.giro = 0; mudou(); };
  $('item-largura').onclick = () => naLargura(marcado); $('tema-largura').onclick = () => naLargura(doTema());
  $('tema-tam').oninput = () => { const i = doTema(); i.tam = i.tamDele = +$('tema-tam').value; mudou(); };
  const tirarItem = () => { itens = itens.filter((i) => i !== marcado); marcado = null; mudou(); };
  $('item-remover').onclick = tirarItem;
  $('item-pronto').onclick = () => { marcado = null; mudou(); };
  addEventListener('keydown', (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && marcado && !/^(INPUT|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); tirarItem(); } });

  /* ---------- certificado ---------- */
  /* Estilo e selo valem para todos; curso, nome, instituição e temas são de cada imagem. */
  const DO_CERT = ['curso', 'nome', 'detalhe', 'temas'];
  for (const [id, l] of [['estilo', 'ESTILOS'], ['selo', 'SELOS'], ['simbolo', 'SIMBOLOS'], ['lugar', 'LUGARES'], ['brilho', 'BRILHOS']]) $('certificado-' + id).append(...Object.entries(Panthera.certificado[l]).map(([k, x]) => new Option(Array.isArray(x) ? x[0] : x, k)));
  for (const k of ['titulo', 'estilo', 'selo', 'simbolo', 'seloTexto', 'lugar', 'tam', 'cor', 'brilho']) $('certificado-' + k).oninput = mudou;
  for (const k of DO_CERT) $('certificado-' + k).oninput = () => { const x = Object.fromEntries(DO_CERT.map((q) => [q, $('certificado-' + q).value])); if (escolhida) escolhida.cert = x; else certSolto = x; segurarAte = performance.now() + 2500; mudou(); };
  /* ---------- certificados engraçados ---------- */
  const { diploma } = Panthera; let ultimoDiploma = '', vezDoDesenho = 0; const saidas = new Map();
  $('diplomas').append(...[['sorteio', '🎲 Qualquer um'], ['ciber', '💻 Ciber'], ...Object.entries(diploma.FILMES).map(([k, x]) => [k, x[0]])].map(([k, nome]) => { const b = novo('button', nome); b.type = 'button'; b.dataset.diploma = k; b.setAttribute('aria-pressed', false); b.onclick = () => darDiploma(k); return b; }));
  /* Uma piada só se repete depois que todas as do tema já saíram. */
  function tirar(k) {
    const l = diploma.lista(k); let livres = saidas.get(k) || []; if (!livres.length) livres = l.map((_, n) => n);
    const outras = livres.filter((q) => l[q].curso !== ultimoDiploma), de = outras.length ? outras : livres, n = de[Math.floor(Math.random() * de.length)]; saidas.set(k, livres.filter((q) => q !== n)); ultimoDiploma = l[n].curso; return l[n];
  }
  async function darDiploma(pedido) {
    const temas = Object.keys(diploma.PIADAS), k = pedido === 'sorteio' ? temas[Math.floor(Math.random() * temas.length)] : pedido, x = tirar(k), f = diploma.FILMES[k], minha = ++vezDoDesenho, nomeDele = $('diploma-nome').value.trim() || escolhida?.cert?.nome || certSolto?.nome || '';
    if (!fotos.some((q) => !q.desenho)) {
      const c = document.createElement('canvas'); c.width = 1400; c.height = 900; diploma.desenho(c.getContext('2d'), c.width, c.height, k); const img = await createImageBitmap(c); if (minha !== vezDoDesenho) { img.close(); return; }
      if (!fotos.some((q) => !q.desenho)) { escolhida = { img, mini: miniatura(img), nome: 'desenho do tema', zoom: 1, fx: .5, fy: .5, fundo: 'original', desenho: true }; fotos = [escolhida]; miniaturas(); }
    }
    if (temaAtual !== 'certificado') usarTema('certificado');
    for (const q of ['titulo', 'estilo', 'simbolo', 'seloTexto']) $('certificado-' + q).value = x[q]; $('certificado-selo').value = { terror: 'lacre', familia: 'lacre', magia: 'lacre', agente: 'escudo', heroi: 'estouro', codigo: 'escudo', tech: 'escudo' }[x.estilo] || 'medalha'; $('certificado-cor').value = { terror: '#a30d14', familia: '#a30d14', magia: '#8a1f2f', heroi: '#d3203a', codigo: '#12a56c', agente: '#d3203a', dino: '#a8261c' }[k] || '#d9a520';
    escolhida.cert = { nome: nomeDele, curso: x.curso, detalhe: x.detalhe, temas: x.temas }; cena = f ? f[5] : 'registros'; $('diploma-caixa').hidden = false; $('diploma-nome').value = nomeDele; for (const b of $('diplomas').children) b.setAttribute('aria-pressed', b.dataset.diploma === k);
    $('aviso-diploma').textContent = fotos[0].desenho ? 'Coloque uma foto para trocar o desenho. Os textos mudam em "Enquadramento".' : 'Os textos, o selo e o estilo mudam em "Enquadramento".'; marcarCena(); trocarCor(f ? f[4] : '#1f7bff', !Object.values(cenas.PALETAS).includes(f ? f[4] : '#1f7bff'));
  }
  $('diploma-nome').oninput = () => { if (!escolhida) return; escolhida.cert = { ...escolhida.cert, nome: $('diploma-nome').value }; mudou(); };
  $('carta-sortear').onclick = () => {
    const { poder, raridade, frase } = Panthera.social.BARALHO, tira = (l, n = 1) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
    tira(poder, 3).forEach((x, n) => { $('carta-poder' + (n + 1)).value = x; }); [$('carta-raridade').value] = tira(raridade); [$('carta-frase').value] = tira(frase); mudou();
  };

  /* ---------- desfazer e refazer ---------- */
  /* Controles que não mudam o cartão, ou que só mostram o que está em outro lugar. */
  const FORA = /^(pagina$|item-|tema-|diploma-nome$|certificado-(curso|nome|detalhe|temas)$|pincel|zoom$|fx$|fy$|inicio$|duracao$|som$|fundo-foto$|destino$|tempo-video$|escala$|emoji$|cor-livre$)/;
  const campos = [...document.querySelectorAll('.mesa input[id], .mesa select[id]')].filter((x) => x.type !== 'file' && !FORA.test(x.id));
  const DA_FOTO = ['zoom', 'fx', 'fy', 'px', 'py', 'fundo', 'mudo', 'doTema', 'cert'], numeros = new WeakMap(); let conta = 0;
  const numero = (x) => { if (!x) return 0; if (!numeros.has(x)) numeros.set(x, ++conta); return numeros.get(x); };
  const retrato = () => ({ campos: campos.map((x) => x.value), fotos: fotos.map((f) => ({ f, v: DA_FOTO.map((k) => f[k]) })), itens: itens.map((i) => ({ ...i })), tracos: tracos.map((r) => ({ ...r, pontos: [...r.pontos] })), mistura: { ...mistura, cores: [...mistura.cores] }, corHex, corLivre, cena, modo, temaAtual, careta, certSolto });
  /* O que se ajusta sozinho, como os óculos no rosto, não conta como mudança. */
  const digital = (r) => JSON.stringify({ ...r, mistura: [numero(r.mistura.mapa), r.mistura.cores], fotos: r.fotos.map(({ f, v }) => [numero(f), v.map((x) => x || 0)]), itens: r.itens.map((i) => { const solto = !i.encaixa && !(i.auto && i.foto); return [i.tipo, i.texto, i.forma, i.fantasia, i.cor, i.mov, i.estilo, numero(i.foto), numero(i.midia), i.desvio, i.encaixa, solto ? [i.x, i.y, i.giro, i.tam] : i.tamDele]; }) });
  let passos = [], proximos = [], relogio;
  function marcarPassos() { $('voltar').disabled = passos.length < 2; $('avancar').disabled = !proximos.length; }
  function anotar() {
    clearTimeout(relogio); relogio = null; const r = retrato(), d = digital(r); if (passos.at(-1)?.d === d) { passos.at(-1).r = r; return; }
    passos.push({ r, d }); if (passos.length > 40) passos.shift(); proximos = []; marcarPassos();
  }
  /* Um arrasto inteiro, ou uma palavra digitada de uma vez, vale um passo só. */
  function lembrar() { clearTimeout(relogio); relogio = setTimeout(() => { if (arrasto || riscando || itens.some((i) => i.procurando)) lembrar(); else anotar(); }, 450); }
  /* Depois de cortar um vídeo, os quadros antigos não existem mais. */
  function esquecer() { passos = []; proximos = []; marcarPassos(); lembrar(); }
  function aplicar({ r }) {
    campos.forEach((x, n) => { x.value = r.campos[n]; }); fotos = r.fotos.map(({ f, v }) => { DA_FOTO.forEach((k, n) => { f[k] = v[n]; }); if (!f.corte) f.fundo = 'original'; return f; }); itens = r.itens.map((i) => ({ ...i })); tracos = r.tracos.map((x) => ({ ...x, pontos: [...x.pontos] })); mistura = { ...r.mistura, cores: [...r.mistura.cores] };
    ({ cena, modo, temaAtual, careta, certSolto } = r); marcado = null; separadas = modo === 'juntas'; tamanhoDe = +$('tamanho').value; if (!fotos.includes(escolhida)) escolhida = fotos[0] || null; [...$('tintas').querySelectorAll('input')].forEach((x, n) => { x.value = x.parentElement.style.background = mistura.cores[n]; }); mostrarMateria();
    for (const b of $('temas').querySelectorAll('button')) if (b.dataset.tema) b.setAttribute('aria-pressed', b.dataset.tema === temaAtual); if (r.corLivre) $('cor-livre').value = r.corHex; marcarCaretas(); marcarCena(); miniaturas(); trocarCor(r.corHex, r.corLivre); clearTimeout(relogio); relogio = null; marcarPassos(); acharCaretas(); darProfundidade();
  }
  function voltar() { if (relogio && !itens.some((i) => i.procurando)) anotar(); if (passos.length < 2) return; proximos.push(passos.pop()); aplicar(passos.at(-1)); }
  function avancar() { if (relogio && !itens.some((i) => i.procurando)) anotar(); if (!proximos.length) return; passos.push(proximos.pop()); aplicar(passos.at(-1)); }
  $('voltar').onclick = voltar; $('avancar').onclick = avancar;
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase(); if (!(e.ctrlKey || e.metaKey) || e.altKey || (k !== 'z' && k !== 'y') || (e.target.tagName === 'INPUT' && /^(text|search|)$/.test(e.target.type))) return;
    e.preventDefault(); if (k === 'y' || e.shiftKey) avancar(); else voltar();
  });

  /* ---------- pincel mágico ---------- */
  function lapis(liga) { desenhando = liga; if (liga) marcado = null; $('desenhar').setAttribute('aria-pressed', liga); $('desenhar').textContent = liga ? 'Parar de desenhar' : 'Desenhar na imagem'; mudou(); if (liga && innerWidth <= 900) tela.scrollIntoView({ block: 'center' }); }
  for (const [k, nome] of Object.entries(enfeites.PINCEIS)) $('pincel').add(new Option(nome, k));
  $('desenhar').onclick = () => lapis(!desenhando);
  $('desfazer').onclick = () => { tracos.pop(); mudou(); };
  $('apagar').onclick = () => { tracos = []; mudou(); };

  /* ---------- temas ---------- */
  function usarTema(k) {
    const x = temas[k], novo_ = k === temaAtual ? null : x, era = temas[temaAtual]?.tamanho;
    /* O que a pessoa escreveu fica; o que veio do tema anterior sai. */
    for (const c of ['frase', 'memeCima', 'memeBaixo']) { const v = $(c).value.trim(); if (!v || v === temas[temaAtual]?.[c]) $(c).value = novo_?.[c] || ''; }
    for (const f of fotos) if (f.doTema) { f.fundo = 'original'; f.doTema = false; }
    const tarja = (i) => i.tema && i.forma === 'tarja', escrita = itens.find((i) => tarja(i) && i.texto !== i.modelo)?.texto; itens = itens.filter((i) => !i.tema); marcado = null;
    if (novo_?.modo) modo = novo_.modo; else if (temas[temaAtual]?.modo === modo) modo = 'juntas';
    if (k === temaAtual) { temaAtual = null; $('chuva').value = $('efeito').value = ''; $('letra').value = 'brilho'; $('borda').value = 'metal'; cena = 'fitas'; trocarCor('#ff1fa8'); } else {
      temaAtual = k; for (const c of ['borda', 'letra', 'chuva', 'efeito']) $(c).value = x[c];
      itens.push(...x.itens.map((i) => ({ ...i, tema: true, modelo: i.texto, texto: (i.forma === 'tarja' && escrita) || i.texto }))); cena = x.cena; if (x.enfeite) $('enfeite').value = mistura.enfeite = x.enfeite; trocarCor(x.cor, !Object.values(cenas.PALETAS).includes(x.cor));
    }
    for (const b of $('temas').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.tema === temaAtual); marcarCena();
    /* Tema que precisa de espaço em volta diminui a imagem; ao sair dele, ela volta, se ninguém mexeu. */
    const v = +$('tamanho').value; if (novo_?.tamanho && v === 1) mudarTamanho(novo_.tamanho); else if (era && v === era && !novo_?.tamanho) mudarTamanho(1); mudou(); recorteDoTema(); vestirOculos(); darProfundidade();
  }
  /* O item do tema que tem dois textos ganha campos ali mesmo. */
  const doTema = () => itens.find((i) => i.tema && DUPLAS[i.forma]);
  function camposDoTema() {
    const i = doTema(); $('tema-campos').hidden = !i; if (!i) return; const textos = separar(i.texto), nomes = DUPLAS[i.forma]; $('sortear').hidden = !Panthera.piadas[i.forma]; $('tema-tam').value = i.tamDele ?? i.tam; $('tema-largura').hidden = !daLargura(i); $('tema-tam').parentElement.hidden = enfeites.LARGOS.includes(i.forma);
    for (const n of [1, 2, 3, 4]) { const x = $('tema-texto-' + n); x.parentElement.hidden = !nomes[n - 1]; $('tema-nome-' + n).textContent = nomes[n - 1] || ''; if (document.activeElement !== x) x.value = textos[n - 1] || ''; }
    /* Os campos ficam logo abaixo do grupo do tema escolhido. */
    const grupo = $('temas').querySelector(`[data-tema=${temaAtual}]`)?.parentElement; if (grupo && grupo.nextElementSibling !== $('tema-campos')) grupo.after($('tema-campos'));
  }
  let ultimaPiada = '';
  $('sortear').onclick = () => {
    const i = doTema(), agora = i && separar(i.texto), l = i && Panthera.piadas[i.forma].filter((p) => p !== ultimaPiada && (separar(p)[1] || separar(p)[0]) !== (agora[1] || agora[0])); if (!l?.length) return;
    ultimaPiada = l[Math.floor(Math.random() * l.length)]; const nova = separar(ultimaPiada); i.texto = unir([...nova, ...(/^(letreiro|pinguim|resgate)$/.test(i.forma) ? [] : agora.slice(nova.length))]); mudou();
  };
  for (const n of [1, 2, 3, 4]) $('tema-texto-' + n).oninput = () => { const i = doTema(); if (!i) return; i.texto = unir(DUPLAS[i.forma].map((_, k) => $('tema-texto-' + (k + 1)).value)); mudou(); };
  for (const grupo of ['Ciber', 'Corporativos', 'TV', 'Divertidos']) { const d = novo('div'); d.className = 'fichas'; $('temas').append(novo('h3', grupo), d); d.append(...Object.entries(temas).filter(([, x]) => (x.grupo || 'Divertidos') === grupo).map(([k, x]) => { const b = novo('button', x.nome); b.type = 'button'; b.dataset.tema = k; b.setAttribute('aria-pressed', false); b.onclick = () => usarTema(k); return b; })); if (grupo === 'Corporativos') $('temas').append($('tema-campos')); }

  /* ---------- misturar com o mouse ---------- */
  const pote = $('pote'), tintaPote = pote.getContext('2d');
  function pintarTinta(t) {
    const [L, A] = cartao.medidas(atual), l = Math.round(L / 2), a = Math.round(A / 2); if (pote.width !== l || pote.height !== a) { pote.width = l; pote.height = a; }
    tintaPote.setTransform(l / L, 0, 0, a / A, 0, 0); cenas.LISTA.mistura[1](tintaPote, L, A, t, cor, atual.mistura);
    /* O tracejado mostra o que a imagem vai cobrir. */
    tintaPote.save(); tintaPote.setLineDash([22, 16]); tintaPote.lineWidth = 6; tintaPote.strokeStyle = 'rgba(40,10,40,.45)';
    for (const b of cartao.uma(atual) ? [] : cartao.caixas(atual)) { cartao.contorno(tintaPote, atual, b, 0); tintaPote.stroke(); }
    tintaPote.restore();
  }
  function empurrar(x0, y0, x1, y1, raio) { const [L, A] = cartao.medidas(atual); mistura.mapa = cenas.mesclar(mistura.mapa, x0, y0, x1, y1, L, A, raio); }
  let dedo = null;
  /* O aperto só existe enquanto a pessoa brinca: no GIF, a matéria está solta. */
  const pele = Panthera.amoeba.pele();
  function mexerPele() { const [L, A] = cartao.medidas(atual); if (mistura.materia !== 'tinta') for (let i = 0; i < 3; i++) Panthera.amoeba.balancar(pele, dedo, L, A); atual.mistura.toque = pele.viva ? pele.h : null; }
  const ponto = (e) => { const r = pote.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  pote.onpointerdown = (e) => { if (e.button) return; dedo = ponto(e); pote.setPointerCapture(e.pointerId); };
  pote.onpointermove = (e) => { if (!dedo) return; const p = ponto(e); empurrar(...dedo, ...p); dedo = p; mudou(); };
  pote.onpointerup = pote.onpointercancel = () => { if (dedo) pintarCenas(); dedo = null; };
  $('surpresa').onclick = () => {
    for (let i = 0; i < 9; i++) { const x = Math.random(), y = Math.random(), q = Math.random() * 6.28, d = .15 + Math.random() * .3; empurrar(x, y, x + Math.cos(q) * d, y + Math.sin(q) * d, .1 + Math.random() * .12); }
    pintarCenas(); mudou();
  };
  $('alisar').onclick = () => { mistura.mapa = cenas.mapaLiso(); pintarCenas(); mudou(); };
  $('tintas').append(...mistura.cores.map((hex, i) => {
    const l = novo('label'), c = novo('input'); l.className = 'livre lisa'; Object.assign(c, { type: 'color', value: hex }); c.setAttribute('aria-label', 'Cor ' + (i + 1) + ' da mistura'); l.style.background = hex;
    c.oninput = () => { mistura.cores[i] = l.style.background = c.value; clearTimeout(espera); espera = setTimeout(pintarCenas, 120); mudou(); }; l.append(c); return l;
  }));
  for (const [k, nome] of [['', 'Nenhum'], ...Object.entries(cenas.LISTA).filter(([, x]) => x[2] === 'Fofos').map(([k, [n]]) => [k, n])]) $('enfeite').add(new Option(nome, k));
  $('enfeite').value = mistura.enfeite; $('enfeite').onchange = () => { mistura.enfeite = $('enfeite').value; mudou(); };
  for (const [k, nome] of Object.entries(Panthera.amoeba.MATERIAS)) $('materia').add(new Option(nome, k));
  const mostrarMateria = () => { $('materia').value = mistura.materia; $('vidro').value = mistura.vidro; $('glitter').value = mistura.glitter; $('vidro').parentElement.hidden = mistura.materia === 'tinta'; };
  for (const k of ['materia', 'vidro', 'glitter']) $(k).oninput = () => { mistura[k] = k === 'materia' ? $(k).value : +$(k).value; mostrarMateria(); clearTimeout(espera); espera = setTimeout(pintarCenas, 120); mudou(); };
  mostrarMateria();

  /* ---------- downloads ---------- */
  function salvar(blob, ext) {
    const a = novo('a'), url = URL.createObjectURL(blob); a.href = url; a.download = 'panthera-passarela.' + ext; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  for (const [k, { nome }] of Object.entries(destinos.LISTA)) $('destino').add(new Option(nome, k));
  $('destino').onchange = () => { const d = destinos.LISTA[$('destino').value]; if (d.formato) $('formato').value = d.formato; $('escala-caixa').hidden = !!d.max; $('aviso-destino').textContent = d.recado || ''; mudou(); };
  /* Um GIF na escala k, com um a cada passo quadros. */
  function criar(e, { k, passo, perda }, sinal) {
    const [L, A] = cartao.medidas(e), largura = Math.round(L * k), altura = Math.round(A * k), todos = cartao.quadros(e), quadros = Math.max(2, Math.round(todos / passo));
    return gif.gerar({ largura, altura, quadros, atraso: Math.round(todos * cartao.ATRASO / quadros), mascara: cartao.mascara(e, largura, altura), perda, sinal, desenhar: (c, t) => cartao.pintar(c, t, e), aviso: (v) => { $('andamento').value = v; } });
  }
  let encolheu = false;
  /* Refaz até caber no destino. */
  async function caber(e, d, sinal) {
    const [L, A] = cartao.medidas(e), filmes = [...e.fotos, ...e.itens.map((i) => i.midia)].some((f) => f?.quadros); let p = destinos.comecar(d, L, A, cartao.quadros(e), filmes), blob;
    for (let vez = 0; p && vez < 8; vez++) { if (vez) $('baixar-gif').textContent = 'Ajustando para caber…'; blob = await criar(e, p, sinal); encolheu = p.k * Math.max(L, A) < Math.min(d.lado, Math.max(L, A)) * .75; if (blob.size <= d.max) return blob; p = destinos.apertar(d, p, d.max / blob.size, L, A); }
    return blob;
  }
  const peso = (n) => (n < 1e6 ? Math.ceil(n / 1e3) + ' KB' : (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB');
  /* No WhatsApp, GIF vira foto parada: lá quem vai é o vídeo. */
  const noZap = () => !!destinos.LISTA[$('destino').value].video && /mp4/.test(video.tipo() || ''), nomeGif = () => (noZap() ? 'Baixar para o WhatsApp' : 'Baixar GIF');
  let pronto = null;
  const nomeVideo = () => (video.comSom(atual).length ? 'Baixar vídeo com som' : 'Baixar vídeo');
  function botaoLivre() { $('baixar-gif').disabled = $('baixar-video').disabled = false; $('baixar-video').textContent = nomeVideo(); $('baixar-gif').textContent = nomeGif(); $('andamento').hidden = true; }
  $('baixar-gif').onclick = async () => {
    if (noZap()) return baixarVideo(true);
    if (!fotos.length) { $('aviso-gif').textContent = 'Coloque uma imagem primeiro.'; return; }
    const meu = pedido = new AbortController(), e = estado(), d = destinos.LISTA[$('destino').value];
    $('baixar-gif').disabled = $('baixar-video').disabled = true; $('baixar-gif').textContent = 'Criando o GIF…'; $('andamento').hidden = false; $('andamento').value = 0; $('aviso-gif').textContent = '';
    try {
      const blob = d.max ? await caber(e, d, meu.signal) : await criar(e, { k: +$('escala').value, passo: 1, perda: destinos.LEVE }, meu.signal);
      salvar(blob, 'gif'); $('aviso-gif').textContent = `GIF pronto, com ${peso(blob.size)}.` + (d.max && blob.size > d.max ? ` Não coube em ${peso(d.max)}. Tente um vídeo mais curto, menos imagens ou um fundo mais simples.` : d.max > 2e6 && encolheu && video.tipo() ? ` Para caber em ${peso(d.max)}, a imagem ficou menor. Se quiser mais nitidez, use "Baixar vídeo" ou diminua o tempo de cada imagem.` : !d.max && blob.size > 15e6 ? ' Ficou pesado para as redes. Escolha para onde ele vai, e eu ajusto.' : '') + (d.max ? '' : ' Se for para o WhatsApp, escolha ele em "Onde vai postar": lá o GIF chega parado.');
    } catch (x) { if (x.name !== 'AbortError') $('aviso-gif').textContent = 'O GIF não terminou neste aparelho. Tente a qualidade leve.'; }
    if (pedido === meu) { pedido = null; botaoLivre(); }
  };
  $('baixar-video').hidden = $('duracao-caixa').hidden = $('duracao-caixa').nextElementSibling.hidden = !video.tipo(); $('tempo-video').onchange = () => { $('mandar').hidden = true; };
  $('baixar-video').onclick = () => baixarVideo(false);
  /* No celular, abre a lista de aplicativos já com o vídeo. Precisa de um toque novo, por isso é um botão à parte. */
  $('mandar').onclick = async () => { try { await navigator.share({ files: [pronto] }); } catch (x) { if (x.name !== 'AbortError') $('aviso-gif').textContent = 'Não consegui abrir a lista de aplicativos. O vídeo já foi baixado: envie pela galeria.'; } };
  async function baixarVideo(zap) {
    if (!fotos.length) { $('aviso-gif').textContent = 'Coloque uma imagem ou um vídeo primeiro.'; return; }
    const meu = pedido = new AbortController(), e = estado(), longo = video.comSom(e).some((f) => f.total > video.MAXIMO_SOM);
    $('baixar-gif').disabled = $('baixar-video').disabled = true; $(zap ? 'baixar-gif' : 'baixar-video').textContent = 'Gravando… Deixe esta aba aberta.'; $('mandar').hidden = true; $('andamento').hidden = false; $('andamento').value = 0; $('aviso-gif').textContent = '';
    try {
      const r = await video.gravar(e, (v) => { $('andamento').value = v; }, meu.signal, +$('tempo-video').value, zap);
      salvar(r.blob, r.ext); pronto = new File([r.blob], 'panthera-passarela.' + r.ext, { type: r.blob.type }); $('mandar').hidden = !(matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [pronto] })); $('aviso-gif').textContent = `Vídeo pronto, com ${peso(r.blob.size)}${r.som ? ' e som' : ''}.` + (longo ? ' O som só entra em vídeos de até 10 minutos.' : r.mudos ? (r.som ? ' Um dos vídeos não tinha som.' : ' O seu vídeo não tem som, ou este navegador não conseguiu ler.') : '');
    } catch (x) { if (x.name !== 'AbortError') $('aviso-gif').textContent = 'O vídeo não terminou neste navegador. Tente no Chrome ou no Edge.'; }
    if (pedido === meu) { pedido = null; botaoLivre(); }
  }
  $('baixar-png').onclick = () => {
    const c = novo('canvas'), agora = performance.now(); c.width = tela.width; c.height = tela.height; cartao.pintar(c.getContext('2d'), instante(agora), { ...estado(), inteiro: true }, fixa(agora)); c.toBlob((b) => salvar(b, 'png'), 'image/png');
  };

  /* ---------- início ---------- */
  marcarCena(); trocarCor('#ff1fa8');
  Promise.all([700, 800].map((p) => document.fonts.load(p + ' 20px Inter').catch(() => {}))).then(() => requestAnimationFrame(animar));
})();
