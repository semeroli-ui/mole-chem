import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowClockwise,
  ArrowRight,
  BookmarkSimple,
  CheckCircle,
  DownloadSimple,
  SignOut,
  Trash,
  XCircle,
} from '@phosphor-icons/react'
import Logo from '../components/Logo'
import RichText from '../components/RichText'
import MathText from '../components/MathText'
import ChangePassword from '../components/ChangePassword'
import ThemeToggle from '../components/ThemeToggle'
import { apiDelete, apiGet, apiPost } from '../lib/api'
import { useAuth } from '../lib/auth'

interface Kp {
  id: number
  name: string
  chapter: string
  summary: string
  formula: string
  questionCount: number
  answered: number
  correct: number
}
interface Q {
  id: number
  kpId: number
  type: 'single' | 'multiple' | 'judge' | 'essay'
  stem: string
  options: string[]
  answer: number[]
  answerText: string
  explanation: string
  difficulty: number
  source: string
}
interface WrongItem extends Q {
  wrongCount: number
  lastWrongAt: string
}

const TYPE_LABEL: Record<Q['type'], string> = { single: '单选', multiple: '多选', judge: '判断', essay: '解答' }

function isCorrect(q: Q, selected: number[]) {
  if (selected.length !== q.answer.length) return false
  return selected.every((i) => q.answer.includes(i))
}

type View = 'practice' | 'wrong' | 'fav'

