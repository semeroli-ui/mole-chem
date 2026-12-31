import type { Context, MiddlewareHandler } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { AppEnv, Env, UserRow } from '../types'
import { randomHex } from './crypto'

const COOKIE_NAME = 'mol_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 天

interface SessionPayload {
  uid: number
  username: string
  role: 'user' | 'admin'
}

function isSecure(c: Context): boolean {
  try {
    return new URL(c.req.url).protocol === 'https:'
  } catch {
    return false
  }
}

export async function createSession(c: Context<AppEnv>, user: UserRow): Promise<string> {
  const token = randomHex(32)
  const payload: SessionPayload = { uid: user.id, username: user.username, role: user.role }
  await c.env.SESSIONS.put(`sess:${token}`, JSON.stringify(payload), {
    expirationTtl: SESSION_TTL_SECONDS,
  })
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isSecure(c),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
  return token
}

export async function destroySession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, COOKIE_NAME)
  if (token) await c.env.SESSIONS.delete(`sess:${token}`)
  deleteCookie(c, COOKIE_NAME, { path: '/' })
}

export async function getSessionPayload(c: Context<AppEnv>): Promise<SessionPayload | null> {
  const token = getCookie(c, COOKIE_NAME)
  if (!token) return null
  const raw = await c.env.SESSIONS.get(`sess:${token}`)
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionPayload
  } catch {
    return null
  }
}

export async function getCurrentUser(c: Context<AppEnv>): Promise<UserRow | null> {
  const payload = await getSessionPayload(c)
  if (!payload) return null
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(payload.uid).first<UserRow>()
  return user ?? null
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = await getCurrentUser(c)
  if (!user) return c.json({ error: '未登录或登录已过期，请重新登录' }, 401)
  if (user.status !== 'active') return c.json({ error: '账号已被管理员停用，请联系管理员' }, 403)
  c.set('user', user)
  await next()
}

export const requireAdmin: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = await getCurrentUser(c)
  if (!user) return c.json({ error: '未登录或登录已过期，请重新登录' }, 401)
  if (user.status !== 'active') return c.json({ error: '账号已被管理员停用' }, 403)
  if (user.role !== 'admin') return c.json({ error: '需要管理员权限' }, 403)
  c.set('user', user)
  await next()
}

export function getSessionTtl(): number {
  return SESSION_TTL_SECONDS
}

export type { Env }
