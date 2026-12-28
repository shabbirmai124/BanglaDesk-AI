// Seller tools. All mutations are validated again by the shared order engine.
function field(
  label: string,
  name: string,
  value: string | number = '',
  type = 'text',
  extra = '',
) {
  return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
}
function amount(title: string, name: string, value = 0, min = 0, max = 999999) {
  return field(title, name, value, 'number', `required min="${min}" max="${max}"`)
}
function dialogForm(
  title: string,
  body: string,
  action: (data: any) => Promise<boolean | undefined>,
  submit = 'সংরক্ষণ',
) {
  const modal = document.createElement('dialog')
  modal.innerHTML = `<form><div class="row"><h2>${title}</h2><button type="button" class="plain" aria-label="বন্ধ করুন">✕</button></div>${body}<button class="primary full">${submit}</button><p role="alert" class="danger"></p></form>`
  document.body.append(modal)
  modal.onclose = () => modal.remove()
  modal.querySelector('button')!.onclick = () => modal.close()
  modal.querySelector('form')!.onsubmit = async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target as HTMLFormElement)) as FormValues
    for (const k of ['n', 'price', 'p', 'q', 'c', 'fee', 'discount', 'paid'])
      if (k in data) data[k] = Number(data[k])
    if (await action(data)) modal.close()
    else
      modal.querySelector('[role=alert]')!.textContent =
        $('notice').textContent || 'তথ্য যাচাই করুন'
  }
  modal.showModal()
}
function add() {
  dialogForm(
    'নতুন ক্রেতা',
    field('নাম বা কোড', 'name', '', 'text', 'required maxlength="60"'),
    (x) => save({ type: 'new', ...x }),
    'শুরু করুন',
  )
}
function newProduct() {
  dialogForm(
    'নতুন পণ্য',
    field('পণ্যের নাম', 'name', '', 'text', 'required maxlength="40"') +
      field('ইংরেজি সংকেত · এক শব্দ', 'alias', '', 'text', 'required pattern="[A-Za-z]{2,30}"') +
      amount('একক মূল্য (৳)', 'price', 100, 1) +
      amount('প্রাথমিক মজুত', 'n'),
    (x) => save({ type: 'product', ...x }),
  )
}
function editPrice(p: number) {
  dialogForm(
    esc(products(state)[p][0]),
    amount('নতুন একক মূল্য (৳)', 'price', products(state)[p][1], 1) +
      '<p class="muted">খোলা খসড়ায় নতুন দাম প্রযোজ্য হবে।</p>',
    (x) => save({ type: 'price', p, ...x }),
  )
}
function customer() {
  const d = state.threads[i]
  dialogForm(
    'ক্রেতা ও ডেলিভারি',
    field('নাম বা কোড', 'name', d.name, 'text', 'required maxlength="60"') +
      field(
        'মোবাইল · ঐচ্ছিক',
        'phone',
        d.phone || '',
        'tel',
        'maxlength="20" placeholder="01XXXXXXXXX"',
      ) +
      field('ঠিকানা · ঐচ্ছিক', 'address', d.address || '', 'text', 'maxlength="250"') +
      amount('ডেলিভারি (৳)', 'fee', d.fee || 0) +
      amount('ছাড় (৳)', 'discount', d.discount || 0, 0, subtotal(d, state)),
    (x) => save({ type: 'details', i, ...x }),
  )
}
function addLine() {
  dialogForm(
    'অতিরিক্ত পণ্য',
    `<label>পণ্য<select name="p" required>${options(products(state).map((x) => x[0] + ' · ' + money(x[1])))}</select></label><label>রং<select name="c" required>${options(colors.map((x) => x.split(' ')[0]))}</select></label>` +
      amount('পরিমাণ', 'q', 1, 1, 999) +
      '<p class="muted">বার্তায় সংশোধন শুধু প্রথম পণ্যে প্রযোজ্য।</p>',
    (x) => save({ type: 'addLine', i, ...x }),
    'যোগ করুন',
  )
}
function basket(d: Draft, open: boolean) {
  const list = products(state)
  return (
    (d.more || [])
      .map(
        (l, j) =>
          `<div class="row note"><span>${colors[l.c].split(' ')[0]} ${esc(list[l.p][0])} × ${l.q}</span>${open ? `<button class="small danger" data-action="remove:${j}">সরান</button>` : ''}</div>`,
      )
      .join('') +
    (open
      ? `<div class="row actions"><button class="small" data-action="addLine" id="addLine" ${check(d, state) ? 'disabled' : ''}>＋ পণ্য</button><button class="small" data-action="customer">ক্রেতা ও ডেলিভারি</button></div>`
      : '') +
    `<small>ডেলিভারি ${money(d.fee || 0)} · ছাড় ${money(d.discount || 0)}</small>`
  )
}
function payment(id: number) {
  const o = state.orders[id]
  dialogForm(
    'জমার হিসাব',
    `<p>অর্ডার #BD-${1001 + id} · ${money(o.total)}</p>` +
      amount('এ পর্যন্ত মোট জমা (৳)', 'paid', o.paid || 0, 0, o.total) +
      '<p class="muted">শুধু হিসাব সংরক্ষণ হবে। টাকা লেনদেন হবে না।</p>',
    (x) => save({ type: 'payment', id, ...x }),
  )
}
function reverse(id: number) {
  if (confirm('অর্ডার বাতিল করে মজুত ফেরত দেবেন?')) save({ type: 'void', id })
}
function orderLines(o: Receipt) {
  return (o.items || [o])
    .map(
      (l) =>
        `<div class="row"><span>${esc(l.color)} ${esc(l.product)} × ${l.qty}</span><b>${money(l.price * l.qty || o.total)}</b></div>`,
    )
    .join('')
}
function invoice(id: number) {
  const o = state.orders[id]
  const area = document.createElement('section')
  area.id = 'invoice'
  area.innerHTML = `<div class="row"><h1>BanglaDesk AI</h1><h2>বিক্রয় রসিদ #BD-${1001 + id}</h2></div><hr><h2>${esc(o.name)}</h2><p>${esc(o.phone || '')} ${esc(o.address || '')}</p><p>${new Date(o.created).toLocaleString('bn-BD')} · ${o.voided ? 'বাতিল' : stages[o.stage]}</p><hr>${orderLines(o)}<hr><p>ডেলিভারি ${money(o.fee || 0)} · ছাড় ${money(o.discount || 0)}</p><h2>মোট ${money(o.total)}</h2><p>জমা ${money(o.paid || 0)} · বাকি ${money(o.voided ? 0 : o.total - (o.paid || 0))}</p>`
  document.body.append(area)
  try {
    window.print()
  } finally {
    area.remove()
  }
}
function sales() {
  const live = state.orders.filter((o) => !o.voided)
  const total = live.reduce((n, o) => n + o.total, 0),
    paid = live.reduce((n, o) => n + (o.paid || 0), 0)
  const stats = [
    ['অর্ডারের মূল্য', money(total)],
    ['জমা', money(paid)],
    ['বাকি', money(total - paid)],
    ['পাঠানো বাকি', live.filter((o) => !o.stage).length],
  ]
  $('app').innerHTML =
    `<div class="row"><h1>অর্ডার ও হিসাব</h1><div class="row"><button data-action="csv">CSV ↓</button><button data-action="json">JSON ↓</button></div></div>
 <div class="stats">${stats.map(([title, value]) => `<div class="panel"><small>${title}</small><h2>${value}</h2></div>`).join('')}</div>
 <div class="tools"><input type="search" aria-label="অর্ডার খুঁজুন" id="search" placeholder="নাম, ফোন, পণ্য বা অর্ডার নম্বর" data-action="search"><select style="max-width:40%" aria-label="অর্ডারের অবস্থা" id="filter" data-action="search"><option value="">সব অর্ডার</option>${[...stages, 'বাতিল', 'বাকি আছে'].map((x, j) => `<option value="${j}">${x}</option>`).join('')}</select></div><div class="cards" id="results"></div>`
  filterSales()
}
function filterSales() {
  const q = digits($('search').value.trim()),
    f = $('filter').value
  const selected = state.orders.filter((o) => {
    const match = [
      o.name,
      o.phone,
      'BD-' + (1001 + o.id),
      ...(o.items || [o]).map((l) => l.product),
    ].some((x) => digits(x || '').includes(q))
    return (
      match &&
      (!f ||
        (f === '3'
          ? o.voided
          : !o.voided && (f === '4' ? o.total > (o.paid || 0) : o.stage === Number(f))))
    )
  })
  $('results').innerHTML =
    selected
      .reverse()
      .map(
        (o) => `<article class="panel">
 <div class="row"><small>#BD-${1001 + o.id}</small><span class="tag">${o.voided ? 'বাতিল' : stages[o.stage]}</span></div>
 <h2>${esc(o.name)}</h2><small>${new Date(o.created).toLocaleString('bn-BD')}</small>
 <hr>${orderLines(o)}<hr><div class="row"><b>মোট ${money(o.total)}</b><small>বাকি ${money(o.voided ? 0 : o.total - (o.paid || 0))}</small></div>
 <details><summary>বিস্তারিত</summary>${esc(o.phone || '')} ${esc(o.address || '')}<p>ডেলিভারি ${money(o.fee || 0)} · ছাড় ${money(o.discount || 0)} · জমা ${money(o.paid || 0)}</p>${(o.history || []).map((x) => `<p><small>${new Date(x.time).toLocaleString('bn-BD')} · ${x.event === 'stage' ? stages[x.stage!] : x.event === 'void' ? 'বাতিল' : 'জমা ' + money(x.paid ?? 0)}</small></p>`).join('')}</details>
 <div class="row actions"><button class="small print" data-action="invoice:${o.id}">রসিদ প্রিন্ট</button>${o.voided ? '' : `<button class="small" data-action="payment:${o.id}">পেমেন্ট</button>`}</div>
 ${!o.voided && o.stage < 2 ? `<button class="full" data-action="ship:${o.id}">${stages[o.stage + 1]} ✓</button>` : ''}
 ${!o.voided && !o.stage && !o.paid && o.items ? `<button class="plain full danger small" data-action="reverse:${o.id}">অর্ডার বাতিল</button>` : ''}</article>`,
      )
      .join('') || '<div class="panel">কোনো অর্ডার পাওয়া যায়নি।</div>'
  roleView()
}
