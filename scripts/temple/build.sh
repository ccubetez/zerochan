#!/bin/sh
set -eu
./node_modules/.bin/esbuild root.js --platform=browser --target=es2020 --format=iife --global-name=TempleDApp --bundle --alias:@taquito/taquito=./errors.js --minify --metafile=stats.json --outfile=temple.min.js
cat node_modules/@temple-wallet/dapp/LICENSE node_modules/nanoid/LICENSE >temple-LICENSE.txt
node test.cjs
