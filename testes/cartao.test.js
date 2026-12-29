'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/cenas.js');
require('../js/corporativo.js');
require('../js/ciber.js'); require('../js/social.js'); require('../js/pergaminho.js'); require('../js/careta.js'); require('../js/certificado.js'); require('../js/diploma.js'); require('../js/natureza.js'); require('../js/frutas.js'); require('../js/neve.js');
require('../js/letreirao.js'); require('../js/fantasias.js'); require('../js/enfeites.js');
require('../js/cartao.js');
require('../js/temas.js');
const { arrumar, medidas, caixas, corte, vez, quadros } = Panthera.cartao;
const foto = (width, height) => ({ img: { width, height }, zoom: 1, fx: .5, fy: .4 });

test('de 1 a 9 fotos, nenhuma sai da área nem fica sobre outra', () => {
  const tamanhos = [[800, 1000], [1600, 900], [500, 500], [3000, 400], [300, 1600], [900, 1200], [1200, 900], [640, 480], [1000, 1000]];
  for (const formato of ['imagem', 'retrato', 'quadrado', 'stories', 'paisagem']) for (const recorte of ['original', 'retrato', 'quadrada', 'paisagem', 'circulo']) for (let n = 1; n <= 9; n++) {
    const e = { formato, recorte, tamanho: 1, frase: 'oi', modo: 'juntas', fotos: tamanhos.slice(0, n).map((m) => foto(...m)) }, [L, A] = medidas(e), l = caixas(e);
    assert.equal(l.length, n);
    l.forEach((a, i) => {
      assert.ok(a.l > 0 && a.a > 0 && a.x >= 71 && a.y >= 71 && a.x + a.l <= L - 71 && a.y + a.a <= A - 201, `${formato} ${recorte} ${n}`);
      l.slice(i + 1).forEach((b) => assert.ok(a.x + a.l < b.x || b.x + b.l < a.x || a.y + a.a < b.y || b.y + b.a < a.y, `${formato} ${recorte} ${n} sobrepôs`));
    });
  }
});

test('no formato da imagem, o fundo fica só nas bordas', () => {
  for (const m of [[1600, 900], [900, 1600], [1000, 1000], [4000, 1500]]) {
    const e = { formato: 'imagem', recorte: 'original', tamanho: 1, frase: '', modo: 'juntas', fotos: [foto(...m)] }, [L, A] = medidas(e), [b] = caixas(e);
    for (const folga of [b.x, b.y, L - b.x - b.l, A - b.y - b.a]) assert.ok(Math.abs(folga - 72) < 2, m + ' folga ' + folga);
  }
});

test('imagem inteira não perde nada no corte', () => {
  const f = foto(1600, 900), [b] = arrumar([16 / 9], 900, 900), k = corte(f, b);
  assert.ok(k.sobraX < 1e-6 && k.sobraY < 1e-6);
});

test('uma por vez passa por todas e volta à primeira sem salto', () => {
  assert.deepEqual([0, .25, .5, .75].map((t) => vez(4, t).i), [0, 1, 2, 3]);
  const fim = vez(4, .999999); assert.equal(fim.prox, 0); assert.ok(fim.k > .999); assert.equal(vez(4, 0).k, 0);
  assert.equal(quadros({ modo: 'uma', segundos: 2, fotos: Array(4) }), 100); assert.equal(quadros({ modo: 'juntas', fotos: Array(4) }), 36);
});

test('o tempo de cada imagem muda o tamanho do GIF', () => {
  const n = (segundos) => quadros({ modo: 'uma', segundos, fotos: Array(5) }); assert.equal(n(1), 65); assert.equal(n(4), 250); assert.ok(n(.5) < n(1));
});

