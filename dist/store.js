"use strict";
// В стартовом индексе только номера, доски, время и число ответов.
// Тексты и вложения читаем по мере продвижения по ленте.
function createThreadStore(epoch){
 const index=new Map(), ready=new Map();
 let database, searchData;
 for(const [id,key,age,first,count] of demoIndex){
   const board=Boards.fromStorage(key);
   if(!board)continue;
   index.set(id,{id,board,bump:epoch-age*60000,time:epoch-first*60000,count,localIds:[],localText:''});
 }
 const meta=p=>({board:p.board,time:p.time,parent:p.parent,sage:p.sage,
   text:[p.title,p.body].filter(Boolean).join('\n').toLowerCase()});
 function register(id,m){
   if(!m.parent){
     const board=Boards.fromStorage(m.board);
     if(!board)return;
     index.set(id,{id,local:true,board,time:m.time,bump:m.time,count:0,localIds:[],localText:''});
   }
   const row=index.get(m.parent||id);
   if(!row)return;
   if(m.parent){row.count++;if(!m.sage)row.bump=Math.max(m.time,row.bump)}
   row.localIds.push(id);
   row.localText+='\n'+id+'\n'+m.text;
 }
 // Во второй версии метаданные отделены от изображений. Старые посты остаются на месте.
 function init(){
   return new Promise((resolve,reject)=>{
    const req=indexedDB.open('zerochan-demo',2);
    req.onupgradeneeded=e=>{
      const db=req.result;
      if(e.oldVersion===0)db.createObjectStore('posts',{autoIncrement:true});
      const rows=db.createObjectStore('summaries');
      if(e.oldVersion===1){
        const src=req.transaction.objectStore('posts').openCursor();
        src.onsuccess=()=>{const c=src.result;if(c){rows.put(meta(c.value),c.key);c.continue()}};
      }
    };
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('blocked'));
    req.onsuccess=()=>{
     database=req.result;
     database.onversionchange=()=>database.close();
     const cursor=database.transaction('summaries').objectStore('summaries').openCursor();
     cursor.onerror=()=>reject(cursor.error);
     cursor.onsuccess=()=>{const c=cursor.result;if(!c)return resolve();register(16000+c.key,c.value);c.continue()};
    };
   });
 }
 function insert(post){
   if(!post.parent)post={...post,board:Boards.toStorage(post.board)};
   else if(!index.has(post.parent))throw Error('Board unavailable');
   return new Promise((resolve,reject)=>{
     const tx=database.transaction(['posts','summaries'],'readwrite');
     const add=tx.objectStore('posts').add(post);
     add.onsuccess=()=>tx.objectStore('summaries').put(meta(post),add.result);
     tx.oncomplete=()=>{
       const id=16000+add.result;
       register(id,meta(post));ready.delete(post.parent||id);resolve(id);
     };
     tx.onabort=()=>reject(tx.error);
   });
 }
 async function loadLocal(ids){
   if(!ids.length)return [];
   const store=database.transaction('posts').objectStore('posts');
   return Promise.all(ids.map(id=>new Promise((resolve,reject)=>{
     const req=store.get(id-16000);
     req.onerror=()=>reject(req.error);
     req.onsuccess=()=>resolve({...req.result,id});
   })));
 }
 async function read(file,signal){
   const response=await fetch('data/'+file+'.json',{signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   return response.json();
 }
 async function getThread(id,signal){
   signal.throwIfAborted();
   if(ready.has(id))return ready.get(id);
   const row=index.get(id);
   if(!row)throw Error('Board unavailable');
   const [base,locals]=await Promise.all([row.local?null:read(id,signal),loadLocal(row.localIds)]);
   signal.throwIfAborted();
   const op=base||{...locals.shift(),posts:[]};
   if(base){
     if(base.id!==id||Boards.fromStorage(base.board)!==row.board)throw Error('mismatch');
     op.time=row.time;
     op.posts.forEach(p=>{p.time=epoch-p.time*60000});
   }
   op.board=row.board;
   op.posts.push(...locals);
   ready.set(id,op);
   return op;
 }
 async function select({board,term,en,marked,hidden,sort,boardName},signal){
   // Поисковый индекс загружается только при первом вводе.
   const query=term.trim().toLowerCase();
   if(query&&!searchData)searchData=await read('search',signal);
   signal.throwIfAborted();
   return [...index.values()].filter(o=>{
     if(board==='hidden')return hidden.has(o.id);
     if(hidden.has(o.id))return false;
     if(board==='saved')return marked.has(o.id);
     if(board==='mine')return o.localIds.length>0;
     return o.board===board;
   }).filter(o=>!query||o.localText.includes(query)||searchData[o.id]?.[+en].includes(query)||
      ('/'+o.board+' '+boardName(o.board)).toLowerCase().includes(query))
   .sort((a,b)=>(sort==='popular'?b.count-a.count:sort==='recent'?b.time-a.time:0)||b.bump-a.bump||b.id-a.id)
   .map(o=>o.id);
 }
 return {init,select,getThread,insert,hasThread:id=>index.has(id),peek:id=>ready.get(id)};
}
