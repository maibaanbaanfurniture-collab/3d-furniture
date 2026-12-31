// The pattern of the fronts, chosen for the doors and for the drawers by themselves or for a single one: v.fr={door:'frame',
// drawer:'flute','door:1':'glass'}; and the set of legs of a chair, a table, a sofa or a cabinet: v.mk.l.
const frontKinds=[['flat','เรียบ'],['groove','เซาะร่องตั้ง'],['line','เซาะร่องนอน'],['frame','กรอบบาน'],['raised','ลูกฟัก'],['flute','ลอนถี่'],['rib','ลอนห่าง'],['slat','เกล็ดไม้'],['cane','หวายสาน'],['glass','กระจกใส'],['grid','กระจกช่อง']]
const frontArt={flat:'',groove:'M9 4v16M12.500 4v16M16 4v16',line:'M5 8h14M5 12h14M5 16h14',frame:'M8 7h8v10H8z',raised:'M8 7h8v10H8zM10 9.500h4v5h-4z',flute:'M7 4v16M9 4v16M11 4v16M13 4v16M15 4v16M17 4v16',rib:'M8.500 4v16M12 4v16M15.500 4v16',slat:'M8 7h8v10H8zM8 9h8M8 11h8M8 13h8M8 15h8',cane:'M8 7h8v10H8zM8 10l3-3M8 13.500l6-6.500M8 17l8-9M11 17l5-5.500M14.500 17l1.500-1.700M8 14l3 3M8 10l6 7M10 7l6 7.500M13 7l3 3.500',glass:'M8 7h8v10H8zM9.500 13l4-4.500',grid:'M8 7h8v10H8zM12 7v10M8 10.300h8M8 13.700h8'}
const frontFor=t=>t==='drawer'?frontKinds.filter(k=>!/^(glass|grid|cane)$/.test(k[0])):frontKinds,frontOf=(v,k)=>v.fr?.[k]||v.fr?.[k.split(':')[0]]
const frontRate=k=>k&&k!=='flat'&&frontKinds.some(f=>f[0]===k)?rate('front.'+k):0,frontCost=v=>v.fr?[...leafBase(leafList(v))].reduce((n,[k,q])=>n+(q.slant||isGone(v,k)?0:frontRate(frontOf(v,k))),0):0
// the same list with the chosen fronts in the place of the old ones; every part keeps its number in the list
const facedBooks=new Map(),facedIds=new WeakMap();let facedNo=0,nothingGeo=null
function faced(v,list){
 if(!v.fr||!Object.keys(v.fr).length)return list;if(!facedIds.has(list))facedIds.set(list,++facedNo);let S=sizeOf(v),key=facedIds.get(list)+JSON.stringify([v.fr,S]),old=facedBooks.get(key);if(old){facedBooks.delete(key);facedBooks.set(key,old);return old}
 let out=[...list],extra=[];nothingGeo??=(()=>{let g=new T.BufferGeometry();for(let [k,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute([],n));g.setIndex([]);return g})()
 for(let [k,q] of leafBase(list)){
  let style=frontOf(v,k);if(!style||q.slant)continue;let mine=list.map((m,i)=>[m,i]).filter(([m])=>leafKeyOf(m.part)===k&&!/^pull/.test(m.part)&&!isHand(m)&&/^(wood|glass|cane|plain)$/.test(m.tex)),b=new T.Box3();if(!mine.length)continue;for(let [m] of mine)b.union(boxOf(m.g))
  let wood=mine.filter(([m])=>m.tex==='wood').sort((p,r)=>r[0].g.attributes.position.count-p[0].g.attributes.position.count)[0]?.[0]||mine[0][0],deep=(b.max.z-b.min.z)*S[2]>.07,t=(deep?.014:Math.min(.024,Math.max(.016,(b.max.z-b.min.z)*S[2])))
  // drawn at its real size, then taken back to the scale the piece was drawn in
  let m=new Maker(wood.tex==='wood'?wood.col:products[v.id].color),z=b.max.z*S[2]+(deep?.004:0);craftFace(m,k,b.min.x*S[0],b.max.x*S[0],b.min.y*S[1],b.max.y*S[1],z,style,t);for(let e of m.done()){e.g.scale(1/S[0],1/S[1],1/S[2]);extra.push(e)}
  if(!deep)for(let [,i] of mine)out[i]={...out[i],g:nothingGeo,part:'',tex:'none'}}
 out=[...out,...extra];facedBooks.set(key,out);out.made=extra;if(facedBooks.size>40){let [a,l]=facedBooks.entries().next().value;facedBooks.delete(a);l.made.forEach(e=>e.g.dispose())}return out
}
// ---- legs
const legKinds={taper:'ขาเรียว',round:'ขากลม',square:'ขาเหลี่ยม',wedge:'ขาลิ่ม',turned:'ขากลึง',steel:'เหล็กกล่อง',pin:'เหล็กเส้น',sled:'ขาสกี',panel:'แผ่นทึบ',x:'ขาไขว้',a:'ขา A',trestle:'ขาม้า',three:'สามขา',pedestal:'ขากลาง',star:'ห้าแฉกไม้',drum:'ทรงกระบอก',plinth:'ฐานทึบ',leg:'ขาเรียว',peg:'ขากลม'}
const legArt={taper:'M4 6h16M7 6 5.500 20M17 6l1.500 14',leg:'M4 6h16M7 6 5.500 20M17 6l1.500 14',round:'M4 6h16M7 6v14M17 6v14',peg:'M4 6h16M7 6v14M17 6v14',square:'M4 6h16M6 6v14h3V6M15 6v14h3V6',wedge:'M4 6h16M5.500 6l1 14h1.500l1-14M15 6l1 14h1.500l1-14',turned:'M4 6h16M7 6v4M5.500 10h3M7 10c-2 3-1 6 0 10M17 6v4M15.500 10h3M17 10c2 3 1 6 0 10',steel:'M4 6h16M6 6v14h12V6',pin:'M4 6h16M5 6l2 14L9 6M15 6l2 14 2-14',sled:'M4 6h16M6 6v13M18 6v13M4 20h5M15 20h5',panel:'M4 6h16M5 6v14h2.500V6M16.500 6v14H19V6',x:'M4 6h16M6 6l12 14M18 6 6 20',a:'M4 6h16M8 6 5 20M8 6l3 14M16 6l-3 14M16 6l3 14M6.500 14h3M14.500 14h3',trestle:'M4 6h16M7 6v13M17 6v13M4.500 20h5M14.500 20h5M7 14h10',three:'M4 6h16M8 6 5 20M12 6v14M16 6l3 14',pedestal:'M4 6h16M12 6v12M7 20c1-2 3-2 5-2s4 0 5 2',star:'M4 6h16M12 6v9M12 15l-7 5M12 15l7 5M12 15v5',drum:'M4 6h16M7.500 6v14h9V6',plinth:'M4 6h16v11H4zM6 17v3h12v-3'}
const legSets={chair:['taper','round','square','wedge','turned','steel','pin','sled','panel','x','three','pedestal','star'],table:['taper','round','square','wedge','turned','steel','pin','sled','panel','trestle','x','a','pedestal','star','drum'],sofa:['leg','peg','sled','plinth'],pouf:['taper','round','square','steel'],cabinet:['taper','round','square','wedge','turned','steel','sled','plinth']}
const legField={chair:'legs',table:'legs',pouf:'legs',sofa:'base',cabinet:'base'},legList=v=>{let m=products[v.id].make;return m&&!isCad(v)&&legSets[m.f]&&!(m.f==='cabinet'&&(m.bowl&&m.base==='none'))?legSets[m.f]:null}
const legNow=v=>{let m=products[v.id].make,d={chair:'taper',table:'taper',pouf:'taper',sofa:'leg',cabinet:'taper'}[m.f];return v.mk?.l||m[legField[m.f]]||d}
// what goes into the drawing for another set of legs
function legsIn(m,l){
 let out={...m,[legField[m.f]]:l};if(m.f==='chair'&&!['taper','round','square','wedge','turned'].includes(l)){out.stretch=0}
 if(m.f==='cabinet'){let bh=m.bh??.13;out.bh=l==='plinth'?Math.min(bh,.10):Math.max(bh,.12)}return out
}
function setLegs(l){
 let m=products[o.id].make,home=legNow({id:o.id}),mk={...o.mk};if(l===home)delete mk.l;else mk.l=l;if(Object.keys(mk).length)o.mk=mk;else delete o.mk;if(o.pc){o.pc=noEmpty(keepLeaves(o));if(!o.pc)delete o.pc}if(o.cp){o.cp=o.cp.filter(c=>c.k.includes(':'));if(!o.cp.length)delete o.cp}settings()
}
// ---- the card in the settings
let frontType='door',frontOne=''
const styleBtn=(attr,on,name,art,note='')=>'<button type="button" role="radio" aria-checked="'+on+'" '+attr+'>'+art+'<span>'+name+(note?'<small>'+note+'</small>':'')+'</span></button>'
function frontCard(){
 let L=leavesOf(o).filter(q=>q.add==null&&!q.slant),types=['door','drawer'].filter(t=>L.some(q=>q.type===t)),out='';
 if(types.length){
  if(!types.includes(frontType))frontType=types[0];let list=L.filter(q=>q.type===frontType);if(!list.some(q=>q.key===frontOne))frontOne='';let now=frontOne?frontOf(o,frontOne):o.fr?.[frontType],name=frontType==='door'?'บาน':'ลิ้นชัก'
  out+='<fieldset class="pcard frontCard"><legend>'+svg('M4 3h7.500v18H4zM12.500 3H20v18h-7.500zM9.500 11v2M14.500 11v2')+'ลายหน้าบาน'+tipDot('front')+'</legend>'+(types.length>1?'<div class="cadSeg" role="tablist">'+types.map(t=>'<button type="button" role="tab" aria-selected="'+(t===frontType)+'" aria-checked="'+(t===frontType)+'" data-front-type="'+t+'">'+(t==='door'?'บาน':'ลิ้นชัก')+'</button>').join('')+'</div>':'')+
  (list.length>1?'<div class="frontWho" role="radiogroup" aria-label="ใช้กับ">'+[['','ทุก'+name],...list.map(q=>[q.key,q.label.match(/\d+/)?.[0]||''])].map(([k,n])=>'<button type="button" role="radio" aria-checked="'+(k===frontOne)+'" data-front-one="'+k+'">'+n+'</button>').join('')+'</div>':'')+
  '<div class="styleGrid" role="radiogroup" aria-label="ลาย">'+styleBtn('data-front=""',!now,'แบบเดิม','<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M5 4h14v16H5z"/><path d="M9 12a3 3 0 1 0 1-2.200M9.500 8v2h2"/></svg>')+frontFor(frontType).map(([k,n,p])=>styleBtn('data-front="'+k+'"',now===k,n,'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M5 4h14v16H5z"/><path d="'+frontArt[k]+'"/></svg>',p?'+'+money(p):'')).join('')+'</div></fieldset>'}
 let legs=legList(o);if(legs){let now=legNow(o),home=legNow({id:o.id}),all=[...new Set([...(legArt[home]?[home]:[]),...legs])];out+='<fieldset class="pcard frontCard"><legend>'+svg('M4 7h16M7 7 5.500 20M17 7l1.500 13')+'ชุดขา</legend><div class="styleGrid" role="radiogroup" aria-label="ชุดขา">'+all.map(k=>styleBtn('data-legs="'+k+'"',now===k,legKinds[k],'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+legArt[k]+'"/></svg>',k===home?'แบบเดิม':'')).join('')+'</div></fieldset>'}
 return out
}
document.addEventListener('click',e=>{
 let b=e.target.closest?.('.frontCard button');if(!b||b.classList.contains('tipDot'))return;let d=b.dataset;if(d.frontType){frontType=d.frontType;frontOne='';return settings()}if(d.frontOne!=null){frontOne=d.frontOne;settings();if(frontOne)stage?.flash(frontOne);return}if(d.legs)return setLegs(d.legs)
 if(d.front!=null){let fr={...o.fr},k=frontOne||frontType;if(!frontOne)for(let q in fr)if(q.startsWith(frontType+':'))delete fr[q];if(d.front)fr[k]=d.front;else delete fr[k];if(Object.keys(fr).length)o.fr=fr;else delete o.fr;settings()}
})
function frontWords(v){
 let out=[];if(v.fr){let name=k=>frontKinds.find(f=>f[0]===k)?.[1],L=leavesOf(v);for(let [t,n] of [['door','หน้าบาน'],['drawer','หน้าลิ้นชัก']])if(v.fr[t]&&L.some(q=>q.type===t))out.push(n+name(v.fr[t]));for(let k in v.fr)if(k.includes(':')){let q=L.find(q=>q.key===k);if(q)out.push(q.label+' '+name(v.fr[k]))}}
 if(v.mk?.l&&legKinds[v.mk.l])out.push('ชุดขา'+legKinds[v.mk.l].replace(/^ขา/,''));return out.join(' · ')
}
