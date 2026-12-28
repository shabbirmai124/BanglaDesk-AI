const $ = (id: string) => document.getElementById(id) as HTMLInputElement & HTMLFormElement,
  esc = (x: unknown) =>
    String(x)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
const money = (x: number) => '৳' + x.toLocaleString('bn-BD'),
  key = 'bd.v1',
  online = location.protocol !== 'file:' && location.pathname === '/'
const tabs = ['ইনবক্স', 'অর্ডার', 'মজুত', 'ব্যবহার নির্দেশিকা'],
  stages = ['অনুমোদিত', 'পাঠানো হয়েছে', 'ডেলিভারি হয়েছে']
const guide = [
  [
    'শুরু করুন',
    'ফাইলটি Chrome বা Edge-এ খুলুন। নমুনা চালিয়ে পরপর তিনটি বার্তার ফল দেখুন। নতুন ক্রেতার জন্য + নতুন চাপুন। নমুনা অনুমোদন করলেও মজুত কমবে।',
  ],
  [
    'বার্তা থেকে তথ্য',
    'src/engine.ts-এ digits বাংলা সংখ্যা বদলায়। parse পণ্য, রং ও পরিমাণ শনাক্ত করে। যেমন “২টা নীল খাতা দিন”। প্রতি বার্তায় এক ধরনের পণ্য লিখুন।',
  ],
  [
    'ভাষা ও সংশোধন',
    '“Na, 1ta din” আগের পরিমাণ বদলায়। “Actually red colour hobe” শুধু রং বদলায়। মডেল বার্তার ধরন অনুমান করে। চূড়ান্ত পরিবর্তন নির্ধারণ করে নিয়ম। কথ্য ভাষা ভুল বুঝতে পারে।',
  ],
  [
    'পণ্য ও মজুত',
    'মজুত ট্যাবে নতুন পণ্য, ইংরেজি সংকেত ও মূল্য যোগ করুন। সব রঙের মোট মজুত লিখুন। রংভিত্তিক মজুত আলাদা নয়। বার্তায় শুধু প্রথম পণ্য বদলায়। অন্য পণ্যের জন্য + পণ্য চাপুন।',
  ],
  [
    'অনুমোদন ও ডেলিভারি',
    'মূল বার্তার সঙ্গে তথ্য মেলান। হাতে বদলালে সংরক্ষণ করুন। অনুমোদনে মজুত কমে। ক্রেতা ও ডেলিভারি থেকে ছাড় এবং ডেলিভারি খরচ লিখুন। পেমেন্টে মোট জমা লিখুন। টাকা জমা না হলে পণ্য পাঠানোর আগে অর্ডার বাতিল করে মজুত ফেরত নিতে পারবেন। অর্ডার ট্যাবে পণ্য পাঠানো ও পৌঁছানোর অবস্থা নিজে বদলান। কুরিয়ারে কোনো তথ্য যায় না।',
  ],
  [
    'ডেটা ও নিরাপত্তা',
    'ফাইল সংস্করণের তথ্য এই ব্রাউজারেই থাকে। ফাইল সরালে বা ব্রাউজারের তথ্য মুছলে তা হারাতে পারে। অর্ডারের JSON আলাদা রাখুন। ব্যক্তিগত তথ্যের বদলে ক্রেতা কোড ব্যবহার করুন।',
  ],
  [
    'সার্ভার চালান',
    'Node.js 24 দিয়ে node build.cjs চালান। README অনুযায়ী পাসওয়ার্ড সেট করে node server.cjs চালান। সার্ভারের SQLite ডেটা ফাইল সংস্করণ থেকে আলাদা।',
  ],
  [
    'পরীক্ষা ও গবেষণা',
    'node --test ও node tests/replay.cjs চালান। একই অর্ডার চার ভাষাক্রমে যাচাই করুন। নতুন ক্রেতাদের সম্মতি নিয়ে পরিচয় মুছে স্বতন্ত্র পরীক্ষার ডেটা তৈরি করুন।',
  ],
]
let state: Shop,
  i = 0,
  tab = 0,
  busy = false,
  timer: number
