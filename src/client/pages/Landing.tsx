import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BookOpenText, ChartBar, Lightning, ShieldCheck } from '@phosphor-icons/react'
import Logo from '../components/Logo'
import MathText from '../components/MathText'
import ChemHero from '../components/ChemHero'
import ThemeToggle from '../components/ThemeToggle'
import { apiGet } from '../lib/api'
import { useAuth } from '../lib/auth'

interface Overview {
  knowledgePoints: {
    id: number
    name: string
    chapter: string
    formula: string
    summary: string
    questionCount: number
  }[]
  questionCount: number
  userCount: number
}

const btnPrimary =
  'inline-flex items-center justify-center gap-2 bg-accent px-6 py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover press'

/** 章节展示顺序：按高中化学教材的推进顺序排，未知章节排最后 */
const CHAPTER_ORDER = [
  '化学计量',
  '化学实验基础',
  '离子反应与氧化还原',
  '元素及其化合物',
  '物质结构与元素周期律',
  '化学反应与能量',
  '化学反应速率与平衡',
  '水溶液中的离子平衡',
  '有机化学基础',
  '化学与生活',
]

/** 卡片摘要：去掉配图行，只取前两段文字，交给 line-clamp 截断 */
function summaryOf(text: string): string {
  return (text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^!\[[^\]]*\]\([^)]*\)$/.test(l))
    .slice(0, 2)
    .join(' ')
}

