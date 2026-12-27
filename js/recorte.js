/* Recorta a pessoa da foto, tudo neste navegador. O modelo só é carregado no primeiro uso. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, { min, max, round, floor, ceil, abs } = Math;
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
  const detector = () => abrir('FaceDetector', 'blaze_face_short_range.tflite', { minDetectionConfidence: .5 });
  function procurar(d, img, quadrados) {
    const c = tela(1, 1), g = c.getContext('2d'), achados = [];
    for (const [x, y, l, a, minimo] of quadrados) {
      const k = min(1, 384 / max(l, a)); c.width = max(1, round(l * k)); c.height = max(1, round(a * k)); g.drawImage(img, x, y, l, a, 0, 0, c.width, c.height);
      for (const { keypoints: [p, q], categories: [{ score }] } of d.detect(c).detections) {
        if (score < minimo) continue; const dx = (q.x - p.x) * l, dy = (q.y - p.y) * a, px = x + (p.x + q.x) / 2 * l, py = y + (p.y + q.y) / 2 * a, olhos = Math.hypot(dx, dy); if (olhos > 4) achados.push({ px, py, olhos, nota: score, giro: Math.atan2(dy, dx) * 180 / Math.PI });
      }
    }
    return juntar(achados);
  }
  const medida = (r, img) => ({ x: r.px / img.width, y: r.py / img.height, l: r.olhos * 2.4 / img.width, giro: r.giro });
  /* ---------- seguir os rostos em um vídeo ---------- */
  const PROCURA = 12, FALTA = 6;
  const mesmo = (r, p, folga) => Math.hypot(r.px - p.px, r.py - p.py) < p.olhos * folga && r.olhos > p.olhos * .55 && r.olhos < p.olhos * 1.8;
  /* todos(k) procura no quadro inteiro, o que é lento; perto(k, r) olha só em volta de r. Devolve uma lista por rosto, com null onde ele não aparece. */
  async function acompanhar(n, todos, perto, aviso) {
    const pistas = []; let ultima = -PROCURA;
    for (let k = 0; k < n; k++) {
      let perdeu = false; for (const p of pistas) {
        if (p.fim !== k - 1) continue; const a = p.l[k - 1], b = p.l[k - 2] || a, r = perto(k, { ...a, px: 2 * a.px - b.px, py: 2 * a.py - b.py }) || perto(k, a);
        if (r && mesmo(r, a, 1.8) && !pistas.some((o) => o !== p && o.l[k] && mesmo(r, o.l[k], 1))) { p.l[k] = r; p.fim = k; } else perdeu = true;
      }
      if (k - ultima >= PROCURA || (k - ultima >= 3 && (perdeu || pistas.some((p) => p.fim < k && k - p.fim <= PROCURA)))) {
        ultima = k; for (const r of todos(k)) {
          if (pistas.some((p) => p.l[k] && Math.hypot(r.px - p.l[k].px, r.py - p.l[k].py) < max(r.olhos, p.l[k].olhos) * 1.2)) continue;
          /* Quem sumiu há pouco e reaparece por perto é a mesma pessoa. */
          const volta = pistas.filter((p) => p.fim < k && k - p.fim <= PROCURA * 2 && mesmo(r, p.l[p.fim], 2 + (k - p.fim) * .4)).sort((p, q) => Math.hypot(p.l[p.fim].px - r.px, p.l[p.fim].py - r.py) - Math.hypot(q.l[q.fim].px - r.px, q.l[q.fim].py - r.py))[0];
          const p = volta || { l: Array(n).fill(null) }, desde = volta ? volta.fim : -1; if (!volta) pistas.push(p); p.l[k] = r; p.fim = k;
          /* O rosto pode ter entrado antes desta busca: volta no tempo até perdê-lo. */
          for (let j = k - 1; j > desde; j--) { const a = p.l[j + 1], q = perto(j, a); if (!q || !mesmo(q, a, 1.8) || pistas.some((o) => o !== p && o.l[j] && mesmo(q, o.l[j], 1))) break; p.l[j] = q; }
        }
      }
      if (k % 4 === 0) { aviso?.(k / n); await new Promise((r) => setTimeout(r, 0)); }
    }
    return pistas.map((p) => p.l);
  }
  /* Preenche falhas curtas e tira a tremedeira. */
  function alisar(l) {
    const c = l.slice(), campos = ['px', 'py', 'olhos', 'giro']; let antes = -1;
    c.forEach((r, i) => { if (!r) return; if (antes >= 0 && i - antes > 1 && i - antes - 1 <= FALTA) for (let j = antes + 1; j < i; j++) { const k = (j - antes) / (i - antes); c[j] = Object.fromEntries(campos.map((q) => [q, l[antes][q] + (r[q] - l[antes][q]) * k])); } antes = i; });
    const media5 = (i, q, pesos) => { let s = 0, t = 0; const m = (pesos.length - 1) / 2; pesos.forEach((w, j) => { const r = c[i + j - m], par = c[i - j + m]; if (r && par) { s += r[q] * w; t += w; } }); return s / t; };
    return c.map((r, i) => r && { px: media5(i, 'px', [1, 2, 1]), py: media5(i, 'py', [1, 2, 1]), olhos: media5(i, 'olhos', [1, 2, 3, 2, 1]), giro: media5(i, 'giro', [1, 2, 3, 2, 1]) });
  }
  async function seguir(quadros, aviso) {
    const d = await detector(), img = quadros[0], todos = (k) => procurar(d, quadros[k], recortes(img.width, img.height)).slice(0, 9);
    const perto = (k, r) => { const s = min(max(r.olhos * 6.5, 48), max(img.width, img.height)); return procurar(d, quadros[k], [[r.px - s / 2, r.py - s * .42, s, s, .5]]).sort((p, q) => Math.hypot(p.px - r.px, p.py - r.py) - Math.hypot(q.px - r.px, q.py - r.py))[0]; };
    const pistas = await acompanhar(quadros.length, todos, perto, aviso), vistos = (l) => l.filter(Boolean).length, tamanho = (l) => l.reduce((s, r) => s + (r ? r.olhos : 0), 0);
    return pistas.filter((l) => vistos(l) >= max(3, quadros.length * .06)).sort((p, q) => tamanho(q) - tamanho(p)).slice(0, 9).map((l) => alisar(l).map((r) => r && medida(r, img)));
  }
  async function rostos(img) {
    const l = procurar(await detector(), img, recortes(img.width, img.height)).slice(0, 9).map((r) => medida(r, img)); if (l.length) return l;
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

  /* Máscara da pessoa em l por a, já encostada nas bordas da foto; null quando não há ninguém. */
  function mascarar(modelo, img, l, a, raio, rostos = []) {
    const geral = segmentar(modelo, img, { x: 0, y: 0, l: 1, a: 1 }, l, a), achou = caixa(geral, l, a) || (rostos.length ? { x: 0, y: 0, l: 1, a: 1 } : null); if (!achou) return null;
    /* Segunda passada só em volta da pessoa: o modelo enxerga mais detalhe. */
    const f = .12, x0 = floor(max(0, achou.x - achou.l * f) * l), y0 = floor(max(0, achou.y - achou.a * f) * a), x1 = ceil(min(1, achou.x + achou.l * (1 + f)) * l), y1 = ceil(min(1, achou.y + achou.a * (1 + f)) * a), pl = x1 - x0, pa = y1 - y0;
    const perto = segmentar(modelo, img, { x: x0 / l, y: y0 / a, l: pl / l, a: pa / a }, pl, pa), m = new Float32Array(l * a); for (let y = 0; y < pa; y++) m.set(perto.subarray(y * pl, (y + 1) * pl), (y + y0) * l + x0);
    /* Quem está pequeno na cena perde pedaços do corpo: olha de perto cada rosto e soma o que achar. */
    for (const r of rostos) {
      const o = r.l * l / 2.4, rx = floor(max(0, r.x * l - o * 4.5)), ry = floor(max(0, r.y * a - o * 3)), rl = ceil(min(l, r.x * l + o * 4.5)) - rx, ra = ceil(min(a, r.y * a + o * 7)) - ry; if (rl < 8 || ra < 8) continue;
      const v = segmentar(modelo, img, { x: rx / l, y: ry / a, l: rl / l, a: ra / a }, rl, ra), borda = max(1, o * .6);
      for (let y = 0; y < ra; y++) for (let x = 0; x < rl; x++) {
        const lado = min(rx > 0 ? x : borda, rx + rl < l ? rl - 1 - x : borda, ry > 0 ? y : borda, ry + ra < a ? ra - 1 - y : borda), i = (y + ry) * l + x + rx; m[i] = max(m[i], v[y * rl + x] * min(1, lado / borda));
      }
    }
    const pequena = tela(l, a), pc = pequena.getContext('2d', { willReadFrequently: true }); pc.drawImage(img, 0, 0, l, a); const d = pc.getImageData(0, 0, l, a), cinza = new Float32Array(l * a);
    for (let i = 0; i < cinza.length; i++) cinza[i] = (.3 * d.data[i * 4] + .59 * d.data[i * 4 + 1] + .11 * d.data[i * 4 + 2]) / 255;
    return { fina: afinar(m, cinza, l, a, raio), pequena, pc, d };
  }
  /* Deixa só a pessoa, em uma tela de w por h. */
  function soltar(img, { pequena, pc, d }, fina, w, h) {
    for (let i = 0; i < fina.length; i++) { const v = min(1, max(0, (fina[i] - .4) / .45)); d.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; }
    pc.putImageData(d, 0, 0);
    const solta = tela(w, h), sc = solta.getContext('2d'); sc.imageSmoothingQuality = 'high'; sc.drawImage(img, 0, 0, w, h); sc.globalCompositeOperation = 'destination-in'; sc.drawImage(pequena, 0, 0, w, h); return solta;
  }
  /* ---------- a pessoa em um vídeo ---------- */
  /* Tira o pisca-pisca do contorno: mistura com os quadros vizinhos só onde a diferença é pequena. Onde a pessoa se mexeu, vale o quadro atual. O que some em um quadro só e está nos dois vizinhos volta. */
  function firmar(antes, agora, depois) {
    const r = new Float32Array(agora.length); for (let i = 0; i < r.length; i++) { const v = antes && depois ? max(agora[i], min(antes[i], depois[i])) : agora[i]; let s = v * 2, p = 2; for (const o of [antes, depois]) if (o) { const w = max(0, 1 - abs(o[i] - v) / .4); s += o[i] * w; p += w; } r[i] = s / p; } return r;
  }
  const juntarCaixas = (l) => { const c = l.filter(Boolean); if (!c.length) return null; const x = min(...c.map((o) => o.x)), y = min(...c.map((o) => o.y)); return { x, y, l: max(...c.map((o) => o.x + o.l)) - x, a: max(...c.map((o) => o.y + o.a)) - y }; };
  /* Devolve a pessoa em cada quadro, com null onde ela não aparece, e o retângulo que cobre todo o caminho dela. */
  async function recortarVideo(quadros, aviso, trilhas) {
    if (!trilhas) try { trilhas = await seguir(quadros, (v) => aviso?.(v * .5)); } catch { trilhas = []; }
    const modelo = await carregar(), n = quadros.length, img = quadros[0], k = min(1, 480 / max(img.width, img.height)), l = max(1, round(img.width * k)), a = max(1, round(img.height * k));
    const q = min(1, Math.sqrt(100e6 / 4 / n / (img.width * img.height))), w = max(1, round(img.width * q)), h = max(1, round(img.height * q)), soltas = [], ondes = [], ler = (i) => (i < n ? (quadros[i] === quadros[i - 1] ? atual : mascarar(modelo, quadros[i], l, a, 4, trilhas.map((t) => t[i]).filter(Boolean))) : null);
    let antes = null, atual = null, depois = null; try {
      atual = ler(0); for (let i = 0; i < n; i++) {
        depois = ler(i + 1); if (atual) { const f = firmar(antes?.fina, atual.fina, depois?.fina), onde = caixa(f, l, a); ondes.push(onde); soltas.push(onde ? await createImageBitmap(soltar(quadros[i], atual, f, w, h)) : null); } else soltas.push(null);
        antes = atual; atual = depois; aviso?.(.5 + (i + 1) / n / 2); await new Promise((r) => setTimeout(r, 0));
      }
    } catch (e) { for (const s of soltas) s?.close(); throw e; }
    const onde = juntarCaixas(ondes); return onde && { soltas, onde, trilhas };
  }
  /* Devolve a pessoa sem fundo, a versão com contorno e onde ela está; null quando não há ninguém. */
  async function recortar(img) {
    const modelo = await carregar(), k = min(1, 900 / max(img.width, img.height)), l = max(1, round(img.width * k)), a = max(1, round(img.height * k)), m = mascarar(modelo, img, l, a), fina = m?.fina, onde = m && caixa(fina, l, a); if (!onde) return null;
    const solta = soltar(img, m, fina, img.width, img.height);
    const branca = tela(img.width, img.height), bc = branca.getContext('2d'); bc.drawImage(solta, 0, 0); bc.globalCompositeOperation = 'source-in'; bc.fillStyle = '#ffffff'; bc.fillRect(0, 0, img.width, img.height);
    const contorno = tela(img.width, img.height), cc = contorno.getContext('2d'), g = max(img.width * onde.l, img.height * onde.a) * .012; for (let i = 0; i < 32; i++) cc.drawImage(branca, Math.cos(i * Math.PI / 16) * g, Math.sin(i * Math.PI / 16) * g); cc.drawImage(solta, 0, 0);
    return { solta: await createImageBitmap(solta), contorno: await createImageBitmap(contorno), fundo: await createImageBitmap(esvaziar(img, fina, l, a)), onde };
  }
  P.recorte = { recortar, recortarVideo, firmar, juntarCaixas, rostos, seguir, acompanhar, alisar, juntar, acharRosto, afinar, caixa, tapar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
