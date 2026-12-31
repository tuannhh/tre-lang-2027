// Chặn đưa lên khi quên tên miền: thẻ chia sẻ Facebook, Zalo sẽ trỏ nhầm về bản demo.
const g = process.env.GOC_WEB
if (!/^https:\/\/[\w.-]+$/.test(g ?? '')) { console.error('Thiếu biến GOC_WEB. Ví dụ: GOC_WEB=https://tre-lang-2027.<tên-tài-khoản>.workers.dev (không có dấu / ở cuối)'); process.exit(1) }
