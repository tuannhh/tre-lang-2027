#!/bin/sh
# Soi mọi trang ở một cỡ màn hình: ảnh nào cắt mặt người, chữ nào tràn ngang. sh thu/soi.sh <cỡ> <cổng>
cd "$(dirname "$0")/.."; V=$(cat thu/soi.js); for p in / $(ls D:/_tre-lang-tam/dist/bai | sed 's/\.html$//;s#^#/bai/#'); do echo "$p $(echo "js $1|$p|$V" | MSYS_NO_PATHCONV=1 curl -s --data-binary @- 127.0.0.1:$2 | tr -d '\n')"; done | grep -v '\[\] *$' || echo "$1: không cắt mặt, không tràn"