test('molduras largas não encostam uma na outra nem saem do cartão', () => {
  const { BORDAS } = Panthera.cartao, tamanhos = [[800, 1000], [1600, 900], [500, 500], [900, 1200], [1200, 900]];
  for (const borda of Object.keys(BORDAS)) for (const formato of ['imagem', 'stories', 'paisagem']) for (let n = 1; n <= 5; n++) {
    const e = { formato, borda, recorte: 'original', tamanho: 1, frase: 'oi', modo: 'juntas', fotos: tamanhos.slice(0, n).map((m) => foto(...m)) }, [L, A] = medidas(e), [, , x = 0, c = 0, b = 0] = BORDAS[borda], l = caixas(e).map((k) => [k.x - x, k.y - c, k.x + k.l + x, k.y + k.a + b]);
    l.forEach((p, i) => { assert.ok(p[0] > 60 && p[1] > 60 && p[2] < L - 60 && p[3] < A - 180, borda + formato + n); l.slice(i + 1).forEach((q) => assert.ok(p[2] + 40 < q[0] || q[2] + 40 < p[0] || p[3] + 40 < q[1] || q[3] + 40 < p[1], borda + formato + n)); });
  }
});

test('movimentos fecham o laço e temas usam só o que existe', () => {
  const { mexer, MOVIMENTOS, CHUVAS } = Panthera.enfeites, { BORDAS, EFEITOS, LETRAS } = Panthera.cartao;
  for (const m of Object.keys(MOVIMENTOS)) if (m !== 'carimbar') { const a = mexer(m, 0), b = mexer(m, 1); for (const k of ['dx', 'dy', 'esc', 'alfa']) assert.ok(Math.abs(a[k] - b[k]) < 1e-6, m + k); assert.ok(Math.abs(Math.sin((a.giro - b.giro) / 2)) < 1e-6); }
  for (const [k, x] of Object.entries(Panthera.temas)) assert.ok(Panthera.cenas.LISTA[x.cena] && BORDAS[x.borda] && x.efeito in EFEITOS && x.letra in LETRAS && x.chuva in CHUVAS && x.itens.every((i) => i.mov in MOVIMENTOS), k);
});

test('toda forma de selo pode ser escolhida e tem um modelo', () => {
  const { SELOS, NOMES } = Panthera.enfeites; assert.deepEqual(new Set(Object.keys(NOMES)), new Set(SELOS.map((s) => s[1])));
});

test('todo selo tem uma forma conhecida e mede o próprio texto', () => {
  const { SELOS, lugar } = Panthera.enfeites, c = { measureText: (s) => ({ width: s.length * 20 }) };
  for (const [texto, forma, cor] of SELOS) for (const t of [texto, ' ', 'x'.repeat(60)]) { const p = lugar(c, { tipo: 'selo', texto: t, forma, cor, x: .9, y: .1, tam: 1, giro: 0 }, 1344, 1344); assert.ok(p.m.w > 0 && p.m.h > 0 && Number.isFinite(p.x + p.y), forma); }
});

test('o zoom dramático dá três trancos e volta ao começo', () => {
  const { tranco } = Panthera.cartao; assert.equal(tranco(0), 1); assert.ok(Math.abs(tranco(1) - 1) < 1e-9); assert.ok(tranco(.4) === 1 && tranco(.55) > 1.3 && tranco(.67) > tranco(.55) + .3 && tranco(.85) > tranco(.67) + .5);
});

test('um ponto da foto vai para o lugar certo do cartão', () => {
  const { noCartao } = Panthera.cartao, f = { img: { width: 400, height: 200 }, zoom: 1, fx: .5, fy: .5 }, p = noCartao({}, f, { x: 10, y: 20, l: 100, a: 100 }, .5, .5); assert.ok(Math.abs(p.x - 60) < .6 && Math.abs(p.y - 70) < .6 && Math.abs(p.s - .5) < .01);
});

