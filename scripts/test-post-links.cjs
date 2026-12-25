/* node scripts/test-post-links.cjs — проверка ссылок без сети и кошелька. */
'use strict';
const assert = require('node:assert/strict');
const {test, mock} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({TextEncoder, TextDecoder, URL, URLSearchParams, AbortController});
for (const name of ['boards','network','chain']) {
  const file = path.resolve(__dirname, '../dist', name+'.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, {filename:file});
}
const {targetNetwork, createPostLinks} = vm.runInContext('({targetNetwork, createPostLinks})', context);
const {contract:address, explorer} = targetNetwork;
const posts = 2444;
const author = 'tz1LEH1kyk6xbBSxM29n4pmbscwj9ioRk4XU';
const other = 'KT1HdkxJeKiQmnSsHUJKUSaxDEa4f87SEsgf';
const root = {id:1,author}, reply = {id:2,author};
const signal = new AbortController().signal;
const hashes = [
  'onuyizS8RnLahVLX4uvpQp9Zq2crQV4MvUTy2xpj5GVrg7u4Ea4',
  'onfGS9NCjaCzNpFU34sEVA4m2poiJZ2DskbNghP49iEYqhVL3Sr'
];
function row(post, extra={}) {
  return {
    hash:hashes[post.id-1], counter:post.id+2, nonce:null, status:'applied',
    storage:{posts,next_id:String(post.id+1)},
    sender:{address:post.author}, target:{address}, ...extra
  };
}
const linksFor = api => createPostLinks({api,address,posts});

test('one request resolves the thread and reply by storage.next_id and caches both', async () => {
  const api = mock.fn(async () => [row(reply),row(root)]);
  const links = linksFor(api);
  assert.equal(links.transaction(root),'');
  await links.load([root,reply],signal);
  assert.equal(api.mock.callCount(),1);
  assert.equal(links.transaction(root),explorer+hashes[0]+'/3');
  assert.equal(links.transaction(reply),explorer+hashes[1]+'/4');
  assert.equal(links.transaction({...reply,author:other}),'');
  await links.load([reply,root],signal);
  assert.equal(api.mock.callCount(),1);
});

test('internal calls in the same operation use their own nonce, including zero', async () => {
  const calls = [root,reply].map((p,nonce) => row(p,{
    hash:hashes[0],counter:3,nonce,sender:{address:other}
  }));
  const items = [root,reply].map(p => ({...p,author:other}));
  const links = linksFor(async () => calls);
  await links.load(items,signal);
  assert.equal(links.transaction(items[0]),explorer+hashes[0]+'/3/0');
  assert.equal(links.transaction(items[1]),explorer+hashes[0]+'/3/1');
});

for (const [label,extra] of Object.entries({
  'wrong sender':{sender:{address:other}},
  'wrong contract':{target:{address:other}},
  'backtracked call':{status:'backtracked'},
  'wrong big map':{storage:{posts:2442,next_id:'2'}},
  'different post':{storage:{posts,next_id:'42'}},
  'invalid hash':{hash:hashes[0]+'?unexpected=1'}
})) {
  test('ignores '+label, async () => {
    const api = mock.fn(async () => [row(root,extra)]);
    const links = linksFor(api);
    await links.load([root],signal);
    assert.equal(api.mock.callCount(),1);
    assert.equal(links.transaction(root),'');
  });
}

test('an unavailable indexer leaves the post readable without an operation URL', async () => {
  const api = mock.fn(async () => {throw Error('HTTP 503')});
  const links = linksFor(api);
  await assert.doesNotReject(links.load([root,reply],signal));
  assert.equal(api.mock.callCount(),1);
  assert.equal(links.transaction(root),'');
  assert.equal(links.transaction(reply),'');
});

test('calls that overlap share a request, a later post still resolves', async () => {
  const api = mock.fn(async () => [row(root)]);
  const links = linksFor(api);
  await Promise.all([links.load([root],signal),links.load([root],signal)]);
  assert.equal(api.mock.callCount(),1);
  api.mock.mockImplementation(async () => [row(root),row(reply)]);
  await links.load([reply],signal);
  assert.equal(api.mock.callCount(),2);
  assert.equal(links.transaction(reply),explorer+hashes[1]+'/4');
});

test('records after the first page do not inherit an older operation', async () => {
  const later = {id:65,author};
  const api = mock.fn(async path => {
    const url = new URL(path,targetNetwork.indexer+'/v1/');
    assert.equal(url.searchParams.get('target'),address);
    assert.equal(url.searchParams.get('status'),'applied');
    assert.equal(url.searchParams.get('sort.asc'),'id');
    return url.searchParams.get('offset')==='64' ?
      [row(later,{hash:hashes[1],counter:95})] : [row(root)];
  });
  const links = linksFor(api);
  await links.load([root,later],signal);
  assert.equal(api.mock.callCount(),2);
  assert.equal(links.transaction(later),explorer+hashes[1]+'/95');
});

test('cancelled reads do not replace the results of a newer board', async () => {
  let complete;
  const previous = new AbortController();
  const links = linksFor((_,s)=>s===previous.signal
    ? new Promise(resolve=>{complete=resolve}) : Promise.resolve([row(root)]));
  const pending = links.load([root], previous.signal);
  previous.abort();
  await links.load([root],signal);
  complete([row(root,{hash:hashes[1]})]);
  await pending;
  assert.equal(links.transaction(root),explorer+hashes[0]+'/3');
});
