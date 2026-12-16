import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const file = new URL('../client.js', import.meta.url)
const code = await readFile(file, 'utf8')
assert.ok(!code.includes('__CGPT_CSS__'), 'CSS placeholder must be replaced')
assert.ok(code.includes('__ModuleLoader__.load'), 'client bundle must self-register')

let entry = null
const window = { __CGPT_TEST__: true, __ModuleLoader__: { load(definition) { entry = definition } } }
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

const { buildItems, withPending, assistantText, toolStatus, toolDisplayName, toolArgsRaw, toolResultText, renderBlocks, StreamView, openuiSource, openuiResultsForTurn, insertOpenUIFollowUp, handleOpenUIAction } = mod.__test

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

const openuiProgram = 'root = Card([t])\nt = TextContent("Hi")'
const openuiResult = {
  kind: 'tool-result', name: 'openui_generate', callId: 'call-openui', seq: 8, time: 1,
  call: { name: 'openui_generate', argsRaw: '{}' }, content: [{ type: 'text', text: openuiProgram }], isError: false,
}
assert.equal(openuiSource(openuiResult), openuiProgram)
assert.equal(openuiSource({ ...openuiResult, isError: true }), '')
assert.equal(openuiSource({ ...openuiResult, name: 'other_tool' }), '')

const uiNodes = new Map([
  ['u5', node('user', { seq: 1, time: 1, content: [{ type: 'text', text: '画个图' }] }, 5)],
  ['a5', node('assistant-step', {
    status: 'settled', turn: 5, time: 2,
    blocks: [{ kind: 'tool-call', name: 'openui_generate', callId: 'call-openui' }],
  }, 5)],
  ['t5', node('tool-call', { root: openuiResult }, 5)],
])
const uiResults = openuiResultsForTurn([...uiNodes.values()], 5, { startSeq: 1, endSeq: 9 })
assert.equal(uiResults.length, 1, 'one OpenUI result per call id')
assert.equal(uiResults[0].text, openuiProgram)

const drafts = []
assert.equal(insertOpenUIFollowUp({ setDraft: text => drafts.push(text) }, '换成真实数据'), true)
assert.equal(drafts[0], '/openui 换成真实数据')
assert.equal(insertOpenUIFollowUp(null, 'x'), false)

let formDraft = ''
handleOpenUIAction({
  type: 'continue_conversation',
  humanFriendlyMessage: '提交',
  params: { message: '提交订单', context: { orderId: 42 } },
  formState: { email: 'a@b.c' },
}, { setDraft: text => { formDraft = text } })
assert.ok(formDraft.startsWith('/openui 提交订单'), 'OpenUI action message is inserted')
assert.ok(formDraft.includes('"email":"a@b.c"'), 'form values follow the action')
assert.ok(formDraft.includes('"orderId":42'), 'action context follows the action')

const host = await import('../index.js')
assert.equal(host.name, 'dsh-cgpt-stream')
assert.equal(typeof host.apply, 'function')
assert.ok(host.inject.includes('llm') && host.inject.includes('agentDefaultModel'))

const commands = new Map()
const tools = new Map()
const preSteps = []
const steered = []
const ctx = {
  agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
  llm: {
    stream: () => (async function* () {
      yield { type: 'text-delta', text: openuiProgram }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  },
  inject(_services, callback) { callback(this) },
  on(name, handler) { if (name === 'agent/pre-step') preSteps.push(handler) },
  effect(callback) { callback() },
}
ctx.commands = { register(definition) { commands.set(definition.name, definition) } }
ctx.tools = { register(definition) { tools.set(definition.name, definition) } }
host.apply(ctx, {})
assert.ok(commands.has('openui'))
assert.ok(tools.has('openui_generate'))

const agent = {
  steer(message) { steered.push(message) },
  session: { requestHeader: () => ({ config: { provider: 'p', model: 'm' } }) },
}
const tool = tools.get('openui_generate')
await assert.rejects(tool.execute({ question: '画个图' }, { agent }), /\/openui/u)
const command = commands.get('openui').handler({ agent, rawInput: '画个图', attachments: [] })
assert.equal(command.kind, 'success')
assert.equal(steered.length, 1)
assert.ok(steered[0].content.at(-1).text.startsWith('/openui '))
await preSteps[0]({ agent, turn: 1 }, async () => ({ kind: 'enter', messages: steered }))
const generated = await tool.execute({ question: '画个图' }, { agent })
assert.equal(generated, openuiProgram)

const repairCommands = new Map()
const repairTools = new Map()
const repairPreSteps = []
const repairSteered = []
let streamCalls = 0
const repairCtx = {
  agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
  llm: {
    stream: () => (async function* () {
      streamCalls++
      yield { type: 'text-delta', text: streamCalls === 1 ? 'root = Card([t])\nt = Nope("x")' : openuiProgram }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  },
  inject(_services, callback) { callback(this) },
  on(name, handler) { if (name === 'agent/pre-step') repairPreSteps.push(handler) },
  effect(callback) { callback() },
}
repairCtx.commands = { register(definition) { repairCommands.set(definition.name, definition) } }
repairCtx.tools = { register(definition) { repairTools.set(definition.name, definition) } }
host.apply(repairCtx, {})
const repairAgent = {
  steer(message) { repairSteered.push(message) },
  session: { requestHeader: () => ({ config: { provider: 'p', model: 'm' } }) },
}
repairCommands.get('openui').handler({ agent: repairAgent, rawInput: '画个图', attachments: [] })
await repairPreSteps[0]({ agent: repairAgent, turn: 1 }, async () => ({ kind: 'enter', messages: repairSteered }))
const repaired = await repairTools.get('openui_generate').execute({ question: '画个图' }, { agent: repairAgent })
assert.equal(repaired, openuiProgram)
assert.equal(streamCalls, 2, 'invalid OpenUI Lang is repaired once before saving')

console.log('smoke: ok')
