import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { loadClient } from './load.mjs'

const { mod } = await loadClient()

const { buildItems, withPending, assistantText, toolStatus, toolDisplayName, toolArgsRaw, toolResultText, splitUiFences, MarkdownBody, StreamView, AssistantMessage } = mod.__test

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

const waitingSnapshot = {
  order: ['wait-a', 'wait-t'],
  nodes: {
    get(key) {
      if (key === 'wait-a') return node('assistant-step', {
        status: 'settled', turn: 1,
        blocks: [{ kind: 'text', text: '先检查项目。' }],
      }, 1)
      if (key === 'wait-t') return node('tool-call', {
        root: { kind: 'tool-result', phase: 'result', name: 'functions.exec_command', argsRaw: '{}', resultText: 'ok' },
      }, 1)
    },
  },
  timeline: { turnOrder: [1], turns: { get: () => ({ status: 'open' }) } },
}
const waiting = withPending(buildItems(waitingSnapshot), waitingSnapshot)
assert.equal(waiting.length, 1)
assert.equal(waiting[0].pending, true)
assert.equal(waiting[0].running, false, 'settled text must not gain a streaming cursor')
const waitingText = collectText(StreamView({ useChat: (select) => select(waitingSnapshot) })).join('\n')
assert.match(waitingText, /思考中/)
assert.ok(!waitingText.includes('已完成'))

const closedWaitingSnapshot = {
  ...waitingSnapshot,
  timeline: { turnOrder: [1], turns: { get: () => ({ status: 'closed' }) } },
}
assert.equal(withPending(buildItems(closedWaitingSnapshot), closedWaitingSnapshot)[0].pending, false)

for (const separatorKind of ['turn-error', 'turn-max-tokens']) {
  const separated = new Map([
    ['sep-a', node('assistant-step', {
      status: 'running', turn: 1,
      blocks: [{ kind: 'text', text: '回答' }],
    }, 1)],
    ['sep-x', node(separatorKind, separatorKind === 'turn-error' ? { message: 'boom' } : { seq: 4 }, 1)],
    ['sep-tail', node('turn-tail', {
      turn: 1, seq: 5,
      tokenUsage: { uncachedInputTokens: 10, outputTokens: 5, totalTokens: 15 },
    }, 1)],
  ])
  const separatedSnapshot = { order: [...separated.keys()], nodes: { get: (key) => separated.get(key) } }
  const separatedItems = buildItems(separatedSnapshot)
  assert.equal(separatedItems[0].kind, 'assistant')
  assert.equal(separatedItems[0].closed, true, separatorKind + ' must not hide the closing tail')
  assert.equal(separatedItems[0].running, false)
  assert.equal(separatedItems[0].usage.totalTokens, 15)
}

/* A same-turn terminal note must not discard an empty reply's usage. */
for (const kind of ['turn-error', 'turn-max-tokens']) {
  for (const turn of [1, 2, 9]) {
    const rows = new Map([
      ['a', node('assistant-step', { status: 'settled', turn, blocks: [] }, turn)],
      ['n', node(kind, { turn, message: '结束' }, turn)],
      ['t', node('turn-tail', { turn, tokenUsage: { totalTokens: turn * 11 } }, turn)],
    ])
    const projected = buildItems({ order: [...rows.keys()], nodes: rows })
    assert.equal(projected.length, 2)
    assert.equal(projected[0].turn, turn)
    assert.equal(projected[0].closed, true)
    assert.equal(projected[0].usage.totalTokens, turn * 11)
  }
}

const crossTurn = new Map([
  ['cross-a', node('assistant-step', { status: 'running', turn: 1, blocks: [{ kind: 'text', text: '旧轮回答' }] }, 1)],
  ['cross-tail', node('turn-tail', { turn: 2, seq: 6, tokenUsage: { totalTokens: 99 } }, 2)],
])
const crossTurnItems = buildItems({ order: [...crossTurn.keys()], nodes: { get: (key) => crossTurn.get(key) } })
assert.equal(crossTurnItems[0].closed, false, 'a later turn tail must not close an earlier assistant')
assert.equal(crossTurnItems[0].usage, null)

const emptyTurn = new Map([
  ['empty-a', node('assistant-step', { status: 'settled', turn: 1, time: 2, blocks: [] }, 1)],
  ['empty-t', node('turn-tail', { turn: 1, seq: 3, tokenUsage: { totalTokens: 42 } }, 1)],
])
const emptySnapshot = {
  order: [...emptyTurn.keys()],
  nodes: { get: (key) => emptyTurn.get(key) },
  timeline: { turnOrder: [1], turns: { get: () => ({ status: 'closed' }) } },
}
const emptyItems = buildItems(emptySnapshot)
assert.equal(emptyItems.length, 1, 'a settled empty turn keeps its closing row instead of vanishing')
assert.equal(emptyItems[0].usage.totalTokens, 42, 'the empty turn tail keeps its token usage')
const emptyText = collectText(StreamView({ useChat: (select) => select(emptySnapshot) })).join('\n')
assert.ok(emptyText.includes('42 tokens'), 'the empty row shows its token usage')
assert.ok(!emptyText.includes('正在生成'), 'a closed empty row does not claim to be generating')

function retryNote(retryState, status) {
  const retry = node('model-retry', { turn: 1, current: { retryState, attempts: 1 } }, 1)
  retry.location = { kind: 'step', step: { number: 1, status }, turn: { turn: 1, status } }
  return buildItems({ order: ['retry'], nodes: { get: () => retry } })[0].text
}
assert.equal(retryNote('scheduled', 'open'), '模型请求重试中…')
assert.equal(retryNote('started', 'open'), '模型请求重试中…')
assert.equal(retryNote('cancelled', 'closed'), '模型请求重试已取消')
assert.equal(retryNote('started', 'closed'), '模型请求已重试')

/* An interrupted stream keeps its partial text and says so. */
{
  const snap = () => ({ order: ['u', 'a'], nodes: { get: (key) => key === 'u'
    ? node('user', { seq: 1, content: [{ type: 'text', text: '问' }] })
    : node('assistant-step', { status: 'interrupted', turn: 1, blocks: [{ kind: 'text', text: '半截回答' }] }, 1) } })
  const items = buildItems(snap(), {})
  const row = AssistantMessage({ item: items[1], variant: 'B' })
  assert.ok(collectText(row).join(' ').includes('半截回答'), 'interrupted row keeps partial output')
  assert.ok(collectText(row).join(' ').includes('生成被中断'), 'interrupted row reports the interruption')
  const chip = AssistantMessage({ item: items[1], variant: 'C' })
  assert.ok(collectText(chip).join(' ').includes('已中断'), 'the variant C chip names the interruption')
}

