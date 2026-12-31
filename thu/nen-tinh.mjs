// Chụp lại nền tre tĩnh cho máy không có WebGL: node thu/nen-tinh.mjs -> src/media/nen-tre.webp
import sharp from 'sharp'; import { moChrome, ngu } from './cdp.mjs'
const c = await moChrome({ W: 1600, H: 1000 }); await c.den('http://127.0.0.1:4327/', 2500)
await c.js(`document.head.insertAdjacentHTML('beforeend','<style>body>*:not(#gl):not(main),main>*:not(#gl),.dt,.mach{visibility:hidden!important}#gl{visibility:visible!important;opacity:1!important}</style>');1`); await ngu(1500)
const f = 'D:/_tre-lang-tam/anh/nen.jpg'; await c.chup(f, 95); await sharp(f).webp({ quality: 66 }).toFile('src/media/nen-tre.webp'); await c.dong(); process.exit(0)
