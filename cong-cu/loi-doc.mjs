// Lời đọc của từng bài: mỗi đoạn trỏ tới khối nội dung (i) để trang web tô sáng đoạn đang đọc.
import fs from 'node:fs';
export const D = JSON.parse(fs.readFileSync(new URL('../src/noi-dung/tap-chi.json', import.meta.url), 'utf8'));
const THAY = [
  [/https?:\/\/\S+/g, ''], [/“AI-First”|AI-First/g, 'ây ai phớt'], [/AI Agents?\b/g, 'ây ai ây dừn'], [/Agentic/gi, 'ây-dừn-tích'], [/\bAGENTS?\b|\bAgents?\b|\bagents?\b/g, 'ây dừn'],
  [/CEOxAI/g, 'xi i âu ích ây ai'], [/ESG/g, 'i ét di'], [/ASOCIO/g, 'a xô xi ô'], [/APICTA/g, 'a pích ta'], [/AIaaS/g, 'ây ai ớt ờ xơ vít'], [/AaaS/g, 'ây dừn ớt ờ xơ vít'], [/SaaS/g, 'xát'],
  [/HĐQT/g, 'Hội đồng quản trị'], [/HĐND/g, 'Hội đồng nhân dân'], [/UBND/g, 'Ủy ban nhân dân'], [/TP\.? ?HCM/g, 'Thành phố Hồ Chí Minh'], [/TP\. /g, 'Thành phố '], [/KD HCSN/g, 'Kinh doanh Hành chính sự nghiệp'], [/\bHCSN\b/g, 'Hành chính sự nghiệp'], [/CSKH/g, 'Chăm sóc khách hàng'],
  [/TH\s*&\s*THCS/g, 'Tiểu học và Trung học cơ sở'], [/\bTH-THCS\b/g, 'Tiểu học, Trung học cơ sở'], [/THCS/g, 'Trung học cơ sở'], [/(?<!\p{L})TH(?!\p{L})/gu, 'Tiểu học'], [/VH,? ?TT ?& ?DL/g, 'Văn hóa, Thể thao và Du lịch'],
  [/Thông tư (\d+)\/(\d+)\/TT-BTC/g, 'Thông tư $1 năm $2 của Bộ Tài chính'], [/Nghị quyết số (\d+)-NQ\/TW/g, 'Nghị quyết số $1 của Trung ương'], [/(\d+)-NQ\/TW/g, '$1 của Trung ương'], [/NQ-CP/g, 'của Chính phủ'], [/QĐ-TTg/g, 'của Thủ tướng Chính phủ'],
  [/(\d+)\/QĐ-VPCP/g, '$1 của Văn phòng Chính phủ'], [/(\d+)\/QĐ-CT/g, '$1'], [/II\/2027/g, 'hai năm 2027'], [/quý I\/2027/g, 'quý một năm 2027'], [/(?<!\p{L})OA(?!\p{L})/gu, 'ô ây'], [/iGOV/g, 'ai gốp'], [/iHOS/g, 'ai hốt'], [/EMIS/g, 'E mít'], [/\(SSO\)|\(HIS\)|\(QTSC\)|\(HanoiBA\)|\(HAMI\)|\(VINASA\)|\(VNABC\)/g, ''], [/QTSC/g, 'Công viên Phần mềm Quang Trung'], [/PVcomBank/g, 'Pi vi com banh'], [/HDBank/g, 'Hát đê banh'], [/LOTTE/g, 'Lốt te'], [/PVI/g, 'Pê vê i'], [/BSH/g, 'Bê ét hát'], [/WeSign/g, 'uy sai'], [/(?<!\p{L})CPA(?!\p{L})/gu, 'xi pi ây'], [/VIETNAM/g, 'Việt Nam'], [/InfiniBand/g, 'in phi ni ben'],
  [/24\/7/g, 'hai mươi tư trên bảy'], [/(\d{1,2})\/(\d{1,2})\/(20\d\d)/g, '$1 tháng $2 năm $3'], [/(\d{1,2})\/(20\d\d)/g, '$1 năm $2'],
  [/(?<=ngày |và )(\d{1,2})\/(\d{1,2})(?!\d)/g, '$1 tháng $2'], [/(20\d\d) ?[-–] ?(20\d\d)/g, '$1 đến $2'], [/(\d)\+/g, '$1'], [/ & /g, ' và '], [/…/g, '...'], [/MISA/g, 'Mi Sa'], [/(?<!\p{L})AMIS(?!\p{L})/gu, 'A Mít'], [/OneAI/g, 'Oăn Ây Ai'], [/\bAVA\b/g, 'A Va'], [/(?<!\p{L})AI(?!\p{L})/gu, 'ây ai'],
  [/NVIDIA/g, 'En vi đi a'], [/CYSEEX/g, 'xai xích'], [/VACPA/g, 'Vác pa'], [/VINASA/g, 'Vi na sa'], [/\s+/g, ' '],
];
export const doc = s => THAY.reduce((a, [x, y]) => a.replace(x, y), s).trim();
const het = s => /[.!?…”"]$/.test(s) ? s : s + '.';
export function loi(b) {
  const o = [[-1, het(b.ten) + (b.phu ? ' ' + het(b.phu) : '')]];
  if (b.nguoi) o.push([-1, `${b.nguoi[1]} ${b.nguoi[0]}.`]);
  b.noi.forEach((x, i) => {
    const t = [];
    if (['p', 'lead', 'q', 'h3'].includes(x.k)) t.push(x.t);
    else if (x.k === 'h') t.push([x.dao ? x.b : x.a, x.dao ? x.a : x.b].filter(Boolean).join(' '));
    else if (x.k === 'the') x.x.forEach(c => t.push(het(c[0]) + ' ' + (c[1] || '')));
    else if (x.k === 'so') x.x.forEach(c => t.push(c[0] + ' ' + c[1]));
    else if (x.k === 'bang') x.x.forEach(c => t.push(`${c[1]}. ${x.dau[0]}: ${c[0]}. ${x.dau[2]}: ${c[2]}`));
    else if (x.k === 'hop') { t.push(x.ten); x.x.forEach(c => t.push(c.join(' '))); }
    else if (x.k === 'chuyen') t.push(`${x.nho}: ${x.ten} ${x.t}`);
    else if (x.k === 'tin') t.push(het(x.t) + ' ' + x.x.join(' '));
    else if (x.k === 'nguoi') t.push(`${x.ten}, ${x.vt}. ${het(x.q)} ${x.t}`);
    else if (x.k === 'shine') t.push(`${x.ten}, ${x.phu.toLowerCase()}`);
    for (const s of t) o.push([i, het(s)]);
  });
  return o.map(([i, s]) => [i, doc(s)]);
}
export const tatCa = () => [{ id: 'thu-chuc-tet', giong: 'nam', d: [[-1, 'Thư chúc Tết.'], [0, D.thu.chao], ...D.thu.doan.map((s, i) => [i + 1, s]), [9, D.thu.ky.join('. ') + '.']].map(([i, s]) => [i, doc(s)]) }, ...D.bai.map(b => ({ id: b.id, giong: b.giong || 'nu', d: loi(b) }))];
export function chia(d, max = 3300) { const k = []; let c = [], n = 0; for (const x of d) { if (n + x[1].length > max && c.length) { k.push(c); c = []; n = 0; } c.push(x); n += x[1].length + 2; } if (c.length) k.push(c); return k; }
