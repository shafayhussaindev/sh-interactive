#!/usr/bin/env bash
# Renders every slide in thumbnails.html to fiverr/thumbs/<id>.png at 1280x769 with headless Chrome.
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
mkdir -p thumbs
page="file:///$(cygpath -m "$PWD")/thumbnails.html"
for g in 1 2 3 4 5; do for n in 1 2 3; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --virtual-time-budget=6000 --window-size=1280,769 \
    --screenshot="$(cygpath -w "$PWD/thumbs/g$g-$n.png")" "$page?s=g$g-$n" 2>/dev/null
done; done
ls thumbs
