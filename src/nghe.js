// Trình phát giọng đọc: sống qua các lần chuyển trang, tô sáng và cuộn theo đoạn đang đọc.
import G from './noi-dung/giong.json'
const $ = (s, g = document) => g.querySelector(s), gio = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, TOC = [1, 1.25, 1.5, .85]
export function moNghe({ cuon, tenBai }) {
  const m = $('#may'), a = $('audio', m), vach = $('input', m), choi = $('.may-choi', m), tuTai = new Set(); let id = null, doan = -2, keo = false, toc = 0, tuCuon = 0
  const trang = () => $('.bai')?.dataset.id ?? ($('#thu') ? 'thu-chuc-tet' : null)
  const ve = () => { const d = !a.paused; m.classList.toggle('dang', d); choi.setAttribute('aria-label', d ? 'Tạm dừng' : 'Phát'); document.querySelectorAll('[data-nghe]').forEach(n => { const c = d && n.dataset.nghe === id; n.classList.toggle('dang', c); n.setAttribute('aria-pressed', c) }) }
  const to = i => { document.querySelectorAll('.doc-den').forEach(e => e.classList.remove('doc-den')); if (i < 0 || trang() !== id) return; const e = id === 'thu-chuc-tet' ? $(`#thu [data-t="${i}"]`) : $(`.noi [data-i="${i}"]`); if (!e) return; e.classList.add('doc-den'); const r = e.getBoundingClientRect(); if (!a.paused && Date.now() - tuCuon > 3500 && (r.top < 90 || r.bottom > innerHeight - 130)) cuon(scrollY + r.top - Math.min(160, innerHeight * .2)) }
  const nhip = () => { const t = a.currentTime, D = G[id]; if (!D) return; if (!keo) { const p = t / D.s; vach.value = p * 1000; vach.style.setProperty('--p', p * 100 + '%') } $('.t1', m).textContent = gio(t); let i = -1; for (const [k, s] of D.d) if (s <= t + .05) i = k; if (i !== doan) { doan = i; to(i) } }
  function phat(moi) {
    if (id !== moi) { id = moi; doan = -2; a.src = `/giong/${id}.mp3`; a.playbackRate = TOC[toc]; $('b', m).textContent = tenBai(id); $('.t2', m).textContent = gio(G[id].s); if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: tenBai(id), artist: 'Tre Làng', album: 'Số Tết Đinh Mùi 2027' }) }
    m.hidden = false; document.body.classList.add('co-may'); a.paused ? a.play().catch(() => {}) : a.pause()
  }
  a.addEventListener('timeupdate', nhip); for (const e of ['play', 'pause', 'ended']) a.addEventListener(e, () => { ve(); if (e === 'ended') to(-1) }); a.addEventListener('ratechange', ve)
  a.addEventListener('error', () => { if (a.src) { $('b', m).textContent = 'Chưa tải được giọng đọc, anh/chị thử lại'; id = null } })
  choi.onclick = () => id && phat(id); vach.oninput = () => { keo = true; vach.style.setProperty('--p', vach.value / 10 + '%'); $('.t1', m).textContent = gio(vach.value / 1000 * G[id].s) }; vach.onchange = () => { keo = false; a.currentTime = vach.value / 1000 * G[id].s; tuCuon = 0; nhip() }
  $('.may-tocdo', m).onclick = e => { toc = (toc + 1) % TOC.length; a.playbackRate = TOC[toc]; e.target.textContent = String(TOC[toc]).replace('.', ',') + 'x' }
  $('[data-tatmay]', m).onclick = () => { a.pause(); m.hidden = true; document.body.classList.remove('co-may'); to(-1) }
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => { tuCuon = Date.now() }, { passive: true })
  document.addEventListener('click', e => { const n = e.target.closest('[data-nghe]'); if (n) phat(n.dataset.nghe) })
  if ('mediaSession' in navigator) for (const [k, f] of [['play', () => a.play()], ['pause', () => a.pause()], ['seekbackward', () => { a.currentTime -= 10 }], ['seekforward', () => { a.currentTime += 10 }]]) try { navigator.mediaSession.setActionHandler(k, f) } catch { }
  return { trangMoi() { doan = -2; ve(); if (id && !a.paused) nhip() } }
}
