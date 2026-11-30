// Testes do cálculo de versão (scripts/proxima-versao.mjs). Rodam com `npm test`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const carregar = () =>
  import(pathToFileURL(path.join(__dirname, '..', 'scripts', 'proxima-versao.mjs')).href);

test('feat gera MINOR e fix gera PATCH', async () => {
  const { classificarCommit } = await carregar();
  assert.equal(classificarCommit('feat(api): algo novo'), 'minor');
  assert.equal(classificarCommit('fix(api): corrige algo'), 'patch');
});

test('feat! e BREAKING CHANGE geram MAJOR', async () => {
  const { classificarCommit } = await carregar();
  assert.equal(classificarCommit('feat(api)!: quebra compatibilidade'), 'major');
  assert.equal(classificarCommit('feat(api): x\n\nBREAKING CHANGE: remove endpoint'), 'major');
});

test('docs, ci e test não geram release', async () => {
  const { classificarCommit } = await carregar();
  assert.equal(classificarCommit('docs: atualiza README'), 'none');
  assert.equal(classificarCommit('ci: ajusta pipeline'), 'none');
  assert.equal(classificarCommit('test: adiciona casos'), 'none');
});

test('o maior tipo de incremento prevalece e a versão sobe corretamente', async () => {
  const { tipoDeIncremento, incrementar } = await carregar();
  const tipo = tipoDeIncremento(['fix: a', 'feat: b', 'docs: c']);
  assert.equal(tipo, 'minor');
  assert.equal(incrementar('1.0.3', tipo), '1.1.0');
  assert.equal(incrementar('1.4.2', 'patch'), '1.4.3');
  assert.equal(incrementar('1.4.2', 'major'), '2.0.0');
});
