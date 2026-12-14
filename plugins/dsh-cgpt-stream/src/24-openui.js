/* OpenUI Lang (https://github.com/thesysdev/openui): one `id = Component(...)`
   statement per line, positional arguments mapped by OPENUI_PARAMS. Only the
   static subset is rendered — literals, arrays, objects, references and calls.
   Variables ($x), functions (@f), ternaries and operators show the source
   instead of guessing; the tree never reaches innerHTML. */

/* Parameter order per component name (lowercased). Anything missing here
   renders through the generic card fallback below. */
const OPENUI_PARAMS = {
  card: ['title', 'items'],
  stack: ['items'],
  row: ['items'],
  col: ['items'],
  grid: ['cols', 'items'],
  callout: ['content', 'tone'],
  table: ['title', 'columns', 'rows'],
  chart: ['kind', 'title', 'unit', 'data'],
  steps: ['title', 'steps'],
  progress: ['title', 'items'],
  tags: ['items'],
  stat: ['label', 'value', 'delta', 'tone'],
  stats: ['items'],
  keyvalue: ['pairs'],
  text: ['content'],
  textcontent: ['content'],
  title: ['content'],
  cardheader: ['content'],
}

const OPENUI_PUNCT = '()[]{},:='

function openuiIsDigit(ch) {
  return ch >= '0' && ch <= '9'
}

function openuiTokens(source) {
  if (source.length > 65536) throw new Error('超出 OpenUI 源码上限')
  const tokens = []
  const text = String(source == null ? '' : source)
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\n') { tokens.push({ t: 'nl' }); i++; continue }
    if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue }
    if (ch === '#' || (ch === '/' && text[i + 1] === '/')) {
      while (i < text.length && text[i] !== '\n') i++
      continue
    }
    if (ch === '"' || ch === "'") {
      let value = ''
      i++
      while (i < text.length && text[i] !== ch) {
        if (text[i] === '\\' && i + 1 < text.length) {
          const esc = text[i + 1]
          value += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc
          i += 2
        } else value += text[i++]
      }
      if (i >= text.length) throw new Error('字符串缺少结束引号')
      i++
      tokens.push({ t: 'str', v: value })
      continue
    }
    if (ch === '-' || openuiIsDigit(ch)) {
      const start = i
      if (ch === '-') i++
      while (openuiIsDigit(text[i])) i++
      if (text[i] === '.') {
        i++
        while (openuiIsDigit(text[i])) i++
      }
      if (text[i] === 'e' || text[i] === 'E') {
        i++
        if (text[i] === '+' || text[i] === '-') i++
        while (openuiIsDigit(text[i])) i++
      }
      const raw = text.slice(start, i)
      const value = Number(raw)
      if (!Number.isFinite(value)) throw new Error('无效数字 ' + raw)
      tokens.push({ t: 'num', v: value })
      continue
    }
    if (/[A-Za-z_]/.test(ch)) {
      const start = i
      while (i < text.length && /[A-Za-z0-9_]/.test(text[i])) i++
      tokens.push({ t: 'ident', v: text.slice(start, i) })
      continue
    }
    if (OPENUI_PUNCT.indexOf(ch) >= 0) { tokens.push({ t: ch }); i++; continue }
    throw new Error('不支持的语法 ' + JSON.stringify(ch))
  }
  return tokens
}

