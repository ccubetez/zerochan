"use strict";
const $=q=>document.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg={
  block:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  data:'<path d="M8 5H6a2 2 0 0 0-2 2v3l-2 2 2 2v3a2 2 0 0 0 2 2h2m8 0h2a2 2 0 0 0 2-2v-3l2-2-2-2V7a2 2 0 0 0-2-2h-2"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M4 5h16M4 12h16M4 19h16"/>',
  boards:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  bookmark:'<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.4L5 21V4.5a1 1 0 0 1 1-1z"/>',
  wallet:'<path d="M21 11V8a1 1 0 0 0-1-1H5a2 2 0 0 1-.35-3.98L17 2v5M3 5v13c0 1.5 1 2.5 2.5 2.5H20a1 1 0 0 0 1-1V16"/><rect x="14.5" y="11" width="7.5" height="5" rx="1.5"/><path d="M17.3 13.5h.2"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 16.5v-5M12 7.5v.2"/>',
  globe:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4" ry="9.6"/><path d="M3 12h18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  sort:'<path d="M3 5h18M3 11h13M3 17h8"/>',
  chat:'<path d="M20.7 14.8a3.3 3.3 0 0 1-3.3 3.3H9L3.3 21V6.8a3.3 3.3 0 0 1 3.3-3.3h10.8a3.3 3.3 0 0 1 3.3 3.3z"/>',
  image:'<rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><circle cx="8" cy="9" r="1.6"/><path d="m21 15-5-5-10 10"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5.3 5.3L20 6.7"/>',
  link:'<path d="m9 15 6-6m-5.3-2.7 2.5-2.5a5.65 5.65 0 0 1 8 8l-2.5 2.5M14.3 17.7l-2.5 2.5a5.65 5.65 0 0 1-8-8l2.5-2.5"/>',
  quote:'<path d="m4 7 5 5-5 5m10-10 5 5-5 5"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
  eye:'<path d="M2 12S6 5 12 5s10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  hide:'<path d="m3 3 18 18M10 5a8 8 0 0 1 2 0c6 0 10 7 10 7a21 21 0 0 1-3 3.9M6.5 6.5A19 19 0 0 0 2 12s4 7 10 7a9 9 0 0 0 5-1.6M10 10a3 3 0 0 0 4 4"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4c0-1-.5-1.5-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v9.5C2.5 14.5 3 15 4 15h1"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'
};
function icon(k,n=18){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg[k]}</svg>`}
function get(key,fallback){try{return JSON.parse(localStorage.getItem('zerochan:'+key))??fallback}catch{return fallback}}
function save(key,v){try{localStorage.setItem('zerochan:'+key,JSON.stringify(v));return true}catch{return false}}
const en=true;
const tr=a=>Array.isArray(a)?a[+en]:a;
const labels={saved:'Bookmarks',mine:'My posts',hidden:'Hidden'};
const bname=b=>Boards.label(b)||labels[b];
const homePath='#/'+Boards.home;
const cleanPaths=location.hostname.endsWith('.vercel.app');
const currentPath=()=>location.hash||'#/'+location.pathname.split('/')[1];
function urlFor(path){
 const slug=path.slice(2);
 if(cleanPaths&&Boards.has(slug))return '/'+slug+location.search;
 return '/'+location.search+path;
}
const sortText=()=>({bump:'Last bump',recent:'Newest first',popular:'Most replies'});
const cachedStart=get('epoch',0)||Date.now();save('epoch',cachedStart);
const live=new URLSearchParams(location.search).get('demo')!=='1';
const pref=key=>live?ZC.defaultContract+':'+key:key;
const store=live?createNetworkStore():createThreadStore(cachedStart);
let marked=new Set(get(pref('marked'),[])), hidden=new Set(get(pref('hidden'),[]));
let name=get('name',''),mode=get('mode','grid'),sort=get('sort','bump');
let q='',board=Boards.home,thread=null,spot=0,notetimer,images=[],idx=0,menu=null;
let drafts={},backPath='';
const note=msg=>{clearTimeout(notetimer);$('#note').textContent=msg;$('#note').classList.add('visible');notetimer=setTimeout(()=>$('#note').classList.remove('visible'),2800)};
const tip=s=>`aria-label="${esc(s)}" title="${esc(s)}"`;
const num=id=>`<span class="num">No. ${id}</span>`;
const fmt=time=>new Date(time).toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});
function ago(x){
 const m=Math.max(0,Math.floor((Date.now()-x)/60000));
 return m<1?'now':m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d';
}
function age(time){return `<time data-ms="${time}" title="${fmt(time)}">${ago(time)}${Date.now()-time>=60000?' ago':''}</time>`}
function badge(b,clickable=false){
 const kind=clickable?'button':'span';
 return `<${kind} class="tag" style="--hue:${Boards.color(b)}" ${clickable?'data-board="'+b+'"':''}>/${b}</${kind}>`
}
function bookmark(o){
 const on=marked.has(o.id);
 return `<button class="mark iconbtn ${on?'saved':''}" data-save="${o.id}" aria-pressed="${on}" ${tip(on?'Remove bookmark':'Bookmark')}>${icon('bookmark',19)}</button>`
}
function updateMarkCount(){
 const el=$('#markCount');
 if(!el)return;
 const count=[...marked].filter(id=>store.hasThread(id)).length;
 el.hidden=!count;el.textContent=count||'';
}
function titlebar(){
 document.documentElement.lang='en';
 document.title=(thread?tr(thread.title):bname(board))+' · ZEROCHAN';
 const saved=board==='saved'&&!thread;
 $('#top').innerHTML=`<div class="wrap topbar">
 <a class="brand" href="${urlFor(homePath)}" aria-label="ZEROCHAN"><img width="42" height="34" src="assets/cat.svg" alt=""></a>
 <nav class="headnav">
   <button data-menu="boards" class="drop-button" aria-expanded="false">Boards${icon('down',15)}</button>
   <button data-board="saved" class="${saved?'active':''}" ${tip(bname('saved'))}>${icon('bookmark',17)}<span>${bname('saved')}</span><b id="markCount" hidden></b></button>
   <button class="about" data-act="about">${icon('info',17)}About</button>
 </nav>
 <div class="endnav">
   <button class="network ${live?'live':''}" data-act="network" ${tip('Network and contract')}><i></i>Tezos X <span>${live?'PREVIEWNET':'DEMO'}</span></button>
   <div class="rule"></div>
   ${live?`<button class="wallet btn" data-act="wallet" ${tip(ZC.account||'Connect Temple')}>${icon('wallet')}<span>${ZC.account?ZC.short(ZC.account):'Connect Temple'}</span></button>`:'<a class="btn" href="./">Open testnet</a>'}
 </div></div>`;
 updateMarkCount();
 $('#banner').innerHTML=thread?'':`<div class="hero"><img class="logo" src="assets/logo.svg" alt="ZEROCHAN"></div>`;
 $('#footer').innerHTML=`<div><img src="assets/cat.svg" alt="" width="24" height="20">ZEROCHAN <span>v0.6</span></div>
 <button data-act="network">${live?targetNetwork.name+' · '+ZC.short(ZC.defaultContract):'Demo · Posts saved in this browser'}</button>
 <button data-act="about">About</button>`;
}
function tabs(){
 return `<nav class="tabs" aria-label="Boards">${Boards.keys.map(k=>
   `<a data-board="${k}" href="${urlFor('#/'+k)}" title="${bname(k)}" ${k===board?'aria-current="page"':''}>${k===Boards.home?icon('home',17):''}<code>/${k}</code></a>`
 ).join('')}</nav>`
}
function newBtn(){return `<button class="new primary btn" data-act="new">${icon('plus',20)}New thread</button>`}
function catalog(state){
 const h=bname(board);
 $('#main').innerHTML=tabs()+`<section class="toolbar">
 <div class="sectiontitle"><h1>${h}</h1><span class="count" id="total"></span></div>
 <div class="tools">
 <label class="search">${icon('search',18)}<input type="search" id="search" aria-label="Search threads" placeholder="Search threads" value="${esc(q)}" autocomplete="off"><kbd>/</kbd></label>
 <button class="btn sort" data-menu="sort" aria-expanded="false" ${tip('Sort threads')}>${icon('sort',18)}<span>${sortText()[sort]}</span>${icon('down',15)}</button>
 <div class="switch">${['grid','feed'].map((k,i)=>{
  const label=i?'Feed':'Catalog';
  return `<button class="iconbtn" data-mode="${k}" aria-pressed="${mode===k}" ${tip(label)}>${icon(i?'list':'grid',17)}<span>${label}</span></button>`
 }).join('')}</div>
 </div>${newBtn()}</section>
 <div id="results"></div>`;
 const strip=$('.tabs'), a=strip.querySelector('[aria-current]');
 if(a){
  const max=strip.scrollWidth-strip.clientWidth;
  strip.scrollLeft=Math.min(max,Math.max(0,a.offsetLeft+(a.offsetWidth-strip.clientWidth)/2));
  function fades(){
   strip.classList.toggle('cut-start',strip.scrollLeft>1);
   strip.classList.toggle('cut-end',strip.scrollLeft<strip.scrollWidth-strip.clientWidth-1);
  }
  strip.addEventListener('scroll',fades,{passive:true});fades();
 }
 $('#search').addEventListener('input',e=>{
    q=e.target.value;expanded.clear();cancelReads();
    $('#results').innerHTML=`<div class="pages">${statusText()}</div>`;
    searchTimer=setTimeout(()=>results(),q?140:0);
 });
 results(state);
}
function showEmpty(){
 if(live&&board==='mine'&&!ZC.account){
   $('#results').innerHTML=`<div class="empty">${icon('wallet',32)}<h2>My posts</h2><p>Connect Temple to find posts from your address.</p><button class="btn primary" data-act="wallet">Connect Temple</button></div>`;
   return;
 }


 const why=q.trim()?'No results':board==='saved'?'No bookmarks yet':board==='mine'?'No posts yet':board==='hidden'?'No hidden threads':'No threads here yet';
 const emptyBoard=Boards.has(board);
 const hint=q.trim()?'Try another word or post number.':board==='saved'?'Tap the bookmark icon on any thread to save it.':emptyBoard?'Be the first to post here.':'Browse the boards or start a thread.';
 $('#results').innerHTML=`<div class="empty">${icon(q?'search':board==='saved'?'bookmark':'chat',32)}<h2>${why}</h2><p>${hint}</p><button class="btn" ${q?'data-act="clear"':emptyBoard?'data-act="new"':'data-board="b"'}>${q?'Clear search':emptyBoard?'New thread':'Back to /b'}</button></div>`;
 }
function chainTitle(id,tx){
 return 'On-chain · View post #'+id+(tx?' on TzKT':' on Tezos X Previewnet (RPC)');
}
function chainLink(p){
 if(!live)return '';
 const tx=store.links.transaction(p);
 const pending=tx?'':`data-chain="${p.id}" data-author="${esc(p.author)}"`;
 return `<a class="onchain" ${pending} href="${esc(store.chainUrl(p))}" target="_blank" rel="noopener noreferrer" ${tip(chainTitle(p.id,tx))}>${icon('block',15)}<span>On-chain</span></a>`;
}
function postData(p){
 return live?`<a class="postdata" href="${esc(store.recordUrl(p.id))}" target="_blank" rel="noopener noreferrer" ${tip('Post data · View post #'+p.id+' as JSON')}>${icon('data',16)}Post data</a>`:'';
}
// Не ждём индексатор при показе треда. Меняем только ссылки на уже показанные посты.
async function enhanceLinks(container,signal=controller.signal){
 if(!live)return;
 const anchors=Array.from(container.querySelectorAll('a[data-chain]'));
 if(!anchors.length)return;
 const posts=anchors.map(a=>({id:Number(a.dataset.chain),author:a.dataset.author}));
 await store.links.load(posts,signal);
 if(signal.aborted)return;
 anchors.forEach((a,i)=>{
   const tx=store.links.transaction(posts[i]);
   if(!tx||!a.isConnected)return;
   a.href=tx;
   a.title=chainTitle(posts[i].id,true);
   a.setAttribute('aria-label',a.title);
   delete a.dataset.chain;delete a.dataset.author;
 });
}
function gridItem(o){
  let latest=o.posts.at(-1)?.time||o.time, media=[o,...o.posts].filter(r=>r.img).length;
  return `<article class="card">
   <div class="thumb">${o.img?`<img src="${esc(o.img)}" alt="" loading="lazy">`:`<div class="noimg">${icon('chat',44)}<b>/${o.board}</b></div>`}${badge(o.board)}${chainLink(o)}</div>
   <div class="content">
    <h2><a href="#/t/${o.id}" data-open="${o.id}">${esc(tr(o.title))}</a></h2>
    <p>${esc(tr(o.body))}</p>

    <div class="meta"><span ${tip('Replies')}>${icon('chat',16)}${o.posts.length}</span><span ${tip('Images')}>${icon('image',16)}${media}</span><i></i>${age(latest)}
    ${hidden.has(o.id)?`<button class="iconbtn restore" data-hide="${o.id}" ${tip('Restore')}>${icon('eye')}</button>`:bookmark(o)}</div>
   </div></article>`
}

// Смена доски, запроса или режима отменяет незавершённое чтение.
let controller=new AbortController(), sentinel=null, page=null, searchTimer;
let expanded=new Set(), galleryTitle='';
const pageSize=()=>mode==='feed'?2:12;
function cancelReads(){
 clearTimeout(searchTimer);
 controller.abort();controller=new AbortController();
 sentinel?.disconnect();sentinel=null;page=null;
 return controller.signal;
}
function statusText(){return `<span class="loading" role="status">Loading threads…</span>`}
function loadError(action){
 return `<div class="page-error" role="alert">Unable to load threads. <button class="btn" data-act="${action}">Retry</button></div>`
}
function snapshot(){
 return {limit:page?.cursor||pageSize(),expanded:[...expanded],y:scrollY,q,mode,sort,board};
}
async function results(restore){
 const signal=cancelReads();
 const resultsBox=$('#results');
 const opts={board,term:q,en,marked,hidden,sort,boardName:bname};
 const count=$('#total');
 count.textContent='…';
 resultsBox.innerHTML=`<div class="pages">${statusText()}</div>`;
 try{
  const ids=await store.select(opts,signal);
  if(signal.aborted)return;
  updateMarkCount();count.textContent=ids.length;
  if(!ids.length){showEmpty();return}
  resultsBox.innerHTML=`<section class="topics ${mode}" aria-label="${esc(bname(board))}"></section><div class="pages" aria-live="polite"></div>`;
  page={signal,ids,cursor:0,busy:false,container:resultsBox.querySelector('.topics'),end:resultsBox.querySelector('.pages')};
  await appendPage(restore?.limit||pageSize());
  if(!signal.aborted&&restore&&page.cursor){
    if(restore.target){
      const post=$('#preview-'+restore.target);
      post?.scrollIntoView({block:'center'});post?.classList.add('lit');
    }else if(Number.isFinite(restore.y))window.scrollTo(0,restore.y);
  }
 }catch(err){
   if(!signal.aborted)resultsBox.innerHTML=loadError('retry');
 }
}
async function appendPage(limit=pageSize()){
 const p=page;
 if(!p||p.busy||p.signal.aborted||p.cursor>=p.ids.length)return;
 p.busy=true;
 sentinel?.disconnect();
 p.end.innerHTML=statusText();
 p.container.setAttribute('aria-busy','true');
 const ids=p.ids.slice(p.cursor,p.cursor+limit);
 try{
   const next=await Promise.all(ids.map(id=>store.getThread(id,p.signal)));
   if(p.signal.aborted||page!==p)return;
   p.container.insertAdjacentHTML('beforeend',next.map(o=>mode==='feed'?feedItem(o):gridItem(o)).join(''));
   enhanceLinks(p.container,p.signal);
   p.cursor+=next.length;
   const progress=`<span class="progress-num">${p.cursor} / ${p.ids.length}</span>`;
   if(p.cursor===p.ids.length){
     p.end.innerHTML=`<span class="complete">${icon('check',16)}All threads loaded${progress}</span> <button class="btn" data-act="top">Back to top</button>`;
   }else{
     p.end.innerHTML=`<button class="btn" data-act="more">Load more${progress}</button>`;
     if('IntersectionObserver' in window){
       sentinel=new IntersectionObserver(entries=>{
          if(page===p&&entries.some(e=>e.isIntersecting))appendPage();
       },{rootMargin:'0px 0px 200px 0px'});
       sentinel.observe(p.end);
     }
   }
 }catch(err){
   if(!p.signal.aborted)p.end.innerHTML=loadError('more');
 }finally{
   p.container.setAttribute('aria-busy','false');p.busy=false;
 }
}
function authorName(p){
 if(!live||!p.author)return esc(p.name||'Anonymous');
 return `<a class="author" href="${ZC.explorer}${encodeURIComponent(p.author)}" target="_blank" rel="noopener noreferrer" ${tip(p.author)}>${esc(p.name)}</a>`;
}
function feedItem(o){
 const ps=[o,...o.posts],photos=ps.filter(p=>p.img);
 const open=expanded.has(o.id),last=open?o.posts:o.posts.slice(-2);
 const photo=(p,cls)=>`<button class="${cls}" data-photo="${photos.indexOf(p)}" ${tip('Open image')}><img loading="lazy" src="${esc(p.img)}" alt="${esc(tr(o.title))}"></button>`;
 const author=p=>`<strong>${authorName(p)}</strong>${p.op?'<em>OP</em>':''}${p.local?`<em>you</em>`:''}${p.sage?'<em>sage</em>':''}${age(p.time)}`;
 const link=(p,inside)=>`<a href="#/t/${o.id}${p===o?'':'/'+p.id}" data-open="${o.id}" data-anchor="${p===o?'':p.id}">${inside}</a>`;
 const ptr=id=>`<button class="ref" data-peek="${id}">&gt;&gt;${id}</button>`;
 const msg=p=>esc(tr(p.body)).replace(/&gt;&gt;(\d+)/g,(s,n)=>ps.some(v=>v.id===+n)?ptr(n):s);
 const preview=p=>`<div id="preview-${p.id}" class="preview">
   ${p.img?photo(p,'preview-image'):''}
   <div class="preview-content"><div class="postinfo">${author(p)}${link(p,num(p.id))}${chainLink(p)}
     <button class="reply-short" data-respond="${p.id}" ${tip('Quote and reply')}>${icon('quote',16)}</button>
   </div><p>${p.quote?ptr(p.quote)+' ':''}${msg(p)}</p></div></div>`;
 return `<article class="entry" data-topic="${o.id}" id="entry-${o.id}">
 <div class="entry-main">
  ${o.img?photo(o,'entry-image'):''}
  <div class="entry-body">
    <div class="postinfo">${badge(o.board,true)}${author(o)}${link(o,num(o.id))}<div class="feedtools">${chainLink(o)}
     <button class="iconbtn" data-hide="${o.id}" ${tip(hidden.has(o.id)?'Restore':'Hide thread')}>${icon(hidden.has(o.id)?'eye':'hide',17)}</button>
     ${bookmark(o)}</div></div>
    <h2>${link(o,esc(tr(o.title)))}</h2>
    <p>${msg(o)}</p>
    <div class="entry-actions">
      <span class="stats" ${tip('Replies')}>${icon('chat',16)}${o.posts.length}</span>
      ${photos.length?`<button class="stats" data-photo="0" ${tip('Gallery')}>${icon('image',17)}${photos.length}</button>`:''}
      ${link(o,'Open thread')}
      <button class="btn action-reply" data-respond="0">${icon('chat',16)}Reply</button>
    </div>
  </div>
 </div>
 ${last.length?`<section class="entry-replies">
  ${o.posts.length>2?`<button class="expand" data-expand="${o.id}" aria-expanded="${open}">${icon('down',15)}${open?'Collapse replies':'Show all replies'+' ('+o.posts.length+')'}</button>`:''}
  ${last.map(preview).join('')}
 </section>`:''}
 </article>`;
}
function updateEntry(o){
 const node=$('#entry-'+o.id);
 if(node){node.outerHTML=feedItem(o);enhanceLinks($('#entry-'+o.id))}
}
function revealPost(o,id){
 if(id!==o.id&&!$('#preview-'+id)){expanded.add(o.id);updateEntry(o)}
 const el=$(id===o.id?'#entry-'+id:'#preview-'+id);
 el?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 if(el){el.classList.remove('lit');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('lit')))}
}


function threadView(o){
 const ps=[o,...o.posts];images=ps.filter(p=>p.img);
 $('#main').innerHTML=`<div class="threadbar">
 <button class="btn" data-act="back">${icon('prev',16)}Back</button>
 <button data-board="${o.board}">${badge(o.board)}${bname(o.board)}</button>
 <div class="spacer"></div>
 <button class="iconbtn" data-hide="${o.id}" ${tip(hidden.has(o.id)?'Restore':'Hide thread')}>${icon(hidden.has(o.id)?'eye':'hide',19)}</button>
 ${bookmark(o)}
 <button class="btn primary" data-act="reply">${icon('chat',17)}Reply</button>
 </div>
 <section class="posts">
 ${ps.map((p,i)=>{
 const quote=ps.find(x=>x.id===p.quote),refs=ps.filter(x=>x.quote===p.id);
 return `${i===1?`<h2 class="replytitle">Replies <span class="count">${o.posts.length}</span></h2>`:''}
 <article id="p${p.id}" class="post ${i?'':'op'}">
 ${p.img?`<button class="picture" data-zoom="${images.indexOf(p)}" ${tip('Open image')}><img src="${esc(p.img)}" alt="${esc(tr(o.title))}"></button>`:''}
 <div class="postbody">
 <div class="postinfo"><strong>${authorName(p)}</strong>${p.op?'<em>OP</em>':''}${p.local?`<em>you</em>`:''}${p.sage?'<em>sage</em>':''}<time>${fmt(p.time)}</time><button data-quote="${p.id}" ${tip('Quote')}>${num(p.id)}</button>${chainLink(p)}</div>
 ${i?'':`<h1>${esc(tr(o.title))}</h1>`}
 ${quote?`<button class="quoted" data-jump="${quote.id}"><code>&gt;&gt;${quote.id}</code> ${esc(tr(quote.body)||'Image')}</button>`:''}
 ${p.body?`<p>${esc(tr(p.body)).replace(/&gt;&gt;(\d+)/g,(s,n)=>ps.some(v=>v.id===+n)?`<button class="ref" data-jump="${n}">${s}</button>`:s)}</p>`:''}
 <div class="postlinks"><button data-quote="${p.id}">${icon('chat',16)}Reply</button>
 <button data-copy="${p.id}" ${tip('Copy link')}>${icon('link',16)}</button>
 ${refs.map(x=>`<button class="ref" data-jump="${x.id}">&gt;&gt;${x.id}</button>`).join('')}${postData(p)}</div>
 </div></article>`
 }).join('')}
 </section>
 <div class="threadend"><button class="btn" data-act="back">Back to threads</button><button class="btn primary" data-act="reply">${icon('chat',17)}Reply</button></div>`;
 enhanceLinks($('#main'));
}
function jump(n){
 const node=$('#p'+n);if(!node)return;
 node.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 node.classList.remove('lit');requestAnimationFrame(()=>requestAnimationFrame(()=>node.classList.add('lit')));
}
let backState=null;
function render(state){
 closeMenu();titlebar();
 if(thread){galleryTitle=thread.title;threadView(thread)}else catalog(state);
}
async function route(){
 const parts=currentPath().slice(2).split('/');
 const signal=cancelReads();
 closeMenu();
 const id=parts[0]==='t'?+parts[1]:0;
 if(id){
   try{
    if(!store.peek(id))$('#main').innerHTML=`<div class="pages">${statusText()}</div>`;
    const topic=await store.getThread(id,signal,true);
    if(signal.aborted)return;
    thread=topic;board=topic.board;spot=+parts[2];
    render();window.scrollTo(0,0);
    if(spot)requestAnimationFrame(()=>jump(spot));
   }catch(error){
    if(signal.aborted)return;
    if(error.message==='Board unavailable'){
      history.replaceState(null,'',urlFor(homePath));
      backPath='';backState=null;route();note('This board is no longer available.');return;
    }
    thread=null;titlebar();
    $('#main').innerHTML=`<section class="empty">${loadError('retry-route')}<button class="btn" data-act="back">Back</button></section>`;
   }
   return;
 }
 thread=null;
 board=Object.hasOwn(labels,parts[0])?parts[0]:Boards.resolve(parts[0]);
 const path='#/'+board;
 if(urlFor(path)!==location.pathname+location.search+location.hash)history.replaceState(null,'',urlFor(path));
 const state=backPath===path?backState:null;
 backState=null;backPath='';
 q=state?.q||'';expanded=new Set(state?.expanded||[]);
 mode=state?.mode||get('layout:'+board,Boards.has(board)?'feed':get('mode','grid')==='list'?'feed':'grid');
 sort=state?.sort||get('sort','bump');
 render(state);
 if(!state)window.scrollTo(0,0);
}
function go(path){
 const url=urlFor(path);
 if(location.pathname+location.search+location.hash!==url)history.pushState(null,'',url);
 navigate();
}
function gotoBoard(k){q='';backPath='';backState=null;go('#/'+k)}
function openTopic(n,anchor){
 backPath='#/'+board;backState=snapshot();
 go('#/t/'+n+(anchor?'/'+anchor:''));
}

function closeMenu(){
 if(!menu)return;
 menu.remove();menu=null;document.querySelectorAll('[aria-expanded="true"]').forEach(x=>x.setAttribute('aria-expanded','false'));
}
function showMenu(button){
 const k=button.dataset.menu;
 if(menu?.id==='drop-'+k){closeMenu();return}
 closeMenu();
 menu=document.createElement('div');menu.id='drop-'+k;menu.className='popover';
 const item=(key,value,on,txt)=>`<button data-${key}="${value}">${txt}${on?icon('check',16):''}</button>`;
 if(k==='boards'){
   const keys=[...Boards.keys,'mine','hidden'];
   menu.innerHTML=keys.map(b=>item('board',b,board===b&&!thread,(Boards.has(b)?badge(b):icon(({hidden:'hide',mine:'chat'})[b]))+bname(b))).join('')+`<button data-act="about">${icon('info')}About</button>`;
 }else if(k==='sort')menu.innerHTML=Object.entries(sortText()).map(([key,label])=>item('sort',key,sort===key,label)).join('');
 button.setAttribute('aria-expanded','true');document.body.append(menu);
 let r=button.getBoundingClientRect();
 menu.style.left=Math.max(9,Math.min(innerWidth-menu.offsetWidth-9,k==='boards'?r.left-10:r.right-menu.offsetWidth))+'px';
 menu.style.top=r.bottom+8+'px';menu.style.maxHeight=(innerHeight-r.bottom-20)+'px';
 menu.querySelector('button').focus({preventScroll:true});
}
const modal=$('#modal'),lightbox=$('#lightbox');
const closeBtn=()=>`<button type="button" class="iconbtn x" data-act="dismiss" ${tip('Close')}>${icon('close',22)}</button>`;
function popup(title,body,cls=''){
 closeMenu();modal.className=cls;modal.innerHTML=`<div class="pophead"><h2 id="modalTitle">${title}</h2>${closeBtn()}</div>${body}`;
 modal.setAttribute('aria-labelledby','modalTitle');if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function openPhoto(k){
 idx=(k+images.length)%images.length;
 const p=images[idx],many=images.length>1;
 lightbox.innerHTML=`<div class="lbbar"><span>${num(p.id)} · ${idx+1} / ${images.length}</span>${chainLink(p)}${closeBtn()}</div>
 <div class="mediaframe">${many?`<button class="iconbtn prev" data-zoom="${idx-1}" ${tip('Previous')}>${icon('prev',28)}</button>`:''}
 <img src="${esc(p.img)}" alt="${esc(tr(galleryTitle))}">
 ${many?`<button class="iconbtn next" data-zoom="${idx+1}" ${tip('Next')}>${icon('next',28)}</button>`:''}</div>`;
 enhanceLinks(lightbox);
 lightbox.setAttribute('aria-label','Image');if(!lightbox.open)lightbox.showModal();
}
async function smallImage(file){
 if(!file||!['image/png','image/webp','image/jpeg'].includes(file.type))throw Error('Choose a PNG, JPEG or WebP.');
 if(file.size>8*1024*1024)throw Error('The file exceeds 8 MB.');
 const bmp=await createImageBitmap(file).catch(()=>null);
 if(!bmp)throw Error('Cannot read image.');
 const c=document.createElement('canvas');
 try{
  for(let size=live?1100:1440;size>=100;size=Math.floor(size*.78)){
   const scale=Math.min(1,size/Math.max(bmp.width,bmp.height));
   c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));
   c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
   for(const quality of [.89,.75,.6]){
     const url=c.toDataURL('image/webp',quality);
     if(!live)return url;
     if(!url.startsWith('data:image/webp;base64,'))throw Error('This browser cannot encode WebP. Try Chrome or Firefox.');
     if(ZC.imageBytes(url).length<=20000)return url;
   }
  }
  throw Error('Unable to fit this image into 20 KB. Try a smaller one.');
 }finally{bmp.close()}
}
function compose(quote=0,o=thread){
 if(live&&ZC.busy)return note('Waiting for confirmation…');
 if(live&&ZC.pending())return pendingPanel();

 const k=o?o.id:'new_'+board,draft=drafts[k]??={};
 if(quote)draft.quote=quote;
 const target=o&&[o,...o.posts].find(p=>p.id===draft.quote);
 const b=draft.board||(Boards.has(board)?board:Boards.home);
 popup(o?'Reply to thread':'New thread',`<form id="compose">
 ${o?`<div class="context">${badge(o.board)} <strong>${esc(tr(o.title))}</strong></div>`:`<label>Board<div class="select"><select name="board">${Boards.keys.map(a=>`<option value="${a}" ${a===b?'selected':''}>/${a}　${bname(a)}</option>`).join('')}</select>${icon('down')}</div></label>
 <label>Title${live?'<span id="titlecount"></span>':''}<input name="title" maxlength="180" placeholder="What’s the topic?" value="${esc(draft.title||'')}" autofocus></label>`}
 ${target?`<div class="quoteBar"><span>&gt;&gt;${target.id}　${esc(tr(target.body))}</span><button type="button" class="iconbtn" id="unquote" ${tip('Remove quote')}>${icon('close')}</button></div>`:''}
 <label>Message<span id="charcount"></span><textarea rows="4" name="body" maxlength="2048" placeholder="${o?'Write a reply…':'Start the discussion…'}" ${o?'autofocus':''}>${esc(draft.body||'')}</textarea></label>
 <input type="file" id="file" hidden accept="image/jpeg,image/png,image/webp">
 <div id="drop"></div>
 <div class="profileline">${icon('wallet',16)}${live?ZC.short(ZC.account)||'Temple Wallet':esc(name||'Anonymous')}${o?`<label class="sage"><input type="checkbox" name="sage" ${draft.sage?'checked':''}>Do not bump (sage)</label>`:''}</div>
 ${live?'<p class="public-note">Your address, message and image will be public. Posts cannot be edited or deleted. Fees are paid in test tez.</p>':''}
 <p class="err" role="alert"></p><div id="txStatus" role="status"></div>
 <div class="formfoot"><small>${live?targetNetwork.name:'Demo · saved in this browser'}</small>
 <button class="btn primary" type="submit">${live&&!ZC.account?'Connect Temple':o?'Reply':'Create thread'}</button></div>
 </form>`,'composer');
 const form=$('#compose'),f=form.elements,err=$('.err'),drop=$('#drop'),send=form.querySelector('button[type="submit"]');
 function keep(){draft.body=f.body.value;if(!o){draft.title=f.title.value;draft.board=f.board.value}else draft.sage=f.sage.checked;
 if(live&&!o)byteLabel('#titlecount',draft.title,180);
 if(live)byteLabel('#charcount',draft.body,2048);else $('#charcount').textContent=draft.body.length+' / 2048';err.textContent=''}
 form.oninput=keep;keep();
 if(target)$('#unquote').onclick=()=>{draft.quote=0;$('.quoteBar').remove()};
 function paint(){
  drop.innerHTML=draft.img?`<div class="upload"><img src="${esc(draft.img)}" alt=""><span>${esc(draft.fileName)}${live?`<small>WebP · ${ZC.imageBytes(draft.img).length.toLocaleString("en-US")} bytes</small>`:""}</span><button type="button" class="iconbtn" ${tip('Remove')}>${icon('close')}</button></div>`:`<button type="button" class="drop">${icon('image',23)}<span>Add an image<small>JPG, PNG, WebP · up to 8 MB${live?' · compressed to 20 KB':''}</small></span></button>`;
  drop.querySelector('button').onclick=()=>{if(draft.img){draft.img='';paint()}else $('#file').click()};
 }
 async function fileRead(file){if(send.disabled)return;send.disabled=true;err.textContent='';try{draft.img=await smallImage(file);draft.fileName=file.name;paint()}catch(e){err.textContent=e.message}finally{send.disabled=false;f.file.value=''}}
 paint();$('#file').onchange=e=>{if(e.target.files[0])fileRead(e.target.files[0])};
 form.ondragover=e=>{e.preventDefault();drop.classList.add('drag')};
 form.ondragleave=()=>drop.classList.remove('drag');
 form.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');if(e.dataTransfer.files[0])fileRead(e.dataTransfer.files[0])};
 form.onpaste=e=>{if(e.clipboardData?.files[0])fileRead(e.clipboardData.files[0])};
 form.onsubmit=async e=>{
  e.preventDefault();if(send.disabled)return;
  keep();
  if(live&&!ZC.account){
    send.disabled=true;send.textContent='Connecting…';
    try{
     await ZC.connect();titlebar();if(modal.contains(form))compose(0,o);
    }catch(error){showWalletError(err,error)}
    finally{send.disabled=false;send.textContent='Connect Temple'}
    return;
  }
  if(!o&&!draft.title.trim()){err.textContent='Enter a title.';return}
  if(!draft.body.trim()&&!draft.img){err.textContent='Add text or an image.';return}
  if(live&&(!o&&ZC.bytes(draft.title).length>180||ZC.bytes(draft.body).length>2048)){err.textContent='Shorten the highlighted field before posting.';return}
  const post={local:true,name,body:draft.body.trim(),img:draft.img||'',time:Date.now(),op:!o||!!o.local,...(o?{parent:o.id,quote:draft.quote||0,sage:draft.sage}:{title:draft.title.trim(),board:draft.board})};
  const status=$('#txStatus'),controls=[...form.elements];
  controls.forEach(x=>x.disabled=true);
  try{post.id=await store.insert(post,(msg,hash)=>{status.innerHTML=esc(msg)+(hash?' '+txLink(hash):'')})}
  catch(e){
    controls.forEach(x=>x.disabled=false);
    if(live){
      titlebar();
      if(ZC.pending()){if(modal.contains(form))pendingPanel();else note('Check the pending operation in Temple.');return}
      status.replaceChildren();showWalletError(err,e);
      if(!ZC.account)send.textContent='Connect Temple';
    }else err.textContent='Cannot save. Check that browser storage is enabled.';
    return;
  }
  delete drafts[k];
  if(!modal.contains(form)||!modal.open){note(live?'Confirmed on Previewnet':'Saved locally');if(!thread)results(snapshot());return}
  modal.close();note(live?'Confirmed on Previewnet':'Saved in this browser');
  if(o&&!thread){
    const state=snapshot();
    await results({...state,target:post.id});
   }else if(o)go('#/t/'+o.id+'/'+post.id);
   else {q='';openTopic(post.id)}
 };
}



function toggle(set,key,n){
 if(set.has(n))set.delete(n);else set.add(n);
 save(pref(key),[...set]);return set.has(n)
}
async function copyLink(id){
 const url=location.href.split('#')[0]+'#/t/'+thread.id+'/'+id;
 try{await navigator.clipboard.writeText(url);note('Link copied')}
 catch{popup('Link to post',`<div class="details"><input aria-label="URL" type="text" readonly value="${esc(url)}"></div>`);modal.querySelector('input').select()}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!el){if(e.target===lightbox)lightbox.close();if(e.target===modal&&e.clientX*e.clientY>0){const {left,top,right,bottom}=modal.getBoundingClientRect();if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)modal.close()}closeMenu();return}
 const d=el.dataset;
 if(d.menu){showMenu(el);return}
 closeMenu();
 if(el.matches('.brand,a[data-board]')){
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(el.matches('.brand')){gotoBoard(Boards.home);return}
 }
 if(d.board){if(modal.open)modal.close();gotoBoard(d.board);return}
 if(d.sort){sort=d.sort;save('sort',sort);catalog();return}
 if(d.mode){mode=d.mode;save('layout:'+board,mode);catalog();return}
 const feedEl=el.closest('[data-topic]');
 if(feedEl){
   const o=store.peek(+feedEl.dataset.topic);
   if(d.photo!==undefined){images=[o,...o.posts].filter(p=>p.img);galleryTitle=o.title;openPhoto(+d.photo);return}
   if(d.respond!==undefined){compose(+d.respond,o);return}
   if(d.expand){if(expanded.has(o.id))expanded.delete(o.id);else expanded.add(o.id);updateEntry(o);return}
   if(d.peek){revealPost(o,+d.peek);return}
 }
 if(d.open){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();openTopic(+d.open,d.anchor);return}
 if(d.zoom!==undefined){openPhoto(+d.zoom);return}
 if(d.quote){compose(+d.quote);return}
 if(d.jump){jump(+d.jump);return}
 if(d.copy){copyLink(+d.copy);return}
 if(d.save){
  const on=toggle(marked,'marked',+d.save);
  note(on?'Bookmarked':'Bookmark removed');
  titlebar();if(board==='saved'&&!thread)results(snapshot());else el.outerHTML=bookmark({id:+d.save});return;
 }
 if(d.hide){
  const on=toggle(hidden,'hidden',+d.hide);
  note(on?'Thread hidden. See Boards → Hidden.':'Thread restored');
  if(thread)go(backPath||('#/'+thread.board));else results(snapshot());return;
 }
 switch(d.act){
  case 'more':appendPage();break;
  case 'retry':results();break;
  case 'retry-route':route();break;
  case 'top':window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});break;
  case 'clear':q='';$('#search').value='';results();break;
  case 'about':info(d.act);break; case 'network':networkPanel();break;
  case 'wallet':wallet();break;
  case 'disconnect':ZC.logout();modal.close();rerenderAccount();note('Disconnected from ZEROCHAN');break;
  case 'status':pendingPanel();break;
  case 'reload':store.refresh?.();modal.close();route();break;
  case 'new':case 'reply':compose();break;
  case 'dismiss':(lightbox.open?lightbox:modal).close();break;
  case 'back':go(backPath||(thread?'#/'+thread.board:homePath));break;
 }
});
document.addEventListener('keydown',e=>{
 if(lightbox.open){
   if(e.key==='ArrowRight')openPhoto(idx+1);
   if(e.key==='ArrowLeft')openPhoto(idx-1);
   return
 }
 if(modal.open)return;
 if(e.key==='Escape'){if(menu){const target=$('[aria-expanded="true"]');closeMenu();target?.focus()}else if(thread){go(backPath||(thread?'#/'+thread.board:homePath))}else if(q){q='';$('#search').value='';results()}}
 if(e.key==='/'&&$('#search')&&!thread&&!e.ctrlKey&&!e.metaKey&&document.activeElement!==$('#search')){e.preventDefault();closeMenu();$('#search').focus()}
});
let finger=0;
lightbox.addEventListener('touchstart',e=>finger=e.touches[0].clientX,{passive:true});
lightbox.addEventListener('touchend',e=>{const delta=finger-e.changedTouches[0].clientX;if(Math.abs(delta)>50)openPhoto(idx+Math.sign(delta))},{passive:true});
window.addEventListener('resize',closeMenu);
window.addEventListener('scroll',closeMenu,{passive:true});
function navigate(){
 if(modal.open)modal.close();
 if(lightbox.open)lightbox.close();
 route();
}
window.addEventListener('popstate',navigate);
history.scrollRestoration='manual';
setInterval(()=>document.querySelectorAll('time[data-ms]').forEach(x=>x.outerHTML=age(+x.dataset.ms)),60000);
titlebar();
$('#main').innerHTML=`<div class="pages">${statusText()}</div>`;

function byteLabel(sel,s,limit){
 const el=$(sel),n=ZC.bytes(s).length;
 el.textContent=n+' / '+limit+' bytes';el.classList.toggle('over',n>limit);
}
const external=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const txLink=hash=>external(ZC.explorer+hash,'View operation');
const funds=()=>`<details class="funds"><summary>How to get test tez</summary>
 <p>Open the ${external(targetNetwork.faucet,'Previewnet faucet')} and find the <b>Michelson</b> section. Paste the public address of your Temple test account, complete the verification and request test XTZ.</p>
 <p>Use the same account on Tezos X Previewnet. You can check its balance by opening your wallet here again.</p></details>`;
function showWalletError(el,e){
 el.innerHTML=esc(ZC.friendly(e));
 if(String(e?.message).includes('extension not detected'))el.innerHTML+=' '+external('https://templewallet.com/','Get Temple');
 else if(/balance|test tez|insufficient/i.test(el.textContent))el.innerHTML+=funds();
}
function rerenderAccount(){
 titlebar();store.refresh?.();
 if(thread)route();else results(snapshot());
}
function info(){
 popup('About ZEROCHAN',`<div class="details">
 <div class="minihero"><img src="assets/logo.svg" alt="ZEROCHAN"></div>
 <h3>An imageboard on Tezos X</h3>
 <p>Share art, code and internet culture. Open a board, start a thread or click a post number to quote it. Choose <b>Do not bump</b> to reply without moving the thread up.</p>
 <p>${live?'Read without a wallet. To publish, use Temple on Tezos X Previewnet. The post, compressed image and wallet address are public and cannot be changed through the contract. The test network can reset.':'Demo posts stay in this browser. You can try the interface here without connecting a wallet.'}</p>
 ${live?'<p>Use <b>On-chain</b> to see a post’s publication in TzKT. While the explorer catches up, the link opens the raw record on a Previewnet node. Inside a thread, <b>Post data</b> shows the stored fields as JSON.</p>':''}
 <p>Bookmarks and hidden threads stay in this browser.</p>
 <div class="actions"><button class="btn" data-act="network">Network details</button>
 <a href="${live?'?demo=1#/b':'./#/b'}">${live?'Open local demo':'Open testnet'} →</a></div></div>`);
}
function networkPanel(){
 const net=targetNetwork,address=ZC.defaultContract;
 popup('Network and contract',`<div class="details">
 <div class="demoline">${icon('boards',24)}<div><b>${net.name}</b><p>Michelson · <code>${net.chain}</code></p></div></div>
 ${live?'':'<p>Local demo. No transactions are sent in this mode.</p>'}
 <div class="rpc-heading"><h3>Temple RPC</h3><button class="iconbtn" id="copyRpc" ${tip('Copy RPC URL')}>${icon('copy',16)}</button></div>
 <p class="kt"><code id="rpcUrl">${esc(net.rpc)}</code></p>
 <h3>ZEROCHAN contract</h3>
 <p class="kt">${external(ZC.explorer+address,address)}</p>
 <div class="actions"><a href="contract/zerochan-contract.zip?v=0.4" download>Contract &amp; tests ↓</a>${external(net.faucet,'Get test XTZ')}</div>
 ${funds()}
 <div id="probeStatus" role="status"></div>
 <div class="actions"><button class="btn" id="probe">${icon('bolt',16)}Check network</button>
 ${live?'<button class="btn" data-act="reload">Refresh board</button>':'<a href="./">Open testnet →</a>'}</div>
 ${live&&ZC.pending()?'<button class="btn" data-act="status">Check pending operation</button>':''}
 </div>`);
 const probe=$('#probe'), out=$('#probeStatus'),rpcUrl=$('#rpcUrl');
 $('#copyRpc').onclick=async()=>{
   try{await navigator.clipboard.writeText(net.rpc);out.textContent='RPC URL copied.'}
   catch{window.getSelection()?.selectAllChildren(rpcUrl);out.textContent='Copy the selected RPC URL.'}
 };
 probe.onclick=async()=>{
   probe.disabled=true;out.textContent='Checking chain ID and contract…';
   try {
    const state=await ZC.verify(address);
    const threads=state.counts.all||0,posts=state.next-1;
    out.textContent=`Contract verified · On-chain total · ${threads} thread${threads===1?'':'s'} · ${posts} post${posts===1?'':'s'}`;
   }catch(e){out.textContent=ZC.friendly(e)}
   finally{probe.disabled=false}
 };
}
async function wallet(force=false){
 if(!live)return networkPanel();
 if(ZC.busy)return note('Waiting for confirmation…');
 if(ZC.pending())return pendingPanel();
 if(!ZC.account||force){
    popup('Connect Temple',`<div class="details"><div class="demoline">${icon('wallet',24)}<div><b>${targetNetwork.name}</b><p>Michelson · Testnet</p></div></div>
     <p id="walletMsg" role="status">Select your Tezos test account in Temple and approve the connection. Connecting does not publish a post.</p>
     <div id="walletActions"></div>${funds()}</div>`);
    const msg=$('#walletMsg'),area=$('#walletActions');
    try{
       await ZC.connect();rerenderAccount();
       if(modal.open&&modal.contains(msg)){modal.close();note('Temple connected · '+ZC.short(ZC.account))}
    }catch(error){
       showWalletError(msg,error);area.innerHTML='<button class="btn primary" data-act="wallet">Try again</button>';titlebar();
    }
    return;
 }
 const current=ZC.account;
 popup('Temple Wallet',`<div class="details"><div class="demoline">${icon('wallet',24)}<div><b>${targetNetwork.name}</b><p id="balance">Checking balance…</p></div></div>
 <p class="kt">${external(ZC.explorer+current,current)}</p>
 <div class="actions">${external(targetNetwork.faucet,'Get test XTZ')}</div>${funds()}
 <p>Disconnecting clears the local session. You can revoke access in Temple.</p>
 <div class="actions"><button class="btn" data-act="disconnect">Disconnect</button><button class="btn" id="changeWallet">Switch account</button><button class="btn primary" data-board="mine">My posts</button></div></div>`);
 const balance=$('#balance');$('#changeWallet').onclick=()=>wallet(true);
 try{
   const n=await ZC.context('contracts/'+current+'/balance');
   balance.textContent=(Number(n)/1e6).toLocaleString('en-US',{maximumFractionDigits:6})+' test XTZ';
 }catch{balance.textContent='Balance unavailable'}
}
async function pendingPanel(){
 if(ZC.busy)return note('Waiting for confirmation…');
 const p=ZC.pending();if(!p)return;
 popup('Operation status',`<div class="details">
 <p>${txLink(p.hash)} · ${ZC.short(p.account)}</p>
 <p id="receipt" role="status">Checking confirmation on Previewnet…</p>
 <div class="actions"><button class="btn primary" data-act="status" disabled id="again">Check again</button>
 <button class="btn" id="forget" disabled>Stop tracking</button></div></div>`);
 const out=$('#receipt'),again=$('#again'),remove=$('#forget');
 remove.onclick=()=>{
  if(confirm('This does not cancel the transaction. Check its status in TzKT before posting again. Stop tracking?')){
   ZC.forget();modal.close();titlebar();
  }
 };
 try{
   const result=await ZC.waitFor(p,2);
   if(ZC.pending()?.hash!==p.hash)return;
   ZC.forget();store.refresh();titlebar();
   if(modal.open&&modal.contains(out)){modal.close();go('#/t/'+result.root+'/'+result.id)}
   note('Confirmed on Previewnet');
 }catch(e){
   out.textContent=ZC.friendly(e);
   if(ZC.pending())again.disabled=remove.disabled=false;
   else{again.parentElement.innerHTML='<button class="btn" data-act="dismiss">Close</button>';titlebar()}
 }
}
if(live){
 ZC.connect(true).then(account=>{if(account)rerenderAccount()}).catch(()=>{});
 route();
 if(ZC.pending())pendingPanel();
}else store.init().catch(()=>note('Local storage unavailable. Close older tabs and reload.')).finally(route);
