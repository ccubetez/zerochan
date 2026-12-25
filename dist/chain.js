"use strict";
// Сеть и адрес контракта фиксированы.
const ZC=(()=>{
 const {rpc,chain,indexer,name,explorer,contract:defaultContract}=targetNetwork;
 const isKT=s=>/^KT1[1-9A-HJ-NP-Za-km-z]{33}$/.test(s);
 const isOp=s=>/^o[1-9A-HJ-NP-Za-km-z]{50}$/.test(s);
 const short=a=>a?a.slice(0,6)+'…'+a.slice(-5):'';
 const bytes=s=>new TextEncoder().encode(s);
 const hex=arr=>Array.from(arr,b=>b.toString(16).padStart(2,'0')).join('');
 const unhex=s=>Uint8Array.from((s||'').match(/../g)||[],b=>parseInt(b,16));
 const untext=s=>new TextDecoder().decode(unhex(s));
 const imageData=s=>s?'data:image/webp;base64,'+btoa(String.fromCharCode(...unhex(s))):'';
 const imageBytes=u=>u?Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)):new Uint8Array();
 const nat=n=>{if(!Number.isSafeInteger(+n)||+n<0)throw Error('Invalid number');return +n};
 const pair=(...params)=>params.reduceRight((right,left)=>({prim:'Pair',args:[left,right]}));
 const unpack=node=>node?.prim==='Pair'?[...node.args.slice(0,-1),...unpack(node.args.at(-1))]:[node];
 const int=n=>({int:String(nat(n))});
 const text=s=>({bytes:hex(bytes(s))});
 function parameter(post){
   const image={bytes:hex(imageBytes(post.img))},body=text(post.body);
   if(image.bytes.length>40000||body.bytes.length>4096)throw Error('Message or image exceeds the on-chain limit.');
   if(!image.bytes&&!body.bytes)throw Error('Add text or an image.');
   if(post.parent)return {entrypoint:'reply',value:pair(int(post.parent),int(post.quote||0),body,image,{prim:post.sage?'True':'False'})};
   if(!post.title||bytes(post.title).length>180)throw Error('Use 1–180 bytes for the title.');
   return {entrypoint:'create_thread',value:pair({string:Boards.toStorage(post.board)},text(post.title),body,image)};
 }
 async function read(url,signal){
   const ctl=new AbortController(),stop=()=>ctl.abort();
   signal?.throwIfAborted();signal?.addEventListener('abort',stop,{once:true});
   const timer=setTimeout(stop,15000);
   try{
    const r=await fetch(url,{signal:ctl.signal,credentials:url.startsWith('https:')?'omit':'same-origin',referrerPolicy:'no-referrer',cache:'no-store'});
    if(!r.ok)throw Error('HTTP '+r.status);
    return await r.json();
   }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop)}
 }
 const context=(path,signal)=>read(rpc+'/chains/main/blocks/head/context/'+path,signal);
 const api=(path,signal)=>read(indexer+'/v1/'+path,signal);
 async function network(){
   if(await read(rpc+'/chains/main/chain_id')!==chain)throw Error('Unexpected chain ID. Check the Previewnet RPC.');
 }
 async function artifact(){
   return {code:await read('contract/contract.json')};
 }
 // Сравниваем все инструкции и аннотации. Порядок верхних секций у RPC и компилятора различается.
 function canonical(value){
   if(Array.isArray(value))return value.map(canonical);
   if(!value||typeof value!=='object')return value;
   return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
 }
 const fingerprint=code=>JSON.stringify(canonical([...code].sort((a,b)=>a.prim.localeCompare(b.prim))));
 async function verify(address){
   if(!isKT(address))throw Error('Enter a valid KT1 contract address.');
   const [script,local]=await Promise.all([context('contracts/'+address+'/script'),artifact(),network()]);
   if(fingerprint(script.code)!==fingerprint(local.code))throw Error('This address does not match the ZEROCHAN contract.');
   return storageInfo(script.storage);
 }
 function storageInfo(s){
   const [next,counts,...ids]=unpack(s);
   if(ids.length!==4||!Array.isArray(counts))throw Error('Unexpected board storage.');
   const [roots,threads,replies,posts]=ids.map(n=>nat(n.int));
   return {next:nat(next.int),counts:Object.fromEntries(counts.map(x=>[x.args[0].string,nat(x.args[1].int)])),roots,threads,replies,posts};
 }
 let account='',busy=false;
 // У каждой сети и контракта своя сессия и ожидающая операция.
 const scope=chain+':'+defaultContract+':';
 const savedKey=scope+'templeAccount',pendingKey=scope+'pending';
 function logout(){account='';save(savedKey,'')}
 async function timed(p,delay,msg){
   let timer;
   try{return await Promise.race([p,new Promise((_,no)=>{timer=setTimeout(()=>no(Error(msg)),delay)})])}
   finally{clearTimeout(timer)}
 }
 async function installed(){
   if(typeof TempleDApp==='undefined'||!await TempleDApp.isAvailable())throw Error('Temple extension not detected. Open this site in a desktop browser with Temple installed, then reload.');
 }
 async function connect(restore=false){
   const expected=get(savedKey,'');
   if(restore&&!expected)return '';
   await installed();
   const permission=await timed(restore?TempleDApp.getCurrentPermission():TempleDApp.requestPermission({rpc,name},{name:'ZEROCHAN'},true),restore?5000:100000,'Temple did not respond. Unlock the extension and try again.');
   if(permission?.rpc?.replace(/\/$/,'')!==rpc||!/^tz[1-4][1-9A-HJ-NP-Za-km-z]{33}$/.test(permission?.pkh)||restore&&permission.pkh!==expected){
     logout();throw Error('Reconnect Temple to Tezos X Previewnet using your Tezos account.');
   }
   account=permission.pkh;save(savedKey,account);return account;
 }
 let inMemory=null;
 const pending=()=>{const p=inMemory||get(pendingKey,null);return p&&isOp(p.hash)&&p.address===defaultContract?p:null};
 const forget=()=>{inMemory=null;save(pendingKey,null)};
 function friendly(e){
   const m=String(e?.message||e||'');
   if(/not granted|declin|cancel|denied|reject|dismiss/i.test(m))return 'Request declined in Temple.';
   if(/insufficient|low.balance|balance_too_low|empty_implicit|empty_delegate|balance.too.low/i.test(m))return 'This account needs test tez on Tezos X Previewnet (Michelson).';
   if(/failed to fetch|load failed|networkerror|abort|^HTTP/i.test(m))return 'Unable to reach the test network. Check your connection and try again.';
   return m.slice(0,270)||'Temple could not process the request.';
 }
 async function receipt(p){
   if(!isOp(p.hash))throw Error('Invalid operation hash.');
   const items=await api('operations/transactions/'+p.hash+'?includeDiffs=true&includeStorage=true');
   const op=items.find(r=>r.hash===p.hash&&r.sender?.address===p.account&&r.target?.address===p.address&&r.parameter?.entrypoint===p.entry);
   if(!op)return null;
   if(['failed','backtracked','skipped'].includes(op.status))return {failed:true};
   if(op.status!=='applied')return null;
   const diff=op.diffs?.find(d=>d.path==='posts'&&d.action==='add_key');
   const id=nat(diff?.content?.key??(+op.storage?.next_id-1));
   if(!id)return null;
   return {id,root:p.root||id,address:p.address,hash:p.hash};
 }
 async function waitFor(p,tries=32){
   const deadline=Date.now()+95000;
   for(let i=0;i<tries&&Date.now()<deadline;i++){
     if(i)await new Promise(resolve=>setTimeout(resolve,3000));
     const r=await receipt(p).catch(()=>null);
     if(!r)continue;
     if(r.failed){if(pending()?.hash===p.hash)forget();throw Error('The operation failed on Previewnet. Check the receipt in TzKT.')}
     return r;
   }
   throw Error('Confirmation is still pending. Check the operation before sending again.');
 }
 async function send(address,post,progress){
   if(busy||pending())throw Error('Check the previous operation first.');
   busy=true;
   try{
    if(!account)throw Error('Connect Temple to publish.');
    const signer=account;
    progress('Checking the network and wallet…');
    await installed();
    if(address!==defaultContract)throw Error('Unexpected contract address.');
    await verify(address);
    const perm=await timed(TempleDApp.getCurrentPermission(),12000,'Unlock Temple and reconnect.');
    if(perm?.pkh!==signer||perm?.rpc?.replace(/\/$/,'')!==rpc||signer!==account){
       logout();throw Error('The wallet account or network changed. Reconnect Temple.');
    }
    const op={kind:'transaction',to:address,amount:0,mutez:true,parameter:parameter(post)};
    progress('Review and confirm in Temple…');
    const hash=await timed(TempleDApp.requestOperation(signer,[op]),180000,'No reply from Temple. Check wallet activity before retrying.');
    if(!isOp(hash))throw Error('Unexpected wallet response. Check Temple activity before retrying.');
    const p={hash,account:signer,address,entry:op.parameter?.entrypoint,root:post?.parent||0};
    inMemory=p;save(pendingKey,p);progress('Submitted. Waiting for Previewnet…',hash);
    return await waitFor(p);
   }finally{busy=false}
 }
 return {get account(){return account},get busy(){return busy},defaultContract,explorer,isKT,isOp,short,bytes,untext,imageData,imageBytes,parameter,read,api,context,nat,unpack,storageInfo,verify,connect,logout,pending,forget,waitFor,send,friendly};
})();