test('o rosto é achado na cabeça, não nos ombros', () => {
  require('../js/recorte.js'); const l = 200, a = 200, m = new Float32Array(l * a), { acharRosto } = Panthera.recorte;
  for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) if (((x - 120) / 30) ** 2 + ((y - 70) / 40) ** 2 < 1 || (Math.abs(x - 120) < 12 && y > 100 && y < 130) || (y >= 125 && Math.abs(x - 120) < 70)) m[y * l + x] = 1;
  const r = acharRosto(m, l, a); assert.ok(Math.abs(r.x - .6) < .02 && Math.abs(r.y - .35) < .04 && Math.abs(r.l - .3) < .03, JSON.stringify(r)); assert.equal(acharRosto(new Float32Array(l * a), l, a), null);
});

test('antes e depois: mesma moldura para as duas, e a divisória fecha o laço', () => {
  const { divisor, duas } = Panthera.cartao, e = { formato: 'imagem', recorte: 'original', borda: 'metal', tamanho: 1, frase: '', modo: 'antes', segundos: 2, fotos: [foto(1600, 900), foto(900, 1600)] }, [a, b] = caixas(e);
  assert.ok(duas(e) && !duas({ ...e, fotos: [foto(1, 1)] })); assert.deepEqual(a, b); assert.ok(Math.abs(a.l / a.a - 16 / 9) < .01); assert.equal(quadros(e), 50);
  assert.equal(divisor(0), .5); assert.equal(divisor(1), .5); assert.ok(divisor(.25) > .95 && divisor(.75) < .05);
  for (let i = 0; i < 100; i++) assert.ok(Math.abs(divisor(i / 100) - divisor((i + 1) / 100)) < .06);
});

test('no 3D das barras, a pessoa começa e termina atrás', () => {
  const { saida, eh3d } = Panthera.cartao; for (const t of [0, .1, .99, 1]) assert.ok(saida({}, t) < .02); assert.equal(saida({}, .7), 1); assert.ok(!eh3d({ efeito: 'tres' }, foto(1, 1)));
});

test('o lugar da pessoa recebe as cores em volta', () => {
  require('../js/recorte.js'); const l = 40, a = 30, v = new Float32Array(l * a * 3), p = new Float32Array(l * a).fill(1);
  for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) { const i = y * l + x, dentro = x > 12 && x < 28 && y > 8; v.set(dentro ? [255, 0, 0] : [0, 100, 200], i * 3); if (dentro) p[i] = 0; }
  const r = Panthera.recorte.tapar(v, p, l, a); for (let i = 0; i < l * a; i++) assert.ok(r[i * 3] < 1 && Math.abs(r[i * 3 + 1] - 100) < 1 && Math.abs(r[i * 3 + 2] - 200) < 1);
});

test('o contador sobe até o valor e mantém o formato escrito', () => {
  const { contar, subida } = Panthera.enfeites; assert.equal(subida(0), 1); assert.equal(subida(.16), 0); assert.equal(subida(1), 1);
  for (const [texto, meio] of [['10.000 → seguidores', '5.000'], ['+R$ 1.234,50', '+R$ 617,25'], ['98%', '49%'], ['4,8', '2,4'], ['2026', '1013']]) { assert.equal(contar(texto, 1).numero, texto.split(' →')[0]); assert.equal(contar(texto, .5).numero, meio); }
  assert.equal(contar('oi', .5).numero, 'oi'); assert.equal(contar('10.000 → seguidores', 1).legenda, 'seguidores');
});

test('o contador sabe quantos dias faltam', () => {
  const { contar, diasAte } = Panthera.enfeites, hoje = new Date(2026, 11, 26, 23, 50);
  assert.deepEqual(['31/12', '26/12', '25/12', '01/01/2027', '1/1/27', '20/12/2026', '29/02', '31/02', '10/13', 'abc'].map((s) => diasAte(s, hoje)), [5, 0, 364, 6, 6, -6, 430, null, null, null]);
  assert.deepEqual(contar('31/12 → para o Ano Novo', 1, hoje), { cima: 'Faltam', numero: '5', legenda: 'dias para o Ano Novo' }); assert.equal(contar('27/12', 1, hoje).cima, 'Falta'); assert.equal(contar('26/12', 1, hoje).numero, 'É hoje!'); assert.equal(contar('31/12', 0, hoje).numero, '17');
});

