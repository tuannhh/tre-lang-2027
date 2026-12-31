#!/bin/sh
# Đo tương phản mọi bài ở máy tính và điện thoại, lần lượt từng bài.
T=http://127.0.0.1:4328; for co in 1440x900 390x844m; do for f in /d/_tre-lang-tam/dist/bai/*.html; do b=$(basename $f .html); echo "== $co $b"; curl -s -m 170 --data-binary "tuongphan $co|/bai/$b" $T; done; done; echo HET
