// 图标生成脚本：由 public/favicon.svg 生成全套 PNG / ICO / OG 图
// 运行：npm run icons（依赖 sharp，构建前执行一次即可）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = path.join(root, 'public')
const icons = path.join(pub, 'icons')
fs.mkdirSync(icons, { recursive: true })

const svg = fs.readFileSync(path.join(pub, 'favicon.svg'))

function render(size, opaque = false) {
  let p = sharp(svg, { density: 600 }).resize(size, size)
  if (opaque) p = p.flatten({ background: '#050806' })
  return p.png()
}

// 1) 常用尺寸 PNG
await render(16).toFile(path.join(icons, 'favicon-16x16.png'))
await render(32).toFile(path.join(icons, 'favicon-32x32.png'))
await render(180, true).toFile(path.join(icons, 'apple-touch-icon.png'))
await render(192).toFile(path.join(icons, 'android-chrome-192x192.png'))
await render(512).toFile(path.join(icons, 'android-chrome-512x512.png'))

// 2) maskable 图标：内容缩进中心 80% 安全区，背景全出血
const innerSize = 400
const innerBuf = await render(innerSize).png().toBuffer()
await sharp({
  create: { width: 512, height: 512, channels: 4, background: '#050806' },
})
  .composite([{ input: innerBuf, top: (512 - innerSize) / 2, left: (512 - innerSize) / 2 }])
  .png()
  .toFile(path.join(icons, 'icon-maskable-512x512.png'))

// 3) favicon.ico（内含 16 / 32 / 48 三个 PNG）
const icoSizes = [16, 32, 48]
const pngs = await Promise.all(icoSizes.map((s) => render(s).png().toBuffer()))
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(icoSizes.length, 4)
const entries = []
let offset = 6 + 16 * icoSizes.length
icoSizes.forEach((s, i) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(s >= 256 ? 0 : s, 0)
  e.writeUInt8(s >= 256 ? 0 : s, 1)
  e.writeUInt8(0, 2)
  e.writeUInt8(0, 3)
  e.writeUInt16LE(1, 4)
  e.writeUInt16LE(32, 6)
  e.writeUInt32LE(pngs[i].length, 8)
  e.writeUInt32LE(offset, 12)
  offset += pngs[i].length
  entries.push(e)
})
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]))

// 4) 社交分享图 1200×630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="24%" cy="52%" r="58%">
      <stop offset="0" stop-color="#b6f03c" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#b6f03c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ecff9a"/>
      <stop offset="0.45" stop-color="#b6f03c"/>
      <stop offset="1" stop-color="#2b8a38"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="55%" r="55%">
      <stop offset="0" stop-color="#b6f03c" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#b6f03c" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="flask-clip">
      <path d="M28.6 15 V20.3 L14.6 50.2 C12.8 54 15.1 57.4 18.8 57.4 H45.2 C48.9 57.4 51.2 54 49.4 50.2 L35.4 20.3 V15 Z"/>
    </clipPath>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#b6f03c" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#050806"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="280" cy="330" r="440" fill="url(#glow)"/>

  <!-- 装饰气泡与六边形分子 -->
  <g fill="none" stroke="#b6f03c" stroke-opacity="0.22">
    <circle cx="120" cy="110" r="16"/><circle cx="470" cy="520" r="24"/><circle cx="520" cy="110" r="9"/>
    <circle cx="90" cy="520" r="7"/><circle cx="440" cy="90" r="5"/>
  </g>
  <g fill="none" stroke="#2b4a2f" stroke-width="3">
    <polygon points="1010,120 1058,148 1058,204 1010,232 962,204 962,148"/>
    <polygon points="1100,300 1134,320 1134,360 1100,380 1066,360 1066,320"/>
    <line x1="1010" y1="232" x2="962" y2="300"/><line x1="962" y1="300" x2="1066" y2="320"/>
  </g>

  <!-- 锥形瓶主视觉 -->
  <g transform="translate(70,80) scale(5.4)">
    <circle cx="32" cy="38" r="27" fill="url(#halo)"/>
    <path d="M26 8.5 H38 V11.8 H36.2 V20.4 L50.8 50.2 C53.2 55 50.3 59 45.6 59 H18.4 C13.7 59 10.8 55 13.2 50.2 L27.8 20.4 V11.8 H26 Z" fill="#ffffff" fill-opacity="0.035" stroke="#d9ffcf" stroke-width="1.6" stroke-linejoin="round"/>
    <g clip-path="url(#flask-clip)">
      <rect x="8" y="35" width="48" height="30" fill="url(#liquid)"/>
      <path d="M8 35 Q16 32 24 35 T40 35 T56 35" fill="none" stroke="#f4ffc4" stroke-width="1" opacity="0.85"/>
      <circle cx="29" cy="46" r="2.6" fill="#f6ffe0" opacity="0.92"/>
      <circle cx="37" cy="50.5" r="1.7" fill="#f6ffe0" opacity="0.85"/>
      <circle cx="24.5" cy="51" r="1.4" fill="#f6ffe0" opacity="0.8"/>
      <circle cx="33.5" cy="39.5" r="1.3" fill="#f6ffe0" opacity="0.9"/>
    </g>
    <path d="M25 8.5 H39" stroke="#f0ffe8" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M51 10 L52 13.2 L55.2 14.2 L52 15.2 L51 18.4 L50 15.2 L46.8 14.2 L50 13.2 Z" fill="#e9ff9a"/>
  </g>

  <!-- 右侧文字 -->
  <text x="520" y="212" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="10" fill="#b6f03c">MOLE LAB</text>
  <text x="516" y="318" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="800" fill="#eef4e6">Chemistry</text>
  <text x="516" y="404" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="800" fill="#eef4e6">Knowledge Base</text>
  <line x1="520" y1="446" x2="1120" y2="446" stroke="#1a261c" stroke-width="2"/>
  <text x="520" y="498" font-family="Consolas, Courier New, monospace" font-size="24" fill="#8d9c88">n = m / M   ·   c = n / V   ·   pH = -lg c(H+)</text>
  <text x="520" y="558" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" letter-spacing="5" fill="#5d6f58">PRACTICE · ANALYZE · MASTER</text>
</svg>`
await sharp(Buffer.from(og)).png().toFile(path.join(pub, 'og-image.png'))

console.log('icons generated: icons/*.png, favicon.ico, og-image.png')