const renderMarkdown = (text) => MarkdownBody({ text })
/* Markdown belongs to the host renderer; our only job is the hand-off. */
const passed = JSON.stringify(renderMarkdown('**hi** <img src=x onerror=alert(1)>'))
assert.ok(passed.includes('**hi**'), 'markdown text is handed to the host verbatim')
assert.ok(String(renderMarkdown('**hi**').length) === '1', 'one markdown segment for plain text')
assert.equal(splitUiFences('a\n```dsh-ui\n{"items":[]}\n```\nb').length, 3, 'card splits the markdown in two')
assert.equal(splitUiFences('a\n```dsh-ui\n{"items":[]}').length, 2, 'unterminated fence still yields a card')
assert.equal(splitUiFences('```js\nconst x = 1\n```').length, 1, 'foreign fences stay in the markdown')
assert.equal(splitUiFences('a\n```dsh-ui json\n{"items":[]}\n```').length, 2, 'a stray word after dsh-ui still opens the card')
const quoted = splitUiFences('```markdown\n```dsh-ui\n{"items":[]}\n```\n```')
assert.equal(quoted.length, 1, 'a dsh-ui line quoted inside a code fence stays markdown')
assert.ok(quoted[0].text.includes('```dsh-ui'), 'the quoted fence keeps its source text')

function collectClassNames(node, out = []) {
  if (node == null) return out
  if (Array.isArray(node)) { for (const child of node) collectClassNames(child, out); return out }
  if (typeof node !== 'object') return out
  if (typeof node.type === 'function') return collectClassNames(node.type(node.props), out)
  if (node.props && node.props.className) out.push(node.props.className)
  return collectClassNames(node.children, out)
}

function collectText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out
  if (Array.isArray(node)) { for (const child of node) collectText(child, out); return out }
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out }
  if (typeof node !== 'object') return out
  if (typeof node.type === 'function') return collectText(node.type(node.props), out)
  return collectText(node.children, out)
}
const viewClasses = (snap) => collectClassNames(StreamView({ useChat: (select) => select(snap) })).join(' ')
const emptyClasses = viewClasses({ order: [], nodes: { get() {} }, timeline: { turnOrder: [], turns: { get() {} } } })
assert.ok(emptyClasses.includes('cgpt-empty-A'), 'empty snapshot renders the fallback empty state')
const fullClasses = viewClasses(snapshot)
assert.ok(fullClasses.includes('cgpt-msg-user') && fullClasses.includes('cgpt-msg-assistant'), 'message snapshot renders user and assistant rows')

/* Incremental projection: a streamed token must not rebuild settled rows. */
const incNodes = new Map()
const incSnapshot = () => ({ order: [...incNodes.keys()], nodes: incNodes, timeline: { turnOrder: [], turns: { get() {} } } })
incNodes.set('u1', node('user', { seq: 1, content: [{ type: 'text', text: '一' }] }))
incNodes.set('a1', node('assistant-step', { status: 'running', turn: 1, blocks: [{ kind: 'text', text: 'A' }] }, 1))
const cache = {}
const firstItems = buildItems(incSnapshot(), cache)
assert.equal(buildItems(incSnapshot(), cache), firstItems, 'an unchanged snapshot returns the cached array')
incNodes.set('a1', node('assistant-step', { status: 'running', turn: 1, blocks: [{ kind: 'text', text: 'AB' }] }, 1))
const grownItems = buildItems(incSnapshot(), cache)
assert.equal(grownItems[0], firstItems[0], 'a settled user row keeps its identity across a streamed token')
assert.equal(grownItems[1].key, firstItems[1].key, 'the re-projected row keeps its key and DOM')
assert.equal(grownItems[1].parts[0].text, 'AB', 'the re-projected row carries the new text')
assert.equal(JSON.stringify(grownItems.map((item) => item.kind)), JSON.stringify(['user', 'assistant']), 'incremental projection matches the full shape')
incNodes.set('u2', node('user', { seq: 2, content: [{ type: 'text', text: '二' }] }))
const appendedItems = buildItems(incSnapshot(), cache)
assert.equal(appendedItems[0], firstItems[0], 'a new turn keeps earlier rows untouched')
assert.equal(appendedItems.length, 3)

/* Windowed DOM: a long thread mounts only the newest rows. */
const longNodes = new Map()
const longOrder = []
for (let index = 0; index < 120; index++) {
  const key = 'w' + index
  longOrder.push(key)
  longNodes.set(key, node('user', { seq: index, content: [{ type: 'text', text: 'm' + index }] }))
}
const longSnapshot = { order: longOrder, nodes: longNodes, timeline: { turnOrder: [], turns: { get() {} } } }
const longView = StreamView({ useChat: (select) => select(longSnapshot) })
assert.ok(collectClassNames(longView).join(' ').includes('cgpt-more'), 'a long thread shows the load-earlier control')
assert.ok(collectText(longView).join(' ').includes('加载更早的 40 条消息'), 'the control reports how many rows are hidden')
assert.equal(collectClassNames(longView).filter((name) => name.includes('cgpt-msg-user')).length, 80, 'only the newest window of rows is mounted')

/* Long session with tools: the cached projection must match a cold full rebuild. */
const heavyNodes = new Map()
const heavyOrder = []
for (let turn = 1; turn <= 300; turn++) {
  for (const [suffix, kind, data] of [
    ['u', 'user', { seq: turn, content: [{ type: 'text', text: '问题 ' + turn }] }],
    ['a', 'assistant-step', { status: 'settled', turn, blocks: [{ kind: 'text', text: '回答 ' + turn }] }],
    ['t', 'tool-call', { root: { phase: 'settled', name: 'mcp__demo__run', argsRaw: '{}', resultRaw: '{"n":' + turn + '}' } }],
  ]) {
    const key = 'h' + turn + suffix
    heavyOrder.push(key)
    heavyNodes.set(key, node(kind, data, turn))
  }
}
const heavySnapshot = () => ({ order: [...heavyOrder], nodes: heavyNodes, timeline: { turnOrder: [], turns: { get() {} } } })
const heavyCache = {}
buildItems(heavySnapshot(), heavyCache)
for (let turn = 1; turn <= 300; turn++) {
  const key = 'h' + turn + 'a'
  heavyNodes.set(key, node('assistant-step', { status: 'running', turn, blocks: [{ kind: 'text', text: '回答 ' + turn + '…' }] }))
  const cached = buildItems(heavySnapshot(), heavyCache)
  if (turn === 300) {
    const cold = buildItems(heavySnapshot(), {})
    assert.equal(JSON.stringify(cached.map((item) => item.key)), JSON.stringify(cold.map((item) => item.key)), 'incremental keys match a cold rebuild on a long threaded session')
    assert.equal(cached.length, cold.length)
    assert.equal(cached[cached.length - 1].parts[0].text, '回答 300…')
  }
}
assert.equal(heavyCache.items.length, buildItems(heavySnapshot(), {}).length, 'the cached projection still holds every row')

/* dsh-ui fences: JSON becomes components, never a code block or markup. */
const uiFence = (payload) => '```dsh-ui\n' + JSON.stringify(payload) + '\n```'

