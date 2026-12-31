import { Moon, Sun } from '@phosphor-icons/react'
import { useTheme } from '../lib/theme'

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? '切换到浅色主题' : '切换到暗黑主题'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`press inline-flex h-8 w-8 items-center justify-center border border-line2 text-dim transition hover:border-accent/60 hover:text-accent ${className}`}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
