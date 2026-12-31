/**
 * 化学文本的 LaTeX 分段（化学专用）。
 *
 * 化学式（H₂SO₄、Fe³⁺）、化学方程式（2H₂ + O₂ =点燃= 2H₂O）用 Unicode 上下标直接书写即可，
 * 这里原样按正文渲染，不转 KaTeX（避免把元素符号排成数学斜体）。
 * 只有显式写 $...$（行内）或 $$...$$（块级）时才交给 KaTeX 排版，
 * 方便需要排版分式、根号、可逆符号等公式的场景。
 */

export type MathSegment = { type: 'text' | 'math'; value: string; display?: boolean }

export function segmentMath(text: string): MathSegment[] {
  const src = text || ''
  const out: MathSegment[] = []
  let plain = ''
  const flushPlain = () => {
    if (plain) {
      out.push({ type: 'text', value: plain })
      plain = ''
    }
  }

  let i = 0
  while (i < src.length) {
    // 显式块级公式 $$...$$
    if (src.startsWith('$$', i)) {
      const end = src.indexOf('$$', i + 2)
      if (end > i + 2) {
        flushPlain()
        out.push({ type: 'math', value: src.slice(i + 2, end).trim(), display: true })
        i = end + 2
        continue
      }
    }
    // 显式行内公式 $...$
    if (src[i] === '$') {
      const end = src.indexOf('$', i + 1)
      if (end > i + 1) {
        flushPlain()
        out.push({ type: 'math', value: src.slice(i + 1, end).trim(), display: false })
        i = end + 1
        continue
      }
    }

    plain += src[i]
    i++
  }
  flushPlain()
  return out
}

const SUP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5',
  '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
}
const SUB: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5',
  '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', '₋': '-',
}
// 字母命令统一以 {} 收尾，避免与紧随其后的变量粘连成未知命令（如 ΔT -> \DeltaT）
const SYM: Record<string, string> = {
  '−': '-', '×': '\\times{}', '÷': '\\div{}', '·': '\\cdot{}', '≈': '\\approx{}',
  '≥': '\\ge{}', '≤': '\\le{}', '≠': '\\ne{}', '⇒': '\\Rightarrow{}', '→': '\\to{}',
  '≫': '\\gg{}', '≪': '\\ll{}', '∝': '\\propto{}', '∞': '\\infty{}', '±': '\\pm{}',
  'θ': '\\theta{}', 'μ': '\\mu{}', 'π': '\\pi{}', 'Δ': '\\Delta{}',
  'Ω': '\\Omega{}', 'α': '\\alpha{}', 'β': '\\beta{}', 'γ': '\\gamma{}', 'ω': '\\omega{}',
  'λ': '\\lambda{}', 'ν': '\\nu{}', 'Φ': '\\Phi{}', 'φ': '\\phi{}', 'ε': '\\varepsilon{}',
  'σ': '\\sigma{}', 'η': '\\eta{}', 'κ': '\\kappa{}', 'ρ': '\\rho{}', 'τ': '\\tau{}', 'Σ': '\\Sigma{}',
}

/** 将一段纯文本物理公式规范化为 LaTeX；已含反斜杠命令时只做最小替换 */
export function toLatex(raw: string): string {
  let s = raw.trim()
  if (!s) return ''
  if (s.includes('\\')) {
    // 显式 LaTeX：仅统一 Unicode 减号与乘号，不破坏已有命令
    return s.replace(/[−]/g, '-').replace(/[×]/g, '\\times')
  }

  // 中文变量下标：F合 -> F_{\text{合}}，L相对 -> L_{\text{相对}}
  s = s.replace(/([A-Za-z])([\u3400-\u9fff]{1,3})(?=[A-Za-z0-9\s=+\-−×÷/()²³⁴⁶⁸⁹₀₁₂₃₉ₙ₋·≈≥≤⇒，。；、]|$)/g,
    (_m, v: string, sub: string) => `${v}_{\\text{${sub}}}`)

  // 三角/对数函数名（含 mgsinθ、μmgcosθ 这类与变量紧贴的写法）
  s = s.replace(/(sin|cos|tan|cot)(?=[θμπΔΩαβγωλνΦφ0-9])/g, '\\$1 ')
  s = s.replace(/(?<![A-Za-z\\])(sin|cos|tan|cot|lg|ln|log|lim)(?![A-Za-z])/g, '\\$1 ')
  s = s.replace(/(?<![A-Za-z\\])sinC(?![A-Za-z])/g, '\\sin C')

  // 根号：√(gL) -> \sqrt{gL}，√5gL -> \sqrt{5gL}
  s = s.replace(/√\(([^()]*)\)/g, '\\sqrt{$1}')
  s = s.replace(/√([A-Za-z0-9_²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]+)/g, '\\sqrt{$1}')

  // ½ -> \frac{1}{2}
  s = s.replace(/½/g, '\\frac{1}{2}')

  // 连续 Unicode 上标 / 下标
  s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^{${[...m].map((c) => SUP[c] ?? '').join('')}}`)
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉ₙ₋]+/g, (m) => `_{${[...m].map((c) => SUB[c] ?? '').join('')}}`)

  // 其余符号
  s = [...s].map((c) => SYM[c] ?? c).join('')
  s = s.replace(/%/g, '\\%').replace(/°/g, '^{\\circ}').replace(/′/g, "'")

  // 空格转可控间距，避免 KaTeX 折叠掉
  s = s.replace(/[ \t]+/g, '\\ ')

  return s
}
