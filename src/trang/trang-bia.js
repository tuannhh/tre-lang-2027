import { khungAnh, D, MUC, GIONG, anh, icon, kd, kt, esc, tieuDe, phut, lienKet, chuAI, duong } from './chu.js'
import { quangCao } from './khoi.js'
import { nutChia, GOC } from './khung.js'
import { nutNghe } from './trang-bai.js'
import { bia3D, lanhDao } from './mo-trang.js'
const bai = id => D.bai.find(b => b.id === id), qc = id => quangCao(D.qc.find(q => q.id === id))
const tg = b => GIONG[b.id] ? `<time>${icon('nghe')}${phut(GIONG[b.id].s)}</time>` : ''
const theBai = (b, { lop = '', co = 'nua', mota = false } = {}) => `<a class="tb ${lop}" href="${lienKet(b)}" style="--mau:${b.mau}"><span class="tb-anh"${khungAnh(b.anh)}>${anh(b.anh, '', { co })}</span><span class="tb-chu"><b>${kt(b.ten)}</b>${mota ? `<span class="tb-mota">${kd(mota)}</span>` : ''}<span class="tb-duoi">${b.nguoi || b.tg ? `<i>${kd(b.nguoi ? b.nguoi[0] : b.tg)}</i>` : ''}${tg(b)}</span></span></a>`
// mỗi chuyên mục có một dáng tre 3D riêng (xem src/gl/dang-tre.js)
const DANG = { 'dinh-huong': 2, 'dau-an': 3, 'tieng-vong': 4, 'ky-su': 5, 'van-hoa': 6 }
const dan = b => (b.noi.find(x => x.k === 'lead') ?? b.noi.find(x => x.k === 'p')).t
// Mở chuyên mục: tên mục lớn bên hình 3D, rồi ảnh của bài đinh nở ra tràn màn hình (moMuc() trong main.js).
const cau = b => dan(b).match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? dan(b)
// Ảnh có người đứng sát mép dưới: chừa phần chân màn hình cho chữ (lớp 'chua') để chữ không đè lên mặt ai.
const CHUA = ['tieng-vong', 'ky-su', 'van-hoa']
const dauMuc = (m, b) => `<header class="mm${CHUA.includes(m.id) ? ' chua' : ''}" id="muc-${m.id}" data-dang="${DANG[m.id]}"><div class="mm-dinh"><div class="mm-chu"><h2>${kd(m.ten)}</h2><p>${kd(m.mo)}</p></div><a class="mm-bai" href="${lienKet(b)}"><span class="mm-anh">${anh(b.anh, '', { co: 'max(100vw,150svh)' })}</span><span class="mm-ten"><b>${kt(b.ten)}</b><span class="mm-dan">${kd(cau(b))}${dan(b).length > cau(b).length ? `<span class="mm-them"> ${kd(dan(b).slice(cau(b).length).trim())}</span>` : ''}</span><span class="mm-nut"><i>Đọc bài viết ${icon('phai')}</i>${tg(b)}</span></span></a></div></header>`
// Siêu máy tính DGX B300: bộ xử lý 3D tự bung lớp theo nhịp cuộn.
const sieu = b => `<section class="sieu" id="b300"><div class="sieu-dinh"><canvas data-canh="b300cuon" aria-label="Mô hình 3D bộ xử lý trong hệ thống NVIDIA DGX B300, tách từng lớp khi cuộn trang"></canvas><div class="sieu-thay" aria-hidden="true">${anh(b.anh, '', { co: '60vw' })}</div><div class="sieu-chu"><h3><a href="${lienKet(b)}">MISA đón hệ thống siêu máy tính <em>NVIDIA DGX B300</em> thế hệ mới, tăng tốc làm chủ hạ\u00a0tầng\u00a0AI</a></h3><p>${kd(dan(b))}</p></div><div class="sieu-hai"><p>${kd(b.noi[1].t.split('; ')[0])}</p><a class="nut" href="${lienKet(b)}">Đọc bài viết ${icon('phai')}</a></div></div></section>`
// Phần kết: ba thông điệp hành động 2027 là chủ thể. Cuộn tới đâu, từng thông điệp phóng lớn giữa màn hình rồi cùng hội tụ (xem ket() trong main.js).
const BA = [[['Tận tâm', 'l'], ['phụng sự', 'n']], [['Làm chủ', 'l'], ['AI', 'ai']], [['Phát triển', 'n'], ['bền vững', 'l']]]
const phuBa = i => D.bai.find(x => x.id === 'tan-tam-phung-su-lam-chu-ai-phat-trien-ben-vung').noi.filter(x => x.k === 'h')[i].b
const ket = () => `<section class="ket" id="ket" data-dang="7"><div class="ket-dinh"><i class="ket-tia" aria-hidden="true"></i><div class="ket-chu"><p class="ket-mo"><span>Bước vào năm 2027,</span> <span>mục tiêu mới, hành động mới</span></p><h2>${BA.map((d, i) => `<span class="kb"><span class="kb-lon">${d.map(([t, k]) => k === 'ai' ? chuAI() : `<span class="kb-${k}">${t}</span>`).join(' ')}</span><span class="kb-phu">${kd(phuBa(i))}</span></span>`).join(' ')}</h2><div class="ket-chia"><span>Gửi Tre Làng đến bạn bè, đồng nghiệp</span>${nutChia(GOC + '/')}</div></div><div class="ket-nhom">${anh('doi-ket', 'Nhân viên MISA và các nhân sự số trong áo phông vàng, cùng nhìn về phía trước', { co: '(min-width:900px) 46vw, 100vw' })}</div></div></section>`
export function dungBia() {
  const B = Object.fromEntries(D.muc.map(m => [m.id, D.bai.filter(b => b.muc === m.id)])), M = D.muc
  const cp = bai('lanh-dao-chinh-phu-danh-gia-cao-he-sinh-thai-so'), b3 = bai('misa-don-sieu-may-tinh-nvidia-dgx-b300'), bv = bai('benh-vien-dai-hoc-y-ha-noi-chuyen-doi-so-cong-tac-nhan-su'), tin = bai('dau-an-misa-15-tin-noi-bat'), lua = bai('dieu-gi-giu-ngon-lua-tan-tam-phung-su'), vh = B['van-hoa'][0], ht = bai('mot-thap-ky-hun-duc-ban-linh-ho-tuong-misa'), dc = bai('misa-dat-chuan-van-hoa-kinh-doanh-viet-nam')
  return `<canvas id="gl" aria-hidden="true"></canvas>${bia3D()}
${lanhDao()}
<section class="thu" id="thu" data-dang="0" data-sang=".3"><div class="thu-de"><canvas data-canh="de" aria-hidden="true"></canvas><div class="de-khung">${anh('de-so', 'Linh vật dê bằng ánh sáng, cành mai vàng và con số 2027', { co: '(min-width:1000px) 44vw, 86vw', lop: 'de-anh' })}<i class="de-quet"></i></div><div class="de-hoa" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div></div><div class="thu-chu"><h2>Thư chúc Tết</h2>${nutNghe('thu-chuc-tet', 'Nghe thư')}<p class="chao" data-t="0">${kd(D.thu.chao)}</p>${D.thu.doan.map((t, i) => `<p data-t="${i + 1}">${kd(t)}</p>`).join('')}<div class="thu-ky" data-t="9"><span>${D.thu.ky[0]}</span><span>${D.thu.ky[1]}</span>${anh('p02-1', 'Chữ ký Tổng Giám đốc Lê Hồng Quang', { co: '220px' })}<b>${D.thu.ky[2]}</b></div></div></section>
${qc('ava-ban-hang')}
<section class="muc muc-dau-an">${dauMuc(M[1], cp)}${sieu(b3)}<div class="da"><div class="so-le">${B['dau-an'].filter(b => ![tin, cp, b3].includes(b)).map(b => theBai(b, { co: 'nua', mota: cau(b) })).join('')}</div></div><div class="hl" id="tin"><div class="hl-dinh"><div class="da-tindau"><h3>15 tin nổi bật</h3><div><button class="tron" data-truot="-1" aria-label="Tin trước">${icon('trai')}</button><button class="tron" data-truot="1" aria-label="Tin sau">${icon('phai')}</button></div></div><ol class="truot" tabindex="0" aria-label="15 tin nổi bật">${tin.noi.map((x, i) => `<li><a href="${lienKet(tin)}#tin-${i + 1}"><span class="hl-anh">${anh(x.f, '', { co: '(min-width:900px) 46vw, 82vw' })}</span><i>${String(i + 1).padStart(2, '0')}</i><b>${kt(x.t)}</b></a></li>`).join('')}</ol><i class="hl-vach" aria-hidden="true"></i></div></div></section>
${qc('oneai')}
<section class="muc muc-tieng-vong">${dauMuc(M[2], bv)}<div class="tv"><div class="so-le">${B['tieng-vong'].filter(b => b !== bv).map(b => theBai(b, { co: 'nua', mota: cau(b) })).join('')}</div></div></section>
${qc('ihos')}
<section class="muc muc-ky-su">${dauMuc(M[3], ht)}<div class="ks">${theBai(dc, { lop: 'ks0' })}<a class="ks-lua" href="${lienKet(lua)}"><span class="ks-vong">${lua.noi.filter(x => x.k === 'nguoi').map((x, i) => `<span style="--k:${i}">${anh(x.f + '-tach', x.ten, { co: '170px' })}</span>`).join('')}</span><span class="ks-chu"><b>${kt(lua.ten)}</b><span>${kd(lua.noi[0].t)}</span><span class="tb-duoi"><i>${kd(lua.tg)}</i>${tg(lua)}</span></span></a></div></section>
${qc('amis')}
<section class="muc muc-van-hoa">${dauMuc(M[4], vh)}<div class="vh"><div class="vh-dai" aria-hidden="true">${[0, 1].map(h => `<div class="vh-hang h${h}">${[0, 1].map(() => Array.from({ length: 7 }, (_, i) => anh(`the-thao-${String(i + 1 + h * 7).padStart(2, '0')}`, '', { co: '360px' })).join('')).join('')}</div>`).join('')}</div></div></section>
${qc('igov-edu')}
<section class="hst" data-qc style="--h:#5cc0ff"><div class="qc-canh">${anh('qb-hst', 'Hệ sinh thái kết nối: ngân hàng, thuế, bảo hiểm, VNeID, thương mại điện tử, kế toán', { co: '(min-width:900px) 100vw, 160vw' })}<canvas data-bui="#8fd0ff" aria-hidden="true"></canvas><i class="qc-quet"></i></div><div class="hst-chu"><h2><span>Hệ sinh thái</span> Kết nối toàn diện</h2><p>${kd(D.qc[5].dong)}</p><div class="qc-nut"><a class="nut" href="${D.qc[5].url}" target="_blank" rel="noopener">Đến trang MISA ${icon('ngoai')}</a></div></div></section>
${ket()}`
}