test('a data do evento aceita um dia, vários dias ou texto livre', () => {
  const { dataDoEvento } = Panthera.cartao; assert.deepEqual(['15/03', '15/03/2027', '15 a 17/03', 'Em breve', '15/20'].map(dataDoEvento), [['15', 'MAR'], ['15', 'MAR'], ['15 a 17', 'MAR'], ['Em breve', ''], ['15/20', '']]);
});

test('cada rosto conta uma vez, com o maior em primeiro', () => {
  const l = Panthera.recorte.juntar([{ px: 100, py: 100, olhos: 20, nota: .7 }, { px: 104, py: 101, olhos: 22, nota: .9 }, { px: 400, py: 90, olhos: 50, nota: .8 }]); assert.deepEqual(l.map((r) => r.px), [400, 104]);
});

test('os fundos corporativos mudam a cor da frase conforme o tom', () => {
  const { claro, LISTA } = Panthera.cenas; assert.equal(claro('claras'), true); assert.equal(claro('rede'), false); assert.equal(Object.values(LISTA).filter((x) => x[2] === 'Corporativos').length, 5);
});

test('toda piada sorteada cabe nos campos do letreiro', () => {
  const { piadas, enfeites } = Panthera; for (const [forma, l] of Object.entries(piadas)) { assert.ok(enfeites.NOMES[forma], forma); assert.equal(new Set(l).size, l.length); for (const p of l) { const t = p.split('→').map((x) => x.trim()); assert.ok(t.length >= (forma === 'letreiro' ? 1 : 2) && t.length <= 4 && t.every((x) => x && x.length <= 60), p); } }
});

test('a foto muda de lugar sem sair do cartão nem tapar a frase', () => {
  const { caixas, medidas, BORDAS, FORMATOS } = Panthera.cartao, foto = (x) => ({ img: { width: 1500, height: 1000 }, zoom: 1, fx: .5, fy: .5, ...x });
  for (const borda of Object.keys(BORDAS)) for (const formato of Object.keys(FORMATOS)) for (const frase of ['', 'Oi']) for (const [px, py] of [[-1, -1], [1, 1], [-.05, .05]]) {
    const e = { fotos: [foto()], itens: [], modo: 'juntas', formato, recorte: 'original', borda, tamanho: .7, frase }, [L, A] = medidas(e), [o] = caixas(e), [b] = caixas({ ...e, fotos: [foto({ px, py })] }), onde = `${borda} ${formato}`;
    assert.ok(b.l === o.l && b.a === o.a, onde); assert.ok(px < 0 ? b.x < o.x : b.x > o.x, onde); assert.ok(py < 0 ? b.y <= o.y : b.y >= o.y, onde); assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.l <= L && b.y + b.a <= A - (frase ? 100 : 0), onde);
  }
  const e = { fotos: [foto({ px: -1, py: 0 }), foto()], itens: [], modo: 'uma', formato: 'imagem', recorte: 'original', borda: 'fina', tamanho: .6, frase: '' }, [a, b] = caixas(e); assert.deepEqual(a, b);
  const [c, d] = caixas({ ...e, modo: 'juntas' }), [, z] = caixas({ ...e, modo: 'juntas', fotos: [foto(), foto()] }); assert.ok(c.x < 40); assert.deepEqual(d, z);
});