// Каждый успешный вызов записывает один пост. Номер проверяем по состоянию после вызова.
function createPostLinks({api,address,posts}){
 const pageSize=64,cache=new Map(),pending=new Map();
 const query='operations/transactions?target='+address+'&status=applied&select=hash,counter,nonce,storage,status,sender,target&sort.asc=id&limit='+pageSize;
 function transaction(post){
   const entry=cache.get(post.id);
   return entry&&entry.author===post.author?entry.url:'';
 }
 async function page(offset,signal){
   const rows=await api(query+'&offset='+offset,signal);
   if(signal?.aborted||!Array.isArray(rows))return;
   for(const op of rows){
     const id=Number(op?.storage?.next_id)-1;
     if(!Number.isSafeInteger(id)||id<=offset||id>offset+pageSize||op.storage.posts!==posts)continue;
     if(op.status!=='applied'||op.target?.address!==address||!op.sender?.address||!ZC.isOp(op.hash))continue;
     if(!Number.isSafeInteger(op.counter)||op.counter<1)continue;
     if(op.nonce!=null&&(!Number.isSafeInteger(op.nonce)||op.nonce<0))continue;
     const url=ZC.explorer+op.hash+'/'+op.counter+(op.nonce==null?'':'/'+op.nonce);
     cache.set(id,{author:op.sender.address,url});
   }
 }
 async function load(items,signal){
   const offsets=new Set(items.filter(p=>Number.isSafeInteger(p.id)&&p.id>0&&!transaction(p))
     .map(p=>Math.floor((p.id-1)/pageSize)*pageSize));
   for(const offset of offsets){
     if(signal?.aborted)return;
     let task=pending.get(offset);
     if(!task||task.signal?.aborted){
       // При недоступном индексаторе остаётся прямая ссылка на запись узла.
       task={signal,promise:page(offset,signal).catch(()=>{})};
       pending.set(offset,task);
     }
     await task.promise;
     if(pending.get(offset)===task)pending.delete(offset);
   }
 }
 return {transaction,load};
}

