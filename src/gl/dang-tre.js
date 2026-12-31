// Các dáng xếp của "lũy tre ánh sáng": cùng một bộ đốt tre, mỗi chuyên mục xếp thành một biểu tượng.
// Mỗi đốt = 8 số: tâm x,y,z + độ sáng (âm = đốt nhấn màu hổ phách); nửa trục x,y,z + bán kính (âm = lá tre).
const TAU = Math.PI * 2
function ngau(h) { return () => (h = (h * 16807) % 2147483647) / 2147483647 }
export const DANG = ['luy-tre', 'nam-cay', 'la-ban', 'van-tay', 'tieng-vong', 'ky-su', 'qua-cau', 'chan-troi']
/** Trả về Float32Array dài n*8 cho dáng d. */
export function xep(d, n) {
  const o = new Float32Array(n * 8), r = ngau(20270206 + d * 977); let i = 0
  const dot = (x, y, z, a, b, c, s, bk) => { if (i >= n) return false; o.set([x, y, z, s, a, b, c, bk], i++ * 8); return true }
  /** Đốt nối từ điểm p tới q, chừa khe nhỏ ở hai đầu như mắt tre. */
  const noi = (p, q, s, bk, khe = .94) => dot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, (q[0] - p[0]) / 2 * khe, (q[1] - p[1]) / 2 * khe, (q[2] - p[2]) / 2 * khe, s, bk)
  const duong = (f, k, s, bk, khe) => { for (let j = 0; j < k; j++) noi(f(j / k), f((j + 1) / k), typeof s === 'function' ? s(j / k) : s, bk, khe) }
  /** Chùm lá tre: một cành mảnh, đầu cành xòe vài lá thon rủ xuống. h = hướng trái/phải, k = cỡ. */
  const chum = (p, h, k, s, sl, ky = 1) => { const q = [p[0] + h * k * (.45 + r() * .5), p[1] + k * ky * (.1 + r() * .4), p[2] + (r() - .5) * k * .5]; if (!noi(p, q, s * .6, .008 * k ** .5, 1)) return
    for (let j = 0; j < sl; j++) { const a = -.95 + j / Math.max(1, sl - 1) * 1.5 + (r() - .5) * .3, l = k * (.62 + r() * .5), o1 = [q[0] - h * j * .05 * k, q[1] - r() * .04 * k, q[2]]; noi(o1, [o1[0] + h * Math.cos(a) * l, o1[1] + (Math.sin(a) * l - .16 * k) * ky, o1[2] + (r() - .5) * l * .7], s * (.55 + r() * .6), -k * (.05 + r() * .045), 1) } }
  ;[() => {   // lũy tre: thân thẳng, cao, thưa ở giữa để chừa chỗ cho hình chính
    // vài cành lá lớn ở tiền cảnh rủ vào hai góc trên
    for (const [x, y, z, h, k, sl, s] of [[-6.6, 3.3, 1.4, 1, 2, 7, .62], [-6.2, 2.1, .6, 1, 1.5, 6, .5], [6.6, 3.4, 1.4, -1, 2.1, 7, .62], [6.3, 2, .4, -1, 1.5, 6, .5], [-4.6, 3.9, 0, 1, 1.2, 5, .42], [4.7, 3.9, -.2, -1, 1.2, 5, .42]]) chum([x, y, z], h, k, s, sl)
    for (let c = 0; i < n; c++) {
      const z = 3 - r() * 26, xa = (3 - z) / 26, ben = r() < .5 ? -1 : 1, x = ben * ((1.6 + 5.5 * xa) + r() * (6 + 14 * xa)), bk = .022 + r() * r() * .05, ng = (r() - .5) * .1, dai = .62 + r() * .3, sg = .16 + .75 * r() * r(); let y = -7
      while (y < 11 && i < n) { const l = dai * (.85 + r() * .3), x0 = x + ng * (y + 5) + Math.sin(y * .2 + c) * .06; noi([x0, y, z], [x0 + ng * l, y + l, z], sg, bk, .965); if (y > -1.6 && y < 4 + xa * 7 && r() < .1 + .13 * Math.min(1, (y + 1.6) / 4)) chum([x0, y, z], r() < .5 ? -1 : 1, .55 + r() * .5 + xa * .35, .16 + sg * .75, 3 + (r() * 4 | 0)); y += l }
    }
  }, () => {   // năm cây tre: mỗi chuyên mục một thân lớn, vỏ đan từ nhiều sợi
    const m = Math.floor(n / 5), CAO = [6.6, 7.6, 8.6, 7.6, 6.6]
    for (let c = 0; c < 5; c++) { const x = (c - 2) * 3.1, het = (c + 1) * m, S = 26, T = 13, R = .2, cao = CAO[c]
      for (let k = 0; k < T; k++) { const y0 = -3.4 + cao * k / T, y1 = -3.4 + cao * (k + 1) / T
        for (let s = 0; s < S && i < het; s++) { const a = s / S * TAU, w = t => R * (1 - .12 * k / T) * (1 + .07 * Math.cos(t * TAU)); noi([x + Math.cos(a) * w(0), y0 + .05, Math.sin(a) * w(0)], [x + Math.cos(a) * w(.5) * .97, (y0 + y1) / 2, Math.sin(a) * w(.5) * .97], .34, .0085, 1); noi([x + Math.cos(a) * w(.5) * .97, (y0 + y1) / 2, Math.sin(a) * w(.5) * .97], [x + Math.cos(a) * w(1), y1 - .05, Math.sin(a) * w(1)], .34, .0085, 1) }
        for (let s = 0; s < 14 && i < het; s++) { const a = s / 14 * TAU, b = (s + 1) / 14 * TAU, q = R * 1.13 * (1 - .12 * k / T); noi([x + Math.cos(a) * q, y1, Math.sin(a) * q], [x + Math.cos(b) * q, y1, Math.sin(b) * q], 1, .011, 1) } }
      for (let k = 0; k < 9; k++) { const u = .4 + k * .066, y = -3.4 + cao * u; chum([x + (k % 2 ? 1 : -1) * R, y, .1], k % 2 ? 1 : -1, .5 + .18 * Math.sin(k * 2.1), .8, 5, 1.5) }
      for (let k = 0; i < het; k++) { const b = k % 2 ? 1 : -1, x1 = x + b * (.42 + (k >> 1) * .3 + r() * .22), z1 = -1 - r() * 2.4, h = cao * (.55 + r() * .75), sg = .1 + r() * .2; for (let y = 0; y < h && i < het;) { const l = .5 + r() * .24; noi([x1, -3.4 + y, z1], [x1, -3.4 + y + l, z1], sg, .016 + r() * .012, .95); y += l } } }
  }, () => {   // la bàn: mặt số chính xác, kim bốn cánh, một đầu kim hổ phách
    const v = (R, a, z = 0) => [Math.sin(a) * R, Math.cos(a) * R, z]
    for (const [R, k, s, b, z] of [[3.3, 220, .95, .013, 0], [3.2, 220, .3, .008, 0], [2.62, 180, .6, .009, .12], [1.5, 120, .5, .008, .24], [.42, 40, 1, .014, .5], [3.62, 260, .22, .008, -.2]]) duong(t => v(R, t * TAU, z), k, s, b, .8)
    for (let k = 0; k < 360; k++) { const a = k / 360 * TAU, l = k % 30 === 0 ? .42 : k % 10 === 0 ? .26 : k % 5 === 0 ? .17 : .09; noi(v(3.12, a), v(3.12 - l, a), k % 30 ? .5 : 1, k % 30 ? .007 : .015, 1) }
    const kim = (a, L, W, s, soi) => { for (const h of [-1, 1]) for (let k = 0; k <= soi; k++) { const u = k / soi, g = [Math.sin(a + h * Math.PI / 4) * W, Math.cos(a + h * Math.PI / 4) * W, .3], m = v(L, a, .3), t = [0, 0, .62], p = [t[0] + (g[0] - t[0]) * u, t[1] + (g[1] - t[1]) * u, t[2] + (g[2] - t[2]) * u]; duong(q => [p[0] + (m[0] - p[0]) * q, p[1] + (m[1] - p[1]) * q, p[2] + (m[2] - p[2]) * q], 7, (h > 0 ? 1 : .42) * s * (k === soi || k === 0 ? 1.1 : .62), k === soi ? .013 : .008, .93) } }
    kim(0, 3, .56, -1, 16); for (const a of [1, 2, 3]) kim(a * Math.PI / 2, 2.8, .52, .8, 12); for (let a = 0; a < 4; a++) kim(Math.PI / 4 + a * Math.PI / 2, 1.75, .36, .42, 7)
    while (i < n) { const a = r() * TAU, R = 3.9 + r() * r() * 4; const p = v(R, a, (r() - .5) * 2.5), l = .1 + r() * .35; noi(p, v(R + l, a, p[2]), .12 + r() * .3, .007, 1) }
  }, () => {   // dấu vân tay: "dấu ấn" của người MISA
    // tâm xoáy nhỏ, các đường vân vòng qua đỉnh rồi buông xuống và loe ra hai bên; cắt theo viền ngón tay
    const uon = (x, y) => { const X = x + .34 * Math.sin(y * .6 + .5) + .12 * Math.sin(y * 1.3), u = X / 2.95, w = y / 3.85; return u * u + w * w > 1 ? null : [X, y, .95 - (u * u + w * w) * 1.2] }
    for (let k = 1; k <= 31; k++) { const R = k * .132, chan = 5.2, L = Math.PI * R * 1.08 + 2 * chan, P = Math.round(L / .1), diem = []; let mo = 0
      for (let j = 0; j <= P; j++) { let c = j / P * L, x, y; if (c < chan) { const d = 1 - c / chan; x = R * (1 + .06 * d) + d * d * R * .3; y = -d * chan } else if (c > L - chan) { const d = 1 - (L - c) / chan; x = -R * (1 + .06 * d) - d * d * R * .26; y = -d * chan } else { const a = (c - chan) / (L - 2 * chan) * Math.PI; x = Math.cos(a) * R; y = Math.sin(a) * R * 1.12 } diem.push(uon(x, y + .35)) }
      for (let j = 0; j < P; j++) { if (mo > 0) { mo--; continue } if (r() < .03) { mo = 1 + (r() * 2 | 0); continue } const p = diem[j], q = diem[j + 1]; if (!p || !q) continue; const nh = k === 10 && j / P > .42 && j / P < .62; noi(p, q, nh ? -1 : .4 + .55 * Math.max(0, Math.sin(j * .09 + k * .8)), nh ? .027 : .022, .95) } }
    while (i < n) { const a = r() * TAU, R = 1.02 + r() * r() * .9; dot(Math.cos(a) * 3 * R, Math.sin(a) * 3.9 * R, -.6 - r() * 2.4, 0, .04 + r() * .14, 0, .07 + r() * .16, .008) }
  }, () => {   // tiếng vọng: các thân tre nhấp nhô theo vòng sóng (chiều cao động, tính trong shader)
    for (let k = 0; i < n; k++) { const R = .28 + k * .235, P = Math.max(6, Math.round(R * 17)); if (R > 9.5) { while (i < n) dot((r() - .5) * 16, -2 + r() * 7, (r() - .5) * 12, 0, .05, 0, .12, .008); break } for (let j = 0; j < P && i < n; j++) { const a = (j + (k % 2) * .5) / P * TAU; dot(Math.cos(a) * R, 0, Math.sin(a) * R, 0, .5, 0, k === 0 ? -1 : .3 + .55 / (1 + R * .35), .02) } }
  }, () => {   // ký sự: cuốn sách mở, dòng chữ là các đốt tre
    const cong = (u, h) => [u * 3.3, .62 * Math.sin(Math.min(1, u) * Math.PI * .78) * (1 + h * .55) + h * .1 * (1 - u) - .16 * u * u]
    for (const b of [-1, 1]) for (let t = 0; t < 7; t++) { const h = t / 6, tr = t === 6, D = 2.15, f = (u, v) => { const [x, y] = cong(u, h); return [b * x, y - 1 + h * .24, v * D] }
      for (const v of [-1, 1]) duong(u => f(u, v), 22, tr ? 1 : .3, tr ? .014 : .008, .92); duong(v => f(1, v * 2 - 1), 26, tr ? 1 : .34, tr ? .014 : .009, .9); duong(v => f(.015, v * 2 - 1), 20, .3, .009, .9)
      if (tr) for (let l = 0; l < 19; l++) { const v = -.86 + l * .0955; if (l === 6 || l === 13) continue; let u = .13; const dn = l === 5 || l === 12 || l === 18 ? .56 : .9; while (u < dn) { const w = .03 + r() * .1, e = Math.min(dn, u + w); duong(q => { const p = f(u + (e - u) * q, v); p[1] += .025; return p }, 2, l === 0 && b === 1 ? -1 : .4 + r() * .42, .0165, .99); u = e + .018 } } }
    for (let k = 0; k < 9; k++) { const g = .28 + k / 8 * 2.5; for (const v of [-1, 1]) duong(u => [Math.cos(g) * u * 3.05 * (1 - .06 * Math.sin(u * 3)), -.72 + Math.sin(g) * u * 2.5 + .3 * Math.sin(u * Math.PI) * Math.cos(g), v * 2.05], 14, .17, .007, .9); duong(v => [Math.cos(g) * 3.05 * .99, -.72 + Math.sin(g) * 2.5, (v * 2 - 1) * 2.05], 18, .3, .008, .9) }
    while (i < n) { const u = (r() - .5) * 6.5, k = r(); dot(u, .2 + k * k * 5, (r() - .5) * 4, 0, .03 + r() * .09, 0, .5 * (1 - k), .009) }
  }, () => {   // quả cầu thể thao: 32 múi, và các vệt chuyển động
    const g = (1 + Math.sqrt(5)) / 2, V = []; for (const [a, b, c] of [[0, 1, 3 * g], [1, 2 + g, 2 * g], [g, 2, 2 * g + 1]]) for (const s of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) for (const p of [[a, b, c], [b, c, a], [c, a, b]]) { const q = p.map((e, k) => e * s[k]); if (!V.some(w => Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]) < .01)) V.push(q) }
    const R = 2.45, cau = (p, k = 1) => { const l = Math.hypot(...p); return p.map(e => e / l * R * k) }
    for (let a = 0; a < 60; a++) for (let b = a + 1; b < 60; b++) if (Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2]) < 2.02) for (const [k, s, bk] of [[1, 1, .019], [.972, .42, .009], [1.02, .3, .007]]) duong(t => cau(V[a].map((e, j) => e + (V[b][j] - e) * t), k), 6, s, bk, .95)
    for (let k = 1; k < 24; k++) { const y = -1 + k / 12, q = Math.sqrt(1 - y * y), P = Math.round(8 + q * 42); for (let j = 0; j < P; j++) { const a = j / P * TAU, l = .03; noi([Math.cos(a) * q * R * .95, y * R * .95, Math.sin(a) * q * R * .95], [Math.cos(a + l) * q * R * .95, y * R * .95, Math.sin(a + l) * q * R * .95], .26, .007, 1) } }
    for (let k = 0; k < 46 && i < n - 40; k++) { const R2 = 2.95 + r() * 2.1, a0 = r() * TAU, dai = .5 + r() * 1.7, ng = -.42 + (r() - .5) * .24, P = Math.round(dai * 16), nh = k === 3; duong(t => { const a = a0 + t * dai, x = Math.cos(a) * R2, z = Math.sin(a) * R2; return [x * Math.cos(ng), x * Math.sin(ng) + (k % 5 - 2) * .06, z] }, P, t => nh ? -1 : (.1 + .8 * t) * (.4 + r() * .3), nh ? .02 : .011, .96) }
    while (i < n) { const a = r() * TAU, R2 = 3 + r() * 3.4; dot(Math.cos(a) * R2, (r() - .5) * 6, Math.sin(a) * R2, .05 + r() * .1, 0, 0, .12 + r() * .2, .007) }
  }, () => {   // chân trời: hai hàng tre dẫn tới vầng sáng
    for (let k = 0; k < 90; k++) { const z = 3 - k * .38, b = k % 2 ? -1 : 1, x = b * (4 + .5 * r()), S = Math.max(5, 12 - (k / 9 | 0)); for (let j = 0; j < S; j++) noi([x + b * j * .03, -2.6 + j * .62, z], [x + b * (j + 1) * .03, -2.6 + (j + 1) * .62, z], .35 + .5 * r(), .024, .95); for (let j = 0; j < 4; j++) chum([x + b * .1, -.4 + r() * (S - 4.5) * .62, z], r() < .72 ? -b : b, .6 + r() * .45 + k * .006, .5 + r() * .3, 4 + (r() * 3 | 0)) }
    for (const x of [-1.6, 0, 1.6]) duong(t => [x, -2.6, 3 - t * 36], 70, x ? .55 : .9, .014, x ? .9 : .55)
    for (const [R, s] of [[5.2, 1], [4.7, .5], [4.1, .36], [3.4, .26], [2.6, .2]]) duong(t => [Math.cos(t * Math.PI) * R, Math.sin(t * Math.PI) * R - 2.6, -26], 90, s, .03, .8)
    while (i < n) { const z = 2 - r() * 28; dot((r() < .5 ? -1 : 1) * (4.6 + r() * 9), -2.6 + r() * r() * 8, z, 0, .05 + r() * .3, 0, .08 + r() * .25, .012) }
  }][d]()
  return o
}