/* Contexto de mentira: anota os números e recusa raio negativo, que quebra o desenho no navegador. */
function caderno(onde) {
  const l = [], grad = { addColorStop() {} }, c = new Proxy({ globalAlpha: 1, measureText: (s) => ({ width: s.length * 20 }) }, { get: (o, k) => (k in o ? o[k] : (...a) => {
    if (k === 'arc') assert.ok(a[2] >= 0, onde); if (k === 'ellipse') assert.ok(a[2] >= 0 && a[3] >= 0, onde); if (k === 'createRadialGradient') assert.ok(a[2] >= 0 && a[5] >= 0, onde); if (k === 'roundRect') assert.ok([a[4]].flat().every((r) => r >= 0), onde);
    for (const x of a) if (typeof x === 'number') { assert.ok(Number.isFinite(x), onde); l.push(x); } return /Gradient/.test(k) ? grad : undefined;
  }), set: (o, k, v) => { o[k] = v; return true; } }); return { c, l };
}
test('o pacote ciber se desenha em todo o laço, até com texto vazio', () => {
  const { FORMAS, janela, fila } = Panthera.ciber, { SELOS } = Panthera.enfeites, { LISTA, tons } = Panthera.cenas, cor = tons('#ff1fa8'), b = { x: 80, y: 120, l: 500, a: 400 };
  for (let k = 0; k <= 200; k++) {
    const t = k / 200;
    for (const [f, d] of Object.entries(FORMAS)) for (const texto of k % 20 ? [SELOS.find((s) => s[1] === f)[0]] : [SELOS.find((s) => s[1] === f)[0], '', ' → ', 'x'.repeat(90)]) { const { c, l } = caderno(`${f} em ${t}`), i = { texto, forma: f, cor: '#ff2d3f' }; d.pintar(c, i, d.medir(c, i), t); if (texto) assert.ok(l.length > 3, f); }
    for (const s of ['linux', 'windows', 'mac']) for (const largura of [500, 130]) { const { c, l } = caderno(`${s} em ${t}`); janela(c, s, { ...b, l: largura }, 60, 60, largura + 40, 560, t, cor); assert.ok(l.length > 10); }
    for (const s of ['registros', 'janelas', 'pinguins']) { const { c, l } = caderno(`${s} em ${t}`); LISTA[s][1](c, 1200, 900, t, cor); assert.ok(l.length > 10); }
    fila(caderno('fila').c, 1200, 900, t, cor);
  }
});

test('conversa, conquista e carta se desenham em todo o laço', () => {
  const { FORMAS, carta, reflexo, poder, BARALHO } = Panthera.social, cor = Panthera.cenas.tons('#e8a51c'), b = { x: 80, y: 160, l: 700, a: 500 };
  for (let k = 0; k <= 200; k++) { const t = k / 200; for (const [f, d] of Object.entries(FORMAS)) for (const texto of ['A → B → C → D', '', ' → ', 'x'.repeat(90)]) { const { c } = caderno(`${f} em ${t}`), i = { texto, forma: f, cor: '#ff2d3f' }; d.pintar(c, i, d.medir(c, i), t); } for (const l of [700, 160]) { const { c } = caderno(`carta em ${t}`); carta(c, { ...b, l }, 54, 64, l + 52, 846, t, cor, { poder2: '', frase: k % 2 ? '' : 'Oi' }); reflexo(c, 54, 64, l + 52, 846, t); } }
  assert.deepEqual(poder('Café 99'), { nome: 'Café', valor: 99 }); assert.deepEqual(poder('Sem número'), { nome: 'Sem número', valor: null }); for (const p of BARALHO.poder) assert.ok(poder(p).valor !== null, p);
});

test('os flocos têm seis pontas e caem sem salto no fim do laço', () => {
  const { MODELOS, floco, noite, dia, naFrente } = Panthera.neve, cor = Panthera.cenas.tons('#1f7bff'); for (const m of MODELOS) { const { c, l } = caderno('floco'); floco(c, m, '#ffffff'); assert.ok(l.length > 60); }
  assert.equal(Panthera.cenas.claro('flocos'), true); assert.equal(Panthera.cenas.claro('nevando'), false);
  const antes = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => caderno('molde').c }) };
  try {
    for (const pintar of [noite, dia, naFrente]) {
      /* Lugar de cada floco visível: no fim do laço, tem de ser o mesmo do começo. */
      const onde = (t) => { const l = [], { c } = caderno('neve'); const e = new Proxy(c, { get: (o, k) => (k === 'translate' || k === 'arc' ? (x, y) => { if (y > 0 && y < 900) l.push(`${Math.round(x)},${Math.round(y)}`); } : o[k]), set: (o, k, v) => { o[k] = v; return true; } }); pintar(e, 1200, 900, t, cor); return l.sort(); };
      const a = onde(0); assert.ok(a.length > 20); assert.deepEqual(onde(1), a);
    }
  } finally { globalThis.document = antes; }
});

