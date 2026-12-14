/* Per-token cost of the transcript pipeline. Run: node test/bench.mjs [turns]
   Reports buildItems + withPending + element-tree construction, which is the
   part that repeats on every stream chunk. React reconciliation is not
   measured here, but every item it walks is created here first. */

import { loadClient } from './load.mjs'

const { mod } = await loadClient()
const { buildItems, withPending, MarkdownBody, StreamView, sameMessage, markItem, UserMessage, AssistantMessage, SystemNote } = mod.__test

const TURNS = Number(process.argv[2] || 300)
const TEXT = '这是一段用于压测的回答文本，包含一些中文和 `code` 片段。'.repeat(12)

function nodeOf(kind, data, turn) {
  return {
    kind,
    visibility: 'visible',
    data,
    location: turn == null ? undefined : { kind: 'turn', turn: { turn } },
  }
}

function makeSnapshot(turns, lastText) {
  const nodes = new Map()
  const order = []
  for (let turn = 1; turn <= turns; turn++) {
    const u = 'u' + turn
    const a = 'a' + turn
    const t = 't' + turn
    const tail = 'x' + turn
    nodes.set(u, nodeOf('user', { seq: turn, time: turn * 1000, content: [{ type: 'text', text: '问题 ' + turn }] }))
    nodes.set(a, nodeOf('assistant-step', {
      status: 'settled',
      turn,
      time: turn * 1000 + 10,
      blocks: [{ kind: 'text', text: turn === turns ? lastText : TEXT }],
    }, turn))
    nodes.set(t, nodeOf('tool-call', {
      root: { kind: 'tool-result', phase: 'result', name: 'functions.exec', argsRaw: '{"command":"ls"}', resultText: 'ok' },
    }, turn))
    nodes.set(tail, nodeOf('turn-tail', { turn, seq: turn, time: turn * 1000 + 20, tokenUsage: { totalTokens: 100 } }, turn))
    order.push(u, a, t, tail)
  }
  return {
    order,
    nodes: { get(key) { return nodes.get(key) } },
    timeline: {
      turnOrder: Array.from({ length: turns }, (_, i) => i + 1),
      turns: { get() { return { status: 'open' } } },
    },
  }
}

function bench(label, fn, iterations) {
  for (let i = 0; i < Math.min(20, iterations); i++) fn()
  const start = process.hrtime.bigint()
  for (let i = 0; i < iterations; i++) fn()
  const ms = Number(process.hrtime.bigint() - start) / 1e6
  console.log(`${label}: ${(ms / iterations).toFixed(3)} ms/call (${iterations} calls)`)
  return ms / iterations
}

const render = (props) => {
  const item = props.item
  if (item.kind === 'user') return UserMessage(props)
  if (item.kind === 'assistant') return AssistantMessage(props)
  return SystemNote(props)
}

const frames = TEXT.length * 8
const prevSnapshot = makeSnapshot(TURNS, TEXT + '流'.repeat(frames - 64))
const snapshot = makeSnapshot(TURNS, TEXT + '流'.repeat(frames))

const build = bench('buildItems', () => buildItems(snapshot), 60)
const itemsForMark = buildItems(snapshot)
bench('markItem all rows', () => { for (const item of itemsForMark) markItem(item) }, 60)
const pending = bench('withPending', () => withPending(buildItems(snapshot), snapshot), 60)
const tree = bench('StreamView tree', () => StreamView({ useChat: (select) => select(snapshot) }), 40)
bench('MarkdownBody(last text)', () => MarkdownBody({ text: snapshot.nodes.get('a' + TURNS).data.blocks[0].text }), 40)

const items = withPending(buildItems(snapshot), snapshot)
const prevItems = withPending(buildItems(prevSnapshot), prevSnapshot)
const rows = items.map((item) => ({ item, variant: 'A' }))
const prevRows = prevItems.map((item) => ({ item, variant: 'A' }))

const all = bench('reconcile every row (no memo)', () => { for (const row of rows) render(row) }, 30)
let dirty = 0
const memo = bench('reconcile dirty rows (memo)', () => {
  dirty = 0
  for (let i = 0; i < rows.length; i++) {
    if (!sameMessage(prevRows[i], rows[i])) { dirty++; render(rows[i]) }
  }
}, 30)

console.log(`\nthread: ${TURNS} turns, ${items.length} rows, last message ${snapshot.nodes.get('a' + TURNS).data.blocks[0].text.length} chars`)
console.log(`row renders per token: ${items.length} -> ${dirty}`)
console.log(`render cost per token: ${all.toFixed(2)} ms -> ${memo.toFixed(3)} ms (${(all / memo).toFixed(1)}x)`)
console.log(`per token before React diffs: ${(pending + tree + all).toFixed(2)} ms -> ${(pending + tree + memo).toFixed(2)} ms`)
console.log(`buildItems alone: ${build.toFixed(2)} ms`)
