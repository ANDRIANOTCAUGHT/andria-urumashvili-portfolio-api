import express from 'express'
import { projects, skills, user } from './data.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// CORS — რომ React აპლიკაციამ შეძლოს API-ს მოთხოვნა
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// 1) ინფორმაცია მომხმარებლის შესახებ
app.get('/api/user', (req, res) => {
  res.status(200).json(user)
})

// 2) პროექტების მასივი
app.get('/api/projects', (req, res) => {
  const { stack } = req.query
  const result = stack
    ? projects.filter((p) => p.stack.some((s) => s.toLowerCase() === String(stack).toLowerCase()))
    : projects

  res.status(200).json({ count: result.length, data: result })
})

// 3) უნარები (ჩემი არჩევანი) + ?category= ფილტრი
app.get('/api/skills', (req, res) => {
  const { category } = req.query
  const result = category
    ? skills.filter((s) => s.category === String(category).toLowerCase())
    : skills

  res.status(200).json({ count: result.length, data: result })
})

app.get('/', (req, res) => {
  res.json({
    message: 'Portfolio API',
    endpoints: ['GET /api/user', 'GET /api/projects', 'GET /api/skills'],
  })
})

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl })
})

// 500
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal Server Error' })
})

app.listen(PORT, () => {
  console.log(`Portfolio API: http://localhost:${PORT}`)
})
