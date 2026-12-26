'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { carimbar, pagina } = require('../versao.js');

test('os carimbos do index.html estão em dia (rode npm run versao)', () => {
  const html = fs.readFileSync(pagina, 'utf8'); assert.equal(carimbar(html), html); assert.ok((html.match(/\?v=\w{8}"/g) || []).length >= 8);
});
