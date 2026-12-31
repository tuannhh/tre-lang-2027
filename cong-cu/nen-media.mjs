// Nén ảnh: media-goc/{anh,ve} -> cong/anh/<mã>-<băm>-<rộng>.{avif,webp} bằng sharp; danh sách kích thước ghi vào src/media/anh.json.
import fs from 'node:fs/promises'; import { existsSync } from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import sharp from 'sharp'
sharp.concurrency(1); const RA = 'cong/anh', KQ = {}; await fs.mkdir(RA, { recursive: true }); await fs.mkdir('src/media', { recursive: true })
const ds = []
for (const d of ['anh', 've']) for (const f of await fs.readdir('media-goc/' + d)) if (/\.(jpg|png|webp)$/.test(f)) ds.push([f.replace(/\.\w+$/, ''), `media-goc/${d}/${f}`])
const RONG = ma => /^qc-p/.test(ma) ? [900, 1500] : ma === 'bia-canh' ? [1400, 2600] : /^(nen-|cm-|nl-|sk-)/.test(ma) ? [900, 1536] : /^(ao-|nv-(nam|nu)\d)/.test(ma) ? [260, 520] : /^logo-/.test(ma) ? [240, 900, 1800] : /^(qb-|doi-ket)/.test(ma) ? [900, 1600, 2400] : ma === 'chu-trelang' ? [800, 1800] : [480, 960, 1600, 2400]
let goc = 0, ra = 0; const t0 = Date.now()
async function lam([ma, tep]) {
  const b = await fs.readFile(tep); goc += b.length; const h = createHash('sha1').update(b).update('v2').digest('hex').slice(0, 8), m = await sharp(b).metadata()
  let co = RONG(ma).filter(w => w < m.width * .97); if (co.length < RONG(ma).length || !co.length) co.push(m.width)
  co = co.slice(0, 4)
  const mo = m.hasAlpha ? null : 'data:image/webp;base64,' + (await sharp(b).resize(16).webp({ quality: 25 }).toBuffer()).toString('base64')
  KQ[ma] = { w: m.width, h: m.height, b: h, co, ...(mo ? { mo } : {}) }
  for (const w of co) for (const d of ['avif', 'webp']) {
    const p = `${RA}/${ma}-${h}-${w}.${d}`
    if (!existsSync(p)) { const s = sharp(b).resize({ width: w, withoutEnlargement: true }); await (d === 'avif' ? s.avif({ quality: /^(nen-|nl-|sk-|qb-|doi-ket|de-so|logo-)/.test(ma) ? 64 : 56, effort: 4 }) : s.webp({ quality: 78, effort: 4, smartSubsample: true })).toFile(p) }
    ra += (await fs.stat(p)).size
  }
}
await Promise.all(Array.from({ length: 6 }, async () => { for (let x; (x = ds.shift());) await lam(x) }))
await fs.writeFile('src/media/anh.json', JSON.stringify(KQ)); console.log(Object.keys(KQ).length, 'ảnh, gốc', (goc / 1e6 | 0) + 'MB, tổng mọi cỡ', (ra / 1e6).toFixed(1) + 'MB,', ((Date.now() - t0) / 1000 | 0) + 's')
