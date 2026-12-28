const test=require('node:test')
const assert=require('node:assert/strict')
const {initial,apply,learnable,suggestion,evidence}=require('../src/engine')
const phrase='duita blu khata plz'
const act=(s,type,a={})=>apply(s,{type,i:s.threads.length-1,...a})
const message=(s,msg=phrase)=>act(s,'message',{msg})
const next=(s,msg)=>message(act(s,'new',{name:'test'}),msg)
const correct=(s,q=2)=>act(s,'edit',{p:0,c:1,q})
const teach=(s,q)=>act(correct(s,q),'teach')
const first=()=>teach(message(initial()))
const trained=()=>teach(next(first()))

test('zero and one confirmed labels abstain',()=>{
 assert.equal(suggestion(message(initial()),0),null)
 assert.equal(suggestion(next(first()),1),null)
})
test('neither a raw prediction nor a duplicate is a vote',()=>{
 assert.throws(()=>act(message(initial()),'teach'))
 assert.throws(()=>act(first(),'teach'))
})
test('case and whitespace normalize, no automatic actions',()=>{
 const s=next(trained(),'  DUITA   blu khata plz ')
 assert.deepEqual(suggestion(s,2),{p:0,c:1,q:2,count:2})
 assert.equal(s.threads[2].q,null)
 assert.throws(()=>act(s,'approve'))
 assert.deepEqual(s.stock,initial().stock)
 assert.equal(s.orders.length,0)
 assert.equal(act(correct(s),'approve').orders[0].total,160)
})
test('competing label pauses suggestions until withdrawal',()=>{
 let s=next(teach(next(trained()),3))
 assert.equal(evidence(s,phrase).conflict,true)
 assert.equal(suggestion(s,3),null)
 s=act(s,'withdraw',{i:2})
 assert.equal(suggestion(s,3).q,2)
 assert.equal(suggestion(act(s,'withdraw',{i:1}),3),null)
})
test('different word sequence and follow-up never inherit a label',()=>{
 const s=next(trained(),'blu duita khata plz')
 assert.equal(suggestion(s,2),null)
 assert.equal(suggestion(message(s),2),null)
 assert.throws(()=>teach(message(s)))
})
test('known parses, questions, phone numbers and cancellations excluded',()=>{
 for(const msg of ['two blue pens','blu pen plz?','না blu khata plz','cancel my order','phone 01700000000','a@b.com blu bag','price of blu pen','red']){
  const s=message(initial(),msg)
  assert.equal(learnable(s.threads[0],s),'',msg)
 }
})
test('labels survive serialization and cannot be used to bypass inventory',()=>{
 const s=JSON.parse(JSON.stringify(trained()))
 const draft=next(act(s,'stock',{p:0,n:0}))
 assert.throws(()=>correct(draft))
 assert.throws(()=>act(draft,'approve'))
})
test('staff cannot teach or withdraw over HTTP',async t=>{
 const pw='test-account-123'
 const server=require('../server.cjs')(pw,':memory:',{staff:{password:pw,role:'seller'}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>new Promise(resolve=>server.close(resolve)))
 const origin='http://127.0.0.1:'+server.address().port
 let cookie=''
 const post=(path,value)=>fetch(origin+path,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(value)})
 for(const user of ['staff','owner']){
  const r=await post('/login',{user,password:pw})
  cookie=r.headers.get('set-cookie').split(';')[0]
  if(user==='staff'){
   for(const type of ['teach','withdraw'])assert.equal((await post('/action',{rev:0,a:{type,i:0}})).status,403)
  }else{
   const steps=[{type:'message',msg:phrase},{type:'edit',p:0,c:1,q:2},{type:'teach'},{type:'withdraw'}]
   for(const [rev,a] of steps.entries())assert.equal((await post('/action',{rev,a:{...a,i:0}})).status,200)
  }
 }
})
