import { Fragment, useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { segmentMath, toLatex } from '../lib/mathText'

interface Props {
  text: string
  className?: string
}

/** 将中文叙述与化学公式混排：正文（含 Unicode 上下标）原样保留，显式 $...$ / $$...$$ 交由 KaTeX 排版 */
export default function MathText({ text, className = '' }: Props) {
  const parts = useMemo(
    () =>
      segmentMath(text || '').map((seg, i) => {
        if (seg.type === 'text') {
          return <Fragment key={i}>{seg.value}</Fragment>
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
          return <Fragment key={i}>{seg.value}</Fragment>
        }
      }),
    [text],
  )

  return className ? <span className={className}>{parts}</span> : <>{parts}</>
}
