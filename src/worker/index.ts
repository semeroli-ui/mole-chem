import { Hono } from 'hono'
import type { AppEnv } from './types'
import auth from './routes/auth'
import study from './routes/study'
import admin, { files } from './routes/admin'

const app = new Hono<AppEnv>()

app.route('/api/auth', auth)

// 落地页公开数据（无需登录）
app.get('/api/public/overview', async (c) => {
  const kps = await c.env.DB.prepare(
    `SELECT k.id, k.name, k.chapter, k.formula, k.summary,
       (SELECT COUNT(*) FROM questions q WHERE q.kp_id = k.id) AS questionCount
     FROM knowledge_points k ORDER BY k.sort_order ASC, k.id ASC`,
  ).all()
  const q = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM questions').first<{ c: number }>()
  const u = await c.env.DB.prepare('SELECT COUNT(*) AS c FROM users').first<{ c: number }>()
  return c.json({
    knowledgePoints: kps.results ?? [],
    questionCount: q?.c ?? 0,
    userCount: u?.c ?? 0,
  })
})

// 公开配图路由必须在 study 的全局鉴权之前挂载，否则 /api/files/* 会被 requireAuth 拦截
app.route('/api/files', files)
app.route('/api', study)
app.route('/api/admin', admin)

app.notFound((c) => {
  if (c.req.path.startsWith('/api/')) return c.json({ error: '接口不存在' }, 404)
  // 其余请求交给 Workers 静态资源（SPA 路由由 not_found_handling 处理）
  return c.env.ASSETS.fetch(c.req.raw)
})

app.onError((err, c) => {
  console.error('[worker error]', err)
  return c.json({ error: '服务器开小差了，请稍后重试' }, 500)
})

export default app
