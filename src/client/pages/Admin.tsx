import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowClockwise,
  Key,
  Plus,
  SignOut,
  Trash,
  UploadSimple,
  X,
} from '@phosphor-icons/react'
import Logo from '../components/Logo'
import RichText from '../components/RichText'
import MathText from '../components/MathText'
import ChangePassword from '../components/ChangePassword'
import ThemeToggle from '../components/ThemeToggle'
import { api, apiDelete, apiGet, apiPatch, apiPost } from '../lib/api'
import { useAuth } from '../lib/auth'

type Tab = 'overview' | 'users' | 'kps' | 'questions' | 'assets'

const inputCls =
  'w-full border border-line2 bg-ink px-3 py-2 text-sm text-fg placeholder:text-dim/70 transition focus:border-accent focus:outline-none'
const btnSm =
  'press inline-flex items-center gap-1 border border-line2 px-3 py-1.5 text-xs text-fg/85 transition hover:border-accent/60 hover:text-accent'
const btnPrimary =
  'press inline-flex items-center gap-1.5 bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60'

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-10"
      role="dialog"
      aria-modal="true"
    >
      <div className="panel w-full max-w-lg p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="关闭" className="text-dim transition hover:text-fg">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------------- 概览 ---------------- */
function OverviewTab() {
  const [data, setData] = useState<Record<string, number> | null>(null)
  useEffect(() => {
    apiGet<Record<string, number>>('/api/admin/overview').then(setData).catch(() => setData(null))
  }, [])
  const cards: { key: string; label: string }[] = [
    { key: 'users', label: '注册用户' },
    { key: 'knowledgePoints', label: '知识点' },
    { key: 'questions', label: '题目' },
    { key: 'practiceLogs', label: '作答记录' },
    { key: 'assets', label: 'R2 资源' },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {cards.map((c) => (
        <div key={c.key} className="panel p-5">
          <div className="font-mono text-2xl text-fg">{data ? data[c.key] ?? 0 : '—'}</div>
          <div className="mt-1 text-xs text-dim">{c.label}</div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- 用户管理 ---------------- */
interface AdminUser {
  id: number
  username: string
  email: string
  role: string
  status: string
  agreedTerms: boolean
  agreedAt: string | null
  createdAt: string
  lastLoginAt: string | null
}

function fmtTime(s?: string | null) {
  if (!s) return '—'
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function UsersTab() {
  const { user: me } = useAuth()
  const [items, setItems] = useState<AdminUser[] | null>(null)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null)
  const [newPwd, setNewPwd] = useState('')

  const load = useCallback(async (query = '') => {
    try {
      const r = await apiGet<{ items: AdminUser[] }>(`/api/admin/users${query ? `?q=${encodeURIComponent(query)}` : ''}`)
      setItems(r.items)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '加载失败')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function toggleStatus(u: AdminUser) {
    try {
      await apiPatch(`/api/admin/users/${u.id}/status`, { status: u.status === 'active' ? 'disabled' : 'active' })
      void load(q)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '操作失败')
    }
  }

  async function removeUser(u: AdminUser) {
    if (!window.confirm(`确定删除用户「${u.username}」及其作答记录吗？`)) return
    try {
      await apiDelete(`/api/admin/users/${u.id}`)
      void load(q)
      setMsg(`已删除用户 ${u.username}`)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '删除失败')
    }
  }

  async function submitReset() {
    if (!resetTarget) return
    try {
      await apiPost(`/api/admin/users/${resetTarget.id}/password`, { newPassword: newPwd })
      setMsg(`已重置 ${resetTarget.username} 的密码`)
      setResetTarget(null)
      setNewPwd('')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '重置失败')
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          className={`${inputCls} max-w-[280px]`}
          placeholder="按用户名或邮箱搜索"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(q)}
        />
        <button onClick={() => load(q)} className={btnSm}>
          搜索
        </button>
        <button onClick={() => load(q)} className={btnSm}>
          <ArrowClockwise size={14} /> 刷新
        </button>
        {msg && <span className="text-xs text-accent">{msg}</span>}
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] text-dim">
              <th className="px-4 py-3 font-normal">ID</th>
              <th className="px-4 py-3 font-normal">用户名</th>
              <th className="px-4 py-3 font-normal">邮箱</th>
              <th className="px-4 py-3 font-normal">角色</th>
              <th className="px-4 py-3 font-normal">状态</th>
              <th className="px-4 py-3 font-normal">同意条款</th>
              <th className="px-4 py-3 font-normal">注册时间</th>
              <th className="px-4 py-3 font-normal">最近登录</th>
              <th className="px-4 py-3 font-normal">操作</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-mono text-xs text-dim">{u.id}</td>
                <td className="px-4 py-3">
                  {u.username}
                  {u.id === me?.id && <span className="ml-1.5 text-[10px] text-accent">（我）</span>}
                </td>
                <td className="px-4 py-3 text-xs text-fg/80">{u.email}</td>
                <td className="px-4 py-3 text-xs">{u.role === 'admin' ? '管理员' : '学生'}</td>
                <td className="px-4 py-3 text-xs">
                  <span className={u.status === 'active' ? 'text-accent' : 'text-danger-soft'}>
                    {u.status === 'active' ? '正常' : '已停用'}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-dim">{fmtTime(u.agreedAt)}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-dim">{fmtTime(u.createdAt)}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-dim">{fmtTime(u.lastLoginAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => {
                        setResetTarget(u)
                        setNewPwd('')
                      }}
                      className={btnSm}
                    >
                      <Key size={13} /> 重置密码
                    </button>
                    {u.id !== me?.id && (
                      <>
                        <button onClick={() => toggleStatus(u)} className={btnSm}>
                          {u.status === 'active' ? '停用' : '启用'}
                        </button>
                        {u.role !== 'admin' && (
                          <button onClick={() => removeUser(u)} className={`${btnSm} hover:border-danger/60 hover:text-danger-soft`}>
                            <Trash size={13} /> 删除
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {items && items.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-dim">
                  没有找到用户
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {!items && <div className="skeleton h-40 w-full" />}
      </div>

      {resetTarget && (
        <Modal title={`重置 ${resetTarget.username} 的密码`} onClose={() => setResetTarget(null)}>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reset-pwd" className="block text-xs text-dim">
                新密码（至少 8 位）
              </label>
              <input
                id="reset-pwd"
                type="text"
                className={inputCls}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="输入新密码"
              />
            </div>
            <button onClick={submitReset} className={btnPrimary}>
              确认重置
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- 知识点管理 ---------------- */
interface AdminKp {
  id: number
  name: string
  chapter: string
  summary: string
  formula: string
  sortOrder: number
  questionCount: number
}

function KpsTab() {
  const [items, setItems] = useState<AdminKp[] | null>(null)
  const [editing, setEditing] = useState<AdminKp | 'new' | null>(null)
  const [form, setForm] = useState({ name: '', chapter: '', summary: '', formula: '', sortOrder: 0 })
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    try {
      const r = await apiGet<{ items: AdminKp[] }>('/api/admin/knowledge-points')
      setItems(r.items)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '加载失败')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function openEdit(k: AdminKp | 'new') {
    setEditing(k)
    if (k === 'new') setForm({ name: '', chapter: '', summary: '', formula: '', sortOrder: (items?.length ?? 0) + 1 })
    else setForm({ name: k.name, chapter: k.chapter, summary: k.summary, formula: k.formula, sortOrder: k.sortOrder })
  }

  async function save() {
    if (!form.name.trim() || !form.chapter.trim()) {
      setMsg('名称和章节不能为空')
      return
    }
    try {
      if (editing === 'new') await apiPost('/api/admin/knowledge-points', form)
      else if (editing) await apiPatch(`/api/admin/knowledge-points/${editing.id}`, form)
      setEditing(null)
      setMsg('')
      void load()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '保存失败')
    }
  }

  async function remove(k: AdminKp) {
    if (!window.confirm(`确定删除知识点「${k.name}」吗？`)) return
    try {
      await apiDelete(`/api/admin/knowledge-points/${k.id}`)
      void load()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '删除失败')
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <button onClick={() => openEdit('new')} className={btnPrimary}>
          <Plus size={15} weight="bold" /> 新增知识点
        </button>
        {msg && <span className="text-xs text-danger-soft">{msg}</span>}
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] text-dim">
              <th className="px-4 py-3 font-normal">排序</th>
              <th className="px-4 py-3 font-normal">名称</th>
              <th className="px-4 py-3 font-normal">章节</th>
              <th className="px-4 py-3 font-normal">核心公式</th>
              <th className="px-4 py-3 font-normal">题目数</th>
              <th className="px-4 py-3 font-normal">操作</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((k) => (
              <tr key={k.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-mono text-xs text-dim">{k.sortOrder}</td>
                <td className="px-4 py-3">{k.name}</td>
                <td className="px-4 py-3 text-xs text-dim">{k.chapter}</td>
                <td className="max-w-[260px] overflow-hidden text-ellipsis whitespace-nowrap px-4 py-3 text-xs text-accent/85">
                  <MathText text={k.formula} />
                </td>
                <td className="px-4 py-3 font-mono text-xs">{k.questionCount}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(k)} className={btnSm}>
                      编辑
                    </button>
                    <button onClick={() => remove(k)} className={`${btnSm} hover:border-danger/60 hover:text-danger-soft`}>
                      <Trash size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-dim">
                  还没有知识点
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {!items && <div className="skeleton h-40 w-full" />}
      </div>

      {editing && (
        <Modal title={editing === 'new' ? '新增知识点' : '编辑知识点'} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-dim">名称</label>
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">章节</label>
                <input
                  className={inputCls}
                  value={form.chapter}
                  onChange={(e) => setForm({ ...form, chapter: e.target.value })}
                  placeholder="如：化学计量"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">排序（数字越小越靠前）</label>
                <input
                  type="number"
                  className={inputCls}
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-dim">要点摘要</label>
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-dim">核心公式</label>
              <input
                className={`${inputCls} font-mono`}
                value={form.formula}
                onChange={(e) => setForm({ ...form, formula: e.target.value })}
                placeholder="如：n = m / M"
              />
            </div>
            <button onClick={save} className={btnPrimary}>
              保存
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- 题库管理 ---------------- */
interface AdminQ {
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
  createdAt?: string
}

const TYPE_LABEL: Record<string, string> = { single: '单选', multiple: '多选', judge: '判断', essay: '解答' }

function QuestionsTab() {
  const [items, setItems] = useState<AdminQ[] | null>(null)
  const [kps, setKps] = useState<AdminKp[]>([])
  const [filterKp, setFilterKp] = useState('')
  const [msg, setMsg] = useState('')
  const [editing, setEditing] = useState<AdminQ | 'new' | null>(null)
  const [form, setForm] = useState<{
    kpId: number | ''
    type: 'single' | 'multiple' | 'judge' | 'essay'
    stem: string
    options: string[]
    answer: number[]
    answerText: string
    explanation: string
    difficulty: number
    source: string
  }>({ kpId: '', type: 'single', stem: '', options: ['', '', '', ''], answer: [], answerText: '', explanation: '', difficulty: 2, source: '原创' })

  const load = useCallback(async (kp = '') => {
    try {
      const [rq, rk] = await Promise.all([
        apiGet<{ items: AdminQ[] }>(`/api/admin/questions${kp ? `?kp=${kp}` : ''}`),
        apiGet<{ items: AdminKp[] }>('/api/admin/knowledge-points'),
      ])
      setItems(rq.items)
      setKps(rk.items)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '加载失败')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const kpName = useMemo(() => {
    const m = new Map<number, string>()
    for (const k of kps) m.set(k.id, k.name)
    return m
  }, [kps])

  function openNew() {
    setEditing('new')
    setForm({
      kpId: kps[0]?.id ?? '',
      type: 'single',
      stem: '',
      options: ['', '', '', ''],
      answer: [],
      answerText: '',
      explanation: '',
      difficulty: 2,
      source: '原创',
    })
  }

  function openEdit(q: AdminQ) {
    setEditing(q)
    setForm({
      kpId: q.kpId,
      type: q.type,
      stem: q.stem,
      options: [...q.options],
      answer: [...q.answer],
      answerText: q.answerText ?? '',
      explanation: q.explanation,
      difficulty: q.difficulty,
      source: q.source || '题库整理',
    })
  }

  function changeType(t: 'single' | 'multiple' | 'judge' | 'essay') {
    if (t === 'essay') setForm((f) => ({ ...f, type: t, options: [], answer: [] }))
    else if (t === 'judge') setForm((f) => ({ ...f, type: t, options: ['正确', '错误'], answer: [] }))
    else setForm((f) => ({ ...f, type: t, answer: [] }))
  }

  async function save() {
    // 解答题：参考答案走 answer 字段（字符串），选项置空
    const body =
      form.type === 'essay'
        ? { ...form, kpId: Number(form.kpId), options: [], answer: form.answerText }
        : { ...form, kpId: Number(form.kpId), answerText: undefined }
    if (!body.kpId) {
      setMsg('请选择所属知识点')
      return
    }
    try {
      if (editing === 'new') await apiPost('/api/admin/questions', body)
      else if (editing) await apiPatch(`/api/admin/questions/${editing.id}`, body)
      setEditing(null)
      setMsg('')
      void load(filterKp)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '保存失败')
    }
  }

  async function remove(q: AdminQ) {
    if (!window.confirm('确定删除这道题吗？')) return
    try {
      await apiDelete(`/api/admin/questions/${q.id}`)
      void load(filterKp)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '删除失败')
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          className={`${inputCls} max-w-[220px]`}
          value={filterKp}
          onChange={(e) => {
            setFilterKp(e.target.value)
            void load(e.target.value)
          }}
        >
          <option value="">全部知识点</option>
          {kps.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <button onClick={openNew} className={btnPrimary} disabled={kps.length === 0}>
          <Plus size={15} weight="bold" /> 新增题目
        </button>
        {msg && <span className="text-xs text-danger-soft">{msg}</span>}
      </div>

      <div className="space-y-2.5">
        {items?.map((q) => (
          <div key={q.id} className="panel p-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-dim">
              <span className="border border-line2 px-1.5 py-0.5 font-mono text-fg">{TYPE_LABEL[q.type]}</span>
              <span className="border border-line2 px-1.5 py-0.5">{kpName.get(q.kpId) ?? `知识点 ${q.kpId}`}</span>
              <span className="font-mono">#{q.id}</span>
              <span>难度 {q.difficulty}</span>
              <span className="border border-accent/40 bg-accent/5 px-1.5 py-0.5 text-accent">
                来源：{q.source || '题库整理'}
              </span>
              <div className="ml-auto flex gap-1.5">
                <button onClick={() => openEdit(q)} className={btnSm}>
                  编辑
                </button>
                <button onClick={() => remove(q)} className={`${btnSm} hover:border-danger/60 hover:text-danger-soft`}>
                  <Trash size={13} />
                </button>
              </div>
            </div>
            <RichText text={q.stem} className="mt-2 text-sm text-fg/90" />
            {q.type === 'essay' && q.answerText && (
              <div className="mt-2 border border-accent/30 bg-accent/5 px-3 py-2 text-xs leading-relaxed">
                <div className="mb-1 text-accent">参考答案</div>
                <RichText text={q.answerText} />
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-dim">
              {q.options.map((o, i) => (
                <span key={i} className={q.answer.includes(i) ? 'text-accent' : ''}>
                  {String.fromCharCode(65 + i)}.{' '}
                  {o.trimStart().startsWith('![') ? <RichText text={o} /> : <MathText text={o} />}
                </span>
              ))}
            </div>
            {q.explanation && (
              <div className="mt-2 text-xs leading-relaxed text-dim">
                <div className="mb-1">解析：</div>
                <RichText text={q.explanation} />
              </div>
            )}
          </div>
        ))}
        {items && items.length === 0 && (
          <div className="panel p-10 text-center text-sm text-dim">该筛选下还没有题目</div>
        )}
        {!items && <div className="skeleton h-40 w-full" />}
      </div>

      {editing && (
        <Modal title={editing === 'new' ? '新增题目' : '编辑题目'} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">所属知识点</label>
                <select
                  className={inputCls}
                  value={form.kpId}
                  onChange={(e) => setForm({ ...form, kpId: Number(e.target.value) })}
                >
                  {kps.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">题型</label>
                <select
                  className={inputCls}
                  value={form.type}
                  onChange={(e) => changeType(e.target.value as 'single' | 'multiple' | 'judge' | 'essay')}
                >
                  <option value="single">单选题</option>
                  <option value="multiple">多选题</option>
                  <option value="judge">判断题</option>
                  <option value="essay">解答题</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-dim">题干</label>
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.stem}
                onChange={(e) => setForm({ ...form, stem: e.target.value })}
              />
            </div>

            {form.type === 'essay' ? (
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">参考答案（解答题展示给学生核对，支持多行、公式与配图）</label>
                <textarea
                  className={`${inputCls} min-h-[110px]`}
                  value={form.answerText}
                  onChange={(e) => setForm({ ...form, answerText: e.target.value })}
                />
              </div>
            ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs text-dim">选项（勾选正确答案）</label>
                {form.type !== 'judge' && (
                  <button
                    onClick={() => setForm({ ...form, options: [...form.options, ''] })}
                    className="text-xs text-accent hover:underline"
                  >
                    + 添加选项
                  </button>
                )}
              </div>
              {form.type === 'judge' ? (
                <div className="flex gap-2">
                  {['正确', '错误'].map((o, i) => (
                    <label key={i} className="flex flex-1 cursor-pointer items-center gap-2 border border-line2 px-3 py-2 text-sm">
                      <input
                        type="radio"
                        name="judge-ans"
                        checked={form.answer[0] === i}
                        onChange={() => setForm({ ...form, answer: [i] })}
                        className="accent-accent"
                      />
                      {o}
                    </label>
                  ))}
                </div>
              ) : (
                form.options.map((o, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type={form.type === 'multiple' ? 'checkbox' : 'radio'}
                      name="ans"
                      checked={form.answer.includes(i)}
                      onChange={() => {
                        if (form.type === 'multiple') {
                          setForm({
                            ...form,
                            answer: form.answer.includes(i) ? form.answer.filter((x) => x !== i) : [...form.answer, i],
                          })
                        } else {
                          setForm({ ...form, answer: [i] })
                        }
                      }}
                      className="h-4 w-4 shrink-0 accent-accent"
                    />
                    <span className="font-mono text-xs text-dim">{String.fromCharCode(65 + i)}</span>
                    <input
                      className={inputCls}
                      value={o}
                      onChange={(e) => {
                        const next = [...form.options]
                        next[i] = e.target.value
                        setForm({ ...form, options: next })
                      }}
                    />
                    {form.options.length > 2 && (
                      <button
                        onClick={() => {
                          const next = form.options.filter((_, idx) => idx !== i)
                          setForm({
                            ...form,
                            options: next,
                            answer: form.answer.filter((a) => a !== i).map((a) => (a > i ? a - 1 : a)),
                          })
                        }}
                        aria-label="删除选项"
                        className="text-dim hover:text-danger-soft"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">难度（1-3）</label>
                <select
                  className={inputCls}
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })}
                >
                  <option value={1}>1 简单</option>
                  <option value={2}>2 中等</option>
                  <option value={3}>3 较难</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-dim">题目来源</label>
                <input
                  className={inputCls}
                  list="question-sources"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="如：原创 / 2026年高考真题 / 2026年高考模拟"
                />
                <datalist id="question-sources">
                  <option value="原创" />
                  <option value="题库整理" />
                  <option value="2026年高考真题" />
                  <option value="2026年高考模拟" />
                </datalist>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-dim">解析</label>
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.explanation}
                onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              />
              <p className="text-[11px] text-dim">
                支持化学式与方程式（用 ₂ ₃ ⁺ ⁻ 等 Unicode 上下标，或用 $...$ 输入 LaTeX 公式）与配图 ![...](/api/files/...)
              </p>
            </div>

            <button onClick={save} className={btnPrimary}>
              保存
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- 资源管理（R2） ---------------- */
interface Asset {
  id: number
  key: string
  name: string
  mime: string
  size: number
  createdAt: string
  url: string
}

function AssetsTab() {
  const [items, setItems] = useState<Asset[] | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await apiGet<{ items: Asset[] }>('/api/admin/assets')
      setItems(r.items)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '加载失败')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function upload(file: File) {
    setBusy(true)
    setMsg('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      await api('/api/admin/assets', { method: 'POST', body: fd })
      setMsg(`已上传 ${file.name}`)
      void load()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '上传失败')
    } finally {
      setBusy(false)
    }
  }

  async function remove(a: Asset) {
    if (!window.confirm(`确定删除资源「${a.name}」吗？`)) return
    try {
      await apiDelete(`/api/admin/assets/${a.id}`)
      void load()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '删除失败')
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className={`${btnPrimary} cursor-pointer ${busy ? 'opacity-60' : ''}`}>
          <UploadSimple size={15} weight="bold" />
          {busy ? '上传中…' : '上传图片（≤5MB）'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void upload(f)
              e.target.value = ''
            }}
          />
        </label>
        {msg && <span className="text-xs text-accent">{msg}</span>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items?.map((a) => (
          <div key={a.id} className="panel overflow-hidden">
            <div className="flex h-32 items-center justify-center bg-ink">
              <img src={a.url} alt={a.name} className="h-full w-full object-contain" loading="lazy" />
            </div>
            <div className="p-3">
              <div className="truncate text-xs text-fg/85">{a.name}</div>
              <div className="mt-1 font-mono text-[10px] text-dim">{(a.size / 1024).toFixed(1)} KB</div>
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${window.location.origin}${a.url}`)
                    setMsg('已复制图片地址')
                  }}
                  className={btnSm}
                >
                  复制地址
                </button>
                <button onClick={() => remove(a)} className={`${btnSm} hover:border-danger/60 hover:text-danger-soft`}>
                  <Trash size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items && items.length === 0 && (
        <div className="panel p-10 text-center text-sm text-dim">还没有上传任何图片</div>
      )}
      {!items && <div className="skeleton h-40 w-full" />}
    </div>
  )
}

/* ---------------- 页面外壳 ---------------- */
const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: '概览' },
  { key: 'users', label: '用户' },
  { key: 'kps', label: '知识点' },
  { key: 'questions', label: '题库' },
  { key: 'assets', label: '资源' },
]

export default function Admin() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [tab, setTab] = useState<Tab>('overview')
  const [showPwd, setShowPwd] = useState(false)

  async function onLogout() {
    await logout()
    nav('/')
  }

  return (
    <div className="min-h-[100dvh] bg-ink text-fg">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={26} />
            <span className="text-sm font-semibold tracking-wide">摩尔 · 管理后台</span>
          </Link>
          <div className="flex items-center gap-3 text-sm sm:gap-4">
            <ThemeToggle />
            <Link to="/app" className="hidden text-dim transition hover:text-fg sm:inline">
              题库
            </Link>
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

      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`press border px-4 py-2 text-sm transition ${
                tab === t.key
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-line2 text-fg/80 hover:border-accent/50 hover:text-fg'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && <OverviewTab />}
        {tab === 'users' && <UsersTab />}
        {tab === 'kps' && <KpsTab />}
        {tab === 'questions' && <QuestionsTab />}
        {tab === 'assets' && <AssetsTab />}
      </div>

      {showPwd && <ChangePassword onClose={() => setShowPwd(false)} />}
    </div>
  )
}
