#!/bin/sh
# Chrome dùng chung cho các phép thử, vẽ bằng card đồ họa. VE=swiftshader nếu muốn vẽ bằng bộ xử lý.
exec "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=${VE:-d3d11} --enable-unsafe-swiftshader --ignore-gpu-blocklist --remote-debugging-port=9777 --user-data-dir=D:/_tre-lang-tam/hs/trelang-chung --window-size=1440,900 --hide-scrollbars --no-first-run --autoplay-policy=no-user-gesture-required --mute-audio --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows about:blank
