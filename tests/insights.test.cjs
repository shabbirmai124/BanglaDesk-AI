const {test}=require('node:test')
const assert=require('node:assert/strict')
const {initial,apply}=require('../src/engine')
const {reconcile,reconciliationCSV}=require('../src/insights')
function sample(){
 let s=initial()
 for(const action of [{type:'message',msg:'two red pens'},{type:'approve'}])s=apply(s,{...action,i:0})
 s.orders[0].created='2026-12-27T18:00:00Z'
 s.orders[0].name='Customer-Private'
 s.orders[0].phone='01700000000'
 return s
}
test('Dhaka date filter includes midnight and excludes preceding date',()=>{
 assert.equal(reconcile(sample(),'2026-12-28','2026-12-28').gross,30)
 assert.equal(reconcile(sample(),'','2026-12-27').gross,0)
 assert.throws(()=>reconcile(sample(),'2026-12-29','2026-12-28'))
})
test('balance report excludes contact details and counts payments once',()=>{
 const s=apply(sample(),{type:'payment',id:0,paid:12})
 const r=reconcile(s)
 assert.deepEqual([r.paid,r.due,r.unpaid.length],[12,18,1])
 assert.doesNotMatch(reconciliationCSV(r),/Customer-Private|01700000000/)
 assert.match(reconciliationCSV(r),/BD-1001,2026-12-28,30,12,18,approved,matched/)
})
test('voids do not contribute balances and low stock is current',()=>{
 const s=apply(sample(),{type:'void',id:0})
 s.stock[4]=2
 const r=reconcile(s)
 assert.equal(r.voided,1)
 assert.equal(r.gross,0)
 assert.equal(r.low[0].n,2)
})
test('mismatched totals are flagged',()=>{
 const s=sample()
 s.orders[0].total=44
 assert.equal(reconcile(s).exceptions.length,1)
})
