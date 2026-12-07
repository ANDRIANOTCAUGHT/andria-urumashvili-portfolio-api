const base = 'http://localhost:3000'

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  return { status: res.status, data }
}

function show(label, r) {
  const preview = JSON.stringify(r.data)
  console.log(`${String(r.status).padEnd(4)} ${label} -> ${preview?.slice(0, 110)}`)
}

function assert(label, r, expected) {
  const ok = r.status === expected
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label} (expected ${expected}, got ${r.status})`)
  if (!ok) process.exitCode = 1
}

// USER
assert('GET /api/user', await call('GET', '/api/user'), 200)
assert('PATCH /api/user', await call('PATCH', '/api/user', { location: 'თბილისი' }), 200)
assert('PUT /api/user', await call('PUT', '/api/user', { name: 'ანდრია ურუმაშვილი', role: 'Junior Web Dev' }), 200)
assert('POST /api/user (conflict)', await call('POST', '/api/user', { name: 'x', role: 'y' }), 409)
assert('DELETE /api/user', await call('DELETE', '/api/user'), 200)
assert('GET /api/user after delete', await call('GET', '/api/user'), 404)
assert('POST /api/user (recreate)', await call('POST', '/api/user', { name: 'ანდრია', role: 'Dev' }), 201)

// PROJECTS
const listBefore = await call('GET', '/api/projects')
assert('GET /api/projects', listBefore, 200)
const created = await call('POST', '/api/projects', { title: 'ახალი პროექტი', description: 'ტესტი', stack: ['React'] })
assert('POST /api/projects', created, 201)
const id = created.data.id
assert('GET /api/projects/:id', await call('GET', `/api/projects/${id}`), 200)
assert('PUT /api/projects/:id', await call('PUT', `/api/projects/${id}`, { title: 'რედაქტირებული', stack: ['Node'] }), 200)
assert('PATCH /api/projects/:id', await call('PATCH', `/api/projects/${id}`, { description: 'patch' }), 200)
assert('PATCH missing project', await call('PATCH', '/api/projects/999', { title: 'x' }), 404)
assert('POST invalid title', await call('POST', '/api/projects', { title: '' }), 400)
assert('POST invalid stack', await call('POST', '/api/projects', { title: 'ok', stack: 'nope' }), 400)
assert('DELETE /api/projects/:id', await call('DELETE', `/api/projects/${id}`), 200)
assert('DELETE again', await call('DELETE', `/api/projects/${id}`), 404)

// SKILLS
const skill = await call('POST', '/api/skills', { name: 'Express.js', level: 'სწავლა', category: 'backend' })
assert('POST /api/skills', skill, 201)
const sid = skill.data.id
assert('GET /api/skills/:id', await call('GET', `/api/skills/${sid}`), 200)
assert('PUT /api/skills/:id', await call('PUT', `/api/skills/${sid}`, { name: 'Express 5', category: 'backend' }), 200)
assert('PATCH /api/skills/:id', await call('PATCH', `/api/skills/${sid}`, { level: 'პრაქტიკული' }), 200)
assert('GET /api/skills?category', await call('GET', '/api/skills?category=backend'), 200)
assert('DELETE /api/skills/:id', await call('DELETE', `/api/skills/${sid}`), 200)

// MISC
assert('GET /api/projects/abc', await call('GET', '/api/projects/abc'), 400)
assert('GET unknown route', await call('GET', '/api/nope'), 404)
assert('GET /', await call('GET', '/'), 200)