export default function Practice() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  // 落地页「去刷题」带 ?kp=<id> 进来时，直接定位到该知识点
  const initialKpRef = useRef<number | null>(Number(sp.get('kp')) || null)
  const [kps, setKps] = useState<Kp[] | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [questions, setQuestions] = useState<Q[] | null>(null)
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [correct, setCorrect] = useState(false)
  // 解答题：作答草稿 / 是否已看参考答案
  const [essayDraft, setEssayDraft] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)
  const [session, setSession] = useState({ answered: 0, correct: 0 })
  const [showPwd, setShowPwd] = useState(false)
  const [err, setErr] = useState('')

  // 错题本 / 收藏
  const [view, setView] = useState<View>('practice')
  const [wrong, setWrong] = useState<WrongItem[] | null>(null)
  const [favs, setFavs] = useState<Q[] | null>(null)
  const [favIds, setFavIds] = useState<Set<number>>(new Set())
  const [reviewing, setReviewing] = useState(false)
  const [counts, setCounts] = useState({ wrong: 0, fav: 0 })

  const loadKps = useCallback(async () => {
    try {
      const res = await apiGet<{ items: Kp[] }>('/api/knowledge-points')
      setKps(res.items)
      setActiveId((prev) => {
        if (prev != null) return prev
        const wanted = initialKpRef.current
        if (wanted && res.items.some((k) => k.id === wanted)) return wanted
        return res.items[0]?.id ?? null
      })
    } catch (e) {
      setErr(e instanceof Error ? e.message : '加载知识点失败')
    }
  }, [])

  const refreshCounts = useCallback(async () => {
    try {
      const s = await apiGet<{ wrongCount: number; favoriteCount: number }>('/api/stats')
      setCounts({ wrong: s.wrongCount ?? 0, fav: s.favoriteCount ?? 0 })
    } catch {
      // 忽略统计刷新失败
    }
  }, [])

  const loadWrong = useCallback(async () => {
    try {
      const r = await apiGet<{ items: WrongItem[] }>('/api/wrong-book')
      setWrong(r.items)
    } catch (e) {
      setErr(e instanceof Error ? e.message : '加载错题本失败')
    }
  }, [])

  const loadFavs = useCallback(async () => {
    try {
      const r = await apiGet<{ items: Q[] }>('/api/favorites')
      setFavs(r.items)
      setFavIds(new Set(r.items.map((q) => q.id)))
    } catch (e) {
      setErr(e instanceof Error ? e.message : '加载收藏失败')
    }
  }, [])

  useEffect(() => {
    void loadKps()
    void refreshCounts()
    void loadFavs()
  }, [loadKps, refreshCounts, loadFavs])

  useEffect(() => {
    if (activeId == null) return
    let alive = true
    setQuestions(null)
    setQIndex(0)
    setSelected([])
    setSubmitted(false)
    setFinished(false)
    setEssayDraft('')
    setRevealed(false)
    setSession({ answered: 0, correct: 0 })
    apiGet<{ items: Q[] }>(`/api/questions?kp=${activeId}`)
      .then((r) => alive && setQuestions(r.items))
      .catch((e) => alive && setErr(e instanceof Error ? e.message : '加载题目失败'))
    return () => {
      alive = false
    }
  }, [activeId])

  const activeKp = useMemo(() => kps?.find((k) => k.id === activeId) ?? null, [kps, activeId])
  const q = questions?.[qIndex] ?? null

  function toggle(i: number) {
    if (submitted || !q) return
    if (q.type === 'multiple') {
      setSelected((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))
    } else {
      setSelected([i])
    }
  }

  async function submit() {
    if (!q || selected.length === 0 || submitted) return
    const ok = isCorrect(q, selected)
    setCorrect(ok)
    setSubmitted(true)
    setSession((s) => ({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0) }))
    try {
      await apiPost('/api/practice', { questionId: q.id, correct: ok, selected })
      void refreshCounts()
    } catch {
      // 记录失败不阻断刷题
    }
  }

  // 解答题自评：按自评结果写入练习记录
  async function judgeEssay(ok: boolean) {
    if (!q || submitted) return
    setCorrect(ok)
    setSubmitted(true)
    setSession((s) => ({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0) }))
    try {
      await apiPost('/api/practice', { questionId: q.id, correct: ok, selected: [] })
      void refreshCounts()
    } catch {
      // 记录失败不阻断刷题
    }
  }

  function next() {
    if (!questions) return
    if (qIndex + 1 >= questions.length) {
      setFinished(true)
      void loadKps()
      if (reviewing) {
        void loadWrong()
        void refreshCounts()
      }
      return
    }
    setQIndex(qIndex + 1)
    setSelected([])
    setSubmitted(false)
    setEssayDraft('')
    setRevealed(false)
  }

  function restart() {
    setQIndex(0)
    setSelected([])
    setSubmitted(false)
    setFinished(false)
    setEssayDraft('')
    setRevealed(false)
    setSession({ answered: 0, correct: 0 })
  }

  async function toggleFav(questionId: number) {
    try {
      const r = await apiPost<{ favorited: boolean }>(`/api/favorites/${questionId}`)
      setFavIds((prev) => {
        const next = new Set(prev)
        if (r.favorited) next.add(questionId)
        else next.delete(questionId)
        return next
      })
      void refreshCounts()
      if (view === 'fav') void loadFavs()
    } catch (e) {
      setErr(e instanceof Error ? e.message : '收藏操作失败')
    }
  }

  async function removeWrong(questionId: number) {
    try {
      await apiDelete(`/api/wrong-book/${questionId}`)
      void loadWrong()
      void refreshCounts()
    } catch (e) {
      setErr(e instanceof Error ? e.message : '移除失败')
    }
  }

  function switchView(v: View) {
    setView(v)
    setReviewing(false)
    setErr('')
    if (v === 'wrong') void loadWrong()
    if (v === 'fav') void loadFavs()
  }

  function selectKp(id: number) {
    setView('practice')
    setReviewing(false)
    setActiveId(id)
  }

  // 错题重做：把错题本当作一轮题目
  function startReview() {
    if (!wrong || wrong.length === 0) return
    setQuestions(wrong.map((w) => ({ ...w })))
    setQIndex(0)
    setSelected([])
    setSubmitted(false)
    setFinished(false)
    setEssayDraft('')
    setRevealed(false)
    setSession({ answered: 0, correct: 0 })
    setReviewing(true)
  }

  function exitReview() {
    setReviewing(false)
    setQuestions(null)
    setFinished(false)
    void loadWrong()
  }

  async function exportCsv() {
    try {
      const res = await fetch('/api/practice/export', { credentials: 'include' })
      if (!res.ok) throw new Error('导出失败，请稍后重试')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `摩尔化学-答题记录-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      setErr(e instanceof Error ? e.message : '导出失败')
    }
  }

  async function onLogout() {
    await logout()
    nav('/')
  }

  // 按章节分组
  const groups = useMemo(() => {
    const map = new Map<string, Kp[]>()
    for (const k of kps ?? []) {
      const arr = map.get(k.chapter) ?? []
      arr.push(k)
      map.set(k.chapter, arr)
    }
    return Array.from(map.entries())
  }, [kps])

  const tabCls = (on: boolean) =>
    `press border px-3.5 py-2 text-sm transition ${
      on ? 'border-accent bg-accent/10 text-accent' : 'border-line2 text-fg/80 hover:border-accent/50 hover:text-fg'
    }`

  /* ---------- 题目区（刷题与错题重做共用） ---------- */
  const questionArea: ReactNode = (
    <>
      {!questions && (
        <div className="panel space-y-4 p-6">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-6 w-3/4" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-11 w-full" />
        </div>
      )}

      {questions && questions.length === 0 && (
        <div className="panel p-10 text-center">
          <p className="text-sm text-dim">这个知识点还没有题目，去练练别的吧。</p>
        </div>
      )}

      {questions && questions.length > 0 && finished && (
        <div className="panel p-8 text-center">
          <div className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">ROUND COMPLETE</div>
          <h2 className="mt-3 text-2xl font-semibold">{reviewing ? '错题重做完成' : '本轮完成'}</h2>
          <p className="mt-2 text-sm text-dim">
            作答 {session.answered} 题，答对 {session.correct} 题，正确率{' '}
            <span className="font-mono text-accent">
              {session.answered ? Math.round((session.correct / session.answered) * 100) : 0}%
            </span>
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              onClick={restart}
              className="press inline-flex items-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent"
            >
              <ArrowClockwise size={16} /> 再来一轮
            </button>
            {reviewing && (
              <button
                onClick={exitReview}
                className="press inline-flex items-center gap-2 border border-line2 px-5 py-2.5 text-sm text-fg transition hover:border-accent/60 hover:text-accent"
              >
                返回错题本
              </button>
            )}
          </div>
        </div>
      )}

      {questions && q && !finished && (
        <div className="panel p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dim">
            <div className="flex items-center gap-2">
              <span className="border border-line2 px-2 py-0.5 font-mono text-[11px] text-fg">
                {TYPE_LABEL[q.type]}
              </span>
              <span>难度</span>
              <span className="flex gap-[3px]">
                {[1, 2, 3].map((d) => (
                  <span key={d} className={`h-[10px] w-[10px] ${d <= q.difficulty ? 'bg-accent' : 'bg-line2'}`} />
                ))}
              </span>
              {reviewing && (
                <span className="border border-accent/50 px-2 py-0.5 font-mono text-[11px] text-accent">错题重做</span>
              )}
              <span
                className={`border px-2 py-0.5 text-[11px] ${
                  q.source && q.source !== '题库整理'
                    ? 'border-accent/50 bg-accent/5 text-accent'
                    : 'border-line2 text-dim'
                }`}
              >
                来源：{q.source || '题库整理'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleFav(q.id)}
                className={`press inline-flex items-center gap-1 border px-2 py-1 text-[11px] transition ${
                  favIds.has(q.id)
                    ? 'border-accent/60 text-accent'
                    : 'border-line2 text-dim hover:border-accent/50 hover:text-accent'
                }`}
              >
                <BookmarkSimple size={13} weight={favIds.has(q.id) ? 'fill' : 'regular'} />
                {favIds.has(q.id) ? '已收藏' : '收藏'}
              </button>
              <span className="font-mono">
                {qIndex + 1} / {questions.length}
              </span>
            </div>
          </div>

          <div className="mt-2 h-[3px] w-full bg-line">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${Math.round(((qIndex + (submitted || revealed ? 1 : 0)) / questions.length) * 100)}%` }}
            />
          </div>

          <RichText text={q.stem} className="mt-5 text-lg leading-relaxed font-medium md:text-xl" />

          {q.type === 'essay' ? (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="essay-answer" className="text-xs text-dim">
                  作答区（写下方程式与关键步骤）
                </label>
                <span className="font-mono text-[11px] text-dim">{essayDraft.length} 字</span>
              </div>
              <textarea
                id="essay-answer"
                value={essayDraft}
                onChange={(e) => setEssayDraft(e.target.value)}
                readOnly={revealed}
                rows={6}
                placeholder="例如：n = m / M = ……"
                className="w-full resize-y border border-line2 bg-ink px-4 py-3 text-sm leading-relaxed text-fg transition focus:border-accent focus:outline-none read-only:opacity-70"
              />
              <p className="mt-1.5 text-[11px] text-dim">
                解答题不自动判分：先写好自己的思路，再对照参考答案自评。
              </p>
            </div>
          ) : (
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => {
              const picked = selected.includes(i)
              const isAns = q.answer.includes(i)
              let cls = 'border-line2 bg-ink text-fg hover:border-accent/50'
              if (submitted) {
                if (isAns) cls = 'border-accent bg-accent/10 text-fg'
                else if (picked) cls = 'border-danger/70 bg-danger/10 text-danger-soft'
                else cls = 'border-line bg-ink text-dim'
              } else if (picked) {
                cls = 'border-accent bg-accent/10 text-fg'
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={submitted}
                  onClick={() => toggle(i)}
                  className={`press flex w-full items-start gap-3 border px-4 py-3 text-left text-sm transition ${cls} ${
                    submitted ? 'cursor-default' : ''
                  }`}
                >
                  <span className="font-mono text-xs leading-6 text-dim">{String.fromCharCode(65 + i)}</span>
                  <span className="min-w-0 flex-1 leading-6">
                    {opt.trimStart().startsWith('![') ? <RichText text={opt} /> : <MathText text={opt} />}
                  </span>
                  {submitted && isAns && <CheckCircle size={18} className="ml-auto mt-1 shrink-0 text-accent" />}
                  {submitted && picked && !isAns && (
                    <XCircle size={18} className="ml-auto mt-1 shrink-0 text-danger" />
                  )}
                </button>
              )
            })}
          </div>
          )}

          {q.type === 'multiple' && !submitted && (
            <p className="mt-3 text-xs text-dim">多选题：选出所有正确选项后提交</p>
          )}

          {q.type === 'essay' && revealed && (
            <div className="mt-4 space-y-3">
              <div className="border border-accent/50 bg-accent/5 p-4">
                <div className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">参考答案</div>
                <RichText text={q.answerText || '（暂无参考答案）'} className="mt-2 text-sm leading-relaxed text-fg/90" />
              </div>
              {q.explanation && (
                <div className="border border-line bg-ink p-4">
                  <div className="font-mono text-[11px] tracking-[0.18em] text-dim uppercase">解析</div>
                  <RichText text={q.explanation} className="mt-2 text-sm leading-relaxed text-fg/85" />
                </div>
              )}
            </div>
          )}

          {q.type === 'essay' && revealed && !submitted && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-line bg-panel2/60 px-4 py-3">
              <span className="text-sm text-dim">对照参考答案，这题你答得怎么样？</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void judgeEssay(false)}
                  className="press border border-danger/60 px-4 py-2 text-sm text-danger-soft transition hover:bg-danger/10"
                >
                  没答对
                </button>
                <button
                  type="button"
                  onClick={() => void judgeEssay(true)}
                  className="press border border-accent/60 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20"
                >
                  答对了
                </button>
              </div>
            </div>
          )}

          {submitted && (
            <div
              className={`mt-5 border px-4 py-3 text-sm ${
                correct
                  ? 'border-accent/50 bg-accent/10 text-accent'
                  : 'border-danger/50 bg-danger/10 text-danger-soft'
              }`}
            >
              {q.type === 'essay'
                ? correct
                  ? '已记录：本题按「答对」计入练习记录。'
                  : '已记录：本题已加入错题本，过几天再回来做一遍。'
                : correct
                  ? '回答正确。'
                  : `回答错误。正确答案：${q.answer.map((i) => String.fromCharCode(65 + i)).join('、')}`}
            </div>
          )}

          {submitted && q.type !== 'essay' && q.explanation && (
            <div className="mt-3 border border-line bg-ink p-4">
              <div className="font-mono text-[11px] tracking-[0.18em] text-dim uppercase">解析</div>
              <RichText text={q.explanation} className="mt-2 text-sm leading-relaxed text-fg/85" />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            {q.type === 'essay' ? (
              submitted ? (
                <button
                  onClick={next}
                  className="press inline-flex items-center gap-2 bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover"
                >
                  {qIndex + 1 >= questions.length ? (reviewing ? '完成本轮' : '查看本轮结果') : '下一题'}{' '}
                  <ArrowRight size={16} weight="bold" />
                </button>
              ) : !revealed ? (
                <>
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="press px-2 py-2 text-sm text-dim transition hover:text-accent"
                  >
                    直接看参考答案
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    disabled={!essayDraft.trim()}
                    className="press inline-flex items-center gap-2 bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-line2 disabled:text-dim"
                  >
                    提交并看参考答案
                  </button>
                </>
              ) : null
            ) : !submitted ? (
              <button
                onClick={submit}
                disabled={selected.length === 0}
                className="press inline-flex items-center gap-2 bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-line2 disabled:text-dim"
              >
                提交答案
              </button>
            ) : (
              <button
                onClick={next}
                className="press inline-flex items-center gap-2 bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover"
              >
                {qIndex + 1 >= questions.length ? (reviewing ? '完成本轮' : '查看本轮结果') : '下一题'}{' '}
                <ArrowRight size={16} weight="bold" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )

  return (
    <div className="min-h-[100dvh] bg-ink text-fg">
      {/* 顶栏 */}
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={26} />
            <span className="text-sm font-semibold tracking-wide">摩尔 · 化学题库</span>
          </Link>
          <div className="flex items-center gap-3 text-sm sm:gap-4">
            <ThemeToggle />
            {user?.role === 'admin' && (
              <Link to="/admin" className="hidden text-accent transition hover:text-fg sm:inline">
                管理后台
              </Link>
            )}
            <button onClick={() => setShowPwd(true)} className="hidden text-dim transition hover:text-fg sm:inline">
              修改密码
            </button>
            <span className="font-mono text-xs text-dim">{user?.username}</span>
            <button onClick={onLogout} className="inline-flex items-center gap-1 text-dim transition hover:text-fg">
              <SignOut size={15} /> 退出
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:px-8 lg:grid-cols-[300px_1fr]">
        {/* 左侧知识点 */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[0.18em] text-dim uppercase">KNOWLEDGE POINTS</span>
              <span className="font-mono text-[11px] text-dim">{kps?.length ?? 0}</span>
            </div>
            {!kps && (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton h-9 w-full" />
                ))}
              </div>
            )}
            <div className="space-y-4">
              {groups.map(([chapter, items]) => (
                <div key={chapter}>
                  <div className="mb-1.5 text-[11px] text-dim">{chapter}</div>
                  <ul className="space-y-1">
                    {items.map((k) => {
                      const active = k.id === activeId && view === 'practice' && !reviewing
                      const pct = k.questionCount ? Math.min(100, Math.round((k.answered / k.questionCount) * 100)) : 0
                      return (
                        <li key={k.id}>
                          <button
                            onClick={() => selectKp(k.id)}
                            className={`w-full border px-3 py-2 text-left transition ${
                              active
                                ? 'border-accent/60 bg-accent/10 text-fg'
                                : 'border-transparent text-fg/80 hover:border-line2 hover:bg-panel2'
                            }`}
                          >
                            <div className="flex items-center justify-between text-sm">
                              <span className="truncate">{k.name}</span>
                              <span className="ml-2 shrink-0 font-mono text-[11px] text-dim">
                                {k.answered}/{k.questionCount}
                              </span>
                            </div>
                            <div className="mt-1.5 h-[3px] w-full bg-line">
                              <div className="h-full bg-accent/80" style={{ width: `${pct}%` }} />
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* 主区域 */}
        <main>
          {/* 视图切换 + 导出 */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button onClick={() => switchView('practice')} className={tabCls(view === 'practice')}>
              刷题
            </button>
            <button onClick={() => switchView('wrong')} className={tabCls(view === 'wrong')}>
              错题本{' '}
              <span className="ml-1 font-mono text-[11px] opacity-80">{counts.wrong}</span>
            </button>
            <button onClick={() => switchView('fav')} className={tabCls(view === 'fav')}>
              收藏 <span className="ml-1 font-mono text-[11px] opacity-80">{counts.fav}</span>
            </button>
            <button
              onClick={exportCsv}
              className="press ml-auto inline-flex items-center gap-1.5 border border-line2 px-3.5 py-2 text-sm text-dim transition hover:border-accent/60 hover:text-accent"
            >
              <DownloadSimple size={15} /> 导出答题记录
            </button>
          </div>

          {err && (
            <div className="mb-4 border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-soft">
              {err}
            </div>
          )}

          {/* 刷题模式的知识点头部 */}
          {view === 'practice' && !reviewing && activeKp && (
            <div className="panel mb-4 p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-line2 px-2 py-0.5 font-mono text-[10px] tracking-widest text-dim uppercase">
                  {activeKp.chapter}
                </span>
                <h1 className="text-xl font-semibold tracking-tight md:text-2xl">{activeKp.name}</h1>
              </div>
              <RichText text={activeKp.summary} className="mt-2 text-sm text-dim" />
              {activeKp.formula && (
                <div className="mt-4 border border-line bg-ink px-4 py-3 text-sm text-accent">
                  <MathText text={activeKp.formula} className="math-formula" />
                </div>
              )}
            </div>
          )}

          {/* 刷题 / 错题重做 */}
          {(view === 'practice' || reviewing) && questionArea}

          {/* 错题本列表 */}
          {view === 'wrong' && !reviewing && (
            <div>
              <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">错题本</h1>
                  <p className="mt-1 text-sm text-dim">答错的题会自动进来；重做答对后自动移出。</p>
                </div>
                <button
                  onClick={startReview}
                  disabled={!wrong || wrong.length === 0}
                  className="press inline-flex items-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-line2 disabled:text-dim"
                >
                  重做全部错题 {wrong ? `（${wrong.length}）` : ''}
                </button>
              </div>

              {!wrong && <div className="skeleton h-40 w-full" />}
              {wrong && wrong.length === 0 && (
                <div className="panel p-10 text-center text-sm text-dim">错题本是空的，继续保持。</div>
              )}

              <div className="space-y-3">
                {wrong?.map((w) => (
                  <div key={w.id} className="panel p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-dim">
                      <span className="border border-line2 px-1.5 py-0.5 font-mono text-fg">{TYPE_LABEL[w.type]}</span>
                      <span className="text-danger-soft">答错 {w.wrongCount} 次</span>
                      <div className="ml-auto flex gap-1.5">
                        <button
                          onClick={() => toggleFav(w.id)}
                          className={`press inline-flex items-center gap-1 border px-2 py-1 transition ${
                            favIds.has(w.id) ? 'border-accent/60 text-accent' : 'border-line2 text-dim hover:text-accent'
                          }`}
                        >
                          <BookmarkSimple size={13} weight={favIds.has(w.id) ? 'fill' : 'regular'} />
                          {favIds.has(w.id) ? '已收藏' : '收藏'}
                        </button>
                        <button
                          onClick={() => removeWrong(w.id)}
                          className="press inline-flex items-center gap-1 border border-line2 px-2 py-1 text-dim transition hover:border-danger/60 hover:text-danger-soft"
                        >
                          <Trash size={13} /> 移出
                        </button>
                      </div>
                    </div>
                    <RichText text={w.stem} className="mt-2 text-sm leading-relaxed text-fg/90" />
                    {w.type === 'essay' && w.answerText && (
                      <div className="mt-2 border border-accent/30 bg-accent/5 px-3 py-2 text-xs leading-relaxed">
                        <div className="mb-1 text-accent">参考答案</div>
                        <RichText text={w.answerText} />
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-dim">
                      {w.options.map((o, i) => (
                        <span key={i} className={w.answer.includes(i) ? 'text-accent' : ''}>
                          {String.fromCharCode(65 + i)}. {o}
                        </span>
                      ))}
                    </div>
                    {w.explanation && (
                      <div className="mt-2 text-xs leading-relaxed text-dim">
                        <div className="mb-1">解析：</div>
                        <RichText text={w.explanation} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 收藏列表 */}
          {view === 'fav' && (
            <div>
              <div className="panel mb-4 p-5">
                <h1 className="text-xl font-semibold tracking-tight">收藏的题目</h1>
                <p className="mt-1 text-sm text-dim">刷题时点「收藏」把好题存在这里，随时回看。</p>
              </div>

              {!favs && <div className="skeleton h-40 w-full" />}
              {favs && favs.length === 0 && (
                <div className="panel p-10 text-center text-sm text-dim">还没有收藏题目，刷题时点一下书签图标即可收藏。</div>
              )}

              <div className="space-y-3">
                {favs?.map((f) => (
                  <div key={f.id} className="panel p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-dim">
                      <span className="border border-line2 px-1.5 py-0.5 font-mono text-fg">{TYPE_LABEL[f.type]}</span>
                      <div className="ml-auto">
                        <button
                          onClick={() => toggleFav(f.id)}
                          className="press inline-flex items-center gap-1 border border-accent/60 px-2 py-1 text-accent transition hover:border-accent hover:text-fg"
                        >
                          <BookmarkSimple size={13} weight="fill" /> 取消收藏
                        </button>
                      </div>
                    </div>
                    <RichText text={f.stem} className="mt-2 text-sm leading-relaxed text-fg/90" />
                    {f.type === 'essay' && f.answerText && (
                      <div className="mt-2 border border-accent/30 bg-accent/5 px-3 py-2 text-xs leading-relaxed">
                        <div className="mb-1 text-accent">参考答案</div>
                        <RichText text={f.answerText} />
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-dim">
                      {f.options.map((o, i) => (
                        <span key={i} className={f.answer.includes(i) ? 'text-accent' : ''}>
                          {String.fromCharCode(65 + i)}. {o}
                        </span>
                      ))}
                    </div>
                    {f.explanation && (
                      <div className="mt-2 text-xs leading-relaxed text-dim">
                        <div className="mb-1">解析：</div>
                        <RichText text={f.explanation} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {showPwd && <ChangePassword onClose={() => setShowPwd(false)} />}
    </div>
  )
}