/* The split feeds the assistant row end to end: prose stays prose, fence is a card. */
const mixedText = '第一段\n\n' + uiFence({ items: [{ type: 'callout', content: '卡片结论' }] }) + '\n\n第三段'
const mixedItem = buildItems({ order: ['mix'], nodes: {
  get: () => node('assistant-step', { status: 'closed', turn: 1, blocks: [{ kind: 'text', text: mixedText }] }, 1),
} })[0]
const mixedRow = AssistantMessage({ item: mixedItem, variant: 'A' })
assert.ok(collectText(mixedRow).join(' ').includes('卡片结论'), 'card content reaches the assistant row')
assert.ok(collectText(mixedRow).join(' ').includes('第三段'), 'prose after the card is kept')
assert.ok(collectClassNames(mixedRow).join(' ').includes('cgpt-ui-callout'), 'the fence renders as a card inside the row')

const uiBlocks = renderMarkdown(uiFence({ items: [
  { type: 'card', title: '分组', items: [
    { type: 'stats', items: [{ label: '总数', value: 252 }, { label: '分组', value: 3 }] },
    { type: 'table', columns: ['通道', '产出'], rows: [['mermaid', '架构图'], ['dsh-ui', '卡片']] },
    { type: 'chart', kind: 'bars', title: '分布', data: [{ label: '网络', value: 124 }, { label: '系统', value: 86 }] },
  ] },
  { type: 'steps', steps: [{ title: '读数据' }, { title: '出结论', desc: '带说明' }] },
  { type: 'callout', tone: 'info', content: '结论' },
] }))
const uiClasses = collectClassNames(uiBlocks).join(' ')
const uiTextAll = collectText(uiBlocks).join(' ')
assert.ok(uiClasses.includes('cgpt-ui-card'), 'dsh-ui fence renders a card')
assert.ok(uiClasses.includes('cgpt-ui-table'), 'table item renders a table')
assert.ok(uiClasses.includes('cgpt-ui-bar-fill'), 'chart renders bars')
assert.ok(!uiClasses.includes('cgpt-code'), 'dsh-ui fence is not dumped as code')
assert.ok(uiTextAll.includes('252') && uiTextAll.includes('网络') && uiTextAll.includes('读数据'))
assert.ok(uiTextAll.includes('数据'), 'chart keeps the local data-table toggle')
{
  const buttons = []
  const walk = (node) => {
    if (node == null || typeof node !== 'object') return
    if (Array.isArray(node)) { node.forEach(walk); return }
    if (node.type === 'button') buttons.push(node.props)
    if (typeof node.type === 'function') walk(node.type(node.props))
    walk(node.children)
  }
  walk(renderMarkdown(uiFence({ items: [{ type: 'chart', kind: 'bars', data: [{ label: 'A', value: 1 }] }] })))
  assert.equal(buttons.length, 2, 'chart renders two view toggles')
  assert.ok(buttons.every((props) => props.type === 'button' && typeof props['aria-pressed'] === 'boolean'), 'view toggles are buttons exposing aria-pressed')
  assert.deepEqual(buttons.map((props) => props['aria-pressed']), [true, false], 'the active view is pressed')
}

const partial = renderMarkdown('```dsh-ui\n{"items":[{"type":"stat","label":"总')
assert.ok(collectClassNames(partial).join(' ').includes('cgpt-ui-pending'), 'truncated fence shows a placeholder')
assert.ok(collectText(partial).join(' ').includes('组件数据不完整'))

assert.doesNotThrow(() => renderMarkdown(uiFence({ items: [{ type: 'nope' }, null, 42, { type: 'chart', data: [] }] })))
assert.ok(!collectClassNames(renderMarkdown(uiFence({ items: [{ type: 'nope' }] }))).join(' ').includes('cgpt-ui-card'), 'unknown types render nothing')

const stepTones = collectClassNames(renderMarkdown(uiFence({
  items: [{ type: 'steps', steps: [{ title: 'a', state: 'done' }, { title: 'b', state: 'failed' }, { title: 'c', state: 'todo' }] }],
}))).join(' ')
assert.ok(stepTones.includes('cgpt-ui-tone-success') && stepTones.includes('cgpt-ui-tone-danger'), 'step state drives its tone, not the unused tone field')

assert.ok(collectText(renderMarkdown(uiFence({
  items: [{ type: 'stats', items: [{ type: 'nope', label: 'X', value: 7 }] }],
}))).join(' ').includes('7'), 'a stats entry cannot override its own type')

let deep = { type: 'card', items: [] }
for (let i = 0; i < 40; i++) deep = { type: 'card', items: [deep] }
const deepUi = collectClassNames(renderMarkdown(uiFence({ items: [deep] }))).join(' ')
assert.ok((deepUi.match(/cgpt-ui-card/g) || []).length <= 9, 'nested cards stop at the depth cap')

const note = (text) => ({ item: mod.__test.markItem({ kind: 'note', key: 'note-1', text, summary: '' }) })
assert.equal(mod.__test.sameMessage(note('3/10'), note('4/10')), false, 'an equal-length note rewrite renders')
assert.equal(mod.__test.sameMessage(note('3/10'), note('3/10')), true, 'unchanged note skips')

const injected = collectText(renderMarkdown(uiFence({ items: [{ type: 'callout', content: '<img src=x onerror=alert(1)>' }] }))).join(' ')
assert.ok(injected.includes('<img src=x onerror=alert(1)>'), 'component text is never parsed as markup')

const manyRows = collectText(renderMarkdown(uiFence({
  items: [{ type: 'table', columns: ['n'], rows: Array.from({ length: 61 }, (_, i) => ['r' + i]) }],
}))).join(' ')
assert.ok(manyRows.includes('r59') && !manyRows.includes('r60'), 'table rows are capped')

const progressText = (row) => collectText(renderMarkdown(uiFence({ items: [{ type: 'progress', items: [row] }] }))).join(' ')
assert.ok(progressText({ label: 'x', value: 30, max: 60 }).includes('30 / 60'), 'a valid max renders value / max')
assert.ok(progressText({ label: 'x', value: 40 }).includes('40 / 100'), 'a missing max falls back to the protocol default')
const zeroMaxText = progressText({ label: 'x', value: 5, max: 0 })
assert.ok(zeroMaxText.includes('5'), 'an invalid-max row still shows its value')
assert.ok(!zeroMaxText.includes('100'), 'an invalid max is never replaced by a fabricated 100')
assert.ok(!collectClassNames(renderMarkdown(uiFence({ items: [{ type: 'progress', items: [{ label: 'x', value: 5, max: 0 }] }] }))).join(' ').includes('cgpt-ui-progress-track'), 'an invalid max drops the bar instead of faking a scale')

/* Row memo: settled rows must be skippable, live rows must never be skipped. */
const { markItem, sameMessage } = mod.__test
const settle = (extra) => markItem(Object.assign({
  kind: 'assistant', key: 'assistant-1', turn: 1, parts: [{ type: 'text', text: 'ok' }],
  running: false, interrupted: false, settled: true, closed: true, pending: false,
  time: 2, tail: {}, usage: { totalTokens: 5 }, attachments: 0,
}, extra))
const view = (item, variant = 'A') => ({ item, variant })

