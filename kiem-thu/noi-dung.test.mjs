// RA=<thư mục đã dựng> node --test kiem-thu/
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { thieu, tu, web } from './doi-chieu-pdf.mjs'
const RA = process.env.RA || 'dist', trang = [RA + '/index.html', ...fs.readdirSync(RA + '/bai').filter(f => f.endsWith('.html')).map(f => `${RA}/bai/${f}`)], doc = p => fs.readFileSync(p, 'utf8')
const D = JSON.parse(doc('src/noi-dung/tap-chi.json')), G = JSON.parse(doc('src/noi-dung/giong.json'))
// Đầu trang, chân trang, số trang của bản in: không đưa lên web
// PDF trích dính chữ ở bảng trang 19, 21 (đã so bằng mắt: web có đủ)
const DINH = /tư vấnai|94lần|lần94|thủ côngthời/g
const KHUNG = /(\d+ )?tre làng( misa)?( số tết \S+ \S+ \d+)?( tre làng misa)?|\b(định hướng phát triển|dấu ấn misa|tiếng vọng( misa)?|misa ký sự|văn hoá thể thao|mục lục)\b|số tết (ất tỵ|quý tỵ) 2025|^\d+$/g
// Trang quảng cáo có chữ nằm trong hình: người đọc xem đủ ở nút "Xem trang in"
const TRONG_ANH = new Set(['p03.txt', 'p38.txt', 'p39.txt'])
test('mọi đoạn chữ trong PDF đều có trên web', () => {
  const co = new Set(Object.values(web()).flatMap(tu)), { tong, kq } = thieu(), sot = []
  assert.ok(tong > 14000)
  // Cụm ngắn đứng riêng trong ô bảng, tên tác giả: chỉ cần từng từ có mặt
  for (const [f, c] of Object.entries(kq)) if (!TRONG_ANH.has(f)) for (const s of c) { const r = s.replace(DINH, ' ').replace(KHUNG, ' ').trim().split(/\s+/).filter(x => x && !/^\d+$/.test(x)); if (r.length > 12 || r.some(x => !co.has(x))) sot.push(f + ': ' + s) }
  assert.deepEqual(sot, [])
})
test('đủ 22 bài, có nút nghe, nút chia sẻ, ảnh chia sẻ', () => {
  assert.equal(D.bai.length, 22); assert.equal(trang.length, 23)
  for (const b of D.bai) { assert.ok(G[b.id]?.s > 40, 'thiếu giọng ' + b.id); assert.ok(fs.existsSync(`${RA}/giong/${b.id}.mp3`), b.id) }
  for (const p of trang) { const h = doc(p); assert.match(h, /data-chia="fb"|facebook\.com\/sharer/, p); assert.match(h, /zalo-share-button/, p); const o = h.match(/property="og:image" content="([^"]+)"/)[1]; assert.ok(fs.existsSync(RA + new URL(o, 'http://x').pathname), o) }
})
test('mốc giọng đọc tăng dần và nằm trong bài', () => { for (const [id, g] of Object.entries(G)) { let t = -1; for (const [, s] of g.d) { assert.ok(s >= t && s < g.s, id + ' ' + s); t = s } } })
test('đường dẫn và ảnh trong trang đều tồn tại', () => {
  const hong = new Set()
  for (const p of trang) { const h = doc(p); for (const [, u] of h.matchAll(/(?:href|src|data-src|poster)="(\/[^"#?]*)/g)) { const f = RA + (u === '/' ? '/index.html' : u); if (!fs.existsSync(f) && !fs.existsSync(f + '.html')) hong.add(u) } for (const [, u] of h.matchAll(/(\/anh\/[\w.-]+)/g)) if (!fs.existsSync(RA + u)) hong.add(u) }
  assert.deepEqual([...hong], [])
})
test('mỗi trang có đúng một tiêu đề lớn, ảnh có mô tả, không lộ đường dẫn máy hay khoá', () => { for (const p of trang) { const h = doc(p); assert.equal((h.match(/<h1[ >]/g) ?? []).length, 1, p); assert.ok(!/<img(?![^>]*\balt=)/.test(h), p); assert.ok(!/[A-Z]:[\\/]|sk-[\w]{20}|Bearer /.test(h), p) } })
