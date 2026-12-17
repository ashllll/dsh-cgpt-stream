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
const pluginCss = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
for (const token of ['--openui-text-accent-primary', '--openui-text-accent-secondary', '--openui-text-accent-tertiary']) {
  assert.ok(pluginCss.includes(token + ':'), 'accent text token is mapped to the host theme: ' + token)
}
assert.ok(pluginCss.includes('--openui-text-accent-primary: var(--dsw-alias-label-primary-inverted'), 'accent text uses the host inverse label token')
for (const variant of ['primary', 'secondary', 'tertiary', 'destructive-primary', 'destructive-secondary', 'destructive-tertiary']) {
  assert.ok(pluginCss.includes('.cgpt-openui button.openui-button-base-' + variant), 'button variant keeps its text color: ' + variant)
}

/* An unclosed fence while streaming renders progressively through the official
   Renderer with isStreaming; the same text once settled keeps the safe placeholder. */
const partial = [
  'root = Card([title, chart])',
  'title = TextContent("Monthly revenue")',
  'chart = BarChart(["Jan", "Feb", "Mar"], [Series("Revenue", [12, 18',
].join('\n')
const streamingHtml = renderToStaticMarkup(React.createElement(mod.__test.MarkdownBody, {
  text: '```openui\n' + partial,
  streaming: true,
  inputActions: {},
}))
assert.ok(streamingHtml.includes('data-openui-streaming="true"'), 'streaming fence exposes its streaming state')
assert.ok(streamingHtml.includes('正在生成交互界面'), 'streaming fence labels its pending state')
assert.ok(streamingHtml.includes('openui-bar-chart'), 'streaming fence renders the partial program before the fence closes')
assert.ok(!streamingHtml.includes('OpenUI 内容未完整'), 'streaming fence is not the settled placeholder')
assert.ok(!streamingHtml.includes('复制源码'), 'streaming partial source is not offered for copying')
const settledHtml = renderToStaticMarkup(React.createElement(mod.__test.MarkdownBody, {
  text: '```openui\n' + partial,
  streaming: false,
  inputActions: {},
}))
assert.ok(settledHtml.includes('OpenUI 内容未完整'), 'a settled unclosed fence keeps the incomplete placeholder')
assert.ok(settledHtml.includes('原始代码'), 'a settled unclosed fence keeps the raw source disclosure')
assert.ok(!settledHtml.includes('openui-card'), 'a settled unclosed fence does not render partial UI')

/* The main-chat fence layer replaces the code block for openui fences, with the
   same streaming/settled behavior as the streaming view. */
const { OpenUIFenceLayer } = mod.__test
const chatFenceHtml = renderToStaticMarkup(React.createElement(OpenUIFenceLayer, { code: source, streaming: false, inputActions: {} }))
assert.ok(chatFenceHtml.includes('openui-bar-chart'), 'main-chat openui fence renders the official card')
assert.ok(!chatFenceHtml.includes('cgpt-code'), 'main-chat openui fence replaces the code block')
const chatStreamHtml = renderToStaticMarkup(React.createElement(OpenUIFenceLayer, { code: partial, streaming: true, inputActions: {} }))
assert.ok(chatStreamHtml.includes('data-openui-streaming="true"'), 'main-chat streaming fence uses streaming mode')
assert.ok(chatStreamHtml.includes('openui-bar-chart'), 'main-chat streaming fence renders partially')
const fallbackHtml = renderToStaticMarkup(React.createElement(OpenUIFenceLayer, {
  code: '   ', streaming: true, inputActions: {}, children: React.createElement('code', null, 'placeholder'),
}))
assert.equal(fallbackHtml, '<code>placeholder</code>', 'empty openui fence keeps its inner fallback')
console.log('render: ok')
