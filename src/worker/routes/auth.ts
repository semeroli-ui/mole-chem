import { Hono } from 'hono'
import type { AppEnv, UserRow } from '../types'
import { publicUser } from '../types'
import { hashPassword, verifyPassword } from '../lib/crypto'
import { createSession, destroySession, getCurrentUser, requireAuth } from '../lib/session'

const auth = new Hono<AppEnv>()

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function nowIso(): string {
  return new Date().toISOString()
}

// 注册：必须显式同意《隐私政策》与《服务条款》
auth.post('/register', async (c) => {
  let body: { username?: string; email?: string; password?: string; agree?: boolean }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const username = (body.username ?? '').trim()
  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''

  if (body.agree !== true) {
    return c.json({ error: '请先阅读并勾选同意《隐私政策》与《服务条款》' }, 400)
  }
  if (!USERNAME_RE.test(username)) {
    return c.json({ error: '用户名需为 3-20 位字母、数字或下划线' }, 400)
  }
  if (!EMAIL_RE.test(email)) {
    return c.json({ error: '请输入有效的邮箱地址' }, 400)
  }
  if (password.length < 8) {
    return c.json({ error: '密码至少需要 8 位' }, 400)
  }

  const dupe = await c.env.DB.prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    .bind(username, email)
    .first()
  if (dupe) return c.json({ error: '用户名或邮箱已被注册' }, 409)

  const hash = await hashPassword(password)
  const now = nowIso()
  const res = await c.env.DB.prepare(
    `INSERT INTO users (username, email, password_hash, role, status, agreed_terms, agreed_at, created_at, last_login_at)
     VALUES (?, ?, ?, 'user', 'active', 1, ?, ?, ?)`,
  )
    .bind(username, email, hash, now, now, now)
    .run()

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(res.meta.last_row_id)
    .first<UserRow>()
  if (!user) return c.json({ error: '注册失败，请重试' }, 500)

  await createSession(c, user)
  return c.json({ user: publicUser(user) }, 201)
})

// 登录：未勾选同意不允许登录
auth.post('/login', async (c) => {
  let body: { account?: string; password?: string; agree?: boolean }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  if (body.agree !== true) {
    return c.json({ error: '请先阅读并勾选同意《隐私政策》与《服务条款》' }, 400)
  }
  const account = (body.account ?? '').trim()
  const password = body.password ?? ''
  if (!account || !password) return c.json({ error: '请输入账号和密码' }, 400)

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE username = ? OR email = ?')
    .bind(account, account.toLowerCase())
    .first<UserRow>()
  if (!user) return c.json({ error: '账号或密码错误' }, 401)

  const ok = await verifyPassword(password, user.password_hash)
  if (!ok) return c.json({ error: '账号或密码错误' }, 401)
  if (user.status !== 'active') return c.json({ error: '账号已被管理员停用，请联系管理员' }, 403)

  await c.env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(nowIso(), user.id).run()
  await createSession(c, user)
  return c.json({ user: publicUser({ ...user, last_login_at: nowIso() }) })
})

auth.post('/logout', async (c) => {
  await destroySession(c)
  return c.json({ ok: true })
})

auth.get('/me', async (c) => {
  const user = await getCurrentUser(c)
  if (!user) return c.json({ user: null }, 200)
  return c.json({ user: publicUser(user) })
})

// 修改自己的密码
auth.patch('/password', requireAuth, async (c) => {
  const user = c.get('user')
  let body: { currentPassword?: string; newPassword?: string }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  if (!body.currentPassword || !body.newPassword) return c.json({ error: '请填写当前密码与新密码' }, 400)
  if (body.newPassword.length < 8) return c.json({ error: '新密码至少需要 8 位' }, 400)

  const ok = await verifyPassword(body.currentPassword, user.password_hash)
  if (!ok) return c.json({ error: '当前密码不正确' }, 400)

  const hash = await hashPassword(body.newPassword)
  await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, user.id).run()

  // 其他会话全部失效，并给当前设备换发新会话
  await destroySession(c)
  await createSession(c, user)
  return c.json({ ok: true })
})

export default auth
