import { Hono } from 'hono'
import type { AppEnv, KnowledgePointRow, QuestionRow, UserRow } from '../types'
import { hashPassword } from '../lib/crypto'
import { requireAdmin } from '../lib/session'

const admin = new Hono<AppEnv>()
admin.use('*', requireAdmin)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function shapeQuestion(q: QuestionRow) {
  let options: string[] = []
  let answer: number[] = []
  let answerText = ""
  try {
    const parsed = JSON.parse(q.options)
    if (Array.isArray(parsed)) options = parsed
  } catch {}
  if (q.type === "essay") {
    // 解答题：answer 列直接存参考答案文本
    answerText = q.answer || ""
  } else {
    try {
      const parsed = JSON.parse(q.answer)
      if (Array.isArray(parsed)) answer = parsed
    } catch {}
  }
  return {
    id: q.id,
    kpId: q.kp_id,
    type: q.type,
    stem: q.stem,
    options,
    answer,
    answerText,
    explanation: q.explanation,
    difficulty: q.difficulty,
    source: q.source || '题库整理',
    createdAt: q.created_at,
  }
}

/* ---------------- 概览 ---------------- */
admin.get('/overview', async (c) => {
  const [users, kps, qs, logs, assets] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS c FROM users').first<{ c: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS c FROM knowledge_points').first<{ c: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS c FROM questions').first<{ c: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS c FROM practice_logs').first<{ c: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS c FROM assets').first<{ c: number }>(),
  ])
  return c.json({
    users: users?.c ?? 0,
    knowledgePoints: kps?.c ?? 0,
    questions: qs?.c ?? 0,
    practiceLogs: logs?.c ?? 0,
    assets: assets?.c ?? 0,
  })
})

/* ---------------- 用户管理 ---------------- */
admin.get('/users', async (c) => {
  const q = (c.req.query('q') ?? '').trim()
  const sql = q
    ? `SELECT * FROM users WHERE username LIKE ? OR email LIKE ? ORDER BY id DESC`
    : 'SELECT * FROM users ORDER BY id DESC'
  const stmt = q ? c.env.DB.prepare(sql).bind(`%${q}%`, `%${q}%`) : c.env.DB.prepare(sql)
  const rows = await stmt.all<UserRow>()
  return c.json({
    items: (rows.results ?? []).map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      status: u.status,
      agreedTerms: !!u.agreed_terms,
      agreedAt: u.agreed_at,
      createdAt: u.created_at,
      lastLoginAt: u.last_login_at,
    })),
  })
})

// 查看单个用户信息
admin.get('/users/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const u = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>()
  if (!u) return c.json({ error: '用户不存在' }, 404)
  return c.json({
    user: {
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      status: u.status,
      agreedAt: u.agreed_at,
      createdAt: u.created_at,
      lastLoginAt: u.last_login_at,
    },
  })
})

// 启用 / 停用
admin.patch('/users/:id/status', async (c) => {
  const id = Number(c.req.param('id'))
  const me = c.get('user')
  let body: { status?: string }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  if (body.status !== 'active' && body.status !== 'disabled') return c.json({ error: '状态值无效' }, 400)
  if (id === me.id) return c.json({ error: '不能修改自己的账号状态' }, 400)

  const target = await c.env.DB.prepare('SELECT id, role FROM users WHERE id = ?').bind(id).first<{ id: number; role: string }>()
  if (!target) return c.json({ error: '用户不存在' }, 404)
  await c.env.DB.prepare('UPDATE users SET status = ? WHERE id = ?').bind(body.status, id).run()
  return c.json({ ok: true })
})

// 管理员重置任意用户密码
admin.post('/users/:id/password', async (c) => {
  const id = Number(c.req.param('id'))
  let body: { newPassword?: string }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const newPassword = body.newPassword ?? ''
  if (newPassword.length < 8) return c.json({ error: '新密码至少需要 8 位' }, 400)

  const target = await c.env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(id).first()
  if (!target) return c.json({ error: '用户不存在' }, 404)

  const hash = await hashPassword(newPassword)
  await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, id).run()
  return c.json({ ok: true })
})

