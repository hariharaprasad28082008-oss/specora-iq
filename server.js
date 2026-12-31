import express from 'express'
import cookies from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import { analyseWithAI } from './ai.js'

const { JWT_SECRET, PORT = 3000, NODE_ENV } = process.env
if (!JWT_SECRET || JWT_SECRET.length < 16) throw new Error('Set JWT_SECRET (16+ characters)')
const db = new PrismaClient()
const app = express()
app.use(express.json({ limit: '300kb' }), cookies(), express.static('public'))
app.use('/api', rateLimit({ windowMs: 60_000, limit: 60 }))

const opts = { httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production' }
const signIn = (res, user) =>
  res.cookie('token', jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1d' }), opts)
    .json({ email: user.email })
const auth = (req, res, next) => {
  try { req.userId = jwt.verify(req.cookies.token, JWT_SECRET).id; next() }
  catch { res.status(401).json({ error: 'Please log in' }) }
}

app.post('/api/register', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (!/^\S+@\S+\.\S+$/.test(email) || String(password).length < 8)
    return res.status(400).json({ error: 'Enter a valid email and 8+ character password' })
  if (await db.user.findUnique({ where: { email } }))
    return res.status(409).json({ error: 'Account already exists' })
  signIn(res, await db.user.create({ data: { email, password: await bcrypt.hash(password, 12) } }))
})
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  const user = await db.user.findUnique({ where: { email: String(email) } })
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: 'Wrong email or password' })
  signIn(res, user)
})
app.post('/api/logout', (req, res) => res.clearCookie('token', opts).json({}))
app.get('/api/project', auth, async (req, res) => {
  const user = await db.user.findUnique({ where: { id: req.userId } })
  res.json(user?.data ?? null)
})
app.put('/api/project', auth, async (req, res) => {
  await db.user.update({ where: { id: req.userId }, data: { data: req.body } })
  res.json({})
})
app.post('/api/analyse', auth, async (req, res) => {
  if (!process.env.ANTHROPIC_API_KEY)
    return res.status(503).json({ error: 'No API key. Use the sample analyser.' })
  res.json(await analyseWithAI(String(req.body.a ?? ''), String(req.body.b ?? '')))
})
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
})
app.listen(PORT, () => console.log(`http://localhost:${PORT}`))
