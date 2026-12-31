// Bản chạy trên Cloudflare: Worker giọng đọc và tệp _headers
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'
import worker, { docRange } from '../trien-khai/cloudflare/worker.js'; import { tieuDe } from '../cong-cu/tieu-de-cloudflare.mjs'
const RA = process.env.RA || 'dist', VC = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
const TEP = Uint8Array.from({ length: 1000 }, (_, i) => i % 251)
const ASSETS = { fetch: async q => { assert.equal(q.headers.get('range'), null); return q.url.endsWith('co.mp3') ? new Response(q.method === 'HEAD' ? null : TEP, { headers: { etag: '"x"', 'content-type': 'audio/mpeg', 'content-length': '1000' } }) : new Response('không có', { status: 404, headers: { 'cache-control': 'public, max-age=31536000, immutable' } }) } }
const goi = (headers = {}, u = 'co', method = 'GET') => worker.fetch(new Request(`https://a.vn/giong/${u}.mp3`, { headers, method }), { ASSETS })
test('đọc tiêu đề Range', () => {
  assert.deepEqual(docRange('bytes=0-1', 10), [0, 1]); assert.deepEqual(docRange('bytes=4-', 10), [4, 9]); assert.deepEqual(docRange('bytes=-3', 10), [7, 9]); assert.deepEqual(docRange('bytes=2-99', 10), [2, 9]); assert.deepEqual(docRange('bytes=-99', 10), [0, 9])
  for (const s of [null, '', 'bytes=-', 'bytes=5-2', 'bytes=0-1,4-5', 'giay=0-1']) assert.equal(docRange(s, 10), null, s)
  assert.equal(docRange('bytes=10-', 10), false); assert.equal(docRange('bytes=-0', 10), false)
})
test('giọng đọc: cả tệp, từng đoạn, ngoài tệp, không có tệp', async () => {
  let r = await goi(); assert.equal(r.status, 200); assert.equal(r.headers.get('accept-ranges'), 'bytes'); assert.equal((await r.arrayBuffer()).byteLength, 1000)
  r = await goi({ range: 'bytes=100-199' }); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 100-199/1000'); assert.equal(r.headers.get('content-length'), '100'); assert.equal(r.headers.get('content-type'), 'audio/mpeg'); assert.deepEqual(new Uint8Array(await r.arrayBuffer()), TEP.slice(100, 200))
  r = await goi({ range: 'bytes=5000-' }); assert.equal(r.status, 416); assert.equal(r.headers.get('content-range'), 'bytes */1000')
  assert.equal((await goi({ range: 'bytes=0-1', 'if-range': '"cu"' })).status, 200); assert.equal((await goi({ range: 'bytes=0-1', 'if-range': '"x"' })).status, 206)
  assert.equal((await goi({}, 'co', 'HEAD')).status, 200); r = await goi({ range: 'bytes=0-1' }, 'thieu'); assert.equal(r.status, 404); assert.equal(r.headers.get('cache-control'), 'no-store')
})
test('_headers có đủ tiêu đề bảo mật và vừa giới hạn của Cloudflare', () => {
  const s = fs.readFileSync(RA + '/_headers', 'utf8'); assert.equal(s, tieuDe(VC))
  for (const h of VC.headers[0].headers) assert.ok(s.includes(`  ${h.key}: ${h.value}\n`), h.key)
  for (const d of ['assets', 'anh', 'giong', 'og']) assert.match(s, new RegExp(`^/${d}/\\*\\n  Cache-Control: public, max-age=31536000, immutable$`, 'm'))
  assert.ok(s.split('\n').every(d => d.length <= 2000)); assert.ok(s.split('\n').filter(d => d.startsWith('/')).length <= 100)
})
test('không tệp nào vượt 25 MB, giới hạn mỗi tệp của Cloudflare', () => { const to = fs.readdirSync(RA, { recursive: true }).map(f => `${RA}/${f}`).filter(f => { const t = fs.statSync(f); return t.isFile() && t.size > 25 * 1024 * 1024 }); assert.deepEqual(to, []) })
