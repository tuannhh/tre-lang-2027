// Hàm dùng chung khi dựng HTML: chữ, ảnh, biểu tượng.
import fs from 'node:fs'
const doc = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'))
export const ANH = doc('../media/anh.json'), D = doc('../noi-dung/tap-chi.json'), MAT = doc('../media/mat.json')
export let GIONG = {}; try { GIONG = doc('../noi-dung/giong.json') } catch {}
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const N = '\u00a0'
/** Chữ hiển thị: giữ các cụm không được ngắt dòng, dòng cuối không còn một chữ lẻ. */
export function kd(s) {
  let t = String(s ?? '').replace(/AI Agent/g, `AI${N}Agent`).replace(/Agentic AI/g, `Agentic${N}AI`).replace(/MISA (AMIS|AVA|iHOS|iGOV|OneAI|Mimosa|Insurance|Lending)/g, `MISA${N}$1`).replace(/TP\. (Hồ|Hà)/g, `TP.${N}$1`)
    .replace(/(\d[\d.,]*) (tỷ|triệu|nghìn|năm|tháng|ngày|giờ|phút|đồng|ngân hàng|lần|nhân sự)/g, `$1${N}$2`).replace(/(ngày|tháng|năm|Quý|quý) (\d)/g, `$1${N}$2`).replace(/ ([–|-]) /g, `${N}$1 `)
  const tu = t.split(' '); if (tu.length > 4 && tu.at(-1).length < 9) { const c = tu.pop(); t = tu.join(' ') + N + c }
  return esc(t)
}
// Từ ghép không tách đôi khi xuống dòng ở tiêu đề.
const GHEP = 'giáo dục|kiểm tra|kiểm toán|lưu trữ|hồ sơ|doanh nghiệp|tri thức|cuộc kiểm toán|chất lượng|chuẩn mực|bán hàng|dịch vụ|y tế|doanh thu|thông minh|nhân viên|phương thức|vận hành|tự vận hành|khách hàng|thành công|thước đo|hài lòng|phát triển|bền vững|phụng sự|tận tâm|hành chính|sự nghiệp|công nghệ|hệ sinh thái|sinh thái số|năng suất|năng lực|tăng trưởng|niềm tin|nền tảng|quản trị|giải pháp|đơn vị|tổ chức|chuyển đổi số|chuyển đổi|nhân sự số|nhân sự|khối lượng|công việc|công tác|chính phủ|tập đoàn|hợp tác|chiến lược|giai đoạn|truyền thông|thông tin|kinh doanh|hộ kinh doanh|hành trình|hệ thống|siêu máy tính|thế hệ mới|hạ tầng|thương hiệu|quốc gia|việt nam|vinh danh|lợi ích|cộng đồng|bệnh viện|đại học|hà nội|kiểm toán|độc lập|quyết toán|hạch toán|thời gian|tài chính|nhà trường|quản lý|đồng hành|đồng nghiệp|đặc biệt|bộ phận|một cửa|trợ lý|cán bộ|cơ sở|gỡ khó|trường học|tiểu học|trung học|quang trung|hòa lạc|văn hóa|cấp độ|cao nhất|dẫn dắt|ngọn lửa|bản lĩnh|hổ tướng|thập kỷ|hun đúc|chung nhịp|đam mê|nâng tầm|xã hội|kỷ nguyên|kiến tạo|kết quả|tham gia|hỗ trợ|giá trị|ứng dụng|sản phẩm|kế toán|kỹ năng|lao động|đối tác|ứng viên|tổng giám đốc|thủ tục|xếp hàng|phục vụ|hồ sơ|trực tiếp|quy trình|thực tiễn|triển khai|lâu dài|cam kết|nghiệp vụ|thủ công|cải thiện|phối hợp|chấm công|mục tiêu|tin tưởng|lãnh đạo|đánh giá|tích hợp|ký kết|sát cánh|tiếp sức|tăng tốc|làm chủ|tiên phong|thúc đẩy|bảo vệ|củng cố|trí tuệ|liên minh|an toàn|hội thảo|thường niên|mạng lưới|khởi công|xây dựng|tòa nhà|phần mềm|sẵn sàng|đáp ứng|thông tư|bảo hiểm|chính thức|thành tích|ấn tượng|bằng khen|chủ tịch|khẳng định|uy tín|ghi nhận|cơ quan|nhà nước|nỗ lực|kế hoạch|mô hình|diễn đàn|tín nhiệm|trọng trách|hiệp hội|hàng đầu|thế giới|vị trí|việc làm|lĩnh vực|người dân|định hướng|mùa xuân|toàn diện|kết nối|ngân hàng|dấu ấn|nổi bật'.split('|').sort((a, b) => b.length - a.length)
const RG = new RegExp(`(?<!\\p{L})(${GHEP.join('|')})(?!\\p{L})`, 'giu')
/** Tiêu đề: như kd, thêm giữ nguyên từ ghép. */
export const kt = s => kd(String(s ?? '').replace(RG, m => m.replace(/ /g, N)))
const CO = { toan: '100vw', rong: '(min-width:1200px) 1080px, 94vw', cot: '(min-width:800px) 720px, 94vw', nua: '(min-width:800px) 46vw, 94vw', ba: '(min-width:1000px) 30vw, (min-width:640px) 46vw, 94vw', nho: '(min-width:1000px) 22vw, 46vw', tin: '(min-width:800px) 420px, 86vw' }
export const duong = (ma, w, d = 'avif') => { const a = ANH[ma]; if (!a) throw Error('Thiếu ảnh ' + ma); const c = a.co.find(x => x >= w) ?? a.co.at(-1); return `/anh/${ma}-${a.b}-${c}.${d}` }
// Điểm canh ảnh theo khuôn mặt: với p = đầu/(1 - khoảng mặt), khung cắt kiểu nào cũng giữ trọn vùng mặt khi còn đủ chỗ.
export const canhMat = ma => { const m = MAT[ma]; if (!m || /-tach$/.test(ma)) return ''; const f = (a, b) => b - a > .97 ? 50 : Math.round(a / (1 - b + a) * 1000) / 10; return `${f(m[0], m[2])}% ${f(m[1], m[3])}%` }
/** Ảnh tập thể có mặt người sát hai mép: khung phải theo đúng tỉ lệ ảnh. */
export const khungAnh = ma => { const m = MAT[ma], a = ANH[ma]; return m && m[2] - m[0] > .6 && a.w / a.h > 1.4 ? ` style="aspect-ratio:${a.w}/${a.h}"` : '' }
/** Thẻ ảnh đa cỡ, có AVIF và WebP, giữ sẵn chỗ nên trang không giật. */
export function anh(ma, alt = '', { co = 'cot', lop = '', gap = false, pos = '', them = '' } = {}) {
 const a = ANH[ma]; if (!a) throw Error('Thiếu ảnh ' + ma)
  const bo = d => a.co.map(w => `/anh/${ma}-${a.b}-${w}.${d} ${w}w`).join(', '), s = CO[co] ?? co
  pos ||= canhMat(ma); const st = [a.mo ? `background-image:url(${a.mo})` : '', pos ? `object-position:${pos}` : ''].filter(Boolean).join(';')
  return `<picture><source type="image/avif" srcset="${bo('avif')}" sizes="${s}"><img src="${duong(ma, 960, 'webp')}" srcset="${bo('webp')}" sizes="${s}" width="${a.w}" height="${a.h}" alt="${esc(alt)}"${lop ? ` class="${lop}"` : ''}${gap ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${st ? ` style="${st}"` : ''}${them}></picture>`
}
const P = {
  nghe: '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z"/>', choi: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke-linejoin="round"/>', dung: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>', dong: '<path d="M6 6l12 12M18 6L6 18"/>', menu: '<path d="M3 7h18M3 12h12M3 17h18"/>', phai: '<path d="M5 12h14M13 6l6 6-6 6"/>', trai: '<path d="M19 12H5M11 6l-6 6 6 6"/>', xuong: '<path d="M12 5v14M6 13l6 6 6-6"/>', len: '<path d="M12 19V5M6 11l6-6 6 6"/>', ngoai: '<path d="M8 16L18 6M9 6h9v9"/>', chep: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>', phong: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  sao: '<path d="M12 3l2.6 5.7 6.2.7-4.6 4.2 1.3 6.1L12 16.6l-5.5 3.1 1.3-6.1L3.2 9.4l6.2-.7z"/>', o: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>', bat: '<path d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5a7.5 7.5 0 0 1 15 0M17 14l3-1"/>', chat: '<path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>', nguoi: '<path d="M9 5a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 9 5zM2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3 3 0 0 1 0 5.8M18 14.2a6 6 0 0 1 3.5 5.5"/>',
  tim: '<path d="M4 5h16v11h-6l-4 4v-4H4z"/><path d="M12 13s-3-1.7-3-3.6a1.6 1.6 0 0 1 3-.7 1.6 1.6 0 0 1 3 .7C15 11.3 12 13 12 13z"/>', nao: '<path d="M12 5a3 3 0 0 0-5.5 1.5A3 3 0 0 0 5 11.5 3 3 0 0 0 7 17a2.8 2.8 0 0 0 5 1V5zM12 5a3 3 0 0 1 5.5 1.5A3 3 0 0 1 19 11.5 3 3 0 0 1 17 17a2.8 2.8 0 0 1-5 1"/>', viec: '<path d="M7 4h10v17H7zM10 3h4v3h-4zM9.5 10.5l1 1 2-2M9.5 15.5l1 1 2-2M14.5 11h1M14.5 16h1"/>', rang: '<path d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>', khien: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6zM8.5 12l2.5 2.5 4.5-5"/>', hoc: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5M22 9v5"/>', sach: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>', dc: '<path d="M14.5 6.5a4 4 0 0 1 5-1l-2.7 2.7 1 1 2.7-2.7a4 4 0 0 1-5.5 4.7L8 18.5A2 2 0 1 1 5.5 16l7.3-7A4 4 0 0 1 14.5 6.5z"/>', nhanh: '<path d="M9 3h6v5H9zM3 16h5v5H3zM16 16h5v5h-5zM12 8v4M5.5 16v-4h13v4"/>', tang: '<path d="M4 20V14M10 20v-9M16 20V8M3 9l6-5 4 3 7-5M20 6V2h-4"/>',
  can: '<path d="M12 3v18M8 21h8M5 6h14M5 6l-3 7a3 3 0 0 0 6 0zM19 6l-3 7a3 3 0 0 0 6 0z"/>', 'ho-so': '<path d="M3 6h6l2 2h10v12H3zM3 11h18M8 15h5"/>', kho: '<path d="M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0"/>', dich: '<path d="M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l8-8M17 3v4h4"/>', manhinh: '<path d="M3 4h18v12H3zM9 20h6M12 16v4M7 12v-2M11 12V8M15 12v-3"/>'
}
export const icon = (t, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[t]}</svg>`
export const iconFb = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 21v-8h2.7l.5-3.3h-3.2V7.6c0-1 .3-1.6 1.7-1.6H17V3.1C16.7 3.1 15.7 3 14.5 3 12 3 10.3 4.5 10.3 7.3v2.4H7.5V13h2.8v8z"/></svg>'
export const iconZalo = '<svg class="ic zl" viewBox="0 0 44 24" aria-hidden="true"><text x="22" y="17.5" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor" letter-spacing="-.6">Zalo</text></svg>'
/** Chữ "AI" dáng nghiêng như trên bìa. */
let dem = 0
export const chuAI = (lop = '') => { const g = 'ga' + (++dem); return `<span class="t-ai ${lop}"><svg viewBox="0 0 176 100" role="img" aria-label="AI"><defs><linearGradient id="${g}" x1="0" y1="1" x2=".9" y2="0"><stop offset="0" stop-color="var(--ai1,#12b98a)"/><stop offset="1" stop-color="var(--ai2,#1f5cff)"/></linearGradient></defs><path fill="url(#${g})" d="M0 100L72 0h48v100H92V34L46 100zM132 38l28-12v74h-28zM132 0h28v13l-28 13z"/></svg></span>` }
/** Tiêu đề bài: từng cụm chữ một cỡ, "/" là chỗ ngắt dòng có nghĩa. */
export function tieuDe(t, the = 'h1') {
  const dong = [[]]; for (const x of t) x[0] === '/' ? dong.push([]) : dong.at(-1).push(x)
  return `<${the} class="td">${dong.map(d => `<span class="dong">${d.map(([c, k]) => k === 'ai' ? chuAI() : k === 'nhan' ? `<span class="t-nhan">${esc(c)}</span>` : `<span class="t-${k}">${kt(c)}</span>`).join(' ')}</span>`).join(' ')}</${the}>`
}
export const phut = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
export const MUC = Object.fromEntries(D.muc.map((m, i) => [m.id, { ...m, so: i + 1 }]))
export const lienKet = b => '/bai/' + b.id