assert.equal(sameMessage(view(settle()), view(settle())), true, 'identical settled rows skip')
assert.equal(sameMessage(view(settle()), view(settle({ parts: [{ type: 'text', text: 'ok!' }] }))), false, 'grown text re-renders')
assert.equal(sameMessage(view(settle()), view(settle(), 'C')), false, 'variant switch re-renders')
assert.equal(sameMessage(view(settle({ running: true, closed: false })), view(settle({ running: true, closed: false }))), false, 'live row always re-renders')
assert.equal(sameMessage(view(settle({ usage: { totalTokens: 9 } })), view(settle())), false, 'usage change re-renders')
assert.equal(sameMessage(view(settle({ parts: [{ type: 'text', text: 'ok' }] })), view(settle({ parts: [{ type: 'text', text: 'OK' }] }))), false, 'an equal-length assistant rewrite re-renders')
/* Property: different same-length strings must invalidate memoization (deterministic sampling). */
for (let i = 0; i < 32; i++) {
  const pick = (salt) => String.fromCharCode(0x4e00 + ((i * 2654435761 + salt * 40503) % 0x5000))
  assert.equal(sameMessage(
    view(settle({ parts: [{ type: 'text', text: pick(1) + '尾' }] })),
    view(settle({ parts: [{ type: 'text', text: pick(2) + '尾' }] })),
  ), false,
    'same-length assistant rewrites render (i=' + i + ')'
  )
}

const twoTurns = {
  order: ['u1', 'a1', 'x1', 'u2', 'a2'],
  nodes: {
    get(key) {
      return {
        u1: { kind: 'user', data: { time: 1, content: [{ type: 'text', text: 'one' }] } },
        a1: { kind: 'assistant-step', data: { status: 'settled', time: 2, blocks: [{ kind: 'text', text: 'first' }] }, location: { kind: 'turn', turn: { turn: 1 } } },
        x1: { kind: 'turn-tail', data: { turn: 1, tokenUsage: { totalTokens: 3 } }, location: { kind: 'turn', turn: { turn: 1 } } },
        u2: { kind: 'user', data: { time: 3, content: [{ type: 'text', text: 'two' }] } },
        a2: { kind: 'assistant-step', data: { status: 'running', time: 4, blocks: [{ kind: 'text', text: 'sec' }] }, location: { kind: 'turn', turn: { turn: 2 } } },
      }[key]
    },
  },
  timeline: { turnOrder: [1, 2], turns: { get: () => ({ status: 'open' }) } },
}
const built = buildItems(twoTurns)
assert.equal(built.length, 4)
assert.equal(built[0].live, false)
assert.equal(built[3].live, true, 'streaming row stays live')

/* OpenUI Lang fences: the static subset renders through the same card items. */
const openuiFence = (source) => '```openui\n' + source + '\n```'
const openuiSource = [
  'root = Card("发布状态", [c1, t1, text1])',
  'c1 = Callout("全部通过", "success")',
  't1 = Table(["环境", "状态"], [["prod", "ok"]])',
  'text1 = Text("补充说明")',
].join('\n')
const openuiParts = splitUiFences('前\n' + openuiFence(openuiSource) + '\n后')
assert.equal(openuiParts.length, 3, 'an openui fence splits the markdown in two')
assert.equal(openuiParts[1].lang, 'openui')
assert.equal(openuiParts[1].pending, false)
const openuiRow = renderMarkdown(openuiFence(openuiSource))
const openuiTextAll = collectText(openuiRow).join(' ')
const openuiClasses = collectClassNames(openuiRow).join(' ')
assert.ok(openuiTextAll.includes('发布状态') && openuiTextAll.includes('全部通过'), 'openui components reach the card')
assert.ok(openuiTextAll.includes('prod') && openuiTextAll.includes('补充说明'))
assert.ok(openuiClasses.includes('cgpt-ui-callout') && openuiClasses.includes('cgpt-ui-table'), 'openui props map onto card components')
assert.ok(!openuiClasses.includes('cgpt-code'), 'an openui fence is not dumped as code')

/* Objects, nesting and forward references: the rest of the static grammar. */
const nested = mod.__test.openuiProgram([
  'root = Stack([header, grid1])',
  'header = Text("概览")',
  'grid1 = Grid(2, [s1, s2])',
  's1 = Stat("服务", 12, "+2", "success")',
  's2 = Stat("延迟", "38ms")',
].join('\n'))
assert.equal(nested.items[0].type, 'card')
assert.equal(nested.items[0].items[1].type, 'grid')
assert.equal(nested.items[0].items[1].cols, 2)
assert.equal(nested.items[0].items[1].items[0].value, 12)

/* Anything beyond the static subset keeps its source instead of guessing. */
const unsupported = collectText(renderMarkdown(openuiFence('root = $card'))).join(' ')
assert.ok(unsupported.includes('OpenUI 内容无法渲染'))
const cycle = collectText(renderMarkdown(openuiFence('root = Card("a", [root])'))).join(' ')
assert.ok(cycle.includes('引用成环'), 'a self reference reports a cycle')
const unterminated = collectText(renderMarkdown('```openui\nroot = Card("标题")')).join(' ')
assert.ok(unterminated.includes('OpenUI 内容未完整'), 'a mid-stream fence shows a pending placeholder')
const unknown = collectText(renderMarkdown(openuiFence('root = Mystery("未知组件", [Callout("子节点")])'))).join(' ')
assert.ok(unknown.includes('子节点'), 'an unknown component keeps its children')
const quotedOpenui = splitUiFences('```markdown\n```openui\nroot = Card("x")\n```\n```')
assert.equal(quotedOpenui.length, 1, 'an openui fence quoted inside markdown stays text')

/* A table's columns and body must stay distinct, with or without a title. */
for (const title of ['', '"概览", ']) {
  for (let n = 1; n <= 4; n++) {
    const columns = Array.from({ length: n }, (_, i) => '列' + i)
    const rows = [columns.map((_, i) => i), columns.map(() => '值')]
    const table = mod.__test.openuiProgram(`root = Table(${title}${JSON.stringify(columns)}, ${JSON.stringify(rows)})`).items[0]
    assert.equal(JSON.stringify([table.columns, table.rows]), JSON.stringify([columns, rows]))
  }
}

for (const n of [1, 2, 5]) {
  const stats = Array.from({ length: n }, (_, i) => `Stat("指标${i}", ${i})`)
  const text = collectText(renderMarkdown(openuiFence(`root = Stats([${stats}])`)))
  for (let i = 0; i < n; i++) assert.ok(text.includes('指标' + i) && text.includes(String(i)))
}

/* A short program may reuse references, but expansion is bounded before rendering. */
for (const count of [2, 3, 4]) {
  const lines = ['x0 = Text("ok")']
  for (let i = 1; i <= 13; i++) lines.push(`x${i} = Stack([${Array(count).fill('x' + (i - 1))}])`)
  assert.doesNotThrow(() => mod.__test.openuiProgram([...lines, 'root = x1'].join('\n')))
  assert.throws(() => mod.__test.openuiProgram([...lines, 'root = x13'].join('\n')), /超出/)
}

