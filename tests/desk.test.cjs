const test=require('node:test'), assert=require('node:assert/strict')
const {apply,initial,check,parse}=require('../src/engine')
function talk(...messages){return messages.reduce((s,msg)=>apply(s,{type:'message',msg,i:0}),initial())}
const approve={i:0,type:'approve'}
const draft=()=>talk('আমাকে ২টা নীল খাতা দিন।','Na, 1ta din.','Actually red colour hobe.')
test('Bengali order is not a cancellation',()=>assert.equal(parse('২টা নীল খাতা দিন').intent,'order'))
test('mixed language correction and receipt',()=>{
 const s=apply(draft(),approve),o=s.orders[0]
 assert.deepEqual([o.product,o.qty,o.color,o.total,s.stock[0]],['খাতা',1,'লাল',80,24])
 assert.throws(()=>apply(s,approve))
})
for(const msg of ['red pen','3টি খাতা','2 blue','0 red mug','1000 blue pen','3.5 red mug','-1 red mug','two blue pens and 3 red bags','2 red blue bags','price of 2 blue pens?','cancel','do not cancel','3 green mug 4','01712345678','2 red bags 500','hello']){
 test('cannot approve '+msg,()=>{const s=talk(msg);assert.throws(()=>apply(s,approve));assert.deepEqual(s.stock,initial().stock)})
}
test('available stock checked again at approval',()=>{
 const s=apply(draft(),{type:'stock',p:0,n:0})
 assert.throws(()=>apply(s,approve))
 assert.equal(s.orders.length,0)
})
test('new chat isolation',()=>{
 let s=apply(draft(),{type:'new',name:'B'})
 s=apply(s,{i:1,type:'message',msg:'3 black bags'})
 assert.equal(s.threads[0].q,1);assert.equal(s.threads[1].q,3)
})
test('price enquiry preserves order',()=>assert.equal(talk('5 white shirts','2 red mugs price?').threads[0].q,5))
test('cancellation closes draft',()=>{const s=talk('2 red pens','cancel');assert.equal(s.threads[0].status,'cancelled');assert.throws(()=>apply(s,approve))})
test('manual review',()=>{
 let s=talk('1 green mug','red or blue')
 assert.throws(()=>apply(s,approve))
 s=apply(s,{i:0,type:'edit',p:5,c:1,q:2})
 assert.equal(apply(s,approve).orders[0].total,360)
})
test('invalid stock inputs',()=>{for(const n of [-1,0.5,'1',Infinity])assert.throws(()=>apply(initial(),{type:'stock',p:0,n}))})
test('delivery ends after two transitions',()=>{
 const ship={type:'ship',id:0}
 const s=apply(apply(apply(draft(),approve),ship),ship)
 assert.equal(s.orders[0].stage,2);assert.throws(()=>apply(s,ship))
})
for(const msg of ['2 purple shoes','3 orange pens','do not cancel','বাতিল করবেন না']){
 test('review instead of stale approval: '+msg,()=>{
  const s=talk('1 red bag',msg)
  assert.equal(s.threads[0].status,'draft')
  assert.throws(()=>apply(s,approve))
 })
}
