import { useState, type CSSProperties, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, LockKey, User, WarningCircle } from '@phosphor-icons/react'
import Logo from './Logo'
import MoleculeCanvas from './MoleculeCanvas'
import MathText from './MathText'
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

/**
 * 落地页页首：化学实验室氛围画布（分子键网络 / 气泡 / 元素符号） + 可用的玻璃态登录卡
 * - 未登录：直接登录（必须先勾选同意隐私政策与服务条款）或去注册
 * - 已登录：显示欢迎信息与进入题库入口
 */
export default function ChemHero({ overview }: Props) {
  const { user, setUser, logout } = useAuth()
  const nav = useNavigate()

  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
        <MoleculeCanvas className="chem-hero-canvas" accent="#b6f03c" density={38} />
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
          <p className="chem-sub">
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

        {/* 右侧登录卡片 */}
        <div className="chem-auth-card" role="region" aria-label="登录摩尔化学">
          <span className="cac-corner cac-corner-tl" aria-hidden="true" />
          <span className="cac-corner cac-corner-tr" aria-hidden="true" />
          <span className="cac-corner cac-corner-bl" aria-hidden="true" />
          <span className="cac-corner cac-corner-br" aria-hidden="true" />

          {user ? (
            <div className="cac-body">
              <div className="cac-brand cac-stagger" style={{ '--i': 0 } as CSSProperties}>
                <Logo size={22} />
                <span>摩尔 · 化学知识点题库</span>
              </div>
              <h2 className="cac-title cac-stagger" style={{ '--i': 1 } as CSSProperties}>
                欢迎回来
              </h2>
              <p className="cac-desc cac-stagger" style={{ '--i': 2 } as CSSProperties}>
                {user.username}，今天继续刷一个知识点吧。
              </p>
              <Link
                to={user.role === 'admin' ? '/admin' : '/app'}
                className="cac-submit cac-stagger cac-entered"
                style={{ '--i': 3 } as CSSProperties}
              >
                进入题库 <ArrowRight size={17} weight="bold" />
              </Link>
              <div className="cac-foot cac-stagger" style={{ '--i': 4 } as CSSProperties}>
                <button type="button" className="cac-link-btn" onClick={() => void logout()}>
                  退出登录
                </button>
              </div>
            </div>
          ) : (
            <form className="cac-body" onSubmit={onSubmit} noValidate>
              <div className="cac-brand cac-stagger" style={{ '--i': 0 } as CSSProperties}>
                <Logo size={22} />
                <span>摩尔 · 化学知识点题库</span>
              </div>
              <h2 className="cac-title cac-stagger" style={{ '--i': 1 } as CSSProperties}>
                进入实验室
              </h2>
              <p className="cac-desc cac-stagger" style={{ '--i': 2 } as CSSProperties}>
                登录后继续刷题、查看错题本与掌握度
              </p>

              <div className="cac-field cac-stagger" style={{ '--i': 2 } as CSSProperties}>
                <label htmlFor="hero-account" className="sr-only">
                  账号（用户名或邮箱）
                </label>
                <User size={17} weight="light" className="cac-icon" />
                <input
                  id="hero-account"
                  name="account"
                  autoComplete="username"
                  className="cac-input"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="用户名或邮箱"
                />
              </div>

              <div className="cac-field cac-stagger" style={{ '--i': 3 } as CSSProperties}>
                <label htmlFor="hero-password" className="sr-only">
                  密码
                </label>
                <LockKey size={17} weight="light" className="cac-icon" />
                <input
                  id="hero-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className="cac-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="密码"
                />
              </div>

              <label className="cac-agree cac-stagger" style={{ '--i': 4 } as CSSProperties}>
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="cac-checkbox"
                />
                <span>
                  我已阅读并同意
                  <Link to="/privacy" className="cac-terms" onClick={(e) => e.stopPropagation()}>
                    《隐私政策》
                  </Link>
                  与
                  <Link to="/terms" className="cac-terms" onClick={(e) => e.stopPropagation()}>
                    《服务条款》
                  </Link>
                </span>
              </label>

              {error && (
                <div className="cac-error" role="alert">
                  <WarningCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!agree || busy}
                className="cac-submit cac-stagger"
                style={{ '--i': 5 } as CSSProperties}
              >
                <span className="cac-submit-sheen" aria-hidden="true" />
                {busy ? '登录中…' : '登录'}
              </button>

              {!agree && <p className="cac-hint">勾选同意《隐私政策》与《服务条款》后才能登录</p>}

              <div className="cac-foot cac-stagger" style={{ '--i': 6 } as CSSProperties}>
                还没有账号？{' '}
                <Link to="/register" className="cac-link">
                  立即注册
                </Link>
              </div>
            </form>
          )}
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