/* Equal-length changes in displayed content must invalidate settled rows. */
for (const text of ['甲', '乙', '丙']) {
  for (const make of [
    (s) => markItem({ kind: 'user', key: 'u', text: s }),
    (s) => markItem({ kind: 'note', key: 'n', summary: s }),
    (s) => settle({ parts: [{ type: 'tool', tool: { kind: 'tool-result', content: [{ type: 'text', text: s }] } }] }),
  ]) assert.equal(sameMessage(view(make(text)), view(make('改'))), false)
}

/* Examples inside longer backtick and tilde fences stay literal; the next card does not. */
for (const marker of ['~~~~', '~~~', '````', '`````']) {
  const example = [marker + 'md', openuiFence(openuiSource), uiFence({ items: [] }), marker].join('\n')
  const parts = splitUiFences(example + '\n' + openuiFence(openuiSource))
  assert.equal(parts[0].text, example)
  assert.equal(parts[1].lang, 'openui')
  assert.equal(parts.length, 2)
}

/* Malformed scalar fields must not take down adjacent cards or the whole view. */
for (const value of [{ toString: null }, [{ toString: 'x' }], { valueOf: 3, toString: 0 }]) {
  for (const item of [{ type: 'callout', content: value }, { type: 'progress', items: [{ value }] }, { type: 'chart', data: [{ value }] }]) {
    const fields = collectText(renderMarkdown(uiFence({ items: [item, { type: 'text', content: '保留' }] })))
    assert.ok(fields.includes('保留'))
  }
}

for (const src of ['{}', '{type: "not-a-component"}', '[]', 'Missing(1, 2, 3)', 'Card("x", [undefinedName])']) {
  const text = collectText(renderMarkdown(openuiFence('root = ' + src)))
  assert.ok(text.includes('OpenUI 内容无法渲染') && text.includes('root = ' + src))
}

/* An omitted component or truncated list must always have an original-data path. */
for (const type of ['button', 'choices', 'unknown']) {
  const content = uiFence({ items: [{ type: 'card', items: [{ type }] }] })
  assert.ok(collectText(renderMarkdown(content)).join('').includes('查看完整原文'))
}

for (const n of [1, 3, 9]) {
  const columns = Array(8 + n).fill('列')
  const rows = Array(60 + n).fill(['行'])
  const data = Array(12 + n).fill({ label: 'A', value: 2 })
  for (const content of [uiFence([{ type: 'table', columns }]), uiFence([{ type: 'chart', data }]),
    openuiFence(`root = Table(["列"], ${JSON.stringify(rows)})`)]) {
    assert.ok(collectText(renderMarkdown(content)).join('').includes('查看完整原文'))
  }
}

for (const n of [1, 2, 4]) {
  const leaf = 'Text("末尾")'
  const programs = [
    '[' + Array(24 + n).fill(leaf).join(',') + ']',
    'Stack(['.repeat(8 + n) + leaf + '])'.repeat(8 + n),
    'Stack([' + Array(10 + n).fill('Stack([' + Array(20).fill(leaf).join(',') + '])').join(',') + '])',
  ]
  for (const program of programs) {
    const text = collectText(renderMarkdown(openuiFence('root = ' + program))).join('')
    assert.match(text, /超出显示上限.*查看完整原文/)
  }
}
assert.ok(!collectText(openuiRow).join('').includes('查看完整原文'), 'complete cards need no truncation notice')

/* Incomplete fences may preview whole children, never turn on draft actions. */
for (const text of ['首项', '{}]) "\\', "中\n文"]) {
  const quoted = JSON.stringify(text)
  const inputs = [
    '```openui\nroot = Card("卡", [Text(' + quoted + '), Text("半',
    '```openui\nroot = Stack([a, b])\na = Text(' + quoted + ')\nb = Text(',
    '```dsh-ui\n{"items":[{"type":"text","content":' + quoted + '},{"type":"text","content":"未',
  ]
  for (const prefix of inputs) {
    const tree = renderMarkdown(prefix)
    assert.ok(collectText(tree).includes(text), prefix)
    assert.ok(collectClassNames(tree).includes('cgpt-ui-pending'))
  }
}

/* Exactly one chart view is pressed, independent of chart type. */
for (const kind of ['bars', 'line', 'donut']) {
  const tree = renderMarkdown(uiFence([{ type: 'chart', kind, data: [] }]))
  const states = []
  function visit(node) {
    if (Array.isArray(node)) return node.forEach(visit)
    if (!node || typeof node !== 'object') return
    if (typeof node.type === 'function') return visit(node.type(node.props))
    if (node.type === 'button') states.push(node.props['aria-pressed'])
    visit(node.children)
  }
  visit(tree)
  assert.deepEqual(states, [true, false])
}

/* A fresh plain result object can be equal. Any visible change must invalidate it. */
for (const s of ['甲', '🚲', 'x'.repeat(300)]) {
  const row = (extra = {}) => view(settle({ parts: [{ type: 'tool', tool: {
    kind: 'tool-result', name: 'demo', argsRaw: s, content: [{ type: 'text', text: s }], ...extra,
  } }] }))
  assert.ok(sameMessage(row(), row()))
  for (const change of [{ argsRaw: '改' }, { name: 'changed' }, { callTime: 0, time: 5 },
    { isError: true }, { content: [{ type: 'text', text: '改' }] }, { subCalls: [{}] }]) {
    assert.equal(sameMessage(row(), row(change)), false)
  }
}

/* Only an empty, idle, attachment-free host draft admits a preview. */
for (const rev of [0, 1, 275]) {
  const state = { draftRev: rev, draft: '', attachmentIds: [], phase: 'plain' }
  assert.equal(mod.__test.draftRevision(state), rev)
  for (const change of [{ draft: ' ' }, { draft: '已有' }, { attachmentIds: ['id'] }, { phase: 'sending' }]) {
    assert.equal(mod.__test.draftRevision({ ...state, ...change }), null)
  }
}
const uiForm = 'root = Card("配置", [Choices("选项", ["A", "B"]), Select("版本", ["v1"]), Input("备注"), Collapse("更多", [Text("提示")]), Button("应用", "draft")])'
for (const fence of [openuiFence(uiForm), uiFence(mod.__test.openuiProgram(uiForm))]) {
  const classes = collectClassNames(renderMarkdown(fence)).flatMap((value) => value.split(' '))
  for (const name of ['choices', 'field', 'collapse', 'action']) assert.ok(classes.includes('cgpt-ui-' + name))
  assert.ok(!collectClassNames(renderMarkdown(fence.slice(0, -3))).includes('cgpt-ui-action'))
}
for (const action of ['send', 'run', { command: 'x' }, null]) {
  const tree = renderMarkdown(uiFence([{ type: 'button', label: 'Go', action }]))
  assert.ok(!collectClassNames(tree).includes('cgpt-ui-action'))
  assert.ok(collectText(tree).join('').includes('查看完整原文'))
}

