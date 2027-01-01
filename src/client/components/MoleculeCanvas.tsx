import { useEffect, useRef } from 'react'

interface Props {
  className?: string
  /** 固定强调色（如 "#b6f03c"）；不传则跟随当前主题的 --theme-accent */
  accent?: string
  /** 分子节点数量 */
  density?: number
}

const ELEMENTS = ['H', 'C', 'N', 'O', 'Na', 'Cl', 'Fe', 'Cu', 'K', 'Ca', 'Zn', 'Mg', 'S', 'Al']

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '').trim()
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return [Number.isFinite(r) ? r : 182, Number.isFinite(g) ? g : 240, Number.isFinite(b) ? b : 60]
}

/**
 * 化学氛围画布：漂浮的元素符号、分子键网络与上升气泡。
 * - 纯 canvas，颜色取自主题强调色（或固定 accent）
 * - 尊重 prefers-reduced-motion：只画一帧静态图
 */
export default function MoleculeCanvas({ className = '', accent, density = 26 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const maybeCanvas = ref.current
    if (!maybeCanvas) return
    const cv: HTMLCanvasElement = maybeCanvas
    const maybeCtx = cv.getContext('2d')
    if (!maybeCtx) return
    const c2d: CanvasRenderingContext2D = maybeCtx

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    let rgb: [number, number, number] = hexToRgb(
      accent || getComputedStyle(document.documentElement).getPropertyValue('--theme-accent') || '#b6f03c',
    )
    const colors: string[] = []

    const refreshColor = () => {
      const hex =
        accent || getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim() || '#b6f03c'
      rgb = hexToRgb(hex)
    }
    refreshColor()

    interface Node {
      x: number
      y: number
      vx: number
      vy: number
      r: number
      ring: boolean
      phase: number
    }
    interface Bubble {
      x: number
      y: number
      r: number
      speed: number
      wob: number
    }
    interface Glyph {
      x: number
      y: number
      size: number
      speed: number
      text: string
      drift: number
    }

    let nodes: Node[] = []
    let bubbles: Bubble[] = []
    let glyphs: Glyph[] = []

    const rand = (min: number, max: number) => min + Math.random() * (max - min)

    function build() {
      const count = Math.max(10, Math.min(density, Math.round((w * h) / 52000)))
      nodes = Array.from({ length: count }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-8, 8),
        vy: rand(-6, 6),
        r: rand(1.4, 2.8),
        ring: Math.random() < 0.16,
        phase: rand(0, Math.PI * 2),
      }))
      const bCount = Math.max(6, Math.round((w * h) / 60000))
      bubbles = Array.from({ length: bCount }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(3, 13),
        speed: rand(10, 30),
        wob: rand(0, Math.PI * 2),
      }))
      const gCount = w < 640 ? 6 : 12
      glyphs = Array.from({ length: gCount }, (_, i) => ({
        x: rand(20, w - 20),
        y: rand(0, h),
        size: rand(14, 34),
        speed: rand(6, 18),
        text: ELEMENTS[i % ELEMENTS.length],
        drift: rand(0, Math.PI * 2),
      }))
    }

    function resize() {
      const rect = cv.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
    }

    function drawGlyphs() {
      c2d.textAlign = 'center'
      c2d.textBaseline = 'middle'
      for (const g of glyphs) {
        c2d.font = `600 ${g.size}px "Geist Mono Variable", ui-monospace, Consolas, monospace`
        c2d.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.085)`
        c2d.fillText(g.text, g.x, g.y)
      }
    }

    function drawBubbles() {
      for (const b of bubbles) {
        c2d.beginPath()
        c2d.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        c2d.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`
        c2d.lineWidth = 1
        c2d.stroke()
        // 高光点
        c2d.beginPath()
        c2d.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.8, b.r * 0.16), 0, Math.PI * 2)
        c2d.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.22)`
        c2d.fill()
      }
    }

    function drawNodes() {
      // 连键
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const d = Math.hypot(dx, dy)
          const reach = Math.min(170, Math.max(110, w * 0.13))
          if (d < reach) {
            const a = (1 - d / reach) * 0.2
            c2d.beginPath()
            c2d.moveTo(nodes[i].x, nodes[i].y)
            c2d.lineTo(nodes[j].x, nodes[j].y)
            c2d.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`
            c2d.lineWidth = 1
            c2d.stroke()
          }
        }
      }
      // 六元环（苯环意象）与原子点
      for (const n of nodes) {
        if (n.ring) {
          const rad = 20 + n.r * 4
          c2d.save()
          c2d.translate(n.x, n.y)
          c2d.rotate(n.phase)
          c2d.beginPath()
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k
            const px = Math.cos(ang) * rad
            const py = Math.sin(ang) * rad
            if (k === 0) c2d.moveTo(px, py)
            else c2d.lineTo(px, py)
          }
          c2d.closePath()
          c2d.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.26)`
          c2d.lineWidth = 1.1
          c2d.stroke()
          // 环内共轭双键（内圈短线）
          c2d.beginPath()
          c2d.arc(0, 0, rad * 0.62, 0, Math.PI * 2)
          c2d.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14)`
          c2d.setLineDash([3, 5])
          c2d.stroke()
          c2d.setLineDash([])
          c2d.restore()
        }
        c2d.beginPath()
        c2d.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        c2d.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.5)`
        c2d.fill()
        c2d.beginPath()
        c2d.arc(n.x, n.y, n.r + 2.6, 0, Math.PI * 2)
        c2d.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.18)`
        c2d.lineWidth = 1
        c2d.stroke()
      }
    }

    function draw() {
      c2d.clearRect(0, 0, w, h)
      drawGlyphs()
      drawBubbles()
      drawNodes()
    }

    function step(dt: number) {
      for (const n of nodes) {
        n.x += n.vx * dt
        n.y += n.vy * dt
        if (n.x < -10) n.x = w + 10
        if (n.x > w + 10) n.x = -10
        if (n.y < -10) n.y = h + 10
        if (n.y > h + 10) n.y = -10
      }
      for (const b of bubbles) {
        b.y -= b.speed * dt
        b.wob += dt * 0.9
        b.x += Math.sin(b.wob) * 6 * dt
        if (b.y < -20) {
          b.y = h + 20
          b.x = rand(0, w)
        }
      }
      for (const g of glyphs) {
        g.y -= g.speed * dt
        g.drift += dt * 0.5
        g.x += Math.cos(g.drift) * 4 * dt
        if (g.y < -50) {
          g.y = h + 40
          g.x = rand(20, w - 20)
        }
      }
    }

    let last = 0
    function loop(now: number) {
      if (!last) last = now
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      step(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }

    resize()

    const ro = new ResizeObserver(() => {
      resize()
      if (reduce) draw()
    })
    ro.observe(cv)

    const mo = new MutationObserver(() => {
      if (!accent) {
        refreshColor()
        if (reduce) draw()
      }
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    if (reduce) {
      draw()
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
    }
  }, [accent, density])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
