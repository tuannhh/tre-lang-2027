// node thu/hoi.mjs <WxH> <đường dẫn> <biểu thức JS>
import { moChrome, ngu } from './cdp.mjs'
const [co, dd, bt] = process.argv.slice(2), [, W, H, m] = /(\d+)x(\d+)(m?)/.exec(co), c = await moChrome({}); await c.co(+W, +H, !!m, 1); if (process.env.TINH) await c.gui('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await c.gui('Page.bringToFront'); await c.den('http://127.0.0.1:4327' + dd, 1200); console.log(JSON.stringify(await c.js(bt), null, 1)); await c.dong(); process.exit()
