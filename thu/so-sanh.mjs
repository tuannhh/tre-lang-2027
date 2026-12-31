// Chụp một trang bất kỳ tại nhiều vị trí cuộn rồi ghép. node thu/so-sanh.mjs <url> <tên> <WxH[m]> <y,…|n khung đều> <số cột>
import { moChrome, ngu } from './cdp.mjs'; import sharp from 'sharp'
const [, , url, ten, co, ds, cot = 4] = process.argv, [, W, H, m] = /(\d+)x(\d+)(m?)/.exec(co), R = 'D:/_tre-lang-tam/ss/'
const c = await moChrome({ W: +W, H: +H, m: !!m, dpr: 1 }); await c.gui('Page.bringToFront'); await c.den(url, 3500)
const cao = await c.js('document.documentElement.scrollHeight'), ys = ds.includes(',') ? ds.split(',').map(Number) : Array.from({ length: +ds }, (_, i) => Math.round((cao - H) * i / (+ds - 1)))
let y0 = 0; const f = []; for (const [i, y] of ys.entries()) { const b = 6; for (let k = 1; k <= b; k++) { await c.js(`window.scrollTo({top:${y0 + (y - y0) * k / b},behavior:'instant'})`); await ngu(60) } y0 = y; await ngu(1500); f.push(`${R}${ten}-${i}.jpg`); await c.chup(f[i], 84) }
const w = m ? 300 : 640, h = Math.round(w * H / W); await sharp({ create: { width: cot * (w + 6), height: Math.ceil(f.length / cot) * (h + 6), channels: 3, background: '#f0f' } }).composite(await Promise.all(f.map(async (x, i) => ({ input: await sharp(x).resize(w, h).toBuffer(), left: (i % cot) * (w + 6), top: Math.floor(i / cot) * (h + 6) })))).jpeg({ quality: 84 }).toFile(`${R}${ten}.jpg`)
console.log(ten, 'cao', cao, 'màn', (cao / H).toFixed(1), c.loi.slice(0, 3)); await c.dong(); process.exit(0)
