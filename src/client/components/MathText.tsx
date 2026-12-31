import { Fragment, useMemo, type ReactNode } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { segmentMath, toLatex } from '../lib/mathText'

interface Props {
  text: string
  className?: string
}

/** Unicode 下标 / 上标 → 正常的 ASCII 字符（交给 <sub>/<sup> 排版，比 Unicode 小字形更清晰） */
const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5',
  '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', '₊': '+', '₋': '−',
}
const SUP_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5',
  '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−',
}
const SCRIPT_RE = /([₀₁₂₃₄₅₆₇₈₉ₙ₊₋]+)|([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g

/** 正文片段排版：把连续的下标 / 上标字符转成 <sub>/<sup>，其余原样输出 */
function renderPlain(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  SCRIPT_RE.lastIndex = 0
  while ((m = SCRIPT_RE.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) {
      const s = [...m[1]].map((c) => SUB_MAP[c] ?? c).join('')
      out.push(
        <sub key={`${keyPrefix}-sub-${m.index}`} className="chem-sub">
          {s}
        </sub>,
      )
    } else if (m[2]) {
      const s = [...m[2]].map((c) => SUP_MAP[c] ?? c).join('')
      out.push(
        <sup key={`${keyPrefix}-sup-${m.index}`} className="chem-sup">
          {s}
        </sup>,
      )
    }
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** 将中文叙述与化学公式混排：化学式上下标自动排版，显式 $...$ / $$...$$ 交由 KaTeX */
export default function MathText({ text, className = '' }: Props) {
  const parts = useMemo(
    () =>
      segmentMath(text || '').map((seg, i) => {
        if (seg.type === 'text') {
          return <Fragment key={i}>{renderPlain(seg.value, `t${i}`)}</Fragment>
        }
        try {
          const html = katex.renderToString(toLatex(seg.value), {
            throwOnError: false,
            displayMode: !!seg.display,
            strict: false,
            trust: false,
          })
          return seg.display ? (
            <div key={i} className="my-2 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
          )
        } catch {
          return <Fragment key={i}>{renderPlain(seg.value, `m${i}`)}</Fragment>
        }
      }),
    [text],
  )

  return className ? <span className={className}>{parts}</span> : <>{parts}</>
}
