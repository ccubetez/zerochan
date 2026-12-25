"use strict";
// Публичные адреса досок и ключи уже развёрнутого контракта.
const Boards=(()=>{
  const definitions=[
    ['b',     'b',    'Random', '#ace678'],
    ['art',   'art',  'Art',    '#ff927d'],
    ['photo', 'photo','Photo',  '#ffd180'],
    ['code',  'dev',  'Code',   '#5cddc7'],
    ['Tezos', 'tez',  'Tezos',  '#79acff']
  ];
  const bySlug=new Map(definitions.map(([slug,key,label,color])=>[slug,{key,label,color}]));
  const byKey=new Map(definitions.map(([slug,key])=>[key,slug]));
  const aliases=new Map(definitions.flatMap(([slug,key])=>[[slug.toLowerCase(),slug],[key,slug]]));
  const keys=Object.freeze([...bySlug.keys()]),home=keys[0];
  return Object.freeze({
    home,keys,
    has:slug=>bySlug.has(slug),
    label:slug=>bySlug.get(slug)?.label,
    color:slug=>bySlug.get(slug)?.color,
    resolve:name=>aliases.get(String(name).toLowerCase())||home,
    fromStorage:key=>byKey.get(key)??null,
    toStorage(slug){
      if(!bySlug.has(slug))throw Error('Unknown board.');
      return bySlug.get(slug).key;
    }
  });
})();
