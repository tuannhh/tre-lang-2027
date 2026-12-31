// node thu/chup.mjs "<tên ra>|<WxH[m]>|<đường dẫn>|<vị trí,…>" …   vị trí: số px, n%, #neo[+px], .lớp[+px], mo:0.35 (tỉ lệ cảnh mở đầu)
import { moChrome, ngu } from './cdp.mjs'
const c = await moChrome({}); if (process.env.TINH) await c.gui('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); const G = process.env.WEB || 'http://127.0.0.1:4327'
for (const v of process.argv.slice(2)) {
  const [ra, co, dd, ds] = v.split('|'), [, W, H, m] = /(\d+)x(\d+)(m?)/.exec(co); await c.co(+W, +H, !!m, +process.env.DPR || (m ? 2 : 1)); c.loi.length = 0; await c.gui('Page.bringToFront'); await c.den(G + dd, +process.env.CHO || 900); let i = 0
  for (const v of ds.split(',')) {
    const co = await c.js(`(()=>{const v=${JSON.stringify(v)};let y;if(v.startsWith('mo:')){const e=document.querySelector('#mo');y=(e.offsetHeight-innerHeight)*+v.slice(3)}else if(/^[#.]/.test(v)){const [s,p]=v.split('+'),e=document.querySelector(s);if(!e)return 'không có '+s;y=scrollY+e.getBoundingClientRect().top+(+p||0)}else if(v.endsWith('%'))y=(document.documentElement.scrollHeight-innerHeight)*parseFloat(v)/100;else y=+v;window.dispatchEvent(new CustomEvent('cuon-toi',{detail:y}))})()`)
    if (co) console.log(ra, co); await ngu(+process.env.NGU || 1700); await c.chup(`D:/_tre-lang-tam/anh/${ra}-${i++}.jpg`)
  }
  const tran = await c.js('document.documentElement.scrollWidth-innerWidth'), g = await c.js('window.__gioi?.trangThai?.()'), l = [...new Set(c.loi)].filter(x => !/za\.zdn/.test(x)); if (tran > 0 || g || l.length) console.log(ra, 'tràn ngang', tran, g ? JSON.stringify(g) : '', l.slice(0, 6).join('\n').slice(0, 900))
}
await c.dong(); process.exit()
