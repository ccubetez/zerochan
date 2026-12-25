/* node scripts/test-boards.cjs — автономные проверки досок и старых записей. */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const expected = {b:'b', art:'art', photo:'photo', code:'dev', Tezos:'tez'};
const removed = ['a', 'pixel', 'gen'];
const raw = [...Object.values(expected), ...removed];
const demoIndex = raw.map((board,i) => [i+1,board,i,i,0]);
const signal = new AbortController().signal;
const context = vm.createContext({
  demoIndex, TextEncoder, TextDecoder, btoa, atob,
  async fetch(url) {
    if (url === 'data/search.json') return {ok:true, json:async()=>({})};
    const id = Number(/^data\/(\d+)\.json$/.exec(url)?.[1]);
    assert.ok(raw[id-1], 'Unexpected request ' + url);
    return {ok:true, json:async()=>({id,board:raw[id-1],posts:[]})};
  }
});
for (const name of ['boards','network','chain','store']) {
  const file = path.resolve(__dirname, '../dist', name+'.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, {filename:file});
}
const {Boards, ZC, createThreadStore} = vm.runInContext('({Boards, ZC, createThreadStore})', context);
const makeThread = board => ZC.parameter({board,title:'Test',body:'Hi'});
const ids = async (store,board,opts={}) => Array.from(await store.select({
  board,term:'',en:true,marked:new Set(),hidden:new Set(),sort:'recent',boardName:b=>b,...opts
}, signal)).sort((a,b)=>a-b);

test('five public boards, /b home and compatible old links', () => {
  assert.deepEqual(Array.from(Boards.keys), Object.keys(expected));
  assert.equal(Boards.home,'b');
  for (const [slug,code] of Object.entries(expected)) {
    assert.equal(Boards.resolve(slug),slug);
    assert.equal(Boards.resolve(code),slug);
  }
  assert.equal(Boards.resolve('tezos'),'Tezos');
  for (const key of ['', 'all', 'unknown', ...removed]) assert.equal(Boards.resolve(key),'b');
});

test('public board names use the existing Michelson IDs', () => {
  for (const [slug,code] of Object.entries(expected)) {
    assert.equal(Boards.toStorage(slug),code);
    assert.equal(Boards.fromStorage(code),slug);
    const operation = makeThread(slug);
    assert.equal(operation.entrypoint,'create_thread');
    assert.equal(operation.value.args[0].string,code);
  }
  for (const key of [...removed, 'all', 'unknown']) {
    assert.equal(Boards.fromStorage(key),null);
    assert.throws(()=>Boards.toStorage(key));
    assert.throws(()=>makeThread(key));
  }
});

test('demo resolves legacy records and blocks direct links to removed boards', async () => {
  const store = createThreadStore(Date.now());
  for (const [slug,code] of Object.entries(expected)) {
    const id=raw.indexOf(code)+1;
    assert.deepEqual(await ids(store,slug),[id]);
    assert.equal((await store.getThread(id,signal)).board,slug);
  }
  for (const key of removed) {
    const id=raw.indexOf(key)+1;
    await assert.rejects(store.getThread(id,signal));
    assert.ok(!store.peek(id));
  }
});

test('saved, hidden and search results exclude retired boards', async () => {
  const store = createThreadStore(Date.now());
  const all = new Set(demoIndex.map(row=>row[0]));
  assert.deepEqual(await ids(store,'saved',{marked:all}),[1,2,3,4,5]);
  assert.deepEqual(await ids(store,'hidden',{hidden:all}),[1,2,3,4,5]);
  assert.deepEqual(await ids(store,'saved',{marked:all,term:'code'}),[4]);
  assert.deepEqual(await ids(store,'saved',{marked:all,term:'tezos'}),[5]);
});

test('My posts retains old local IDs for active boards only', async () => {
  // Имитация чтения метаданных существующих постов из IndexedDB.
  const openCursor = () => {
    const cursor = {};
    let idx = 0;
    const advance = () => queueMicrotask(() => {
      const board=raw[idx++];
      cursor.result=board ? {key:idx,value:{board,time:idx,text:'post'},continue:advance} : null;
      cursor.onsuccess();
    });
    advance();
    return cursor;
  };
  context.indexedDB = {open() {
    const req = {result:{transaction:()=>({objectStore:()=>({openCursor})})}};
    queueMicrotask(()=>req.onsuccess());
    return req;
  }};
  const store = createThreadStore(Date.now());
  await store.init();
  assert.deepEqual(await ids(store,'mine'),[16001,16002,16003,16004,16005]);
  assert.deepEqual(await ids(store,'Tezos'),[5,16005]);
  assert.deepEqual(await ids(store,'code'),[4,16004]);
});
