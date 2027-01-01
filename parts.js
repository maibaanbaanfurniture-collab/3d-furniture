// What a customer can change or add on a piece: headboards, a storage base and a free mattress for beds, and small
// functions (drawers, doors, LED strips, sockets, castors, hooks…) that can be put anywhere on any piece.
// Everything is stored on the item itself, so the cart, the rooms, the 2D drawing and the quote all show the same thing:
//   head 0-9 · box 0/1 · foam 0/1 · add [{t type, f face, x,y,z place (share of the size), w,h,d cm, n variant, r turned, on, c own look}]
// A function can also sit on another one (on:'add:3' = the fourth in the list). Then f and x,y,z are in the frame of that
// one, in metres, so it travels, opens and turns with it.
// What a function costs is in the price book (price.js), headboards and storage bases are priced by their boards like everything else.
const heads=[['Kumo · บุนวม 3 ตอน',95],['Nara · ซี่ไม้กลึง',110],['Rin · ไม้แนวนอน',90],['Yume · ชั้นวางพร้อมไฟ',105],['แผ่นไม้ขอบมน',100],['ระแนงไม้ตั้ง',100],['บุนวมลอนตั้ง',110],['ทรงโค้ง',115],['หวายสาน',100],['ไม่มีหัวเตียง',0]]
const bedOf={4:{top:.29,rest:.27,head:0},5:{top:.33,rest:.31,head:1},6:{top:.27,rest:.25,head:2},7:{top:.32,rest:.30,head:3}}
for(let p of products)if(p?.like!=null&&p.room===1)bedOf[p.id]={...bedOf[p.like],head:p.head}
const bedDrawer=(id,f,z,w=94)=>({t:'drawer',f,x:f==='l'?-.5:.5,y:.06,z,w,h:Math.floor(bedOf[id].top*100-8),d:55,n:0})
for(let id in bedOf){let p=products[id],box=p.box||0;Object.assign(p,{head:bedOf[id].head,box,foam:1,add:[]});if(box&&+id>7){let k=p.w<140?.5:1;p.add=(k<1?['r']:['l','r']).flatMap(f=>[-.23,.23].map(z=>bedDrawer(id,f,z)))}}
Object.assign(products[6],{box:1,add:['l','r'].flatMap(f=>[-.23,.23].map(z=>bedDrawer(6,f,z)))})
const isBed=v=>v.id in bedOf
// range [least, most, usual]; faces: f front, b back, l left, r right, t top, u underneath
const side='fblr',fxTypes={
 drawer:{name:'ลิ้นชัก',icon:'M3 5h18v14H3zM3 12h18M10 8.500h4M10 15.500h4',zone:1,w:[25,150,60],h:[8,45,18],n:['ร่องมือจับ','ปุ่มทองเหลือง','มือจับดำ'],price:a=>rate('fx.drawer')+a.w*rate('fx.drawer.w')+a.h*rate('fx.drawer.h')},
 door:{name:'บานเปิด',icon:'M5 21V3h14v18M3 21h18M15 12h.010',zone:1,w:[20,90,40],h:[20,200,50],n:['บานพับซ้าย','บานพับขวา'],price:a=>rate('fx.door')+a.w*a.h*rate('fx.door.wh')},
 led:{name:'ไฟ LED',icon:'M3 9h18v5H3zM6 17v2M12 17v3M18 17v2',on:side+'tu',w:[20,300,80],turn:1,light:1,n:['แสงวอร์ม','แสงนวล','แสงขาว'],price:a=>rate('fx.led')+a.w*rate('fx.led.w')},
 plug:{name:'ปลั๊กไฟ',icon:'M4 5h16v14H4zM9.500 10v2M14.500 10v2M12 15.500v.010',on:side+'t',n:['1 เต้ารับ','2 เต้ารับ','2 เต้ารับ + USB'],price:a=>rate('fx.plug.'+fxOld(a,3))},
 wheel:{name:'ล้อ',icon:'M8 3h8M9 3v7M15 3v7M12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 16v.010',on:'u',n:['ล้อธรรมดา','ล้อมีเบรก'],price:a=>rate('fx.wheel.'+fxOld(a,2))},
 shelf:{name:'ชั้นเสริม',icon:'M3 11h18v3H3zM6 14v5M18 14v5M7 11V6h4v5',on:side,w:[15,200,60],d:[8,45,20],price:a=>rate('fx.shelf')+a.w*a.d*rate('fx.shelf.wd')},
 rail:{name:'ราวแขวน',icon:'M3 6v3h18V6M8 9v9a2 2 0 0 0 4 0V9M12 9h4v6',on:side,w:[20,200,60],price:a=>rate('fx.rail')+a.w*rate('fx.rail.w')},
 hook:{name:'ตะขอ',icon:'M12 3v4M8 7h8M12 7v7a3 3 0 1 1-6 0',on:side,n:['ตะขอเดี่ยว','แผง 4 ตัว'],price:a=>rate('fx.hook.'+fxOld(a,2))},
 grip:{name:'มือจับ',icon:'M7 5v14M7 7h5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H7',on:side,turn:1,n:['ปุ่มทองเหลือง','มือจับดำ','มือจับไม้'],price:a=>rate('fx.grip.'+fxOld(a,3))},
 mirror:{name:'กระจก',icon:'M6 3h12v18H6zM9 9l4-4M9 14l6-6',on:side,w:[15,120,40],h:[20,200,60],price:a=>rate('fx.mirror')+a.w*a.h*rate('fx.mirror.wh')},
 lamp:{name:'โคมอ่านหนังสือ',icon:'M7 21h8M11 21v-6L6 9M4 11l5-6 5 3-5 6z',on:side+'t',light:1,price:()=>rate('fx.lamp')},
 charger:{name:'แท่นชาร์จไร้สาย',icon:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM13 7l-3 5h4l-3 5',on:'t',price:()=>rate('fx.charger')},
 grommet:{name:'ช่องร้อยสาย',icon:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',on:'t',price:()=>rate('fx.grommet')},
 lock:{name:'กุญแจล็อก',icon:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2',on:side,price:()=>rate('fx.lock')}
}
const fxOld=(a,n)=>a.n>0&&a.n<n?a.n:0,fxPrice=a=>Math.round((fxTypes[a.t].price(a)+fxExtra(a))/10)*10
const fxName=a=>{let k=fxTypes[a.t],n=fxAt(a)?fxWords(a.t,a.n):k.n?.[a.n||0];if(n?.startsWith(k.name))return n;return k.name+(k.w?' '+a.w+(k.h?'×'+a.h:k.d?'×'+a.d:'')+' ซม.':'')+(n?' ('+n+')':'')}
// half the width that counts when measuring from the left edge
const fxHalf=a=>a.w&&!a.r?a.w/200:0
// one line for the cart, the quote and the drawing
function modSpec(v){
 let out=cadWords(v),parts=[frontWords(v),partWords(v),pieceWords(v)].filter(Boolean).join(' · ');if(parts)out.push(parts);if(isBed(v))out.push('หัวเตียง '+heads[v.head][0],v.box?'ฐานทึบเก็บของ':'ฐานขาไม้',v.foam===0?'ไม่รับฟูก':'แถมฟูกที่นอน')
 let n=new Map();for(let a of v.add||[]){let h=hostOf(v,a),k=fxName(a)+(h?' ติดบน'+fxTypes[h.t].name:'');n.set(k,(n.get(k)||0)+1)}
 for(let [k,c] of n)out.push(k+(c>1?' ×'+c:''));return out.join(' · ')
}
const specKey=v=>[v.id,v.w,v.d,v.h,v.mat,v.finish,v.surface,v.color,v.panel||'',JSON.stringify(v.tint||{}),v.opt||0,JSON.stringify([v.sl||0,v.mk||0,v.sg||0,v.lf||0,...(v.sw||v.pc||v.fr||v.cp?[v.sw||0,v.pc||0,v.fr||0]:[]),...(v.cp?[v.cp]:[])]),v.head??'',v.box??'',v.foam??'',JSON.stringify(v.add||[]),...(v.cad?[JSON.stringify(v.cad)]:[])].join('|')
// ---- where a drawer or a door may go. Lengths are metres of the original size: a along the face, y up, at = distance of the face from the middle
const zoneRows={
 0:[['f',-.92,.92,.012,.112,.37,'under',.6]],1:[['f',-.36,.36,.012,.123,.27,'under',.5]],
 2:[['f',-.787,.787,.09,.86,.2195,'face',.40],['f',-.797,-.403,1.478,2.092,.0795,'face',.26],['f',.403,.797,1.478,2.092,.0795,'face',.26],['f',-.385,.385,1.492,1.776,.055,'bay',.25],['f',-.385,.385,1.80,2.076,.055,'bay',.25]],
 3:[['f',-.30,.30,.13,.333,.30,'under',.28],['b',-.30,.30,.13,.333,.30,'under',.28]],
 8:[['f',-.787,.787,.10,2.105,.2935,'face',.54]],9:[['f',-.26,.26,.124,.35,.2015,'face',.36],['f',-.243,.243,.37,.476,.182,'bay',.36]],
 10:[['f',-1.187,1.187,.11,.85,.3045,'face',.56],['f',-1.197,-.603,1.478,2.092,.1215,'face',.40],['f',.603,1.197,1.478,2.092,.1215,'face',.40],['f',-.585,.585,1.492,1.776,.098,'bay',.38],['f',-.585,.585,1.80,2.076,.098,'bay',.38]],
 11:[['f',-.50,.50,.52,.72,.36,'under',.32],['b',-.50,.50,.52,.72,.36,'under',.32],['l',-.17,.17,.52,.72,.72,'under',.5],['r',-.17,.17,.52,.72,.72,'under',.5]],
 12:[['f',-.515,.515,.16,.636,.2685,'face',.48]],13:[['f',-.55,.10,.52,.716,.25,'under',.45],['b',-.55,.55,.52,.655,.25,'under',.2]],
 14:[['f',-.48,.48,.23,.403,.2,'under',.36],['b',-.48,.48,.23,.403,.2,'under',.36]],
 15:[[.196,.468],[.496,.768],[.796,1.048],[1.076,1.27]].map(([a,b])=>['f',-.405,.405,a,b,.165,'bay',.30])
}
const turnOf={f:0,r:Math.PI/2,b:Math.PI,l:-Math.PI/2},sizeOf=v=>{let b=products[v.id];if(isCad(v))return [1,1,1];if(b.like!=null&&isBed(v))b=products[b.like];else if(b.make)b=builtOf(v);return [v.w/b.w,isBed(v)?1:v.h/b.h,v.d/b.d]},tallOf=(v,a)=>isBed(v)&&a?.on!=='head'?1:v.h/100
// face coordinate (to the right when facing it) <-> place in the piece
const faceAt=(f,u,y,at)=>({f:[u,y,at],b:[-u,y,-at],r:[at,y,-u],l:[-at,y,u]})[f],faceU=(f,p)=>({f:p.x,b:-p.x,r:-p.z,l:p.z})[f]
function zonesOf(v){
 if(isBed(v)){let w=v.w/200,d=v.d/200,t=bedOf[v.id].top;return [['l',d,w],['r',d,w],['f',w,d]].map(([f,half,at])=>({f,a:[-half+.05,half-.045],y:[.06,t-.018],at,kind:'bed',depth:Math.min(.6,f==='f'?.6:w-.06)}))}
 let [sx,sy,sz]=sizeOf(v),warp=warpOf(v),b=isCad(v)?cadZones(v):zoneRows[v.id]||craftRows(v)
 return b.map(([f,a0,a1,y0,y1,at,kind,depth])=>{let long=f==='f'||f==='b'?sx:sz,deep=long===sx&&(f==='f'||f==='b')?sz:sx;let A=[a0*long,a1*long],Y=[y0*sy,y1*sy];if(warp?.x&&(f==='f'||f==='b')){let s=f==='f'?1:-1,W=v.w/100;A=A.map(u=>s*(warp.x(s*u/W+.5)-.5)*W).sort((a,b)=>a-b)}if(warp?.y)Y=Y.map(y=>warp.y(y/(v.h/100))*v.h/100);return {f,a:A,y:Y,at:at*deep,kind,depth:depth*deep}}).filter(z=>z.a[1]-z.a[0]>.05&&z.y[1]-z.y[0]>.03)
}
// Inside the base of a bed: a strip under both ends of the slats, and a beam along the middle. What is pulled out runs below them
// (clear: how high it may reach), and two drawers that meet in a corner share the depth: the one that came first keeps its own
const bedClear=(v,f)=>bedOf[v.id].top-(f==='f'?.101:.077)
function bedDepth(v,a,most=.6){
 let list=v.add||[],i=list.indexOf(a),n=i<0?list.length:i,half=v.w/200,end=v.d/200,D=Math.min(most,(a.d||55)/100),p=placeOf(v,a),w=a.w/200
 for(let j=0;j<n;j++){let b=list[j];if(b.t!=='drawer'||hostOf(v,b)||(b.f==='f')===(a.f==='f'))continue;let q=placeOf(v,b),r=b.w/200,deep=bedDepth(v,b,b.f==='f'?.6:half-.06),s=b.f==='f'?a.f==='l'?-1:1:b.f==='l'?-1:1
  if(a.f==='f'){if(s*p.x+w>half-deep-.03)D=Math.min(D,end-(q.z+r)-.03)}else if(p.z+w>end-deep-.03)D=Math.min(D,half-(s*q.x+r)-.03)}
 return D
}
const hostAt=a=>{let m=/^add:(\d+)$/.exec(a?.on||'');return m?+m[1]:-1},hostOf=(v,a)=>v.add?.[hostAt(a)]||null
// which faces a function offers to others, and what may go there
const fxFaces={shelf:['t','u','f'],drawer:['f'],door:['f'],mirror:['f']}
function fxFits(h,t,f){
 let k=fxTypes[t];if(!fxFaces[h?.t]?.includes(f)||fxFooted(t)||fxLeafy(t))return false
 if(t==='drawer')return h.t==='shelf'&&f==='u'&&h.w>=25&&h.d>=18
 if(h.t==='shelf'&&f==='f')return ['led','hook','grip'].includes(t)
 if(h.t==='mirror')return ['led','lamp','hook','lock'].includes(t)
 if(h.t==='drawer'&&['shelf','mirror','rail','lamp','cushion','basket','pocket','peg','board','wine','shoe'].includes(t))return false
 return k.on.includes(f)
}
// frame of a function in the piece, in metres: x right, y up, z out of the face it sits on
function fxMatrix(v,a,n=0){
 let h=n<6&&hostOf(v,a),M=new T.Matrix4(),R=new T.Matrix4();if(!fxFooted(a.t))a.f==='t'?R.makeRotationX(-Math.PI/2):a.f==='u'?R.makeRotationX(Math.PI/2):R.makeRotationY(turnOf[a.f]||0)
 if(h)return M.copy(fxMatrix(v,h,n+1)).multiply(new T.Matrix4().makeTranslation(a.x,a.y,a.z)).multiply(R)
 return M.makeTranslation(a.x*v.w/100,a.y*tallOf(v,a),a.z*v.d/100).multiply(R)
}
// the side of the piece it looks to, whatever it is fixed on
function faceOf(v,a){if(!hostOf(v,a))return a.f;let e=fxMatrix(v,a).elements,x=e[8],y=e[9],z=e[10];return y>.7?'t':y<-.7?'u':Math.abs(x)>Math.abs(z)?x>0?'r':'l':z>0?'f':'b'}
// place along its face: u to the right, y up; in the frame of the host when it has one
// keep it on the one that carries it
function fitOn(h,a){
 let q={...a},r=x=>Math.round(x*1e4)/1e4,W=h.w/200,k=fxTypes[a.t],cl=(x,m)=>Math.max(-m,Math.min(m,x))
 if(a.t==='drawer'){q.f='f';q.w=Math.min(a.w,h.w);q.h=Math.min(a.h,18);q.d=h.d-2;q.x=r(cl(a.x,W-q.w/200));q.y=r(-.011-q.h/100);q.z=r(h.d/100-.004);return q}
 let up=a.f==='t'||a.f==='u',tall=up?h.d/100:h.t==='shelf'?.022:h.h/100;if(q.w)q.w=Math.max(Math.min(k.w[0],5),Math.min(q.w,Math.floor((q.r?tall:h.w/100)*100+.001)));if(q.h&&!k.flat)q.h=Math.min(q.h,Math.floor(tall*100+.001));if(k.flat&&q.d)q.d=Math.max(5,Math.min(q.d,Math.floor(h.d||q.d)))
 let half=q.r?.012:(q.w||4)/200;q.x=r(cl(a.x,Math.max(0,W-half)))
 if(up){let m=Math.max(0,tall/2-(q.r?q.w/200:k.flat&&q.d?q.d/200:.012));q.z=r(tall/2+cl(a.z-tall/2,m));q.y=a.f==='t'?.011:-.011}
 else if(h.t==='shelf'){q.y=0;q.z=r(h.d/100)}
 else{let low=q.h?0:q.r?q.w/200:.015,top=tall-(q.h?q.h/100:q.r?q.w/200:.015);q.y=r(Math.max(low,Math.min(Math.max(low,top),a.y)))}
 return q
}
// after sizes changed: everything that sits on something else moves back onto it
const fitAll=list=>{for(let n=0;n<3;n++)list=list.map(a=>{let h=list[hostAt(a)];return h?fitOn(h,a):a});return list}
// take functions out of a list; what sits on them goes too, and the numbers of the others follow
function cutFx(list,test){
 let gone=new Set(),map=new Map(),n=0,more=true;list.forEach((a,i)=>{if(test(a,i))gone.add(i)})
 while(more){more=false;list.forEach((a,i)=>{let h=hostAt(a);if(h>=0&&!gone.has(i)&&(gone.has(h)||h>=list.length)){gone.add(i);more=true}})}
 list.forEach((_,i)=>{if(!gone.has(i))map.set(i,n++)})
 return {map,gone,list:list.filter((_,i)=>!gone.has(i)).map(a=>hostAt(a)>=0?{...a,on:'add:'+map.get(hostAt(a))}:a)}
}
// everything that hangs on number i, itself included
function carried(list,i){let set=new Set([i]),more=true;while(more){more=false;list.forEach((a,j)=>{if(!set.has(j)&&set.has(hostAt(a))){set.add(j);more=true}})}return set}
const placeOf=(v,a)=>hostOf(v,a)?new T.Vector3().setFromMatrixPosition(fxMatrix(v,a)):new T.Vector3(a.x*v.w/100,a.y*tallOf(v,a),a.z*v.d/100),share=(v,a,p)=>{let r=q=>Math.round(q*1e4)/1e4,h=hostOf(v,a);if(h){let q=p.clone().applyMatrix4(fxMatrix(v,h).invert());return {...a,x:r(q.x),y:r(q.y),z:r(q.z)}}return {...a,x:r(p.x/(v.w/100)),y:r(p.y/tallOf(v,a)),z:r(p.z/(v.d/100))}}
// the zone a stored drawer or door stands in
function zoneFor(v,a){
 let h=hostOf(v,a);if(h)return {f:'f',a:[-h.w/200,h.w/200],y:[-.191,-.011],at:h.d/100-.004,kind:'under',depth:h.d/100-.02,host:hostAt(a)}
 let p=placeOf(v,a),u=faceU(a.f,p),y=p.y+a.h/200,best=null,m=1e9
 for(let z of zonesOf(v))if(z.f===a.f){let e=Math.max(0,z.a[0]-u,u-z.a[1])+Math.max(0,z.y[0]-y,y-z.y[1]);if(e<m){m=e;best=z}}
 return best
}
// ---- shapes
const ledTone=['#ffd49a','#fff0d6','#e6f1ff','#ffb65c','#c9a4ff'],ledMats={}
function ledMat(n,on){let k=n+(on?'on':'');return ledMats[k]??=new T.MeshStandardMaterial(on?{color:ledTone[n],emissive:ledTone[n],emissiveIntensity:1.1,roughness:.6}:{color:'#f3f0ea',roughness:.45})}
// light spilling along a strip: even in the middle, soft at the ends
const haloTone=[];function ledHalo(n){
 if(haloTone[n])return haloTone[n]
 let c=document.createElement('canvas');c.width=128;c.height=64;let x=c.getContext('2d'),d=x.createImageData(128,64),rgb=[[255,178,92],[255,214,158],[214,230,255],[255,150,48],[178,120,255]][n],e=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 for(let j=0;j<64;j++)for(let i=0;i<128;i++){let u=Math.min(i,127-i)/26,v=Math.abs(j-31.5)/31.5,k=e(u)*(Math.pow(1-e(v),2.2)*.75+.35*Math.exp(-v*v*60)),q=(j*128+i)*4;d.data[q]=rgb[0];d.data[q+1]=rgb[1];d.data[q+2]=rgb[2];d.data[q+3]=Math.min(255,k*215)}
 x.putImageData(d,0,0);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending});m.userData.noSun=true;return haloTone[n]=m
}
const lathe=(id,pts,n=22)=>cached('fx-turn'+id,()=>{let g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);g.rotateX(Math.PI/2);return g})
const roundBar=(l,r)=>cached('fx-bar'+l.toFixed(3)+r,()=>{let g=new T.CylinderGeometry(r,r,l,16);g.rotateZ(Math.PI/2);return g})
// the look of an added function: its own colour, else that of the piece's drawers or doors, else the frame
const fxLook=(v,a)=>a.c||(a.t==='drawer'?lookFor(v,a.t):fxLeafy(a.t)?lookFor(v,'door'):lookFor(v,'frame'))
const fxPaintable=a=>['drawer','door','flap','slide','shelf','rail','hook','grip','mirror'].includes(a.t)||a.t==='deco'&&fxAt(a)?.f===0,fxMetal=a=>a.t==='rail'||a.t==='grip'&&a.n!==2||a.t==='hook'&&!a.n||a.t==='hook'&&!!fxAt(a)&&![6,7].includes(fxAt(a).s)
// local frame: x right, y up, z out of the surface. lit = whether lights are on. Returns {g,set?,name}
function fxUnit(a,v,lit=true){
 let g=new T.Group(),W=(a.w||0)/100,H=(a.h||0)/100,Q=(a.d||0)/100,n=a.n||0,unit={g,a},kind=fxAt(a),metalOne=fxMetal(a),wood=skinMat(fxLook(v,a)),knob=metalOne?a.c:a.t==='drawer'||a.t==='door'?kind?null:lookFor(v,'handle'):null,handMat=knob&&skinMat(knob,1,true)
 let brass=handMat||partMat('#b08d57','metal',0),black=handMat||partMat('#26231f','metal',0),dark=partMat('#231a14','plain',0),white=partMat('#f4f2ec','plain',0),trayLook=a.t==='drawer'&&lookFor(v,'tray'),inner=trayLook?skinMat(trayLook):partMat('#c7a47c','plainwood',0)
 let add=(p,geo,m,x=0,y=0,z=0,cast=true)=>{let s=m==='wood'?wood:m,q=new T.Mesh(s.panel?ppMesh(geo):geo,s);if(!metalOne&&(m===brass||m===black)&&(a.t==='drawer'||a.t==='door')&&!kind)q.userData.look='handle';q.position.set(x,y,z);q.castShadow=cast;q.receiveShadow=cast;q.userData.product=v.id;p.add(q);return q}
 let put=(p,id,m,list)=>add(p,cached('fx'+[a.t,a.w,a.h,a.d,n,id].join(),()=>bars(list())),m)
 let hand=(p,n,x,y,z,tall)=>{ // 0 slot, 1 brass knob, 2 black bar
  if(n===1)return add(p,lathe('knob',[[0,0],[.006,0],[.006,.012],[.014,.016],[.014,.026],[0,.028]]),brass,x,y,z)
  let l=tall?.16:Math.min(.16,W*.4);if(n===2){let b=cached('fx-pull'+l.toFixed(3)+tall,()=>bars(tall?[[0,0,.026,.012,l,.010,.003],[0,l/2-.012,.012,.010,.010,.024,.002],[0,-l/2+.012,.012,.010,.010,.024,.002]]:[[0,0,.026,l,.012,.010,.003],[l/2-.012,0,.012,.010,.010,.024,.002],[-l/2+.012,0,.012,.010,.010,.024,.002]]));return add(p,b,black,x,y,z)}
  add(p,cached('fx-slot'+l.toFixed(3)+tall,()=>bars([tall?[0,0,0,.022,l,.002,.0005]:[0,0,0,l,.022,.002,.0005]])),dark,x,y,z+.0008,false)
 }
 if(kind&&a.t!=='drawer'&&a.t!=='door')return fxDraw(a,v,unit,{g,add,wood,W,H,Q,lit,own:metalOne&&a.c?handMat:null})
 let K=kind&&fxTools(add,a.t+[a.w,a.h,kind.s].join()+'.')
 if(a.t==='drawer'){
  let z=zoneFor(v,a),kind=z?.kind||'face',D=Math.max(.12,kind==='bed'?bedDepth(v,a,z.depth):Math.min(z?.depth||.4,(a.d||55)/100,overFree(v,a))),low=kind==='bed'?Math.min(H,bedClear(v,a.f)-placeOf(v,a).y):H,side=Math.min(H*.78,low-(low<H?.012:0)),L=D-.035,m=new T.Group(),flush=kind==='face'&&!overLeaf(v,a),f0=kind==='bed'?-.017:flush?-.018:.002,tf=.018,t=.012;g.add(m)
  if(kind==='face'){if(!flush)put(g,'hole',dark,()=>[[0,H/2,.001,W-.014,H-.014,.002,0]])}
  else{let c=kind==='bed'?dark:'wood',back=kind==='bed'?f0-.001:0;add(g,cached('fx-case'+[a.w,a.h,D.toFixed(3),low.toFixed(3),kind],()=>{let y=kind==='bed'?.0015:0,h=low-y;return bars([[-W/2+t/2,y+h/2,back-D/2,t,h,D,.001],[W/2-t/2,y+h/2,back-D/2,t,h,D,.001],[0,y+t/2,back-D/2,W-2*t,t,D,.001],[0,low-t/2,back-D/2,W-2*t,t,D,.001],[0,y+h/2,back-D+t/2,W-2*t,h-2*t,t,.001],...(H-low>.004?[[0,(H+low)/2,back-.002,W,H-low,.004,0]]:[])])}),c)}
  if(K){let [front,pull]=drawerLook[fxAt(a).s],q=new T.Group(),e=kind==='bed'?.006:0;q.position.y=e/2;m.add(q);fxFront(q,front,W-e,H-e,f0,'wood',add,K,tf);K.pull(q,pull,fxMetalOf(fxAt(a).f),0,pull==='edge'?H-e-.013:pull==='ring'?H/2+.012:pull==='half'?H/2-.02:H/2,f0+tf,false,W)}
  else put(m,'front'+kind+(flush?'f':''),'wood',()=>[[0,H/2,f0+tf/2,W-(kind==='bed'?.006:0),H-(kind==='bed'?.006:0),tf,.004]])
  add(m,cached('fx-tray'+[a.w,a.h,L.toFixed(3),side.toFixed(3),f0],()=>bars([[-W/2+.024,(H*.10+side)/2,f0-L/2,t,side-H*.10,L,.001],[W/2-.024,(H*.10+side)/2,f0-L/2,t,side-H*.10,L,.001],[0,(H*.10+side)/2,f0-L+t/2,W-.06,side-H*.10,t,.001],[0,H*.10+.006,f0-L/2,W-.06,.008,L,0]])),inner).userData.look='tray'
  if(!K)hand(m,n,0,n?H/2:H-.022,f0+tf);unit.set=k=>{m.position.z=k*L*.82};unit.carry=m;unit.reach=L*.82;unit.box=[W,H,D]
 }
 if(a.t==='door'){
  let s=fxSwing(a)?1:-1,m=new T.Group(),kind=zoneFor(v,a)?.kind||'face',t=.018,r=Math.min(.055,W*.2),flush=kind==='face'&&!overLeaf(v,a);m.position.set(s*W/2,0,flush?-.018:.002);g.add(m)
  if(kind==='face'&&!flush)put(g,'hole',dark,()=>[[0,H/2,.001,W-.014,H-.014,.002,0]])
  if(K){let q=new T.Group(),[front,pull]=doorLook[fxAt(a).s];q.position.x=-s*W/2;m.add(q);fxFront(q,front,W,H,0,'wood',add,K,t);let r2=/frame|glass|reed|cane|louvre/.test(front)?Math.min(.055,W*.18,H*.26)/2:.03;K.pull(q,pull,fxMetalOf(fxAt(a).f),-s*(W/2-Math.max(.018,r2)),H/2,t,pull!=='knob'&&pull!=='ring',Math.min(.4,H*.8))}
  else put(m,'leaf','wood',()=>[[-s*W/2,H/2,t*.4,W-.02,H-.02,t*.6,0],[-s*r/2,H/2,t/2,r,H,t,.003],[-s*(W-r/2),H/2,t/2,r,H,t,.003],[-s*W/2,r/2,t/2,W-2*r,r,t,.003],[-s*W/2,H-r/2,t/2,W-2*r,r,t,.003]])
  if(!K)hand(m,1,-s*(W-.03),H/2,t,true);unit.set=k=>{m.rotation.y=s*1.75*k};unit.carry=m;unit.reach=W;unit.box=[W,H,.4]
 }
 if(a.t==='led'){
  let q=new T.Group();if(a.r)q.rotation.z=Math.PI/2;g.add(q);put(q,'rail',partMat('#c9c7c2','metal',0),()=>[[0,0,.004,W,.017,.008,.002]])
  let bar=put(q,'bar',ledMat(n,lit),()=>[[0,0,.0095,W-.006,.011,.005,.002]]);bar.castShadow=false;let h=add(q,viewPlane,ledHalo(n),0,0,.003,false);h.scale.set(W+.18,.36,1);h.userData.beam=true;h.renderOrder=4;h.visible=lit
  unit.light=on=>{bar.material=ledMat(n,on);h.visible=on};unit.long=W
 }
 if(a.t==='plug'){
  let w=[.086,.146,.146][n];put(g,'plate',white,()=>[[0,0,.004,w,.086,.008,.003]]);let at=n?[-.036,.036]:[0],usb=n===2,black2=partMat('#2b2927','plain',0)
  put(g,'pads',partMat('#e6e3db','plain',0),()=>at.map(x=>[x,usb?.012:0,.009,.044,.044,.003,.002]));put(g,'holes',black2,()=>[...at.flatMap(x=>{let y=usb?.012:0;return [[x-.0095,y+.004,.0106,.005,.013,.001,0],[x+.0095,y+.004,.0106,.005,.013,.001,0],[x,y-.012,.0106,.007,.007,.001,0]]}),...(usb?at.map(x=>[x,-.026,.0086,.016,.007,.001,0]):[])])
 }
 if(a.t==='wheel'){
  put(g,'top',black,()=>[[0,-.003,0,.056,.006,.056,.001],[-.0155,-.022,0,.003,.034,.030,.001],[.0155,-.022,0,.003,.034,.030,.001]])
  let tyre=add(g,cached('fx-tyre',()=>{let g=new T.CylinderGeometry(.028,.028,.024,26);g.rotateZ(Math.PI/2);return g}),partMat('#3a3835','plain',0),0,-.032,.006);add(g,cached('fx-hub',()=>{let g=new T.CylinderGeometry(.011,.011,.034,16);g.rotateZ(Math.PI/2);return g}),partMat('#c9c7c2','metal',0),0,-.032,.006)
  if(n)put(g,'brake',partMat('#ff6a2b','plain',0),()=>[[0,-.013,.040,.024,.005,.034,.002]])
 }
 if(a.t==='shelf')put(g,'board','wood',()=>[[0,0,Q/2,W,.022,Q,.005]]),put(g,'arms',black,()=>[-1,1].flatMap(s=>{let x=s*(W/2-Math.min(.08,W*.2));return [[x,-.014,Q*.42,.018,.006,Q*.8,.001],[x,-.055,.003,.018,.085,.006,.001]]}))
 if(a.t==='rail'){add(g,roundBar(W,.009),brass,0,0,.055);for(let s of [-1,1])add(g,lathe('post',[[0,0],[.016,0],[.016,.004],[.007,.006],[.007,.055],[0,.055]]),brass,s*(W/2-.02),0,0)}
 if(a.t==='hook'){let peg=lathe('peg',[[0,0],[.013,0],[.013,.003],[.007,.006],[.006,.036],[.013,.042],[.013,.052],[0,.056]]);if(n){put(g,'board','wood',()=>[[0,0,.008,.40,.052,.016,.005]]);for(let i=0;i<4;i++)add(g,peg,brass,-.15+i*.1,0,.016)}else add(g,peg,brass)}
 if(a.t==='grip'){let q=new T.Group();if(a.r)q.rotation.z=Math.PI/2;g.add(q);if(n===2)put(q,'wood','wood',()=>[[0,0,.026,.022,.16,.016,.006],[0,.055,.010,.014,.018,.020,.002],[0,-.055,.010,.014,.018,.020,.002]]);else hand(q,n+1,0,0,0,true)}
 if(a.t==='mirror'){let f=.016;put(g,'frame','wood',()=>[[-(W-f)/2,H/2,.008,f,H,.016,.003],[(W-f)/2,H/2,.008,f,H,.016,.003],[0,f/2,.008,W-2*f,f,.016,.003],[0,H-f/2,.008,W-2*f,f,.016,.003]]);let q=add(g,viewPlane,mirrorMat(),0,H/2,.009,false);q.scale.set(W-2*f,H-2*f,1)}
 if(a.t==='lamp'){
  let up=a.f==='t'?-1:1;add(g,lathe('foot',[[0,0],[.030,0],[.030,.010],[.008,.014],[.008,.020],[0,.020]]),black)
  add(g,cached('fx-neck'+up,()=>new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,.015],[0,.02*up,.07],[0,.10*up,up>0?.12:.20],[0,.17*up,up>0?.13:.24],[0,.20*up,up>0?.17:.20]].map(p=>new T.Vector3(...p))),28,.0055,10)),black)
  let q=new T.Group();q.position.set(0,.20*up,up>0?.17:.20);q.rotation.x=up>0?.95:Math.PI-.4;g.add(q);add(q,lathe('shade',[[.010,-.012],[.014,-.006],[.034,.050],[.031,.050],[.010,-.004]]),black);let b=add(q,lathe('bulb',[[0,0],[.022,.018],[.026,.040],[0,.044]]),ledMat(0,lit),0,0,0,false)
  let h=add(q,viewPlane,ledHalo(0),0,0,.05,false);h.scale.set(.30,.30,1);h.userData.beam=true;h.renderOrder=4;h.visible=lit;unit.light=on=>{b.material=ledMat(0,on);h.visible=on};unit.long=.05
 }
 if(a.t==='charger'){add(g,lathe('pad',[[0,0],[.050,0],[.050,.006],[.047,.009],[0,.009]],36),partMat('#2b2927','plain',0));add(g,lathe('ring',[[.030,.0092],[.033,.0092],[.033,.0098],[.030,.0098]],36),partMat('#d9d5cc','plain',0),0,0,0,false)}
 if(a.t==='grommet'){add(g,lathe('eye',[[.024,.0005],[.036,.0005],[.036,.004],[.033,.006],[.024,.006],[.024,.0005]],32),black);add(g,lathe('eyehole',[[0,.0006],[.025,.0006],[.025,.0012],[0,.0012]],32),dark,0,0,0,false)}
 if(a.t==='lock'){add(g,lathe('cam',[[0,0],[.013,0],[.013,.007],[.011,.009],[0,.009]]),partMat('#c9c7c2','metal',0));put(g,'key',dark,()=>[[0,0,.0095,.003,.012,.001,0]])}
 return unit
}
// ---- the closed base of a storage bed, with an opening for every drawer
function boxBase(v){
 let g=new T.Group(),w=v.w/100,d=v.d/100,top=bedOf[v.id].top,wood=skinMat(lookFor(v,'frame')),dark=partMat('#33271e','plain',0),y0=.05
 let show=(geo,m)=>{let s=m==='wood'?wood:m,q=new T.Mesh(s.panel?ppMesh(geo):geo,s);if(m==='wood')q.userData.look='frame';q.castShadow=q.receiveShadow=true;q.userData.product=v.id;g.add(q);return q}
 show(cached('bed-foot'+[v.id,v.w,v.d],()=>bars([[0,y0/2,-.005,w-.12,y0,d-.15,0],[0,y0+.006,0,w-.05,.010,d-.09,0]])),dark)
 for(let [f,half,at] of [['l',d/2-.03,w/2],['r',d/2-.03,w/2],['f',w/2-.0205,d/2]]){
  // boards between, above and below the openings
  let holes=(v.add||[]).filter(a=>a.t==='drawer'&&a.f===f&&!hostOf(v,a)).map(a=>{let p=placeOf(v,a),u=faceU(f,p);return [u-a.w/200,u+a.w/200,p.y,p.y+a.h/100]}).sort((a,b)=>a[0]-b[0]),end=f==='f'?half:d/2,lo=f==='r'?-end:f==='l'?-half:-half,hi=f==='r'?half:f==='l'?end:half,list=[],x=lo
  let board=(a,b,c,e)=>{if(b-a>.003&&e-c>.003)list.push([(a+b)/2,(c+e)/2,-.01,b-a,e-c,.02,.002])}
  for(let [a,b,c,e] of holes){a=Math.max(a,x);if(b<=a)continue;board(x,a,y0,top);board(a,b,y0,c);board(a,b,e,top);x=b}board(x,hi,y0,top)
  let q=show(cached('bed-'+f+[v.id,v.w,v.d,JSON.stringify(holes)],()=>bars(list)),'wood');q.rotation.y=turnOf[f];q.position.set(...faceAt(f,0,0,at))
 }
 let q=show(cached('bed-back'+[v.id,v.w],()=>bars([[0,(y0+top)/2,0,w-.044,top-y0,.02,.002]])),'wood');q.position.z=-d/2+.04
 return g
}
const hubsOf=g=>{let l=[];g.traverse(q=>{if(q!==g&&q.isGroup)l.push(q)});return l}
// ---- the whole piece. all=true also builds what is only shown as an example (bedding, books, clothes) and marks it
const leafBox=new WeakMap(),boxOf=g=>{if(!leafBox.has(g)){let b=new T.Box3(),p=g.attributes.position,i=g.index.array,q=new T.Vector3();for(let k of i)b.expandByPoint(q.fromBufferAttribute(p,k));leafBox.set(g,b)}return leafBox.get(g)}
const mainLeaf={Haru:1,Sumi:1,Mori:1,Umi:1,Hana:0},exampleOnly=part=>/^(deco:|soft:cover|stuff)/.test(part||'')
function dressUp(group,v,S,all){
 let inv=new T.Matrix4().makeScale(1/S[0],1/S[1],1/S[2]),scale=new T.Matrix4().makeScale(...S),lift=(v.add||[]).reduce((m,a)=>Math.max(m,a.t==='wheel'?.06:a.t==='foot'?a.h/100:0),0),up=new T.Matrix4().makeTranslation(0,lift/S[1],0),movers=[],units=[]
 // built-in doors and drawers
 let leaves=new Map();for(let m of group.children){let [,t,n]=/^(door|pull|drawer):(\d+)$/.exec(m.userData.part||'')||[];if(!t)continue;let k=(t==='pull'?'door':t)+':'+n;if(!leaves.has(k))leaves.set(k,{key:k,type:t==='pull'?'door':t,parts:[],pulls:[]});let l=leaves.get(k);(t==='pull'?l.pulls:l.parts).push(m)}
 let zones=(v.add||[]).filter(a=>fxTypes[a.t].zone&&zoneFor(v,a)?.kind==='face').map(a=>{let p=placeOf(v,a),u=faceU(a.f,p);return a.f==='f'&&[u-a.w/200,u+a.w/200,p.y,p.y+a.h/100]}).filter(Boolean)
 for(let l of leaves.values()){
  let b=l.parts.reduce((b,m)=>b.union(boxOf(m.geometry)),new T.Box3());l.box=b
  let area=(b.max.x-b.min.x)*S[0]*(b.max.y-b.min.y)*S[1],over=zones.reduce((n,z)=>n+Math.max(0,Math.min(z[1],b.max.x*S[0])-Math.max(z[0],b.min.x*S[0]))*Math.max(0,Math.min(z[3],b.max.y*S[1])-Math.max(z[2],b.min.y*S[1])),0)
  if(l.type==='door'&&over>area*.05){for(let m of l.pulls)m.visible=false;l.fixed=true}
 }
 for(let l of leaves.values()){
  if(l.fixed)continue
  let b=l.box,meshes=[...l.parts,...l.pulls],M=new T.Matrix4(),riders=[],mv={key:l.key,type:l.type,meshes,riders,center:b.getCenter(new T.Vector3()).multiply(new T.Vector3(...S)),k:0}
  let place=(m)=>{m.matrixAutoUpdate=false;m.matrix.copy(up).multiply(M);m.matrixWorldNeedsUpdate=true}
  if(l.type==='door'){
   let c=l.pulls.reduce((b,m)=>b.union(boxOf(m.geometry)),new T.Box3()).getCenter(new T.Vector3()),right=c.x<(b.min.x+b.max.x)/2,hx=right?b.max.x:b.min.x
   // two doors hinged on the same board only open square, so they do not run into each other
   let twin=[...leaves.values()].some(q=>q!==l&&q.type==='door'&&Math.abs((right?q.box.min.x:q.box.max.x)-hx)<.03&&q.box.min.y<b.max.y&&q.box.max.y>b.min.y&&((q.pulls.reduce((b,m)=>b.union(boxOf(m.geometry)),new T.Box3()).getCenter(new T.Vector3()).x<(q.box.min.x+q.box.max.x)/2)!==right)),turn=(right?1:-1)*(twin?1.5:1.92)
   let P=new T.Matrix4().makeTranslation(hx,0,b.min.z),N=new T.Matrix4().makeTranslation(-hx,0,-b.min.z),R=new T.Matrix4()
   mv.turn=turn;mv.reach=(b.max.x-b.min.x)*S[0];mv.move=k=>{M.copy(P).multiply(inv).multiply(R.makeRotationY(turn*k)).multiply(scale).multiply(N)}
  }else{let far=(b.max.z-b.min.z)*.80;mv.reach=far*S[2];mv.move=k=>M.makeTranslation(0,0,far*k)}
  mv.set=k=>{mv.k=k;mv.move(k);meshes.forEach(place);for(let r of riders)r()};mv.M=M;movers.push(mv)
 }
 if(lift)for(let m of group.children)if(m.matrixAutoUpdate)m.position.y+=lift/S[1];else m.matrix.premultiply(up)
 // leaves of a window or a door, numbered; what is put on one swings with it. Measured while everything is shut
 let hubs=hubsOf(group),shutAt=[];if(group.userData.setOpen&&(v.add||[]).some(a=>/^leaf/.test(a.on||''))){let g=group;g.userData.setOpen(0);g.updateMatrixWorld(true);let back=g.matrixWorld.clone().invert();shutAt=hubs.map(h=>back.clone().multiply(h.matrixWorld).invert());g.userData.setOpen(v.open??restOpen(v))}
 // added functions keep their real size whatever the piece is stretched to
 ;(v.add||[]).forEach((a,i)=>{
  let u=fxUnit(a,v),p=placeOf(v,a),own=new T.Matrix4().copy(inv).multiply(fxMatrix(v,a));if((a.t==='flap'||a.t==='slide')&&zoneFor(v,a)?.kind==='face'&&!overLeaf(v,a))own.multiply(new T.Matrix4().makeTranslation(0,0,-.018))
  let host=hostAt(a)<0?movers.find(m=>m.key===a.on):null;u.g.matrixAutoUpdate=false;u.g.userData.fx=i
  let ride=()=>{u.g.matrix.copy(up);if(host)u.g.matrix.multiply(host.M);u.g.matrix.multiply(own);u.g.matrixWorldNeedsUpdate=true};if(host){host.move(host.k);host.riders.push(ride)}ride()
  let leaf=/^leaf:(\d+)$/.exec(a.on||'')?.[1];if(leaf!=null&&shutAt[leaf]){u.g.matrix.copy(shutAt[leaf]).multiply(own);hubs[leaf].add(u.g)}else if(!hostOf(v,a))group.add(u.g)
  units.push(u);u.i=i;if(u.set)movers.push({key:'add:'+i,type:fxLeafy(a.t)?'door':a.t,meshes:[],group:u.g,center:p.clone(),k:0,reach:u.reach,set(k){this.k=k;u.set(k)},fx:i})
 })
 // what sits on another function hangs on its moving part: a lamp on a shelf, a strip on a door
 units.forEach((u,i)=>{let n=hostAt(u.a),h=units[n];if(!h||carried(v.add,i).has(n))return;let to=h.carry||h.g,M=fxMatrix(v,h.a).invert().multiply(fxMatrix(v,u.a));if(h.carry){h.carry.updateMatrix();M.premultiply(h.carry.matrix.clone().invert())}u.g.matrix.copy(M);to.add(u.g)})
 if(group.userData.setOpen){let at=v.open??restOpen(v);movers.push({key:'sash',type:'sash',meshes:[],center:new T.Vector3(),k:at,set(k){this.k=k;group.userData.setOpen(k)}})}
 Object.assign(group.userData,{unit:true,movers,units,lift});return group
}
// names of everything that opens, in reading order: top row first, left to right
function nameMovers(list){
 let kinds={door:'บาน',drawer:'ลิ้นชัก',sash:'บาน'}
 for(let t of ['door','drawer','sash']){
  let all=list.filter(m=>m.type===t);all.sort((a,b)=>Math.abs(a.center.y-b.center.y)>.25?b.center.y-a.center.y:a.center.x-b.center.x||b.center.z-a.center.z)
  all.forEach((m,i)=>m.label=kinds[t]+(all.length>1?' '+(i+1):''))
 }
 return list
}
