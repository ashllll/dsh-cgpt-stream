import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

/** Load the built client.js bundle with a minimal React stub, like a browser would.
    `stateful` keeps hook slots between renders, so a component can be driven like
    a mounted instance (bench); the default returns fresh hooks on every call. */
export async function loadClient(file = new URL('../client.js', import.meta.url), options = {}) {
  const stateful = Boolean(options.stateful)
  const code = await readFile(file, 'utf8')
  assert.ok(!code.includes('__CGPT_CSS__'), 'CSS placeholder must be replaced')
  assert.ok(code.includes('__ModuleLoader__.load'), 'client bundle must self-register')

  let entry = null
  const slots = []
  const hooks = { cursor: 0, reset() { hooks.cursor = 0 }, clear() { slots.length = 0; hooks.cursor = 0 } }
  const sameDeps = (left, right) => Array.isArray(left) && Array.isArray(right) &&
    left.length === right.length && left.every((value, index) => Object.is(value, right[index]))
  const window = { __CGPT_TEST__: true, __ModuleLoader__: { load(definition) { entry = definition } } }
  const ReactStub = {
    Component: class {},
    createContext() { return {} },
    useContext() { return null },
    useId() { return 'test-id' },
    createElement(type, props) {
      return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) }
    },
    useState(value) {
      if (!stateful) return [value, () => {}]
      const slot = slots[hooks.cursor]
      if (slot) { hooks.cursor++; return [slot.value, (next) => { slot.value = typeof next === 'function' ? next(slot.value) : next }] }
      const cell = { value }
      slots[hooks.cursor++] = cell
      return [value, (next) => { cell.value = typeof next === 'function' ? next(cell.value) : next }]
    },
    useEffect() {},
    useLayoutEffect() {},
    useMemo(fn, deps) {
      if (!stateful) return fn()
      const slot = slots[hooks.cursor]
      if (slot && sameDeps(slot.deps, deps)) { hooks.cursor++; return slot.value }
      const value = fn()
      slots[hooks.cursor++] = { deps, value }
      return value
    },
    useRef(value) {
      if (!stateful) return { current: value }
      const slot = slots[hooks.cursor]
      if (slot) { hooks.cursor++; return slot.value }
      slots[hooks.cursor++] = { value: { current: value } }
      return slots[hooks.cursor - 1].value
    },
    memo(fn) { return fn },
  }
  const primitives = {
    /* Stand-in for the host transcript renderer: tests only care where the
       markdown segments land, not how the host parses them. */
    MarkdownText(props) {
      return ReactStub.createElement('div', { className: 'md-text' }, props.text)
    },
    useClipboardCopy() { return { copied: false, onCopy() {} } },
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
    if (name === 'react') return ReactStub
    if (name === '@deepseek-ai/dsh-client-ui-primitives') {
      if (options.withoutHostUi) throw new Error('module missing')
      return primitives
    }
    throw new Error('unexpected require: ' + name)
  })
  assert.equal(typeof mod.apply, 'function')
  assert.equal(JSON.stringify(mod.inject), '["slots","remote","remote.settings"]')
  assert.ok(mod.__test, 'test helpers missing')
  return { mod, ReactStub, hooks }
}
