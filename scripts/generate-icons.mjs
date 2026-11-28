// Genera los iconos PWA desde assets/icon.svg:  node scripts/generate-icons.mjs
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'
const svg = await readFile(new URL('../assets/icon.svg', import.meta.url))
const out = (n) => new URL(`../public/${n}`, import.meta.url).pathname
const png = (size, name) => sharp(svg, { density: 384 }).resize(size, size).flatten({ background: '#047857' }).png().toFile(out(name))
await Promise.all([
  png(192, 'pwa-192x192.png'), png(512, 'pwa-512x512.png'),
  png(512, 'pwa-maskable-512x512.png'),   // el motivo cabe en la zona segura (80 %)
  png(180, 'apple-touch-icon.png'), png(32, 'favicon-32x32.png'),
])
// Favicon vectorial con esquinas redondeadas
await writeFile(out('favicon.svg'), svg.toString().replace('<rect width="512" height="512" fill="#047857"/>', '<rect width="512" height="512" rx="112" fill="#047857"/>'))
console.log('Iconos generados')
