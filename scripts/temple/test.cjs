const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto').webcrypto;
const listeners = new Set();
const p = {pkh:'tz1____',rpc:'https://michelson.previewnet.tezosx.nomadic-labs.com',publicKey:'edpk____'};
const network = {name:'Tezos X Previewnet',rpc:p.rpc};
const appMeta = {name:'ZEROCHAN'};
const transaction = {kind:'transaction',to:'KT1____',amount:0,mutez:true,parameter:{entrypoint:'create_thread',value:{string:'foo'}}};
const origination = {kind:'origination',balance:'0',mutez:true,script:{code:[{prim:'example'}],storage:{int:'0'}}};
const requests = ['PING',{type:'PERMISSION_REQUEST',network,appMeta,force:true},{type:'GET_CURRENT_PERMISSION_REQUEST'},...[transaction,origination,transaction,transaction].map(op => ({type:'OPERATION_REQUEST',sourcePkh:p.pkh,opParams:[op]}))];
const responses = ['PONG',{type:'PERMISSION_RESPONSE',...p},{type:'GET_CURRENT_PERMISSION_RESPONSE',permission:p},{type:'OPERATION_RESPONSE',opHash:'op_transaction'},{type:'OPERATION_RESPONSE',opHash:'op_origination'},'NOT_GRANTED',['TEZOS_OPERATION',[{with:{string:'BAD_BOARD'}}]]];
const window = {
  addEventListener(type, cb){listeners.add(cb)},
  removeEventListener(type, cb){listeners.delete(cb)},
  postMessage(msg, origin){
    assert.equal(origin,'*');
    assert.equal(msg.type,'TEMPLE_PAGE_REQUEST');
    assert.deepEqual(JSON.parse(JSON.stringify(msg.payload)),requests.shift());
    const payload = responses.shift();
    const type = typeof payload === 'string' && payload !== 'PONG' || Array.isArray(payload) ? 'TEMPLE_PAGE_ERROR_RESPONSE' : 'TEMPLE_PAGE_RESPONSE';
    queueMicrotask(() => {for (const cb of listeners) cb({source:window,data:{type,payload,reqId:msg.reqId}})});
  }
};
const context = {window, crypto, setTimeout, clearTimeout};
vm.runInNewContext(fs.readFileSync('temple.min.js','utf-8'),context);
(async () => {
  const temple = context.TempleDApp;
  assert.equal(await temple.isAvailable(),true);
  assert.deepEqual(JSON.parse(JSON.stringify(await temple.requestPermission(network,appMeta,true))),p);
  assert.deepEqual(await temple.getCurrentPermission(),p);
  assert.equal(await temple.requestOperation(p.pkh,[transaction]),'op_transaction');
  assert.equal(await temple.requestOperation(p.pkh,[origination]),'op_origination');
  await assert.rejects(temple.requestOperation(p.pkh,[transaction]), e=>e.name==='NotGrantedTempleWalletError');
  await assert.rejects(temple.requestOperation(p.pkh,[transaction]), e=>e.name==='TezosOperationError' && e.message==='BAD_BOARD');
  assert.equal(listeners.size+requests.length+responses.length,0);
  console.log('PASS mock Temple messages, response handling and cleanup');
})();
