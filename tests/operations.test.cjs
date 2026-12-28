const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path'),os=require('node:os'),fs=require('node:fs')
const create=require('../server.cjs')
const {copy,verify}=require('../backup.cjs')
const {DatabaseSync}=require('node:sqlite')
const password='fixture-owner-only'
const team={shop:{password:'test-shop-password',role:'seller'},reader:{password:'test-read-password',role:'viewer'}}
async function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bd-ops-'))
 const file=path.join(dir,'store.sqlite')
 const server=create(password,file,team)
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 t.after(async()=>{
   await new Promise(r=>server.close(r))
   for(const name of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,name))
   fs.rmdirSync(dir)
 })
 const call=(url,body,cookie='')=>fetch(origin+url,{method:body?'POST':'GET',headers:{origin,cookie,'content-type':'application/json'},body:body?JSON.stringify(body):undefined})
 async function login(user){
  const res=await call('/login',{user,password:team[user]?.password||password})
  assert.equal(res.status,200)
  const cookie=res.headers.get('set-cookie').split(';')[0]
  return (url,data)=>call(url,data,cookie)
 }
 return {file,login,call,dir}
}
test('viewer can read but cannot change state or audit',async t=>{
 const {login}=await fixture(t)
 const request=await login('reader')
 assert.equal((await (await request('/state')).json()).role,'viewer')
 assert.equal((await request('/action',{rev:0,a:{type:'new',name:'x'}})).status,403)
 assert.equal((await request('/audit')).status,403)
})
test('seller cannot adjust prices, stock, void or add products',async t=>{
 const {login}=await fixture(t)
 const request=await login('shop')
 for(const type of ['stock','price','void','product'])
   assert.equal((await request('/action',{rev:0,a:{type}})).status,403)
 assert.equal((await request('/action',{rev:0,a:{type:'new',name:'demo'}})).status,200)
 const owner=await login('owner')
 const audit=await (await owner('/audit')).json()
 assert.equal(audit.length,1)
 assert.equal(audit[0].actor,'shop')
 assert.equal(audit[0].target,'thread:1')
 assert.ok(!JSON.stringify(audit).includes('demo'))
})
test('snapshot and audit remain consistent after backup and restore',async t=>{
 const {login,file,dir}=await fixture(t)
 const seller=await login('shop')
 const actions=[{type:'message',msg:'two red pens'},{type:'addLine',p:0,c:1,q:2},{type:'approve'},{type:'payment',id:0,paid:30}]
 for(const [rev,a] of actions.entries())assert.equal((await seller('/action',{rev,a:{i:0,...a}})).status,200)
 const backup=path.join(dir,'backup.sqlite'),restored=path.join(dir,'new.sqlite')
 assert.deepEqual(copy(file,backup),{revision:4,orders:1})
 assert.throws(()=>copy(file,backup))
 copy(backup,restored)
 assert.equal(verify(restored).revision,4)
 const db=new DatabaseSync(restored,{readOnly:true})
 try{
  const state=JSON.parse(db.prepare('SELECT content FROM desk').get().content)
  assert.equal(state.orders[0].total,190)
  assert.equal(state.orders[0].paid,30)
  assert.equal(db.prepare('SELECT COUNT(*) n FROM audit').get().n,4)
 }finally{db.close()}
})
test('invalid request does not change audit or revision',async t=>{
 const {login}=await fixture(t)
 const owner=await login('owner')
 assert.equal((await owner('/action',{rev:0,a:{type:'price',p:0,price:-1}})).status,400)
 assert.equal((await owner('/action',{rev:1,a:{type:'stock',p:0,n:5}})).status,409)
 assert.equal((await owner('/action',{rev:0,a:{type:'new',name:'x'.repeat(8500)}})).status,413)
 assert.equal((await (await owner('/state')).json()).rev,0)
 assert.deepEqual(await (await owner('/audit')).json(),[])
})
test('rate limits repeated login failures',async t=>{
 const {call}=await fixture(t)
 for(let i=0;i<10;i++)assert.equal((await call('/login',{password:'incorrect'})).status,401)
 assert.equal((await call('/login',{password:'incorrect'})).status,429)
})
test('bad team config is rejected at startup',()=>{
 assert.throws(()=>create(password,':memory:',{owner:team.shop}))
 assert.throws(()=>create(password,':memory:',{agent:{role:'owner',password}}))
 assert.throws(()=>create('short',':memory:'))
})
test('server returns HTML with local-only connection policy',async t=>{
 const {call}=await fixture(t)
 const page=await call('/')
 assert.match(page.headers.get('content-security-policy'),/connect-src 'self'/)
 assert.match(await page.text(),/BanglaDesk/)
})

