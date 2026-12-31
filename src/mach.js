// Nền vi mạch: các đường dẫn mảnh vẽ một lần, vài xung sáng chạy dọc theo. Tấm cố định sau toàn trang, rất nhẹ (chỉ vẽ lại phần xung).
const ngau = h => () => (h = (h * 16807) % 2147483647) / 2147483647
export function moMach(cv, { tinh, nhe }) {
  const n = cv.getContext('2d'), sang = document.createElement('canvas'), x = sang.getContext('2d'); sang.className = 'mach mach-sang'; sang.setAttribute('aria-hidden', 'true'); cv.after(sang)
  let W, H, d, D = [], X = [], raf = 0, cu = 0, huy = false, kCu = ''
  function dung() {
    const k = innerWidth + 'x' + (innerWidth < 900 ? '' : innerHeight); if (k === kCu) return; kCu = k   // điện thoại ẩn/hiện thanh địa chỉ thì không vẽ lại
    W = cv.clientWidth; H = cv.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5); for (const c of [cv, sang]) { c.width = W * d; c.height = H * d } n.setTransform(d, 0, 0, d, 0, 0); x.setTransform(d, 0, 0, d, 0, 0)
    const r = ngau(2027), O = nhe ? 24 : 30, C = Math.ceil(W / O), R = Math.ceil(H / O), co = new Set(), ma = (a, b) => a + ',' + b; D = []
    const H8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
    for (let i = 0, m = C * R / (nhe ? 26 : 22); i < m; i++) {   // mỗi đường: đi thẳng, thỉnh thoảng bẻ 45°, không cắt đường đã có
      let a = r() * C | 0, b = r() * R | 0, h = (r() * 4 | 0) * 2; if (co.has(ma(a, b))) continue; const p = [[a, b]], g = [ma(a, b)], L = 6 + r() * 18
      for (let j = 0; j < L; j++) { if (r() < .22) h = (h + (r() < .5 ? 1 : 7)) % 8; const u = a + H8[h][0], v = b + H8[h][1]; if (co.has(ma(u, v)) || g.includes(ma(u, v)) || u < -1 || v < -1 || u > C + 1 || v > R + 1) break; a = u; b = v; p.push([a, b]); g.push(ma(a, b)) }
      if (p.length < 4) continue; g.forEach(e => co.add(e)); const P = p.map(([a, b]) => [a * O, b * O]), l = [0]; for (let j = 1; j < P.length; j++) l.push(l[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); D.push({ P, l, L: l.at(-1) })
    }
    n.clearRect(0, 0, W, H); n.lineWidth = 1; n.lineJoin = 'round'
    D.forEach((q, i) => { n.strokeStyle = `rgba(132,172,255,${i % 5 ? .13 : .22})`; n.beginPath(); q.P.forEach(([a, b], j) => j ? n.lineTo(a, b) : n.moveTo(a, b)); n.stroke(); for (const [a, b] of [q.P[0], q.P.at(-1)]) { n.beginPath(); n.arc(a, b, i % 3 ? 2.2 : 3.4, 0, 7); n.fillStyle = '#071650'; n.fill(); n.strokeStyle = 'rgba(150,188,255,.34)'; n.stroke() } if (i % 9 === 0) { const [a, b] = q.P[q.P.length >> 1]; n.strokeStyle = 'rgba(132,172,255,.16)'; n.strokeRect(a - 7, b - 7, 14, 14); n.fillStyle = 'rgba(132,172,255,.1)'; n.fillRect(a - 3, b - 3, 6, 6) } })
    X = Array.from({ length: nhe ? 9 : 20 }, () => moi(true))
  }
  const moi = dau => ({ q: D[Math.random() * D.length | 0], t: dau ? -Math.random() * 500 : -40 - Math.random() * 260, v: 70 + Math.random() * 90, ho: Math.random() < .12 })
  const tai = (q, s) => { let j = 1; while (j < q.l.length - 1 && q.l[j] < s) j++; const f = Math.min(1, Math.max(0, (s - q.l[j - 1]) / (q.l[j] - q.l[j - 1]))), a = q.P[j - 1], b = q.P[j]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }
  function ve(t) {
    if (huy) return; raf = requestAnimationFrame(ve); if (document.hidden || t - cu < 30) return; const dt = Math.min(.08, (t - cu) / 1000); cu = t; x.clearRect(0, 0, W, H); x.lineCap = 'round'
    for (let i = 0; i < X.length; i++) { const e = X[i]; e.t += e.v * dt; if (e.t < 0) continue; if (!e.q || e.t > e.q.L + 90) { X[i] = moi(); continue } const m = e.ho ? '255,196,110' : '170,208,255'
      for (let k = 0; k < 8; k++) { const s1 = e.t - k * 11, s0 = s1 - 11; if (s1 < 0 || s0 > e.q.L) continue; const a = tai(e.q, Math.max(0, s0)), b = tai(e.q, Math.min(e.q.L, s1)); x.strokeStyle = `rgba(${m},${.8 * (1 - k / 8) ** 1.6})`; x.lineWidth = 1.7 - k * .1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke() }
      if (e.t < e.q.L) { const [a, b] = tai(e.q, e.t); x.fillStyle = `rgba(${m},.2)`; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); x.fillStyle = `rgba(235,244,255,.95)`; x.beginPath(); x.arc(a, b, 1.7, 0, 7); x.fill() } else { const f = (e.t - e.q.L) / 90, [a, b] = e.q.P.at(-1); x.strokeStyle = `rgba(${m},${.6 * (1 - f)})`; x.lineWidth = 1.2; x.beginPath(); x.arc(a, b, 3 + f * 13, 0, 7); x.stroke() } }
  }
  dung(); addEventListener('resize', dung); if (!tinh) raf = requestAnimationFrame(ve)
  return () => { huy = true; cancelAnimationFrame(raf); removeEventListener('resize', dung) }
}
