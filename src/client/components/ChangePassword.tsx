import { useState, type FormEvent } from 'react'
import { X } from '@phosphor-icons/react'
import { apiPatch } from '../lib/api'

const inputCls =
  'w-full border border-line2 bg-ink px-3.5 py-2.5 text-sm text-fg placeholder:text-dim/70 transition focus:border-accent focus:outline-none'

export default function ChangePassword({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (next.length < 8) {
      setError('新密码至少需要 8 位')
      return
    }
    setBusy(true)
    try {
      await apiPatch('/api/auth/password', { currentPassword: current, newPassword: next })
      setOk(true)
      setCurrent('')
      setNext('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '修改失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4" role="dialog" aria-modal="true">
      <div className="panel w-full max-w-[400px] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">修改密码</h2>
          <button
            onClick={onClose}
            aria-label="关闭"
            className="text-dim transition hover:text-fg"
          >
            <X size={18} />
          </button>
        </div>

        {ok ? (
          <div className="mt-6">
            <p className="text-sm text-accent">密码已更新，下次请使用新密码登录。</p>
            <button onClick={onClose} className="press mt-5 w-full bg-accent py-2.5 text-sm font-semibold text-on-accent">
              好的
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cp-current" className="block text-xs text-dim">
                当前密码
              </label>
              <input
                id="cp-current"
                type="password"
                autoComplete="current-password"
                className={inputCls}
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cp-next" className="block text-xs text-dim">
                新密码（至少 8 位）
              </label>
              <input
                id="cp-next"
                type="password"
                autoComplete="new-password"
                className={inputCls}
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </div>
            {error && <div className="text-xs text-danger-soft">{error}</div>}
            <button
              type="submit"
              disabled={busy}
              className="press w-full bg-accent py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
            >
              {busy ? '提交中…' : '确认修改'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
