const bar = document.createElement('div')
bar.className = 'row authbar'
bar.innerHTML = `<input id="email" type="email" placeholder="Email">
<input id="pass" type="password" placeholder="Password (8+)">
<button data-api="register">Register</button><button data-api="login">Log in</button>
<button data-api="logout">Log out</button><button data-api="save">Save</button>
<button data-api="load">Load</button><button class="p" data-api="ai">Analyse with AI</button>`
$('main').prepend(bar)

async function call(path, method = 'POST', body) {
  const r = await fetch('/api/' + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data?.error || 'Request failed. Is the server running?')
  return data
}

views['Client email'] = () => {
  const qs = D.issues.filter(i => !i.ans.trim()).map((i, n) => `${n + 1}. ${i.q} (about: ${i.title})`)
  const mail = qs.length
    ? `Subject: Questions before we start\n\nHello,\n\nPlease help us confirm these points:\n\n${qs.join('\n')}\n\nThank you.`
    : 'No open questions.'
  return `<textarea id="mail" style="min-height:320px">${esc(mail)}</textarea><button data-api="copymail">Copy email</button>`
}

document.addEventListener('click', async e => {
  const act = e.target.dataset.api
  if (!act) return
  const say = t => ($('#msg').textContent = t)
  try {
    if (act === 'register' || act === 'login') await call(act, 'POST', { email: $('#email').value, password: $('#pass').value })
    if (act === 'logout') await call(act)
    if (act === 'save') await call('project', 'PUT', D)
    if (act === 'load') {
      const data = await call('project', 'GET')
      if (!data) return say('Nothing saved yet.')
      D = data; $('#a').value = D.a; $('#b').value = D.b; save(); draw()
    }
    if (act === 'ai') {
      say('Analysing with AI…')
      const a = $('#a').value, b = $('#b').value
      D = { a, b, changes: [], ...(await call('analyse', 'POST', { a, b })) }
      tab = 'Overview'; save(); draw()
    }
    if (act === 'copymail') await navigator.clipboard.writeText($('#mail').value)
    say('Done.')
  } catch (err) { say(err.message) }
})
draw()