// Индексатор читает только метаданные тредов. За сообщениями обращаемся при прокрутке.
function createNetworkStore(){
 const {defaultContract:address,api,context,nat,unpack}=ZC;
 const ready=new Map();
 let maps,links,index=new Map(),indexAt=0,flight=null;
 const big=(id,key,signal)=>context('big_maps/'+id+'/'+ZKeys.key(key),signal);
 const stamp=x=>typeof x==='string'?Date.parse(x):x.string?Date.parse(x.string):nat(x.int)*1000;
 const numbers=n=>Array.from({length:n},(_,i)=>i+1);
 async function group(items,work,signal){
   const out=[];let cursor=0;
   async function worker(){
     while(cursor<items.length){
       signal.throwIfAborted();const i=cursor++;out[i]=await work(items[i]);
     }
   }
   await Promise.all(numbers(Math.min(4,items.length)).map(worker));return out;
 }
 async function init(){
    if(!maps){
      if(!flight)flight=ZC.verify(address).finally(()=>flight=null);
      maps=await flight;
      links??=createPostLinks({api,address,posts:maps.posts});
    }
 }
 async function threadMeta(id,signal){
   const [board,bump,count,last]=unpack(await big(maps.threads,id,signal));
   return {id,board:Boards.fromStorage(board.string),bump:stamp(bump),count:nat(count.int),last:nat(last.int)};
 }
 async function metadata(signal,force=false){
   const first=!maps;
   await init();
   if(!force&&Date.now()-indexAt<12000)return;
   const state=first?maps:ZC.storageInfo(await context('contracts/'+address+'/storage',signal));
   const total=state.counts.all||0;
   let rows=[];
   try{
     while(rows.length<total){
       const chunk=await api('bigmaps/'+maps.threads+'/keys?active=true&sort.asc=id&limit=1000&offset='+rows.length,signal);
       if(!chunk.length)break;
       rows.push(...chunk.map(({key,value:v})=>({id:nat(key),board:Boards.fromStorage(v.board),bump:stamp(v.bump),count:nat(v.reply_count),last:nat(v.last_reply)})));
     }
     if(rows.length!==total||rows.reduce((n,r)=>n+1+r.count,0)!==state.next-1)throw Error('Indexer catching up');
   }catch{
     signal.throwIfAborted();
     rows=await group(numbers(total),async i=>threadMeta(nat((await big(maps.roots,['all',i],signal)).int),signal),signal);
   }
   signal.throwIfAborted();
   index=new Map(rows.filter(r=>r.board).map(r=>[r.id,r]));indexAt=Date.now();
 }
 function parse(id,v){
   return {id,root:nat(v.thread_id),quote:nat(v.quote)||null,author:v.author,name:ZC.short(v.author),time:stamp(v.created),
    title:ZC.untext(v.title),body:ZC.untext(v.body),img:ZC.imageData(v.image),sage:v.sage===true};
 }
 async function rpcPost(id,signal){
   const [root,quote,author,created,title,body,image,sage]=unpack(await big(maps.posts,id,signal));
   return parse(id,{thread_id:root.int,quote:quote.int,author:author.string||ZKeys.address(author.bytes),
     created:new Date(stamp(created)).toISOString(),title:title.bytes,body:body.bytes,image:image.bytes,sage:sage.prim==='True'});
 }
 async function getThread(id,signal,detail=false){
   signal.throwIfAborted();await init();
   const row=detail||!index.has(id)?await threadMeta(id,signal):index.get(id);
   if(!row.board)throw Error('Board unavailable');
   const cached=ready.get(id);
   if(cached&&cached.posts.length===row.count&&cached.viewer===ZC.account)return cached;
   let all=[];
   try{
     if(!row.count)all=[await rpcPost(id,signal)];
     else{
       while(all.length<row.count+1){
         const data=await api('bigmaps/'+maps.posts+'/keys?active=true&value.thread_id='+id+'&sort.asc=id&limit=50&offset='+all.length,signal);
         if(!data.length)break;
         all.push(...data.map(x=>parse(nat(x.key),x.value)));
       }
       if(all.length!==row.count+1||all[0].id!==id||all.at(-1).id!==row.last||all.some(p=>p.root!==id))throw Error('Stale post list');
     }
   }catch{
     signal.throwIfAborted();
     all=await group([0,...numbers(row.count)],async n=>rpcPost(n?nat((await big(maps.replies,[id,n],signal)).int):id,signal),signal);
   }
   signal.throwIfAborted();
   const [op,...posts]=all;
   if(op.id!==id||all.some(p=>p.root!==id))throw Error('Post index mismatch');
   for(const p of all){p.op=p.author===op.author;p.local=p.author===ZC.account}
   const topic={...op,posts,board:row.board,viewer:ZC.account};
   ready.set(id,topic);return topic;
 }
 async function select({board,term,marked,hidden,sort,boardName},signal){
   await metadata(signal);signal.throwIfAborted();
   let rows=[...index.values()].filter(r=>(board==='hidden'?hidden.has(r.id):!hidden.has(r.id))&&
      (board==='saved'?marked.has(r.id):['hidden','mine'].includes(board)||board===r.board));
   const query=term.toLowerCase().trim();
   if(board==='mine'&&!ZC.account)return [];
   if(query||board==='mine'){
     const matched=await group(rows,async r=>{
       const o=await getThread(r.id,signal),ps=[o,...o.posts];
       return (board!=='mine'||ps.some(p=>p.local))&&(!query||[o.title,o.board,boardName(o.board),...ps.flatMap(p=>[p.id,p.author,p.body])].join('\n').toLowerCase().includes(query));
     },signal);
     rows=rows.filter((_,i)=>matched[i]);
   }
   return rows.sort((a,b)=>(sort==='popular'?b.count-a.count:sort==='recent'?b.id-a.id:b.bump-a.bump)||b.id-a.id).map(r=>r.id);
 }
 function refresh(){indexAt=0;index.clear();ready.clear()}
 async function insert(post,progress){
   const r=await ZC.send(address,post,progress);
   refresh();ZC.forget();return r.id;
 }
 function recordUrl(id){
   return targetNetwork.indexer+'/v1/contracts/'+address+'/bigmaps/posts/keys/'+nat(id);
 }
 function chainUrl(post){
   return links.transaction(post)||targetNetwork.rpc+'/chains/main/blocks/head/context/big_maps/'+maps.posts+'/'+ZKeys.key(nat(post.id));
 }
 return {init,select,getThread,hasThread:id=>index.has(id),peek:id=>ready.get(id),insert,refresh,
   recordUrl,chainUrl,get links(){return links}};
}
