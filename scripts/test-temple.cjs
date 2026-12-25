/* Run with Node 20+ from any directory: node scripts/test-temple.cjs [path/to/dist].
 * Loads the actual browser adapter and bundled SDK in a VM. All wallet events,
 * chain data and receipts are simulated. No wallet, signer or network is used.
 */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');
const dist = resolve(process.argv[2] || resolve(__dirname, '../dist'));
const read = file => readFileSync(resolve(dist,file),'utf8');
const rpc = 'https://michelson.previewnet.tezosx.nomadic-labs.com';
const chain = 'NetXY2oPPzkxUW1';
const address = 'KT1LqERxM4FYY6pMigFXGKtYj8q2cGDTCgRZ';
const pkh = 'tz1' + 'a'.repeat(33);
const hash = 'o' + 'b'.repeat(50);
const thread = {board:'art',title:'Art',body:'Hi ✨',img:'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA'};
const reply = {parent:7,quote:7,body:'ok',sage:true};
const pair = (a,b) => ({prim:'Pair',args:[a,b]});
const script = JSON.parse(read('contract/contract.json'));
const storage = {prim:'Pair',args:[{int:'8'},[],{int:'557'},{int:'558'},{int:'559'},{int:'560'}]};

function setup(){
  const messages = [], listeners = new Set(), saved = new Map(), progress = [];
  const stub = {chain, permission:{rpc,pkh,publicKey:'mock'}, status:'applied',code:script, receipts:0};
  const window = {
    addEventListener(_,fn){listeners.add(fn)},
    removeEventListener(_,fn){listeners.delete(fn)},
    postMessage({type,reqId,payload}){
      assert.equal(type,'TEMPLE_PAGE_REQUEST');
      const request = structuredClone(payload);
      if(request !== 'PING') messages.push(request);
      const denied = stub.deny && request.type === stub.deny;
      let response;
      if(denied) response = 'NOT_GRANTED';
      else if(request === 'PING') response = 'PONG';
      else if(request.type === 'PERMISSION_REQUEST') response = {type:'PERMISSION_RESPONSE',...stub.permission};
      else if(request.type === 'GET_CURRENT_PERMISSION_REQUEST') response = {type:'GET_CURRENT_PERMISSION_RESPONSE',permission:stub.permission};
      else if(request.type === 'OPERATION_REQUEST') response = {type:'OPERATION_RESPONSE',opHash:hash};
      else assert.fail('Unexpected Temple request');
      const data = {type:denied?'TEMPLE_PAGE_ERROR_RESPONSE':'TEMPLE_PAGE_RESPONSE',reqId,payload:response};
      queueMicrotask(()=>{for(const fn of listeners)fn({source:window,data})});
    }
  };
  async function fetch(url){
    let data;
    if(url === rpc+'/chains/main/chain_id') data = stub.chain;
    else if(url === 'contract/contract.json') data = script;
    else if(url === 'contract/storage.json') data = JSON.parse(read(url));
    else if(url === rpc+'/chains/main/blocks/head/context/contracts/'+address+'/script') data = {code:stub.code,storage};
    else if(url.startsWith('https://api.previewnet.tezosx.tzkt.io/v1/operations/transactions/'+hash+'?')){
      stub.receipts++;
      const parameter = messages.at(-1).opParams[0].parameter;
      const id = parameter.entrypoint === 'reply' ? 8 : 7;
      data = [{hash,sender:{address:pkh},target:{address},parameter,status:stub.status,
        storage:{next_id:String(id+1)},diffs:[{path:'posts',action:'add_key',content:{key:String(id)}}]}];
    } else assert.fail('Unexpected URL '+url);
    return {ok:true,json:async()=>structuredClone(data)};
  }
  const context = vm.createContext({window,fetch,AbortController,atob,btoa,TextEncoder,TextDecoder,clearTimeout,
    setTimeout:(fn,ms)=>setTimeout(fn,Math.min(ms,25)),crypto:require('node:crypto').webcrypto,
    save:(k,v)=>saved.set(k,v),get:(k,d)=>saved.get(k)??d});
  for(const file of ['vendor/temple.min.js','boards.js','network.js','chain.js'])vm.runInContext(read(file),context,{filename:file});
  const z = vm.runInContext('ZC',context);
  assert.equal(z.defaultContract,address);
  return {z,stub,saved,messages,progress,listeners,send:(post=thread)=>z.send(z.defaultContract,post,(...args)=>progress.push(args))};
}

test('permission asks for ZEROCHAN on Tezos X Previewnet, restore checks the connected address', async()=>{
  const {z,messages,listeners} = setup();
  assert.equal(await z.connect(),pkh);
  assert.equal(await z.connect(true),pkh);
  assert.deepEqual(messages,[
    {type:'PERMISSION_REQUEST',network:{name:'Tezos X Previewnet',rpc},appMeta:{name:'ZEROCHAN'},force:true},
    {type:'GET_CURRENT_PERMISSION_REQUEST'}
  ]);
  assert.equal(listeners.size,0);
});

