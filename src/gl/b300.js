// Bộ xử lý trong hệ thống NVIDIA DGX B300 (mô hình dựng bằng mã, dùng lại từ trang Dấu ấn MISA): tự xoay, kéo để ngắm, tự tách lớp.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { taoGPU } from './gpu-b300.js'
/** Đồng hồ khung hình: số giây từ lần gọi trước. */
const dongHo = () => { let c = performance.now(); return { getDelta() { const n = performance.now(), d = (n - c) / 1000; c = n; return d } } }
export function moB300(cv, { nhe, cuon }) {   // cuon(): trả về {bung, xoay, lui} khi mô hình chạy theo nhịp cuộn
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.setPixelRatio(Math.min(devicePixelRatio, nhe ? 1.6 : 1.75))
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(32, 1, .1, 100), pm = new THREE.PMREMGenerator(r), et = pm.fromScene(new RoomEnvironment(), .04).texture; s.environment = et; pm.dispose()
  const a = new THREE.DirectionalLight(0xeaffd8, 2.2); a.position.set(4, 7, 6); const b = new THREE.PointLight(0x76d000, 70, 30); b.position.set(-6, 1.5, 3); s.add(a, b)
  const g = taoGPU({ chatLuong: nhe ? 'thap' : 'cao' }), k = new THREE.Group(); k.add(g.group); s.add(k)
  const hop = new THREE.Box3().setFromObject(g.group), co = hop.getSize(new THREE.Vector3()), tam = hop.getCenter(new THREE.Vector3()); g.group.position.sub(tam); const R = Math.hypot(co.x, co.y, co.z) / 2
  const muot = THREE.MathUtils.smoothstep, tach = t => { const q = t % 11; return (muot(q, 2.2, 5) - muot(q, 8, 10.4)) * 1.6 }
  let W = 0, raf = 0, chay = false, T = 0, xoay = -.5, v = 0, keo = null, nghi = 0; const dong = dongHo()
  const dat = () => { W = cv.clientWidth; const H = cv.clientHeight; if (!W || !H) return; r.setSize(W, H, false); c.aspect = W / H; const d = R * 1.12 / Math.sin(c.fov * Math.PI / 360) / Math.min(1, c.aspect * .98); c.position.set(0, d * .5, d * .87); c.lookAt(0, 0, 0); c.updateProjectionMatrix(); if (!chay) ve() }
  const ve = () => { const dt = Math.min(.05, dong.getDelta()); T += dt; if (!keo) { v += ((T - nghi > 2 || !nghi ? .22 : 0) - v) * Math.min(1, dt * 2); xoay += v * dt } k.rotation.set(.08 * Math.sin(T * .5), xoay, 0); const q = cuon?.(); if (q) { k.rotation.set(.1 * Math.sin(T * .5) + q.nghieng, q.xoay + (keo ? 0 : Math.sin(T * .3) * .06) + xoay * .15, 0); k.position.x = q.x * c.aspect; k.scale.setScalar(q.to) } g.capNhat(q ? q.bung : tach(T), T); r.render(s, c) }
  const lap = () => { if (!chay) return; raf = requestAnimationFrame(lap); ve() }, bat = x => { if (x === chay) return; chay = x; if (x) { dong.getDelta(); lap() } else cancelAnimationFrame(raf) }
  const xuong = e => { keo = e.clientX; cv.setPointerCapture?.(e.pointerId) }, di = e => { if (keo === null) return; const d = e.clientX - keo; keo = e.clientX; xoay += d * .008; v = d * .3 }, len = () => { keo = null; nghi = T }
  cv.addEventListener('pointerdown', xuong); cv.addEventListener('pointermove', di); cv.addEventListener('pointerup', len); cv.addEventListener('pointercancel', len)
  const io = new IntersectionObserver(([e]) => bat(e.isIntersecting)), ro = new ResizeObserver(dat); io.observe(cv); ro.observe(cv); dat()
  return () => { bat(false); io.disconnect(); ro.disconnect(); s.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose?.()) }); et.dispose(); r.dispose() }
}
