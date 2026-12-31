#!/bin/sh
# Đo tương phản mọi trang ở MỘT cỡ màn hình. sh thu/het-tuong-phan.sh <cỡ> <cổng thợ>; chạy hai cổng song song cho nhanh.
co=${1:-1440x900}; T=http://127.0.0.1:${2:-4328}; echo "== / "; curl -s -m 170 --data-binary "tuongphan $co|/" $T; for f in /d/_tre-lang-tam/dist/bai/*.html; do b=$(basename $f .html); echo "== $co $b"; curl -s -m 170 --data-binary "tuongphan $co|/bai/$b" $T; done; echo HET
