'use strict'
const catalog: Product[] = [
  ['খাতা', 80, 'khata notebook খাতা'],
  ['কলম', 15, 'কলম kolom pen'],
  ['পেন্সিল', 10, 'পেন্সিল পেনসিল pencil'],
  ['ব্যাগ', 750, 'ব্যাগ bag backpack'],
  ['শার্ট', 550, 'শার্ট shirt'],
  ['মগ', 180, 'মগ mug'],
  ['বোতল', 240, 'বোতল bottle'],
  ['ফাইল', 50, 'file ফাইল'],
  ['ডায়েরি', 220, 'ডায়েরি ডায়েরি diary'],
  ['ক্যাপ', 190, 'cap ক্যাপ'],
]
const colors = [
  'লাল red lal laal',
  'নীল blue nil neel',
  'কালো black kalo',
  'সাদা white sada',
  'সবুজ green sobuj',
]
const digits = (s: string) =>
  s.toLowerCase().replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c)))
const words = (s: string): string[] => digits(s).match(/[\p{L}\p{M}0-9]+/gu) || []
const training = {
  order:
    'দিন|চাই|লাগবে|নেব|অর্ডার করব|পাঠান|din|den|chai|lagbe|nibo|send me|give me|please order|want|buy',
  edit: 'না|বদলে|পরিবর্তন|বরং|করুন|হবে|actually|change|instead|na|hobe|make it|replace',
  query: 'দাম|কত|আছে কি|দাম কত|price|how much|available|dam|koto|stock',
  cancel: 'বাতিল|বাদ দিন|লাগবে না|cancel|batil|বাদ দেন|cancel order',
}
// Multinomial naive Bayes. Only used for hints. Explicit rules govern state changes.
const model = Object.entries(training).map(([label, examples]) => {
  const tokens = words(examples),
    counts = new Map()
  for (const w of tokens) counts.set(w, (counts.get(w) || 0) + 1)
  return { label, counts, n: tokens.length }
})
function classify(tokens: string[]) {
  const vocab = new Set(model.flatMap((m) => [...m.counts.keys()]))
  const known = tokens.filter((w) => vocab.has(w))
  if (!known.length) return 'unknown'
  const score = (m: (typeof model)[number]) =>
    known.reduce((s, w) => s + Math.log(((m.counts.get(w) || 0) + 1) / (m.n + vocab.size)), 0)
  return model.slice().sort((a, b) => score(b) - score(a))[0].label
}
const defaults = catalog
function parse(input: string, catalog = defaults): Interpretation {
  input = input.normalize('NFC')
  const t = words(input),
    phrase = ' ' + t.join(' ') + ' '
  const match = (list: string[]) =>
    list
      .map((x, i) =>
        x
          .split(' ')
          .some(
            (w) =>
              t.includes(w) ||
              t.includes(w + 's') ||
              t.includes(w + 'টা') ||
              t.includes(w + 'টি') ||
              t.includes(w + 'ta'),
          )
          ? i
          : -1,
      )
      .filter((i) => i >= 0)
  const products = match(catalog.map((x) => x[2])),
    shades = match(colors)
  const quantities: number[] = []
  const nums = [
    'এক one ek',
    'দুই two dui',
    'তিন three tin',
    'চার four char',
    'পাঁচ five pach',
    'ছয় six choy',
    'সাত seven sat',
    'আট eight atth',
    'নয় nine noy',
    'দশ ten dosh',
  ]
  t.forEach((w, i) => {
    const value = w.replace(/(টি|টা|খানা|ta|ti|pcs|pc)$/, '')
    const n = w === 'একটি' ? 1 : nums.findIndex((x) => x.split(' ').includes(value)) + 1
    if (
      (n || /^\d+$/.test(value)) &&
      !['টাকা', 'tk', 'taka', 'pm', 'am', 'days', 'দিনের'].includes(t[i + 1]) &&
      !['৳', 'price', 'tk'].includes(t[i - 1])
    )
      quantities.push(n || Number(value))
  })
  const intent = classify(t)
  if (/ (cancel|বাতিল|batil|বাদ দিন|লাগবে না) /.test(phrase) && /[?？]/.test(input))
    return { error: 'বাতিলের অনুরোধ নিশ্চিত করুন।' }
  if (
    t.slice(1).some((w) => ['না', 'na', 'নয়', 'নয়', 'not'].includes(w)) &&
    t.join(' ') !== 'লাগবে না'
  )
    return { error: 'কোন পরিবর্তন চান তা যাচাই করুন।' }
  if (/৳|\b(?:tk|taka)\b|টাকা/.test(digits(input)) && !/ (কত|দাম|price|koto|dam) /.test(phrase))
    return { error: 'মূল্য ও পরিমাণ আলাদা করে যাচাই করুন।' }
  if (
    /[?？]/.test(input) &&
    !/ (কত|কতো|দাম|price|koto|dam|available|how much|আছে|stock) /.test(phrase)
  )
    return { error: 'প্রশ্নটি যাচাই করুন।' }
  if (/ (cancel|বাতিল|batil|বাদ দিন|লাগবে না) /.test(phrase)) {
    if (
      !/^(cancel|cancel order|cancel my order|batil|বাতিল|বাতিল করুন|অর্ডার বাতিল করুন|বাদ দিন|লাগবে না)$/.test(
        t.join(' '),
      ) ||
      / (করবেন না|করতে চাই না|করো না|না বাতিল|don t|do not|করব না|না চাই|korben na) /.test(
        phrase,
      ) ||
      products.length ||
      shades.length
    )
      return { error: 'বাতিলের অনুরোধটি যাচাই করুন।' }
    return { cancel: true, intent: 'cancel' }
  }
  if (
    / (কত|কতো|দাম|price|koto|dam|available|how much|আছে|stock) /.test(phrase) ||
    input.includes('?')
  )
    return { query: true, p: products[0], intent: 'query' }
  if (
    products.length > 1 ||
    shades.length > 1 ||
    quantities.length > 1 ||
    / (বাদ|except|not) /.test(phrase) ||
    /[0-9০-৯][.,/][0-9০-৯]|-\s*[0-9০-৯]/.test(input)
  )
    return { error: 'একবারে একটি পণ্য, রং ও পরিমাণ লিখুন।' }
  // Do not silently apply a quantity to a previous item when new terms are unknown.
  const safe = new Set(
    words(
      Object.values(training).join(' ') +
        ' আমাকে আমার একটি করে শুধু হবে দাও দিন এর মধ্যে দিনের টি টা পাঠিয়ে please colour color it the to a i my for would like within days pcs ta ti kore amake ami lagbe dao amar',
    ),
  )
  const entities = [...catalog.map((x) => x[2]), ...colors, ...nums].flatMap(words)
  if (
    t.some(
      (w) =>
        !safe.has(w) &&
        !/^\d+(?:টা|টি|খানা|pcs?|ta|ti)?$/.test(w) &&
        !entities.some((x) => [x, x + 's', x + 'টা', x + 'টি', x + 'ta'].includes(w)),
    )
  )
    return { error: 'অপরিচিত শব্দ আছে। পণ্য ও রং যাচাই করুন।' }
  const [p] = products,
    [c] = shades,
    [q] = quantities
  if (q !== undefined && (q < 1 || q > 999)) return { error: 'পরিমাণ ১ থেকে ৯৯৯ হতে হবে।' }
  if (p === undefined && c === undefined && q === undefined)
    return { error: 'পণ্য, রং বা পরিমাণ বুঝতে পারিনি। আবার লিখুন।' }
  return { p, c, q, intent: intent === 'edit' ? 'edit' : 'order' }
}
function fresh(name = 'নতুন ক্রেতা'): Draft {
  return { name, log: [], p: null, c: null, q: null, review: false, status: 'draft' }
}
function initial(): Shop {
  return { rev: 0, stock: catalog.map(() => 25), threads: [fresh()], orders: [] }
}
function valid(n: unknown, limit: number): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < limit
}
function products(s: Shop): Product[] {
  return catalog
    .concat(s.extra || [])
    .map(([name, price, aliases], p) => [name, s.prices?.[p] ?? price, aliases])
}
function lines(d: Draft) {
  return [{ p: d.p, c: d.c, q: d.q }, ...(d.more || [])]
}
function subtotal(d: Draft, s: Shop) {
  const items = products(s)
  return lines(d).reduce((sum, l) => sum + (items[l.p ?? -1]?.[1] || 0) * (l.q || 0), 0)
}
function check(d: Draft, s: Shop) {
  const catalog = products(s)
  if (d.status !== 'draft') return 'অর্ডার বন্ধ'
  if (d.review) return 'বার্তাটি যাচাই করে খসড়া সংরক্ষণ করুন'
  if (!valid(d.p, catalog.length)) return 'পণ্যের নাম লিখুন'
  if (!valid(d.c, colors.length)) return 'রং নির্বাচন করুন'
  if (!valid(d.q, 1000) || !d.q) return 'পরিমাণ লিখুন'
  const needed = new Map()
  for (const l of lines(d)) {
    if (!valid(l.p, catalog.length) || !valid(l.c, colors.length) || !valid(l.q, 1000) || !l.q)
      return 'পণ্য, রং ও পরিমাণ যাচাই করুন'
    needed.set(l.p, (needed.get(l.p) || 0) + l.q)
    if (needed.get(l.p) > s.stock[l.p]) return catalog[l.p][0] + ' · পর্যাপ্ত মজুত নেই'
  }
  if ((d.discount || 0) > subtotal(d, s)) return 'ছাড় পণ্যের মোট মূল্যের চেয়ে বেশি'
  return ''
}
// Recompute support from reversible owner labels. No predicted answer becomes a vote.
function learnable(d: Draft, s: Shop) {
  if (!d || d.more?.length || d.log.length === 0 || !d.log[0].msg) return ''
  const [first, ...rest] = d.log
  if (first.intent !== 'review' || rest.some((entry) => entry.msg)) return ''
  const phrase = digits(first.msg!.normalize('NFC')).trim().replace(/\s+/gu, ' ')
  if (phrase.length > 80 || !/^[\p{L}\p{M}0-9 ]+$/u.test(phrase)) return ''
  const tokens = phrase.split(' ')
  if (tokens.length < 3 || tokens.length > 9 || phrase.replace(/\D/g, '').length > 2) return ''
  const excluded = new Set(
    words(
      'cancel batil বাতিল বাদ না na not no never লাগবে নেই নয় নয় কেন কী কি কবে কোথায় কত ফোন নম্বর address email phone mobile number call whatsapp contact change instead actually replace hobe হবে দাম price tk টাকা and আর এবং',
    ),
  )
  if (tokens.some((w) => excluded.has(w)) || !parse(phrase, products(s)).error) return ''
  return phrase
}
function evidence(s: Shop, phrase: string) {
  const votes = (s.labels || []).filter((l) => l.phrase === phrase)
  const first = votes[0]
  const conflict = votes.some((l) => l.p !== first.p || l.c !== first.c || l.q !== first.q)
  return { count: votes.length, conflict, proposal: !conflict && votes.length >= 2 ? first : null }
}
function suggestion(s: Shop, i: number) {
  const d = s.threads[i]
  if (!d || d.status !== 'draft' || !d.review || d.log.length !== 1) return null
  const key = learnable(d, s)
  if (!key) return null
  const { proposal, count } = evidence(s, key)
  if (!proposal) return null
  const { p, c, q } = proposal
  return { p, c, q, count }
}
function apply(state: Shop, a: Action): Shop {
  if (!a || typeof a.type !== 'string') throw Error('Invalid action')
  const catalog = products(state)
  const s = structuredClone(state),
    d = s.threads[a.i ?? -1]
  function requireThat(ok: unknown): asserts ok {
    if (!ok) throw Error('তথ্য যাচাই করুন অথবা পাতা রিফ্রেশ করুন')
  }
  const clean = (v: unknown, n: number) => {
    requireThat(typeof v === 'string' && v.trim() && v.length <= n)
    return v.trim()
  }
  if (a.type === 'teach' || a.type === 'withdraw') {
    requireThat(valid(a.i, s.threads.length))
    s.labels ??= []
    const index = s.labels.findIndex((l) => l.i === a.i)
    if (a.type === 'withdraw') {
      requireThat(index >= 0)
      s.labels.splice(index, 1)
    } else {
      const phrase = learnable(d, s)
      requireThat(index < 0 && phrase && d.log.at(-1)?.manual === true && !check(d, s))
      s.labels.push({ i: a.i, phrase, p: d.p!, c: d.c!, q: d.q! })
    }
  } else if (a.type === 'new') s.threads.push(fresh(clean(a.name, 60)))
  else if (a.type === 'stock') {
    requireThat(valid(a.p, catalog.length) && valid(a.n, 1000000))
    s.stock[a.p] = a.n
  } else if (a.type === 'product') {
    const name = clean(a.name, 40),
      alias = clean(a.alias, 30).toLowerCase()
    requireThat(/^[a-z]{2,30}$/.test(alias) && /^[\p{L}\p{M} ]+$/u.test(name))
    requireThat(valid(a.price, 1000000) && a.price > 0 && valid(a.n, 1000000))
    requireThat(
      !catalog.some((row) =>
        row[2].split(' ').some((w) => w === alias || w === alias + 's' || w + 's' === alias),
      ),
    )
    const item: Product = [
      name,
      a.price,
      alias + (name.includes(' ') ? '' : ' ' + name.toLowerCase()),
    ]
    const next = [...catalog, item]
    requireThat(!catalog.some((x) => x[0].toLowerCase() === name.toLowerCase()))
    for (const w of item[2].split(' ')) {
      requireThat(
        parse('2 red ' + w, next).p === catalog.length &&
          parse('3 black ' + w, next).p === catalog.length,
      )
    }
    ;(s.extra ??= []).push(item)
    s.stock.push(a.n)
  } else if (a.type === 'price') {
    requireThat(valid(a.p, catalog.length) && valid(a.price, 1000000) && a.price > 0)
    s.prices ??= {}
    s.prices[a.p] = a.price
  } else if (a.type === 'payment' || a.type === 'void') {
    requireThat(valid(a.id, s.orders.length))
    const o = s.orders[a.id]
    requireThat(!o.voided)
    if (a.type === 'payment') {
      requireThat(valid(a.paid, o.total + 1))
      o.paid = a.paid
    } else {
      requireThat(o.stage === 0 && !o.paid && o.items)
      for (const line of o.items) {
        s.stock[line.p] += line.qty
        requireThat(valid(s.stock[line.p], 1000000))
      }
      o.voided = true
      if (valid(o.thread, s.threads.length)) s.threads[o.thread].status = 'cancelled'
    }
    ;(o.history ??= []).push({ event: a.type, paid: o.paid || 0, time: new Date().toISOString() })
  } else if (a.type === 'ship') {
    requireThat(valid(a.id, s.orders.length))
    const o = s.orders[a.id]
    requireThat(!o.voided && o.stage < 2)
    o.stage++
    ;(o.history ??= []).push({ event: 'stage', stage: o.stage, time: new Date().toISOString() })
  } else {
    requireThat(valid(a.i, s.threads.length) && d.status === 'draft')
    if (a.type === 'addLine') {
      requireThat((d.more || []).length < 24)
      ;(d.more ??= []).push({ p: a.p, c: a.c, q: a.q })
      requireThat(!check(d, s))
    } else if (a.type === 'removeLine') {
      requireThat(d.more && valid(a.index, d.more.length))
      d.more.splice(a.index, 1)
    } else if (a.type === 'details') {
      requireThat(valid(a.fee, 1000000) && valid(a.discount, subtotal(d, s) + 1))
      d.fee = a.fee
      d.discount = a.discount
      d.address = a.address ? clean(a.address, 250) : ''
      d.phone = a.phone ? digits(clean(a.phone, 20)).replace(/[ -]/g, '') : ''
      requireThat(!d.phone || /^(?:\+?88)?01[3-9]\d{8}$/.test(d.phone))
      if (a.name) d.name = clean(a.name, 60)
    } else if (a.type === 'message') {
      const msg = clean(a.msg, 500),
        r = parse(msg, catalog)
      let reply
      if (r.cancel) {
        d.status = 'cancelled'
        reply = 'খসড়া বাতিল হয়েছে।'
      } else if (r.query) {
        const p = r.p ?? d.p
        reply =
          p == null
            ? 'কোন পণ্যের দাম জানতে চান?'
            : catalog[p][0] + ' · ৳' + catalog[p][1] + ' · মজুত ' + s.stock[p]
      } else if (r.error) {
        reply = r.error
        d.review = true
      } else {
        for (const k of ['p', 'q', 'c'] as const) if (r[k] != null) d[k] = r[k]
        reply = check(d, s) || 'খসড়া প্রস্তুত। বিক্রেতার অনুমোদন বাকি।'
      }
      d.log.push({ msg, reply, intent: r.intent || 'review' })
    } else if (a.type === 'edit') {
      Object.assign(d, { p: a.p, c: a.c, q: a.q, review: false })
      requireThat(!check(d, s))
      if (s.labels?.some((l) => l.i === a.i && (l.p !== a.p || l.c !== a.c || l.q !== a.q)))
        s.labels = s.labels.filter((l) => l.i !== a.i)
      d.log.push({ reply: 'বিক্রেতা খসড়া সংশোধন করেছেন।', manual: true })
    } else if (a.type === 'cancel') d.status = 'cancelled'
    else if (a.type === 'approve') {
      requireThat(!check(d, s))
      d.status = 'approved'
      const items = (lines(d) as Line[]).map(({ p, c, q }) => {
        s.stock[p] -= q
        return {
          p,
          product: catalog[p][0],
          color: colors[c].split(' ')[0],
          qty: q,
          price: catalog[p][1],
        }
      })
      const fee = d.fee || 0,
        discount = d.discount || 0
      const total = subtotal(d, s) + fee - discount
      d.finalTotal = total
      s.orders.push({
        id: s.orders.length,
        thread: a.i,
        name: d.name,
        items,
        ...items[0],
        address: d.address || '',
        phone: d.phone || '',
        fee,
        discount,
        paid: 0,
        total,
        created: new Date().toISOString(),
        stage: 0,
      })
    } else throw Error('Unknown action')
  }
  s.rev++
  return s
}
if (typeof module !== 'undefined')
  module.exports = {
    learnable,
    evidence,
    suggestion,
    products,
    subtotal,
    lines,
    apply,
    initial,
    check,
    parse,
    catalog,
    colors,
    training,
  }
