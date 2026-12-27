'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { carimbar, pagina } = require('../versao.js');

test('os carimbos do index.html estão em dia (rode npm run versao)', () => {
  const html = fs.readFileSync(pagina, 'utf8'); assert.equal(carimbar(html), html); assert.ok((html.match(/\?v=\w{8}"/g) || []).length >= 8);
});

test('nenhum id se repete na página', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8'), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]); assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
});

test('nenhum tema tem o nome de outro', () => {
  const nomes = [...require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/temas.js'), 'utf8').matchAll(/^    (\w+): \{ grupo:/gm)].map((x) => x[1]); assert.ok(nomes.length > 20); assert.deepEqual(nomes.filter((x, i) => nomes.indexOf(x) !== i), []);
});
