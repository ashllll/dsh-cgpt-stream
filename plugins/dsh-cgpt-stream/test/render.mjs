// Render one real OpenUI program through the built client bundle.
// This catches runtime/React sharing breakage that the pure-data smoke test cannot.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import { JSDOM } from 'jsdom'

const require = createRequire(import.meta.url)
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { pretendToBeVisual: true })
const window = dom.window
window.matchMedia = () => ({
  matches: false,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
})
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }
window.requestAnimationFrame = callback => setTimeout(callback, 0)
window.cancelAnimationFrame = id => clearTimeout(id)

const code = await readFile(new URL('../client.js', import.meta.url), 'utf8')
let entry = null
window.__ModuleLoader__ = { load(definition) { entry = definition } }
window.__CGPT_TEST__ = true
vm.runInNewContext(code, {
  window,
  document: window.document,
  navigator: window.navigator,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
  getComputedStyle: window.getComputedStyle,
  requestAnimationFrame: window.requestAnimationFrame,
  cancelAnimationFrame: window.cancelAnimationFrame,
  ResizeObserver: window.ResizeObserver,
  IntersectionObserver: window.IntersectionObserver,
  URLSearchParams,
  setTimeout,
  clearTimeout,
  console,
}, { filename: 'client.js' })

assert.ok(entry, 'module loader entry was not registered')
const mod = entry.factory(name => {
  if (name === 'react') return React
  if (name === 'react-dom') return require('react-dom')
  if (name === 'react/jsx-runtime') return require('react/jsx-runtime')
  throw new Error('unexpected require: ' + name)
})
const { OpenUIAnswer } = mod.__test

const source = [
  'root = Card([title, chart])',
  'title = TextContent("Monthly revenue")',
  'chart = BarChart(["Jan", "Feb"], [Series("Revenue", [12, 18])])',
].join('\n')
const html = renderToStaticMarkup(React.createElement(OpenUIAnswer, { source, inputActions: {} }))
assert.ok(html.includes('cgpt-openui'), 'OpenUI answer frame is missing')
assert.ok(html.includes('openui-card'), 'OpenUI renderer did not render the Card')
assert.ok(html.includes('openui-bar-chart'), 'OpenUI renderer did not render the chart')
assert.ok(!html.includes('OpenUI 渲染器加载失败'), 'OpenUI runtime failed to load')
assert.ok(window.document.querySelector('style[data-plugin="dsh-cgpt-stream-openui"]'), 'OpenUI stylesheet was not installed')
console.log('render: ok')
