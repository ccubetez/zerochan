const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {packDataBytes} = require('@taquito/michel-codec');
const {encodeExpr, encodeAddress} = require('@taquito/utils');
const browser = {TextEncoder, TextDecoder};
vm.runInNewContext(fs.readFileSync('zkeys.min.js', 'utf8'), browser);
const {key,address} = browser.ZKeys;
const nat = n=>({int:String(n)});
const check = (v,m,t)=>assert.equal(key(v),encodeExpr(packDataBytes(m,t).bytes),String(v));
const ints = [0,1,2,63,64,127,128,255,256,8191,8192,9007199254740991, 9007199254740992n, 12345678901234567890123456789012345678901234567890n];
const single = {prim:'nat'};
const pair = {prim:'pair',args:[single,single]};
const root = {prim:'pair',args:[{prim:'string'},single]};
const boards = ['','0','a','generative','/b/','a'.repeat(256)];
for (const n of ints) {
  check(n,nat(n),single);
  check(String(n),nat(n),single);
  for (const id of ints) check([id,n],{prim:'Pair',args:[nat(id),nat(n)]},pair);
  for (const string of boards) check([string,n],{prim:'Pair',args:[{string},nat(n)]},root);
}
for (const bad of [false,null,{},[],[0],[1,2,3],[1,-1], -10, -1n, 2**64, 0.1, '12.3','', '01']) assert.throws(()=>key(bad));
for (const head of ['0000','0001','0002','0003','0004','01','03','04']) {
  const hex = head + 'e96b9f8b19af9c7ffa0c0480e1977b295850961f' + (head.length === 2 ? '00' : '');
  assert.equal(address(hex),encodeAddress(hex));
  assert.equal(address(hex.toUpperCase()),encodeAddress(hex));
}
for (const bad of [null,'','0'.repeat(40),'00ff'+'0'.repeat(40),'01'+'0'.repeat(41)+'1','00'+'z'.repeat(42)]) assert.throws(()=>address(bad));
console.log('PASS',ints.length*(2+ints.length+boards.length),'keys, 16 addresses against Taquito, 20 rejection tests');
console.log(key(1),key([1, 2]),key(['art', 1]),address('0000e96b9f8b19af9c7ffa0c0480e1977b295850961f'));
