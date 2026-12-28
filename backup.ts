{
  ;('use strict')
  const { DatabaseSync } = require('node:sqlite')
  const fs = require('node:fs')
  const path = require('node:path')

  function verify(file: string) {
    const db = new DatabaseSync(file, { readOnly: true })
    try {
      if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok')
        throw Error('SQLite integrity failure')
      const row = db.prepare('SELECT * FROM desk WHERE id=1').get()
      const state = JSON.parse(row.content)
      if (
        state.rev !== row.rev ||
        !['threads', 'stock', 'orders'].every((k) => Array.isArray(state[k]))
      )
        throw Error('Invalid snapshot')
      return { revision: row.rev, orders: state.orders.length }
    } finally {
      db.close()
    }
  }

  function copy(source: string, target: string) {
    const destination = path.resolve(target)
    if (fs.existsSync(destination)) throw Error('Choose a new file. Destination exists.')
    verify(source)
    const db = new DatabaseSync(source, { readOnly: true })
    try {
      db.prepare('VACUUM INTO ?').run(destination)
    } finally {
      db.close()
    }
    return verify(destination)
  }
  module.exports = { verify, copy }
  if (require.main === module) {
    const [, , command, source, target] = process.argv
    if (command === 'verify' && source) console.log(verify(source))
    else if (['backup', 'restore'].includes(command) && source && target)
      console.log(copy(source, target))
    else throw Error('Usage: node backup.cjs backup|restore SOURCE NEW_FILE or verify SOURCE')
  }
}
