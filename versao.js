'use strict';
/* Carimba o CSS e os scripts do index.html com o resumo do conteúdo. Sem isso, o navegador de quem já visitou mistura arquivos novos e antigos. */
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');
const pagina = path.join(__dirname, 'index.html');
const resumo = (arquivo) => createHash('sha256').update(fs.readFileSync(path.join(__dirname, arquivo), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const carimbar = (html) => html.replace(/(src|href)="((?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g, (_, tipo, arquivo) => `${tipo}="${arquivo}?v=${resumo(arquivo)}"`);
module.exports = { carimbar, pagina };
if (require.main === module) fs.writeFileSync(pagina, carimbar(fs.readFileSync(pagina, 'utf8')));
