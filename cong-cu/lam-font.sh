# Cắt gọn phông Inter biến thiên (Latin + tiếng Việt) và phông chữ viết tay
U="U+20-7E,U+A0-FF,U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+1EA0-1EF9,U+300-303,U+309,U+323,U+2010-2014,U+2018-201D,U+2022,U+2026,U+20AB,U+2190-2193,U+D7,U+2197,U+2212"
PYTHONPATH="D:/_tre-lang-tam/pyfont" python -m fontTools.subset media-goc/font/Inter.ttf --unicodes="$U" --layout-features='kern,liga,calt,ccmp,locl,mark,mkmk,tnum,case,cv11,ss03' --flavor=woff2 --output-file=src/font/inter.woff2
PYTHONPATH="D:/_tre-lang-tam/pyfont" python -m fontTools.subset media-goc/font/viet.otf --unicodes="$U" --flavor=woff2 --output-file=src/font/viet.woff2
