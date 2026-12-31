// Tranh dê kết từ hạt sáng (thư chúc Tết).
const DPR = () => Math.min(devicePixelRatio || 1, 1.75)
export function de(cv, { tinh }) {
  const bao = cv.parentElement, im = bao.querySelector('.de-anh'); if (tinh) return () => {}
  let raf = 0, huy = false; bao.classList.add('cho-hat')
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; io.disconnect(); const D = (await import('./media/de.json')).default; if (huy) return
    const d = DPR(), W = bao.clientWidth, H = bao.clientHeight, c = im.getBoundingClientRect(), g = bao.getBoundingClientRect(), x = cv.getContext('2d'); cv.width = W * d; cv.height = H * d; x.scale(d, d)
    const k = Math.min(c.width / D.w, c.height / D.h), ox = c.left - g.left + (c.width - D.w * k) / 2, oy = c.top - g.top + (c.height - D.h * k) / 2, N = D.x.length, P = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = (.35 + Math.random() * .5) * W; P[i * 3] = ox + c.width / 2 + Math.cos(a) * r; P[i * 3 + 1] = oy + D.h * k / 2 + Math.sin(a) * r; P[i * 3 + 2] = (D.y[i] / D.h) * .9 + Math.random() * .35 }
    const mau = D.c.map(m => '#' + m), t0 = performance.now(), s = Math.max(1.6, k * 1.15)
    ;(function lap() { const t = (performance.now() - t0) / 1000; x.clearRect(0, 0, W, H); if (huy) return; const mo = Math.max(0, 1 - Math.max(0, t - 2.5) / 1.1); if (t > 2.3) bao.classList.remove('cho-hat'); if (!mo) { cv.remove(); return }
      x.globalAlpha = mo; for (let i = 0; i < N; i++) { const q = Math.min(1, Math.max(0, (t - P[i * 3 + 2]) / 1.25)), f = 1 - (1 - q) ** 4, w = (1 - f) * 34 * Math.sin(t * 3 + i); if (!q && i % 3) continue; x.fillStyle = mau[i]; x.fillRect(P[i * 3] + (ox + D.x[i] * k - P[i * 3]) * f + w, P[i * 3 + 1] + (oy + D.y[i] * k - P[i * 3 + 1]) * f, s, s) }
      raf = requestAnimationFrame(lap) })()
  }, { threshold: .3 }); io.observe(im)
  return () => { huy = true; io.disconnect(); cancelAnimationFrame(raf) }
}
