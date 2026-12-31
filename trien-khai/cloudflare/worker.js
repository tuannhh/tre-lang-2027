// Worker làm hai việc, mọi tệp khác do kho tệp tĩnh của Cloudflare trả thẳng (xem run_worker_first trong wrangler.jsonc).
// 1. /giong/: trình duyệt (nhất là Safari trên iPhone) xin từng đoạn tệp mp3 bằng tiêu đề Range để phát và tua;
//    Worker cắt đúng đoạn đó và trả mã 206.
// 2. /assets/ và /giong/: tệp không có thì không cho trình duyệt nhớ lỗi 404. _headers đặt hạn một năm cho cả hai thư mục, kể cả khi báo lỗi.

/** Đọc tiêu đề Range. Trả về [đầu, cuối]; null nếu nên gửi cả tệp; false nếu đoạn nằm ngoài tệp. */
export function docRange(s, n) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((s ?? '').trim())
  if (!m || (m[1] === '' && m[2] === '')) return null
  if (m[1] === '') { const k = Number(m[2]); return k && n ? [Math.max(0, n - k), n - 1] : false }
  const a = Number(m[1]), b = m[2] === '' ? n - 1 : Math.min(Number(m[2]), n - 1)
  if (m[2] !== '' && Number(m[2]) < a) return null
  return a < n ? [a, b] : false
}

export default {
  async fetch(request, env) {
    const range = request.headers.get('range'), yeuCau = new Request(request); yeuCau.headers.delete('range')
    const r = await env.ASSETS.fetch(yeuCau)
    if (r.status >= 400) { const l = new Response(r.body, r); l.headers.set('cache-control', 'no-store'); return l }
    if (r.status !== 200 || !new URL(request.url).pathname.startsWith('/giong/')) return r
    const h = new Headers(r.headers); h.set('accept-ranges', 'bytes')
    const khop = request.headers.get('if-range'), etag = h.get('etag')
    if (request.method !== 'GET' || !range || (khop && khop !== etag)) return new Response(r.body, { status: 200, headers: h })
    const tep = await r.arrayBuffer(), doan = docRange(range, tep.byteLength) // tệp lớn nhất khoảng 5 MB
    if (doan === null) return new Response(tep, { status: 200, headers: h })
    if (doan === false) { h.set('content-range', `bytes */${tep.byteLength}`); h.delete('content-length'); return new Response(null, { status: 416, headers: h }) }
    const [a, b] = doan
    h.set('content-range', `bytes ${a}-${b}/${tep.byteLength}`); h.set('content-length', String(b - a + 1))
    return new Response(tep.slice(a, b + 1), { status: 206, headers: h })
  },
}
