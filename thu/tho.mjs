// Thợ thử chạy sẵn: dựng trang, chụp ảnh, ghép ảnh, đo đạc trong MỘT tiến trình. node thu/tho.mjs  ->  curl --data-binary @viec.txt 127.0.0.1:4328
// Mỗi dòng một việc:
//   xay
//   chup <tên>|<WxH[m]>|<đường dẫn>|<vị trí,…>[|tinh]
//   ghep <tên ra> <số cột> <rộng> <tên…>
//   js <WxH[m]>|<đường dẫn>|<biểu thức>
import http from 'node:http'; import fs from 'node:fs'; import { Worker } from 'node:worker_threads'; import sharp from 'sharp'; import { moChrome, ngu } from './cdp.mjs'
const A = 'D:/_tre-lang-tam/anh/', G = 'http://127.0.0.1:4327'; let c = null, cu = ''
async function trinh(co, tinh) {
  if (!c) c = await moChrome({ lau: true }); const [, W, H, m] = /(\d+)x(\d+)(m?)/.exec(co), k = co + tinh
  if (k !== cu) { await c.co(+W, +H, !!m, m ? 2 : 1); await c.gui('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: tinh ? 'reduce' : 'no-preference' }] }); cu = k } c.loi.length = 0; await c.gui('Page.bringToFront')
}
const cuon = v => `(()=>{const v=${JSON.stringify(v)};let y;if(v.startsWith('mo:')){const e=document.querySelector('#mo');y=(e.offsetHeight-innerHeight)*+v.slice(3)}else if(/^[#.]/.test(v)){const [s,p]=v.split('+'),e=document.querySelector(s);if(!e)return 'không có '+s;y=scrollY+e.getBoundingClientRect().top+(+p||0)}else if(v.endsWith('%'))y=(document.documentElement.scrollHeight-innerHeight)*parseFloat(v)/100;else y=+v;window.dispatchEvent(new CustomEvent('cuon-toi',{detail:y}))})()`
async function lam(d) {
  const [l, r] = [d.split(' ', 1)[0], d.slice(d.indexOf(' ') + 1)]
  if (l === 'xay') return await new Promise(x => { let o = ''; const w = new Worker(new URL('../cong-cu/xay.mjs', import.meta.url), { env: { ...process.env, RA: 'D:/_tre-lang-tam/dist' }, stdout: true, stderr: true }); w.stdout.on('data', s => o += s); w.stderr.on('data', s => o += s); w.on('error', e => { x('LỖI ' + (e.stack || e)) }); w.on('exit', () => x(o.trim().slice(-1500))) })
  if (l === 'chup') {
    const [ten, co, dd, ds, tinh] = r.split('|'); await trinh(co, !!tinh); await c.den(G + dd, tinh ? 500 : 1500); let i = 0, o = ''
    for (const v of ds.split(',')) { const e = await c.js(cuon(v)); if (e) o += e + '; '; await ngu(tinh ? 500 : 2300); await c.chup(`${A}${ten}-${i++}.jpg`) }
    const tr = await c.js('document.documentElement.scrollWidth-innerWidth'), g = await c.js('window.__gioi?.trangThai?.()'), loi = [...new Set(c.loi)].filter(x => !/za\.zdn/.test(x)); return `${ten}: ${o}${tr > 0 ? 'TRÀN NGANG ' + tr : ''} ${g ? JSON.stringify(g) : ''} ${loi.slice(0, 5).join(' // ').slice(0, 700)}`
  }
  if (l === 'tuongphan') { // đo tương phản thật: chụp nền khi chữ ẩn đi, so với màu chữ (WCAG: chữ thường 4,5; chữ lớn 3)
    const [co, ...ds] = r.split('|'); await trinh(co, true); const kq = []; let tong = 0
    for (const dd_ of ds) { const [dd, kh = '0-1e9'] = dd_.split('@'), [tu, den] = kh.split('-').map(Number); await c.den(G + dd, 500); const cao = await c.js('document.documentElement.scrollHeight'), H = await c.js('innerHeight'), W = await c.js('innerWidth')
      for (let y = tu; y < Math.min(cao, den); y += H - 120) { await c.js(`window.scrollTo({top:${y},behavior:'instant'})`); await ngu(160)
        const o = await c.js(`(()=>{const k=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(!e||e.closest('noscript,script,style,.an,.bo-qua,dialog:not([open]),[hidden]'))continue;const g=getComputedStyle(e);if(g.visibility==='hidden')continue;const a=document.createRange();a.selectNodeContents(n);for(const r of a.getClientRects()){if(r.width<4||r.top<80||r.bottom>innerHeight-4||r.left<0||r.right>innerWidth)continue;const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(t&&!(e.contains(t)||t.contains(e)))continue;k.push([r.left,r.top,r.width,r.height,e.namespaceURI.includes('svg')?g.fill:g.color,parseFloat(g.fontSize),+g.fontWeight,n.data.trim().slice(0,40),e.closest('[class]')?.className?.baseVal??e.closest('[class]').className])}}document.documentElement.classList.add('an-chu');return k})()`)
        await c.js(`(()=>{let s=document.getElementById('ac');if(!s){s=document.createElement('style');s.id='ac';s.textContent='*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}svg text,svg text *{fill:transparent!important}';document.head.append(s)}s.disabled=false})()`); await ngu(60); const { data } = await c.gui('Page.captureScreenshot', { format: 'png' }); await c.js(`document.getElementById('ac').disabled=true`)
        const { data: px, info } = await sharp(Buffer.from(data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true }), ti = info.width / W, L = (a, b, d) => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(a) + .7152 * f(b) + .0722 * f(d) }
        for (const [x, yy, w, h, mau, fs_, fw, chu, lop] of o) { const m = mau.match(/[\d.]+/g)?.map(Number); if (!m || mau.startsWith('color(')) continue; const lt = L(...m), v = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const X = Math.min(info.width - 1, Math.round((x + w * (i + .5) / 9) * ti)), Y = Math.min(info.height - 1, Math.round((yy + h * (j + .5) / 4) * ti)), q = (Y * info.width + X) * 3, lb = L(px[q], px[q + 1], px[q + 2]); v.push((Math.max(lt, lb) + .05) / (Math.min(lt, lb) + .05)) } v.sort((a, b) => a - b); tong++; const t = v[Math.floor(v.length * .15)], can = fs_ >= 24 || fs_ >= 18.6 && fw >= 700 ? 3 : 4.5; if (t < can) kq.push(`${t.toFixed(2)}<${can} ${dd.slice(-24)} «${chu}» .${String(lop).slice(0, 24)} ${fs_ | 0}px`) }
      } }
    return `đo ${tong} dòng chữ, chưa đạt ${kq.length}\n` + [...new Set(kq)].slice(0, 45).join('\n')
  }
  if (l === 'quet') { // tràn ngang, ảnh hỏng, lỗi, chữ quá nhỏ ở nhiều cỡ màn hình
    const [cos, ...ds] = r.split('|'), o = []; for (const co of cos.split(',')) { await trinh(co, true); for (const dd of ds) { c.loi.length = 0; await c.den(G + dd, 350); const k = await c.js(`(()=>{const W=innerWidth,b=[];for(const e of document.querySelectorAll('main *,footer *,header *')){const r=e.getBoundingClientRect();if(r.width&&r.right>W+1.5&&!e.closest('.truot,.vh-dai,.bia-canh,.hst-anh,canvas,svg,.mm-anh,.man,.qc-anh,.bia-nen,.lang')&&getComputedStyle(e).position!=='fixed')b.push((e.className?.baseVal??e.className)+':'+Math.round(r.right-W))}const n=new Set();for(const e of document.querySelectorAll('p,li,span,a,b,td,th,h2,h3,h4,button,figcaption')){if(e.children.length||!e.textContent.trim()||e.closest('svg,.an,dialog'))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<13)n.add((e.closest('[class]')?.className||e.tagName)+' '+f)}return {tr:document.documentElement.scrollWidth-W,b:[...new Set(b)].slice(0,6),n:[...n].slice(0,6)}})()`); const l = c.loi.filter(x => !/za\.zdn/.test(x)); if (k.tr > 0 || k.b.length || k.n.length || l.length) o.push(`${co} ${dd.slice(-34)} ${JSON.stringify(k)} ${l.slice(0, 2).join(' ').slice(0, 200)}`) } } return o.length ? o.slice(0, 40).join('\n') : 'sạch'
  }
  if (l === 'gl') { // gl <tên>|<WxH[m]>|<đường dẫn>|<vị trí,…>: chụp có cảnh 3D đã ổn định. Vị trí: số px, #id, .lop, có thể +px
    const [ten, co, dd, ds, css] = r.split('|'); await trinh(co, false); await c.den(G + dd, 1200); if (css) await c.js(`document.head.append(Object.assign(document.createElement('style'),{textContent:${JSON.stringify(css)}}))`); for (let i = 0; i < 30; i++) { if (await c.js('!!window.__gioi')) break; await ngu(200) } let i = 0, o = ''
    for (const v of ds.split(',')) { const e = await c.js(cuon(v).replace("window.dispatchEvent(new CustomEvent('cuon-toi',{detail:y}))", "window.scrollTo({top:y,behavior:'instant'})")); if (e) o += e; await ngu(350); await c.js(`document.querySelectorAll('.hien').forEach(e=>{e.classList.remove('hien')});document.querySelectorAll('.so-do').forEach(e=>e.classList.add('thay'))`); o += JSON.stringify(await c.js('window.__gioi?.khung(9,.45)')) + '\n'; await ngu(450); await c.chup(`${A}${ten}-${i++}.jpg`) }
    return o + [...new Set(c.loi)].filter(x => !/za\.zdn/.test(x)).slice(0, 4).join(' // ')
  }
  if (l === 'nhip') { // nhip <WxH[m]>|<đường dẫn>|<vị trí,…>: đo số khung hình mỗi giây khi trang chạy thật
    const [co, dd, ds] = r.split('|'); await trinh(co, false); await c.den(G + dd, 2500); let o = ''
    for (const v of ds.split(',')) { await c.js(cuon(v)); await ngu(1500); o += v + ' ' + JSON.stringify(await c.js(`new Promise(x=>{let n=0,t0=performance.now(),m=0,p=t0;const f=t=>{const d=performance.now()-p;p=performance.now();if(n++)m=Math.max(m,d);if(p-t0>2500)x({fps:Math.round(n/(p-t0)*1000),cham_nhat_ms:Math.round(m),...window.__gioi?.trangThai()});else requestAnimationFrame(f)};requestAnimationFrame(f)})`)) + '\n' } return o
  }
  if (l === 'js') { const [co, dd, ...b] = r.split('|'); await trinh(co, true); await c.den(G + dd, 700); return JSON.stringify(await c.js(b.join('|')), null, 1) }
  if (l === 'ghep') {
    const [ra, cot, w, ...ten] = r.split(' '), f = ten.flatMap(n => fs.readdirSync(A).filter(x => x.replace(/-\d+\.jpg$/, '') === n && /-\d+\.jpg$/.test(x)).sort((a, b) => a.match(/(\d+)\.jpg/)[1] - b.match(/(\d+)\.jpg/)[1])), b = await Promise.all(f.map(x => sharp(A + x).resize({ width: +w }).toBuffer({ resolveWithObject: true }))), h = Math.max(...b.map(x => x.info.height)) + 4
    await sharp({ create: { width: cot * (+w + 4), height: h * Math.ceil(b.length / cot), channels: 3, background: '#f0f' } }).composite(b.map((x, i) => ({ input: x.data, left: (i % cot) * (+w + 4), top: Math.floor(i / cot) * h }))).jpeg({ quality: 86 }).toFile(A + ra + '.jpg'); return `ghép ${f.length} ảnh`
  }
  if (l === 'xoa') { for (const f of fs.readdirSync(A)) if (/\.jpg$/.test(f)) fs.unlinkSync(A + f); return 'đã dọn ảnh thử' }
  return 'không hiểu: ' + d
}
let hang = Promise.resolve()
http.createServer((q, s) => { let b = ''; q.setEncoding('utf8').on('data', x => b += x).on('end', () => { hang = hang.then(async () => { s.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); for (const d of b.split('\n').map(x => x.trim()).filter(Boolean)) { const t = Date.now(); let k; try { k = await lam(d) } catch (e) { k = 'LỖI ' + e.message.slice(0, 600); if (/KẸT/.test(k)) { try { await c.dong() } catch { } c = null; cu = '' } } s.write(`[${((Date.now() - t) / 1000).toFixed(1)}s] ${k}\n`) } s.end() }) }) }).listen(+(process.argv[2] || 4328), '127.0.0.1')
