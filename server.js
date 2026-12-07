import express from 'express'
import { db, nextId } from './store.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json({ limit: '100kb' }))

// CORS — React აპლიკაციამ რომ შეძლოს ყველა მეთოდის გამოყენება
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// ---------- helpers ----------

function parseId(raw) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

function fail(res, status, message) {
  return res.status(status).json({ error: message })
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

// ---------- GET / (დოკუმენტაცია) ----------

app.get('/', (req, res) => {
  res.json({
    message: 'Portfolio API (CRUD)',
    resources: {
      user: [
        'GET /api/user',
        'POST /api/user',
        'PUT /api/user',
        'PATCH /api/user',
        'DELETE /api/user',
      ],
      projects: [
        'GET /api/projects',
        'GET /api/projects/:id',
        'POST /api/projects',
        'PUT /api/projects/:id',
        'PATCH /api/projects/:id',
        'DELETE /api/projects/:id',
      ],
      skills: [
        'GET /api/skills',
        'GET /api/skills/:id',
        'POST /api/skills',
        'PUT /api/skills/:id',
        'PATCH /api/skills/:id',
        'DELETE /api/skills/:id',
      ],
    },
  })
})

// ---------- 1) USER (ერთი რესურსი) ----------

app.get('/api/user', (req, res) => {
  if (!db.user) return fail(res, 404, 'მომხმარებელი არ არსებობს')
  res.status(200).json(db.user)
})

app.post('/api/user', (req, res) => {
  if (db.user) return fail(res, 409, 'მომხმარებელი უკვე არსებობს — გამოიყენეთ PUT ან PATCH')
  const { name, role } = req.body ?? {}
  if (!isNonEmptyString(name)) return fail(res, 400, 'ველი "name" სავალდებულოა')
  if (!isNonEmptyString(role)) return fail(res, 400, 'ველი "role" სავალდებულოა')

  db.user = { ...req.body, id: 1 }
  res.status(201).json(db.user)
})

app.put('/api/user', (req, res) => {
  if (!db.user) return fail(res, 404, 'მომხმარებელი არ არსებობს — ჯერ POST')
  const { name, role } = req.body ?? {}
  if (!isNonEmptyString(name)) return fail(res, 400, 'ველი "name" სავალდებულოა')
  if (!isNonEmptyString(role)) return fail(res, 400, 'ველი "role" სავალდებულოა')

  db.user = { ...req.body, id: db.user.id }
  res.status(200).json(db.user)
})

app.patch('/api/user', (req, res) => {
  if (!db.user) return fail(res, 404, 'მომხმარებელი არ არსებობს — ჯერ POST')
  if (!req.body || Object.keys(req.body).length === 0) {
    return fail(res, 400, 'განახლებისთვის სხეული ცარიელია')
  }
  if ('name' in req.body && !isNonEmptyString(req.body.name)) {
    return fail(res, 400, 'ველი "name" ვერ იქნება ცარიელი')
  }

  db.user = { ...db.user, ...req.body, id: db.user.id }
  res.status(200).json(db.user)
})

app.delete('/api/user', (req, res) => {
  if (!db.user) return fail(res, 404, 'მომხმარებელი უკვე წაშლილია')
  const removed = db.user
  db.user = null
  res.status(200).json({ message: 'მომხმარებელი წაიშალა', data: removed })
})

// ---------- 2) PROJECTS ----------

app.get('/api/projects', (req, res) => {
  const { stack } = req.query
  const data = stack
    ? db.projects.filter((project) =>
        project.stack.some((item) => item.toLowerCase() === String(stack).toLowerCase()),
      )
    : db.projects

  res.status(200).json({ count: data.length, data })
})

app.get('/api/projects/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const project = db.projects.find((item) => item.id === id)
  if (!project) return fail(res, 404, `პროექტი ID=${id} ვერ მოიძებნა`)

  res.status(200).json(project)
})

app.post('/api/projects', (req, res) => {
  const body = req.body ?? {}
  if (!isNonEmptyString(body.title)) return fail(res, 400, 'ველი "title" სავალდებულოა')
  if (body.stack !== undefined && !Array.isArray(body.stack)) {
    return fail(res, 400, 'ველი "stack" უნდა იყოს მასივი')
  }

  const project = {
    id: nextId(db.projects),
    title: body.title.trim(),
    description: body.description ?? '',
    stack: body.stack ?? [],
    year: body.year ?? new Date().getFullYear(),
    link: body.link ?? '',
  }

  db.projects.push(project)
  res.status(201).json(project)
})

