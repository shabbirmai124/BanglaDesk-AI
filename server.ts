{
  ;('use strict')
  const http = require('node:http')
  const nodeCrypto = require('node:crypto')
  const fs = require('node:fs')
  const { DatabaseSync } = require('node:sqlite')
  const { apply: transition, initial: seed } = require('./src/engine')

  const lifetime = 8 * 60 * 60 * 1000
  const sellerActions = new Set([
    'new',
    'message',
    'edit',
    'details',
    'addLine',
    'removeLine',
    'cancel',
    'approve',
    'ship',
    'payment',
  ])
  const digest = (value: string) => nodeCrypto.createHash('sha256').update(value).digest()

  function createServer(
    password: string,
    file = 'desk.sqlite',
    team: Record<string, Account> = {},
  ) {
    const accounts = new Map<string, Account>([['owner', { password, role: 'owner' }]])
    for (const [user, record] of Object.entries(team)) {
      if (
        !/^[a-z0-9_-]{2,40}$/.test(user) ||
        user === 'owner' ||
        !['seller', 'viewer'].includes(record.role)
      )
        throw Error('Invalid team username or role')
      accounts.set(user, record)
    }
    for (const account of accounts.values()) {
      if (typeof account.password !== 'string' || account.password.trim().length < 12)
        throw Error('Each password must have at least 12 characters')
    }

    const db = new DatabaseSync(file)
    db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS desk (id INTEGER PRIMARY KEY, rev INTEGER, content TEXT);
    CREATE TABLE IF NOT EXISTS audit (
      rev INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL,
      target TEXT NOT NULL, created TEXT NOT NULL
    );
  `)
    db.prepare('INSERT OR IGNORE INTO desk VALUES (1,0,?)').run(JSON.stringify(seed()))
    const read = () => JSON.parse(db.prepare('SELECT content FROM desk WHERE id=1').get().content)
    const snapshot = (session: Session, state: Shop = read()) => ({
      ...state,
      user: session.user,
      role: session.role,
    })
    const update = db.prepare('UPDATE desk SET content=?, rev=? WHERE id=1 AND rev=?')
    const log = db.prepare('INSERT INTO audit VALUES (?,?,?,?,?)')
    const html = fs.readFileSync(__dirname + '/BanglaDesk.html', 'utf8') as string
    const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
      .map(
        (m) =>
          "'sha256-" +
          nodeCrypto.createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64') +
          "'",
      )
      .join(' ')
    if (!hashes) throw Error('Missing browser bundle')
    const sessions = new Map<string, Session>()
    let attempts = 0,
      reset = 0

    // A stale update cannot commit an audit event, and a failed audit cannot commit stock.
    function commit(s: Shop, next: Shop, a: Action, user: string) {
      const target =
        'id' in a
          ? 'order:' + a.id
          : a.type === 'product' || a.type === 'price' || a.type === 'stock'
            ? 'product:' + (a.type === 'product' ? next.stock.length - 1 : a.p)
            : 'thread:' + (a.type === 'new' ? next.threads.length - 1 : a.i)
      db.exec('BEGIN IMMEDIATE')
      try {
        if (!update.run(JSON.stringify(next), next.rev, s.rev).changes) {
          db.exec('ROLLBACK')
          return false
        }
        log.run(next.rev, user, a.type, target, new Date().toISOString())
        db.exec('COMMIT')
        return true
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    }

    const server = http.createServer(async (req: any, res: any) => {
      function send(code: number, data = {}) {
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify(data))
      }
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('X-Frame-Options', 'DENY')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; style-src 'unsafe-inline'; script-src " +
          hashes +
          "; script-src-attr 'none'; object-src 'none'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      )
      const host = '127.0.0.1:' + server.address().port
      if (req.headers.host !== host) return send(403)
      if (req.method === 'GET' && req.url === '/') {
        res.setHeader('Content-Type', 'text/html;charset=utf-8')
        return res.end(html)
      }
      try {
        const now = Date.now()
        for (const [id, session] of sessions) if (session.expires <= now) sessions.delete(id)
        const token = (req.headers.cookie || '').match(/(?:^|; *)bd=([a-f0-9]+)/)?.[1]
        const session = sessions.get(token)
        if (req.method === 'GET') {
          if (!session) return send(401)
          if (req.url === '/state') return send(200, snapshot(session))
          if (req.url === '/audit')
            return session.role === 'owner'
              ? send(200, db.prepare('SELECT * FROM audit ORDER BY rev DESC LIMIT 500').all())
              : send(403)
          return send(404)
        }
        if (
          req.method !== 'POST' ||
          req.headers.origin !== 'http://' + host ||
          req.headers['content-type'] !== 'application/json'
        )
          return send(403)
        let raw = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (Buffer.byteLength(raw) > 8192) return send(413)
        }
        let body
        try {
          body = JSON.parse(raw)
        } catch {
          return send(400)
        }
        if (!body || typeof body !== 'object') return send(400)
        if (req.url === '/login') {
          if (now >= reset) {
            reset = now + 60000
            attempts = 0
          }
          if (++attempts > 10) return send(429)
          const user = body.user ?? 'owner',
            account = accounts.get(user)
          if (
            typeof body.password !== 'string' ||
            !account ||
            !nodeCrypto.timingSafeEqual(digest(body.password), digest(account.password))
          )
            return send(401)
          attempts = 0
          const sid = nodeCrypto.randomBytes(32).toString('hex')
          const fresh = { user, role: account.role, expires: Date.now() + lifetime }
          sessions.delete(token)
          if (sessions.size >= 100) return send(429)
          sessions.set(sid, fresh)
          res.setHeader(
            'Set-Cookie',
            'bd=' + sid + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800',
          )
          return send(200, snapshot(fresh))
        }
        if (!session || session.expires <= Date.now() || !sessions.has(token)) return send(401)
        if (req.url === '/logout') {
          sessions.delete(token)
          res.setHeader('Set-Cookie', 'bd=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
          return send(200)
        }
        if (req.url !== '/action') return send(404)
        if (body.user !== undefined && body.user !== session.user) return send(401)
        if (
          session.role === 'viewer' ||
          (session.role === 'seller' && !sellerActions.has(body.a?.type))
        )
          return send(403)
        const s = read()
        if (body.rev !== s.rev) return send(409)
        let next
        try {
          next = transition(s, body.a)
        } catch {
          return send(400)
        }
        return commit(s, next, body.a, session.user)
          ? send(200, snapshot(session, next))
          : send(409)
      } catch (error) {
        console.error('Request failed', error.code || 'internal')
        if (!res.headersSent) send(500)
      }
    })
    server.requestTimeout = 15000
    server.headersTimeout = 10000
    server.keepAliveTimeout = 5000
    server.on('close', () => db.close())
    return server
  }

  module.exports = createServer
  if (require.main === module) {
    if (process.env.BD_PASSWORD) {
      const team = JSON.parse(process.env.BD_TEAM || '{}')
      const file = process.env.BD_DB || 'desk.sqlite'
      const port = Number(process.env.PORT) || 8787
      const host = process.env.BD_HOST || '127.0.0.1'
      createServer(process.env.BD_PASSWORD, file, team).listen(port, host, () => {
        console.log('BanglaDesk http://' + host + ':' + port + '/')
      })
    } else {
      const port = Number(process.env.PORT) || 3000
      const html = fs.readFileSync(__dirname + '/BanglaDesk.html', 'utf8') as string
      const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
        .map(
          (m) =>
            "'sha256-" +
            nodeCrypto.createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64') +
            "'",
        )
        .join(' ')
      const assets = new Set([
        'BanglaDesk-Inbox.jpg',
        'BanglaDesk-Basket.jpg',
        'BanglaDesk-Delivery.jpg',
        'BanglaDesk-Approval.jpg',
        'BanglaDesk-Order.jpg',
        'BanglaDesk-Payment.jpg',
        'BanglaDesk-Inventory.jpg',
        'BanglaDesk-Product.jpg',
        'BanglaDesk-Learning.jpg',
        'BanglaDesk-Balances.jpg',
      ])
      http
        .createServer((req: any, res: any) => {
          const url = (req.url || '/').split('?')[0]
          res.setHeader('Cache-Control', 'no-store')
          res.setHeader('X-Content-Type-Options', 'nosniff')
          res.setHeader('Referrer-Policy', 'no-referrer')
          if (url === '/' || url === '/index.html') {
            res.writeHead(302, { Location: '/BanglaDesk.html' })
            return res.end()
          }
          if (url === '/BanglaDesk.html') {
            res.setHeader(
              'Content-Security-Policy',
              "default-src 'none'; style-src 'unsafe-inline'; script-src " +
                hashes +
                "; script-src-attr 'none'; object-src 'none'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'",
            )
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
            return res.end(html)
          }
          const name = url.slice(1)
          if (assets.has(name) && fs.existsSync(__dirname + '/' + name)) {
            res.writeHead(200, { 'Content-Type': 'image/jpeg' })
            return res.end(fs.readFileSync(__dirname + '/' + name))
          }
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
          res.end('Not found')
        })
        .listen(port, '0.0.0.0', () => {
          console.log('BanglaDesk preview http://0.0.0.0:' + port + '/BanglaDesk.html')
        })
    }
  }
}
