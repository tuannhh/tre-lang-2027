// Đối chiếu chữ trên web với chữ trích từ file PDF (nguon/chu/pNN.txt): mọi cụm 5 từ liền nhau trong PDF phải có trên web.
import fs from 'node:fs'
const RA = process.env.RA || 'dist', chuan = s => s.normalize('NFC').toLowerCase().replace(/[\u00ad\u200b\u2060]/g, '')
export const tu = s => chuan(s).match(/[\p{L}\p{N}]+/gu) ?? []
const giai = s => s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<wbr>|&shy;/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
export function web() { const f = [RA + '/index.html', ...fs.readdirSync(RA + '/bai').filter(x => x.endsWith('.html')).map(x => `${RA}/bai/${x}`)]; return Object.fromEntries(f.map(p => { const h = fs.readFileSync(p, 'utf8'); return [p.split('/').pop().replace('.html', ''), giai(h.slice(h.indexOf('<main'), h.lastIndexOf('</footer>')))] })) }
export function thieu(n = 5) {
  const W = '|' + Object.values(web()).map(s => tu(s).join('')).join('|') + '|', kq = {}; let tong = 0
  for (const f of fs.readdirSync('nguon/chu').filter(x => /^p\d+\.txt$/.test(x))) {
    const dong = fs.readFileSync('nguon/chu/' + f, 'utf8').split(/\r?\n/).map(x => x.replace(/^\[[^\]]*\] ?/, '')), t = dong.flatMap(tu), hong = new Array(t.length).fill(true)
    // Từ nào nằm trong ít nhất một cụm có trên web thì coi là có (cụm vắt qua hai khối chữ không tính là thiếu)
    for (let i = 0; i + n <= t.length; i++) if (W.includes(t.slice(i, i + n).join(''))) for (let j = i; j < i + n; j++) hong[j] = false
    tong += t.length; const c = []; for (let i = 0; i < t.length; i++) if (hong[i]) { let j = i; while (j < t.length && hong[j]) j++; c.push(t.slice(i, j).join(' ')); i = j } if (c.length) kq[f] = c
  }
  return { tong, kq }
}
if (process.argv[1]?.endsWith('doi-chieu-pdf.mjs')) { const { tong, kq } = thieu(); let s = 0; for (const [f, c] of Object.entries(kq)) { const m = c.join(' ').split(' ').length; s += m; console.log(f, m, '|', c.join(' ⁄ ').slice(0, 420)) } console.log('tổng', tong, 'từ, chưa thấy', s) }
