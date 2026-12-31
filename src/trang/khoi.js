// Dựng từng khối nội dung của bài. data-i là số thứ tự khối, dùng để tô sáng đoạn đang được đọc.
import { ANH, anh, icon, kd, kt, esc } from './chu.js'
const dam = (t, ds = []) => { let h = kd(t); for (const d of ds) h = h.replace(kd(d), `<strong>${kd(d)}</strong>`).replace(esc(d), `<strong>${esc(d)}</strong>`); return h }
const chuthich = c => c ? `<figcaption>${kd(c)}</figcaption>` : ''
const mo = (f, cap) => ` data-phong="${f}" data-chu="${esc(cap)}"`
const cung = (cx, cy, r, a, b) => { const p = t => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`; return [p(a), p(b)] }
const vanh = (cx, cy, r1, r2, a, b) => { const [p, q] = cung(cx, cy, r2, a, b), [s, t] = cung(cx, cy, r1, a, b), l = b - a > Math.PI ? 1 : 0; return `M${p}A${r2} ${r2} 0 ${l} 1 ${q}L${t}A${r1} ${r1} 0 ${l} 0 ${s}Z` }
const R = Math.PI / 180

/* ---------- Sơ đồ động ---------- */
function soSanh(x) {
  const IC = ['chat', 'nao', 'tim', 'sach', 'dc', 'nhanh', 'khien', 'viec', 'tang'], MAU = BAC, VI = ['tim', 'nao', 'viec', 'rang', 'khien', 'hoc']
  const goc = [-120, -60, 0, 60, 120, 180]
  const doan = x.vong.map((t, i) => { const a = goc[i] - 28.6, b = goc[i] + 28.6, m = goc[i] * R, X = 200 + 148 * Math.cos(m), Y = 200 + 148 * Math.sin(m); const c = t === 'Lên kế hoạch' ? ['Lên', 'kế hoạch'] : [t]
    return `<g class="manh" data-n="${i}" style="${mauO(MAU[i])}"><path d="${vanh(200, 200, 112, 188, a * R, b * R)}"/><g transform="translate(${X - 13} ${Y - 30}) scale(1.08)">${icon(VI[i]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>${c.map((s, k) => `<text x="${X}" y="${Y + 17 + k * 16}">${s}</text>`).join('')}</g>` }).join('')
  const cot = (d, lop) => `<div class="ss-cot ${lop}"><h4>${d[0]}</h4><ol>${d.slice(1).map((c, i) => `<li data-c="${i}">${icon(IC[i])}<div><b>${kd(c[0])}</b><span>${kd(c[1])}</span></div></li>`).join('')}</ol></div>`
  const cap = x.trai.slice(1).map((c, i) => `<li>${icon(IC[i])}<div class="ss-doi"><div><b>${kd(c[0])}</b><span>${kd(c[1])}</span></div><div><b>${kd(x.phai[i + 1][0])}</b><span>${kd(x.phai[i + 1][1])}</span></div></div></li>`).join('')
  return `<figure class="so-do ss" data-sodo="ss"><figcaption class="sd-ten"><span class="cam">CON NGƯỜI</span> VÀ <span class="lam">AI AGENT</span></figcaption><div class="ss-luoi">${cot(x.trai, 'cam')}<div class="ss-vong"><svg viewBox="0 0 400 400" role="img" aria-label="Sáu năng lực: ${x.vong.join(', ')}"><circle class="vien" cx="200" cy="200" r="196"/><circle class="chay" cx="200" cy="200" r="196"/>${doan}</svg>${anh(x.f, 'Con người và AI Agent cùng suy nghĩ', { co: '300px', lop: 'ss-anh' })}</div>${cot(x.phai, 'lam')}</div><div class="ss-dt"><div class="ss-dau"><b>CON NGƯỜI</b><b>AI AGENT</b></div><ol>${cap}</ol></div></figure>`
}
/** Bậc xanh dùng chung cho mọi sơ đồ, thay cho mỗi ô một màu. */
const BAC = ['#2b5be0', '#1b46b8', '#3569ea', '#17399c', '#2450cc', '#1f49b0']
/** Làm đậm màu nền vừa đủ để chữ trắng trên đó đạt tương phản 4,6 (chuẩn WCAG AA). */
function damMau(h) {
  let v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const f = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  while (1.05 / (.2126 * f(v[0]) + .7152 * f(v[1]) + .0722 * f(v[2]) + .05) < 4.6) v = v.map(c => c * .98)
  return '#' + v.map(c => Math.round(c).toString(16).padStart(2, '0')).join('')
}
/** Màu sáng (vàng, cam) giữ nguyên và dùng chữ xanh đậm; màu khác làm đậm rồi dùng chữ trắng. */
function mauO(h) {
  const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).map(c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), sang = .2126 * v[0] + .7152 * v[1] + .0722 * v[2] > .27
  return sang ? `--m:${h};--chu:#0b1b45` : `--m:${damMau(h)}`
}
function amis(x) {
  const n = 5, doan = x.x.map(([a, b, m], i) => { const g = -90 + i * 72, p = (g - 35.2) * R, q = (g + 35.2) * R, duoi = i === 2 || i === 3, mk = (r) => { const [s, e] = duoi ? cung(300, 300, r, q, p) : cung(300, 300, r, p, q); return `M${s}A${r} ${r} 0 0 ${duoi ? 0 : 1} ${e}` }
    const r1 = b ? (duoi ? 219 : 224) : (duoi ? 213 : 206), r2 = duoi ? 246 : 196
    return `<g class="manh" data-n="${i}" style="${mauO(BAC[i])}"><path d="${vanh(300, 300, 170, 264, p, q)}"/><path id="am${i}a" d="${mk(r1)}" fill="none"/><path id="am${i}b" d="${mk(r2)}" fill="none"/><text><textPath href="#am${i}a" startOffset="50%">${a}</textPath></text>${b ? `<text><textPath href="#am${i}b" startOffset="50%">${b}</textPath></text>` : ''}</g>` }).join('')
  const nhom = x.x.map(([a, b, m, sp], i) => `<li class="nh nh${i}" data-n="${i}" style="${mauO(BAC[i])}"><h4>${a}${b ? ' ' + b : ''}</h4><ul>${sp.map(([t, f]) => `<li>${anh('ic-' + f, '', { co: '36px' })}<span>${kd(t)}</span></li>`).join('')}</ul></li>`).join('')
  return `<figure class="so-do am" data-sodo="am"><div class="am-vong"><svg viewBox="0 0 600 600" role="img" aria-label="Hệ sinh thái MISA AMIS gồm 5 nhóm: Tài chính - Kế toán, Marketing - Bán hàng, Sản xuất - Cung ứng, Quản lý - Điều hành, Nhân sự"><circle class="vien" cx="300" cy="300" r="284"/><circle class="chay" cx="300" cy="300" r="284"/>${doan}<circle cx="300" cy="300" r="150" class="nhan"/></svg>${anh('ic-amis', 'Biểu tượng MISA AMIS', { co: '180px', lop: 'am-logo' })}</div><ul class="am-nhom">${nhom}</ul></figure>`
}
function oneai(x) {
  const the = x.x.map(([t, m, d], i) => `<li class="oa oa${i}" data-n="${i}" style="${mauO(BAC[i % 6])}"><h4>${kt(t)}</h4><ul>${d.map(s => `<li>${kd(s)}</li>`).join('')}</ul></li>`).join('')
  const day = ['M500 300C430 300 420 105 330 105', 'M500 240V150', 'M500 300C570 300 580 105 670 105', 'M500 300C430 300 420 495 330 495', 'M500 360V450', 'M500 300C570 300 580 495 670 495'].map((d, i) => `<path d="${d}" class="day" data-n="${i}"/><path d="${d}" class="xung" style="animation-delay:${-i * .55}s"/>`).join('')
  return `<figure class="so-do on" data-sodo="on"><figcaption class="sd-ten">MISA AMIS OneAI</figcaption><div class="on-khung"><svg class="on-day" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">${day}</svg><div class="on-loi"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff" d="M21 9c1.5 9.5 4.5 13 14 15-9.5 2-12.5 5.5-14 15-1.5-9.5-4.5-13-14-15 9.5-2 12.5-5.5 14-15zM36 6c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z"/></svg></div><ul class="on-the">${the}</ul></div></figure>`
}
function kiemToan(x) {
  const ds = l => `<ul>${l.map(s => `<li>${kd(s)}</li>`).join('')}</ul>`, G = x.giua, B = x.ban, IG = ['tang', 'nhanh', 'kho', 'ho-so', 'khien', 'viec']
  return `<figure class="so-do kt" data-sodo="kt"><figcaption class="sd-ten"><b>${x.ten}</b><span>${x.phu}</span></figcaption>
<div class="kt-o">${x.o.map(([t, i, d, m]) => `<section>${icon(i)}<h4>${kt(t)}</h4>${m ? `<p>${kd(m)}</p>` : ''}${ds(d)}</section>`).join('')}</div>
<section class="kt-giua"><h4>${G[0]}</h4><p>${G[1]}</p><div class="kt-may">${icon('rang')}</div><ul>${G[2].map((s, i) => `<li>${icon(IG[i])}<span>${kd(s)}</span></li>`).join('')}</ul></section>
<section class="kt-ban"><h4>${icon('manhinh')}${B[0]}</h4><div>${B.slice(1).map(([t, d]) => `<div><h5>${t}</h5>${ds(d)}</div>`).join('')}</div></section>
<ul class="kt-gt">${x.gt.map(([t, d, i]) => `<li>${icon(i)}<b>${kd(t)}</b><span>${kd(d)}</span></li>`).join('')}</ul></figure>`
}
/* ---------- Khối thường ---------- */
const TA = { hinh: 0 }
export function khoi(x, i, b) {
  const d = ` data-i="${i}"`
  switch (x.k) {
    case 'p': return `<p${d}>${dam(x.t, x.dam)}</p>`
    case 'lead': return `<p class="sapo"${d}>${kd(x.t)}</p>`
    case 'h': return `<h2${d} id="m${i}">${x.n ? `<span class="so-muc">${kt(x.n)}</span>` : ''}<span class="${x.dao ? 'lam' : 'cam'}">${kt(x.dao ? x.b : x.a)}</span>${(x.dao ? x.a : x.b) ? ` <span class="${x.dao ? 'cam' : 'lam'}">${kt(x.dao ? x.a : x.b)}</span>` : ''}</h2>`
    case 'h3': return `<h3${d} id="m${i}">${kt(x.t)}</h3>`
    case 'img': { const c = x.kieu || 'rong'; return `<figure class="hinh ${c}"${d}><span class="khung-o nghieng"><button class="khung"${mo(x.f, x.cap || x.alt)} aria-label="Phóng to ảnh">${anh(x.f, x.alt || x.cap, { co: x.hep ? 'nua' : 'rong' })}</button><i class="khung-vach"></i></span>${chuthich(x.cap)}</figure>` }
    case 'q': return `<blockquote${d} class="${x.t.length > 300 ? 'dai' : ''}"><p data-chu-sang>${kd(x.t)}</p>${x.by ? `<footer><b>${kd(x.by)}</b><span>${kd(x.vt)}</span></footer>` : ''}</blockquote>`
    case 'gal': return `<figure class="bo bo-${x.kieu}"${d}><div class="bo-luoi">${x.x.map((y, k) => `${(HANG[x.kieu] || []).includes(k) ? '<i class="ngat"></i>' : ''}<button class="khung" style="--k:${k};--tl:${(ANH[y.f].w / ANH[y.f].h).toFixed(3)}"${mo(y.f, x.cap || y.cap || y.alt)} aria-label="Phóng to ảnh ${k + 1}">${anh(y.f, y.alt || y.cap || x.cap || '', { co: x.x.length > 3 ? 'ba' : 'nua' })}</button>`).join('')}</div>${chuthich(x.cap)}</figure>`
    case 'the': return `<ul class="the-ds${x.so ? ' co-so' : ''} n${x.x.length}"${d}>${x.x.map(([t, s, c], k) => `<li${x.so ? ` style="${mauO(BAC[k % 6])}"` : ''}>${x.so ? `<i>${k + 1}</i>` : icon(c)}<b>${kd(t)}</b><p>${kd(s)}</p></li>`).join('')}</ul>`
    case 'bang': return `<div class="bang"${d}>${x.ten ? `<h3>${kd(x.ten)}</h3>` : ''}<table><thead><tr><th scope="col">${kd(x.dau[0])}</th><th class="giua" scope="col">${x.dau[1] === 'VS' ? '<i class="vs">VS</i>' : `<span class="an">Tiêu chí</span>${icon('phai')}`}</th><th scope="col">${kd(x.dau[2])}</th></tr></thead><tbody>${x.x.map(h => `<tr><td data-dau="${esc(x.dau[0])}">${kd(h[0])}</td><th scope="row">${kd(h[1])}</th><td data-dau="${esc(x.dau[2])}">${kd(h[2])}</td></tr>`).join('')}</tbody></table></div>`
    case 'so': return `<div class="so-lieu"${d}><ul>${x.x.map(([n, t]) => `<li><b data-dem="${esc(n)}">${kd(n)}</b><span>${kd(t)}</span></li>`).join('')}</ul>${x.nguon ? `<p class="nguon">${kd(x.nguon)}</p>` : ''}</div>`
    case 'chuyen': return `<aside class="chuyen-kh"${d}>${anh(x.f, 'Nhân sự số AVA Bán hàng', { co: '260px' })}<div><span>${kd(x.nho)}</span><b>${kd(x.ten)}</b><p>${kd(x.t)}</p><ul>${x.x.map(([n, t]) => `<li><b data-dem="${esc(n)}">${n}</b><span>${kd(t)}</span></li>`).join('')}</ul></div></aside>`
    case 'hop': return `<div class="hop"${d}><b>${kd(x.ten)}</b><ul>${x.x.map(([t, s]) => `<li>${icon('khien')}<span><strong>${kd(t)}</strong> ${kd(s)}</span></li>`).join('')}</ul></div>`
    case 'tin': return `<article class="tin-o"${d} id="tin-${i + 1}"><button class="khung"${mo(x.f, x.t)} aria-label="Phóng to ảnh">${anh(x.f, x.t, { co: 'nua' })}</button><div><span class="tin-so">${String(i + 1).padStart(2, '0')}</span><h2>${kt(x.t)}</h2>${x.x.map(t => `<p>${kd(t)}</p>`).join('')}</div></article>`
    case 'nguoi': return `<article class="nguoi-o"${d} id="nguoi-${i}">${anh(x.f + '-tach', x.ten, { co: '(min-width:800px) 380px, 80vw' })}<div><h3>${kd(x.ten)}</h3><span>${kd(x.vt)}</span><h4>“${kt(x.q)}”</h4><p>${kd(x.t)}</p></div></article>`
    case 'shine': return `<div class="shine"${d}>${anh(x.f, `${x.ten} – ${x.phu}`, { co: '(min-width:800px) 620px, 100vw' })}</div>`
    case 'sosanh-ai': return `<div${d}>${soSanh(x)}</div>`
    case 'amis': return `<div${d}>${amis(x)}</div>`
    case 'oneai': return `<div${d}>${oneai(x)}</div>`
    case 'kiemtoan': return `<div${d}>${kiemToan(x)}</div>`
  }
  throw Error('Chưa có cách dựng khối ' + x.k)
}
/* ---------- Bố cục kiểu tạp chí: chữ một bên, ảnh trong khung số neo một bên, xen trích dẫn lớn và ảnh tràn ---------- */
const chuCo = ds => ds.reduce((n, e) => n + e.x.t.length, 0)
export function boCuc(b) {
  const ra = [], hang = b.noi.map((x, i) => ({ x, i })), laChu = e => e.x.k === 'p'; let dau = null, chay = [], soDoi = 0, soAnh = 0
  const ve = e => khoi(e.x, e.i, b), layDau = () => { const h = dau; dau = null; return h ? ve(h) : '' }
  const xa = () => {   // xả đoạn chữ đang gom
    if (!chay.length) return; const h = chay.map(ve).join(''), n = chuCo(chay); chay = []
    if (dau) ra.push(`<section class="chuong"><div class="chuong-dau">${layDau()}</div><div class="chu-chay">${h}</div></section>`)
    else ra.push(`<div class="van chu-chay${n > 950 && n < 2300 ? ' hai-cot' : ''}">${h}</div>`)
  }
  const doi = (e, ds, truoc) => { const h = `<div class="doi-chu chu-chay">${layDau()}${ds.map(ve).join('')}</div>`; e.x.hep = true; const f = ve(e); delete e.x.hep; ra.push(`<section class="doi ${soDoi++ % 2 ? 'trai' : 'phai'}">${truoc ? h + f : f + h}</section>`) }
  for (let j = 0; j < hang.length; j++) {
    const e = hang[j], k = e.x.k
    if (k === 'h' || k === 'h3') { xa(); if (dau) ra.push(layDau()); dau = e; continue }
    if (laChu(e)) { chay.push(e); continue }
    if (k === 'lead') { xa(); ra.push(`<div class="mo-bai">${layDau()}${ve(e)}</div>`); continue }
    if (k === 'img') {
      const a = ANH[e.x.f], ngang = a.w / a.h, rong = a.w >= 1600 && ngang > 1.25 && soAnh++ % 2 === 1
      if (!rong) {
        if (chuCo(chay) >= 420) { const ds = []; while (chay.length && chuCo(ds) < 640) ds.unshift(chay.pop()); if (chuCo(chay) < 200) ds.unshift(...chay.splice(0)); xa(); doi(e, ds, true); continue }
        const ds = []; let n = j + 1; while (n < hang.length && laChu(hang[n]) && chuCo(ds) + chuCo(chay) < 640) ds.push(hang[n++]); if (chuCo(ds) + chuCo(chay) >= 380) { const t = chay.splice(0); if (t.length) { doi(e, [...t, ...ds], true) } else doi(e, ds, false); j = n - 1; continue }
      }
    }
    xa(); if (dau) ra.push(`<div class="dau-rieng">${layDau()}</div>`); ra.push(ve(e))
  }
  xa(); if (dau) ra.push(layDau()); return ra.join('\n')
}
/* ---------- Banner quảng cáo: cảnh sản phẩm, nhân vật mascot nổi khỏi khung, thẻ lợi ích bay quanh ---------- */
// ảnh trong một bộ xếp thành hàng cao bằng nhau theo đúng tỉ lệ gốc nên không ảnh nào bị cắt; số ở đây là ảnh mở đầu mỗi hàng mới
const HANG = { '1-2': [1], 6: [3], 4: [4], tuong: [2, 5, 7, 10, 12] }
const QC = {
  'ava-ban-hang': { ma: 'ava', m: '#a48bff', ic: ['chat', 'nhanh', 'sach', 'tim'] }, oneai: { ma: 'oneai', m: '#ff9a55', ic: ['o', 'viec', 'nguoi'] }, amis: { ma: 'amis', m: '#5cc0ff', ic: ['nao', 'tang'] },
  ihos: { ma: 'ihos', m: '#45e0c8', ic: ['viec', 'kho', 'nhanh'] }, 'igov-edu': { ma: 'igov', m: '#5fe39a', ic: ['bat', 'hoc', 'nguoi', 'can'] }
}
// cụm ngắn giữa hai gạch nối không bị ngắt đôi khi xuống dòng
const lien = t => t.split(/( [–-] )/).map(c => c.trim().split(' ').length <= 4 && !/^ [–-] $/.test(c) ? c.replace(/ /g, '\u00a0') : c).join('')
/** Banner quảng cáo: một cảnh lớn vẽ riêng cho từng sản phẩm, bụi sáng chuyển động, chữ bên trái, dải lợi ích ở chân. */
export function quangCao(q, lop = '') {
  const c = QC[q.id]
  return `<aside class="qc qc-${c.ma} ${lop}" style="--h:${c.m}" aria-label="Quảng cáo ${esc(q.ten)}" data-qc><div class="qc-canh">${anh('qb-' + c.ma, '', { co: '(min-width:900px) 94vw, 150vw' })}<canvas data-bui="${c.m}" aria-hidden="true"></canvas><i class="qc-quet"></i></div><span class="qc-nhan">Quảng cáo</span>
<div class="qc-chu"><h3>${anh('logo-sp-' + c.ma, '', { co: '64px' })}<span>${kd(q.ten)}</span></h3><b>${kt(q.phu)}</b><p>${kd(lien(q.dong))}</p><div class="qc-nut"><a class="nut" href="${q.url}" target="_blank" rel="noopener sponsored" aria-label="Tìm hiểu thêm về ${esc(q.ten)}">Tìm hiểu thêm ${icon('ngoai')}</a><button class="nut vien" data-phong="${q.to}" data-chu="${esc(q.ten)}">Xem chi tiết</button></div></div>
<ul class="qc-y">${q.y.map((t, i) => `<li style="--k:${i};--n:${q.y.length}">${icon(c.ic[i] ?? 'sao')}<span>${kd(t)}</span></li>`).join('')}</ul></aside>`
}
