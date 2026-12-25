// Сборка демоданных. Ссылки на старые треды и ответы сохраняются.
const fs=require('node:fs');
const seeds=require('./original.cjs').concat(require('./extra.json'));
const authors={1:[4,7],2:[3,6],3:[2,6,8],4:[3,6]};
const ages=[2,5,8,12,16,24,33,45,57,79,105,143,194,225,279,463];
const index=[],search={};
const file=asset=>asset?'assets/'+asset+'.webp':'';
for(const [nr,board,asset,title,body,replies] of seeds){
 const id=15350-nr*100,age=ages[nr-1]??(480+(nr-16)*52);
 const first=age+nr%3*20+4+replies.length*4;
 const posts=replies.map(([ru,eng,ref,img],i)=>({id:id+i+1,body:[ru,eng],quote:ref?id+ref:null,img:file(img),op:authors[nr]?.includes(i+1)||false,time:age+(replies.length-i-1)*3}));
 const topic={id,board,title,body,img:file(asset),op:true,posts};
 const all=[topic,...posts];
 for(const p of all)if(p.img&&!fs.existsSync('dist/'+p.img))throw Error(p.img);
 search[id]=[0,1].map(lang=>[title[lang],...all.flatMap(p=>[p.id,p.body[lang]])].join('\n').toLowerCase());
 index.push([id,board,age,first,posts.length]);
 fs.writeFileSync('dist/data/'+id+'.json',JSON.stringify(topic));
}
fs.writeFileSync('dist/index-data.js','const demoIndex='+JSON.stringify(index)+';\n');
fs.writeFileSync('dist/data/search.json',JSON.stringify(search));
