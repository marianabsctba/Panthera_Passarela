/* Matérias da mistura: tinta, amoeba transparente e gloss, com glitter que anda junto. Calculado ponto a ponto na placa de vídeo (WebGL). Tudo fecha o laço em t = 1. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {}, G = 96, ALCANCE = 8, { min, max, round, exp, abs, hypot } = Math;
  const MATERIAS = { amoeba: 'Amoeba', gloss: 'Gloss', tinta: 'Tinta' };

  /* Aqui o y cresce para baixo, como no mapa. p: ponto com o centro em 0 e o menor lado valendo 1; m: de onde a matéria daquele ponto veio. */
  const FONTE = `precision highp float; uniform vec2 r; uniform float t, materia, vidro, brilho, alcance; uniform sampler2D mapa, toque; uniform vec3 c0, c1, c2;
  #define TAU 6.2831853
  const float G=96.;
  vec3 h3(vec2 q){vec3 p=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  vec2 solta(vec4 a){return ((a.rb*255.*256.+a.ga*255.)/65535.*2.-1.)*alcance;}
  /* Leitura macia do mapa, em 16 casas, já com a inclinação nos dois sentidos: sem ela, o brilho mostraria os quadradinhos. */
  void ler(sampler2D s,vec2 u,out vec2 v,out vec2 dx,out vec2 dy){vec2 g=clamp(u,0.,1.)*(G-1.),i=min(floor(g),G-2.),f=g-i,o=1.-f;vec2 a[4],b[4];
    a[0]=o*o*o/6.;a[1]=(4.-6.*f*f+3.*f*f*f)/6.;a[2]=(4.-6.*o*o+3.*o*o*o)/6.;a[3]=f*f*f/6.;b[0]=-o*o*.5;b[1]=-2.*f+1.5*f*f;b[2]=2.*o-1.5*o*o;b[3]=f*f*.5;
    v=dx=dy=vec2(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 k=solta(texture2D(s,(clamp(i+vec2(x,y)-1.,0.,G-1.)+.5)/G));v+=k*a[x].x*a[y].y;dx+=k*b[x].x*a[y].y;dy+=k*a[x].x*b[y].y;}}
  float campo(vec2 m){float T=t*TAU;return m.x*.55+m.y*.75+.13*sin(TAU*(m.y*.8-m.x*.35)+T)+.07*sin(TAU*(m.x*1.5+m.y*.5)-T)+t;}
  vec3 tom(float i){i=mod(i,3.);return i<.5?c0:i<1.5?c1:i<2.5?c2:c0;}
  vec3 roda(float k){float p=fract(k)*3.,i=floor(p);return mix(tom(i),tom(i+1.),smoothstep(0.,1.,(p-i-.22)/.56));}
  /* Altura da matéria: a amoeba tem dobras largas; no gloss, cada cor é um cordão estufado. */
  float altura(vec2 m){float k=campo(m);if(materia>1.5){float s=abs(fract(k*3.)*2.-1.);return .075*(1.-s*s*s*s);}
    return .055*cos(TAU*k*2.)+.022*sin(TAU*(m.x*1.7-m.y*.9)+TAU*t)+.016*sin(TAU*(m.y*2.6+m.x*.8)-TAU*t);}
  float caixa(vec2 v,vec2 c,vec2 b,float e){vec2 d=abs(v-c)-b;return smoothstep(e,-e,max(d.x,d.y));}
  /* Grãos presos na matéria: a posição estica com ela, mas o tamanho e a forma não. */
  vec4 graos(vec2 m,mat2 inv,vec2 n,float casas,float tam,float quanto){vec2 q=m*casas,i=floor(q);vec4 s=vec4(0.);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y);vec3 a=h3(g+417.),b=h3(g+891.);if(b.x>quanto)continue;
      vec2 d=abs(inv*((g+.15+.7*a.xy-q)/casas));float w=tam*(.55+.75*a.z),f=max(d.x*.866+d.y*.5,d.y),k=smoothstep(w,w-1.3/min(r.x,r.y)-w*.12,f);
      float luz=pow(.5+.5*cos(TAU*(t*(1.+floor(b.y*2.))+b.z)+dot(n,b.xy*2.-1.)*9.),7.);
      vec3 c=b.y<.22?vec3(1.):b.y<.45?vec3(1.,.84,.5):.62+.38*cos(TAU*(b.z+vec3(0.,.33,.67)));
      s=max(s,vec4(mix(c*.86,vec3(1.),luz)*k,k*(.42+.58*luz)));}
    return s;}
  void main(){
    vec2 s=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/r,px=r/min(r.x,r.y),p=(s-.5)*px,d,dx,dy,h,hx,hy;
    ler(mapa,s,d,dx,dy);dx*=(G-1.)/px.x;dy*=(G-1.)/px.y;vec2 m=p+d+vec2(.5,.625);mat2 J=mat2(1.+dx.x,dx.y,dy.x,1.+dy.y);
    ler(toque,s,h,hx,hy);float mole=h.x/alcance*4.;vec2 aperto=vec2(hx.x*(G-1.)/px.x,hy.x*(G-1.)/px.y)/alcance*4.;
    float k=campo(m),e=.003,H=altura(m);vec2 gm=vec2(altura(m+vec2(e,0.))-H,altura(m+vec2(0.,e))-H)/e,gk=vec2(campo(m+vec2(e,0.))-k,campo(m+vec2(0.,e))-k)/e;
    /* A inclinação passa para a tela, com limite: matéria muito esticada não pode virar um paredão. */
    vec2 g=vec2(dot(J[0],gm),dot(J[1],gm));g/=1.+.55*length(g);gk=vec2(dot(J[0],gk),dot(J[1],gk));if(materia>1.5){float q=fract(k*3.),l=length(gk)*3./min(r.x,r.y);g*=smoothstep(l*.5,l*4.+.02,min(q,1.-q));}g+=aperto*.2/(1.+.2*length(aperto));
    vec2 v=-g;vec3 n=normalize(vec3(v,1.));float borda=1.-n.z,grosso=clamp(.62+H*4.5+mole*.12,.34,1.3);
    float det=J[0].x*J[1].y-J[1].x*J[0].y;det=abs(det)<.12?(det<0.?-.12:.12):det;mat2 inv=mat2(J[1].y,-J[0].y,-J[1].x,J[0].x)/det;
    vec3 c;float reflexo=1.;
    if(materia<.5){c=roda(k);reflexo=0.;}
    else if(materia<1.5){
      /* Gel: a luz atravessa, bate no fundo claro e volta tingida. Onde é fino, quase some. */
      vec2 z=p+v*.16*grosso;float ondas=.5+.5*sin(TAU*(z.x*1.1+z.y*1.5)+2.2*sin(TAU*z.y*.9+TAU*t)),veu=pow(.5+.5*sin(TAU*(z.x*2.3-z.y*1.2)+1.8*sin(TAU*z.x*1.3-TAU*t)),5.);
      vec3 fundo=mix(vec3(.93,.95,.98),vec3(1.),ondas)+veu*.1*vidro,pigmento=roda(k+dot(v,vec2(.05)));
      float carga=mix(3.4,.95,vidro)*grosso;vec3 fino=fundo*exp(-(1.02-pigmento)*carga*1.25);c=mix(fino,pigmento*(.86+.2*grosso),(1.-vidro)*.72);
      /* Bolhinhas de ar presas lá dentro. */
      vec2 q=(m+v*.05)*7.,i=floor(q);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=i+vec2(x,y);vec3 a=h3(o+233.),b=h3(o+77.);if(b.x>.5)continue;vec2 l=inv*((o+.2+.6*a.xy-q)/7.);float w=.006+.017*a.z*a.z,f=length(l)/w;if(f>1.)continue;
        float anel=smoothstep(.55,.95,f)*smoothstep(1.,.9,f);c=mix(c,c*c*.9,anel*.5);c+=(smoothstep(.45,0.,length(l/w+vec2(.36,.4)))*.85+smoothstep(1.,.2,length(l/w-vec2(.3,.34)))*.16)*(.35+.5*vidro);}
      c+=pigmento*pow(clamp(dot(n.xy,vec2(.55,.65))+.12,0.,1.),1.5)*.5;
    }else{
      /* Gloss: cada cordão guarda a cor pura, com uma linha fina entre eles. */
      float u=k*3.,q=fract(u),i=floor(u),l=max(length(gk)*3./min(r.x,r.y),.002);vec3 a=tom(i),b=tom(i+(q>.5?1.:-1.)),vale=mix(a,b,.5);float perto=min(q,1.-q);
      a=mix(a*a*1.02,a,.35+.65*mix(1.,.45,vidro));c=mix(vale,a,smoothstep(0.,l*1.2,perto));c*=mix(.8,1.,smoothstep(0.,.16+l,perto));c=mix(c,vec3(1.),vidro*.32*smoothstep(.1,.5,perto));
    }
    if(brilho>0.){float q=.2+.75*brilho;vec4 baixo=graos(m-J*v*.06+3.7,inv,v,32.,.0085,q*.75),cima=graos(m,inv,v,66.,.0044,q);c=mix(c,mix(baixo.rgb/max(baixo.a,.01),c,.35)*1.04,clamp(baixo.a,0.,1.)*.8);c=mix(c,min(cima.rgb/max(cima.a,.01),1.),clamp(cima.a,0.,1.));}
    if(reflexo>0.){
      /* Janela de luz em cima, faixa embaixo e contorno claro: é o que dá cara de molhado. */
      vec2 w=v+p*.16;float luz=caixa(w,vec2(-.3,-.34),vec2(.1,.13),.035)*.92+caixa(w,vec2(-.3,-.34),vec2(.3),.26)*.2+caixa(w,vec2(.34,.36),vec2(.16,.035),.04)*.45;
      c=mix(c,vec3(1.),clamp(luz*(materia>1.5?1.:.92)+borda*borda*2.2,0.,.96));c*=1.-.16*smoothstep(.0,.55,dot(n.xy,vec2(.6,.7)))*(1.-vidro*.6);c*=mix(vec3(1.),.55+.45*roda(k),clamp(-mole*.45,0.,.6));
    }
    gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

  /* ---------- a pele: afunda com o dedo e balança quando solta ---------- */
  function pele() { return { h: new Float32Array(G * G), v: new Float32Array(G * G), viva: false }; }
  /* Um passo da mola. dedo: [x, y] de 0 a 1, ou null. */
  function balancar(o, dedo, L, A, raio = .12) {
    if (!dedo && !o.viva) return o; const { h, v } = o, lado = min(L, A), px = L / lado, py = A / lado, n = G - 1, ax = .24 / px / px, ay = .24 / py / py; let maior = 0;
    if (dedo) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const d = ((i / n - dedo[0]) * px) ** 2 + ((j / n - dedo[1]) * py) ** 2; if (d > raio * raio * 5) continue; const k = j * G + i, f = exp(-d / raio / raio); v[k] += (-1.05 * f - h[k]) * .16 * f; }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i, c = h[k]; v[k] = (v[k] + ((i ? h[k - 1] : c) + (i < n ? h[k + 1] : c) - 2 * c) * ax + ((j ? h[k - G] : c) + (j < n ? h[k + G] : c) - 2 * c) * ay - c * .022) * .955; }
    for (let k = 0; k < h.length; k++) { h[k] = max(-1.5, min(1.5, h[k] + v[k])); const q = max(abs(h[k]), abs(v[k]) * 4); if (q > maior) maior = q; }
    o.viva = !!dedo || maior > .004; if (!o.viva) { h.fill(0); v.fill(0); } return o;
  }

  /* ---------- pintura ---------- */
  let tela, gl, prog, onde, falhou = false, ultimo = null, texturas; const caixote = new Uint8Array(G * G * 4), LISO = new Float32Array(G * G);
  function empacotar(lista, eixos, escala) { for (let k = 0; k < G * G; k++) for (let e = 0; e < 2; e++) { const q = e < eixos ? round((max(-1, min(1, lista[k * eixos + e] / escala)) * .5 + .5) * 65535) : 32768; caixote[k * 4 + e * 2] = q >> 8; caixote[k * 4 + e * 2 + 1] = q & 255; } return caixote; }
  function montar() {
    const p = gl.createProgram(); for (const [tipo, fonte] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FONTE]]) { const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('amoeba: ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); prog = p; onde = Object.fromEntries(['r', 't', 'materia', 'vidro', 'brilho', 'alcance', 'mapa', 'toque', 'c0', 'c1', 'c2'].map((k) => [k, gl.getUniformLocation(p, k)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    texturas = [0, 1].map((n) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); return x; }); ultimo = null;
  }
  function ligar() {
    if (falhou || typeof document === 'undefined') return false; if (gl) return !!prog && !gl.isContextLost();
    tela = document.createElement('canvas'); gl = tela.getContext('webgl', { alpha: false, antialias: false, depth: false }); if (!gl) { falhou = true; return false; }
    const tentar = () => { try { montar(); } catch (e) { console.warn(e.message); falhou = true; } };
    tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); prog = null; }); tela.addEventListener('webglcontextrestored', tentar); tentar(); return !falhou;
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), numero = (v, padrao) => (Number.isFinite(+v) && v !== '' && v != null ? max(0, min(1, +v)) : padrao);
  /* Devolve false quando a tinta comum dá conta, ou quando o navegador não tem WebGL. */
  function pintar(c, L, A, t, m) {
    const brilho = numero(m.glitter, 0), materia = { amoeba: 1, gloss: 2 }[m.materia] || 0; if ((!materia && !brilho) || !ligar()) return false;
    const q = c.getTransform(), k = min(1, hypot(q.a, q.b)), l = max(16, round(L * k)), a = max(16, round(A * k)); if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; }
    const subir = (n, dados) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, texturas[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, dados); };
    if (ultimo !== m.mapa) { subir(0, empacotar(m.mapa, 2, ALCANCE)); ultimo = m.mapa; } subir(1, empacotar(m.toque || LISO, 1, 4));
    gl.viewport(0, 0, l, a); gl.uniform2f(onde.r, l, a); gl.uniform1f(onde.t, t); gl.uniform1f(onde.materia, materia); gl.uniform1f(onde.vidro, numero(m.vidro, .6)); gl.uniform1f(onde.brilho, brilho); gl.uniform1f(onde.alcance, ALCANCE); gl.uniform1i(onde.mapa, 0); gl.uniform1i(onde.toque, 1);
    m.cores.forEach((x, n) => gl.uniform3fv(onde['c' + n], rgb(x))); gl.drawArrays(gl.TRIANGLES, 0, 3); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(tela, 0, 0, L, A); return true;
  }
  P.amoeba = { MATERIAS, pintar, pele, balancar, empacotar, G };
})(typeof globalThis !== 'undefined' ? globalThis : this);
