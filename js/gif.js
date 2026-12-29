/* Gerador de GIF próprio. O codificador roda em um Worker para a página não travar. */
(function (raiz) {
  'use strict';
  const P = raiz.Panthera = raiz.Panthera || {};

  /* Precisa ser autossuficiente: o texto desta função vira o código do Worker. */
  function codificador() {
    let larg, alt, paleta, mapa, antes, fotos, saida, usado, perda = 0;
    const TRANSPARENTE = 255;
    const byte = (b) => { if (usado === saida.length) { const n = new Uint8Array(saida.length * 2); n.set(saida); saida = n; } saida[usado++] = b; };
    const curto = (n) => { byte(n & 255); byte(n >> 8 & 255); };
    const escrever = (s) => { for (const c of s) byte(c.charCodeAt(0)); };

    /* Corte mediano sobre as cores dos pontos que mudaram. */
    const conta = new Uint32Array(1 << 18);
    function montarPaleta(rgba, mudou) {
      conta.fill(0);
      for (let i = 0; i < mudou.length; i++) if (mudou[i]) conta[(rgba[i * 4] >> 2) << 12 | (rgba[i * 4 + 1] >> 2) << 6 | rgba[i * 4 + 2] >> 2]++;
      const vistas = []; conta.forEach((n, k) => { if (n) vistas.push([k, n]); });
      if (!vistas.length) return [[0, 0, 0]];
      /* A raiz evita que o preto do fundo tome todas as cores. */
      const cores = vistas.map(([k, n]) => [(k >> 12) * 255 / 63, (k >> 6 & 63) * 255 / 63, (k & 63) * 255 / 63, Math.sqrt(n)]);
      const caixa = (l) => {
        let canal = 0, faixa = -1, peso = 0;
        for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const x of l) { if (x[c] < lo) lo = x[c]; if (x[c] > hi) hi = x[c]; } const f = (hi - lo) * [1, 1.2, .8][c]; if (f > faixa) { faixa = f; canal = c; } }
        for (const x of l) peso += x[3];
        return { l, canal, peso, nota: l.length > 1 ? faixa * Math.sqrt(peso) : -1 };
      };
      const caixas = [caixa(cores)];
      while (caixas.length < 255) {
        let m = 0; for (let i = 1; i < caixas.length; i++) if (caixas[i].nota > caixas[m].nota) m = i;
        const b = caixas[m]; if (b.nota <= 0) break;
        b.l.sort((x, y) => x[b.canal] - y[b.canal]);
        let s = 0, corte = 0; while (corte < b.l.length - 1 && s < b.peso / 2) s += b.l[corte++][3];
        caixas.splice(m, 1, caixa(b.l.slice(0, corte)), caixa(b.l.slice(corte)));
      }
      return caixas.map(({ l, peso }) => [0, 1, 2].map((c) => Math.round(l.reduce((a, x) => a + x[c] * x[3], 0) / peso)));
    }
    function perto(r, g, b) {
      const k = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2;
      if (mapa[k] !== 256) return mapa[k];
      let melhor = 0, dist = Infinity;
      for (let i = 0; i < paleta.length; i++) { const p = paleta[i], d = 3 * (r - p[0]) ** 2 + 4 * (g - p[1]) ** 2 + 2 * (b - p[2]) ** 2; if (d < dist) { dist = d; melhor = i; } }
      return mapa[k] = melhor;
    }

    /* Cores parecidas com cada uma da paleta, da mais próxima para a mais distante. Trocar uma pela outra alonga as repetições, e o arquivo cai. */
    function parecidas(limite) {
      const teto = limite * limite * 9; return paleta.map((p) => { const l = []; paleta.forEach((q, j) => { const d = 3 * (p[0] - q[0]) ** 2 + 4 * (p[1] - q[1]) ** 2 + 2 * (p[2] - q[2]) ** 2; if (d && d <= teto) l.push([d, j]); }); return l.sort((a, b) => a[0] - b[0]).slice(0, 12).map((x) => x[1]); });
    }
    const tabela = new Int32Array(4096 * 256); let geracao = 0;
    function lzw(px) {
      byte(8);
      let onde = usado; byte(0); let bloco = 0, acum = 0, bits = 0, tam = 9, prox = 258; geracao++;
      const sai = (b) => { byte(b); if (++bloco === 255) { saida[onde] = 255; onde = usado; byte(0); bloco = 0; } };
      const cod = (n) => { acum |= n << bits; bits += tam; while (bits >= 8) { sai(acum & 255); acum >>>= 8; bits -= 8; } };
      const soltas = perda && parecidas(perda), finas = perda && parecidas(perda * .6);
      cod(256);
      let pref = px[0];
      for (let i = 1; i < px.length; i++) {
        const k = pref << 8 | px[i], v = tabela[k];
        if (v >>> 12 === geracao) { pref = v & 4095; continue; }
        /* Na foto a troca é mais contida. O transparente nunca muda. */
        if (perda && px[i] !== TRANSPARENTE) { let achou = -1; for (const j of (fotos && fotos[i] ? finas : soltas)[px[i]]) { const u = tabela[pref << 8 | j]; if (u >>> 12 === geracao) { achou = u & 4095; break; } } if (achou >= 0) { pref = achou; continue; } }
        cod(pref);
        if (prox < 4096) { tabela[k] = geracao << 12 | prox; if (prox++ === 1 << tam && tam < 12) tam++; }
        else { cod(256); tam = 9; prox = 258; geracao++; }
        pref = px[i];
      }
      cod(pref); cod(257); if (bits > 0) sai(acum & 255);
      saida[onde] = bloco; if (bloco) byte(0);
    }

    return {
      /* mascara marca com 1 os pontos de foto, que recebem trama mais forte para não formar degraus. */
      iniciar(l, a, mascara, solta = 0) {
        perda = solta;
        larg = l; alt = a; fotos = mascara; saida = new Uint8Array(1 << 20); usado = 0; antes = null;
      },
      quadro(rgba, atraso) {
        const total = larg * alt, mudou = new Uint8Array(total), px = new Uint8Array(total), primeiro = !antes;
        if (primeiro) { antes = new Uint8Array(total * 3); mudou.fill(1); }
        /* Diferença que o olho não vê fica como estava, para o arquivo cair. No escuro a margem é menor, senão ficam rastros. */
        else for (let i = 0; i < total; i++) {
          const a = antes[i * 3], b = antes[i * 3 + 1], c = antes[i * 3 + 2];
          if (Math.abs(rgba[i * 4] - a) + Math.abs(rgba[i * 4 + 1] - b) + Math.abs(rgba[i * 4 + 2] - c) >= (a + b + c < 150 ? 5 : 18)) mudou[i] = 1;
        }
        paleta = montarPaleta(rgba, mudou); mapa = new Uint16Array(1 << 18).fill(256);
        const cores = () => { for (let i = 0; i < 256; i++) for (let c = 0; c < 3; c++) byte(paleta[i] ? paleta[i][c] : 0); };
        const trama = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], lim = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
        for (let i = 0, y = 0; y < alt; y++) for (let x = 0; x < larg; x++, i++) {
          if (!mudou[i]) { px[i] = TRANSPARENTE; continue; }
          const d = Math.round((trama[(y & 3) << 2 | x & 3] - 7.5) * (fotos && fotos[i] ? .6 : .27));
          px[i] = perto(lim(rgba[i * 4] + d), lim(rgba[i * 4 + 1] + d), lim(rgba[i * 4 + 2] + d));
          for (let c = 0; c < 3; c++) antes[i * 3 + c] = rgba[i * 4 + c];
        }
        if (primeiro) {
          escrever('GIF89a'); curto(larg); curto(alt); byte(0xf7); byte(0); byte(0); cores();
          byte(0x21); byte(0xff); byte(11); escrever('NETSCAPE2.0'); byte(3); byte(1); curto(0); byte(0);
        }
        byte(0x21); byte(0xf9); byte(4); byte(primeiro ? 4 : 5); curto(atraso); byte(TRANSPARENTE); byte(0);
        byte(0x2c); curto(0); curto(0); curto(larg); curto(alt); byte(primeiro ? 0 : 0x87); if (!primeiro) cores();
        lzw(px);
      },
      terminar() { byte(0x3b); return saida.slice(0, usado); }
    };
  }

  function trabalhador(criar) {
    const g = criar();
    onmessage = ({ data: m }) => {
      if (m.tipo === 'inicio') g.iniciar(m.largura, m.altura, m.mascara && new Uint8Array(m.mascara), m.perda);
      else if (m.tipo === 'quadro') g.quadro(new Uint8ClampedArray(m.pixels), m.atraso);
      else { const f = g.terminar(); postMessage({ fim: f.buffer }, [f.buffer]); return; }
      postMessage({ pronto: true });
    };
  }

  /* desenhar(contexto, t) pinta um instante; mascara marca as fotos; aviso(0..1) informa o andamento. */
  function gerar({ largura, altura, quadros, atraso, desenhar, mascara, perda = 0, aviso, sinal }) {
    return new Promise((ok, falha) => {
      const tela = document.createElement('canvas'); tela.width = largura; tela.height = altura;
      const c = tela.getContext('2d', { willReadFrequently: true });
      const pegar = (i) => { desenhar(c, i / quadros); return c.getImageData(0, 0, largura, altura).data.buffer; };
      const url = URL.createObjectURL(new Blob([`(${trabalhador})(${codificador})`], { type: 'text/javascript' }));
      const w = new Worker(url), fechar = () => { w.terminate(); URL.revokeObjectURL(url); };
      sinal?.addEventListener('abort', () => { fechar(); falha(sinal.reason); });
      w.onerror = (e) => { fechar(); falha(new Error(e.message || 'O GIF falhou')); };
      let i = 0;
      w.onmessage = ({ data }) => {
        if (data.fim) { fechar(); return ok(new Blob([data.fim], { type: 'image/gif' })); }
        aviso?.(i / quadros);
        if (i === quadros) return w.postMessage({ tipo: 'fim' });
        const b = pegar(i++); w.postMessage({ tipo: 'quadro', pixels: b, atraso }, [b]);
      };
      w.postMessage({ tipo: 'inicio', largura, altura, mascara: mascara?.buffer, perda });
    });
  }

  P.gif = { gerar, codificador };
})(typeof globalThis !== 'undefined' ? globalThis : this);
