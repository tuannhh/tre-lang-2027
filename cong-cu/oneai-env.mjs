// Gọi giọng đọc AMIS OneAI bằng module có sẵn trên máy (chỉ đọc mã; phiên đăng nhập do người dùng mở sẵn, không đọc mật khẩu hay cookie).
import path from 'node:path';
process.env.PHIM_DATA_DIR = path.resolve('D:/_tre-lang-tam/oneai');
process.env.PHIM_ONEAI_PROFILE = 'D:\\phim-hdsd-build\\chrome-oneai';
export const oneai = await import('file:///D:/phim-hdsd-build/wt-beta/tools/tts/oneai.mjs');
export const { evalIn } = await import('file:///D:/phim-hdsd-build/wt-beta/tools/quay/quay.mjs');
