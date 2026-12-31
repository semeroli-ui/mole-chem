import { Hono } from 'hono'
import type { AppEnv, KnowledgePointRow, QuestionRow } from '../types'
import { requireAuth } from '../lib/session'

const study = new Hono<AppEnv>()

study.use('*', requireAuth)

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
  }
}

// 知识点列表：附带题目数量与本用户练习统计
study.get('/knowledge-points', async (c) => {
  const user = c.get('user')
  const kps = await c.env.DB.prepare(
    `SELECT k.*,
       (SELECT COUNT(*) FROM questions q WHERE q.kp_id = k.id) AS question_count,
       (SELECT COUNT(*) FROM practice_logs l WHERE l.user_id = ? AND l.question_id IN (SELECT id FROM questions q2 WHERE q2.kp_id = k.id)) AS answered,
       (SELECT COUNT(*) FROM practice_logs l WHERE l.user_id = ? AND l.correct = 1 AND l.question_id IN (SELECT id FROM questions q2 WHERE q2.kp_id = k.id)) AS correct
     FROM knowledge_points k
     ORDER BY k.sort_order ASC, k.id ASC`,
  )
    .bind(user.id, user.id)
    .all<KnowledgePointRow & { question_count: number; answered: number; correct: number }>()
  return c.json({
    items: (kps.results ?? []).map((k) => ({
      id: k.id,
      name: k.name,
      chapter: k.chapter,
      summary: k.summary,
      formula: k.formula,
      sortOrder: k.sort_order,
      questionCount: k.question_count ?? 0,
      answered: k.answered ?? 0,
      correct: k.correct ?? 0,
    })),
  })
})

// 按知识点取题
study.get('/questions', async (c) => {
  const kp = c.req.query('kp')
  const rows = kp
    ? await c.env.DB.prepare('SELECT * FROM questions WHERE kp_id = ? ORDER BY id ASC').bind(Number(kp)).all<QuestionRow>()
    : await c.env.DB.prepare('SELECT * FROM questions ORDER BY id ASC').all<QuestionRow>()
  return c.json({ items: (rows.results ?? []).map(shapeQuestion) })
})

// 提交一条作答记录：写 practice_logs，并维护错题本
study.post('/practice', async (c) => {
  const user = c.get('user')
  let body: { questionId?: number; correct?: boolean; selected?: number[] }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: '请求格式错误' }, 400)
  }
  if (!body.questionId || typeof body.correct !== 'boolean') return c.json({ error: '参数不完整' }, 400)

  const q = await c.env.DB.prepare('SELECT id FROM questions WHERE id = ?').bind(body.questionId).first()
  if (!q) return c.json({ error: '题目不存在' }, 404)

  const now = new Date().toISOString()
  const selected = JSON.stringify(Array.isArray(body.selected) ? body.selected : [])

  await c.env.DB.prepare(
    'INSERT INTO practice_logs (user_id, question_id, correct, selected, created_at) VALUES (?, ?, ?, ?, ?)',
  )
    .bind(user.id, body.questionId, body.correct ? 1 : 0, selected, now)
    .run()

  if (body.correct) {
    // 答对了：该题在错题本中标记为已掌握
    await c.env.DB.prepare(
      'UPDATE wrong_book SET resolved = 1 WHERE user_id = ? AND question_id = ? AND resolved = 0',
    )
      .bind(user.id, body.questionId)
      .run()
  } else {
    // 答错了：记入错题本（累计错误次数，重新激活为未掌握）
    await c.env.DB.prepare(
      `INSERT INTO wrong_book (user_id, question_id, wrong_count, resolved, last_wrong_at)
       VALUES (?, ?, 1, 0, ?)
       ON CONFLICT(user_id, question_id)
       DO UPDATE SET wrong_count = wrong_count + 1, resolved = 0, last_wrong_at = excluded.last_wrong_at`,
    )
      .bind(user.id, body.questionId, now)
      .run()
  }

  return c.json({ ok: true })
})

/* ---------------- 错题本 ---------------- */
study.get('/wrong-book', async (c) => {
  const user = c.get('user')
  const includeResolved = c.req.query('all') === '1'
  const sql = `SELECT q.*, w.wrong_count, w.last_wrong_at, w.resolved
    FROM wrong_book w JOIN questions q ON q.id = w.question_id
    WHERE w.user_id = ? ${includeResolved ? '' : 'AND w.resolved = 0'}
    ORDER BY w.last_wrong_at DESC`
  const rows = await c.env.DB.prepare(sql).bind(user.id).all<QuestionRow & { wrong_count: number; last_wrong_at: string; resolved: number }>()
  return c.json({
    items: (rows.results ?? []).map((r) => ({
      ...shapeQuestion(r),
      wrongCount: r.wrong_count,
      lastWrongAt: r.last_wrong_at,
      resolved: !!r.resolved,
    })),
  })
})

// 从错题本移除
study.delete('/wrong-book/:questionId', async (c) => {
  const user = c.get('user')
  const qid = Number(c.req.param('questionId'))
  if (!qid) return c.json({ error: '参数无效' }, 400)
  await c.env.DB.prepare('DELETE FROM wrong_book WHERE user_id = ? AND question_id = ?').bind(user.id, qid).run()
  return c.json({ ok: true })
})