/* A malformed child list must not silently drop data or allow a draft. */
for (const type of ['collapse', 'card', 'grid', 'row', 'col', 'tags', 'stats', 'progress']) {
  for (const items of ['不可丢失', { label: 'X' }, 7, false, null]) {
    const [fence] = renderMarkdown(uiFence([{ type, items }, { type: 'button', label: '应用', action: 'draft' }]))
    const tree = fence.type(fence.props)
    assert.ok(collectText(tree).join('').includes('查看完整原文'), type + ': ' + JSON.stringify(items))
    assert.equal(tree.props.blocked, true)
  }
}

/* New chat snapshots must not broadcast an unchanged draft to every row. */
{
  const { mod, ReactStub } = await loadClient()
  let view, previous, cached
  mod.apply({ slots: { inject: (_, run) => run(), register: (_, component) => { view = component } } })
  ReactStub.useMemo = (make, deps) => {
    if (!previous || deps.some((v, i) => v !== previous[i])) cached = make()
    previous = deps
    return cached
  }
  const host = { sessionId: 'one', inputActions: {}, useInput: () => {} }
  const context = (props) => view({ ...props, useChat: () => {} }).children[0].props.value
  for (const change of [{ sessionId: 'two' }, { inputActions: {} }, { useInput: () => {} }]) {
    const before = context(host)
    assert.equal(context(host), before)
    assert.notEqual(context({ ...host, ...change }), before)
  }
}

/* A host without the shared UI module must still load and show text. */
{
  const bare = await loadClient(undefined, { withoutHostUi: true })
  const tree = bare.mod.__test.MarkdownBody({ text: '仍然 **可见**', streaming: false })
  assert.ok(collectText(tree).join('').includes('仍然'), 'missing host markdown degrades to plain text')
  const row = bare.mod.__test.AssistantMessage({ item: bare.mod.__test.markItem({
    kind: 'assistant', key: 'assistant-bare', turn: 1, parts: [{ type: 'text', text: '仍然可见' }],
    running: false, interrupted: false, settled: true, closed: true, pending: false, time: 1, tail: {}, usage: {}, attachments: 0,
  }), variant: 'A' })
  assert.ok(collectText(row).join('').includes('仍然可见'), 'a row renders without the copy hook')
}

/* Feature switches: Host Config declarations, defaults, toggles and persistence. */
const settingKeys = ['cards', 'openui', 'draft', 'windowing', 'copy', 'tools', 'reasoning', 'usage']
assert.equal(mod.__test.SETTING_DEFS.map((def) => def.key).join(','), settingKeys.join(','), 'every existing feature has a settings row')
assert.ok(settingKeys.every((key) => mod.__test.DEFAULT_SETTINGS[key] === true), 'all switches default on')
assert.equal(JSON.stringify(mod.__test.normalizeSettings({ cards: false })), JSON.stringify({ cards: false, openui: true, draft: true, windowing: true, copy: true, tools: true, reasoning: true, usage: true }))
assert.ok(settingKeys.every((key) => mod.__test.normalizeSettings({})[key] === true), 'missing fields fall back to on')

