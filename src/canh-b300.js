// Cảnh siêu máy tính DGX B300 ở trang bìa: mô hình bung lớp theo nhịp cuộn, mỗi lớp nối tới một lợi ích. Cách dựng lấy từ trang Dấu ấn MISA (mục 17).
const kep = (x, a = 0, z = 1) => Math.min(z, Math.max(a, x)), em = v => v * v * (3 - 2 * v)
/** kh: khung .sieu; trả về hàm dọn. */
export async function moSieu(kh, { nhe, tinh }) {
  const { moB300 } = await import('./gl/b300.js'), cv = kh.querySelector('canvas'), svg = kh.querySelector('.sieu-day'), nhan = [...kh.querySelectorAll('.sieu-nhan li')], so = nhan.map(l => l.querySelector('b')), goc = so.map(b => b.textContent)
  svg.innerHTML = nhan.map(() => '<line/><circle r="4"/>').join(''); const net = [...svg.querySelectorAll('line')], cham = [...svg.querySelectorAll('circle')], chu = kh.querySelector('.sieu-chu')
  let muot = tinh ? 1 : 0, da = false, luot = 0
  // Con số chạy từ 0 mỗi lần các lớp tách ra; "24/7" giữ nguyên
  const chaySo = () => { const l = ++luot, t0 = performance.now(), f = t => { if (l !== luot) return; const v = 1 - (1 - kep((t - t0) / 1300)) ** 3; so.forEach((b, i) => { if (goc[i].includes('/')) return; b.textContent = goc[i].replace(/\d+(,\d+)?/, s => { const n = parseFloat(s.replace(',', '.')) * v; return s.includes(',') ? n.toFixed(1).replace('.', ',') : String(Math.round(n)) }) }); if (v < 1) requestAnimationFrame(f); else so.forEach((b, i) => { b.textContent = goc[i] }) }; requestAnimationFrame(f) }
  const cuon = dt => { const r = kh.getBoundingClientRect(), p = tinh ? 1 : kep(-r.top / Math.max(1, r.height - innerHeight)); muot += (em(kep((p - .1) / .6)) - muot) * (tinh ? 1 : 1 - Math.exp(-dt * 7)); return muot }
  const sau = ({ diem, W, H }) => {   // xếp nhãn theo thứ tự các lớp, không bao giờ đè nhau
    const hien = kep((muot - .55) / .25), hep = W < 1000, doc = W < H; svg.style.opacity = hien; if (!hien) { nhan.forEach(l => { l.style.opacity = 0 }); da = false; return }
    if (muot > .6 && !da) { da = true; if (!tinh) chaySo() }
    const vt = nhan.map(l => diem(l.dataset.neo)), th = vt.map((_, i) => i).sort((a, b) => vt[a].y - vt[b].y), cao = nhan.map(l => l.offsetHeight + (hep ? 7 : 16)), dinh = hep ? 74 : 96, day = hep && doc ? chu.offsetTop - 6 : H - (hep ? 20 : 48), y = []
    let yy = dinh; for (const i of th) { y[i] = Math.max(vt[i].y - cao[i] / 2, yy); yy = y[i] + cao[i] } yy = day; for (const i of [...th].reverse()) { y[i] = Math.min(y[i], yy - cao[i]); yy = y[i] }
    for (const i of th) { const p = vt[i], rong = nhan[i].offsetWidth, x = hep ? W - rong - 12 : W - Math.max(rong + (W / H > 1.75 ? W * .042 : 20), W * .165), g = y[i] + cao[i] / 2; nhan[i].style.cssText = `opacity:${hien};transform:translate3d(${x.toFixed(1)}px,${g.toFixed(1)}px,0) translateY(-50%)`; for (const [k, v] of [['x1', p.x], ['y1', p.y], ['x2', x - 12], ['y2', g]]) net[i].setAttribute(k, v.toFixed(1)); cham[i].setAttribute('cx', p.x.toFixed(1)); cham[i].setAttribute('cy', p.y.toFixed(1)) } }
  return moB300(cv, { nhe, cuon, sau })
}