test('as frutas se desenham nas duas poses e a dança fecha o laço', () => {
  const { FRUTAS, passo } = Panthera.frutas, { LISTA, claro } = Panthera.cenas; assert.equal(Object.keys(FRUTAS).length, 8);
  for (const [k, f] of Object.entries(FRUTAS)) { assert.equal(LISTA[k][2], 'Frutas'); assert.ok(claro(k)); for (const pose of [0, 1]) { const { c, l } = caderno(k); f.pintar(c, pose); assert.ok(l.length > 40, k); } for (const q of [0, .3]) { const a = passo(f.danca, 0, q), b = passo(f.danca, 1, q); for (const n of Object.keys(a)) assert.ok(Math.abs(a[n] - b[n]) < 1e-9, k + n); } }
});

test('o pergaminho abre, fecha e se desenha em todo o laço', () => {
  const { FORMAS, aberto, moldura, prender, fechar, envelhecer } = Panthera.pergaminho, f = FORMAS.pergaminho; assert.equal(aberto(0), 1); assert.equal(aberto(1), 1); assert.equal(aberto(.21), 0); assert.equal(aberto(.21, true), 1);
  for (let k = 0; k <= 200; k++) {
    const t = k / 200; assert.ok(aberto(t) >= 0 && aberto(t) <= 1);
    for (const borda of ['pergaminho', 'pergaminholado']) for (const l of [900, 90]) { const { c } = caderno(`${borda} em ${t}`), b = { x: 120, y: 120, l, a: 500 }; moldura(c, borda, b, t); prender(c, borda, b, t, false, true); envelhecer(c, b, t); fechar(c, borda, b, t); }
    for (const texto of ['A → B → C → D', '', ' → ', 'x'.repeat(60)]) for (const alto of [undefined, 300, 2400]) { const { c } = caderno(`tira em ${t}`), i = { texto, forma: 'pergaminho', cor: '#a3182c', alto }; f.pintar(c, i, f.medir(c, i), t); }
  }
});

test('o pergaminho encosta na lateral, dentro do cartão e na altura da imagem', () => {
  const { enfeites } = Panthera, { c } = caderno('lateral');
  for (const [L, A, b] of [[1344, 944, { x: 72, y: 72, l: 1200, a: 800 }], [1080, 1920, { x: 72, y: 400, l: 936, a: 1100 }], [700, 1344, { x: 72, y: 72, l: 556, a: 1200 }]]) for (const encaixa of ['direita', 'esquerda']) {
    const i = { tipo: 'selo', forma: 'pergaminho', texto: 'A → B', cor: '#a3182c', tam: 1, giro: 0, encaixa }; for (let k = 0; k < 3; k++) enfeites.encaixar(c, i, b, L, A); const { m, s, x } = enfeites.lugar(c, i, L, A), w = m.w * s;
    assert.ok(encaixa === 'direita' ? x > L / 2 : x < L / 2); assert.ok(x - w / 2 >= 0 && x + w / 2 <= L); assert.ok(w <= b.l * .43); assert.ok(Math.abs(m.h * s - b.a) < 3, `${m.h * s} e ${b.a}`);
  }
});

