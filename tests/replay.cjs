// Synthetic matched scenarios. Labels are specified independently of parse().
const fs=require('node:fs'),path=require('node:path')
const {apply,initial}=require('../src/engine')
const products=['খাতা','কলম','পেন্সিল','ব্যাগ','শার্ট','মগ','বোতল','ফাইল','ডায়েরি','ক্যাপ']
const roman=['khata','kolom','pencil','bag','shirt','mug','bottle','file','diary','cap']
const shades=['লাল','নীল','কালো','সাদা','সবুজ'],english=['lal','neel','kalo','sada','sobuj']
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
const cases=[]
for(let j=0;j<25;j++){
 const p=j%10,c=j%5,q=j%7+1,k=(c+1)%5,n=q+1
 const first=[bn(n)+'টা '+shades[c]+' '+products[p]+' দিন',n+'ta '+english[c]+' '+roman[p]+' din']
 const edits=[
 ['না '+bn(q)+'টি দিন','na '+q+'ta den'],
 [shades[k]+' হবে',english[k]+' hobe'],
 [bn(q)+'টা '+shades[k]+' দিন',q+'ta '+english[k]+' din'],
 ['না '+bn(q)+'টা দিন '+bn(3)+' দিনের মধ্যে','na '+q+'ta din within 3 days'],
 ['দাম কত','dam koto']
 ]
 const type=j%5
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){
 cases.push({scenario:j+1,group:['BN','Latin'][a]+'→'+['BN','Latin'][b],messages:[first[a],edits[type][b]],expected:{p,c:[1,2].includes(type)?k:c,q:[1,4].includes(type)?n:q}})
 }
}
const file=path.join(__dirname,'../data/conversations.json')
if(process.argv.includes('--generate'))fs.writeFileSync(file,JSON.stringify(cases,null,2))
const dataset=JSON.parse(fs.readFileSync(process.argv[2]&&process.argv[2]!=='--generate'?process.argv[2]:file))
const metrics={}
for(const {messages,expected:e,group} of dataset){
 const m=metrics[group]??={count:0,exact:0,quantity:0,lastNumber:0,review:0,staleQty:0}
 const start=performance.now()
 let s=initial(),prior
 for(const msg of messages){prior=s.threads[0].q;s=apply(s,{type:'message',i:0,msg})}
 const d=s.threads[0]
 m.count++
 if(d.review)m.review++
 if(d.q===e.q)m.quantity++
 if(d.q!==e.q&&d.q===prior)m.staleQty++
 if(d.q===e.q&&d.p===e.p&&d.c===e.c&&!d.review&&d.status==='draft')m.exact++
 const numbers=messages.join(' ').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).match(/\d+/g)
 if(Number(numbers?.at(-1))===e.q)m.lastNumber++
}
console.table(metrics)
if(Object.values(metrics).some(m=>m.exact!==m.count))process.exitCode=1
