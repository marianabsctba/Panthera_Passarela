/* Recorta a pessoa da foto, tudo neste navegador. O modelo só é carregado no primeiro uso. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { min, max, round, floor, ceil } = Math;
  const PASTA = typeof document !== 'undefined' && document.currentScript ? new URL('../lib/mediapipe/', document.currentScript.src).href : '';
  const prontos = {};
  function abrir(classe, arquivo, opcoes) {
    return prontos[classe] ||= import(PASTA + 'vision_bundle.mjs').then((m) => m[classe].createFromOptions({ wasmLoaderPath: PASTA + 'vision_wasm_internal.js', wasmBinaryPath: PASTA + 'vision_wasm_internal.wasm' },
      { baseOptions: { modelAssetPath: PASTA + arquivo, delegate: 'CPU' }, runningMode: 'IMAGE', ...opcoes })).catch((e) => { delete prontos[classe]; throw e; });
  }
  const carregar = () => abrir('ImageSegmenter', 'selfie_segmenter.tflite', { outputConfidenceMasks: true, outputCategoryMask: false });
  const tela = (l, a) => { const c = document.createElement('canvas'); c.width = l; c.height = a; return c; };

  /* Média em janelas quadradas, em tempo fixo por ponto. */
  function media(v, l, a, r) {
    const h = new Float32Array(l * a), s = new Float32Array(l * a);
    for (let y = 0; y < a; y++) { let t = 0; for (let x = -r; x < l; x++) { if (x + r < l) t += v[y * l + x + r]; if (x - r - 1 >= 0) t -= v[y * l + x - r - 1]; if (x >= 0) h[y * l + x] = t / (min(l - 1, x + r) - max(0, x - r) + 1); } }
    for (let x = 0; x < l; x++) { let t = 0; for (let y = -r; y < a; y++) { if (y + r < a) t += h[(y + r) * l + x]; if (y - r - 1 >= 0) t -= h[(y - r - 1) * l + x]; if (y >= 0) s[y * l + x] = t / (min(a - 1, y + r) - max(0, y - r) + 1); } }
    return s;
  }
  /* Filtro guiado: encosta a borda da máscara nas bordas que existem na foto. */
  function afinar(m, cinza, l, a, r = 6, eps = 4e-4) {
    const vezes = (p, q) => p.map((x, i) => x * q[i]), mi = media(cinza, l, a, r), mm = media(m, l, a, r), cov = media(vezes(cinza, m), l, a, r), vari = media(vezes(cinza, cinza), l, a, r);
    const k = cov.map((x, i) => (x - mi[i] * mm[i]) / (vari[i] - mi[i] ** 2 + eps)), b = mm.map((x, i) => x - k[i] * mi[i]), mk = media(k, l, a, r), mb = media(b, l, a, r);
    return cinza.map((x, i) => min(1, max(0, mk[i] * x + mb[i])));
  }
  /* Preenche os pontos de peso 0 com as cores em volta, da escala menor para a maior. v tem 3 números por ponto. */
  function tapar(v, peso, l, a) {
    if (l < 2 && a < 2) return v; const w = ceil(l / 2), h = ceil(a / 2), s = new Float32Array(w * h * 3), p = new Float32Array(w * h);
    for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) { const i = y * l + x, j = (y >> 1) * w + (x >> 1); p[j] += peso[i]; for (let q = 0; q < 3; q++) s[j * 3 + q] += v[i * 3 + q] * peso[i]; }
    for (let j = 0; j < p.length; j++) if (p[j]) { for (let q = 0; q < 3; q++) s[j * 3 + q] /= p[j]; p[j] = min(1, p[j]); }
    const m = tapar(s, p, w, h), r = new Float32Array(v.length);
    for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) {
      const i = y * l + x, k = peso[i], fx = min(w - 1, max(0, x / 2 - .25)), fy = min(h - 1, max(0, y / 2 - .25)), x0 = floor(fx), y0 = floor(fy), x1 = min(w - 1, x0 + 1), y1 = min(h - 1, y0 + 1), dx = fx - x0, dy = fy - y0;
      for (let q = 0; q < 3; q++) r[i * 3 + q] = k * v[i * 3 + q] + (1 - k) * ((m[(y0 * w + x0) * 3 + q] * (1 - dx) + m[(y0 * w + x1) * 3 + q] * dx) * (1 - dy) + (m[(y1 * w + x0) * 3 + q] * (1 - dx) + m[(y1 * w + x1) * 3 + q] * dx) * dy);
    }
    return r;
  }
  /* A foto sem a pessoa, para o efeito 3D: o lugar dela recebe as cores em volta. */
  function esvaziar(img, m, l, a) {
    const larga = media(m, l, a, max(2, round(max(l, a) * .014))), q = min(1, 360 / max(l, a)), w = max(1, round(l * q)), h = max(1, round(a * q)), t = tela(w, h), c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, w, h);
    const d = c.getImageData(0, 0, w, h), v = new Float32Array(w * h * 3), peso = new Float32Array(w * h), forca = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; forca[i] = min(1, larga[min(a - 1, floor((y + .5) / q)) * l + min(l - 1, floor((x + .5) / q))] * 12); peso[i] = forca[i] < .05 ? 1 : 0; for (let k = 0; k < 3; k++) v[i * 3 + k] = d.data[i * 4 + k]; }
    const r = tapar(v, peso, w, h); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) d.data[i * 4 + k] = r[i * 3 + k]; d.data[i * 4 + 3] = forca[i] * 255; } c.putImageData(d, 0, 0);
    const k = min(1, 1200 / max(img.width, img.height)), f = tela(max(1, round(img.width * k)), max(1, round(img.height * k))), g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, f.width, f.height); g.drawImage(t, 0, 0, f.width, f.height); return f;
  }
  /* Menor retângulo com a pessoa, de 0 a 1. */
  function caixa(m, l, a, corte = .5) {
    let x0 = l, y0 = a, x1 = -1, y1 = -1, n = 0;
    for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) if (m[y * l + x] > corte) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return n < l * a * .01 ? null : { x: x0 / l, y: y0 / a, l: (x1 + 1 - x0) / l, a: (y1 + 1 - y0) / a };
  }

  /* Desce da cabeça até o pescoço e estima os olhos: ficam a cerca de 70% da largura da cabeça abaixo do topo. x e y no centro, l é a largura da cabeça, de 0 a 1. */
  function acharRosto(m, l, a, corte = .5) {
    if (!caixa(m, l, a, corte)) return null;
    let antes = null, topo = 0, maior = 0; const meios = [];
    for (let y = 0; y < a; y++) {
      let bom = null, nota = 0;
      for (let x = 0; x < l; x++) if (m[y * l + x] > corte) { const x0 = x; while (x < l && m[y * l + x] > corte) x++; const n = antes ? min(x, antes[1]) - max(x0, antes[0]) : x - x0; if (n > nota) { nota = n; bom = [x0, x]; } }
      if (!bom) { if (antes && y - topo > a * .03) break; antes = null; meios.length = maior = 0; continue; }
      if (!antes) topo = y; antes = bom; const w = bom[1] - bom[0], h = y - topo;
      if (h > a * .03 && w < maior * .8) break;
      if (h > maior * 1.45 && h > a * .03) break;
      maior = max(maior, w); meios.push((bom[0] + bom[1]) / 2);
    }
    if (!meios.length) return null; const queda = min(meios.length, maior * .7), meio = floor(queda);
    return { x: meios[min(meio, meios.length - 1)] / l, y: (topo + queda) / a, l: maior / l };
  }
  /* Quadrados que cobrem a imagem, do maior ao menor: o detector não enxerga rosto pequeno na foto inteira. */
  function recortes(l, a) {
    const r = [[0, 0, l, a, .5]], m = min(l, a);
    for (const [k, nota] of [[1, .55], [1.7, .65], [2.8, .75]]) { const s = m / k, nx = ceil((l - s) / (s * .6)) + 1, ny = ceil((a - s) / (s * .6)) + 1; if (nx * ny > 60 || (nx * ny === 1 && l === a)) continue; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) r.push([nx > 1 ? (l - s) * x / (nx - 1) : (l - s) / 2, ny > 1 ? (a - s) * y / (ny - 1) : (a - s) / 2, s, s, nota]); }
    return r;
  }
  /* Tira os repetidos e deixa o maior rosto em primeiro. x e y ficam entre os olhos. */
  function juntar(achados) {
    const bons = []; for (const r of [...achados].sort((p, q) => q.nota - p.nota)) if (!bons.some((b) => Math.hypot(b.px - r.px, b.py - r.py) < max(b.olhos, r.olhos))) bons.push(r);
    return bons.sort((p, q) => q.olhos - p.olhos);
  }
  /* Os óculos têm 2,4 vezes a distância entre os olhos e seguem a inclinação da cabeça. */
  async function rostos(img) {
    const d = await abrir('FaceDetector', 'blaze_face_short_range.tflite', { minDetectionConfidence: .5 }), c = tela(1, 1), g = c.getContext('2d'), achados = [];
    for (const [x, y, l, a, minimo] of recortes(img.width, img.height)) {
      const k = min(1, 384 / max(l, a)); c.width = max(1, round(l * k)); c.height = max(1, round(a * k)); g.drawImage(img, x, y, l, a, 0, 0, c.width, c.height);
      for (const { keypoints: [p, q], categories: [{ score }] } of d.detect(c).detections) {
        if (score < minimo) continue; const dx = (q.x - p.x) * l, dy = (q.y - p.y) * a, px = x + (p.x + q.x) / 2 * l, py = y + (p.y + q.y) / 2 * a, olhos = Math.hypot(dx, dy); if (olhos > 4) achados.push({ px, py, olhos, nota: score, giro: Math.atan2(dy, dx) * 180 / Math.PI });
      }
    }
    const l = juntar(achados).slice(0, 9).map((r) => ({ x: r.px / img.width, y: r.py / img.height, l: r.olhos * 2.4 / img.width, giro: r.giro })); if (l.length) return l;
    /* Sem rosto visível, como de costas ou em desenho, estima pela silhueta. */
    const modelo = await carregar(), k = min(1, 512 / max(img.width, img.height)), w = max(1, round(img.width * k)), h = max(1, round(img.height * k)), r = acharRosto(segmentar(modelo, img, { x: 0, y: 0, l: 1, a: 1 }, w, h), w, h);
    return r ? [{ ...r, l: r.l * .9, giro: 0, chute: true }] : [];
  }

  function segmentar(modelo, img, q, l, a) {
    const c = tela(l, a); c.getContext('2d').drawImage(img, q.x * img.width, q.y * img.height, q.l * img.width, q.a * img.height, 0, 0, l, a);
    const r = modelo.segment(c), m = r.confidenceMasks[r.confidenceMasks.length - 1], v = new Float32Array(m.getAsFloat32Array()), w = m.width, h = m.height; r.close();
    if (w === l && h === a) return v;
    const s = new Float32Array(l * a); for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) s[y * l + x] = v[min(h - 1, floor(y * h / a)) * w + min(w - 1, floor(x * w / l))]; return s;
  }

  /* Devolve a pessoa sem fundo, a versão com contorno e onde ela está; null quando não há ninguém. */
  async function recortar(img) {
    const modelo = await carregar(), k = min(1, 900 / max(img.width, img.height)), l = max(1, round(img.width * k)), a = max(1, round(img.height * k));
    const geral = segmentar(modelo, img, { x: 0, y: 0, l: 1, a: 1 }, l, a), achou = caixa(geral, l, a); if (!achou) return null;
    /* Segunda passada só em volta da pessoa: o modelo enxerga mais detalhe. */
    const f = .12, x0 = floor(max(0, achou.x - achou.l * f) * l), y0 = floor(max(0, achou.y - achou.a * f) * a), x1 = ceil(min(1, achou.x + achou.l * (1 + f)) * l), y1 = ceil(min(1, achou.y + achou.a * (1 + f)) * a), pl = x1 - x0, pa = y1 - y0;
    const perto = segmentar(modelo, img, { x: x0 / l, y: y0 / a, l: pl / l, a: pa / a }, pl, pa), m = new Float32Array(l * a); for (let y = 0; y < pa; y++) m.set(perto.subarray(y * pl, (y + 1) * pl), (y + y0) * l + x0);
    const pequena = tela(l, a), pc = pequena.getContext('2d', { willReadFrequently: true }); pc.drawImage(img, 0, 0, l, a); const d = pc.getImageData(0, 0, l, a), cinza = new Float32Array(l * a);
    for (let i = 0; i < cinza.length; i++) cinza[i] = (.3 * d.data[i * 4] + .59 * d.data[i * 4 + 1] + .11 * d.data[i * 4 + 2]) / 255;
    const fina = afinar(m, cinza, l, a), onde = caixa(fina, l, a); if (!onde) return null;
    for (let i = 0; i < fina.length; i++) { const v = min(1, max(0, (fina[i] - .4) / .45)); d.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; }
    pc.putImageData(d, 0, 0);
    const solta = tela(img.width, img.height), sc = solta.getContext('2d'); sc.imageSmoothingQuality = 'high'; sc.drawImage(img, 0, 0); sc.globalCompositeOperation = 'destination-in'; sc.drawImage(pequena, 0, 0, img.width, img.height);
    const branca = tela(img.width, img.height), bc = branca.getContext('2d'); bc.drawImage(solta, 0, 0); bc.globalCompositeOperation = 'source-in'; bc.fillStyle = '#ffffff'; bc.fillRect(0, 0, img.width, img.height);
    const contorno = tela(img.width, img.height), cc = contorno.getContext('2d'), g = max(img.width * onde.l, img.height * onde.a) * .012; for (let i = 0; i < 32; i++) cc.drawImage(branca, Math.cos(i * Math.PI / 16) * g, Math.sin(i * Math.PI / 16) * g); cc.drawImage(solta, 0, 0);
    return { solta: await createImageBitmap(solta), contorno: await createImageBitmap(contorno), fundo: await createImageBitmap(esvaziar(img, fina, l, a)), onde };
  }
  P.recorte = { recortar, rostos, juntar, acharRosto, afinar, caixa, tapar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