app.put('/api/projects/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const index = db.projects.findIndex((item) => item.id === id)
  if (index === -1) return fail(res, 404, `პროექტი ID=${id} ვერ მოიძებნა`)

  const body = req.body ?? {}
  if (!isNonEmptyString(body.title)) return fail(res, 400, 'ველი "title" სავალდებულოა')
  if (body.stack !== undefined && !Array.isArray(body.stack)) {
    return fail(res, 400, 'ველი "stack" უნდა იყოს მასივი')
  }

  db.projects[index] = {
    id,
    title: body.title.trim(),
    description: body.description ?? '',
    stack: body.stack ?? [],
    year: body.year ?? db.projects[index].year,
    link: body.link ?? '',
  }

  res.status(200).json(db.projects[index])
})

app.patch('/api/projects/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const project = db.projects.find((item) => item.id === id)
  if (!project) return fail(res, 404, `პროექტი ID=${id} ვერ მოიძებნა`)

  const body = req.body ?? {}
  if (Object.keys(body).length === 0) return fail(res, 400, 'განახლებისთვის სხეული ცარიელია')
  if ('title' in body && !isNonEmptyString(body.title)) {
    return fail(res, 400, 'ველი "title" ვერ იქნება ცარიელი')
  }
  if ('stack' in body && !Array.isArray(body.stack)) {
    return fail(res, 400, 'ველი "stack" უნდა იყოს მასივი')
  }
  if ('id' in body) return fail(res, 400, 'ID-ის შეცვლა დაუშვებელია')

  Object.assign(project, body)
  res.status(200).json(project)
})

app.delete('/api/projects/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const index = db.projects.findIndex((item) => item.id === id)
  if (index === -1) return fail(res, 404, `პროექტი ID=${id} ვერ მოიძებნა`)

  const [removed] = db.projects.splice(index, 1)
  res.status(200).json({ message: 'პროექტი წაიშალა', data: removed })
})

// ---------- 3) SKILLS ----------

app.get('/api/skills', (req, res) => {
  const { category } = req.query
  const data = category
    ? db.skills.filter((skill) => skill.category === String(category).toLowerCase())
    : db.skills

  res.status(200).json({ count: data.length, data })
})

app.get('/api/skills/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const skill = db.skills.find((item) => item.id === id)
  if (!skill) return fail(res, 404, `უნარი ID=${id} ვერ მოიძებნა`)

  res.status(200).json(skill)
})

app.post('/api/skills', (req, res) => {
  const body = req.body ?? {}
  if (!isNonEmptyString(body.name)) return fail(res, 400, 'ველი "name" სავალდებულოა')

  const skill = {
    id: nextId(db.skills),
    name: body.name.trim(),
    level: body.level ?? 'სწავლის პროცესში',
    category: (body.category ?? 'other').toLowerCase(),
  }

  db.skills.push(skill)
  res.status(201).json(skill)
})

app.put('/api/skills/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const index = db.skills.findIndex((item) => item.id === id)
  if (index === -1) return fail(res, 404, `უნარი ID=${id} ვერ მოიძებნა`)

  const body = req.body ?? {}
  if (!isNonEmptyString(body.name)) return fail(res, 400, 'ველი "name" სავალდებულოა')

  db.skills[index] = {
    id,
    name: body.name.trim(),
    level: body.level ?? db.skills[index].level,
    category: (body.category ?? db.skills[index].category).toLowerCase(),
  }

  res.status(200).json(db.skills[index])
})

app.patch('/api/skills/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const skill = db.skills.find((item) => item.id === id)
  if (!skill) return fail(res, 404, `უნარი ID=${id} ვერ მოიძებნა`)

  const body = req.body ?? {}
  if (Object.keys(body).length === 0) return fail(res, 400, 'განახლებისთვის სხეული ცარიელია')
  if ('name' in body && !isNonEmptyString(body.name)) {
    return fail(res, 400, 'ველი "name" ვერ იქნება ცარიელი')
  }
  if ('id' in body) return fail(res, 400, 'ID-ის შეცვლა დაუშვებელია')

  Object.assign(skill, body)
  if (body.category) skill.category = String(body.category).toLowerCase()

  res.status(200).json(skill)
})

app.delete('/api/skills/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return fail(res, 400, 'ID უნდა იყოს დადებითი მთელი რიცხვი')

  const index = db.skills.findIndex((item) => item.id === id)
  if (index === -1) return fail(res, 404, `უნარი ID=${id} ვერ მოიძებნა`)

  const [removed] = db.skills.splice(index, 1)
  res.status(200).json({ message: 'უნარი წაიშალა', data: removed })
})

// ---------- 404 / 500 ----------

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl })
})

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'არასწორი JSON სხეული' })
  }
  console.error(err)
  res.status(500).json({ error: 'Internal Server Error' })
})

app.listen(PORT, () => {
  console.log(`Portfolio API: http://localhost:${PORT}`)
})
