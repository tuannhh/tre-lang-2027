// Máy không có WebGL và người dùng tắt chuyển động: trang bìa phải còn đủ chữ, đủ ảnh. node thu/yeu.mjs
// Kèm: bấm tab lãnh đạo, chữ mở mục rõ hẳn lúc đứng yên, liên kết ngoài trang bìa còn sống.
import { moChrome, ngu } from './cdp.mjs'
const U = 'http://127.0.0.1:4327/', R = 'D:/_tre-lang-tam/anh/'
const mot = async (ten, { m, tat, gl }) => { const c = await moChrome(m ? { W: 390, H: 844, m: true, dpr: 1 } : { W: 1440, H: 900 })
  if (tat) await c.gui('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  if (gl === false) await c.gui('Page.addScriptToEvaluateOnNewDocument', { source: "const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:g.call(this,k,...a)}" })
  await c.den(U, 2500); const k = await c.js(`({cao:document.documentElement.scrollHeight,lop:document.documentElement.className,ngang:document.documentElement.scrollWidth-innerWidth})`)
  let i = 0; for (const s of ['0', "document.querySelector('.ldx').offsetTop", "document.querySelector('.ldx').offsetTop+innerHeight*1.2", "document.querySelector('#muc-dau-an').getBoundingClientRect().top+scrollY", "document.querySelector('.mm-bai').getBoundingClientRect().top+scrollY", "document.querySelector('.sieu').getBoundingClientRect().top+scrollY"]) { await c.js(`(window.__lenis?.scrollTo(${s},{immediate:true}),scrollTo({top:${s},behavior:'instant'}))`); await ngu(900); await c.chup(`${R}yeu-${ten}_${i++}.jpg`) }
  console.log(ten, JSON.stringify(k), c.loi.filter(x => !/zalo|zdn|favicon/.test(x)).slice(0, 3)); await c.dong() }
const bam = async () => { const c = await moChrome({ W: 1440, H: 900 }); await c.den(U, 2500); const o = {}
  await c.js(`scrollTo({top:document.querySelector('.ldx').offsetTop+innerHeight*1.8,behavior:'instant'})`); await ngu(900)
  for (const i of [3, 1]) { await c.js(`document.querySelectorAll('.ldx-tab button')[${i}].click()`); await ngu(2600); o['tab' + i] = await c.js(`(()=>{const e=document.elementFromPoint(innerWidth*.25,innerHeight*.42);return (e?.closest('.ldc')?.innerText??'').slice(0,60)})()`) }
  o.nghe = await c.js(`(async()=>{const b=[...document.querySelectorAll('.ldc')][1].querySelector('.ldc-nut button,[data-nghe]');b?.click();await new Promise(r=>setTimeout(r,1800));const a=document.querySelector('#may audio');return a&&{chay:!a.paused,giay:a.currentTime>0}})()`)
  o.moMuc = await c.js(`(async()=>{const m=document.querySelector('#muc-dau-an'),y=m.getBoundingClientRect().top+scrollY,r=[];for(const f of[0,.25,.45,1.9]){scrollTo({top:y+innerHeight*f,behavior:'instant'});await new Promise(r=>setTimeout(r,500));r.push([f,+getComputedStyle(m.querySelector('.mm-chu')).opacity,+getComputedStyle(m.querySelector('.mm-ten')).opacity])}return r})()`)
  o.lienKet = await c.js(`(async()=>{const h=[...new Set([...document.querySelectorAll('a[href^="/"]')].map(a=>a.pathname))];const x=await Promise.all(h.map(u=>fetch(u).then(r=>r.ok?0:u)));return [h.length,x.filter(Boolean)]})()`)
  console.log('bấm', JSON.stringify(o)); await c.dong() }
await Promise.all([mot('tat', { tat: 1, gl: false }), mot('khonggl', { m: 1, gl: false }), bam()]); process.exit(0)