const hostIndex = await readFile(new URL('../index.js', import.meta.url), 'utf8')
assert.match(hostIndex, /export const Config = z\.object\(/)
for (const key of settingKeys) {
  assert.match(hostIndex, new RegExp('\\b' + key + ': z\\.boolean\\(\\)\\.default\\(true\\)\\.volatile\\(\\)'), key + ' is a volatile host config field')
}
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
assert.ok(pkg.keywords.includes('dsh-plugin'))
assert.equal(pkg.repository.url, 'git+https://github.com/ashllll/dsh-cgpt-stream.git')
assert.ok(pkg.peerDependencies['@deepseek-ai/schemastery'])
assert.ok(pkg.dsh.client.inject.includes('remote.settings'))

function makeSettingsServer(initial) {
  let value = { ...mod.__test.DEFAULT_SETTINGS, ...(initial || {}) }
  let revision = 5
  let refused = false
  const updates = []
  const remote = { settings: {
    async describe() {
      return { ok: true, value: { namespaces: [
        { ns: 'other', value: { enabled: true }, revision: 1 },
        { ns: 'dsh-cgpt-stream', value: { ...value }, schema: { dict: { cards: {}, windowing: {} } }, revision },
      ], writable: true } }
    },
    async update(ns, patch, rev) {
      updates.push([ns, patch, rev])
      if (refused) return { ok: false, error: { message: 'denied' } }
      value = { ...value, ...patch }
      revision++
      return { ok: true, value: { ...value } }
    },
  } }
  return { remote, updates, getValue: () => ({ ...value }), setRefused: (next) => { refused = next } }
}

/* Namespace preference, defaults, optimistic toggle, persistence and reload. */
{
  const server = makeSettingsServer()
  const store = mod.__test.createSettingsStore(server.remote)
  assert.equal(store.getState().phase, 'loading')
  let notified = 0
  const unsubscribe = store.subscribe(() => { notified++ })
  const loaded = await store.load()
  assert.equal(loaded.phase, 'ready')
  assert.equal(loaded.ns, 'dsh-cgpt-stream', 'exact entry id wins over another namespace')
  assert.equal(loaded.revision, 5)
  assert.ok(settingKeys.every((key) => loaded.settings[key] === true))
  assert.ok(notified >= 1)
  const saving = store.toggle('cards', false)
  assert.equal(store.getState().settings.cards, false, 'toggle applies immediately')
  assert.equal(store.getState().pending, true)
  const saved = await saving
  assert.equal(saved.settings.cards, false)
  assert.equal(saved.pending, false)
  assert.equal(saved.revision, 6, 'revision follows the persisted write')
  assert.equal(JSON.stringify(server.updates), JSON.stringify([['dsh-cgpt-stream', { cards: false }, 5]]))
  assert.ok(notified >= 3)
  await store.toggle('cards', false)
  assert.equal(server.updates.length, 1, 'an unchanged toggle does not write')
  await store.toggle('missing', false)
  assert.equal(server.updates.length, 1, 'unknown keys are ignored')
  const reloaded = await mod.__test.createSettingsStore(server.remote).load()
  assert.equal(reloaded.settings.cards, false, 'settings survive a reload')
  assert.equal(reloaded.revision, 6)
  await store.toggle('cards', true)
  assert.equal(server.updates.at(-1)[2], 6, 'next write carries the refreshed revision')
  assert.equal((await mod.__test.createSettingsStore(server.remote).load()).settings.cards, true)

  /* A refused write rolls back and keeps the refreshed revision. */
  server.setRefused(true)
  const rolled = await store.toggle('openui', false)
  assert.equal(rolled.settings.openui, true, 'refusal rolls the switch back')
  assert.equal(rolled.pending, false)
  assert.match(rolled.error, /denied/)
  assert.equal(JSON.stringify(server.updates.at(-1)), JSON.stringify(['dsh-cgpt-stream', { openui: false }, 7]))
  assert.equal(rolled.revision, 7)
  unsubscribe()
}

/* Shape fallback finds a renamed mount; missing service and errors stay local. */
{
  const renamed = { settings: {
    async describe() { return { ok: true, value: { namespaces: [{ ns: 'renamed', value: { windowing: false }, schema: { dict: { cards: {}, windowing: {} } }, revision: 2 }], writable: false } } },
    async update() { throw new Error('must not update when read-only') },
  } }
  const read = await mod.__test.readSettings(renamed)
  assert.equal(read.ns, 'renamed')
  assert.equal(read.settings.windowing, false)
  assert.equal(read.writable, false)
  const store = mod.__test.createSettingsStore(renamed)
  const state = await store.load()
  assert.equal(state.writable, false)
  const local = await store.toggle('draft', false)
  assert.equal(local.settings.draft, false, 'read-only settings still apply for the session')
  const offline = await mod.__test.createSettingsStore(null).toggle('usage', false)
  assert.equal(offline.settings.usage, false)
  assert.equal(offline.phase, 'unavailable')
  const broken = { settings: {
    async describe() { return { ok: false, error: { message: 'settings offline' } } },
  } }
  const brokenStore = mod.__test.createSettingsStore(broken)
  const failed = await brokenStore.load()
  assert.equal(failed.phase, 'error')
  assert.match(failed.error, /settings offline/)
  assert.equal((await brokenStore.toggle('tools', false)).settings.tools, false)
  let updateArgs = null
  const recorder = { settings: { async update(...args) { updateArgs = args; return { ok: true, value: {} } } } }
  await mod.__test.writeSettings(recorder, 'ns', null, { cards: false })
  assert.equal(updateArgs.length, 2, 'no revision is sent before describe returns one')
  await mod.__test.writeSettings(recorder, 'ns', 4, { cards: true })
  assert.equal(updateArgs[2], 4)
}

/* The panel exposes all switches, style buttons and lock/error states. */
function collectRaw(node, out = []) {
  if (node == null || typeof node !== 'object') return out
  if (Array.isArray(node)) { for (const child of node) collectRaw(child, out); return out }
  if (typeof node.type === 'function' || typeof node.type === 'string') out.push(node)
  if (Array.isArray(node.children)) for (const child of node.children) collectRaw(child, out)
  if (node.props && typeof node.props === 'object') {
    for (const [key, value] of Object.entries(node.props)) {
      if (key !== 'children' && Array.isArray(value)) collectRaw(value, out)
    }
  }
  return out
}
{
  const panelState = { settings: { ...mod.__test.DEFAULT_SETTINGS, cards: false }, phase: 'ready', supported: true, writable: true, ns: 'dsh-cgpt-stream', revision: 2, pending: false, error: '' }
  const toggles = []
  const variants = []
  const tree = mod.__test.SettingsPanel({ state: panelState, variant: 'B', onClose() {}, onVariant: (id) => variants.push(id), onToggle: (key, value) => toggles.push([key, value]) })
  const nodes = collectRaw(tree)
  const switches = nodes.filter((node) => node.type === 'input' && node.props.role === 'switch')
  assert.equal(switches.length, 8)
  assert.equal(switches.map((node) => node.props['data-cgpt-setting']).join(','), settingKeys.join(','))
  assert.equal(switches.find((node) => node.props['data-cgpt-setting'] === 'cards').props.checked, false)
  assert.equal(switches.find((node) => node.props['data-cgpt-setting'] === 'openui').props.checked, true)
  assert.ok(switches.every((node) => node.props.disabled === false))
  switches.find((node) => node.props['data-cgpt-setting'] === 'cards').props.onChange()
  assert.equal(JSON.stringify(toggles), JSON.stringify([['cards', true]]))
  const styleButtons = nodes.filter((node) => node.type === 'button' && String(node.props.className).includes('cgpt-settings-style'))
  assert.equal(styleButtons.length, 3, 'all three styles stay selectable in the panel')
  const activeStyle = styleButtons.find((node) => node.props['aria-pressed'] === true)
  assert.ok(collectText(activeStyle).join(' ').includes('终端'), 'the current variant is marked active')
  styleButtons.find((node) => node.props.title.includes('卡片化')).props.onClick()
  assert.equal(variants.at(-1), 'C')
  assert.ok(collectText(tree).join(' ').includes('设置保存在插件配置中'))
  const pendingPanel = collectRaw(mod.__test.SettingsPanel({ state: { ...panelState, pending: true }, variant: 'A', onClose() {}, onVariant() {}, onToggle() {} }))
  assert.ok(pendingPanel.filter((node) => node.props.role === 'switch').every((node) => node.props.disabled === true), 'pending writes lock switches')
  const readOnlyPanel = collectRaw(mod.__test.SettingsPanel({ state: { ...panelState, writable: false, error: '保存失败' }, variant: 'A', onClose() {}, onVariant() {}, onToggle() {} }))
  assert.ok(readOnlyPanel.filter((node) => node.props.role === 'switch').every((node) => node.props.disabled === true))
  assert.ok(collectText(readOnlyPanel).join(' ').includes('设置当前为只读'))
  assert.ok(readOnlyPanel.some((node) => node.props.role === 'alert'))
}

/* Off switches take effect in rendering immediately. */
{
  const cardFence = uiFence([{ type: 'callout', content: '卡片结论' }])
  const openuiSource = '```openui\nroot = Card("标题", [Text("内容")])\n```'
  const plain = splitUiFences('a\n' + cardFence + '\nb\n' + openuiSource)
  assert.equal(plain.map((part) => part.kind).join(','), 'md,ui,md,ui')
  assert.equal(splitUiFences(cardFence, { cards: false }).map((part) => part.kind).join(','), 'md', 'cards off leaves the fence to markdown')
  assert.equal(splitUiFences(openuiSource, { openui: false }).map((part) => part.kind).join(','), 'md', 'openui off leaves the fence to markdown')
  const cardsOffParts = splitUiFences('a\n' + cardFence + '\n' + openuiSource, { cards: false, openui: true })
  assert.equal(cardsOffParts.map((part) => part.kind).join(','), 'md,ui')
  const cardsOffTree = MarkdownBody({ text: 'a\n' + cardFence, settings: { ...mod.__test.DEFAULT_SETTINGS, cards: false } })
  assert.ok(!collectClassNames(cardsOffTree).includes('cgpt-ui-callout'))
  assert.ok(collectText(cardsOffTree).join(' ').includes('```dsh-ui'), 'raw fence text remains visible')

  const draftFence = uiFence([{ type: 'text', content: '保留文本' }, { type: 'input', label: '备注' }, { type: 'button', label: '应用', action: 'draft' }])
  const draftOn = MarkdownBody({ text: draftFence, settings: mod.__test.DEFAULT_SETTINGS })[0]
  const draftOnInner = draftOn.type(draftOn.props)
  assert.equal(draftOnInner.type.name, 'UiDraft')
  assert.ok(collectRaw(draftOnInner).some((node) => node.props['data-cgpt-draft'] === '应用'))
  const draftOff = MarkdownBody({ text: draftFence, settings: { ...mod.__test.DEFAULT_SETTINGS, draft: false } })[0]
  const draftOffInner = draftOff.type(draftOff.props)
  assert.equal(draftOffInner.type, 'div', 'draft off does not wrap the card in UiDraft')
  const draftOffNodes = collectRaw(draftOffInner)
  assert.ok(!draftOffNodes.some((node) => node.props['data-cgpt-draft']), 'draft buttons disappear')
  assert.ok(!draftOffNodes.some((node) => node.props['data-cgpt-field'] || node.type === 'input' || node.type === 'select'), 'input controls disappear')
  assert.ok(collectText(draftOffInner).join(' ').includes('保留文本'), 'non-draft content stays')
  assert.ok(!collectText(draftOffInner).join(' ').includes('查看完整原文'), 'disabled controls are not reported as invalid')

  const rowSource = buildItems(snapshot)[1]
  const hiddenRow = AssistantMessage({ item: rowSource, variant: 'A', settings: { ...mod.__test.DEFAULT_SETTINGS, reasoning: false, tools: false, usage: false, copy: false } })
  const hiddenClasses = collectClassNames(hiddenRow).join(' ')
  assert.ok(!hiddenClasses.includes('cgpt-reason'), 'reasoning off hides the block')
  assert.ok(!hiddenClasses.includes('cgpt-tool'), 'tools off hides tool cards')
  assert.ok(!hiddenClasses.includes('cgpt-usage'), 'usage off hides token stats')
  assert.ok(!hiddenClasses.includes('cgpt-copy'), 'copy off hides the copy action')
  assert.ok(collectText(hiddenRow).join(' ').includes('答案'), 'prose stays visible')
  const shownClasses = collectClassNames(AssistantMessage({ item: rowSource, variant: 'A' })).join(' ')
  assert.ok(shownClasses.includes('cgpt-reason') && shownClasses.includes('cgpt-tool') && shownClasses.includes('cgpt-usage') && shownClasses.includes('cgpt-copy'))
  const userItem = buildItems(snapshot)[0]
  assert.ok(!collectClassNames(mod.__test.UserMessage({ item: userItem, variant: 'A', settings: { ...mod.__test.DEFAULT_SETTINGS, copy: false } })).join(' ').includes('cgpt-copy'))

  const noWindow = StreamView({ useChat: (select) => select(longSnapshot), settings: { ...mod.__test.DEFAULT_SETTINGS, windowing: false } })
  assert.ok(!collectClassNames(noWindow).join(' ').includes('cgpt-more'), 'windowing off hides the load-earlier control')
  assert.equal(collectClassNames(noWindow).filter((name) => name.includes('cgpt-msg-user')).length, 120, 'windowing off mounts every row')

  const settled = buildItems({ order: ['settled'], nodes: { get: () => node('assistant-step', { status: 'settled', turn: 1, blocks: [{ kind: 'text', text: '完成' }] }, 1) } })[0]
  assert.equal(mod.__test.sameMessage({ item: settled, variant: 'A', settings: mod.__test.DEFAULT_SETTINGS }, { item: settled, variant: 'A', settings: mod.__test.DEFAULT_SETTINGS }), true)
  assert.equal(mod.__test.sameMessage({ item: settled, variant: 'A', settings: mod.__test.DEFAULT_SETTINGS }, { item: settled, variant: 'A', settings: { ...mod.__test.DEFAULT_SETTINGS, copy: false } }), false, 'a settings change re-renders memoized rows')
}

/* The gear opens the panel and its switches call the host toggle callback. */
{
  const env = await loadClient(undefined, { stateful: true })
  const emptySnap = { order: [], nodes: { get() {} }, timeline: { turnOrder: [], turns: { get() {} } } }
  const toggled = []
  const props = { useChat: (select) => select(emptySnap), settings: env.mod.__test.DEFAULT_SETTINGS, onToggleSetting: (key, value) => toggled.push([key, value]) }
  env.hooks.reset()
  let tree = env.mod.__test.StreamView(props)
  const gear = collectRaw(tree).find((node) => node.type === 'button' && node.props['aria-label'] === '视图设置')
  assert.ok(gear, 'the gear button is present')
  assert.equal(gear.props['aria-expanded'], false)
  assert.ok(!collectRaw(tree).some((node) => typeof node.type === 'function' && node.type.name === 'SettingsPanel'))
  gear.props.onClick()
  env.hooks.reset()
  tree = env.mod.__test.StreamView(props)
  const panelElement = collectRaw(tree).find((node) => typeof node.type === 'function' && node.type.name === 'SettingsPanel')
  assert.ok(panelElement, 'clicking the gear opens the settings panel')
  const dialog = collectRaw(panelElement.type(panelElement.props)).find((node) => node.props.role === 'dialog')
  assert.ok(dialog, 'the panel renders a dialog')
  assert.equal(collectRaw(tree).find((node) => node.type === 'button' && node.props['aria-label'] === '视图设置').props['aria-expanded'], true)
  const switchNodes = collectRaw(dialog).filter((node) => node.props.role === 'switch')
  assert.equal(switchNodes.length, 8)
  switchNodes.find((node) => node.props['data-cgpt-setting'] === 'cards').props.onChange()
  assert.equal(JSON.stringify(toggled), JSON.stringify([['cards', false]]))
  collectRaw(dialog).find((node) => node.props['aria-label'] === '关闭设置').props.onClick()
  env.hooks.reset()
  tree = env.mod.__test.StreamView(props)
  assert.ok(!collectRaw(tree).some((node) => typeof node.type === 'function' && node.type.name === 'SettingsPanel'))
}

/* RootView captures ctx.remote, loads persisted switches and feeds the view. */
{
  const env = await loadClient(undefined, { stateful: true })
  const server = makeSettingsServer({ cards: false })
  let registered = null
  env.mod.apply({ remote: server.remote, slots: { inject: (_, run) => run(), register: (_, component) => { registered = component } } })
  let effect = null
  env.ReactStub.useEffect = (fn) => { effect = fn }
  const emptySnap = { order: [], nodes: { get() {} }, timeline: { turnOrder: [], turns: { get() {} } } }
  const props = { sessionId: 's1', useChat: (select) => select(emptySnap), inputActions: {}, useInput: () => {} }
  env.hooks.reset()
  registered(props)
  assert.ok(effect, 'RootView schedules the load effect')
  const cleanup = effect()
  await new Promise((resolve) => setTimeout(resolve, 20))
  env.hooks.reset()
  let tree = registered(props)
  let stream = tree.children[0].children[0]
  assert.equal(stream.props.settings.cards, false, 'persisted server value reaches the view')
  assert.equal(stream.props.settings.openui, true)
  stream.props.onToggleSetting('openui', false)
  env.hooks.reset()
  tree = registered(props)
  assert.equal(tree.children[0].children[0].props.settings.openui, false, 'toggle applies before the write settles')
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal(server.getValue().openui, false, 'toggle is persisted through remote.settings')
  if (typeof cleanup === 'function') cleanup()
}

console.log('smoke: ok')
