import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  CircleNotch,
  Eye,
  EyeSlash,
  LockKey,
  ShieldCheck,
  SignIn,
  User,
  WarningCircle,
} from '@phosphor-icons/react'
import Logo from './Logo'
import MoleculeCanvas from './MoleculeCanvas'
import MathText from './MathText'
import './login-holo.css'
import './chem-hero.css'
import { apiPost, type User as ApiUser } from '../lib/api'
import { useAuth } from '../lib/auth'

interface Overview {
  knowledgePoints: { id: number; chapter?: string }[]
  questionCount: number
}

interface Props {
  overview: Overview | null
}

const REACTIONS = [
  '2Na + 2H₂O → 2NaOH + H₂↑',
  'N₂ + 3H₂ ⇌ 2NH₃',
  'CH₃COOH ⇌ CH₃COO⁻ + H⁺',
  '2H₂O₂ —MnO₂→ 2H₂O + O₂↑',
]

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

/**
 * 落地页页首：明亮实验室（浅色默认 / 墨绿夜光暗色）场景 + 全息投影登录舞台
 * - 右侧登录框与 /login 共用 login-holo.css：悬浮玻璃卡 + 光锥 + 发光基座
 * - 未登录：直接登录（必须先勾选同意隐私政策与服务条款）或去注册
 * - 已登录：显示欢迎信息与进入题库入口
 */
