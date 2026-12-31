import './giao-dien/nen.css'; import './giao-dien/khung-so.css'; import './giao-dien/bia.css'; import './giao-dien/mo-trang.css'; import './giao-dien/bai.css'; import './giao-dien/so-do.css'; import './giao-dien/quang-cao.css'; import './giao-dien/ket.css'
import Lenis from 'lenis'; import gsap from 'gsap'; import { de } from './canh.js'; import { moNghe } from './nghe.js'; import { moMach } from './mach.js'; import ANH from './media/anh.json'
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)], HTML = document.documentElement
const tinh = matchMedia('(prefers-reduced-motion:reduce)').matches, cham = matchMedia('(pointer:coarse)').matches, nhe = cham || innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4
const coGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()
if (!coGL) HTML.classList.add('khong-gl')
history.scrollRestoration = 'manual'
const lenis = tinh ? null : new Lenis({ lerp: .115, wheelMultiplier: 1, touchMultiplier: 1.2 }); if (lenis) { gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0) }
const cuon = (y, ngay) => { if (!lenis || ngay) { lenis?.resize(); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }) } else { lenis.start(); lenis.resize(); lenis.scrollTo(y, { duration: 1.3, easing: t => 1 - (1 - t) ** 4 }) } }
addEventListener('cuon-toi', e => cuon(e.detail))
const tim = h => { try { return h && h.length > 1 ? document.getElementById(decodeURIComponent(h.slice(1))) : null } catch { return null } }
const toiNeo = (h, ngay) => { const e = tim(h); if (!e) return false; cuon(scrollY + e.getBoundingClientRect().top - (/^#(muc-|mo|thu)/.test(h) ? 0 : 84), ngay); return true }
const bao = (() => { let t; return s => { const b = $('.bao'); b.textContent = s; b.classList.add('co'); clearTimeout(t); t = setTimeout(() => b.classList.remove('co'), 2200) } })()
/* ---------- từng trang ---------- */
let don = []
function hienDan() {
  const ds = $$('.tb,.ld-o,.qc-chu>*,.thu-chu>*,.chu-chay>*,.chuong-dau>*,.dau-rieng,.mo-bai>*,blockquote,.noi>:is(.tin-o,.nguoi-o,.the-ds,.bang,.so-lieu,.chuyen-kh,.hop,.shine,h2,h3),.hst-chu>*,.qc-y,.bo-tuong .khung,.da-tindau,.vh-dai,.ks-lua,.tiep a').filter(e => e.getBoundingClientRect().top > innerHeight * .92); if (tinh) return
  const kh = $$('.noi .hinh,.noi .bo:not(.bo-tuong) .bo-luoi').filter(e => e.getBoundingClientRect().top > innerHeight * .92); kh.forEach(e => e.classList.add('mo-khung'))
  const ik = new IntersectionObserver(x => x.forEach(({ target: e, isIntersecting: b, boundingClientRect: r }) => { if (!b && r.top > 0) return; ik.unobserve(e); e.classList.add('ra'); setTimeout(() => e.classList.remove('mo-khung', 'ra'), 1500) }), { rootMargin: '0px 0px -14% 0px' }); kh.forEach(e => ik.observe(e)); don.push(() => ik.disconnect())
  ds.forEach(e => { e.classList.add('hien'); const i = [...e.parentElement.children].indexOf(e); if (!e.closest('.noi') || e.closest('.chuong-dau')) e.style.setProperty('--tre', Math.min(i, 5) * .07 + 's') })
  const io = new IntersectionObserver(x => x.forEach(({ target: e, isIntersecting: b, boundingClientRect: r }) => { if (b || r.top < 0) { e.classList.add('ra'); io.unobserve(e); setTimeout(() => { e.classList.remove('hien', 'ra'); e.style.removeProperty('--tre') }, 1700) } }), { rootMargin: '0px 0px -7% 0px' }); ds.forEach(e => io.observe(e)); don.push(() => io.disconnect())
}
function demSo() {
  if (tinh) return; const io = new IntersectionObserver(x => x.forEach(({ target: e, isIntersecting: b }) => { if (!b) return; io.unobserve(e); const s = e.dataset.dem, m = s.match(/\d[\d.,]*/); if (!m) return; const nhan = /^\d{1,3}(\.\d{3})+$/.test(m[0]), so = nhan ? +m[0].replace(/\./g, '') : +m[0].replace(',', '.'), le = nhan ? 0 : (m[0].split(',')[1] || '').length, o = { v: 0 }, cu = e.innerHTML; e.style.minWidth = e.offsetWidth + 'px'
    gsap.to(o, { v: so, duration: 1.7, ease: 'power3.out', onUpdate() { e.textContent = s.replace(m[0], nhan ? Math.round(o.v).toLocaleString('vi-VN') : o.v.toFixed(le).replace('.', ',')) }, onComplete() { e.innerHTML = cu; e.style.minWidth = '' } }) }), { threshold: .6 }); $$('[data-dem]').forEach(e => io.observe(e)); don.push(() => io.disconnect())
}
function soDo() {
  $$('[data-sodo]').forEach(f => {
    const ds = $$('[data-n],[data-c],.kt-giua li', f), so = e => e.dataset.n ?? e.dataset.c ?? [...e.parentElement.children].indexOf(e), N = new Set(ds.map(e => +so(e))).size; let i = 0, h = 0, giu = 0
    const chon = k => { i = k; ds.forEach(e => e.classList.toggle('chon', +so(e) === k)); f.classList.add('co-chon') }
    const io = new IntersectionObserver(([e]) => { clearInterval(h); if (!e.isIntersecting) return; f.classList.add('thay'); if (!tinh) h = setInterval(() => { if (Date.now() > giu) chon((i + 1) % N) }, 2200) }, { threshold: .2 }); io.observe(f)
    f.addEventListener('pointerover', e => { const n = e.target.closest('[data-n],[data-c]'); if (n) { giu = Date.now() + 5000; chon(+so(n)) } }); don.push(() => { clearInterval(h); io.disconnect() })
  })
}
function tienDo() {
  const n = $('.noi'), ol = $('.tre ol'); if (!n || !ol) return; const li = $$('li', ol), neo = li.map(l => tim($('a', l).getAttribute('href')))
  const f = () => { const r = n.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / r.height)); ol.style.setProperty('--p', p); let k = -1; neo.forEach((e, i) => { if (e && e.id !== 'chinh' && e.getBoundingClientRect().top < innerHeight * .42) k = i }); li.forEach((l, i) => { l.classList.toggle('qua', i <= k); l.classList.toggle('day', i === k) }) }
  addEventListener('scroll', f, { passive: true }); f(); don.push(() => removeEventListener('scroll', f))
}
function truot() { $$('[data-truot]').forEach(b => b.onclick = () => { const t = $('.truot'); t.scrollBy({ left: b.dataset.truot * Math.min(t.clientWidth * .8, 860), behavior: 'smooth' }) }) }
const R300 = { x: 2.05 }
let tre = null, luot = 0
async function batCanh() {
  const l = ++luot; $$('canvas[data-canh]').forEach(c => { if (c.dataset.canh === 'de') don.push(de(c, { tinh })) })
  const b = $('[data-canh=b300]'); if (b && coGL) { const { moB300 } = await import('./gl/b300.js'); if (l === luot) don.push(moB300(b, { nhe })) }
  const b2 = $('[data-canh=b300cuon]'); if (b2 && coGL) { const kh = b2.closest('.sieu'), em = v => v * v * (3 - 2 * v), { moB300 } = await import('./gl/b300.js'); if (l === luot) don.push(moB300(b2, { nhe, cuon: () => { const r = kh.getBoundingClientRect(), p = tinh ? .5 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))), v = em(Math.min(1, Math.max(0, (p - .24) / .36))), doc = innerWidth / innerHeight < 1; return { bung: v * 1.7, xoay: -.9 + p * 2.5, nghieng: .12 - v * .16, x: doc ? 0 : R300.x, to: (doc ? .86 : 1) - v * .26 } } })) }
  const gl = $('#gl'); if (gl && coGL) try { const { moLuyTre } = await import('./gl/luy-tre.js'); if (l !== luot) return; const g = moLuyTre(gl, { nhe, tinh }); tre = g; window.__gioi = g; don.push(() => { g.huy(); tre = null }) } catch (e) { console.warn('Không dựng được cảnh 3D, dùng nền tĩnh', e); HTML.classList.remove('co-gl'); HTML.classList.add('khong-gl') }
}
/** Bìa 3D: cuộn thì chữ Tre Làng tách ra, máy quay lao vào làng số, bay qua ba khu rồi tới ban lãnh đạo. */
async function bia() {
  const mo = $('#mo'), b = $('#bia'), cv = $('#bia3d'); if (!mo) return; const loe = $('.loe', mo), bo = $$('.bay-o', mo), O = [[.3, .47], [.51, .68], [.72, .89]]; let ba = null, het = false
  const kep = (x, a, z) => Math.min(1, Math.max(0, (x - a) / (z - a)))
  const f = () => { const r = mo.getBoundingClientRect(); if (r.bottom < -innerHeight) return; const p = Math.min(1, Math.max(0, -r.top / Math.max(1, mo.offsetHeight - innerHeight))); b.style.setProperty('--p', Math.min(p, .2).toFixed(4)); b.style.visibility = p > .17 ? 'hidden' : ''; b.inert = p > .08; ba?.tien(p); if (tinh) return
    loe.style.opacity = Math.max(kep(p, .185, .228) * (1 - kep(p, .24, .3)), kep(p, .955, 1)).toFixed(3)
    bo.forEach((e, i) => { const [x, y] = O[i], v = (p - x) / (y - x), hien = v > 0 && v < 1 && !!ba; e.style.visibility = hien ? 'visible' : 'hidden'; if (!hien) return; const vao = 1 - (1 - kep(v, 0, .34)) ** 3, ra = kep(v, .72, 1); e.style.opacity = (vao * (1 - ra)).toFixed(3); e.style.transform = `scale(${(.72 + vao * .28 + v * .08 + ra * ra * .9).toFixed(4)})`; e.firstElementChild.style.letterSpacing = `${(-.055 + (1 - vao) * .16).toFixed(4)}em` }) }
  addEventListener('scroll', f, { passive: true }); f(); const di = e => { if (e.pointerType === 'touch' || scrollY > innerHeight) return; b.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); b.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)) }; if (!tinh) addEventListener('pointermove', di, { passive: true })
  don.push(() => { het = true; removeEventListener('scroll', f); removeEventListener('pointermove', di); ba?.huy(); HTML.classList.remove('co-3d') }); if (!coGL) return
  try { const { moLangSo } = await import('./gl/lang-so.js'); if (het) return; ba = moLangSo(cv, { nhe, tinh, neo: $('.bia-ten', mo), anhNen: cv.dataset.nen, sanSang: () => HTML.classList.add('co-3d') }); window.__bia = ba; document.fonts?.ready.then(() => ba?.dat()); f() } catch (e) { console.warn('Không dựng được bìa 3D, dùng ảnh tĩnh', e) }
}
/** Ban lãnh đạo: bốn người cùng bước ra, rồi mỗi bài chiếm trọn một cảnh. */
function lanhDao() {
  const k = $('.ldx'); if (!k || tinh) return; k.classList.add('dien'); const mo = $('.ldx-mo', k), ds = $$('.ldc', k), tab = $('.ldx-tab', k), nut = $$('button', tab), hang = $$('.ldx-hang a', mo), D0 = 1.5, DAI = 1.45, TONG = D0 + DAI * ds.length
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
  tl.fromTo($('.ldx-nen img', mo), { scale: 1.25 }, { scale: 1, duration: D0 }, 0).fromTo($('h2', mo), { scale: 1.25, opacity: .0 }, { scale: 1, opacity: 1, duration: .3, ease: 'power2.out' }, 0).fromTo(hang, { yPercent: i => 34 + i * 7, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .42, stagger: .06, ease: 'power3.out' }, .04).fromTo($('p', mo), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .25 }, .3)
    .to(hang, { xPercent: i => [-34, -16, 16, 34][i], scale: 1.18, opacity: 0, duration: .42, ease: 'power2.in' }, D0 - .48).to([$('h2', mo), $('p', mo)], { opacity: 0, y: -60, duration: .3, ease: 'power1.in' }, D0 - .46).to(tab, { opacity: 1, duration: .25 }, D0 - .15).set(mo, { visibility: 'hidden' }, D0 + .12)
  ds.forEach((e, i) => { const t = D0 + i * DAI, A = $('.ldc-anh', e), C = [...$('.ldc-chu', e).children], n = $('.ldx-nen img', e), h = i % 2 ? 1 : -1
    tl.set(e, { visibility: 'visible', zIndex: i + 1 }, t - .12).fromTo(e, { clipPath: 'polygon(100% 0,100% 0,100% 100%,130% 100%)' }, { clipPath: 'polygon(-30% 0,100% 0,100% 100%,0% 100%)', duration: .34, ease: 'power2.inOut' }, t - .12)
      .fromTo(n, { scale: 1.3, xPercent: 5 }, { scale: 1.04, xPercent: -1.5, duration: DAI + .2 }, t - .12).fromTo(A, { xPercent: 26, scale: 1.14, opacity: 0 }, { xPercent: 0, scale: 1, opacity: 1, duration: .36, ease: 'power3.out' }, t).to(A, { scale: 1.045, duration: DAI - .36 }, t + .36)
      .fromTo(C, { opacity: 0, x: -70 }, { opacity: 1, x: 0, duration: .26, ease: 'power3.out', stagger: .05 }, t + .04) })
  tl.set({}, {}, TONG - .05)
  const f = ngay => { const b = k.getBoundingClientRect(); if ((b.top > innerHeight * 1.4 || b.bottom < -innerHeight) && ngay !== true) return; const p = Math.min(1, Math.max(0, (innerHeight * .55 - b.top) / (b.height - innerHeight * .45))); ngay === true ? tl.progress(p) : gsap.to(tl, { progress: p, duration: .5, ease: 'power2.out', overwrite: true }); const g = p * TONG; nut.forEach((e, i) => { const v = Math.min(1, Math.max(0, (g - D0 - i * DAI + .1) / DAI)); $('u', e).style.setProperty('--v', v.toFixed(3)); e.classList.toggle('dang', v > 0 && v < 1 || i === 3 && v === 1) }) }
  const toi = i => cuon(scrollY + k.getBoundingClientRect().top + (k.offsetHeight - innerHeight * .45) * (D0 + i * DAI + .62) / TONG - innerHeight * .55); nut.forEach((e, i) => e.onclick = () => toi(i))
  addEventListener('scroll', f, { passive: true }); f(true); don.push(() => { removeEventListener('scroll', f); gsap.killTweensOf(tl); tl.kill() })
}
/** Mở chuyên mục: ảnh bài đinh nở từ tâm hình 3D ra tràn màn hình. Cảnh DGX B300 đổi chữ theo nhịp cuộn. Hành lang 15 tin trôi ngang. Thẻ so le trôi lệch nhịp. */
function chuyenMuc() {
  if (tinh) return; const kep = (x, a, z) => Math.min(1, Math.max(0, (x - a) / (z - a))), em = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, P = e => { const r = e.getBoundingClientRect(); return r.top > innerHeight || r.bottom < -80 ? null : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) }
  const mm = $$('.mm').map(e => ({ e, a: $('.mm-anh', e), i: $('.mm-anh img', e), c: $('.mm-chu', e), t: $('.mm-ten', e), b: $('.mm-bai', e), cy: +e.dataset.cy || 50 })); mm.forEach(x => x.e.classList.add('dien')); const s3 = $('.sieu'); s3?.classList.add('dien'); const hl = innerWidth > 900 && !cham ? $('.hl') : null, tr = hl && $('.truot', hl), va = hl && $('.hl-vach', hl); let xa = 0
  const do_ = () => { if (!hl) return; hl.classList.add('dien'); xa = tr.scrollWidth - innerWidth; hl.style.height = innerHeight + xa * .86 + 'px' }; do_()
  const f = () => { const doc = innerWidth / innerHeight < 1
    for (const x of mm) { const p = P(x.e); if (p === null) continue; const v = em(kep(p, .2, .68)), cx = doc ? 50 : 72, cy = doc ? 32 : x.cy, w0 = doc ? 15 : 7, h0 = doc ? 7 : 11, T = (cy - h0) * (1 - v), D = (100 - cy - h0) * (1 - v), L = (cx - w0) * (1 - v), R = (100 - cx - w0) * (1 - v), g = 22 * (1 - v); x.b.style.visibility = p > .17 ? 'visible' : 'hidden'; x.a.style.opacity = kep(p, .17, .24)
      x.a.style.clipPath = `polygon(calc(${L}% + ${g}px) ${T}%,${100 - R}% ${T}%,${100 - R}% calc(${100 - D}% - ${g}px),calc(${100 - R}% - ${g}px) ${100 - D}%,${L}% ${100 - D}%,${L}% calc(${T}% + ${g}px))`; x.i.style.transform = `scale(${(1.3 - v * .3).toFixed(4)})`; x.c.style.opacity = (1 - kep(p, .34, .5)).toFixed(3); x.c.style.transform = `translate3d(${(-kep(p, .3, .52) * 9).toFixed(2)}vw,0,0)`; const t = kep(p, .64, .8); x.t.style.opacity = t.toFixed(3); x.t.style.transform = `translate3d(0,${((1 - t) * 46).toFixed(1)}px,0)` }
    if (s3) { const p = P(s3); if (p !== null) { s3.style.setProperty('--c1', (1 - kep(p, .34, .42)).toFixed(3)); s3.style.setProperty('--c2', kep(p, .46, .56).toFixed(3)); s3.classList.toggle('sau', p > .44) } }
    if (hl) { const p = P(hl); if (p !== null) { tr.style.transform = `translate3d(${(-p * xa).toFixed(1)}px,0,0)`; va.style.setProperty('--v', p.toFixed(4)) } } }
  const r = () => { do_(); f() }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', r); f(); document.fonts?.ready.then(r); don.push(() => { removeEventListener('scroll', f); removeEventListener('resize', r) })
}
/** Thanh đầu trang luôn đứng yên; chỉ hiện nền khi đã rời đầu trang. */
function dauTrang() { const h = $('.dt'); let cu = null; const f = () => { const d = scrollY > 40; if (d !== cu) h.classList.toggle('dac', cu = d) }; addEventListener('scroll', f, { passive: true }); f(); don.push(() => removeEventListener('scroll', f)) }
/** Hiệu ứng chỉ chạy khi phần đó nằm trong màn hình; banner lệch lớp theo cuộn và chuột; khung ảnh nghiêng theo chuột. */
function song() {
  if (tinh) return; const io = new IntersectionObserver(x => x.forEach(e => e.target.classList.toggle('song', e.isIntersecting)), { rootMargin: '-4% 0px -4% 0px' }); $$('.khung,[data-qc],.ket,.thu-de').forEach(e => { if (!e.closest('.bo-tuong') || !nhe) io.observe(e) })
  const q = $$('[data-qc]'), f = () => { for (const e of q) if (e.classList.contains('song')) { const b = e.getBoundingClientRect(); e.style.setProperty('--cu', ((b.top + b.height / 2 - innerHeight / 2) / innerHeight).toFixed(3)) } }; addEventListener('scroll', f, { passive: true }); f()
  let ng = null; const di = e => { if (e.pointerType === 'touch') return; const n = e.target.closest?.('.nghieng,[data-qc]'); if (ng && ng !== n) { ng.style.setProperty('--rx', 0); ng.style.setProperty('--ry', 0) } ng = n; if (!n) return; const b = n.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width * 2 - 1).toFixed(3), y = ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3); if (n.matches('[data-qc]')) n.style.setProperty('--mx', x); else { n.style.setProperty('--rx', x); n.style.setProperty('--ry', y) } }
  if (!cham) addEventListener('pointermove', di, { passive: true }); don.push(() => { io.disconnect(); removeEventListener('scroll', f); removeEventListener('pointermove', di) })
}
/** Trích dẫn lớn: từng chữ sáng lên theo nhịp cuộn. */
function trichDan() {
  if (tinh) return; const ds = $$('[data-chu-sang]').map(p => { const t = p.textContent.split(/( )/); p.textContent = ''; const w = []; for (const c of t) { if (c === ' ') { p.append(' '); continue } const i = document.createElement('span'); i.className = 'w'; i.textContent = c; p.append(i); w.push(i) } return { p, w, n: -1 } }); if (!ds.length) return
  const f = () => { for (const d of ds) { const b = d.p.getBoundingClientRect(); if (b.top > innerHeight * 1.2 || b.bottom < -200) { if (b.bottom < -200 && d.n < d.w.length) { d.w.forEach(e => e.classList.add('s')); d.n = d.w.length } continue } const p = (innerHeight * .86 - b.top) / (b.height + innerHeight * .26), n = Math.max(d.n, Math.min(d.w.length, Math.ceil(p * d.w.length))); if (n !== d.n) { d.w.forEach((e, i) => e.classList.toggle('s', i < n)); d.n = n } } }
  addEventListener('scroll', f, { passive: true }); f(); don.push(() => removeEventListener('scroll', f))
}
/** Phần kết: mỗi thông điệp chiếm trọn màn hình, từng chữ dựng lên rồi lao qua người xem; cuối cùng cả ba hội tụ cùng đội ngũ. Chạy theo cuộn. */
function ket() {
  const k = $('.ket'); if (!k || tinh) return; k.classList.add('dien'); const S = $('.ket-dinh', k), mo = $('.ket-mo', k), kb = $$('.kb', k), tia = $('.ket-tia', k), nhom = $('.ket-nhom', k), chia = $('.ket-chia', k)
  const to = kb.map(e => { const d = document.createElement('div'); d.className = 'kt'; d.setAttribute('aria-hidden', 'true'); for (const x of $('.kb-lon', e).children) { if (x.matches('.t-ai')) { d.append(x.cloneNode(true)); continue } const s = document.createElement('span'); s.className = x.matches('.kb-l') ? 'to' : 'be'; x.textContent.split(' ').forEach((w, i) => { if (i) s.append(' '); for (const c of w) { const u = document.createElement('span'); u.className = 'ch'; u.style.display = 'inline-block'; u.textContent = c; s.append(u) } }); d.append(s) } const p = document.createElement('span'); p.className = 'phu'; p.textContent = $('.kb-phu', e).textContent; d.append(p); S.append(d); return d })
  let tl, rong = 0; const dung = () => {
    tl?.kill(); gsap.set([mo, ...kb, nhom, chia, tia, ...to, ...$$('.ch,.t-ai,.phu', S)], { clearProps: 'transform,opacity' }); const s = S.getBoundingClientRect(), b = mo.getBoundingClientRect(), z = Math.min(s.width * .8 / b.width, 3)
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } }).set(mo, { x: s.left + (s.width - b.width * z) / 2 - b.left, y: s.top + s.height / 2 - b.top - b.height / 2, scale: z }, 0).set(kb, { opacity: 0 }, 0).set(nhom, { opacity: 0, y: 90 }, 0).set(chia, { opacity: 0, y: 24 }, 0)
      .to(mo, { opacity: 0, y: '-=90', duration: .45, ease: 'power1.in' }, .4)
    to.forEach((e, i) => { const t = .8 + i * 1.5, c = $$('.ch,.t-ai', e), p = $('.phu', e)
      tl.set(e, { opacity: 1 }, t).fromTo(e, { scale: .8 }, { scale: 1, duration: 1.1, ease: 'power2.out' }, t).fromTo(c, { opacity: 0, yPercent: 45 }, { opacity: 1, yPercent: 0, duration: .3, ease: 'power2.out', stagger: .45 / c.length }, t).fromTo(p, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .3 }, t + .45)
        .fromTo(tia, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: .8, duration: .4, ease: 'power2.out', immediateRender: false }, t).to(tia, { opacity: 0, duration: .4 }, t + .4)
        .to(e, { scale: 1.5, opacity: 0, duration: .36, ease: 'power2.in' }, t + 1.2) })
    const c = 5.2; tl.set(mo, { x: 0, y: 24, scale: 1 }, c).to(mo, { opacity: 1, y: 0, duration: .4 }, c); kb.forEach((e, i) => tl.fromTo(e, { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: .5, ease: 'power2.out', immediateRender: false }, c + .06 + i * .16))
    tl.to(nhom, { opacity: 1, y: 0, duration: .75, ease: 'power2.out' }, c + .15).to(chia, { opacity: 1, y: 0, duration: .4 }, c + .6).set(chia, {}, c + 1.6); f(true)
  }
  const f = ngay => { const b = k.getBoundingClientRect(); if (b.top > innerHeight * 1.5 && ngay !== true) return; const p = Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); ngay === true ? tl.progress(p) : gsap.to(tl, { progress: p, duration: .45, ease: 'power2.out', overwrite: true }) }, r = () => { if (innerWidth !== rong) { rong = innerWidth; dung() } }
  rong = innerWidth; dung(); document.fonts?.ready.then(() => k.isConnected && dung()); addEventListener('scroll', f, { passive: true }); addEventListener('resize', r); don.push(() => { removeEventListener('scroll', f); removeEventListener('resize', r); gsap.killTweensOf(tl); tl.kill() })
}
/** Bụi sáng bay lên trong banner, chỉ vẽ khi banner đang ở trong màn hình. */
function bui() {
  if (tinh) return; const ds = $$('[data-bui]').map(c => { const [r, g, b] = c.dataset.bui.match(/\w\w/g).map(x => parseInt(x, 16)), n = nhe ? 26 : 54, h = document.createElement('canvas'), x = h.getContext('2d'); h.width = h.height = 48; const q = x.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, '#fff'); q.addColorStop(.16, `rgba(${r},${g},${b},.8)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, 48, 48)
    return { c, x: c.getContext('2d'), h, cha: c.closest('[data-qc]'), w: 0, p: Array.from({ length: n }, () => ({ x: .3 + Math.random() * .7, y: Math.random(), v: .018 + Math.random() * .05, s: 3 + Math.random() ** 3 * 20, a: Math.random() * 6.3 })) } }); if (!ds.length) return
  let cu = 0; const ve = t => { const dt = Math.min(.05, t - cu); cu = t; for (const d of ds) { if (!d.cha.classList.contains('song')) continue; const W = d.c.clientWidth, H = d.c.clientHeight; if (d.w !== W) { d.w = d.c.width = W; d.c.height = H } d.x.clearRect(0, 0, W, H); for (const p of d.p) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 1.05; p.x = .3 + Math.random() * .7 } d.x.globalAlpha = .28 + .62 * Math.max(0, Math.sin(t * 1.1 + p.a)); const s = p.s; d.x.drawImage(d.h, (p.x + Math.sin(t * .35 + p.a) * .012) * W - s / 2, p.y * H - s / 2, s, s) } } }
  gsap.ticker.add(ve); don.push(() => gsap.ticker.remove(ve))
}
function zalo() {
  const n = $$('.zalo-share-button'); if (!n.length) return; if (window.ZaloSocialSDK) { try { window.ZaloSocialSDK.reload() } catch { } return }
  if ($('#zalo-sdk')) return; const nap = () => { if ($('#zalo-sdk')) return; const s = document.createElement('script'); s.id = 'zalo-sdk'; s.src = 'https://sp.zalo.me/plugins/sdk.js'; s.async = true; document.head.append(s) }
  addEventListener('load', () => setTimeout(nap, 2500), { once: true }); if (document.readyState === 'complete') setTimeout(nap, 2500); n.forEach(e => e.addEventListener('pointerenter', nap, { once: true }))
}
function vaoTrang() { trichDan(); ket(); bui(); song(); hienDan(); demSo(); soDo(); tienDo(); bia(); lanhDao(); chuyenMuc(); truot(); dauTrang(); zalo(); batCanh() }
/* ---------- chuyển trang ---------- */
const kho = new Map(); let dangDi = 0
const lay = p => { if (!kho.has(p)) kho.set(p, fetch(p).then(r => { if (!r.ok) throw r.status; return r.text() }).catch(e => { kho.delete(p); throw e })); return kho.get(p) }
const cung = a => a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !/\.\w{2,4}$/.test(a.pathname)
async function di(url, { lui, y = 0 } = {}) {
  const u = new URL(url, location.href), n = ++dangDi; if (lui !== true) { history.replaceState({ y: scrollY }, ''); }
  const man = $('.man'), ong = $$('.man i'), pTrang = lay(u.pathname); pTrang.catch(() => { })
  man.style.visibility = 'visible'; lenis?.stop(); if (!tinh) await gsap.to(ong, { scaleY: 1, duration: .5, ease: 'power3.inOut', stagger: .035 })
  let t; try { t = await pTrang } catch { location.href = u.href; return } if (n !== dangDi) return
  const D = new DOMParser().parseFromString(t, 'text/html'), moi = D.querySelector('main'); if (!moi) { location.href = u.href; return }
  luot++; don.splice(0).forEach(f => { try { f() } catch (e) { console.warn(e) } }); HTML.classList.remove('co-gl'); $('main').replaceWith(document.adoptNode(moi)); document.title = D.title; const may = document.body.classList.contains('co-may'); document.body.className = D.body.className; document.body.classList.toggle('co-may', may)
  for (const s of ['link[rel=canonical]', 'meta[name=description]']) { const a = $(s), b = D.querySelector(s); if (a && b) a.replaceWith(document.adoptNode(b)) }
  if (!lui) history.pushState({ y: 0 }, '', u.href); lenis?.start(); cuon(0, true); if (!(u.hash && toiNeo(u.hash, true)) && y) cuon(y, true); vaoTrang(); nghe.trangMoi(); $('main').focus({ preventScroll: true })
  if (!tinh) { gsap.set(ong, { transformOrigin: i => i % 2 ? '50% 100%' : '50% 0' }); await gsap.to(ong, { scaleY: 0, duration: .62, ease: 'power3.inOut', stagger: .035, delay: .06 }); gsap.set(ong, { clearProps: 'all' }) } if (n === dangDi) man.style.visibility = ''
}
let duongCu = location.pathname
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a = e.target.closest('a')
  if (a && cung(a)) {
    const ml = $('#muc-luc'); if (ml.open) ml.close()
    if (a.pathname === location.pathname) { e.preventDefault(); if (a.hash) { toiNeo(a.hash); history.replaceState({ y: scrollY }, '', a.hash) } else cuon(0); return }
    e.preventDefault(); duongCu = a.pathname; di(a.href); return
  }
  const nut = e.target.closest('button,[data-chia],.c-zalo'); if (!nut) return
  if (nut.dataset.mo) { $('#' + nut.dataset.mo).showModal(); lenis?.stop() }
  if (nut.hasAttribute('data-dong')) nut.closest('dialog').close()
  if (nut.dataset.chia === 'fb') { e.preventDefault(); const w = window.open(nut.href, 'chia-fb', 'width=640,height=620'); if (!w) window.open(nut.href, '_blank', 'noopener') }
  if (nut.dataset.chep) { const l = nut.dataset.chep; navigator.clipboard?.writeText(l).then(() => bao('Đã sao chép liên kết'), () => prompt('Sao chép liên kết này:', l)) }
  if (nut.classList.contains('c-zalo') && !$('iframe', nut)) { const l = nut.dataset.href; if (navigator.share) navigator.share({ title: document.title, url: l }).catch(() => { }); else navigator.clipboard?.writeText(l).then(() => bao('Đã sao chép liên kết, anh/chị dán vào Zalo giúp nhé')) }
  if (nut.dataset.phong) { const f = nut.dataset.phong, a = ANH[f], p = $('#phong'), i = $('img', p); if (!a) return; i.src = `/anh/${f}-${a.b}-${a.co.find(w => w >= Math.min(innerWidth * devicePixelRatio, 1600)) ?? a.co.at(-1)}.webp`; i.alt = $('p', p).textContent = nut.dataset.chu || ''; p.showModal(); lenis?.stop() }
})
$$('dialog').forEach(d => { d.addEventListener('close', () => { lenis?.start(); $('img', d)?.removeAttribute('src') }); d.addEventListener('click', e => { if (e.target === d) d.close() }); d.setAttribute('data-lenis-prevent', '') })
addEventListener('popstate', e => { if (location.pathname === duongCu) { if (location.hash) toiNeo(location.hash); return } duongCu = location.pathname; di(location.href, { lui: true, y: e.state?.y || 0 }) })
addEventListener('pagehide', () => history.replaceState({ y: scrollY }, ''))
if (matchMedia('(hover:hover)').matches) document.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a && cung(a) && a.pathname !== location.pathname) lay(a.pathname).catch(() => { }) }, { passive: true })
const TEN = Object.fromEntries($$('#muc-luc li a').map(a => [a.pathname.split('/').pop(), a.textContent])); const nghe = moNghe({ cuon, tenBai: id => TEN[id] || 'Thư chúc Tết' })
moMach($('#mach'), { tinh, nhe }); const y0 = history.state?.y; vaoTrang(); if (location.hash) requestAnimationFrame(() => toiNeo(location.hash, true)); else if (y0) cuon(y0, true)
document.fonts?.ready.then(() => { lenis?.resize(); if (location.hash && scrollY < 5) toiNeo(location.hash, true) })
