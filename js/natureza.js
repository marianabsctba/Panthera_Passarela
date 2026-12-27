/* Névoa, fogo, gelo e outros efeitos realistas, calculados ponto a ponto na placa de vídeo (WebGL). Tudo fecha o laço em t = 1. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};
  /* p: ponto com o centro em 0 e o menor lado valendo 1; u: ponto de 0 a 1; o y cresce para cima. */
  const BASE = `precision highp float; uniform vec2 r; uniform float t; uniform vec3 cor, claro;
  #define TAU 6.2831853
  float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float h(float n){return h1(vec3(n,n*.37+3.,7.));}
  float canto(vec3 i,vec3 o,vec3 f,vec3 q){return dot(h3(floor(mod(i+o+.5,q))+1.)*2.-1.,f-o);}
  /* Ruído que se repete a cada q casas: é o que faz o laço fechar. */
  float ruido(vec3 x,vec3 q){vec3 i=floor(x),f=fract(x),w=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);
    return mix(mix(mix(canto(i,e.xxx,f,q),canto(i,e.yxx,f,q),w.x),mix(canto(i,e.xyx,f,q),canto(i,e.yyx,f,q),w.x),w.y),mix(mix(canto(i,e.xxy,f,q),canto(i,e.yxy,f,q),w.x),mix(canto(i,e.xyy,f,q),canto(i,e.yyy,f,q),w.x),w.y),w.z);}
  const vec3 LIVRE=vec3(512.);
  float soma(vec3 x){float s=0.,a=.5;x+=vec3(80.);for(int i=0;i<5;i++){s+=a*ruido(x,LIVRE);x=vec3(mat2(1.6,1.2,-1.2,1.6)*x.xy+vec2(200.,140.),x.z+13.);a*=.5;}return s;}
  /* Turbulência que anda em qualquer direção: dois momentos se revezam, e o fim emenda no começo. */
  float fluxo(vec2 p,vec2 v,float z){float a=1.-t,b=t;return (soma(vec3(p-v*t,z+t*.7))*a+soma(vec3(p-v*(t-1.),z+(t-1.)*.7))*b)/sqrt(a*a+b*b);}
  float bruma(vec2 p,vec2 v,float z){float a=fluxo(p*.7+3.,v*.6,z+5.);return fluxo(p+vec2(a,-a*.6)*1.3,v,z);}
  /* Distância às duas células mais próximas; as células se mexem em círculos. */
  vec2 celulas(vec2 p,float anda){vec2 i=floor(p),f=fract(p);vec2 d=vec2(9.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec3 a=h3(vec3(i+g+90.,3.));vec2 o=g+.5+.45*mix(a.xy*2.-1.,sin(TAU*(t+a.xy)),anda)-f;float k=dot(o,o);if(k<d.x)d=vec2(k,d.x);else if(k<d.y)d.y=k;}return sqrt(d);}
  /* Tom de um corpo quente, do preto ao branco. */
  vec3 brasa(float k){k=clamp(k,0.,1.);return vec3(smoothstep(0.,.42,k),smoothstep(.2,.85,k)*.92,smoothstep(.62,1.08,k)*.85);}
  float chamas(vec2 p,float y,float alto){
    float gira=ruido(vec3(p.x*2.2+40.61,p.y*2.-t*4.+40.,t*2.),vec3(512.,4.,2.))*.24*(.35+y*1.6);
    vec2 q=vec2(p.x*3.6+gira*3.6+60.37,p.y*1.9);float s=0.,a=.56,f=1.;for(int i=0;i<5;i++){s+=a*ruido(vec3(q.x*f+float(i)*17.,q.y*f-t*5.*f+50.*f,t*2.+float(i)),vec3(512.,5.*f,2.));a*=.52;f*=2.;}
    float topo=alto*(.82+.5*ruido(vec3(p.x*2.6+20.43,3.3,t*3.),vec3(512.,512.,3.)));
    return clamp(1.12-y/topo+s*(1.1+1.1*y/topo),0.,1.4);}
  float fagulhas(vec2 p,vec2 m,float raio){float s=0.;for(int i=0;i<34;i++){float n=float(i),a=h(n+1.),b=h(n+50.),v=1.+floor(h(n+90.)*2.),k=fract(b+t*v);vec2 c=vec2((a-.5)*m.x*1.1+.07*sin(TAU*(t*2.+b))+.05*sin(TAU*(k*1.5+a)),(k*1.12-.56)*m.y);float g=raio*(.5+a)*(1.-k*.55);vec2 d=p-c;d.y*=.72;s+=smoothstep(1.,0.,length(d)/(g*4.5))*.32*(1.-k)+smoothstep(g,g*.3,length(d))*(1.-k*k);}return s;}
  float pingos(vec2 p,float forca){float s=0.;for(int i=0;i<4;i++){float n=float(i),e=5.+n*4.;vec2 q=p;q.x+=q.y*.13;q*=vec2(e*4.5,e*.42);float col=floor(q.x);float v=4.+n;q.y+=t*v*1.+h(col+n*70.)*v;float lin=mod(floor(q.y),v);float k=h1(vec3(col+300.,lin+2.,n+4.)),x=fract(q.x)-.25-.5*h(col+lin*3.+n*9.),y=fract(q.y);s+=step(.5,k)*smoothstep(.13,0.,abs(x))*smoothstep(0.,.75,1.-abs(y-.4)*2.4)*(.9-n*.17);}return s*forca;}
  vec4 cena(vec2 p,vec2 u,vec2 m);
  void main(){vec2 u=gl_FragCoord.xy/r,m=r/min(r.x,r.y);gl_FragColor=cena((u-.5)*m,u,m);}`;
  const CENAS = {
    fogo: `vec4 cena(vec2 p,vec2 u,vec2 m){float k=chamas(p,u.y,.98);vec3 c=brasa(k*.84)+vec3(.09,.018,.004)*(1.-u.y);c+=brasa(.75)*fagulhas(p,m,.0055);return vec4(c,1.);}`,
    fogocor: `vec4 cena(vec2 p,vec2 u,vec2 m){float k=clamp(chamas(p,u.y,.98)*.86,0.,1.);vec3 c=cor*smoothstep(0.,.5,k);c=mix(c,claro,smoothstep(.45,.8,k));c=mix(c,vec3(1.),smoothstep(.78,1.05,k))+cor*.07*(1.-u.y);c+=claro*fagulhas(p,m,.0055);return vec4(c,1.);}`,
    nevoa: `vec4 cena(vec2 p,vec2 u,vec2 m){
      float a=bruma(p*vec2(1.5,2.6),vec2(.55,.05),1.),b=bruma(p*vec2(2.4,4.)+9.,vec2(-.7,.08),8.);
      vec3 c=mix(vec3(.05,.075,.1),vec3(.2,.27,.33),u.y);float luz=exp(-2.6*length(p-vec2(.22*m.x,.3*m.y)));c+=vec3(.5,.55,.56)*luz*.75;
      float d=smoothstep(-.28,.5,a+.12-(u.y-.5)*.35),e=smoothstep(-.2,.5,b+.1-(u.y-.35)*.9);
      c=mix(c,vec3(.56,.63,.68)*(.72+.5*luz+.3*a),d*.82);c=mix(c,vec3(.83,.88,.91)*(.8+.35*luz+.25*b),e*.8);return vec4(c,1.);}`,
    fumaca: `vec4 cena(vec2 p,vec2 u,vec2 m){vec2 q=p*1.7;float a=fluxo(q+2.,vec2(.1,.5),2.),b=fluxo(q*1.1+vec2(7.,3.),vec2(-.15,.55),6.);vec2 w=q+vec2(a,b)*.95;float k=fluxo(w*1.1,vec2(.05,.55),11.),f=1.-abs(k+a*.4)*2.2;
      float d=smoothstep(-.42,.75,k+a*.55+b*.3);vec3 c=cor*.05+cor*pow(d,1.6)*.75+claro*pow(max(f,0.),3.)*d*.55+claro*pow(d,3.)*.55;return vec4(c,1.);}`,
    gelo: `float racha(vec2 p){vec2 w=p+vec2(soma(vec3(p*1.4,2.)),soma(vec3(p*1.4+9.,4.)))*.55;vec2 d=celulas(w,0.);return d.y-d.x;}
      vec4 cena(vec2 p,vec2 u,vec2 m){vec2 o=vec2(cos(TAU*t),sin(TAU*t));
      float f=soma(vec3(p*2.2+o*.02,1.)),g=soma(vec3(p*7.+f*2.,5.));vec3 c=mix(vec3(.03,.17,.31),vec3(.35,.68,.84),clamp(.48+f*1.15+(u.y-.5)*.3,0.,1.));
      float e1=racha(p*2.1),e2=racha(p*3.7+o*.05+20.),e3=racha(p*6.5+o*.11+50.);
      c+=vec3(.2,.38,.45)*exp(-e3*26.)*.35+vec3(.35,.55,.62)*exp(-e2*34.)*.45;c+=vec3(.75,.93,1.)*(exp(-e1*70.)*.75+exp(-e1*9.)*.1);c+=g*.16;
      float faixa=fract((p.x+p.y*.55)*.42-t+f*.25);float brilho=exp(-pow((faixa-.5)*7.,2.));c+=vec3(.7,.9,1.)*brilho*(.09+.4*exp(-e1*16.)+.3*smoothstep(.1,.45,g));
      vec2 q=p*24.,i=floor(q);float n=h1(vec3(i+200.,9.));vec2 z=fract(q)-.5;c+=step(.9,n)*pow(max(0.,sin(TAU*(t+n*37.))),8.)*(exp(-dot(z,z)*70.)+.5*exp(-abs(z.x)*9.-abs(z.y)*60.)+.5*exp(-abs(z.y)*9.-abs(z.x)*60.))*1.3;return vec4(c,1.);}`,
    agua: `float luzes(vec2 p){vec2 q=mod(p*TAU*.62,TAU)-250.,i=q;float c=1.;for(int n=0;n<5;n++){float s=mod(float(n),2.)<.5?-1.:1.,T=TAU*t*s+float(n)*1.7+4.;i=q+vec2(cos(T-i.x)+sin(T+i.y),sin(T-i.y)+cos(T+i.x));c+=1./length(vec2(q.x/(sin(i.x+T)/.005),q.y/(cos(i.y+T)/.005)));}c=1.17-pow(c/5.,1.4);return min(pow(abs(c),8.),1.4);}
      vec4 cena(vec2 p,vec2 u,vec2 m){vec2 q=vec2(p.x,p.y*1.25);q+=.05*vec2(ruido(vec3(p*3.+60.,t*2.),vec3(512.,512.,2.)),ruido(vec3(p*3.+90.,t*2.),vec3(512.,512.,2.)));float k=luzes(q);vec3 c=mix(vec3(0.,.09,.2),vec3(0.,.4,.55),u.y*.8+.12);
      c+=vec3(luzes(q+.004),k*1.02,luzes(q-.004))*vec3(.5,.85,.85)*(.3+.6*u.y);
      float raio=ruido(vec3(p.x*5.+p.y*1.7+60.,3.3,t*2.),vec3(512.,512.,2.))+.5*ruido(vec3(p.x*11.+p.y*3.6+60.,8.3,t*2.),vec3(512.,512.,2.));c+=vec3(.4,.8,.85)*smoothstep(.02,.6,raio)*pow(u.y,1.4)*.7;return vec4(c,1.);}`,
    lava: `vec4 cena(vec2 p,vec2 u,vec2 m){vec2 q=p*2.3;float a=soma(vec3(q,1.)),b=soma(vec3(q+7.,3.));vec2 w=q+vec2(a,b)*1.1;vec2 d=celulas(w,.55),e=celulas(w*2.4+30.,.4);float f=d.y-d.x,g=e.y-e.x;
      float calor=.75+.35*sin(TAU*(t+a*1.5)),k=exp(-f*8.5)*1.15*calor+exp(-g*13.)*.32*exp(-f*2.2)*calor+.16*exp(-f*2.);
      float pedra=soma(vec3(p*9.,6.));vec3 c=vec3(.085,.07,.07)*(1.+pedra*2.2)*smoothstep(0.,.35,f)+brasa(k)*vec3(1.15,.9,.7);c+=brasa(.7)*fagulhas(p,m,.005)*.8;return vec4(c,1.);}`,
    tempestade: `float raio(vec2 p,float n,float x0){float x=x0+(soma(vec3(p.y*2.2+n*9.,n,1.))*.42+soma(vec3(p.y*9.+n*5.,n,4.))*.09)*1.2,d=abs(p.x-x),e=abs(p.x-x-(.32-p.y)*.55*step(p.y,.12)*(h(n)-.5)*2.-soma(vec3(p.y*7.+3.,n,9.))*.12);return .0055/(d+.0025)+step(p.y,.12)*.0016/(e+.0014);}
      float clarao(float t0){float d=t-t0;return d<0.?0.:exp(-d*13.)*(.72+.28*cos(d*150.))+.45*exp(-pow((d-.1)*45.,2.));}
      vec4 cena(vec2 p,vec2 u,vec2 m){float a=bruma(p*vec2(1.6,2.3),vec2(.5,.04),3.),b=bruma(p*vec2(1.6,2.3)+vec2(.07,.1),vec2(.5,.04),3.),d=smoothstep(-.4,.5,a);
      float f1=clarao(.12),f2=clarao(.58),x1=-.36*m.x,x2=.37*m.x;vec3 c=mix(vec3(.035,.045,.07),vec3(.3,.34,.42),d)*(.55+.6*u.y)+vec3(.3,.34,.42)*(a-b)*.9;
      c+=vec3(.55,.62,.95)*d*(f1*exp(-abs(p.x-x1)*1.6)+f2*exp(-abs(p.x-x2)*1.6))*1.1;c+=vec3(.72,.76,1.)*(raio(p,1.,x1)*f1+raio(p,2.,x2)*f2);
      c+=vec3(.55,.63,.75)*pingos(p,.2+.35*(f1+f2));return vec4(c,1.);}`,
    galaxia: `float astros(vec2 p,float e,float n){vec2 q=p*e,i=floor(q);vec3 a=h3(vec3(i+150.,n));vec2 d=fract(q)-.25-.5*a.xy;float g=step(.72,a.z)*(.55+.45*sin(TAU*(t*2.+a.x)));return g*(exp(-dot(d,d)*e*9.)+.12*exp(-dot(d,d)*e*1.1));}
      vec4 cena(vec2 p,vec2 u,vec2 m){float s=.5+.5*sin(TAU*t);vec2 q=mat2(.86,.5,-.5,.86)*p;float a=fluxo(q*1.5,vec2(.18,.06),2.),b=fluxo(q*1.5+vec2(5.,9.),vec2(-.12,.1),7.),k=fluxo(q*vec2(1.3,2.)+vec2(a,b)*1.5,vec2(.15,0.),12.);
      float faixa=exp(-q.y*q.y*5.5),d=smoothstep(-.35,.6,k+faixa*.35-.1);vec3 frio=cor.bgr*.6+vec3(.05,.08,.25);vec3 c=vec3(.008,.007,.02)+mix(frio,cor,smoothstep(-.3,.3,a))*d*(.3+.75*faixa)+claro*pow(d,3.)*faixa*.55;c*=1.-.6*smoothstep(.02,.35,b)*faixa;
      c+=vec3(.95,.96,1.)*astros(p,9.,1.)*1.2+vec3(1.,.9,.82)*astros(p,18.,2.)*.8+vec3(.8,.88,1.)*astros(p,34.,3.)*.6;return vec4(c,1.);}`,
    /* ---------- na frente da foto: a cor já vem multiplicada pela transparência ---------- */
    f_nevoa: `vec4 cena(vec2 p,vec2 u,vec2 m){float a=bruma(p*vec2(1.5,2.7),vec2(.6,.05),1.),b=bruma(p*vec2(2.3,4.2)+9.,vec2(-.75,.07),8.);float baixo=1.-smoothstep(0.,.8,u.y),lado=smoothstep(.25,.5,abs(u.x-.5));
      float d=smoothstep(-.12,.62,a+baixo*.42+lado*.08-.12),e=smoothstep(-.1,.6,b+baixo*.6-.24),k=1.-(1.-d*.6)*(1.-e*.68);return vec4(mix(vec3(.72,.78,.83),vec3(.95,.97,.98),clamp(.5+a+b,0.,1.))*k,k);}`,
    f_fogo: `vec4 cena(vec2 p,vec2 u,vec2 m){float k=chamas(p,u.y,.4)*.87;vec3 c=brasa(k)+brasa(.8)*fagulhas(p,m,.0055);float a=clamp(max(c.r,max(c.g,c.b))*1.05,0.,1.);return vec4(min(c,vec3(a)),a);}`,
    f_gelo: `vec4 cena(vec2 p,vec2 u,vec2 m){vec2 b=m*.5-abs(p);float d=min(b.x,b.y),canto=length(max(vec2(.3)-b,0.)),cresce=.5+.5*sin(TAU*(t-.25));
      vec2 w=p+vec2(soma(vec3(p*3.,1.)),soma(vec3(p*3.+8.,2.)))*.22;float veio=1.-abs(soma(vec3(w*vec2(9.,5.),3.)))*4.,pena=1.-abs(soma(vec3(mat2(.7,.7,-.7,.7)*w*vec2(24.,7.),7.)))*4.2,grao=soma(vec3(p*30.,5.));
      float lim=.05+.04*cresce+canto*.36+soma(vec3(p*5.,9.))*.17+max(veio,0.)*.045,k=smoothstep(0.,.15,lim-d);float f=k*(.3+.42*max(veio,0.)+.46*max(pena,0.)+grao*.5);f=clamp(f+smoothstep(.05,.0,abs(lim-d-.012))*.16*k,0.,.96);
      vec2 q=p*30.,i=floor(q);float n=h1(vec3(i+200.,9.));vec2 z=fract(q)-.5;float s=k*step(.86,n)*pow(max(0.,sin(TAU*(t+n*37.))),8.)*exp(-dot(z,z)*60.);
      vec3 c=mix(vec3(.62,.82,.94),vec3(1.),clamp(f*1.1,0.,1.));f=clamp(f+s,0.,1.);return vec4(c*f,f);}`,
    f_chuva: `vec4 cena(vec2 p,vec2 u,vec2 m){float k=clamp(pingos(p,.62),0.,.8),n=.1+.12*smoothstep(-.2,.5,bruma(p*vec2(1.5,2.5),vec2(.5,.1),2.));vec3 c=vec3(.86,.92,1.)*k+vec3(.28,.34,.42)*n*(1.-k);return vec4(c,k+n*(1.-k));}`,
    f_nevasca: `vec4 cena(vec2 p,vec2 u,vec2 m){float s=0.;for(int i=0;i<6;i++){float n=float(i),e=11.-n*1.7;vec2 q=p*e;float v=3.+n;q.y+=t*v;q.x+=.4*sin(TAU*t+n*1.7)+n*9.;vec2 g=floor(q);g.y=mod(g.y,v);vec3 a=h3(vec3(g+60.,n+2.));vec2 d=fract(q)-.28-.44*a.xy;d+=.1*vec2(sin(TAU*(t+a.x)),0.);float raio=.035+.06*a.z+.014*n,mole=n>3.5?.12:.035;s+=step(.5,a.z)*smoothstep(raio+mole,raio-mole*.6,length(d))*(n>3.5?.5:.92);}
      float b=.1*smoothstep(-.2,.5,bruma(p*vec2(1.6,2.4),vec2(.7,-.2),4.)),k=clamp(s,0.,.95);k=1.-(1.-k)*(1.-b);return vec4(vec3(.97,.985,1.)*k,k);}`,
    f_brasas: `vec4 cena(vec2 p,vec2 u,vec2 m){float s=fagulhas(p,m,.0068)+.8*fagulhas(vec2(-p.x+.04,p.y),m,.0045),luz=.2*pow(1.-u.y,3.);vec3 c=brasa(clamp(.35+s*.55,0.,1.))*clamp(s,0.,1.)+vec3(1.,.32,.05)*luz;float a=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(min(c,vec3(a)),a);}`
  };
  /* Quanto da resolução cada cena precisa: o que é macio pode ser menor e ampliado. */
  const NITIDEZ = { nevoa: .4, f_nevoa: .4, fumaca: .6, fogo: .7, fogocor: .7, f_fogo: .7, agua: .7, lava: .8, galaxia: 1 };

  let tela, gl, prontas = {}, falhou = false;
  function programa(nome) {
    if (prontas[nome]) return prontas[nome];
    const p = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, BASE + CENAS[nome]]]) { const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(nome + ': ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return prontas[nome] = { p, u: Object.fromEntries(['r', 't', 'cor', 'claro'].map((k) => [k, gl.getUniformLocation(p, k)])) };
  }
  function ligar() {
    if (gl || falhou || typeof document === 'undefined') return !!gl;
    tela = document.createElement('canvas'); gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) { falhou = true; return false; }
    const montar = () => { prontas = {}; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };
    tela.addEventListener('webglcontextlost', (e) => e.preventDefault()); tela.addEventListener('webglcontextrestored', montar); montar(); return true;
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  /* Devolve false quando o navegador não tem WebGL. */
  function pintar(c, nome, L, A, t, cor) {
    if (!ligar() || gl.isContextLost()) return false;
    const m = c.getTransform(), k = Math.min(1, Math.hypot(m.a, m.b)) * (NITIDEZ[nome] || .85), l = Math.max(16, Math.round(L * k)), a = Math.max(16, Math.round(A * k)); let g; try { g = programa(nome); } catch (e) { console.warn(e.message); return false; }
    if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; }
    gl.viewport(0, 0, l, a); gl.useProgram(g.p); gl.uniform2f(g.u.r, l, a); gl.uniform1f(g.u.t, t); gl.uniform3fv(g.u.cor, rgb(cor.base)); gl.uniform3fv(g.u.claro, rgb(cor.claro)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(tela, 0, 0, L, A); return true;
  }
  const { LISTA } = P.cenas, NOMES = { fogo: 'Fogo', nevoa: 'Névoa', gelo: 'Gelo', agua: 'Fundo do mar', lava: 'Lava', tempestade: 'Tempestade', fumaca: 'Fumaça na sua cor', fogocor: 'Fogo na sua cor', galaxia: 'Galáxia na sua cor' };
  for (const [k, nome] of Object.entries(NOMES)) LISTA[k] = [nome, (c, L, A, t, cor, m) => { if (!pintar(c, k, L, A, t, cor)) LISTA.aurora[1](c, L, A, t, cor, m); }, 'Realistas'];
  const FRENTE = { nevoa: 'Névoa', fogo: 'Fogo', gelo: 'Gelo nas bordas', chuvarada: 'Chuva', nevasca: 'Nevasca', brasas: 'Brasas' };
  P.natureza = { pintar, FRENTE, naFrente: (c, L, A, t, tipo, cor) => pintar(c, 'f_' + (tipo === 'chuvarada' ? 'chuva' : tipo), L, A, t, cor), CENAS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
