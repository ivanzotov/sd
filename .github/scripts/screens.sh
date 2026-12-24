#!/bin/sh
# Records the pictures of the sample again: the order card of today, and the sketch of the planned one.
# Needed after every change in .github/sample/shop, because a record belongs to a commit.
set -e
root=$(cd "$(dirname "$0")/../.." && pwd)
at=$(mktemp -d)
trap 'kill $one 2>/dev/null; wait 2>/dev/null; rm -rf "$at"' EXIT
sh "$root/.github/scripts/sample.sh" "$at" >/dev/null
node "$root/.github/scripts/serve_shop.mjs" "$at/shop" 4873 & one=$!
sleep 1
sd="$root/scripts/pdf/sd.mjs"
node "$sd" screen order http://127.0.0.1:4873/ --click '#pay' --select .order --work "$at/pdf"
node "$sd" screen order-plan sketches/order.html --sketch --select .order --work "$at/pdf"
mkdir -p "$root/assets/pdf/screens"
cp "$at"/pdf/screens/* "$root/assets/pdf/screens/"