for (const [post,entrypoint,value,id] of [
  [thread,'create_thread',pair({string:'art'},pair({bytes:'417274'},pair({bytes:'486920e29ca8'},{bytes:'52494646220000005745425056503820160000003001009d012a010001000ec0fe25a400037000000000'}))),7],
  [reply,'reply',pair({int:'7'},pair({int:'7'},pair({bytes:'6f6b'},pair({bytes:''},{prim:'True'})))),8]
]) test(entrypoint+' is a zero-mutez transaction to the pinned contract',async()=>{
  const {z,stub,send,messages,progress,listeners} = setup();
  await z.connect();
  const result = await send(post);
  assert.deepEqual(messages.slice(1),[{type:'GET_CURRENT_PERMISSION_REQUEST'},{
    type:'OPERATION_REQUEST',sourcePkh:pkh,
    opParams:[{kind:'transaction',to:address,amount:0,mutez:true,parameter:{entrypoint,value}}]
  }]);
  assert.equal(stub.receipts,1);
  assert.deepEqual(structuredClone(result),{id,root:7,address,hash});
  assert.ok(progress.some(step=>step[1]===hash));
  assert.equal(z.busy,false);
  assert.equal(listeners.size,0);
});

for(const deny of ['PERMISSION_REQUEST','OPERATION_REQUEST']) test('cancel '+deny,async()=>{
  const {z,stub,send,listeners} = setup();
  stub.deny = deny;
  if(deny === 'OPERATION_REQUEST') await z.connect();
  await assert.rejects(deny === 'OPERATION_REQUEST'?send():z.connect(),e=>/not granted|declin|cancel/i.test(z.friendly(e)));
  assert.equal(z.busy,false);
  assert.equal(z.pending(),null);
  assert.equal(stub.receipts,0);
  assert.equal(listeners.size,0);
});

for(const field of ['rpc','pkh','chain','code']) test('stop before asking for a signature if '+field+' changes',async()=>{
  const {z,stub,send,messages} = setup();
  await z.connect();
  if(field === 'rpc') stub.permission.rpc='https://example.invalid';
  if(field === 'pkh') stub.permission.pkh='tz1'+'c'.repeat(33);
  if(field === 'chain') stub.chain='NetXohUVN5QWR4f';
  if(field === 'code') stub.code=[];
  await assert.rejects(send(),/network|account|chain|contract/i);
  assert.equal(messages.some(m=>m.type==='OPERATION_REQUEST'),false);
  assert.equal(z.busy,false);
  assert.equal(stub.receipts,0);
});

test('reject a permission for a different RPC',async()=>{
  const {z,stub} = setup();
  stub.permission.rpc='https://example.invalid';
  await assert.rejects(z.connect(),/reconnect|network/i);
  assert.equal(z.account,'');
});

test('reject an account change during session restore',async()=>{
  const {z,stub} = setup();
  await z.connect();
  stub.permission.pkh='tz1'+'c'.repeat(33);
  await assert.rejects(z.connect(true),/reconnect|account/i);
  assert.equal(z.account,'');
});

test('a failed transaction receipt never becomes a post',async()=>{
  const {z,stub,send} = setup();
  await z.connect();
  stub.status='failed';
  await assert.rejects(send(),/failed/i);
  assert.equal(z.pending(),null);
  assert.equal(z.busy,false);
});

test('ignore legacy sessions and keep Previewnet receipts separate', async()=>{
  const {z,send,saved,messages} = setup();
  const prior={address:'KT1HdkxJeKiQmnSsHUJKUSaxDEa4f87SEsgf',hash,account:pkh};
  saved.set('templeAccount',pkh);
  saved.set('pending',prior);
  assert.equal(await z.connect(true),'');
  assert.equal(z.pending(),null);
  assert.deepEqual(messages,[]);
  await z.connect();
  await send();
  const prefix=chain+':'+address+':';
  assert.equal(saved.get(prefix+'templeAccount'),pkh);
  assert.equal(saved.get(prefix+'pending').address,address);
  z.forget();z.logout();
  assert.equal(saved.get('pending'),prior);
  assert.equal(saved.get('templeAccount'),pkh);
});

test('reject the old Shadownet wallet endpoint and chain ID', async()=>{
  const {z,stub,messages,send}=setup();
  stub.permission.rpc='https://michelson.etherlink.shadownet.octez.io';
  await assert.rejects(z.connect(),/Previewnet/);
  stub.permission.rpc=rpc;
  await z.connect();
  stub.chain='NetXtLrzvQDobza';
  await assert.rejects(send(),/chain ID/);
  assert.equal(messages.some(m=>m.type==='OPERATION_REQUEST'),false);
});

test('reject the previous contract before asking for a signature', async()=>{
  const {z,messages}=setup();
  await z.connect();
  await assert.rejects(z.send('KT1HdkxJeKiQmnSsHUJKUSaxDEa4f87SEsgf',thread,()=>{}),/contract/);
  assert.equal(messages.some(m=>m.type==='OPERATION_REQUEST'),false);
});
