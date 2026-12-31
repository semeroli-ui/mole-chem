import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, WarningCircle } from '@phosphor-icons/react'
import Logo from '../components/Logo'
import MoleculeCanvas from '../components/MoleculeCanvas'
import ThemeToggle from '../components/ThemeToggle'
import { apiPost, type User } from '../lib/api'
import { useAuth } from '../lib/auth'

const inputCls =
  'w-full border border-line2 bg-ink px-3.5 py-2.5 text-sm text-fg placeholder:text-dim/70 transition focus:border-accent focus:outline-none'

export default function Login() {
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const { setUser } = useAuth()
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!agree) {
      setError('请先阅读并勾选同意《隐私政策》与《服务条款》')
      return
    }
    setError('')
    setBusy(true)
    try {
      const res = await apiPost<{ user: User }>('/api/auth/login', { account, password, agree })
      setUser(res.user)
      const next = sp.get('next')
      const fallback = res.user.role === 'admin' ? '/admin' : '/app'
      nav(next && next.startsWith('/') && !next.startsWith('//') ? next : fallback, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink px-5 py-10">
      <div className="lab-grid lab-grid-fade absolute inset-0" aria-hidden="true" />
      <MoleculeCanvas className="pointer-events-none absolute inset-0 h-full w-full opacity-55" density={30} />

      <div className="relative w-full max-w-[420px]">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-dim transition hover:text-fg">
            <ArrowLeft size={16} /> 返回首页
          </Link>
          <ThemeToggle />
        </div>

        <div className="panel p-7 md:p-8">
          <div className="flex items-center gap-3">
            <Logo size={36} />
            <div>
              <div className="text-lg font-semibold tracking-wide">登录摩尔</div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-dim uppercase">MOLE LAB</div>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="account" className="block text-xs text-dim">
                账号（用户名或邮箱）
              </label>
              <input
                id="account"
                name="account"
                autoComplete="username"
                className={inputCls}
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="请输入用户名或邮箱"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs text-dim">
                密码
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-dim">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-[2px] h-4 w-4 shrink-0 accent-accent"
              />
              <span>
                我已阅读并同意
                <Link to="/privacy" className="mx-0.5 text-accent underline underline-offset-2 hover:text-fg">
                  《隐私政策》
                </Link>
                与
                <Link to="/terms" className="mx-0.5 text-accent underline underline-offset-2 hover:text-fg">
                  《服务条款》
                </Link>
              </span>
            </label>

            {error && (
              <div className="flex items-start gap-2 border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger-soft">
                <WarningCircle size={15} className="mt-[1px] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!agree || busy}
              className="press flex w-full items-center justify-center gap-2 bg-accent px-4 py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-line2 disabled:text-dim"
            >
              {busy ? '登录中…' : '登录'} <ArrowRight size={16} weight="bold" />
            </button>

            {!agree && (
              <p className="text-center text-[11px] text-dim">勾选同意《隐私政策》与《服务条款》后才能登录</p>
            )}
          </form>

          <div className="mt-6 border-t border-line pt-5 text-center text-xs text-dim">
            还没有账号？{' '}
            <Link to="/register" className="text-accent underline underline-offset-2 hover:text-fg">
              注册一个
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