export default function ChemHero({ overview }: Props) {
  const { user, setUser, logout } = useAuth()
  const nav = useNavigate()
  const accountRef = useRef<HTMLInputElement>(null)

  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // 未登录时，首屏加载 / 退出登录后光标自动落在账号框
  useEffect(() => {
    if (!user) accountRef.current?.focus({ preventScroll: true })
  }, [user])

  const chapters = overview ? new Set(overview.knowledgePoints.map((k) => k.chapter || '')).size : 0

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!agree) {
      setError('请先阅读并勾选同意《隐私政策》与《服务条款》')
      return
    }
    if (!account.trim() || !password) {
      setError('请输入账号和密码')
      return
    }
    setError('')
    setBusy(true)
    try {
      const res = await apiPost<{ user: ApiUser }>('/api/auth/login', { account, password, agree })
      setUser(res.user)
      nav(res.user.role === 'admin' ? '/admin' : '/app', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="chem-hero" aria-label="摩尔化学登录">
      {/* 动态背景：分子网络 + 气泡 + 元素符号 */}
      <div className="chem-hero-bg" aria-hidden="true">
        <div className="chem-hero-glow chem-hero-glow-a" />
        <div className="chem-hero-glow chem-hero-glow-b" />
        <MoleculeCanvas className="chem-hero-canvas" density={38} />
        <div className="chem-hero-grid" />
        <div className="chem-hero-vignette" />
      </div>

      <div className="chem-hero-inner">
        {/* 左侧文案 */}
        <div className="chem-hero-copy">
          <div className="chem-kicker">
            <span className="chem-kicker-dot" aria-hidden="true" />
            MOLE LAB · 高中化学知识点题库
          </div>
          <h1 className="chem-title">
            把每个知识点，
            <br />
            <span>配成你的答案。</span>
          </h1>
          <p className="chem-hero-sub">
            从物质的量到有机合成，按教材章节整理知识点卡片与题库：选一个知识点，逐题作答，即时看解析，错题自动收进错题本。
          </p>

          <div className="chem-stats">
            <div className="chem-stat">
              <b>{overview ? overview.knowledgePoints.length : '—'}</b>
              <span>个知识点</span>
            </div>
            <div className="chem-stat">
              <b>{overview ? overview.questionCount : '—'}</b>
              <span>道练习题</span>
            </div>
            <div className="chem-stat">
              <b>{overview ? chapters : '—'}</b>
              <span>个章节</span>
            </div>
          </div>

          <div className="chem-cta-row">
            <Link to={user ? '/app' : '/register'} className="chem-cta-primary">
              {user ? '进入题库' : '开始刷题'} <ArrowRight size={17} weight="bold" />
            </Link>
            <a href="#knowledge" className="chem-cta-ghost">
              浏览知识点 <ArrowDown size={15} weight="bold" />
            </a>
          </div>

          <div className="chem-reactions" aria-hidden="true">
            {REACTIONS.map((r) => (
              <span key={r}>
                <MathText text={r} />
              </span>
            ))}
          </div>
        </div>

        {/* 右侧：全息投影登录舞台（与 /login 共用样式） */}
        <div className="chem-holo holo-scope" role="region" aria-label="登录摩尔化学">
          <div className="holo-stage">
            <section className="holo-card" aria-labelledby="hero-title">
              <span className="holo-corner holo-corner-tl" aria-hidden="true" />
              <span className="holo-corner holo-corner-tr" aria-hidden="true" />
              <span className="holo-corner holo-corner-bl" aria-hidden="true" />
              <span className="holo-corner holo-corner-br" aria-hidden="true" />
              <div className="holo-card-clip" aria-hidden="true">
                <div className="holo-card-scan" />
              </div>

              {user ? (
                <div className="holo-card-body">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="holo-logo-wrap">
                        <Logo size={32} />
                      </div>
                      <div>
                        <div className="holo-kicker font-mono">
                          <span className="holo-kicker-dot" /> LAB ACCESS
                        </div>
                        <h2 id="hero-title" className="holo-title">
                          欢迎回来
                        </h2>
                      </div>
                    </div>
                    <span className="holo-badge font-mono">
                      <ShieldCheck size={12} weight="bold" /> MOLE
                    </span>
                  </div>

                  <div className="chem-welcome">
                    <p className="holo-desc">{user.username}，今天继续刷一个知识点吧。</p>
                    <Link to={user.role === 'admin' ? '/admin' : '/app'} className="holo-submit press">
                      进入题库 <ArrowRight size={17} weight="bold" />
                    </Link>
                    <div className="holo-foot">
                      已登录 ·{' '}
                      <button type="button" className="holo-linkbtn" onClick={() => void logout()}>
                        退出登录
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="holo-card-body">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="holo-logo-wrap">
                        <Logo size={32} />
                      </div>
                      <div>
                        <div className="holo-kicker font-mono">
                          <span className="holo-kicker-dot" /> SYSTEM LOGIN
                        </div>
                        <h2 id="hero-title" className="holo-title">
                          进入实验室
                        </h2>
                      </div>
                    </div>
                    <span className="holo-badge font-mono">
                      <ShieldCheck size={12} weight="bold" /> MOLE
                    </span>
                  </div>

                  <p className="holo-sub font-mono">MOLE LAB · 化学知识点题库</p>

                  <form className="holo-form" onSubmit={onSubmit} noValidate>
                    <div className="holo-field">
                      <label htmlFor="hero-account" className="holo-label">
                        <span>账号</span>
                        <span className="holo-label-en">ACCOUNT</span>
                      </label>
                      <div className="holo-input-wrap">
                        <User size={16} className="holo-input-icon" aria-hidden="true" />
                        <input
                          ref={accountRef}
                          id="hero-account"
                          name="account"
                          autoComplete="username"
                          className="holo-input"
                          value={account}
                          onChange={(e) => setAccount(e.target.value)}
                          placeholder="用户名或邮箱"
                        />
                      </div>
                    </div>

                    <div className="holo-field">
                      <label htmlFor="hero-password" className="holo-label">
                        <span>密码</span>
                        <span className="holo-label-en">PASSWORD</span>
                      </label>
                      <div className="holo-input-wrap">
                        <LockKey size={16} className="holo-input-icon" aria-hidden="true" />
                        <input
                          id="hero-password"
                          name="password"
                          type={showPwd ? 'text' : 'password'}
                          autoComplete="current-password"
                          className="holo-input"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="请输入密码"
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
                          <CircleNotch size={18} className="animate-spin" /> 登录中…
                        </>
                      ) : (
                        <>
                          <SignIn size={18} weight="bold" /> 登录 <ArrowRight size={16} weight="bold" />
                        </>
                      )}
                    </button>

                    {!agree && <p className="holo-hint">勾选同意《隐私政策》与《服务条款》后才能登录</p>}
                  </form>

                  <div className="holo-foot">
                    还没有账号？{' '}
                    <Link to="/register" className="holo-link">
                      立即注册
                    </Link>
                  </div>
                </div>
              )}
            </section>

            {/* 光锥 + 上升光点 */}
            <div className="holo-rays" aria-hidden="true">
              <svg className="holo-rays-svg" viewBox="0 0 320 150" preserveAspectRatio="none" fill="none">
                <defs>
                  <linearGradient id="heroRayGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="var(--holo-beam-bright)" stopOpacity="0.82" />
                    <stop offset="45%" stopColor="var(--holo-beam-bright)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="var(--holo-beam-bright)" stopOpacity="0.04" />
                  </linearGradient>
                  <linearGradient id="heroRayCore" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="var(--holo-beam-bright)" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="var(--holo-beam-bright)" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="var(--holo-beam-bright)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d="M118 150 H202 L320 0 H0 Z" fill="url(#heroRayGrad)" />
                <path d="M140 150 H180 L236 0 H84 Z" fill="url(#heroRayCore)" />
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
        </div>
      </div>

      {/* 底部信息条 */}
      <div className="chem-hero-bar">
        <div className="chb-left">
          <span className="chb-title">反应发生，从记住一个知识点开始</span>
          <span className="chb-divider" aria-hidden="true" />
          <span className="chb-desc">按高中化学知识点归类 · 逐题作答 · 即时解析</span>
        </div>
        <div className="chb-right">
          <span className="chb-stat">
            <b>{overview?.knowledgePoints?.length ?? '—'}</b> 知识点
          </span>
          <span className="chb-stat">
            <b>{overview?.questionCount ?? '—'}</b> 题
          </span>
          <a href="#knowledge" className="chb-more">
            浏览知识点 <ArrowDown size={14} weight="bold" />
          </a>
        </div>
      </div>
    </section>
  )
}
