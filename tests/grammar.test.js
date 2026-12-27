const assert = require('node:assert/strict');
const { test } = require('node:test');
const tokens = require('./tokens');

async function highlights(source, innermostScopes) {
  const found = (await tokens(source))
    .filter((t) => t.text.trim())
    .map((t) => [t.text.trim(), t.scopes.at(-1) ?? '']);
  for (const [text, scope] of innermostScopes) {
    const at = found.findIndex((f) => f[0] === text);
    assert.notEqual(at, -1, `no token ${text} in ${JSON.stringify(found)}`);
    assert.equal(found[at][1], scope, `${text} in ${source}`);
    found.splice(0, at + 1);
  }
}

const cases = {
  'a function and its types [spec: highlighting/declarations]': ['ghost fn total[T](book: List[Account]) -> int:', [
    ['ghost', 'storage.modifier'], ['fn', 'storage.type.function'], ['total', 'entity.name.function'],
    ['T', 'entity.name.type'], ['book', ''], ['List', 'support.type'], ['Account', 'entity.name.type'],
    ['->', 'keyword.operator.arrow'], ['int', 'support.type']]],
  'a method of a type of the language': ['fn bytes.before(self, b: bytes) -> bool:', [
    ['bytes.', 'support.type'], ['before', 'entity.name.function'], ['self', 'variable.language']]],
  'a method may be called len': ['    fn len(self) -> int:', [['len', 'entity.name.function']]],
  'a choice': ['type Payment = Cash | Card(number: int)', [
    ['type', 'storage.type'], ['Payment', 'entity.name.type'], ['|', 'keyword.operator.bitwise'], ['Card', 'entity.name.type']]],
  'a module': ['use std::net::http', [['use', 'keyword.control.import'], ['std::net::http', 'entity.name.namespace']]],
  'a constant': ['const limit = 0xff', [['limit', 'variable.other.constant'], ['0xff', 'constant.numeric.hex']]],
  'opaque and move': ['opaque fn f(n: int) -> int:\ng(move xs)', [['opaque', 'storage.modifier'], ['move', 'storage.modifier']]],
  'promises [spec: highlighting/promises]': ['    ensure result == old(xs) + more and not x in xs', [
    ['ensure', 'keyword.other.contract'], ['result', 'variable.language'], ['old', 'support.function.builtin'],
    ['and', 'keyword.operator.logical'], ['in', 'keyword.operator.logical']]],
  'a proof within code': ['    proof:\n    proof seen: bytes', [['proof', 'storage.type.function'], ['proof', 'storage.type.function'], ['seen', '']]],
  'coroutines': ['t = spawn square(x)', [['spawn', 'keyword.control'], ['square', 'entity.name.function.call']]],
  'words that are names elsewhere [spec: highlighting/names]': ['start = pos + from - start if start in slow else program', [
    ['start', ''], ['+', 'keyword.operator.arithmetic'], ['from', ''], ['if', 'keyword.control'], ['in', 'keyword.operator.logical'], ['slow', ''], ['else', 'keyword.control'], ['program', '']]],
  'where a view comes from': ['fn f(a: bytes, b: bytes) -> view bytes from a, b:', [['view', 'storage.modifier'], ['from', 'keyword.other.from'], ['a', '']]],
  'a call with types': ['out, todo = channel[Result[int, List[int]]](16)', [['channel', 'support.function.builtin'], ['16', 'constant.numeric.integer']]],
  'a method that is called as a function of the language is': ['xs.set(1)\nsize = set(xs, 1, 2)', [
    ['set', 'entity.name.function.call'], ['size', ''], ['set', 'support.function.builtin']]],
  'an index is no call': ['a = xs[i] + (b)', [['xs', ''], ['i', '']]],
  'a text with values in it': ['f"{n + 1} of"', [['f', 'storage.type.string'], ['n', 'meta.embedded.expression'], ['1', 'constant.numeric.integer'], ['of', 'string.interpolated']]],
  'numbers with parts': ['1_000 0xff_ff', [['1_000', 'constant.numeric.integer'], ['0xff_ff', 'constant.numeric.hex']]],
  'numbers': ['0o644 1.5 2.5e-3 1e9 xs[1:2]', [
    ['0o644', 'constant.numeric.octal'], ['1.5', 'constant.numeric.float'], ['2.5e-3', 'constant.numeric.float'],
    ['1e9', 'constant.numeric.float'], ['1', 'constant.numeric.integer']]],
  'texts with escapes [spec: highlighting/texts]': [String.raw`a = "x\"\xff\q" + '\'' # fn "`, [
    ['x', 'string.quoted.double'], [String.raw`\"\xff`.slice(0, 2), 'constant.character.escape'],
    [String.raw`\xff`, 'constant.character.escape'], [String.raw`\q`, 'invalid.illegal.escape'],
    [String.raw`\'`, 'constant.character.escape'], ['fn "', 'comment.line.number-sign']]],
  'a text that is not closed ends with its line': ['a = "open\nreturn b', [['open', 'string.quoted.double'], ['return', 'keyword.control']]],
};

for (const [name, [source, expected]] of Object.entries(cases)) {
  test(name, () => highlights(source, expected));
}

test('a line that opens a block indents the next one [spec: highlighting/indentation]', () => {
  const [opens, leaves] = require('../language-configuration.json').onEnterRules.map((r) => new RegExp(r.beforeText));
  for (const line of ['    if a:', 'fn f(c: int): # why', '    if s == "#":']) assert.match(line, opens);
  for (const line of ['# note:', '    a = 1 # note:', '    a = ":"']) assert.doesNotMatch(line, opens);
  for (const line of ['    return', '    return f(a, b) # done', '    pass', '    break']) assert.match(line, leaves);
  for (const line of ['    return Outcome(', '    passed', '    returned = 1']) assert.doesNotMatch(line, leaves);
});
