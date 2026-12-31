// ĐÓNG GÓI: Vite dựng JS/CSS, rồi ghi HTML từng trang vào dist/. node cong-cu/xay.mjs
import fs from 'node:fs/promises'; import { existsSync, readFileSync } from 'node:fs'; import { build } from 'vite'; import { createHash } from 'node:crypto'; import sharp from 'sharp'; import { tieuDe } from './tieu-de-cloudflare.mjs'
// RA: thư mục kết quả. Máy này để ngoài vùng Google Drive đồng bộ cho nhanh: RA=D:/_tre-lang-tam/dist
const t0 = Date.now(), RA = process.env.RA || 'dist'
for (const d of ['assets', 'bai']) await fs.rm(`${RA}/${d}`, { recursive: true, force: true })
await build({ logLevel: 'warn', publicDir: false, build: { outDir: RA, emptyOutDir: false, manifest: true, target: 'es2022', reportCompressedSize: false, chunkSizeWarningLimit: 900, rollupOptions: { input: 'src/main.js' } } })
const mf = JSON.parse(readFileSync(RA + '/.vite/manifest.json', 'utf8')), g = mf['src/main.js'], font = Object.values(mf).find(x => /inter/.test(x.file) && x.file.endsWith('woff2'))?.file ?? g.assets.find(a => /inter/.test(a))
const tep = { js: '/' + g.file, css: (g.css ?? []).map(c => '/' + c), font: '/' + font }
await fs.rm(RA + '/.vite', { recursive: true })
const { D, lienKet, ANH } = await import('../src/trang/chu.js'), { trang } = await import('../src/trang/khung.js'), { dungBia } = await import('../src/trang/trang-bia.js'), { dungBai, moTa } = await import('../src/trang/trang-bai.js')
await fs.mkdir(RA + '/bai', { recursive: true }); await fs.mkdir(RA + '/og', { recursive: true }); await fs.mkdir(RA + '/anh', { recursive: true })
// Ảnh chia sẻ 1200x630 cho từng bài
const goc = ma => ['anh', 've'].flatMap(d => ['jpg', 'png'].map(e => `media-goc/${d}/${ma}.${e}`)).find(existsSync)
await fs.mkdir('cong/og', { recursive: true })
async function og(ten, ma) { const v = `media-goc/chia-se/${ten}.jpg`; if (existsSync(v)) { const h = createHash('sha1').update(readFileSync(v)).digest('hex').slice(0, 6); await fs.copyFile(v, `${RA}/og/${ten}-${h}.jpg`); return `/og/${ten}-${h}.jpg` }
  const h = createHash('sha1').update(readFileSync(goc(ma))).digest('hex').slice(0, 6), p = `cong/og/${ten}-${h}.jpg`; if (!existsSync(p)) { const n = /^(chu-tich|tong-giam-doc|pho-)/.test(ma); await sharp(goc(ma)).resize(1200, 630, { fit: 'cover', position: n ? 'top' : 'attention' }).flatten({ background: '#fff' }).jpeg({ quality: 82, mozjpeg: true }).toFile(p) } await fs.copyFile(p, `${RA}/og/${ten}-${h}.jpg`); return `/og/${ten}-${h}.jpg` }
const ogBia = existsSync('media-goc/ve/og-bia.jpg') ? await og('trang-bia', 'og-bia') : await og('trang-bia', 'bia-canh')
const ghi = []
ghi.push([RA + '/index.html', trang({ than: dungBia(), ten: 'Tre Làng – Số Tết Đinh Mùi 2027 | Tập đoàn MISA', mota: 'Bứt tốc trong kỷ nguyên Agentic AI. Bản tin Tre Làng của Tập đoàn MISA, số Tết Đinh Mùi 2027.', duongDan: '/', hinh: ogBia, lop: 'trang-bia', tep })])
for (const b of D.bai) ghi.push([`${RA}${lienKet(b)}.html`, trang({ than: dungBai(b), ten: `${b.ten} | Tre Làng 2027`, mota: moTa(b), duongDan: lienKet(b), hinh: await og(b.id, b.anh), lop: 'trang-bai', tep })])
ghi.push([RA + '/404.html', trang({ than: '<section class="loi404"><h1>Không tìm thấy trang này</h1><p>Đường dẫn có thể đã đổi. Mời anh/chị quay lại trang bìa.</p><a class="nut" href="/">Về trang bìa</a></section>', ten: 'Không tìm thấy trang | Tre Làng 2027', mota: 'Không tìm thấy trang', duongDan: '/', hinh: ogBia, lop: 'trang-loi', tep })])
let n = 0; const html = ghi.map(x => x[1]).join(''); for (const [p, s] of ghi) { await fs.writeFile(p, s); n += s.length }
// Chỉ chép ảnh được dùng tới
const dung = new Set([...html.matchAll(/\/anh\/([\w.-]+)/g)].map(m => m[1])); for (const f of await fs.readdir(RA + '/assets')) if (/\.(js|css)$/.test(f)) for (const m of readFileSync(RA + '/assets/' + f, 'utf8').matchAll(/\/anh\/([\w.-]+\.(?:avif|webp))/g)) dung.add(m[1])
for (const [ma, a] of Object.entries(ANH)) if (/^(qc-p|bia-|chu-tre|nen-)/.test(ma) || html.includes(`data-phong="${ma}"`)) for (const w of a.co) for (const d of ['avif', 'webp']) dung.add(`${ma}-${a.b}-${w}.${d}`)
for (const f of await fs.readdir(RA + '/anh')) if (!dung.has(f)) await fs.rm(`${RA}/anh/${f}`)
await Promise.all([...dung].map(f => existsSync(`${RA}/anh/${f}`) || fs.copyFile('cong/anh/' + f, `${RA}/anh/${f}`)))
for (const d of ['giong']) if (existsSync('cong/' + d)) await fs.cp('cong/' + d, RA + '/' + d, { recursive: true, filter: f => !f.endsWith('desktop.ini') })
for (const f of ['favicon.ico', 'icon-180.png', 'icon-192.png']) await fs.copyFile('src/media/bieu-tuong/' + f, `${RA}/${f}`); // Bản đã dựng đưa thẳng lên Vercel nên không cần dựng lại
await fs.writeFile(RA + '/vercel.json', JSON.stringify({ ...JSON.parse(readFileSync('vercel.json', 'utf8')), buildCommand: null, installCommand: null, outputDirectory: '.' }, null, 1)); 
// Cloudflare: tiêu đề bảo mật, và các tệp không đưa lên
await fs.writeFile(RA + '/_headers', tieuDe(JSON.parse(readFileSync('vercel.json', 'utf8')))); await fs.writeFile(RA + '/.assetsignore', 'vercel.json\ndesktop.ini\n.vercel\n')
await fs.writeFile(RA + '/robots.txt', 'User-agent: *\nAllow: /\n')
console.log(ghi.length, 'trang,', (n / 1e6).toFixed(2) + 'MB HTML,', dung.size, 'tệp ảnh,', ((Date.now() - t0) / 1000).toFixed(1) + 's')