/* ---------------- 收藏 ---------------- */
study.get('/favorites', async (c) => {
  const user = c.get('user')
  const rows = await c.env.DB.prepare(
    `SELECT q.*, f.created_at AS favorited_at
     FROM favorites f JOIN questions q ON q.id = f.question_id
     WHERE f.user_id = ? ORDER BY f.created_at DESC`,
  )
    .bind(user.id)
    .all<QuestionRow & { favorited_at: string }>()
  return c.json({
    items: (rows.results ?? []).map((r) => ({ ...shapeQuestion(r), favoritedAt: r.favorited_at })),
  })
})

// 收藏 / 取消收藏（切换）
study.post('/favorites/:questionId', async (c) => {
  const user = c.get('user')
  const qid = Number(c.req.param('questionId'))
  if (!qid) return c.json({ error: '参数无效' }, 400)
  const q = await c.env.DB.prepare('SELECT id FROM questions WHERE id = ?').bind(qid).first()
  if (!q) return c.json({ error: '题目不存在' }, 404)

  const exists = await c.env.DB.prepare('SELECT id FROM favorites WHERE user_id = ? AND question_id = ?')
    .bind(user.id, qid)
    .first()
  if (exists) {
    await c.env.DB.prepare('DELETE FROM favorites WHERE user_id = ? AND question_id = ?').bind(user.id, qid).run()
    return c.json({ favorited: false })
  }
  await c.env.DB.prepare('INSERT INTO favorites (user_id, question_id, created_at) VALUES (?, ?, ?)')
    .bind(user.id, qid, new Date().toISOString())
    .run()
  return c.json({ favorited: true })
})

/* ---------------- 答题记录导出（CSV） ---------------- */
study.get('/practice/export', async (c) => {
  const user = c.get('user')
  const rows = await c.env.DB.prepare(
    `SELECT l.created_at, l.correct, l.selected, q.stem, q.type, q.options, q.answer, k.name AS kp_name
     FROM practice_logs l
     LEFT JOIN questions q ON q.id = l.question_id
     LEFT JOIN knowledge_points k ON k.id = q.kp_id
     WHERE l.user_id = ?
     ORDER BY l.created_at DESC`,
  )
    .bind(user.id)
    .all<{
      created_at: string
      correct: number
      selected: string | null
      stem: string | null
      type: string | null
      options: string | null
      answer: string | null
      kp_name: string | null
    }>()

  const TYPE_LABEL: Record<string, string> = { single: '单选', multiple: '多选', judge: '判断', essay: '解答' }
  const letters = (raw: string | null | undefined): string => {
    if (!raw) return ''
    try {
      const arr = JSON.parse(raw)
      if (!Array.isArray(arr)) return ''
      return arr.map((i: number) => String.fromCharCode(65 + Number(i))).join('、')
    } catch {
      return ''
    }
  }
  const esc = (v: string): string => `"${String(v).replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`

  const lines: string[] = []
  lines.push(['时间', '知识点', '题型', '题目', '我的选择', '正确答案', '结果'].map(esc).join(','))

  for (const r of rows.results ?? []) {
    const sel = letters(r.selected)
    lines.push(
      [
        r.created_at,
        r.kp_name ?? '',
        TYPE_LABEL[r.type ?? ''] ?? '',
        r.stem ?? '（题目已删除）',
        sel || '未记录',
        r.type === 'essay' ? r.answer ?? '' : letters(r.answer),
        r.correct ? '正确' : '错误',
      ]
        .map((v) => esc(String(v)))
        .join(','),
    )
  }

  const csv = '\uFEFF' + lines.join('\r\n')
  const date = new Date().toISOString().slice(0, 10)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="mole-chem-practice-records-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
})

// 个人汇总统计
study.get('/stats', async (c) => {
  const user = c.get('user')
  const total = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM practice_logs WHERE user_id = ?')
    .bind(user.id)
    .first<{ c: number }>()
  const correct = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM practice_logs WHERE user_id = ? AND correct = 1')
    .bind(user.id)
    .first<{ c: number }>()
  const byKp = await c.env.DB.prepare(
    `SELECT k.id AS kpId, k.name AS name, COUNT(l.id) AS answered, SUM(l.correct) AS correct
     FROM knowledge_points k
     LEFT JOIN questions q ON q.kp_id = k.id
     LEFT JOIN practice_logs l ON l.question_id = q.id AND l.user_id = ?
     GROUP BY k.id, k.name, k.sort_order
     ORDER BY k.sort_order ASC, k.id ASC`,
  )
    .bind(user.id)
    .all<{ kpId: number; name: string; answered: number; correct: number }>()

  const wrong = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM wrong_book WHERE user_id = ? AND resolved = 0')
    .bind(user.id)
    .first<{ c: number }>()
  const fav = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM favorites WHERE user_id = ?')
    .bind(user.id)
    .first<{ c: number }>()

  const t = total?.c ?? 0
  const cr = correct?.c ?? 0
  return c.json({
    total: t,
    correct: cr,
    accuracy: t > 0 ? Math.round((cr / t) * 100) : 0,
    wrongCount: wrong?.c ?? 0,
    favoriteCount: fav?.c ?? 0,
    byKp: byKp.results ?? [],
  })
})

export default study
