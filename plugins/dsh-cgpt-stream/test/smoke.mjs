import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const file = new URL('../client.js', import.meta.url)
const code = await readFile(file, 'utf8')
assert.ok(!code.includes('__CGPT_CSS__'), 'CSS placeholder must be replaced')
assert.ok(code.includes('__ModuleLoader__.load'), 'client bundle must self-register')

let entry = null
const window = { __ModuleLoader__: { load(definition) { entry = definition } } }
const ReactStub = {
  Component: class {},
  createElement(type, props) {
    return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) }
  },
  useState(value) { return [value, () => {}] },
  useEffect() {},
  useLayoutEffect() {},
  useMemo(fn) { return fn() },
  useRef(value) { return { current: value } },
  memo(fn) { return fn },
}
vm.runInNewContext(code, {
  window,
  console,
  setTimeout,
  clearTimeout,
  URLSearchParams,
  ResizeObserver: undefined,
}, { filename: 'client.js' })

assert.ok(entry, 'module loader entry was not registered')
assert.equal(entry.id, 'dsh-cgpt-stream')
const mod = entry.factory((name) => {
  assert.equal(name, 'react')
  return ReactStub
})
assert.equal(typeof mod.apply, 'function')
assert.equal(JSON.stringify(mod.inject), '["slots"]')
assert.ok(mod.__test, 'test helpers missing')

const { buildItems, withPending, assistantText, toolStatus, toolDisplayName, toolArgsRaw, toolResultText, renderBlocks, StreamView } = mod.__test

function node(kind, data, turn) {
  return {
    kind,
    visibility: 'visible',
    data,
    location: turn == null ? undefined : { kind: 'turn', turn: { turn } },
  }
}

const nodes = new Map([
  ['u1', node('user', { seq: 1, time: 1000, content: [{ type: 'text', text: '你好' }] })],
  ['a1', node('assistant-step', {
    status: 'running',
    turn: 1,
    time: 1100,
    blocks: [{ kind: 'reasoning', text: '想一下' }, { kind: 'text', text: '答案' }],
  }, 1)],
  ['t1', node('tool-call', { root: { phase: 'start', name: 'mcp__demo__search', argsRaw: '{"q":"x"}' } }, 1)],
  ['a2', node('assistant-step', {
    status: 'settled',
    turn: 1,
    time: 1400,
    blocks: [{ kind: 'text', text: '继续' }],
  }, 1)],
  ['tt1', node('turn-tail', {
    turn: 1, seq: 9, time: 1500, closing: false,
    tokenUsage: { promptTokens: 10, outputTokens: 5, totalTokens: 15 },
  }, 1)],
  ['u2', node('user', { seq: 2, time: 2000, content: [{ type: 'text', text: '再来' }] })],
])
const snapshot = {
  order: ['u1', 'a1', 't1', 'a2', 'tt1', 'u2'],
  nodes: { get(key) { return nodes.get(key) } },
  timeline: { turnOrder: [1, 2], turns: { get(turn) { return turn === 1 ? { status: 'closed' } : { status: 'open' } } } },
}

const items = buildItems(snapshot)
assert.equal(items.length, 3, 'user/assistant/user rows')
assert.equal(items[0].kind, 'user')
assert.equal(items[1].kind, 'assistant')
assert.equal(items[1].turn, 1)
assert.equal(JSON.stringify(items[1].parts.map((part) => part.type)), '["reasoning","text","tool","text"]')
assert.equal(items[1].closed, true)
assert.equal(items[1].usage.totalTokens, 15)
assert.equal(assistantText(items[1]), '答案\n\n继续')
assert.equal(items[2].kind, 'user')

assert.equal(toolStatus(items[1].parts[2].tool), 'running')
assert.equal(toolStatus({ kind: 'tool-result', content: [], isError: false }), 'done')
assert.equal(toolStatus({ kind: 'tool-result', content: [], isError: true }), 'error')
assert.equal(toolDisplayName('mcp__server__read_file'), 'read_file')
assert.equal(toolDisplayName('functions.exec'), 'exec')

const lazyArgs = {
  keys() { return ['command', 'timeout'] },
  text(key) { return key === 'command' ? 'echo hi' : undefined },
  value(key) { return key === 'timeout' ? 30 : undefined },
}
assert.equal(toolArgsRaw({ kind: 'tool-result', args: lazyArgs }), '{\n  "command": "echo hi",\n  "timeout": 30\n}')
assert.equal(toolArgsRaw({ kind: 'tool-result', args: { object: { q: 'x' } } }), '{\n  "q": "x"\n}')
assert.equal(toolArgsRaw({ phase: 'start', argsRaw: '{"q":' }), '{"q":')
assert.equal(toolResultText({ kind: 'tool-result', isError: true, error: { name: 'Error', code: 'E_BAD', reason: 'boom' }, content: [] }), 'boom')
assert.equal(toolResultText({ kind: 'tool-result', isError: true, error: { code: 'E_BAD' }, content: [] }), 'E_BAD')
assert.equal(toolResultText({ kind: 'tool-result', isError: false, content: [{ type: 'text', text: 'ok' }] }), 'ok')

const pending = withPending(buildItems({ order: ['u2'], nodes: { get(key) { return nodes.get(key) } }, timeline: snapshot.timeline }), snapshot)
assert.equal(pending.length, 2)
assert.equal(pending[1].kind, 'assistant')
assert.equal(pending[1].pending, true)
assert.equal(pending[1].running, true)

const markdown = JSON.stringify(renderBlocks('**hi** <img src=x onerror=alert(1)>'))
assert.ok(markdown.includes('strong'))
assert.ok(markdown.includes('<img'))
assert.ok(!markdown.includes('dangerouslySetInnerHTML'))
assert.ok(!JSON.stringify(renderBlocks('[x](javascript:alert(1))')).includes('javascript:'))
const underscore = JSON.stringify(renderBlocks('snake_case_name my__init__'))
assert.ok(!underscore.includes('"em"') && !underscore.includes('"strong"'), 'intraword underscores stay literal')
assert.ok(JSON.stringify(renderBlocks('_em_ and **bold**')).includes('"em"'), 'spaced emphasis still renders')
const unclosed = renderBlocks('```js\nconst x = 1')
assert.equal(unclosed.length, 1)
assert.equal(unclosed[0].props.code, 'const x = 1', 'unclosed fence renders as code')

function collectClassNames(node, out = []) {
  if (node == null) return out
  if (Array.isArray(node)) { for (const child of node) collectClassNames(child, out); return out }
  if (typeof node !== 'object') return out
  if (typeof node.type === 'function') return collectClassNames(node.type(node.props), out)
  if (node.props && node.props.className) out.push(node.props.className)
  return collectClassNames(node.children, out)
}
const viewClasses = (snap) => collectClassNames(StreamView({ useChat: (select) => select(snap) })).join(' ')
const emptyClasses = viewClasses({ order: [], nodes: { get() {} }, timeline: { turnOrder: [], turns: { get() {} } } })
assert.ok(emptyClasses.includes('cgpt-empty-A'), 'empty snapshot renders the fallback empty state')
const fullClasses = viewClasses(snapshot)
assert.ok(fullClasses.includes('cgpt-msg-user') && fullClasses.includes('cgpt-msg-assistant'), 'message snapshot renders user and assistant rows')

console.log('smoke: ok')
