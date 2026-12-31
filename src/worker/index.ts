import { Hono } from 'hono'
import type { AppEnv } from './types'
import auth from './routes/auth'
import study from './routes/study'
import admin, { files } from './routes/admin'

const app = new Hono<AppEnv>()

// 强制 HTTPS：自定义域名（如 aichemistry.de5.net）通过 CNAME 接入时，CF 不一定自动把
// http:// 跳到 https://，浏览器会显示「不安全」。在 Worker 层做 301/308 兜底，本地开发跳过。
// 同时给非本地响应加 HSTS，告诉浏览器以后直接走 HTTPS。
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  const host = url.hostname
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host.endsWith('.local')
  if (url.protocol === 'http:' && !isLocal) {
    url.protocol = 'https:'
    const status = c.req.method === 'GET' || c.req.method === 'HEAD' ? 301 : 308
    return c.redirect(url.toString(), status)
  }
  await next()
  if (!isLocal) c.header('Strict-Transport-Security', 'max-age=15552000')
})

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
