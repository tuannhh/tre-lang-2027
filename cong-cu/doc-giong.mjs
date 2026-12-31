// Tạo giọng đọc từng bài bằng AMIS OneAI: node cong-cu/doc-giong.mjs [id…]. Bỏ qua phần đã có, chạy tuần tự.
import fs from 'node:fs'; import { tatCa, chia } from './loi-doc.mjs'; import { oneai, evalIn } from './oneai-env.mjs';
const G = { nam: 'gemini-vi-vn-tutor-6', nu: 'gemini-vi-vn-assistant-6' }; const chon = process.argv.slice(2);
fs.mkdirSync('giong/tho', { recursive: true });
const { cdp } = await oneai.openPage({ log: console.log, timeoutMs: 90000 });
try { oneai.cachedVoices().voices[0].type } catch { await oneai.voices() }
const ds = oneai.cachedVoices().voices; let loi = 0;
for (const b of tatCa()) {
  if (chon.length && !chon.includes(b.id)) continue;
  const v = ds.find(x => x.type === G[b.giong]); if (!v) throw Error('Không thấy giọng ' + G[b.giong]);
  const k = chia(b.d);
  for (let j = 0; j < k.length; j++) {
    const f = `giong/tho/${b.id}.${j}.mp3`, t = k[j].map(x => x[1]).join('\n\n'); fs.writeFileSync(f.replace('.mp3', '.txt'), t);
    if (fs.existsSync(f)) continue;
    for (let lan = 0; lan < 3; lan++) {
      const t0 = Date.now(), ten = 'tre-lang ' + b.id.slice(0, 30) + ' ' + j, r = await evalIn(cdp, oneai.convertScript(oneai.convertBody(v, t, ten), ten)).catch(e => ({ err: e.message }));
      if (r?.login) { console.log('CẦN ĐĂNG NHẬP LẠI'); process.exit(3); } if (r?.quota) { console.log('HẾT HẠN MỨC', r.quota); process.exit(4); }
      if (r?.b64) { fs.writeFileSync(f, Buffer.from(r.b64, 'base64')); console.log('ok', f, t.length, ((Date.now() - t0) / 1000 | 0) + 's'); break; }
      console.log('lỗi', f, String(r?.err).slice(0, 200)); if (lan === 2) loi++; await new Promise(s => setTimeout(s, 4000));
    }
  }
}
console.log('xong, lỗi:', loi); process.exit(loi ? 1 : 0);
