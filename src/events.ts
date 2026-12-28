// Only dispatch known actions. No executable strings or inline event handlers.
if (typeof document.addEventListener === 'function') {
  document.addEventListener('click', async (event) => {
    const b = (event.target as Element)?.closest<HTMLButtonElement>('button[data-action]')
    if (!b || b.disabled || busy) return
    const [name, raw] = b.dataset.action!.split(':')
    const id = Number(raw)
    switch (name) {
      case 'teach':
        return teachOrder()
      case 'withdraw':
        if (confirm('এই উদাহরণটি সরাবেন?')) await save({ type: 'withdraw', i: id })
        break
      case 'go':
        return go(id)
      case 'logout':
        try {
          await api('logout', {})
          location.reload()
        } catch {
          tell('লগআউট করা যায়নি। আবার চেষ্টা করুন।')
        }
        break
      case 'newProduct':
        return newProduct()
      case 'price':
        return editPrice(id)
      case 'demo':
        return demo()
      case 'new':
        return add()
      case 'thread':
        i = id
        render()
        break
      case 'sample':
        return send(b.textContent || '')
      case 'cancel':
        if (confirm('খসড়াটি বাতিল করবেন?')) await save({ type: 'cancel', i })
        break
      case 'remove':
        return save({ type: 'removeLine', i, index: id })
      case 'addLine':
        return addLine()
      case 'customer':
        return customer()
      case 'csv':
        return exportCSV()
      case 'json':
        return download()
      case 'invoice':
        return invoice(id)
      case 'payment':
        return payment(id)
      case 'ship':
        if (confirm('ডেলিভারির অবস্থা পরিবর্তন করবেন?')) await save({ type: 'ship', id })
        break
      case 'reverse':
        return reverse(id)
    }
  })
  document.addEventListener('submit', (event) => {
    const form = event.target as HTMLFormElement
    if (!form.dataset.action) return
    event.preventDefault()
    const [key, index] = form.dataset.action.split(':')
    if (key === 'compose') send($('message').value)
    if (key === 'stock')
      save({ type: 'stock', p: Number(index), n: Number(new FormData(form).get('units')) })
  })
  document.addEventListener('input', (e) => {
    const target = e.target as HTMLInputElement
    if (target.dataset.action === 'search') filterSales()
    if (target.id === 'threadSearch') {
      const value = digits(target.value.trim())
      document
        .querySelectorAll<HTMLElement>('.contact')
        .forEach((el) => (el.hidden = !digits(el.textContent || '').includes(value)))
    }
  })
}
