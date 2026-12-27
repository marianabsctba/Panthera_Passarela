/* Caretas: deformam a foto ou o quadro do vídeo na placa de vídeo, em cima dos rostos. Tudo pulsa e fecha o laço em t = 1; t = 0 mostra a careta no máximo. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, TAU = Math.PI * 2;
  /* [nome, número no desenho, se precisa de rosto] */
  const NOMES = {
    olhao: ['👀 Olhão', 1, true], bocao: ['👄 Bocão', 2, true], narigao: ['👃 Narigão', 3, true], cabecao: ['🎈 Cabeção', 4, true], bochecha: ['🐹 Bochechão', 5, true], et: ['👽 Cabeça de ET', 6, true], comprida: ['🐴 Cara comprida', 7, true],
    amassada: ['🥞 Cara amassada', 8, true], redemoinho: ['🌀 Redemoinho', 9, true], sorrisao: ['😁 Sorrisão', 10, true], derretendo: ['🫠 Derretendo', 11, false], gelatina: ['🍮 Gelatina', 12, false], espelho: ['🪞 Espelho de parque', 13, false], ondas: ['📺 Sinal ruim', 14, false]
  };
  const ROSTOS = 9, PADRAO = { x: .5, y: .42, l: .42, giro: 0 };
  /* Medidas do rosto: a origem fica entre os olhos, que estão em -81 e 81; a boca, em 168; o queixo, em 310. */
  const FRAG = `precision highp float; varying vec2 v; uniform sampler2D img; uniform vec2 lado; uniform int tipo, n; uniform float k, t; uniform vec4 r[${ROSTOS}];
    vec2 lupa(vec2 q, vec2 c, vec2 raio, float s){ vec2 d = q - c; float m = length(d / raio); if (m >= 1.) return q; float w = 1. - m * m; return c + d * (1. - s * w * w); }
    float some(vec2 q, vec2 c, vec2 raio){ float m = length((q - c) / raio); return m < 1. ? (1. - m * m) * (1. - m * m) : 0.; }
    vec2 rosto(vec2 q){
      if (tipo == 1) { q = lupa(q, vec2(-88., 0.), vec2(135.), .78 * k); return lupa(q, vec2(88., 0.), vec2(135.), .78 * k); }
      if (tipo == 2) return lupa(q, vec2(0., 172.), vec2(210., 135.), .7 * k);
      if (tipo == 3) return lupa(q, vec2(0., 78.), vec2(170., 165.), .8 * k);
      if (tipo == 4) return lupa(q, vec2(0., 20.), vec2(560., 600.), .5 * k);
      if (tipo == 5) { q = lupa(q, vec2(-125., 120.), vec2(215.), .7 * k); return lupa(q, vec2(125., 120.), vec2(215.), .7 * k); }
      if (tipo == 6) { q = lupa(q, vec2(0., -70.), vec2(360., 300.), .55 * k); q = lupa(q, vec2(-85., 0.), vec2(100.), .35 * k); q = lupa(q, vec2(85., 0.), vec2(100.), .35 * k); q.x *= 1. + 1.1 * k * some(q, vec2(0., 250.), vec2(420., 260.)); return q; }
      if (tipo == 7) { float w = some(q, vec2(0., 60.), vec2(620., 720.)); q.y = 60. + (q.y - 60.) * (1. - .5 * k * w); q.x *= 1. + .45 * k * w; return q; }
      if (tipo == 8) { float w = some(q, vec2(0., 60.), vec2(620., 620.)); q.y = 60. + (q.y - 60.) * (1. + .75 * k * w); q.x *= 1. - .42 * k * w; return q; }
      if (tipo == 9) { vec2 d = q - vec2(0., 60.); float m = length(d) / 400.; if (m < 1.) { float a = 3.4 * k * (1. - m) * (1. - m); d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; } return d + vec2(0., 60.); }
      if (tipo == 10) { q = lupa(q, vec2(0., 165.), vec2(260., 120.), .45 * k); q.y += 95. * k * some(q, vec2(0., 175.), vec2(290., 190.)) * pow(min(abs(q.x) / 130., 1.4), 2.); return q; }
      return q;
    }
    void main(){
      vec2 p = v * lado; float T = t * ${TAU};
      if (tipo <= 10) { for (int i = 0; i < ${ROSTOS}; i++) { if (i >= n) break; float c = cos(r[i].w), s = sin(r[i].w); vec2 d = (p - r[i].xy) / r[i].z; if (length(d) > 800.) continue; vec2 q = rosto(vec2(c * d.x + s * d.y, c * d.y - s * d.x)); p = r[i].xy + r[i].z * vec2(c * q.x - s * q.y, s * q.x + c * q.y); } }
      else { vec2 u = p / lado.y; float larg = lado.x / lado.y;
        if (tipo == 11) { float x = u.x * 9.; float g = .55 + .25 * sin(x * 1.7 + 1.) + .2 * sin(x * 3.1 + 4.) + .15 * sin(x * 6.3); u.y -= k * .34 * max(g, .06) * smoothstep(.12, 1., u.y); u.x += k * .012 * sin(u.y * 16. + T); }
        if (tipo == 12) { u.x += k * .035 * sin(u.y * 7. + T * 2.) * smoothstep(1.05, .2, u.y); u.y += k * .022 * sin(u.x * 8. - T * 2.); }
        if (tipo == 13) { u.x = larg * .5 + (u.x - larg * .5) * (1. + .55 * k * sin(u.y * 8.5 + T)); u.y += k * .05 * sin(u.y * 13. - T); }
        if (tipo == 14) { float f = floor(u.y * 34.); u.x += k * (.03 * sin(f * 1.9 + T * 2.) + .05 * pow(max(0., sin(f * .37 - T)), 12.)); }
        p = u * lado.y; }
      /* Fora da imagem, ela continua espelhada, sem borrão na beirada. */
      gl_FragColor = texture2D(img, 1. - abs(1. - mod(p / lado, 2.)));
    }`;
  const VERT = 'attribute vec2 a; varying vec2 v; void main(){ v = vec2((a.x + 1.) / 2., (1. - a.y) / 2.); gl_Position = vec4(a, 0., 1.); }';
  let gl, tela, onde, falhou = false, folhas = new Map();
  function montar() {
    const parte = (tipo, texto) => { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    folhas = new Map(); const p = gl.createProgram(); gl.attachShader(p, parte(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, parte(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    onde = Object.fromEntries(['lado', 'tipo', 'n', 'k', 't', 'r'].map((x) => [x, gl.getUniformLocation(p, x)])); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  function ligar() {
    if (gl || falhou) return !falhou;
    try { tela = document.createElement('canvas'); gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) throw new Error('sem WebGL'); montar(); tela.addEventListener('webglcontextlost', (e) => e.preventDefault()); tela.addEventListener('webglcontextrestored', montar); } catch (x) { console.warn(x.message); falhou = true; gl = null; }
    return !falhou;
  }
  /* As fotos ficam guardadas na placa; quadros de vídeo passam e saem. */
  function folha(img) {
    let f = folhas.get(img); if (f) { folhas.delete(img); folhas.set(img, f); gl.bindTexture(gl.TEXTURE_2D, f); return; }
    if (folhas.size >= 6) { const [velha, x] = folhas.entries().next().value; gl.deleteTexture(x); folhas.delete(velha); }
    f = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, f); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); folhas.set(img, f);
  }
  /* A careta vai e volta, sem nunca sumir de vez. */
  const pulso = (t, inteiro) => (inteiro ? 1 : .66 + .34 * Math.cos(TAU * t * 2));
  /* rostos vêm em partes da imagem, como os dos óculos. Devolve uma tela nova, ou a própria imagem quando não dá. */
  function pintar(img, nome, rostos, t, forca = 1, inteiro = false) {
    const x = NOMES[nome]; if (!x || !img || !ligar() || gl.isContextLost()) return img; const l = x[2] ? rostos.filter(Boolean).slice(0, ROSTOS) : []; if (x[2] && !l.length) return img;
    try {
      const e = Math.min(1, 1500 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * e)), h = Math.max(1, Math.round(img.height * e)); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
      gl.viewport(0, 0, w, h); folha(img); gl.uniform2f(onde.lado, img.width, img.height); gl.uniform1i(onde.tipo, x[1]); gl.uniform1i(onde.n, l.length); gl.uniform1f(onde.k, forca * pulso(t, inteiro)); gl.uniform1f(onde.t, t);
      const r = new Float32Array(ROSTOS * 4); l.forEach((q, i) => r.set([q.x * img.width, q.y * img.height, q.l * img.width / 392, q.giro * Math.PI / 180], i * 4)); gl.uniform4fv(onde.r, r); gl.drawArrays(gl.TRIANGLES, 0, 3); return tela;
    } catch (erro) { console.warn(erro.message); return img; }
  }
  P.careta = { NOMES, PADRAO, pulso, pintar, pronta: ligar };
})(typeof globalThis !== 'undefined' ? globalThis : this);