function tell(t: string) {
  $('notice').textContent = t
  clearTimeout(timer)
  timer = setTimeout(() => ($('notice').textContent = ''), 4000)
}
async function api(path: string, data?: unknown): Promise<any> {
  const res = await fetch(
    '/' + path,
    data
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }
      : {},
  )
  if (res.status === 401) {
    if (path === 'login') throw Error('ব্যবহারকারী বা পাসওয়ার্ড ভুল।')
    login()
    throw Error('আবার লগইন করুন')
  }
  if (res.status === 409) {
    document.querySelectorAll('dialog').forEach((d) => d.close())
    state = await api('state')
    render()
    throw Error('তথ্য বদলেছে। যাচাই করে আবার চেষ্টা করুন।')
  }
  if (res.status === 403) throw Error('এই কাজের অনুমতি নেই।')
  if (res.status === 429) throw Error('এক মিনিট পরে আবার চেষ্টা করুন।')
  if (res.status === 400) throw Error('মজুত, মূল্য, ফোন বা পণ্যের সংকেত যাচাই করুন।')
  if (!res.ok) throw Error('অনুরোধ সফল হয়নি। তথ্য ও পাসওয়ার্ড যাচাই করুন।')
  return res.json()
}
function login() {
  document.querySelectorAll('dialog').forEach((d) => d.close())
  i = 0
  tab = 0
  $('nav').innerHTML = $('mode').innerHTML = ''
  $('app').innerHTML =
    '<form id="signin" class="panel login"><h2>বিক্রেতা লগইন</h2><label for="username">ব্যবহারকারী</label><input id="username" required autocomplete="username" value="owner"><label for="secret">পাসওয়ার্ড</label><input required type="password" autocomplete="current-password" id="secret"><button class="primary full">লগইন</button></form>'
  $('signin').onsubmit = async (e) => {
    e.preventDefault()
    try {
      state = await api('login', { user: $('username').value.trim(), password: $('secret').value })
      render()
    } catch (e) {
      tell(e.message)
    }
  }
}
async function save(a: Action) {
  if (busy) return
  busy = true
  try {
    if (online) state = await api('action', { rev: state.rev, a, user: state.user })
    else {
      const stored = JSON.parse(localStorage.getItem(key) || 'null')
      if (!stored && state.rev > 0) throw Error('তথ্য মুছে গেছে। পাতা রিফ্রেশ করুন।')
      if (stored && stored.rev !== state.rev) {
        state = stored
        i = Math.min(i, state.threads.length - 1)
        render()
        throw Error('অন্য ট্যাবে তথ্য বদলেছে। আবার চেষ্টা করুন।')
      }
      const next = apply(state, a)
      localStorage.setItem(key, JSON.stringify(next))
      state = next
    }
    if (a.type === 'new') i = state.threads.length - 1
    if (a.type === 'approve') tab = 1
    render()
    if (a.type === 'message') {
      $('notice').textContent = ''
      $('message')?.focus()
    } else tell('তথ্য সংরক্ষিত হয়েছে')
    return true
  } catch (e) {
    tell(e.message)
  } finally {
    busy = false
  }
}
function go(n: number) {
  tab = n
  render()
}
function options(list: string[], current?: number | null) {
  return (
    '<option value="">বেছে নিন</option>' +
    list
      .map((v, j) => `<option value="${j}" ${j === current ? 'selected' : ''}>${v}</option>`)
      .join('')
  )
}
function render() {
  renderPage()
  roleView()
}
function lessonText(l: Pick<Draft, 'p' | 'q' | 'c'>) {
  return esc(products(state)[l.p!][0]) + ' · ' + colors[l.c!].split(' ')[0] + ' × ' + l.q
}
function learningPanel(d: Draft) {
  const key = learnable(d, state)
  if (!key || d.status !== 'draft') return ''
  const choice = suggestion(state, i)
  if (choice)
    return `<div class="note"><b>শেখা পরামর্শ · ${choice.count}টি উদাহরণ</b><p>${lessonText(choice)}</p><small>যাচাই করে নিচের ঘরে নিজে তথ্য লিখুন।</small></div>`
  if (online && state.role !== 'owner') return ''
  if (state.labels?.some((l) => l.i === i))
    return '<div class="note">উদাহরণ রাখা হয়েছে। শেখার খাতা থেকে সরানো যাবে।</div>'
  if (d.log.at(-1)?.manual && !check(d, state))
    return `<div class="note">এই বার্তাটি কি সম্পূর্ণ অর্ডার? ব্যক্তিগত তথ্য থাকলে সংরক্ষণ করবেন না।<button class="small full" id="teach" data-action="teach">এই উদাহরণ শেখান</button></div>`
  return '<div class="note">নিজে পণ্য, রং ও পরিমাণ যাচাই করে খসড়া সংরক্ষণ করলে এই উদাহরণ শেখাতে পারবেন।</div>'
}
function teachOrder() {
  const d = state.threads[i]
  if (
    confirm(
      'শুধু সম্পূর্ণ অর্ডার শেখান। ব্যক্তিগত তথ্য নেই এবং তথ্য সঠিক বলে নিশ্চিত করছেন?\n' +
        d.log[0].msg +
        '\n' +
        lessonText(d),
    )
  )
    save({ type: 'teach', i })
}
function lessons() {
  const labels = state.labels || []
  $('app').innerHTML = `<h1>শেখার খাতা</h1>
 <section class="panel" style="margin-top:16px"><h2>যেভাবে শেখাবেন</h2>
 <p>নতুন কথোপকথনে “duita blu khata plz” লিখুন। খাতা, নীল ও ২ বেছে খসড়া সংরক্ষণ করুন। তারপর ‘এই উদাহরণ শেখান’ চাপুন। আলাদা কথোপকথনে একই সংশোধন দিলে পরের বার ওই বার্তায় পরামর্শ দেখাবে।</p>
 <p class="muted">একই বার্তার দুটি মিল দরকার। ভুল উদাহরণ সরিয়ে দিন। অমিল থাকলে পরামর্শ বন্ধ থাকে। পরামর্শ নিজে থেকে অর্ডার বদলায় না।</p></section>
 <div class="cards">${
   labels
     .map((l) => {
       const v = evidence(state, l.phrase)
       return `<article class="panel"><span class="tag">${v.conflict ? 'অমিল · স্থগিত' : v.proposal ? 'সক্রিয়' : 'আরও উদাহরণ চাই'} · ${v.count}</span>
   <h2>${esc(l.phrase)}</h2><p>${lessonText(l)}</p><small>কথোপকথন #${l.i + 1}</small>
   <button class="full danger" data-action="withdraw:${l.i}">উদাহরণ সরান</button></article>`
     })
     .join('') || '<p>এখনও উদাহরণ নেই।</p>'
 }</div>`
}
function renderPage() {
  tabs.length = 4
  if (online && state.role === 'owner') tabs.push('ইতিহাস')
  if (!online || state.role === 'owner') tabs.push('শেখার খাতা','ব্যবসার চিত্র')
  $('nav').innerHTML = tabs
    .map(
      (t, j) => `<button class="${j === tab ? 'active' : ''}" data-action="go:${j}">${t}</button>`,
    )
    .join('')
  $('mode').innerHTML = online
    ? '<button class="small" data-action="logout">লগআউট</button>'
    : '<span class="tag">● অফলাইন</span>'
  if (online)
    $('mode').insertAdjacentHTML(
      'afterbegin',
      '<small>' + esc(state.user) + ' · ' + esc(state.role) + ' </small>',
    )
  if (tabs[tab] === 'শেখার খাতা') return lessons()
  if (tabs[tab] === 'ব্যবসার চিত্র') return insights()
  if (tab === 4) return auditLog()
  if (tab === 0) return inbox()
  let html = `<div class="row"><h1>${tabs[tab]}</h1>`
  if (tab === 1) return sales()
  const catalog = products(state)
  if (tab === 2) {
    html +=
      '<button class="primary" data-action="newProduct">＋ নতুন পণ্য</button></div><p class="muted">প্রতি পণ্যের সব রং মিলিয়ে মোট মজুত</p><div class="cards">' +
      catalog
        .map(
          ([name, price], j) =>
            `<form class="panel" data-action="stock:${j}"><div class="row"><h2>${esc(name)}</h2><button class="small" type="button" data-action="price:${j}">${money(price)} ✎</button></div><label for="s${j}">মজুত · ${state.stock[j]}টি ${state.stock[j] <= 5 ? ' · কম মজুত' : ''}</label><div class="tools"><input id="s${j}" name="units" required type="number" min="0" max="999999" value="${state.stock[j]}"><button>সংরক্ষণ</button></div></form>`,
        )
        .join('')
  } else
    html +=
      '</div><div>' +
      guide
        .map(
          ([title, body], j) =>
            `<details class="panel" ${j ? '' : 'open'}><summary>${j + 1} · ${title}</summary><p>${body}</p></details>`,
        )
        .join('')
  $('app').innerHTML = html + '</div>'
}
function inbox() {
  const catalog = products(state)
  const d = state.threads[i],
    open = d.status === 'draft',
    reason = check(d, state),
    status = (x: Draft) => ({ draft: 'খসড়া', approved: 'অনুমোদিত', cancelled: 'বাতিল' })[x.status]
  $('app').innerHTML =
    `<div class="row"><div><h1>বিক্রয় ডেস্ক</h1><p class="muted">${state.threads.filter((x) => x.status === 'draft').length}টি খসড়া · ${state.orders.filter((o) => !o.voided).length}টি অনুমোদিত অর্ডার</p></div><div class="row"><button data-action="demo">▷ নমুনা চালান</button><button class="primary" data-action="new">＋ নতুন ক্রেতা</button></div></div>
 <div class="grid"><aside class="panel inbox"><div class="row"><h2>কথোপকথন</h2><small>${state.threads.length}</small></div><input id="threadSearch" class="find" type="search" aria-label="কথোপকথন খুঁজুন" placeholder="নাম বা কোড খুঁজুন"><div class="list">${state.threads
   .map(
     (x, j) =>
       `<button class="contact ${i === j ? 'active' : ''}" data-action="thread:${j}"><span class="avatar">${(j + 1).toLocaleString('bn-BD')}</span><span>${esc(x.name)}<br><small>${status(x)}</small></span></button>`,
   )
   .reverse()
   .join('')}</div></aside>
 <section class="panel chat"><div class="row"><h2>${esc(d.name)}</h2><span class="tag">${status(d)}</span></div><div class="log" id="log">${d.log.map((l) => `${l.msg ? `<div class="bubble">${esc(l.msg)}</div>` : ''}<div class="reply"><b>✦ BanglaDesk</b><br>${esc(l.reply)}</div>`).join('') || (open ? '<div class="empty"><svg aria-hidden="true" width="78" height="78" viewBox="0 0 78 78"><circle cx="39" cy="39" r="38" fill="#d3f2ea"/><path d="M21 23h36v26H37L25 58v-9h-4Z" fill="white" stroke="#08685d" stroke-width="3" stroke-linejoin="round"/><path d="M29 32h20m-20 8h13" stroke="#08685d" stroke-width="3" stroke-linecap="round"/></svg><h2>প্রথম বার্তা লিখুন</h2><p class="muted">বাংলা, Banglish বা English ভাষায় লিখুন</p><button class="full" data-action="sample">আমাকে ২টা নীল খাতা দিন।</button></div>' : '')}</div>
 ${open ? `<form class="composer" data-action="compose"><div class="tools"><input id="message" required maxlength="500" aria-label="ক্রেতার বার্তা" placeholder="ক্রেতার বার্তা লিখুন…"><button class="primary">যোগ করুন</button></div><small>এই বার্তা শুধু অর্ডার তৈরির জন্য।</small></form>` : ''}</section>
 <section class="panel checkout"><div class="row"><h2>অর্ডারের তথ্য</h2><span class="tag ${open ? 'pending' : ''}">${status(d)}</span></div>
 <form id="edit"><label for="product">পণ্য</label><select required id="product">${options(
   catalog.map((x) => x[0] + ' · ' + money(x[1])),
   d.p,
 )}</select>
 <div class="tools"><div style="flex:1"><label for="shade">রং</label><select id="shade" required>${options(
   colors.map((x) => x.split(' ')[0]),
   d.c,
 )}</select></div><div style="width:40%"><label for="qty">পরিমাণ</label><input id="qty" required type="number" min="1" max="999" value="${d.q ?? ''}"></div></div>
 ${open ? '<button class="full small">খসড়া সংরক্ষণ</button>' : ''}</form>
 ${basket(d, open)}<hr><div class="row"><b>সর্বমোট</b><span class="total" id="sum"></span></div>
 ${open ? `<div class="note" id="reason">${reason || 'মূল বার্তার সঙ্গে তথ্য মিলিয়ে নিন।'}</div><button class="primary full" id="approve" ${reason ? 'disabled' : ''}>✓ অনুমোদন দিন</button><button class="danger plain full" data-action="cancel">বাতিল করুন</button>` : '<button class="full" data-action="go:1">অর্ডার দেখুন →</button>'}</section></div>`
  const panel = learningPanel(d)
  if (panel) $('edit').insertAdjacentHTML('beforebegin', panel)
  $('log').scrollTop = $('log').scrollHeight
  const fields = () => ({
    type: 'edit',
    i,
    p: $('product').value === '' ? null : +$('product').value,
    c: $('shade').value === '' ? null : +$('shade').value,
    q: +$('qty').value,
  })
  function price() {
    const { p, q } = fields()
    $('sum').textContent =
      p == null || !valid(q, 1000) || !q
        ? '—'
        : money(d.finalTotal ?? subtotal({ ...d, p, q }, state) + (d.fee || 0) - (d.discount || 0))
  }
  price()
  if (!open) {
    for (const el of $('edit').elements) (el as HTMLInputElement).disabled = true
    return
  }
  $('edit').oninput = () => {
    price()
    if ($('teach')) $('teach').disabled = true
    $('approve').disabled = true
    $('addLine').disabled = true
    $('reason').textContent = 'পরিবর্তন সংরক্ষণ করুন।'
  }
  $('edit').onsubmit = (e) => {
    e.preventDefault()
    save(fields() as Action)
  }
  $('approve').onclick = () => {
    if (confirm('অনুমোদনের পর মজুত কমবে। নিশ্চিত?')) save({ type: 'approve', i })
  }
}
function send(msg: string) {
  if (state.threads[i].status !== 'draft') return
  return save({ type: 'message', i, msg })
}
async function demo() {
  if (await save({ type: 'new', name: 'নমুনা · মিতু' }))
    for (const msg of ['আমাকে ২টা নীল খাতা দিন।', 'Na, 1ta din.', 'Actually red colour hobe.'])
      if (!(await send(msg))) break
}
function download() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state.orders, null, 2)], { type: 'application/json' }),
  )
  a.download = 'BanglaDesk-orders.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
async function start() {
  try {
    state = online
      ? await api('state')
      : JSON.parse(localStorage.getItem(key) || 'null') || initial()
    i = state.threads.length - 1
    render()
  } catch (e) {
    if (!online) $('app').textContent = 'ব্রাউজারের লোকাল স্টোরেজ চালু করুন।'
    else if (!$('signin')) tell(e.message)
  }
}
start()

