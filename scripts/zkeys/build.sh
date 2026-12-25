#!/bin/sh
set -eu
./node_modules/.bin/esbuild keys.js --platform=browser --target=es2020 --format=iife --global-name=ZKeys --bundle --minify --metafile=stats.json --outfile=zkeys.min.js
node - <<'NODE'
const fs = require('node:fs');
const out = fs.createWriteStream('zkeys-LICENSE.txt');
for (const dep of ['@noble/hashes','bs58check/node_modules/@noble/hashes','base-x','bs58','bs58check']) {
  const dir = './node_modules/' + dep;
  const {name,version} = require(dir + '/package.json');
  out.write(name + ' ' + version + '\n\n');
  out.write(fs.readFileSync(dir + (name === 'base-x' ? '/LICENSE.md' : '/LICENSE'), 'utf8'));
  out.write('\n\n');
}
NODE
node test.cjs
