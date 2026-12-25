const fs = require('node:fs');
const path = require('node:path');
const oniguruma = require('vscode-oniguruma');
const { Registry, INITIAL, parseRawGrammar } = require('vscode-textmate');

const file = path.join(__dirname, '../syntaxes/saru.tmLanguage.json');
const wasm = fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm'));

const grammar = oniguruma.loadWASM(wasm).then(() =>
  new Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (patterns) => new oniguruma.OnigScanner(patterns),
      createOnigString: (text) => new oniguruma.OnigString(text),
    }),
    loadGrammar: async () => parseRawGrammar(fs.readFileSync(file, 'utf8'), file),
  }).loadGrammar('source.saru'));

module.exports = async function tokens(source) {
  const loaded = await grammar;
  let stack = INITIAL;
  return source.split('\n').flatMap((line, row) => {
    const found = loaded.tokenizeLine(line, stack);
    stack = found.ruleStack;
    return found.tokens.map((t) => ({
      row: row + 1,
      text: line.slice(t.startIndex, t.endIndex),
      scopes: t.scopes.slice(1).map((s) => s.replace(/\.saru$/, '')),
    }));
  });
};
