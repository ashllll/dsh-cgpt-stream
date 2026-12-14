import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

/** Load the built client.js bundle with a minimal React stub, like a browser would. */
export async function loadClient() {
  const code = await readFile(new URL('../client.js', import.meta.url), 'utf8')
  assert.ok(!code.includes('__CGPT_CSS__'), 'CSS placeholder must be replaced')
  assert.ok(code.includes('__ModuleLoader__.load'), 'client bundle must self-register')

  let entry = null
  const window = { __ModuleLoader__: { load(definition) { entry = definition } } }
  const ReactStub = {
    Component: class {},
    createContext() { return {} },
    useContext() { return null },
    useId() { return 'test-id' },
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
    if (name === '@deepseek-ai/dsh-client-ui-primitives') return primitives
    throw new Error('unexpected require: ' + name)
  })
  assert.equal(typeof mod.apply, 'function')
  assert.equal(JSON.stringify(mod.inject), '["slots"]')
  assert.ok(mod.__test, 'test helpers missing')
  return { mod, ReactStub }
}
