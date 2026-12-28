function saveFile(name: string, type: string, content: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1500)
}
function exportCSV() {
  const rows: (string | number)[][] = [
    [
      'Order',
      'Created UTC',
      'Customer',
      'Items',
      'Delivery BDT',
      'Discount BDT',
      'Total BDT',
      'Paid BDT',
      'Due BDT',
      'Status',
    ],
  ]
  for (const o of state.orders) {
    rows.push([
      'BD-' + (1001 + o.id),
      o.created,
      o.name,
      (o.items || [o]).map((l) => l.product + ' ' + l.color + ' × ' + l.qty).join(' | '),
      o.fee || 0,
      o.discount || 0,
      o.total,
      o.paid || 0,
      o.voided ? 0 : o.total - (o.paid || 0),
      o.voided ? 'বাতিল' : stages[o.stage],
    ])
  }
  const cell = (value: unknown) => {
    let text = String(value)
    if (/^\s*[=+@-]/.test(text)) text = "'" + text
    return '"' + text.replaceAll('"', '""') + '"'
  }
  saveFile(
    'BanglaDesk-sales.csv',
    'text/csv;charset=utf-8',
    '\ufeff' + rows.map((row) => row.map(cell).join(',')).join('\r\n'),
  )
}
async function auditLog() {
  try {
    const events: AuditRecord[] = await api('audit')
    if (tab !== 4) return
    $('app').innerHTML =
      `<div class="row"><h1>কাজের ইতিহাস</h1><button id="auditDownload">JSON ↓</button></div>
     <p class="muted">সর্বশেষ ৫০০টি পরিবর্তন · ক্রেতার বার্তা ও ফোন নম্বর এখানে রাখা হয় না।</p>
     <div class="panel history"><table><thead><tr><th>ক্রম</th><th>সময়</th><th>ব্যবহারকারী</th><th>কাজ</th><th>রেকর্ড</th></tr></thead><tbody>${events.map((e) => `<tr><td>${e.rev}</td><td>${new Date(e.created).toLocaleString('bn-BD')}</td><td>${esc(e.actor)}</td><td>${esc(e.action)}</td><td>${esc(e.target)}</td></tr>`).join('')}</tbody></table>${events.length ? '' : 'এখনও কোনো পরিবর্তন হয়নি।'}</div>`
    $('auditDownload').onclick = () =>
      saveFile('BanglaDesk-audit.json', 'application/json', JSON.stringify(events, null, 2))
  } catch (e) {
    tell(e.message)
  }
}
function roleView() {
  if (!online) return
  const viewer = state.role === 'viewer'
  if (state.role !== 'owner' && tab === 2) {
    for (const el of $('app').querySelectorAll('button,input'))
      (el as HTMLButtonElement).disabled = true
  }
  if (viewer && tab === 0) {
    for (const el of $('app').querySelectorAll('input,select,button:not(.contact)'))
      (el as HTMLButtonElement).disabled = true
  }
  if (viewer && tab === 1) {
    for (const el of $('results').querySelectorAll('button:not(.print)'))
      (el as HTMLButtonElement).disabled = true
  }
}
