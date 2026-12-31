// Đổi phần "headers" của vercel.json sang tệp _headers của Cloudflare, để chính sách bảo mật chỉ khai báo ở một nơi.
export function tieuDe(cauHinh) {
  return cauHinh.headers.flatMap(({ source, headers }) => {
    const m = /^\/(?:\(([\w|-]+)\)\/)?\(\.\*\)$/.exec(source); if (!m) throw Error('Chưa biết đổi đường dẫn này sang _headers: ' + source)
    return (m[1]?.split('|') ?? ['']).map(d => [d ? `/${d}/*` : '/*', ...headers.map(h => `  ${h.key}: ${h.value}`)].join('\n'))
  }).join('\n\n') + '\n'
}
