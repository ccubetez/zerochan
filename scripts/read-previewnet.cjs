// Read-only smoke test. Run with Node 22+.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const local=f=>fs.readFileSync(path.resolve(__dirname,'../dist',f),'utf8');
const net=global.fetch;
global.fetch=(url,options)=>{
 if(!url.startsWith('https://'))return Promise.resolve(new Response(local(url)));
 if(process.argv.includes('--rpc-only')&&url.startsWith(targetNetwork.indexer+'/'))throw Error('Indexer intentionally offline');
 return net(url,options);
};
for(const name of ['vendor/zkeys.min','boards','network','chain'])vm.runInThisContext(local(name+'.js'));
(async()=>{
 const store=createNetworkStore(),signal=new AbortController().signal;
 const opts={board:Boards.home,term:'',marked:new Set(),hidden:new Set(),sort:'recent',boardName:b=>b};
 const ids=[];
 for(const board of Boards.keys)ids.push(...await store.select({...opts,board},signal));
 for(const id of [7,8,9]){
   assert(!ids.includes(id));
   assert(!store.hasThread(id));
 }
 for(const id of [1,3,4,5,6])assert(ids.includes(id));
 await assert.rejects(store.getThread(7,signal,true),/Board unavailable/);
 assert(ids.includes(1));
 const t=await store.getThread(1,signal,true);
 assert.equal(t.title,'Welcome to ZEROCHAN');assert.equal(t.board,'Tezos');
 assert.equal(t.posts[0].quote,1);assert.equal(t.posts[0].id,2);assert.equal(t.posts[0].sage,true);
 assert(t.img.startsWith('data:image/webp;base64,UklGR'));
 assert.equal(t.posts[0].author,t.author);assert(t.posts[0].op);
 const pair=[t,t.posts[0]],rawUrls=pair.map(p=>store.chainUrl(p));
 assert.notEqual(rawUrls[0],rawUrls[1]);
 await store.links.load(pair,signal);
 if(process.argv.includes('--rpc-only')){
   for(const [i,p] of pair.entries()){
     assert.equal(store.chainUrl(p),rawUrls[i]);
     assert(rawUrls[i].startsWith(targetNetwork.rpc+'/chains/main/blocks/head/context/big_maps/'));
     const stored=ZC.unpack(await ZC.read(rawUrls[i],signal));
     assert.equal(ZC.untext(stored[5].bytes),p.body);
   }
 }else{
   const suffixes=['onuyizS8RnLahVLX4uvpQp9Zq2crQV4MvUTy2xpj5GVrg7u4Ea4/3',
     'onfGS9NCjaCzNpFU34sEVA4m2poiJZ2DskbNghP49iEYqhVL3Sr/4'];
   for(const [i,p] of pair.entries()){
     assert.equal(store.chainUrl(p),targetNetwork.explorer+suffixes[i]);
     const data=await ZC.read(store.recordUrl(p.id),signal);
     assert.equal(+data.key,p.id);
     assert.equal(data.value.author,p.author);
     assert.equal(ZC.untext(data.value.body),p.body);
   }
 }
 console.log('Verified post links for thread #1 and reply #2.');
 console.log('Verified',ZC.defaultContract,ids.length,'threads, WebP, author, reply, quote, sage');
 for(const id of ids.filter(i=>i>1&&i<=9)){
    const o=await store.getThread(id,signal);
    if(id===3)assert.equal(o.board,'code');
    assert(o.img);assert((await store.select({...opts,board:o.board},signal)).includes(id));
    console.log(id, o.board, o.title, ZC.imageBytes(o.img).length);
 }
})().catch(err=>{console.error(err);process.exitCode=1});
