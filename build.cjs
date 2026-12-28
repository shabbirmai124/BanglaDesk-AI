'use strict'
const fs = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const { createHash } = require('node:crypto')
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n?/g, '\n')
const compile = (f) => stripTypeScriptTypes(read(f + '.ts'), { mode: 'strip' })
const write = (f, code) => fs.writeFileSync(f, code)
const engine = compile('src/engine')
const browser = ['reports', 'sales', 'insights', 'events', 'ui'].map((f) => compile('src/' + f)).join('\n')
const hash = (js) => "'sha256-" + createHash('sha256').update(js).digest('base64') + "'"
const html = read('src/index.html')
  .replace('/*ENGINE*/', () => engine)
  .replace('/*UI*/', () => browser)
  .replace('/*HASHES*/', () => [hash(engine), hash(browser)].join(' '))
if (/\son(?:click|submit|change|input)=/i.test(html)) throw Error('Inline event handler found')
write('src/engine.js', engine)
write('src/insights.js', "const {products}=require('./engine.js')\n"+compile('src/insights'))
for (const f of ['server', 'backup']) write(f + '.cjs', compile(f))
write('BanglaDesk.html', html)
write('data/intents.json', JSON.stringify(require('./src/engine.js').training, null, 2))


