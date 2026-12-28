const {test}=require('node:test')
const assert=require('node:assert/strict')
const {check}=require('../release.cjs')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const engine=require('../src/engine')
const html=fs.readFileSync('BanglaDesk.html','utf8').replace(/\r\n?/g,'\n')
test('release inventory excludes local and exported data',()=>{
 for(const name of ['.env','desk.sqlite','exports/sales.csv','data/customer.json','secrets/private.pem'])
   assert.throws(()=>check(name,''))
})
test('release guard rejects simulated credentials',()=>{
 assert.throws(()=>check('README.md','gh'+'p_'+'X'.repeat(30)))
 assert.throws(()=>check('README.md','BD_PASSWORD'+'="example-value"'))
})
test('browser scripts are explicitly authorised by content hash',()=>{
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
 assert.equal(scripts.length,2)
 for(const m of scripts)assert.ok(html.includes('sha256-'+createHash('sha256').update(m[1]).digest('base64')))
 assert.doesNotMatch(html,/\son(click|input|change|submit)=/i)
 assert.doesNotMatch(html,/script-src [^;]*unsafe-/)
})
test('uncertain product question never changes quantity',()=>{
 const a=engine.apply(engine.initial(),{i:0,type:'message',msg:'2 blue pens'})
 const b=engine.apply(a,{i:0,type:'message',msg:'3 red pens？'})
 assert.equal(b.threads[0].q,2)
 assert.ok(b.threads[0].review)
})
test('a corrected label cannot leave a stale lesson behind',()=>{
 let s=engine.initial()
 for(const a of [{type:'message',msg:'duita blu khata plz'},{type:'edit',p:0,c:1,q:2},{type:'teach'},{type:'edit',p:0,c:1,q:3}])
   s=engine.apply(s,{i:0,...a})
 assert.equal(s.labels.length,0)
})
test('authenticated server uses restrictive response headers and checks identity',async t=>{
 const password='test-only-owner-code'
 const server=require('../server.cjs')(password,':memory:')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 t.after(()=>new Promise(r=>server.close(r)))
 const origin='http://127.0.0.1:'+server.address().port
 const headers=(await fetch(origin)).headers
 assert.match(headers.get('content-security-policy'),/script-src-attr 'none'/)
 assert.equal(headers.get('cross-origin-resource-policy'),'same-origin')
 assert.equal(headers.get('x-frame-options'),'DENY')
 const post=(route,data,cookie='')=>fetch(origin+route,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(data)})
 const login=await post('/login',{password})
 const cookie=login.headers.get('set-cookie').split(';')[0]
 const r=await post('/action',{rev:0,user:'different-account',a:{type:'new',name:'Test'}},cookie)
 assert.equal(r.status,401)
 assert.equal((await (await fetch(origin+'/state',{headers:{cookie}})).json()).rev,0)
})
