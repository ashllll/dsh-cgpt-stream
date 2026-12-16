/* Per-token cost of the transcript pipeline. Run: node test/bench.mjs [turns] [--client=<path>]
   Measures the projection (full vs incremental) and one real component render
   through a stateful hook stub: the element tree a mounted view builds per
   stream chunk. React reconciliation and browser layout are not measured, but
   every item and row the host would walk is created here first. */

import { loadClient } from './load.mjs'

/* Optional --client=<path>: run the same frames against another build (A/B). */
const clientArg = process.argv.find((arg) => arg.startsWith('--client='))
const { mod, hooks } = await loadClient(clientArg ? clientArg.slice('--client='.length) : undefined, { stateful: true })
const { buildItems, withPending, MarkdownBody, StreamView } = mod.__test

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

/* One turn = user / assistant / tool / tail, with the last assistant block
   controllable so a frame can grow it like a streamed token. */
function makeThread(turns) {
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
      blocks: [{ kind: 'text', text: TEXT }],
    }, turn))
    nodes.set(t, nodeOf('tool-call', {
      root: { kind: 'tool-result', phase: 'result', name: 'functions.exec', argsRaw: '{"command":"ls"}', resultText: 'ok' },
    }, turn))
    nodes.set(tail, nodeOf('turn-tail', { turn, seq: turn, time: turn * 1000 + 20, tokenUsage: { totalTokens: 100 } }, turn))
    order.push(u, a, t, tail)
  }
  const lastKey = 'a' + turns
  const snapshot = () => ({
    order,
    nodes: { get(key) { return nodes.get(key) } },
    timeline: {
      turnOrder: Array.from({ length: turns }, (_, i) => i + 1),
      turns: { get() { return { status: 'open' } } },
    },
  })
  return {
    snapshot,
    frame(text) {
      nodes.set(lastKey, nodeOf('assistant-step', {
        status: 'settled',
        turn: turns,
        time: turns * 1000 + 10,
        blocks: [{ kind: 'text', text }],
      }, turns))
      return snapshot()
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

function countRows(tree) {
  let rows = 0
  let elements = 0
  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const child of node) walk(child); return }
    if (!node.type) return
    elements++
    if (node.props && node.props.item && typeof node.type === 'function') { rows++; return }
    for (const child of node.children || []) walk(child)
  }
  walk(tree)
  return { rows, elements }
}

const thread = makeThread(TURNS)
const fullSnapshot = thread.frame(TEXT)
const buildFull = bench('buildItems (full)', () => buildItems(fullSnapshot), 60)

const cache = {}
const warm = thread.frame(TEXT)
buildItems(warm, cache)
const unchanged = bench('buildItems (unchanged snapshot)', () => buildItems(warm, cache), 200)
let token = 0
const incremental = bench('buildItems (one streamed token)', () => buildItems(thread.frame(TEXT + '流'.repeat(token++ % 64)), cache), 200)

const pending = bench('withPending', () => withPending(buildItems(fullSnapshot), fullSnapshot), 60)

/* Drive the mounted view: every frame is one more streamed chunk. */
const view = makeThread(TURNS)
let chunk = 0
function render() {
  hooks.reset()
  const snapshot = view.frame(TEXT + '流'.repeat(chunk++ % 64))
  return StreamView({ useChat: (select) => select(snapshot) })
}
const treeTime = bench('StreamView render (per streamed token)', render, 60)
const tree = render()
const shape = countRows(tree)
let coldNode = 0
const cold = makeThread(TURNS)
const coldTimes = []
for (let i = 0; i < 5; i++) {
  hooks.clear()
  const snapshot = cold.frame(TEXT + '冷' + (coldNode++))
  const t0 = process.hrtime.bigint()
  StreamView({ useChat: (select) => select(snapshot) })
  coldTimes.push(Number(process.hrtime.bigint() - t0) / 1e6)
}
coldTimes.sort((a, b) => a - b)
console.log(`first render (cold, ${coldTimes.length} runs median): ${coldTimes[2].toFixed(3)} ms`)
bench('MarkdownBody(last text)', () => MarkdownBody({ text: TEXT }), 40)

const items = withPending(buildItems(fullSnapshot), fullSnapshot)
console.log(`\nthread: ${TURNS} turns, ${items.length} rows`)
console.log(`projection per token: ${buildFull.toFixed(3)} ms full -> ${unchanged.toFixed(4)} ms unchanged / ${incremental.toFixed(3)} ms incremental (${(buildFull / Math.max(incremental, 1e-6)).toFixed(1)}x)`)
console.log(`view per token: ${treeTime.toFixed(3)} ms, ${shape.rows} conversation rows / ${shape.elements} elements mounted`)
console.log(`per token before React diffs: ${(incremental + treeTime).toFixed(2)} ms`)

if (typeof global.gc === 'function') {
  hooks.reset()
  const keep = render()
  global.gc()
  const heap = process.memoryUsage().heapUsed / 1048576
  global.gc()
  const settled = process.memoryUsage().heapUsed / 1048576
  console.log(`heap with one mounted view: ${settled.toFixed(1)} MiB (retained tree +${(heap - settled).toFixed(1)} MiB)`)
  void keep
}