// 删除普通用户（不允许删除管理员）
admin.delete('/users/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const me = c.get('user')
  if (id === me.id) return c.json({ error: '不能删除自己' }, 400)
  const target = await c.env.DB.prepare('SELECT id, role FROM users WHERE id = ?').bind(id).first<{ id: number; role: string }>()
  if (!target) return c.json({ error: '用户不存在' }, 404)
  if (target.role === 'admin') return c.json({ error: '不能删除管理员账号' }, 400)
  await c.env.DB.prepare('DELETE FROM practice_logs WHERE user_id = ?').bind(id).run()
  await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

/* ---------------- 知识点管理 ---------------- */
admin.get('/knowledge-points', async (c) => {
  const rows = await c.env.DB.prepare(
    `SELECT k.*, (SELECT COUNT(*) FROM questions q WHERE q.kp_id = k.id) AS question_count
     FROM knowledge_points k ORDER BY k.sort_order ASC, k.id ASC`,
  ).all<KnowledgePointRow & { question_count: number }>()
  return c.json({
    items: (rows.results ?? []).map((k) => ({
      id: k.id,
      name: k.name,
      chapter: k.chapter,
      summary: k.summary,
      formula: k.formula,
      sortOrder: k.sort_order,
      questionCount: k.question_count ?? 0,
    })),
  })
})

admin.post('/knowledge-points', async (c) => {
  let b: { name?: string; chapter?: string; summary?: string; formula?: string; sortOrder?: number }
  try {
    b = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const name = (b.name ?? '').trim()
  const chapter = (b.chapter ?? '').trim()
  if (!name) return c.json({ error: '知识点名称不能为空' }, 400)
  if (!chapter) return c.json({ error: '所属章节不能为空' }, 400)

  const res = await c.env.DB.prepare(
    'INSERT INTO knowledge_points (name, chapter, summary, formula, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(name, chapter, (b.summary ?? '').trim(), (b.formula ?? '').trim(), Number(b.sortOrder) || 0, new Date().toISOString())
    .run()
  return c.json({ id: res.meta.last_row_id }, 201)
})

admin.patch('/knowledge-points/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const existing = await c.env.DB.prepare('SELECT * FROM knowledge_points WHERE id = ?').bind(id).first<KnowledgePointRow>()
  if (!existing) return c.json({ error: '知识点不存在' }, 404)
  let b: { name?: string; chapter?: string; summary?: string; formula?: string; sortOrder?: number }
  try {
    b = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const name = (b.name ?? existing.name).trim()
  const chapter = (b.chapter ?? existing.chapter).trim()
  if (!name || !chapter) return c.json({ error: '名称与章节不能为空' }, 400)

  await c.env.DB.prepare(
    'UPDATE knowledge_points SET name = ?, chapter = ?, summary = ?, formula = ?, sort_order = ? WHERE id = ?',
  )
    .bind(
      name,
      chapter,
      b.summary !== undefined ? b.summary.trim() : existing.summary,
      b.formula !== undefined ? b.formula.trim() : existing.formula,
      b.sortOrder !== undefined ? Number(b.sortOrder) || 0 : existing.sort_order,
      id,
    )
    .run()
  return c.json({ ok: true })
})

admin.delete('/knowledge-points/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const existing = await c.env.DB.prepare('SELECT id FROM knowledge_points WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: '知识点不存在' }, 404)
  const cnt = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM questions WHERE kp_id = ?').bind(id).first<{ c: number }>()
  if ((cnt?.c ?? 0) > 0) return c.json({ error: `该知识点下还有 ${cnt?.c} 道题目，请先删除或移动题目` }, 409)

  await c.env.DB.prepare('DELETE FROM knowledge_points WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

/* ---------------- 题库管理 ---------------- */
admin.get('/questions', async (c) => {
  const kp = c.req.query('kp')
  const rows = kp
    ? await c.env.DB.prepare('SELECT * FROM questions WHERE kp_id = ? ORDER BY id DESC').bind(Number(kp)).all<QuestionRow>()
    : await c.env.DB.prepare('SELECT * FROM questions ORDER BY id DESC').all<QuestionRow>()
  return c.json({ items: (rows.results ?? []).map(shapeQuestion) })
})

admin.post('/questions', async (c) => {
  let b: {
    kpId?: number
    type?: string
    stem?: string
    options?: string[]
    answer?: number[] | string
    explanation?: string
    difficulty?: number
    source?: string
  }
  try {
    b = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const err = validateQuestion(b)
  if (err) return c.json({ error: err }, 400)

  const res = await c.env.DB.prepare(
    'INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(
      Number(b.kpId),
      b.type!,
      b.stem!.trim(),
      JSON.stringify(b.type === 'essay' ? [] : b.options ?? []),
      b.type === 'essay' ? String(b.answer ?? '').trim() : JSON.stringify(b.answer ?? []),
      (b.explanation ?? '').trim(),
      Number(b.difficulty) || 2,
      (b.source ?? '').trim() || '原创',
      new Date().toISOString(),
    )
    .run()
  return c.json({ id: res.meta.last_row_id }, 201)
})

admin.patch('/questions/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const existing = await c.env.DB.prepare('SELECT * FROM questions WHERE id = ?').bind(id).first<QuestionRow>()
  if (!existing) return c.json({ error: '题目不存在' }, 404)
  let b: {
    kpId?: number
    type?: string
    stem?: string
    options?: string[]
    answer?: number[] | string
    explanation?: string
    difficulty?: number
    source?: string
  }
  try {
    b = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  const nextType = (b.type ?? existing.type) as 'single' | 'multiple' | 'judge' | 'essay'
  const parseOpts = (raw: string): string[] => {
    try {
      const v = JSON.parse(raw)
      return Array.isArray(v) ? v : []
    } catch {
      return []
    }
  }
  const parseIdx = (raw: string): number[] => {
    try {
      const v = JSON.parse(raw)
      return Array.isArray(v) ? v : []
    } catch {
      return []
    }
  }
  const existingAnswer = existing.type === 'essay' ? existing.answer : parseIdx(existing.answer)
  const merged = {
    kpId: b.kpId ?? existing.kp_id,
    type: nextType,
    stem: b.stem ?? existing.stem,
    options: b.options ?? parseOpts(existing.options),
    answer: b.answer ?? existingAnswer,
    explanation: b.explanation ?? existing.explanation,
    difficulty: b.difficulty ?? existing.difficulty,
    source: b.source ?? existing.source ?? '题库整理',
  }
  const err = validateQuestion(merged)
  if (err) return c.json({ error: err }, 400)

  await c.env.DB.prepare(
    'UPDATE questions SET kp_id = ?, type = ?, stem = ?, options = ?, answer = ?, explanation = ?, difficulty = ?, source = ? WHERE id = ?',
  )
    .bind(
      Number(merged.kpId),
      merged.type,
      merged.stem.trim(),
      JSON.stringify(merged.type === 'essay' ? [] : merged.options ?? []),
      merged.type === 'essay' ? String(merged.answer ?? '').trim() : JSON.stringify(merged.answer ?? []),
      (merged.explanation ?? '').trim(),
      Number(merged.difficulty) || 2,
      (merged.source ?? '').trim() || '题库整理',
      id,
    )
    .run()
  return c.json({ ok: true })
})

admin.delete('/questions/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const existing = await c.env.DB.prepare('SELECT id FROM questions WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: '题目不存在' }, 404)
  await c.env.DB.prepare('DELETE FROM practice_logs WHERE question_id = ?').bind(id).run()
  await c.env.DB.prepare('DELETE FROM questions WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

function validateQuestion(b: {
  kpId?: number
  type?: string
  stem?: string
  options?: string[]
  answer?: number[] | string
  explanation?: string
  difficulty?: number
  source?: string
}): string | null {
  if (b.source !== undefined && b.source.length > 60) return '来源标注不能超过 60 个字符'
  if (!b.kpId) return '请选择所属知识点'
  if (!b.type || !['single', 'multiple', 'judge', 'essay'].includes(b.type)) return '题型无效'
  if (!b.stem || !b.stem.trim()) return '题干不能为空'
  if (b.type === 'essay') {
    if (typeof b.answer !== 'string' || !b.answer.trim()) return '请填写参考答案'
    if (b.answer.length > 20000) return '参考答案内容过长'
    return null
  }
  const options = b.options ?? []
  if (b.type === 'judge') {
    if (options.length !== 2) return '判断题选项需为「正确 / 错误」两项'
  } else {
    if (options.length < 2) return '选择题至少需要 2 个选项'
    if (options.some((o) => !o || !String(o).trim())) return '选项内容不能为空'
  }
  const answer = Array.isArray(b.answer) ? b.answer : []
  if (answer.length === 0) return '请设置正确答案'
  if (answer.some((i) => !Number.isInteger(i) || i < 0 || i >= options.length)) return '答案索引超出选项范围'
  if (b.type !== 'multiple' && answer.length !== 1) return '单选题与判断题只能有一个答案'
  return null
}

/* ---------------- 资源管理（R2） ---------------- */
const MAX_ASSET_SIZE = 5 * 1024 * 1024 // 5MB

admin.post('/assets', async (c) => {
  const me = c.get('user')
  let form: FormData
  try {
    form = await c.req.formData()
  } catch {
    return c.json({ error: '请使用表单上传文件' }, 400)
  }
  const file = form.get('file')
  if (!(file instanceof File)) return c.json({ error: '未找到文件' }, 400)
  if (file.size > MAX_ASSET_SIZE) return c.json({ error: '文件大小不能超过 5MB' }, 400)
  if (!file.type.startsWith('image/')) return c.json({ error: '目前仅支持图片文件（PNG / JPG / SVG / WebP）' }, 400)

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
  const key = `assets/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const buf = await file.arrayBuffer()
  await c.env.BUCKET.put(key, buf, { httpMetadata: { contentType: file.type } })
  const res = await c.env.DB.prepare(
    'INSERT INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(key, file.name, file.type, file.size, me.id, new Date().toISOString())
    .run()
  return c.json({ id: res.meta.last_row_id, key, url: `/api/files/${key}` }, 201)
})

admin.get('/assets', async (c) => {
  const rows = await c.env.DB.prepare('SELECT * FROM assets ORDER BY id DESC LIMIT 200').all<{
    id: number
    key: string
    name: string
    mime: string
    size: number
    created_at: string
  }>()
  return c.json({
    items: (rows.results ?? []).map((a) => ({
      id: a.id,
      key: a.key,
      name: a.name,
      mime: a.mime,
      size: a.size,
      createdAt: a.created_at,
      url: `/api/files/${a.key}`,
    })),
  })
})

admin.delete('/assets/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const row = await c.env.DB.prepare('SELECT * FROM assets WHERE id = ?').bind(id).first<{ key: string }>()
  if (!row) return c.json({ error: '资源不存在' }, 404)
  await c.env.BUCKET.delete(row.key)
  await c.env.DB.prepare('DELETE FROM assets WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

/* ---------------- 公开文件读取（R2） ---------------- */
const files = new Hono<AppEnv>()
files.get('/*', async (c) => {
  // Hono 嵌套 route 下通配参数可能为空，直接从完整路径截取更可靠
  const raw = c.req.param('*') || c.req.path.replace(/^\/api\/files\//, '')
  let key = raw
  try {
    key = decodeURIComponent(raw)
  } catch {
    return c.json({ error: '无效路径' }, 400)
  }
  if (!key || key.includes('..')) return c.json({ error: '无效路径' }, 400)
  const obj = await c.env.BUCKET.get(key)
  if (!obj) return c.json({ error: '文件不存在' }, 404)
  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('ETag', obj.httpEtag)
  return new Response(obj.body, { headers })
})

export { files }
export default admin
