const {test}=require('node:test')
const assert=require('node:assert/strict')
const {apply,initial,products,parse,check}=require('../src/engine')
const action=(s,type,props={})=>apply(s,{type,i:0,id:0,...props})
const start=()=>action(initial(),'message',{msg:'2 blue pens'})
const basket=()=>action(start(),'addLine',{p:0,c:0,q:1})
const order=()=>action(basket(),'approve')
for(const msg of ['cancel?','বাতিল？','লাল না','blue na','not red','৳২০০','2 pens 50 taka']){
 test('review required for '+msg,()=>{
  const s=action(start(),'message',{msg})
  assert.equal(s.threads[0].status,'draft')
  assert.equal(s.threads[0].review,true)
  assert.throws(()=>action(s,'approve'))
 })
}
test('same product across colours cannot oversell',()=>{
 const s=start()
 assert.throws(()=>action(s,'addLine',{p:1,c:2,q:24}))
 assert.equal(s.stock[1],25)
 assert.equal(action(action(s,'addLine',{p:1,c:2,q:23}),'approve').stock[1],0)
})
test('remove one item without affecting primary line',()=>{
 const s=action(basket(),'removeLine',{index:0})
 assert.equal(action(s,'approve').orders[0].total,30)
 assert.throws(()=>action(s,'removeLine',{index:0}))
})
test('discount, shipping, phone normalisation and partial payments',()=>{
 let s=action(basket(),'details',{name:'A',address:'Dhaka',phone:'০১৭০০০০০০০০',fee:60,discount:10})
 s=action(s,'approve')
 assert.equal(s.orders[0].phone,'01700000000')
 assert.equal(s.orders[0].total,160)
 s=action(s,'payment',{paid:30})
 assert.equal(s.orders[0].paid,30)
 assert.throws(()=>action(s,'void'))
 assert.throws(()=>action(s,'payment',{paid:161}))
 s=action(s,'payment',{paid:160})
 assert.equal(s.orders[0].history.length,2)
})
test('a void restores every stock count only once',()=>{
 const s=action(order(),'void')
 assert.deepEqual(s.stock,initial().stock)
 assert.equal(s.threads[0].status,'cancelled')
 for(const type of ['payment','ship','void'])assert.throws(()=>action(s,type,{paid:1}))
})
test('shipped orders cannot be voided',()=>assert.throws(()=>action(action(order(),'ship'),'void')))
test('price change preserves existing invoices',()=>{
 const s=action(order(),'price',{p:1,price:90})
 assert.equal(products(s)[1][1],90)
 assert.equal(s.orders[0].items[0].price,15)
 assert.equal(s.orders[0].total,110)
})
test('custom product recognised in both languages',()=>{
 let s=action(initial(),'product',{name:'ছাতা',alias:'umbrella',price:390,n:3})
 for(const msg of ['২টা নীল ছাতা দিন','2 blue umbrellas'])assert.equal(parse(msg,products(s)).p,10)
 s=action(s,'message',{msg:'2 blue umbrellas'})
 s=action(s,'approve')
 assert.equal(s.stock[10],1)
 assert.equal(s.orders[0].total,780)
})
for(const alias of ['pen','2','blue','a b','<abc>','two','cancel']){
 test('reject conflicting alias '+alias,()=>assert.throws(()=>action(initial(),'product',{name:'ছাতা',alias,price:100,n:2})))
}
for(const invalid of [{fee:-1},{discount:31},{phone:'01'},{fee:0.2},{discount:'5'}]){
 test('invalid checkout '+JSON.stringify(invalid),()=>assert.throws(()=>action(start(),'details',{fee:0,discount:0,...invalid})))
}
test('changing quantity cannot bypass discount cap',()=>{
 const s=action(start(),'details',{fee:0,discount:25})
 const changed=action(s,'message',{msg:'1ta'})
 assert.ok(check(changed.threads[0],changed))
 assert.throws(()=>action(changed,'approve'))
})
test('old drafts remain readable without new fields',()=>{
 const s={rev:4,orders:[],stock:Array(10).fill(25),threads:[{name:'legacy',status:'draft',p:0,c:0,q:2,log:[]}]}
 assert.equal(action(s,'approve').orders[0].total,160)
})

