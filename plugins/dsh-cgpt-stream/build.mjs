import { readFile, writeFile } from 'node:fs/promises'

const parts = ['00-head.js', '10-data.js', '15-settings.js', '20-markdown.js', '24-openui.js', '25-ui.js', '30-tools.js', '40-messages.js', '50-view.js']
const chunks = []
for (const part of parts) chunks.push(await readFile(new URL(`./src/${part}`, import.meta.url), 'utf8'))
const css = await readFile(new URL('./src/styles.css', import.meta.url), 'utf8')
const source = chunks.join('\n').replace('__CGPT_CSS__', JSON.stringify(css))
await writeFile(new URL('./client.js', import.meta.url), source)
console.log(`built client.js (${source.length} bytes, css ${css.length} bytes)`)