test('o certificado se desenha em todo estilo, selo e brilho', () => {
  const { ESTILOS, SELOS, SIMBOLOS, LUGARES, BRILHOS, pintar, porCima, textos, lista } = Panthera.certificado, cor = Panthera.cenas.tons('#1f5fbf'), nomes = [Object.keys(ESTILOS), Object.keys(SELOS), Object.keys(SIMBOLOS), Object.keys(LUGARES), Object.keys(BRILHOS)];
  const casos = [null, { curso: 'Redes' }, { nome: 'Ana', curso: 'x'.repeat(70), detalhe: 'y'.repeat(80), temas: 'a,b,c,d,e,f' }];
  for (let k = 0; k <= 200; k += 2) for (let n = 0; n < 16; n++) for (const l of [900, 160]) {
    const [estilo, selo, simbolo, lugar, brilho] = nomes.map((q) => q[(n + k) % q.length]), d = { estilo, selo, simbolo, lugar, brilho, titulo: n % 3 ? 'Oi' : '', seloTexto: ['', 'Oi', 'x'.repeat(24)][n % 3], cor: '#d9a520', tam: 1.8 }, b = { x: 90, y: 160, l, a: 500 }, { c } = caderno(`${estilo} ${selo} em ${k / 200}`);
    pintar(c, b, 60, 60, l + 60, 900, k / 200, cor, d, casos[n % 3]); porCima(c, b, 60, 60, l + 60, 900, k / 200, d);
  }
  assert.equal(textos(null).curso, 'Nome do curso'); assert.equal(textos({ curso: 'Redes' }).nome, ''); assert.equal(textos({}).curso, ''); assert.deepEqual(lista('a, b;; c '), ['a', 'b', 'c']);
});

test('os certificados engraçados têm estilo, fundo e textos que cabem', () => {
  const { FILMES, PIADAS, lista, desenho } = Panthera.diploma, { ESTILOS, SIMBOLOS } = Panthera.certificado, limites = { titulo: 40, curso: 70, detalhe: 80, temas: 120, seloTexto: 24 }, vistos = new Set();
  for (const k of Object.keys(PIADAS)) { assert.ok(k === 'ciber' || Panthera.cenas.LISTA[FILMES[k][5]], k); assert.ok(lista(k).length >= 3, k); for (const x of lista(k)) { assert.ok(ESTILOS[x.estilo] && SIMBOLOS[x.simbolo], x.curso); assert.ok(!vistos.has(x.curso), x.curso); vistos.add(x.curso); for (const [q, n] of Object.entries(limites)) assert.ok(x[q] && x[q].length <= n, `${q}: ${x[q]}`); } desenho(caderno(k).c, 1400, 900, k); }
  assert.deepEqual(Object.keys(FILMES).filter((k) => !PIADAS[k]), []);
});

test('a careta pulsa sem sumir e volta ao começo', () => {
  const { pulso, NOMES } = Panthera.careta; assert.equal(pulso(0), 1); assert.ok(Math.abs(pulso(1) - 1) < 1e-9); for (let k = 0; k <= 36; k++) assert.ok(pulso(k / 36) > .3 && pulso(k / 36) <= 1); assert.equal(new Set(Object.values(NOMES).map((x) => x[1])).size, Object.keys(NOMES).length);
});

test('as fantasias se desenham em todo o laço e emendam o fim no começo', () => {
  const { NOMES, pintar } = Panthera.fantasias; assert.equal(Object.keys(NOMES).length, 19);
  for (const nome of Object.keys(NOMES)) {
    const riscar = (t) => { const l = [], grad = { addColorStop() {} }, c = new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : /Gradient/.test(k) ? (...a) => { if (k === 'createRadialGradient') assert.ok(a[2] >= 0 && a[5] >= 0, `${nome}: raio negativo em ${t}`); l.push(...a); return grad; } : (...a) => { if (k === 'arc') assert.ok(a[2] >= 0, `${nome}: raio negativo em ${t}`); if (k === 'ellipse') assert.ok(a[2] >= 0 && a[3] >= 0, `${nome}: raio negativo em ${t}`); l.push(...a.filter((x) => typeof x === 'number')); }), set: (o, k, v) => { o[k] = v; return true; } }); pintar(c, nome, t); return l; };
    for (let k = 0; k <= 200; k++) { const l = riscar(k / 200); assert.ok(l.length > 100 && l.every(Number.isFinite), `${nome} em ${k}`); }
  }
});