export default function Landing() {
  const { user } = useAuth()
  const [overview, setOverview] = useState<Overview | null>(null)
  const [atHero, setAtHero] = useState(true)
  const [chapter, setChapter] = useState('全部')

  useEffect(() => {
    apiGet<Overview>('/api/public/overview')
      .then(setOverview)
      .catch(() => setOverview(null))
  }, [])

  useEffect(() => {
    const onScroll = () => setAtHero(window.scrollY < window.innerHeight * 0.65)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const startHref = user ? '/app' : '/register'

  // 按章节分组，组内保留原有顺序；章节按教材顺序排
  const groups = useMemo(() => {
    if (!overview) return []
    const map = new Map<string, Overview['knowledgePoints']>()
    for (const k of overview.knowledgePoints) {
      const list = map.get(k.chapter) ?? []
      list.push(k)
      map.set(k.chapter, list)
    }
    const rank = (c: string) => {
      const i = CHAPTER_ORDER.indexOf(c)
      return i < 0 ? 99 : i
    }
    return [...map.keys()]
      .sort((a, b) => rank(a) - rank(b))
      .map((name) => {
        const items = map.get(name) ?? []
        return {
          chapter: name,
          items,
          qCount: items.reduce((sum, k) => sum + (k.questionCount || 0), 0),
        }
      })
  }, [overview])

  const shownGroups = chapter === '全部' ? groups : groups.filter((g) => g.chapter === chapter)
  const chapterTabs = [
    { chapter: '全部', count: overview?.knowledgePoints.length ?? 0 },
    ...groups.map((g) => ({ chapter: g.chapter, count: g.items.length })),
  ]

  // 切换章节后，若卡片区已经滚出视口上方，就把它拉回视野顶部
  function pickChapter(next: string) {
    setChapter(next)
    requestAnimationFrame(() => {
      const el = document.getElementById('knowledge-groups')
      if (el && el.getBoundingClientRect().top < 72) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }

  return (
    <div className="min-h-[100dvh] bg-ink text-fg">
      {/* 顶部导航：单行，64px；停在页首时切换为适配暗色实验场景的玻璃态 */}
      <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${atHero ? 'hero-header' : 'border-line bg-ink/85 backdrop-blur-md'}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="hero-nav-brand text-[15px] font-semibold tracking-wide">摩尔</span>
            <span className="hero-nav-sub hidden font-mono text-[10px] tracking-[0.22em] text-dim sm:inline">
              MOLE LAB
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-dim md:flex">
            <a href="#knowledge" className="hero-nav-link transition hover:text-fg">
              知识点
            </a>
            <a href="#how" className="hero-nav-link transition hover:text-fg">
              怎么用
            </a>
            <Link to="/privacy" className="hero-nav-link transition hover:text-fg">
              隐私政策
            </Link>
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />
            {!user && (
              <Link to="/login" className="hero-nav-login text-sm text-dim transition hover:text-fg">
                登录
              </Link>
            )}
            <Link to={startHref} className="hero-nav-cta bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-hover press">
              开始刷题
            </Link>
          </div>
        </div>
      </header>

      {/* 页首：化学实验室动态场景 + 真实可用的登录卡片 */}
      <ChemHero overview={overview} />

      {/* Bento 功能网格 */}
      <section className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <div className="panel md:col-span-4 p-7 md:row-span-2 md:p-9">
            <BookOpenText size={26} weight="light" className="text-accent" />
            <h3 className="mt-6 text-2xl font-semibold tracking-tight md:text-3xl">
              知识点卡片
            </h3>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-dim">
              每个知识点都有要点摘要与核心公式 / 方程式，先理清规律再动笔做题。
            </p>
            <div className="mt-8 space-y-3 font-mono text-sm">
              <div className="border border-line bg-ink px-4 py-3 text-accent">
                <MathText text="n = m / M　·　c = n / V" />
              </div>
              <div className="border border-line bg-ink px-4 py-3 text-fg/80">
                <MathText text="2Na + 2H₂O = 2NaOH + H₂↑" />
              </div>
              <div className="border border-line bg-ink px-4 py-3 text-fg/80">
                <MathText text="CH₃COOH ⇌ CH₃COO⁻ + H⁺" />
              </div>
            </div>
          </div>

          <div className="panel md:col-span-2 p-7">
            <Lightning size={24} weight="light" className="text-accent" />
            <h3 className="mt-5 text-lg font-semibold">即时解析</h3>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              作答后立刻判分，附推导与解析，选错也能当场弄懂。
            </p>
          </div>

          <div className="panel md:col-span-2 p-7">
            <ChartBar size={24} weight="light" className="text-accent" />
            <h3 className="mt-5 text-lg font-semibold">掌握度追踪</h3>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              每个知识点的作答进度与正确率实时累计，薄弱环节一眼看清。
            </p>
          </div>

          <div className="panel md:col-span-4 p-7 md:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <ShieldCheck size={26} weight="light" className="text-accent" />
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">管理员后台</h3>
                <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-dim">
                  查看用户注册信息、重置密码、管理知识点卡片与题库，上传题目配图。
                </p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 font-mono text-[11px] text-dim">
              <div className="border border-line bg-ink px-3 py-2">用户</div>
              <div className="border border-line bg-ink px-3 py-2">知识点</div>
              <div className="border border-line bg-ink px-3 py-2">题库 / R2</div>
            </div>
          </div>
        </div>
      </section>

      {/* 知识点地图 */}
      <section id="knowledge" className="scroll-mt-20 border-y border-line bg-panel/40">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-accent uppercase">
                KNOWLEDGE MAP
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">知识点地图</h2>
              <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-dim">
                从化学计量到有机合成，按教材章节整理知识点与解题模型，每个知识点都带要点摘要与核心公式 / 方程式。
              </p>
            </div>
            {overview && (
              <div className="flex shrink-0 items-end gap-6">
                <div>
                  <div className="font-mono text-2xl font-semibold text-fg md:text-3xl">
                    {overview.knowledgePoints.length}
                  </div>
                  <div className="mt-1 text-[11px] text-dim">个知识点</div>
                </div>
                <div className="h-9 w-px bg-line" aria-hidden="true" />
                <div>
                  <div className="font-mono text-2xl font-semibold text-fg md:text-3xl">
                    {overview.questionCount}
                  </div>
                  <div className="mt-1 text-[11px] text-dim">道练习题</div>
                </div>
              </div>
            )}
          </div>

          {overview ? (
            <>
              {/* 章节筛选 */}
              <div className="mt-9 flex flex-wrap items-center gap-2" role="tablist" aria-label="按章节筛选知识点">
                {chapterTabs.map((c) => {
                  const active = chapter === c.chapter
                  return (
                    <button
                      key={c.chapter}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => pickChapter(c.chapter)}
                      className={`press inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${
                        active
                          ? 'border-accent bg-accent font-semibold text-on-accent'
                          : 'border-line bg-panel text-dim hover:border-accent/60 hover:text-fg'
                      }`}
                    >
                      {c.chapter}
                      <span className={`font-mono text-[10px] ${active ? 'opacity-80' : 'opacity-60'}`}>
                        {c.count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* 按章节分组的卡片网格 */}
              <div id="knowledge-groups" className="mt-8 scroll-mt-20 space-y-12">
                {shownGroups.map((g) => (
                  <div key={g.chapter}>
                    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                      <div className="flex items-baseline gap-3">
                        <h3 className="text-lg font-semibold tracking-tight md:text-xl">{g.chapter}</h3>
                        <span className="font-mono text-[11px] text-dim">{g.items.length} 个知识点</span>
                      </div>
                      <span className="font-mono text-[11px] text-dim">{g.qCount} 题</span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {g.items.map((k, i) => {
                        const isModel = k.name.startsWith('模型')
                        const summary = summaryOf(k.summary)
                        return (
                          <Link
                            key={k.id}
                            to={`/app?kp=${k.id}`}
                            aria-label={`去刷题：${k.name}`}
                            className="kp-card panel panel-hover group relative flex flex-col overflow-hidden rounded-xl p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_var(--theme-glow)]"
                          >
                            <span
                              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition group-hover:opacity-80"
                              aria-hidden="true"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center border px-1.5 py-0.5 text-[10px] leading-none font-medium tracking-wide ${
                                  isModel
                                    ? 'border-accent/45 bg-accent/10 text-accent'
                                    : 'border-line2 text-dim'
                                }`}
                              >
                                {isModel ? '解题模型' : '知识点'}
                              </span>
                              <span className="font-mono text-[11px] text-dim/70">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                            </div>

                            <h4 className="mt-2.5 line-clamp-2 min-h-[2.7em] text-[15px] leading-snug font-semibold text-fg transition group-hover:text-accent">
                              {k.name}
                            </h4>

                            {k.formula && (
                              <div className="mt-2.5 flex items-center gap-2 rounded-md border border-line bg-ink/60 px-2.5 py-1.5 text-[11.5px] leading-[1.45] text-accent/90 sm:min-h-[46px]">
                                <span className="h-3 w-0.5 shrink-0 bg-accent/60" aria-hidden="true" />
                                <div className="max-h-[34px] min-w-0 overflow-hidden sm:max-h-[36px]">
                                  <MathText text={k.formula} />
                                </div>
                              </div>
                            )}

                            {summary && (
                              <div className="mt-2.5 hidden text-xs leading-relaxed text-dim sm:line-clamp-2">
                                <MathText text={summary} />
                              </div>
                            )}

                            <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[11px] text-dim">
                              <span className="font-mono">{k.questionCount} 题</span>
                              <span className="inline-flex items-center gap-1 transition group-hover:text-accent">
                                去刷题
                                <ArrowUpRight
                                  size={13}
                                  className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                              </span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-10 space-y-6">
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton h-7 w-20 rounded-full" />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="panel h-[168px] rounded-xl p-4">
                    <div className="skeleton h-3 w-12" />
                    <div className="skeleton mt-4 h-4 w-28" />
                    <div className="skeleton mt-3 h-3 w-full" />
                    <div className="skeleton mt-4 h-3 w-2/3" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 怎么用：纵向步骤 */}
      <section id="how" className="scroll-mt-20 mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">三步刷透一个知识点</h2>
        <div className="mt-10 max-w-3xl">
          {[
            {
              n: '01',
              t: '挑一个知识点',
              d: '从化学计量、元素化合物、反应原理到有机化学，选今天要啃的那一块，卡片上会给出要点与核心方程式。',
            },
            {
              n: '02',
              t: '逐题作答',
              d: '单选、多选、判断、解答四种题型；拿不准就先写下思路，提交后立刻判分。',
            },
            {
              n: '03',
              t: '看解析、记薄弱',
              d: '每道题都有解析，答错的自动进错题本；作答记录会累计成你和这个知识点的掌握度。',
            },
          ].map((s) => (
            <div key={s.n} className="grid grid-cols-[64px_1fr] gap-4 border-t border-line py-6 last:border-b md:grid-cols-[96px_1fr]">
              <div className="font-mono text-2xl text-accent md:text-3xl">{s.n}</div>
              <div>
                <h3 className="text-lg font-semibold md:text-xl">{s.t}</h3>
                <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-dim">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 结尾 CTA */}
      <section className="relative overflow-hidden border-y border-line">
        <div className="lab-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-24">
          <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            下一个知识点，刷成条件反射。
          </h2>
          <div className="mt-8">
            <Link to={startHref} className={btnPrimary}>
              开始刷题 <ArrowRight size={16} weight="bold" />
            </Link>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo size={26} />
              <span className="text-sm font-semibold">摩尔 · 化学知识点题库</span>
            </div>
            <p className="mt-3 max-w-[36ch] text-xs leading-relaxed text-dim">
              一个轻量的化学刷题工具，数据存储在 Cloudflare 全球网络。
            </p>
            <p className="mt-2 text-xs text-dim">
              服务联系邮箱：
              <a
                href="mailto:soralabe@foxmail.com"
                className="text-fg/85 underline underline-offset-2 transition hover:text-accent"
              >
                soralabe@foxmail.com
              </a>
            </p>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="space-y-2">
              <div className="text-xs text-dim">产品</div>
              <Link to={startHref} className="block text-fg/85 transition hover:text-accent">
                题库
              </Link>
              <a href="#knowledge" className="block text-fg/85 transition hover:text-accent">
                知识点
              </a>
            </div>
            <div className="space-y-2">
              <div className="text-xs text-dim">法律</div>
              <Link to="/privacy" className="block text-fg/85 transition hover:text-accent">
                隐私政策
              </Link>
              <Link to="/terms" className="block text-fg/85 transition hover:text-accent">
                服务条款
              </Link>
            </div>
            <div className="space-y-2">
              <div className="text-xs text-dim">管理</div>
              <Link to="/admin" className="block text-fg/85 transition hover:text-accent">
                管理员入口
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-line pt-6 text-xs text-dim">
          © 2026 摩尔 · 化学知识点题库
        </div>
      </footer>
    </div>
  )
}
