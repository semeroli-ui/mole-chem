import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CircleNotch,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  LockKey,
  ShieldCheck,
  User,
  UserPlus,
  WarningCircle,
} from '@phosphor-icons/react'
import Logo from '../components/Logo'
import MoleculeCanvas from '../components/MoleculeCanvas'
import ThemeToggle from '../components/ThemeToggle'
import { apiPost, type User as UserInfo } from '../lib/api'
import { useAuth } from '../lib/auth'
import '../components/login-holo.css'

/* 光锥中上升的光点：位置、延迟、时长、尺寸 */
const PARTICLES: { left: string; delay: string; duration: string; size: number }[] = [
  { left: '38%', delay: '0s', duration: '4.6s', size: 4 },
  { left: '44%', delay: '0.9s', duration: '5.2s', size: 3 },
  { left: '50%', delay: '1.8s', duration: '4.2s', size: 5 },
  { left: '55%', delay: '2.6s', duration: '5.4s', size: 3 },
  { left: '61%', delay: '3.4s', duration: '4.8s', size: 4 },
  { left: '47%', delay: '4.1s', duration: '5.6s', size: 3 },
  { left: '57%', delay: '2.1s', duration: '5s', size: 3 },
]

export default function Register() {
  const nav = useNavigate()
  const { setUser } = useAuth()
  const usernameRef = useRef<HTMLInputElement>(null)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // 进入页面后光标直接落在「用户名」上，减少一次点击
  useEffect(() => {
    usernameRef.current?.focus({ preventScroll: true })
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!agree) {
      setError('请先阅读并勾选同意《隐私政策》与《服务条款》')
      return
    }
    if (password.length < 8) {
      setError('密码至少需要 8 位')
      return
    }
    setError('')
    setBusy(true)
    try {
      const res = await apiPost<{ user: UserInfo }>('/api/auth/register', { username, email, password, agree })
      setUser(res.user)
      nav('/app', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="holo-page holo-scope flex min-h-[100dvh] flex-col">
      {/* 背景：网格 + 分子画布 + 极光光斑 + 地面光晕 */}
      <div className="holo-bg" aria-hidden="true">
        <div className="holo-grid" />
        <MoleculeCanvas className="pointer-events-none absolute inset-0 h-full w-full opacity-30" density={22} />
        <div className="holo-aurora holo-aurora-a" />
        <div className="holo-aurora holo-aurora-b" />
        <div className="holo-floor" />
      </div>

      {/* 顶栏 */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-4 md:px-8">
        <Link to="/" className="holo-back">
          <ArrowLeft size={15} weight="bold" /> 返回首页
        </Link>
        <div className="flex items-center gap-3">
          <span className="holo-chip font-mono hidden sm:inline-flex">CREATE ACCOUNT</span>
          <ThemeToggle />
        </div>
      </header>

      {/* 全息舞台 */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-6 pt-2">
        <div className="holo-stage">
          <section className="holo-card" aria-labelledby="register-title">
            <span className="holo-corner holo-corner-tl" aria-hidden="true" />
            <span className="holo-corner holo-corner-tr" aria-hidden="true" />
            <span className="holo-corner holo-corner-bl" aria-hidden="true" />
            <span className="holo-corner holo-corner-br" aria-hidden="true" />
            <div className="holo-card-clip" aria-hidden="true">
              <div className="holo-card-scan" />
            </div>

            <div className="holo-card-body">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="holo-logo-wrap">
                    <Logo size={34} />
                  </div>
                  <div>
                    <div className="holo-kicker font-mono">
                      <span className="holo-kicker-dot" /> CREATE ACCOUNT
                    </div>
                    <h1 id="register-title" className="holo-title">
                      注册摩尔账号
                    </h1>
                  </div>
                </div>
                <span className="holo-badge font-mono">
                  <ShieldCheck size={12} weight="bold" /> MOLE
                </span>
              </div>

              <p className="holo-sub font-mono">MOLE LAB · 化学知识点题库</p>

              <form onSubmit={onSubmit} className="holo-form" noValidate>
                <div className="holo-field">
                  <label htmlFor="reg-username" className="holo-label">
                    <span>用户名（3-20 位字母、数字或下划线）</span>
                    <span className="holo-label-en">USERNAME</span>
                  </label>
                  <div className="holo-input-wrap">
                    <User size={16} className="holo-input-icon" aria-hidden="true" />
                    <input
                      ref={usernameRef}
                      id="reg-username"
                      name="username"
                      autoComplete="username"
                      className="holo-input"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="例如 wanglaoshi"
                    />
                  </div>
                </div>

                <div className="holo-field">
                  <label htmlFor="reg-email" className="holo-label">
                    <span>邮箱</span>
                    <span className="holo-label-en">EMAIL</span>
                  </label>
                  <div className="holo-input-wrap">
                    <EnvelopeSimple size={16} className="holo-input-icon" aria-hidden="true" />
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="holo-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div className="holo-field">
                  <label htmlFor="reg-password" className="holo-label">
                    <span>密码（至少 8 位）</span>
                    <span className="holo-label-en">PASSWORD</span>
                  </label>
                  <div className="holo-input-wrap">
                    <LockKey size={16} className="holo-input-icon" aria-hidden="true" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="holo-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请设置密码"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="holo-eye"
                      aria-label={showPwd ? '隐藏密码' : '显示密码'}
                      title={showPwd ? '隐藏密码' : '显示密码'}
                    >
                      {showPwd ? <EyeSlash size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <label className="holo-agree">
                  <input
                    type="checkbox"
                    className="holo-check"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <span>
                    我已阅读并同意
                    <Link to="/privacy" className="holo-link mx-0.5">
                      《隐私政策》
                    </Link>
                    与
                    <Link to="/terms" className="holo-link mx-0.5">
                      《服务条款》
                    </Link>
                  </span>
                </label>

                {error && (
                  <div className="holo-error" role="alert">
                    <WarningCircle size={15} className="mt-[2px] shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={!agree || busy} className="holo-submit press">
                  {busy ? (
                    <>
                      <CircleNotch size={18} className="animate-spin" /> 注册中…
                    </>
                  ) : (
                    <>
                      <UserPlus size={18} weight="bold" /> 注册并进入题库 <ArrowRight size={16} weight="bold" />
                    </>
                  )}
                </button>

                {!agree && <p className="holo-hint">勾选同意《隐私政策》与《服务条款》后才能注册</p>}
              </form>

              <div className="holo-foot">
                已有账号？{' '}
                <Link to="/login" className="holo-link">
                  去登录
                </Link>
              </div>
            </div>
          </section>

          {/* 光锥 + 上升光点 */}
          <div className="holo-rays" aria-hidden="true">
            <svg className="holo-rays-svg" viewBox="0 0 320 150" preserveAspectRatio="none" fill="none">
              <defs>
                <linearGradient id="regRayGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="var(--holo-beam-bright)" stopOpacity="0.82" />
                  <stop offset="45%" stopColor="var(--holo-beam-bright)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--holo-beam-bright)" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="regRayCore" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="var(--holo-beam-bright)" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="var(--holo-beam-bright)" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="var(--holo-beam-bright)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d="M118 150 H202 L320 0 H0 Z" fill="url(#regRayGrad)" />
              <path d="M140 150 H180 L236 0 H84 Z" fill="url(#regRayCore)" />
            </svg>
            {PARTICLES.map((p, i) => (
              <span
                key={i}
                className="holo-particle"
                style={{
                  left: p.left,
                  width: p.size,
                  height: p.size,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
              />
            ))}
          </div>

          {/* 发光投影基座 */}
          <div className="holo-emitter" aria-hidden="true">
            <div className="holo-emitter-halo" />
            <div className="holo-emitter-disc">
              <div className="holo-emitter-ring" />
              <div className="holo-emitter-core" />
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-5 pb-5 text-center">
        <p className="holo-note font-mono">© 2026 MOLE LAB · 化学知识点题库 · 仅限授权用户访问</p>
      </footer>
    </div>
  )
}
