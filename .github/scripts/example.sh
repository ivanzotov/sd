#!/bin/sh
# Makes the document of the example again, and the pictures of the README: example.sh <new folder>
# The shop and its planned change: https://github.com/ivanzotov/sd-example
# The change is shown after one round of deciding: the made-up owner wanted gift cards to expire, so the change was edited.
set -e
root=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$1"
cd "$1"
[ -d shop ] || git clone -q https://github.com/ivanzotov/sd-example.git shop
node "$root/scripts/pdf/sd.mjs" new pdf --repo shop
cd pdf
rm -r art screens sketches
cp -R "$root/.github/example/art" "$root/.github/example/sketches" .
rm art/draw.py
cp "$root"/.github/example/*.json "$root/.github/example/pages.mjs" "$root/.github/example/short.mjs" "$root/.github/example/theme.css" .
sd="$root/scripts/pdf/sd.mjs"
(cd ../shop && PORT=4875 exec node server.js) & one=$!
trap 'kill $one 2>/dev/null' EXIT
sleep 1
node "$sd" screen order http://127.0.0.1:4875/ --click '#pay' --select .order
node "$sd" screen order-plan sketches/order.html --sketch --select .order
# The made-up owner has agreed with this pick. The other fork stays open, so the first page shows an open plan.
node "$sd" decide 'design:A gift card ends a year after its last use' --in .
node "$sd" build .
cd ..
npm i --silent --prefix tools playwright-core sharp
NODE_PATH="$PWD/tools" node "$root/.github/scripts/readme.mjs" pdf/out/result.html
