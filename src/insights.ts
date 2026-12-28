// Calendar dates refer to order creation in Dhaka. Payments are current cumulative balances.
const dhakaDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit'
})
function reconcile(shop: Shop, from = '', until = '') {
  if (from && until && from > until) throw Error('শুরুর তারিখ শেষের তারিখের পরে হতে পারে না।')
  const orders = shop.orders.filter(order => {
    const date = dhakaDay.format(new Date(order.created))
    return (!from || date >= from) && (!until || date <= until)
  })
  const live = orders.filter(o => !o.voided)
  const gross = live.reduce((n,o) => n+o.total,0)
  const paid = live.reduce((n,o) => n+(o.paid||0),0)
  const exceptions = live.filter(o => {
    const sum = o.items?.reduce((n,l)=>n+l.qty*l.price,0)
    return (o.paid||0)<0 || (o.paid||0)>o.total ||
      (sum!==undefined && sum+(o.fee||0)-(o.discount||0)!==o.total)
  })
  const low = products(shop).map(([name],p)=>({name,n:shop.stock[p]}))
    .filter(row=>row.n<=5).sort((a,b)=>a.n-b.n)
  const stages = [0,1,2].map(stage=>live.filter(o=>o.stage===stage).length)
  const unpaid = live.filter(o=>o.total>(o.paid||0))
    .sort((a,b)=>(b.total-(b.paid||0))-(a.total-(a.paid||0)))
  return {gross,paid,due:gross-paid,live,low,unpaid,stages,exceptions,voided:orders.length-live.length}
}

function reconciliationCSV(result: ReturnType<typeof reconcile>) {
  const rows = result.live.map(o => [
    'BD-'+(1001+o.id),dhakaDay.format(new Date(o.created)),o.total,
    o.paid||0,o.total-(o.paid||0),['approved','shipped','delivered'][o.stage],
    result.exceptions.includes(o)?'review':o.items?'matched':'legacy'
  ].join(','))
  return ['Order,Created Dhaka,Total BDT,Paid BDT,Due BDT,Stage,Arithmetic',...rows].join('\r\n')
}

function insights() {
  if (online && state.role!=='owner')return
  $('app').innerHTML=`<div class="row"><h1>ব্যবসার চিত্র</h1><button id="ledger" class="primary">হিসাব ডাউনলোড · CSV</button></div>
    <p class="muted">অর্ডার তৈরির তারিখ অনুযায়ী হিসাব · ঢাকা সময় · বাতিল অর্ডার বাদ</p>
    <form id="period" class="row period"><label>শুরু<input type="date" name="from"></label>
    <label>শেষ<input type="date" name="until"></label>
    <button>হিসাব দেখুন</button><button type="reset">সব সময়</button></form>
    <section id="summary" aria-live="polite"></section>`
  const form=document.getElementById('period') as HTMLFormElement
  function show(from='',until=''){
    try{
      const r=reconcile(state,from,until)
      const metrics=[['মোট অর্ডার মূল্য',money(r.gross)],['মোট জমা',money(r.paid)],['বাকি',money(r.due)],['সক্রিয় অর্ডার',r.live.length]]
      const rows=(items:string[])=>items.join('')||'<p class="muted">কোনো রেকর্ড নেই।</p>'
      $('summary').innerHTML=`<div class="stats">${metrics.map(([title,x])=>`<div class="panel"><small>${title}</small><h2>${x}</h2></div>`).join('')}</div>
      <div class="overview">
       <article class="panel"><h2>ডেলিভারির অবস্থা</h2>${r.stages.map((n,j)=>`<div class="row"><span>${stages[j]}</span><b>${n}</b></div><progress aria-label="${stages[j]}" value="${n}" max="${r.live.length||1}"></progress>`).join('')}
       <p class="muted">বাতিল · ${r.voided}</p></article>
       <article class="panel"><h2>বাকি আদায় · ${r.unpaid.length}টি</h2>${rows(r.unpaid.slice(0,6).map(o=>`<div class="row"><span>#BD-${1001+o.id}</span><b>${money(o.total-(o.paid||0))}</b></div>`))}<small>সবচেয়ে বেশি বাকি থাকা ছয়টি অর্ডার পর্যন্ত দেখানো হয়।</small></article>
       <article class="panel"><h2>বর্তমানে কম মজুত</h2>${rows(r.low.map(x=>`<div class="row"><span>${esc(x.name)}</span><b class="${x.n?'':'danger'}">${x.n}টি</b></div>`))}</article>
       <article class="panel"><h2>হিসাব যাচাই</h2><p>গরমিল · ${r.exceptions.length}</p>${r.exceptions.map(o=>`<p class="danger">#BD-${1001+o.id}</p>`).join('')}
       <p>পুরোনো অসম্পূর্ণ রসিদ · ${r.live.filter(o=>!o.items).length}</p><small>জমা ও বাকি বর্তমান হিসাব। ব্যাংক বা পেমেন্ট সেবার সঙ্গে মিলিয়ে নিন।</small></article>
      </div>`
      $('ledger').disabled=false
      $('ledger').onclick=()=>saveFile('BanglaDesk-balances.csv','text/csv;charset=utf-8',reconciliationCSV(r))
    }catch(e){
      $('ledger').disabled=true
      $('summary').textContent=e.message
    }
  }
  form.onsubmit=(event)=>{
    event.preventDefault()
    const fields=new FormData(form)
    show(String(fields.get('from')||''),String(fields.get('until')||''))
  }
  form.onreset=()=>show()
  form.oninput=()=>{
    $('ledger').disabled=true
    $('summary').textContent='নতুন তারিখের জন্য হিসাব দেখুন চাপুন।'
  }
  show()
}
if(typeof module!=='undefined')module.exports={reconcile,reconciliationCSV}

