const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const create=require('../server.cjs')
test('HTML scripts execute, render sample and escape names',async()=>{
 const html=fs.readFileSync('BanglaDesk.html','utf8')
 const elements={},store=new Map()
 const ctx=vm.createContext({structuredClone,location:{protocol:'file:'},document:{getElementById:id=>elements[id]??={value:'',elements:[],focus(){}}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},setTimeout(){},clearTimeout(){}})
 for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(js,ctx)
 await vm.runInContext('demo()',ctx)
 assert.match(elements.app.innerHTML,/Actually red/)
 assert.equal(JSON.parse(store.get('bd.v1')).threads[1].q,1)
 await vm.runInContext("save({type:'new',name:'<img onerror=x>'})",ctx)
 assert.match(elements.app.innerHTML,/&lt;img/)
 for(const j of [1,2,3])vm.runInContext('go('+j+')',ctx)
 assert.match(elements.app.innerHTML,/পরীক্ষা ও গবেষণা/)
})
test('login, origin, stale revision, logout and persistence',async t=>{
 const path=require('node:path'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'desk-test-')),file=path.join(dir,'test.sqlite')
 const password='testing-password-only'
 let server,root,cookie=''
 async function open(){
 server=create(password,file)
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 root='http://127.0.0.1:'+server.address().port
 }
 const close=()=>new Promise(r=>server.close(r))
 await open()
 t.after(async()=>{await close();fs.unlinkSync(file);fs.rmdirSync(dir)})
 const post=(url,data,origin=root)=>fetch(root+url,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(data)})
 assert.equal((await fetch(root+'/state')).status,401)
 assert.equal((await post('/login',{password},'http://other')).status,403)
 assert.equal((await post('/login',{password:'bad'})).status,401)
 let res=await post('/login',{password})
 cookie=res.headers.get('set-cookie').split(';')[0]
 const msg={rev:0,a:{type:'message',i:0,msg:'2 red pens'}}
 assert.equal((await post('/action',msg)).status,200)
 const approve={rev:1,a:{type:'approve',i:0}}
 const results=await Promise.all([post('/action',approve),post('/action',approve)])
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409])
 await post('/logout',{})
 assert.equal((await post('/action',msg)).status,401)
 await close();await open()
 res=await post('/login',{password})
 const recovered=await res.json()
 assert.equal(recovered.orders.length,1);assert.equal(recovered.stock[1],23)
})
