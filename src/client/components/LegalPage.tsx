import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from '@phosphor-icons/react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

export default function LegalPage({
  title,
  subtitle,
  updatedAt,
  children,
}: {
  title: string
  subtitle: string
  updatedAt: string
  children: ReactNode
}) {
  return (
    <div className="min-h-[100dvh] bg-ink text-fg">
      <div className="border-b border-line bg-ink/85">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={28} />
            <span className="text-sm font-semibold tracking-wide">摩尔 · 化学知识点题库</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-dim transition hover:text-fg">
              <ArrowLeft size={15} /> 返回首页
            </Link>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-5 py-12 md:py-16">
        <div className="font-mono text-[11px] tracking-[0.22em] text-accent uppercase">LEGAL</div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-dim">{subtitle}</p>
        <p className="mt-1 font-mono text-xs text-dim">最近更新：{updatedAt}</p>

        <article className="legal-body mt-10 space-y-8 border-t border-line pt-10 text-sm leading-relaxed text-fg/85 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-fg [&_li]:mt-1 [&_li]:text-fg/80 [&_p]:mt-2 [&_p]:text-fg/80 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </article>

        <div className="mt-16 flex flex-wrap gap-6 border-t border-line pt-6 text-xs text-dim">
          <Link to="/privacy" className="hover:text-accent">
            隐私政策
          </Link>
          <Link to="/terms" className="hover:text-accent">
            服务条款
          </Link>
          <Link to="/" className="hover:text-accent">
            返回首页
          </Link>
        </div>
      </main>
    </div>
  )
}
