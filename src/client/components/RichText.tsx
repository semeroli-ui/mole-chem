import MathText from './MathText'

type Block = { type: 'text'; value: string } | { type: 'img'; src: string; alt: string }

interface Props {
  text: string
  compact?: boolean
  className?: string
}

const IMG_RE = /^!\[([^\]]*)\]\(([^)]+)\)\s*$/

function safeUrl(url: string): string {
  const u = url.trim()
  if (u.startsWith('/api/files/') || u.startsWith('https://') || u.startsWith('http://')) return u
  return ''
}

/** 轻量图文渲染：保留分段换行与 ![...](url) 配图，不解析原始 HTML，避免 XSS */
export default function RichText({ text, compact = false, className = '' }: Props) {
  const blocks: Block[] = []
  let buf: string[] = []
  const flush = () => {
    if (buf.length) {
      blocks.push({ type: 'text', value: buf.join('\n') })
      buf = []
    }
  }

  for (const line of (text || '').split('\n')) {
    const m = line.trim().match(IMG_RE)
    const src = m ? safeUrl(m[2]) : ''
    if (src) {
      flush()
      blocks.push({ type: 'img', src, alt: m?.[1] || '配图' })
    } else {
      buf.push(line)
    }
  }
  flush()

  if (compact) {
    const img = blocks.find((b): b is Extract<Block, { type: 'img' }> => b.type === 'img')
    const firstText = blocks.find((b) => b.type === 'text')?.value
      .split('\n')
      .filter((l) => l.trim())
      .slice(0, 2)
      .join('\n') || ''
    return (
      <div className={className}>
        {img && (
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            className="mb-3 h-28 w-full border border-line bg-white object-contain p-1.5"
          />
        )}
        {firstText && (
          <div className="whitespace-pre-wrap text-xs leading-relaxed text-dim">
            <MathText text={firstText} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={className}>
      {blocks.map((b, i) =>
        b.type === 'img' ? (
          <img
            key={i}
            src={b.src}
            alt={b.alt}
            loading="lazy"
            className="my-3 max-h-[420px] w-auto max-w-full border border-line bg-white object-contain p-2"
          />
        ) : (
          <div key={i} className="whitespace-pre-wrap">
            <MathText text={b.value} />
          </div>
        ),
      )}
    </div>
  )
}