/** Parse the statement map: every line is `id = expression`. */
function openuiStatements(source) {
  const tokens = openuiTokens(source)
  const statements = new Map()
  let pos = 0

  function peek() { return tokens[pos] }
  function skipLines() { while (pos < tokens.length && tokens[pos].t === 'nl') pos++ }
  function take(type) {
    if (!tokens[pos]) throw new Error('语句意外结束')
    if (tokens[pos].t !== type) throw new Error('这里需要 ' + type)
    return tokens[pos++]
  }

  function list(end) {
    pos++
    skipLines()
    const items = []
    while (peek() && peek().t !== end) {
      items.push(expression())
      skipLines()
      if (peek() && peek().t === end) break
      take(',')
      skipLines()
    }
    take(end)
    return items
  }

  function objectEntries() {
    pos++
    skipLines()
    const entries = []
    if (peek() && peek().t === '}') { pos++; return entries }
    for (;;) {
      const key = peek()
      if (!key || (key.t !== 'ident' && key.t !== 'str')) throw new Error('对象键需要名称或字符串')
      pos++
      skipLines()
      take(':')
      skipLines()
      entries.push([key.v, expression()])
      skipLines()
      if (peek() && peek().t === ',') { pos++; skipLines(); continue }
      if (peek() && peek().t === '}') { pos++; return entries }
      throw new Error('对象项之间需要逗号或 }')
    }
  }

  function expression() {
    const token = peek()
    if (!token) throw new Error('表达式意外结束')
    if (token.t === 'str' || token.t === 'num') { pos++; return { kind: 'value', value: token.v } }
    if (token.t === '[') return { kind: 'array', items: list(']') }
    if (token.t === '{') return { kind: 'object', entries: objectEntries() }
    if (token.t === 'ident') {
      pos++
      if (token.v === 'true') return { kind: 'value', value: true }
      if (token.v === 'false') return { kind: 'value', value: false }
      if (token.v === 'null') return { kind: 'value', value: null }
      if (peek() && peek().t === '(') return { kind: 'call', name: token.v, args: list(')') }
      return { kind: 'ref', name: token.v }
    }
    throw new Error('这里只支持静态组件数据')
  }

  skipLines()
  while (pos < tokens.length) {
    const id = take('ident')
    take('=')
    statements.set(id.v, expression())
    if (pos < tokens.length && tokens[pos].t !== 'nl') throw new Error('语句之间需要换行')
    skipLines()
  }
  return statements
}

/* Resolve directly into the card vocabulary. Bound expansion here, before the
   renderer: a small set of shared references can describe a very large tree. */
function openuiProgram(source) {
  const statements = openuiStatements(source)
  if (!statements.has('root')) throw new Error('缺少 root 语句')
  const stack = new Set()
  const components = new Set()
  let left = 4096

  function resolve(value) {
    if (--left < 0 || stack.size > 64) throw new Error('超出 OpenUI 展开上限')
    if (value.kind === 'value') return value.value
    if (value.kind === 'ref') {
      if (stack.has(value.name)) throw new Error('引用成环 ' + value.name)
      if (!statements.has(value.name)) throw new Error('缺少引用 ' + value.name)
      stack.add(value.name)
      const result = resolve(statements.get(value.name))
      stack.delete(value.name)
      return result
    }
    if (value.kind === 'array') return value.items.map(resolve)
    if (value.kind === 'object') return Object.fromEntries(value.entries.map(([key, item]) => [key, resolve(item)]))

    const name = value.name.toLowerCase()
    const known = Object.hasOwn(OPENUI_PARAMS, name)
    const type = !known || name === 'stack' ? 'card'
      : ['title', 'cardheader', 'textcontent'].includes(name) ? 'text' : name
    const params = name === 'table' && value.args.length === 2 ? ['columns', 'rows']
      : known ? OPENUI_PARAMS[name] : OPENUI_PARAMS.card
    if (value.args.length > params.length) throw new Error('参数过多 ' + value.name)
    const item = { type }
    value.args.forEach((arg, i) => { item[params[i]] = resolve(arg) })
    if (['card', 'row', 'col', 'grid'].includes(type)) {
      const children = item.items ?? []
      item.items = (Array.isArray(children) ? children : [children]).map((child) =>
        typeof child === 'string' || typeof child === 'number' ? { type: 'text', content: child } : child)
    }
    components.add(item)
    return item
  }

  const root = resolve(statements.get('root'))
  const items = Array.isArray(root) ? root : [root]
  if (!items.length || !items.every((item) => components.has(item))) throw new Error('root 必须是组件调用')
  return { items }
}

/* Mid-stream a fence is still truncated source: show a placeholder with the
   raw program folded away, same contract as a truncated dsh-ui JSON fence. */
function renderOpenUiFence(source, key, pending) {
  let program = null
  let error = ''
  if (!pending) {
    try { program = openuiProgram(source) } catch (reason) {
      error = reason && reason.message ? reason.message : String(reason)
    }
  }
  if (!program) {
    return e('div', { key, className: 'cgpt-ui-pending' },
      e('div', null, pending ? 'OpenUI 内容未完整' : 'OpenUI 内容无法渲染'),
      error ? e('div', { className: 'cgpt-ui-note' }, error) : null,
      e('details', null,
        e('summary', null, '原始代码'),
        e('pre', null, source)
      )
    )
  }
  const budget = { left: 200 }
  return e('div', { key, className: 'cgpt-ui' },
    program.items.slice(0, 24).map((item, i) => renderUiItem(item, 'ui-' + i, 0, budget)))
}
