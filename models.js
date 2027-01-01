const products=[
['Nami','โซฟา',2,220,90,85,25900,'sofa','#dbcbb4'],['Sora','สตูล',2,95,70,42,6900,'pouf','#d2bfa7'],['Haru','ตู้เก็บของ',2,160,45,210,28900,'cab','#855334'],['Tori','โต๊ะกลาง',2,135,75,38,9900,'block','#835133'],
['Kumo','เตียง',1,165,210,95,24900,'bed','#cb9d6c'],['Nara','เตียง',1,185,215,110,32900,'slat','#976441'],['Rin','เตียง',1,155,210,90,28900,'draw','#b98b63'],['Yume','เตียง',1,180,210,105,34900,'head','#885339'],['Mori','ตู้เสื้อผ้า',1,160,60,215,28900,'ward','#b88c65'],['Hana','ตู้ข้างเตียง',1,54,42,52,4900,'mini','#bc8754'],
['Sumi','ชุดครัว',3,240,65,210,45900,'cab','#be956f'],['Oka','โต๊ะอาหาร',3,165,85,76,15900,'table','#be8b54'],['Umi','ตู้ใต้อ่าง',4,105,55,85,14900,'sink','#a37a55'],['Aki','โต๊ะทำงาน',5,145,65,75,11900,'desk','#b68859'],['Koen','ม้านั่ง',6,150,48,48,6900,'bench','#905435'],['Ito','ชั้นวางของ',7,90,34,130,4900,'shelf','#cdab85'],
['Mado','หน้าต่างบานเปิดคู่',8,120,12,120,8900,'window','#a8713f'],['Kura','หน้าต่างไม้กระดาน',8,110,12,110,7900,'window','#8a5a38'],['Naya','หน้าต่างบานเลื่อน',8,110,12,115,9900,'window','#b98b63'],
['Engawa','หน้าต่างบานเฟี้ยม',8,200,12,200,18900,'window','#976441'],['Kage','หน้าต่างบานเกล็ด',8,120,12,130,9500,'window','#c08a55'],['Sudare','หน้าต่างมู่ลี่ไม้',8,160,12,140,8500,'window','#9a6a42'],
['Tate','ระแนงผนังแนวตั้ง',9,120,2,240,5900,'wall','#b98b63'],['Yoko','ระแนงผนังแนวนอน',9,120,2,100,2900,'wall','#8a5a38'],['Oru','ระแนงพร้อมชั้นวาง',9,100,16,120,4900,'wall','#c69867'],
['Gaku','กรอบรูปเดี่ยว',9,50,3,70,890,'wall','#8a684e'],['Mitsu','กรอบรูปชุด 3 ใบ',9,140,3,60,2290,'wall','#c69867'],['Tana','ชั้นวางลอย',9,80,18,10,1290,'wall','#a37350'],['Hako','ชั้นกล่องติดผนัง',9,70,16,60,1990,'wall','#dbbd95'],
['Kagami','กระจกกลม',9,70,4,70,2490,'wall','#a37350'],['Kake','ราวแขวนผ้า',9,75,8,12,790,'wall','#885339'],['Akari','โคมไฟผนัง',9,16,18,32,1690,'wall','#c69867'],
['Tobira','ประตูบานเปิดเดี่ยว',10,90,10,205,8900,'door','#a8713f'],['Koshi','ประตูบานเกล็ด',10,90,10,205,9900,'door','#b98b63'],['Hikari','ประตูกระจกบานคู่',10,160,10,210,17900,'door','#8a5a38'],
['Shoji','ประตูบานเลื่อนโชจิ',10,240,12,205,19900,'door','#c69867'],['Kurado','ประตูแขวนรางเลื่อน',10,100,10,210,12900,'door','#976441'],['Genkan','ประตูบ้านบานแม่ลูก',10,150,12,215,24900,'door','#7a4a2c']
].map(([name,kind,room,w,d,h,price,type,color],id)=>({name,kind,room,w,d,h,price,type,color,id,mat:1,finish:0,surface:0,qty:1,...(type==='wall'?{opt:0}:{})}))
const rooms=['ทั้งหมด','ห้องนอน','ห้องนั่งเล่น','ห้องครัว','ห้องน้ำ','ห้องทำงาน','สวน','DIY','หน้าต่าง','ของตกแต่ง','ประตู','เด็ก','สัตว์เลี้ยง','ใต้บันได'],roomOrder=[0,1,2,3,4,5,13,11,12,6,7,8,10,9],woods=['ไม้โอ๊ค','ไม้ยางพาราประสาน','ไม้สน','ไม้ผสม','ไม้ HMR','ไม้สน','ไม้สัก'],coats=['กึ่งเงากึ่งด้าน','ด้าน','เงา'],skins=['สีธรรมชาติ','พ่นสี','ลามิเนต','เมลามีน','ทาสี','ไม่ปิดผิว'],colors=['#c69867','#dbbd95','#e1c391','#a37350','#8a684e','#673b22','#eee6d9','#555e50','#32302e']
const full=o=>tidyItem({...products[o.id],...o}),money=n=>Number.isFinite(n)?'฿'+Math.round(n).toLocaleString('th-TH'):'สอบถามราคา' // what a piece costs: cost(v) in price.js
let renderer,T=window.THREE,grain
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
// asking every new shader whether it went well makes the page wait for the graphics card
renderer.debug.checkShaderErrors=false
}catch{}
// only drawn when the picture of the timber (textures/wood) could not be loaded
function grainTex(){if(grain||!renderer)return grain
let c=document.createElement('canvas');c.width=1024;c.height=512;let x=c.getContext('2d'),im=x.createImageData(1024,512)
// straight-grained timber: slow colour drift, growth rings that wander, fine pores. Wraps in both directions.
{let R=(a,b)=>{let v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},N=(u,v,p,q)=>{let i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;f*=f*(3-2*f);g*=g*(3-2*g);let a=(i%p+p)%p,b=(a+1)%p,m=(j%q+q)%q,n=(m+1)%q;return (R(a,m)*(1-f)+R(b,m)*f)*(1-g)+(R(a,n)*(1-f)+R(b,n)*f)*g}
for(let py=0;py<512;py++)for(let px=0;px<1024;px++){
let u=px/1024,v=py/512,w=N(u*3,v*5,3,5)*.9+N(u*7+9,v*11,7,11)*.35,ring=.5+.5*Math.sin((v*9+w*.75)*6.2832),fine=N(u*14,v*230,14,230),pore=N(u*46,v*420+5,46,420)>.86?1:0,drift=N(u*2+3,v*4+7,2,4)
let l=.985-.13*ring**3-.085*fine-.10*pore-.07*drift,k=(py*1024+px)*4;im.data[k]=255*Math.min(1,l+.012);im.data[k+1]=255*Math.min(1,l-.012);im.data[k+2]=255*(l-.045);im.data[k+3]=255}}
x.putImageData(im,0,0)
grain=new T.CanvasTexture(c);grain.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());grain.wrapS=grain.wrapT=T.RepeatWrapping
return grain}
let meshes={},materials=new Map()
// raise this whenever a file in /models changes, so nobody keeps an old copy
const modelsV='?v=131'
// The files are .glb packed with gzip (tools/models/pack.py). Every file is fetched once, when something first needs it
const assetLoads={},asset=name=>assetLoads[name]??=loadAsset(name).catch(e=>{delete assetLoads[name];throw e})
async function loadAsset(name){
 const res=await fetch('models/'+name+'.bin'+modelsV);if(!res.ok)throw Error(name)
 const buf=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),dv=new DataView(buf)
 if(dv.getUint32(0,true)!==0x46546c67)throw Error(name)
 const n=dv.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),offset=n+28
 function read(i){let acc=json.accessors[i],v=json.bufferViews[acc.bufferView],type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5122:Int16Array,5120:Int8Array}[acc.componentType];return new type(buf,offset+v.byteOffset,v.byteLength/type.BYTES_PER_ELEMENT)}
 let baked
 if(json.images?.length){
 let v=json.bufferViews[json.images[0].bufferView],img=await createImageBitmap(new Blob([new Uint8Array(buf,offset+v.byteOffset,v.byteLength)],{type:"image/png"}))
 let tex=new T.Texture(img);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer?.capabilities.getMaxAnisotropy()||1);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true
 baked=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
 if(!renderer){let c=document.createElement('canvas');c.width=img.width;c.height=img.height;let ctx=c.getContext('2d');ctx.drawImage(img,0,0);baked.pixels=ctx.getImageData(0,0,img.width,img.height)}
 }
 meshes[name]=json.nodes.map(node=>{
 let prim=json.meshes[node.mesh].primitives[0],g=new T.BufferGeometry(),col=json.materials[prim.material].name
 if(json.accessors[prim.attributes.POSITION].componentType===5122){
 // compact furniture files: tenth-millimetre positions, byte normals, 1/4096 uv
 let q=read(prim.attributes.POSITION),m=read(prim.attributes.NORMAL),w=read(prim.attributes.TEXCOORD_0),n=q.length/4,P=new Float32Array(n*3),M=new Float32Array(n*3),W=new Float32Array(n*2)
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=q[i*4+k]/1e4;M[i*3+k]=m[i*4+k]/127}W[i*2]=w[i*2]/4096;W[i*2+1]=w[i*2+1]/4096}
 if(/wood/.test(node.extras?.tex)){let k=json.nodes.indexOf(node);for(let i=0;i<n;i++){W[i*2]+=k*.73;W[i*2+1]+=k*.62}} // every board from another part of the plank
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(M,3));g.setAttribute('uv',new T.BufferAttribute(W,2));g.setIndex(new T.BufferAttribute(read(prim.indices),1))
 return {g,col,...node.extras}
 }
 g.setAttribute('position',new T.BufferAttribute(read(prim.attributes.POSITION),3));g.setIndex(new T.BufferAttribute(read(prim.indices),1));g.computeVertexNormals()
 if(baked){g.setAttribute('uv',new T.BufferAttribute(read(prim.attributes.TEXCOORD_0),2));return {g,baked,tag:node.name}}
 let uv=[],p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(n.getY(i))>.55)uv.push(x,z*2);else uv.push(y,(Math.abs(n.getX(i))>.55?z:x)*2)}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return {g,col,...node.extras}
 })
 mendMesh(name,meshes[name])
}
// Joints that are missing in the files: a shelf that did not reach the legs, a rail that ended in the air, a shelf above its board
function mendMesh(name,list){
 for(let {g} of list){let P=g.attributes.position,N=g.attributes.normal,I=g.index?.array;if(!N||!I)continue // and faces that were turned inside out
  for(let t=0;t<I.length;t+=3){let [a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],p=P.array,n=N.array,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,A=Math.hypot(x,y,z);if(A>1e-7&&x*(n[a]+n[b]+n[c])+y*(n[a+1]+n[b+1]+n[c+1])+z*(n[a+2]+n[b+2]+n[c+2])<-.15*A)[I[t+1],I[t+2]]=[I[t+2],I[t+1]]}}
 if(name==='Tori'){let m=list.find(m=>!m.part);if(m){let P=m.g.attributes.position;for(let i=0;i<P.count;i++)P.setX(i,P.getX(i)*1.35);P.needsUpdate=true}}
 if(name==='Koen')list.push({g:bars([[-.56,.191,0,.032,.045,.38,.004],[.56,.191,0,.032,.045,.38,.004]]),col:list[0].col,tex:'wood'})
 if(name==='Heads'){let m=list.find(m=>m.part==='head:3'&&m.tex==='wood');if(m)list.push({...m,g:bars([[0,.7475,.012,1.66,.030,.018,0]])})}
}
function mat(col,wood=false,finish=0,bright=false,metal=false){
 let key=[col,wood,finish,bright,metal].join()
 if(!materials.has(key)){let o={color:col,map:wood?tx.wood||grainTex():null,side:T.DoubleSide,roughness:[.6,.94,.16][finish],metalness:metal?.42:0,emissive:bright?0xffca82:0,emissiveIntensity:bright?1:0};if(wood)surfaced(o,'wood',[1,1.55,.30][finish],[1.5,1.9,.35][finish]);else if(!bright)surfaced(o,'paint',[1.05,1.6,.3][finish],.4);materials.set(key,madeOf(o))}
 return materials.get(key)
}
// one look -> one material. Laminate and melamine come from the panel book, stain keeps the grain, paint covers it.
// k darkens the shade for edges and grooves
function skinMat(look,k=1,metal=false){
 let pp=k===1&&!metal&&ppMaterial(look);if(pp)return pp
 let real=!metal&&renderer?realWood(look):undefined;if(real!=null)return woodMat(real,look.finish||0,k)
 let c=k===1?look.color:shadeOf(look.color,k),f=look.finish||0
 if(!isSolid(look))return isPaint(look)?coatMat(c,'stain',0):mat(c,true,f)
 return coatMat(c,look.surface===4&&!metal?'brush':'spray',f)
}
let brushTex
function coatMat(col,way,film){
 let key=['coat',col,way,film].join();if(materials.has(key))return materials.get(key)
 let o={color:col,side:T.DoubleSide,roughness:way==='stain'?.36:[.46,.86,.15][film]}
 if(way==='stain')o.map=grain||null
 if(way==='brush'&&renderer){ // the faint lines a brush leaves, along the grain
  if(!brushTex){let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d'),r=n=>{let v=Math.sin(n*78.23)*43758.5453;return v-Math.floor(v)};x.fillStyle='#808080';x.fillRect(0,0,256,256);for(let i=0;i<620;i++){let y=r(i)*256,l=40+r(i+.3)*190,a=r(i+.6)*256,h=.6+r(i+.8)*1.5,g=x.createLinearGradient(a,0,a+l,0),q=r(i+.1)<.5?'255,255,255':'0,0,0';g.addColorStop(0,'rgba('+q+',0)');g.addColorStop(.5,'rgba('+q+',.22)');g.addColorStop(1,'rgba('+q+',0)');x.fillStyle=g;for(let d of [-256,0,256])x.setTransform(1,0,0,1,d,0),x.fillRect(a,y,l,h);x.setTransform(1,0,0,1,0,0)}
   brushTex=new T.CanvasTexture(c);brushTex.wrapS=brushTex.wrapT=T.RepeatWrapping;brushTex.repeat.set(1.6,1.6);brushTex.anisotropy=4}
  Object.assign(o,{bumpMap:brushTex,bumpScale:.55})}
 if(way==='stain')surfaced(o,'wood',.86,1.2,1);else{let b=o.bumpMap;surfaced(o,'paint',[.9,1.5,.24][film],[.45,.7,.16][film],1);if(b&&o.normalMap){delete o.normalMap;Object.assign(o,{bumpMap:b,bumpScale:.8})}}
 let m=madeOf(o);materials.set(key,m);return m
}
// which part of the piece a mesh belongs to; null = it always keeps its own colour
const homeColor=id=>{let p=products[id];return (p.like!=null&&p.room===1?products[p.like]:p).color.toLowerCase()}
// the box behind the front of a drawer (a round wooden knob is not part of it)
const trayKey=(p,tex,col)=>tex==='plainwood'&&col!=='#8a5a38'&&p.startsWith('drawer:')?'tray:'+p.slice(7):null
function partKey(id,{col,tex,part}){
 let own=col==='#010203'||col.toLowerCase()===homeColor(id),p=part||''
 if(products[id].make){ // drawn from the pattern book: every part carries its name
  if(p.startsWith('pull:')||tex==='metal'&&/^(drawer|handle)/.test(p))return 'handle'
  if(tex==='metal')return p?'metal':null
  if(/^(door|drawer):/.test(p))return tex==='wood'?p:trayKey(p,tex,col)
  return tex==='knit'||tex==='cane'||tex==='glass'||tex==='stone'||tex==='ceramic'||!p?null:p
 }
 if(p.startsWith('head:'))return own?'head':tex==='fabric'?'pad':null
 if(p.startsWith('pull:'))return 'handle'
 if(/^(door|drawer):/.test(p))return tex==='wood'?p:trayKey(p,tex,col)
 if(/^(leg|top|board|slat|frame|seat|rest)(:|$)/.test(p))return p
 if(p)return null
 if(tex==='fabric')return id<2?'cushion':null
 if(tex==='wood')return own||id<2?'frame':null
 if(tex==='plainwood')return [2,8,9,10,12].includes(id)?'inner':null
 if(tex==='plain'&&col==='#26221f')return 'plinth'
 if(tex==='metal'&&(id===15||id===8))return 'metal'
 return null
}
const lumOf=h=>{let [r,g,b]=rgbOf(h);return .3*r+.59*g+.11*b}
function partSkin(v,m,key){
 let {col,tex}=m,base=products[v.id],look=key&&lookFor(v,key),own=col==='#010203'||col.toLowerCase()===homeColor(v.id)
 if(!look)return tex==='wood'?mat(col,true,0):partMat(col,tex,v.finish)
 // fronts that a design has in another colour keep it until the piece or the front is given one
 if(base.make?.face===col&&look.color===base.color&&(look.surface||0)===(base.surface||0)&&!look.panel)return partMat(col,'plain',v.finish)
 if(isFabric(key)){if(key==='pad')return partMat(shadeOf(look.color,1),tex,0);if(look.color.toLowerCase()===base.color.toLowerCase())return partMat(col,tex,0);return partMat(own?look.color:shadeOf(look.color,Math.min(1,lumOf(col)/lumOf(base.color))),tex,0)}
 if(tex==='metal'||tex==='plain')return skinMat(look,1,true)
 let dark=!own&&!(v.id<2)&&col==='#4a3022' // the shaded back of a slatted door
 return dark?isPaint(look)?skinMat(look,.45):mat(col,true,0):skinMat(look)
}
// woven, knitted and stone surfaces drawn once and shared
// painted steel stays painted; brass, steel and copper reflect in their own colour, which is much lighter than the shade on a card
const metalTone=c=>{let q=new T.Color(c),h=q.getHSL({});return h.l<.10?q.lerp(new T.Color('#5a5653'),.35):q.lerp(new T.Color('#fff4e2'),.10)}
const surfaceMaps={}
function surfaceMap(kind){
 if(!renderer||!['fabric','knit','stone'].includes(kind))return null
 let w=kind==='fabric'?'cloth':kind;if(tx[w])return {map:tx[w],normalMap:tx[w+'-n'],aoMap:tx[w+'-m']}
 if(surfaceMaps[kind])return surfaceMaps[kind]
 let S=256,make=(f,color)=>{let c=document.createElement('canvas');c.width=c.height=S;let x=c.getContext('2d'),d=x.createImageData(S,S);for(let i=0;i<S*S;i++){let l=255*Math.max(0,Math.min(1,f(i%S,i/S|0)));d.data.set([l,l,l,255],i*4)}x.putImageData(d,0,0);let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=T.SRGBColorSpace;return t}
 let r=(a,b)=>{let v=Math.sin(a*12.99+b*78.23)*43758.55;return v-Math.floor(v)},n=6.2832/S
 let weave=(x,y)=>{let a=x>>2,b=y>>2,over=(a+b)%2,u=(x%4+.5)/4,v=(y%4+.5)/4;return .5+.5*Math.sin((over?v:u)*Math.PI)*(.72+.28*r(over?b:a,over?a>>2:b>>2))}
 let knit=(x,y)=>{let u=x%16/16,v=(y+(u<.5?u:1-u)*14)%12/12;return .35+.65*Math.sin(u%.5*2*Math.PI)**.6*(.6+.4*Math.sin(v*Math.PI))}
 let stone=(x,y)=>.965-.07*(r(x>>1,y>>1)>.95)-.035*(r((x>>2)+9,y>>2)>.9)+.02*r(x,y)
 let f={fabric:weave,knit,stone}[kind],rep={fabric:[9,4.5],knit:[5,2.5],stone:[2,1]}[kind],out={map:make(kind==='stone'?f:(x,y)=>.80+.20*f(x,y),true),bump:make(f)}
 for(let t of [out.map,out.bump])t.repeat.set(...rep)
 return surfaceMaps[kind]=out
}
// cloth, leather and stone are laid on from three sides at their real size (pictures per metre), whatever the shape or stretch of the part
const triK={fabric:3.33,knit:5,leather:4.2,stone:1}
// the pieces of surface that hang together: for every corner the number of its piece, and what is known of each piece
function shellsOf(g){
 let I=g.index?.array,P=g.attributes.position,U=g.attributes.uv,n=P.count,up=new Int32Array(n);for(let i=0;i<n;i++)up[i]=i
 let top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},join=(a,b)=>{a=top(a);b=top(b);if(a!==b)up[Math.max(a,b)]=Math.min(a,b)}
 if(!I){let at=new Map();for(let i=0;i<n;i++){let k=[P.getX(i),P.getY(i),P.getZ(i),U.getX(i),U.getY(i)].map(q=>Math.round(q*2e4)).join();at.has(k)?join(i,at.get(k)):at.set(k,i)}}
 for(let t=0,N=I?I.length:n;t<N;t+=3){let [a,b,c]=I?[I[t],I[t+1],I[t+2]]:[t,t+1,t+2];join(a,b);join(a,c)}
 for(let i=0;i<n;i++)up[i]=top(i);return up
}
// A part that is stretched keeps its grain: the picture moves on by exactly as much as each face grows
const trueGeo=new WeakMap()
function trueUV(g,S){
 if(S.every(n=>Math.abs(n-1)<.015)||!g.attributes.uv)return g
 let own=trueGeo.get(g),k=S.map(n=>n.toFixed(3)).join();if(!own)trueGeo.set(g,own=new Map());if(own.has(k))return own.get(k);if(own.size>6)own.delete(own.keys().next().value)
 let p=g.attributes.position,U=g.attributes.uv,n=p.count,I=g.index?.array,N=I?I.length:n,G=new Float32Array(n*7),out=new Float32Array(n*2),own1=shellsOf(g),mid={},a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3()
 for(let t=0;t<N;t+=3){let [i,j,l]=I?[I[t],I[t+1],I[t+2]]:[t,t+1,t+2];a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j).sub(a);c.fromBufferAttribute(p,l).sub(a);let nn=q.crossVectors(b,c).lengthSq();if(nn<1e-16)continue
  // how fast u and v run along x, y and z on this triangle
  let e=r.crossVectors(c,q).divideScalar(nn).toArray(),f=r.crossVectors(q,b).divideScalar(nn).toArray(),w=Math.sqrt(nn)
  for(let h=0;h<2;h++){let o=h?U.getY(i):U.getX(i),d1=(h?U.getY(j):U.getX(j))-o,d2=(h?U.getY(l):U.getX(l))-o;for(let m of [i,j,l])for(let x=0;x<3;x++)G[m*7+h*3+x]+=(e[x]*d1+f[x]*d2)*w}
  for(let m of [i,j,l])G[m*7+6]+=w;let C=mid[own1[i]]??=[0,0,0,0,0,0,0,0];for(let m of [i,j,l]){C[0]+=p.getX(m)*w;C[1]+=p.getY(m)*w;C[2]+=p.getZ(m)*w;C[3]+=w}let N1=[q.x,q.y,q.z];for(let x=0;x<3;x++)C[4+x]+=N1[x];C[7]+=w}
 // a round part grows about its own middle; where it goes to does not pull at the picture
 for(let k in mid){let C=mid[k],flat=Math.hypot(C[4],C[5],C[6])>C[7]*.97;for(let x=0;x<3;x++)C[x]=flat?0:C[x]/C[3]}
 for(let i=0;i<n;i++){let w=G[i*7+6]||1,C=mid[own1[i]]||[0,0,0],P=[(p.getX(i)-C[0])*(S[0]-1),(p.getY(i)-C[1])*(S[1]-1),(p.getZ(i)-C[2])*(S[2]-1)];for(let h=0;h<2;h++){let o=h?U.getY(i):U.getX(i);for(let x=0;x<3;x++)o+=G[i*7+h*3+x]/w*P[x];out[i*2+h]=o}}
 let copy=new T.BufferGeometry();for(let k in g.attributes)copy.setAttribute(k,g.attributes[k]);if(g.index)copy.setIndex(g.index);copy.setAttribute('uv',new T.BufferAttribute(out,2));own.set(k,copy);return copy
}
// Timber that shows its staves has to be true to size on every part. Where a part was drawn with a picture that runs too fast or too
// slow (turned legs, bars) it is set right here, each piece of surface by itself. S: how much the part is stretched when it is shown
const evenGeo=new WeakMap()
function evenUV(g,S){
 if(!g.attributes.uv)return g;let own=evenGeo.get(g),key=S.map(n=>n.toFixed(3)).join();if(!own)evenGeo.set(g,own=new Map());if(own.has(key))return own.get(key);if(own.size>6)own.delete(own.keys().next().value)
 let p=g.attributes.position,U=g.attributes.uv,I=g.index?.array,N=I?I.length:p.count,id=shellsOf(g),sum={},a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3(),k=new T.Vector3(...S),bad=false
 for(let t=0;t<N;t+=3){let [i,j,l]=I?[I[t],I[t+1],I[t+2]]:[t,t+1,t+2];a.fromBufferAttribute(p,i).multiply(k);b.fromBufferAttribute(p,j).multiply(k).sub(a);c.fromBufferAttribute(p,l).multiply(k).sub(a);let nn=q.crossVectors(b,c).lengthSq();if(nn<1e-14)continue
  let e=r.crossVectors(c,q).divideScalar(nn).toArray(),f=r.crossVectors(q,b).divideScalar(nn).toArray(),w=Math.sqrt(nn),s=sum[id[i]]??=[[],[],0,0,0,0];s[2]+=q.x;s[3]+=q.y;s[4]+=q.z;s[5]+=w
  for(let h=0;h<2;h++){let o=h?U.getY(i):U.getX(i),d1=(h?U.getY(j):U.getX(j))-o,d2=(h?U.getY(l):U.getX(l))-o;s[h].push([Math.hypot(e[0]*d1+f[0]*d2,e[1]*d1+f[1]*d2,e[2]*d1+f[2]*d2)/(h+1),w])}}
 // what most of the surface has; narrow strips along the edges do not count
 let most=l=>{let all=0,c=0;l=l.filter(q=>q[0]>.03).sort((x,y)=>x[0]-y[0]);for(let q of l)all+=q[1];for(let q of l){c+=q[1];if(c>=all/2)return Math.abs(q[0]-1)>.06?1/q[0]:1}return 1}
 // a wide turned part (a cone, a foot like a plate) is cut out of a block of staves: seen from the side or from above, never wound around it
 let turned=([,l,x,y,z,all])=>{if(all<.06||Math.hypot(x,y,z)>all*.99)return false;l=[...l].sort((x,y)=>x[0]-y[0]);let c=0,at=k=>{c=0;for(let q of l){c+=q[1];if(c>=all*k)return q[0]}return 1};return at(.85)>1.45*Math.max(.05,at(.15))}
 let block=false;for(let i in sum){let s=sum[i],cut=turned(s);block||=cut;sum[i]=[most(s[0]),most(s[1]),cut];if(cut||sum[i][0]!==1||sum[i][1]!==1)bad=true}
 if(!bad){own.set(key,g);return g}
 if(block){let h=g.index?g.toNonIndexed():g.clone(),P=h.attributes.position,V=h.attributes.uv;for(let t=0;t<N;t+=3){let s=sum[id[I?I[t]:t]]||[1,1];if(!s[2]){for(let m=t;m<t+3;m++)V.setXY(m,V.getX(m)*s[0],V.getY(m)*s[1]);continue}
   a.fromBufferAttribute(P,t).multiply(k);b.fromBufferAttribute(P,t+1).multiply(k).sub(a);c.fromBufferAttribute(P,t+2).multiply(k).sub(a);q.crossVectors(b,c).normalize();let up=Math.abs(q.y)>.72,side=Math.abs(q.x)>Math.abs(q.z);for(let m=t;m<t+3;m++){a.fromBufferAttribute(P,m).multiply(k);up?V.setXY(m,a.x+.41,a.z*2+.3):V.setXY(m,a.y+(side?.77:.2),(side?a.z:a.x)*2+(side?.9:.1))}}
  own.set(key,h);return h}
 let out=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){let s=sum[id[i]]||[1,1];out[i*2]=U.getX(i)*s[0];out[i*2+1]=U.getY(i)*s[1]}
 let copy=new T.BufferGeometry();for(let n in g.attributes)copy.setAttribute(n,g.attributes[n]);if(g.index)copy.setIndex(g.index);copy.setAttribute('uv',new T.BufferAttribute(out,2));own.set(key,copy);return copy
}
function evenGrain(root){
 if(!renderer)return root;let maps=realWoods.map((w,i)=>w?.full&&woodPics[i]?.map).filter(Boolean);if(!maps.length)return root;let S=new T.Vector3(),seen=false
 root.traverse(m=>{let q=m.isMesh&&[m.material].flat()[0];if(!q?.map||!maps.includes(q.map))return;if(!seen){root.updateMatrixWorld(true);seen=true}S.setFromMatrixScale(m.matrixWorld);m.geometry=evenUV(m.geometry,S.toArray())});return root
}
function partMat(col,tex,finish){
 if(tex==='wood'||tex==='plainwood')return mat(col,true,finish)
 let key='part.'+col+tex;if(materials.has(key))return materials.get(key)
 let o={color:col,side:T.DoubleSide,roughness:.8},s=surfaceMap(tex),tri=null
 if(s&&!s.normalMap)Object.assign(o,{map:s.map,...(s.bump?{bumpMap:s.bump,bumpScale:tex==='knit'?2.2:tex==='fabric'?1.1:.2}:{}),roughness:tex==='stone'?.42:.96})
 if(tex==='metal')Object.assign(o,{metalness:.35,roughness:.32});if(tex==='ceramic')o.roughness=.3;if(tex==='glass')o.roughness=.08
 if(tex==='glassjar')Object.assign(o,{transparent:true,opacity:.75,roughness:.1});if(tex==='glow')Object.assign(o,{emissive:0xffc27a,emissiveIntensity:.9})
 let as={fabric:['cloth',1,2.2,.5],knit:['knit',1,3.4,.4],cane:['cane',1,2.4,.8],stone:['stone',1,.35,1],metal:['metal',1,.5,1.1],plain:['paint',1.15,.5,.9],ceramic:['paint',.2,.08,1],leather:['leather',.92,1,1]}[tex]
 if(as&&triK[tex]&&tx[as[0]+'-m'])tri=as;else if(as)surfaced(o,...as);else if(tx.wood&&/^glass/.test(tex))Object.assign(o,{envMap:shine(),envMapIntensity:1.1,roughness:.04})
 if(tex==='metal'&&tx.wood)Object.assign(o,{metalness:1,color:metalTone(col)})
 if(tri)Object.assign(o,{roughness:tri[1],envMap:shine(),envMapIntensity:tri[3]})
 let m=madeOf(o,{kind:tex,fuzz:tex==='fabric'||tex==='knit',...(tri?{tri:[tri[0],triK[tex],tri[2]/txDeep[tri[0]]]}:{})});materials.set(key,m);return m
}
function furniture(v,all=false){
 if(isProp(v))return propUnit(v)
 if(isWindow(v))return evenGrain(dressUp(settleFaces(windowUnit(v),true),v,[1,1,1],all))
 if(products[v.id].type==='wall')return evenGrain(dressUp(settleFaces(decorUnit(v)),v,[1,1,1],all))
 let base=products[v.id],bed=bedOf[v.id],S=sizeOf(v),group=new T.Group()
 function add(to,{g,col,tex,part}){
 let key=partKey(v.id,{col,tex,part}),m=partSkin(v,{col,tex},key),K=to.userData.stretch||S,mesh=new T.Mesh(m.panel?ppMesh(g,K):m.normalMap&&/wood|metal|cane/.test(tex)?trueUV(g,K):g,m);if(key)mesh.userData.look=key
 mesh.receiveShadow=true;mesh.castShadow=tex!=='glow';mesh.userData.product=v.id;mesh.userData.tex=tex;if(part)mesh.userData.part=part;to.add(mesh)}
 for(let m of trimmed(v,fronted(v,faced(v,leafList(v))))){
 if(m.tex==='none')continue
 if(all&&m.part?.startsWith('deco:'))continue // what stands on it comes from the list of props
 if(bed&&(/^(frame|leg)$/.test(m.part)&&v.box||m.part?.startsWith('deco:')||m.part?.startsWith('soft:')&&v.foam===0&&!all))continue
 add(group,m)}
 if(bed){
 let un=new T.Matrix4().makeScale(1/S[0],1/S[1],1/S[2]),sub=M=>{let g=new T.Group();g.matrixAutoUpdate=false;g.matrix.copy(un).multiply(M);group.add(g);return g}
 if(v.box){let b=boxBase(v);b.matrixAutoUpdate=false;b.matrix.copy(un);group.add(b)}
 if(v.head!==9){
 let tall=v.h/heads[v.head][1],h=sub(new T.Matrix4().makeTranslation(0,0,-v.d/200+(v.head>9?.0135:0)).multiply(new T.Matrix4().makeScale(v.w/170,tall,1)));h.userData.head=true;h.userData.stretch=[v.w/170,tall,1]
 for(let m of v.head>9?headMeshes():meshes.Heads)if(m.part==='head:'+v.head)add(h,m)
 // books and a lamp on the bookcase headboard
 if(v.head===3&&!all&&v.id===7){let q=sub(new T.Matrix4().makeTranslation(0,0,-v.d/200).multiply(new T.Matrix4().makeScale(v.w/180,tall,1)).multiply(new T.Matrix4().makeTranslation(0,0,1.05)));q.userData.example=true;for(let m of meshes.Yume)if(m.part?.startsWith('deco:'))add(q,m)}
 }
 }
 group.scale.set(...S);return evenGrain(dressUp(settleFaces(group),v,S,all))
}
function lights(scene,inside){
 let env=shine(),key=new T.DirectionalLight(env?inside?0xffffff:0xfff9f0:0xffedd2,env?inside?1.62:1.6:inside?2.65:2)
 key.position.set(-5,inside?3.65:8,inside?.9:4)
 key.castShadow=true;Object.assign(key.shadow.camera,{left:-4.7,right:4.7,top:4.7,bottom:-4.7,near:.15,far:18});key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(gfx.shadow,gfx.shadow);key.shadow.bias=-.00035;key.shadow.normalBias=.008;key.shadow.radius=inside?4.2:3.4 // how large the light is
 scene.userData.envFill=inside?.86:.57;if(inside)scene.userData.aoGain=.62;scene.environment=env;scene.add(key)
 if(!env)scene.add(new T.HemisphereLight(0xfffaf2,0xe3cbb1,inside?1.32:1.85))
 let fill=new T.DirectionalLight(0xf5f8ff,env?inside?.92:.80:.64);fill.position.set(4,3,6);scene.add(fill)
 return key
}
function render3(canvas,scene,cam,w,h){
 if(!renderer){software(canvas,scene,cam,w,h);if(scene.userData.picked&&!scene.userData.renderPhoto)glowPicked(canvas,scene,cam,canvas.width,canvas.height);return}
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false)
 gfxWatch();gardenFrame(scene,cam,w,h);sunFrame(scene);if(surround(scene,cam,w,h)){let bg=scene.background,ac=renderer.autoClear;scene.background=null;renderer.autoClear=false;renderer.render(scene,cam);renderer.autoClear=ac;scene.background=bg}else renderer.render(scene,cam);sunU.sunOn.value=0
 if(gfx.ao&&!scene.userData.noContact)contact(scene,cam,w,h)
 let ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);ctx.drawImage(renderer.domElement,0,0)
 if(scene.userData.picked&&!scene.userData.renderPhoto)glowPicked(canvas,scene,cam,w,h)
}
function model(o,canvas,a=.56,p=.38,z=1,small=false,dressed=false){
 let W=small?720:Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))),H=small?520:Math.max(1,Math.round(canvas.clientHeight*Math.min(devicePixelRatio,2)))
 if(small&&isDecor(o)){a*=.7;p=.22}
 let {w,d,h}=o,size=Math.max(Math.hypot(w,d)*H/W,h*Math.cos(p)+Math.hypot(w,d)*Math.sin(p))*1.18/z/100
 let scene=new T.Scene(),cam=new T.OrthographicCamera(-size*W/H/2,size*W/H/2,size/2,-size/2,.01,70)
 cam.position.set(Math.sin(a)*Math.cos(p)*18,h/200+Math.sin(p)*18,Math.cos(a)*Math.cos(p)*18);cam.lookAt(0,h/200,0)
 if(!small&&roomEdit?.preview){let g=roomEdit.preview;bakedStyle(g,o,g.userData.base);scene.add(g)}else {let g=furniture(showcase(o,dressed),true);if(isDecor(o))for(let m of g.children)if(m.userData.beam)m.visible=false;setExamples(g,o,dressed);scene.add(calmGlow(g));if(dressed)for(let q of examples(o))scene.add(q)}let key=lights(scene,false);key.position.set(-2.7,9,3.6)
 let floor=new T.Mesh(new T.PlaneGeometry(25,25),new T.ShadowMaterial({opacity:.17}));if(isDecor(o)){floor.position.z=-d/200-.001;key.position.set(-1.6,4.2,10)}else{floor.rotation.x=-Math.PI/2;floor.position.y=-.002}floor.receiveShadow=true;scene.add(floor)
 render3(canvas,scene,cam,W,H);key.shadow.dispose();floor.geometry.dispose();floor.material.dispose()
}
function software(canvas,scene,cam,w,h){
 let k=scene.userData.renderPhoto?1:Math.min(1,1800/w,1450/h);w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h),dst=frame.data,depth=new Float32Array(w*h).fill(Infinity),light=new T.Vector3(-5,5,2).normalize()
 scene.updateMatrixWorld();cam.updateMatrixWorld()
 const VP=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const dynamic=[],sig=[w,h,...VP.elements].join('/'),cache=!scene.userData.renderPhoto&&scene.userData.resident&&scene.backdrop
 function raster(m){
 if(!m.isMesh||m.material.isShadowMaterial)return
 let a=m.geometry.attributes.position,idx=m.geometry.index?.array||Array.from({length:a.count},(_,i)=>i),mat=m.material,color=(mat.color||new T.Color(1,1,1)).clone().convertLinearToSRGB(),mv=new T.Matrix4().multiplyMatrices(VP,m.matrixWorld),normal=new T.Matrix3().getNormalMatrix(m.matrixWorld)
 let pts=[],tex=mat.pixels,uv=m.geometry.attributes.uv,lit=m.userData.resident&&!tex&&!mat.transparent,nn=new T.Vector3()
 // Evaluate the same four Blender joint weights for browsers without WebGL.
 let skin=m.isSkinnedMesh,rig=skin&&m.skeleton,sm,wi,ji
 if(skin){rig.update();sm=rig.boneMatrices;wi=m.geometry.attributes.skinWeight.array;ji=m.geometry.attributes.skinIndex.array;mv.copy(VP);lit=true}
 const blended=new T.Vector3()
 for(let i=0;i<a.count;i++){
  let v=new T.Vector4(a.getX(i),a.getY(i),a.getZ(i),1)
  if(skin){
   let px=v.x,py=v.y,pz=v.z
   v.set(0,0,0,1);nn.fromBufferAttribute(m.geometry.attributes.normal,i);blended.set(0,0,0)
   for(let j=i*4;j<i*4+4;j++){
    let w=wi[j],k=ji[j]*16;if(w===0)break
    v.x+=w*(sm[k]*px+sm[k+4]*py+sm[k+8]*pz+sm[k+12])
    v.y+=w*(sm[k+1]*px+sm[k+5]*py+sm[k+9]*pz+sm[k+13])
    v.z+=w*(sm[k+2]*px+sm[k+6]*py+sm[k+10]*pz+sm[k+14])
    blended.x+=w*(sm[k]*nn.x+sm[k+4]*nn.y+sm[k+8]*nn.z)
    blended.y+=w*(sm[k+1]*nn.x+sm[k+5]*nn.y+sm[k+9]*nn.z)
    blended.z+=w*(sm[k+2]*nn.x+sm[k+6]*nn.y+sm[k+10]*nn.z)
   }
   blended.normalize()
   v.light=.78+.32*Math.max(0,blended.dot(light))+.09*blended.y;if(m.geometry.attributes.color)v.light*=m.geometry.attributes.color.getX(i)**.4545
  }else if(lit){nn.fromBufferAttribute(m.geometry.attributes.normal,i).applyNormalMatrix(normal);v.light=.72+.32*Math.max(0,nn.dot(light))+.11*nn.y}
  v.applyMatrix4(mv)
  if(tex){let U=uv.getX(i),V=uv.getY(i);if(mat.panel){U=U*mat.map.repeat.x+mat.map.offset.x;V=V*mat.map.repeat.y+mat.map.offset.y}v.u=U*(tex.width-.001);v.v=V*(tex.height-.001)}
  pts.push(v)
 }

 for(let i=0;i<idx.length;i+=3){
 let q=[pts[idx[i]],pts[idx[i+1]],pts[idx[i+2]]]
 if(q.every(p=>p.z<-p.w))continue
 if(q.some(p=>p.z<-p.w)){let out=[];for(let j=0;j<3;j++){let p=q[j],r=q[(j+1)%3],da=p.w+p.z,db=r.w+r.z;if(da>=0)out.push(p);if((da<0)!=(db<0)){let f=da/(da-db),s=p.clone().lerp(r,f);if(lit)s.light=p.light+f*(r.light-p.light);if(tex){s.u=p.u+f*(r.u-p.u);s.v=p.v+f*(r.v-p.v)}out.push(s)}}q=out}
 let L=new T.Vector3().fromBufferAttribute(m.geometry.attributes.normal,idx[i]).applyNormalMatrix(normal)
 let f=mat.emissiveIntensity===1&&mat.emissive?.getHex()?1:.69+.36*Math.max(0,L.dot(light))+.09*L.y
 let v=q.map(p=>[(p.x/p.w+1)*w*.5,(1-p.y/p.w)*h*.5,p.z/p.w])
 for(let j=2;j<v.length;j++){
 let [[x,y,z],[b,c,d],[e,g,l]]=[v[0],v[j-1],v[j]],det=(c-g)*(x-e)+(e-b)*(y-g)
 if(Math.abs(det)<.001)continue
 let x0=Math.max(0,Math.floor(Math.min(x,b,e))),x1=Math.min(w,Math.ceil(Math.max(x,b,e))),y0=Math.max(0,Math.floor(Math.min(y,c,g))),y1=Math.min(h,Math.ceil(Math.max(y,c,g)))
 for(let Y=y0;Y<y1;Y++)for(let X=x0;X<x1;X++){
 let u=((c-g)*(X+.5-e)+(e-b)*(Y+.5-g))/det,t=((g-y)*(X+.5-e)+(x-e)*(Y+.5-g))/det
 if(u<0||t<0||u+t>1)continue
 let Z=u*z+t*d+(1-u-t)*l,I=Y*w+X;if(Z>=depth[I])continue
 if(mat.transparent&&mat.opacity<1){I*=4;for(let ch=0;ch<3;ch++)dst[I+ch]*=1-mat.opacity;continue}
 let deep=depth[I];depth[I]=Z;I*=4;if(tex){let A=u/q[0].w,B=t/q[j-1].w,C=(1-u-t)/q[j].w,S=A+B+C;let tx=(A*q[0].u+B*q[j-1].u+C*q[j].u)/S,ty=(A*q[0].v+B*q[j-1].v+C*q[j].v)/S;if(mat.panel){tx=ppWrap(tx/tex.width)*(tex.width-1);ty=ppWrap(ty/tex.height)*(tex.height-1)}let M=((ty|0)*tex.width+(tx|0))*4;if(mat.transparent&&tex.data[M+3]<255){let k=tex.data[M+3]/255;depth[I/4]=deep;for(let ch=0;ch<3;ch++)dst[I+ch]=dst[I+ch]*(1-k)+tex.data[M+ch]*k;continue}let brightness=mat.panel?Math.min(1.12,Math.max(.47,f)):skin?A*q[0].light/S+B*q[j-1].light/S+C*q[j].light/S:1;dst[I]=tex.data[M]*brightness*(mat.tinted?color.r:1);dst[I+1]=tex.data[M+1]*brightness*(mat.tinted?color.g:1)*(skin?.955:1);dst[I+2]=tex.data[M+2]*brightness*(mat.tinted?color.b:1)*(skin?.898:1);dst[I+3]=255;continue}if(lit)f=u*q[0].light+t*q[j-1].light+(1-u-t)*q[j].light;dst[I]=color.r*f*255;dst[I+1]=color.g*f*255;dst[I+2]=color.b*f*255;dst[I+3]=255
 }
 }
 }
 }
 if(cache&&cache.sig===sig){
  dst.set(cache.data);depth.set(cache.depth)
  scene.traverseVisible(m=>{if(m.userData.resident)dynamic.push(m)})
 }else{
  scene.traverseVisible(m=>{if(m.userData.resident)dynamic.push(m);else raster(m)})
  if(!scene.userData.renderPhoto&&scene.userData.resident)scene.backdrop={sig,data:dst.slice(),depth:depth.slice()}
 }
 dynamic.forEach(raster)
 if(scene.userData.renderPhoto)softenRoomCorners(dst,depth,w,h,cam)
 ctx.putImageData(frame,0,0)
}
function thumb(v){return '<wood-object data-spec="'+esc(JSON.stringify({...v,qty:1}))+'"></wood-object>'}
// ---- what has to be here before something can be drawn. A page only waits for its own pieces; the rest follows while it is looked at
const everything={done:false,tx:false}
const modelNames=()=>['Props','Heads',...goods.filter(p=>!['window','wall','door'].includes(p.type)&&!p.make&&p.like==null).map(p=>p.name)]
const assetsOf=v=>{let p=products[v.id];if(p.prop)return p.cool||p.stairs||p.kit?[]:['Props'];if(p.make||['window','wall','door'].includes(p.type))return [];let n=(p.like!=null?products[p.like]:p).name;return isBed(v)?[n,'Heads','Yume']:[n]}
const withPanel=s=>/"panel":"/.test(s)
const here=v=>everything.tx&&(everything.done||assetsOf(v).every(n=>Object.hasOwn(meshes,n)))&&(!!ppAtlas.naturalWidth||!withPanel(JSON.stringify(v)))&&woodsHere(JSON.stringify(v))
const bring=(v,...more)=>Promise.all([txReady,withPanel(JSON.stringify(v))&&ppReady(),...woodsCome(JSON.stringify(v)),...assetsOf(v).concat(more).map(asset)]).then(()=>{everything.tx=true})
let bringing
function bringAll(){
 let kept='';try{kept=Object.values(localStorage).join()}catch{}
 let book=ppReady() // the pages of the panel book are only waited for when a room uses one
 return bringing??=Promise.all([(user||withPanel(kept))&&book,...woodsCome(kept),txReady,timberReady(),loadResident(),...modelNames().map(asset)]).then(()=>{everything.tx=everything.done=true},e=>{bringing=null;throw e})
}
// pictures are drawn just before they come into view, a few per frame, and only the latest ones keep their pixels
const drawnModels=new Set(),waiting=[],keepModels=matchMedia('(max-width:760px)').matches?36:70
function drawWaiting(){
 let t=performance.now(),n=3;while(n--&&waiting.length&&performance.now()-t<9){let el=waiting.shift();el.queued=false;if(el.seen&&el.isConnected)el.show(.56)}
 for(let el of drawnModels){if(drawnModels.size<=keepModels)break;if(!el.seen){drawnModels.delete(el);el.c.width=18;el.c.height=13}}
 if(waiting.length)requestAnimationFrame(drawWaiting)
}
const observeModels=new IntersectionObserver(rows=>{for(let {target:el,isIntersecting} of rows){el.seen=isIntersecting;if(isIntersecting&&!drawnModels.has(el)&&!el.queued){el.queued=true;waiting.push(el);if(waiting.length===1)requestAnimationFrame(drawWaiting)}}},{rootMargin:'420px 0px'})
// a long list grows as it is scrolled: html(v) for every item, wire(element,v) when it needs handlers
function growList(box,list,html,wire,step=24){
 let at=0,end=document.createElement('i');end.className='listEnd';box.replaceChildren(end)
 let more=()=>{let part=list.slice(at,at+step);at+=part.length;let t=document.createElement('template');t.innerHTML=part.map(html).join('');let made=[...t.content.children];end.before(t.content);made.forEach((e,i)=>wire?.(e,part[i]));if(at>=list.length){eye.disconnect();end.remove()}else{eye.unobserve(end);eye.observe(end)}}
 let eye=new IntersectionObserver(r=>{if(r.some(e=>e.isIntersecting)&&end.isConnected)more()},{rootMargin:'600px 0px'});more()
}
customElements.define('wood-object',class extends HTMLElement{
 connectedCallback(){
 this.item=full(JSON.parse(this.dataset.spec))
 this.c=document.createElement('canvas');this.c.setAttribute('aria-label',this.item.name);this.replaceChildren(this.c);observeModels.observe(this)
 this.onpointermove=e=>{if(e.pointerType==='mouse'){let rect=this.getBoundingClientRect();this.show(.56+2*(.5-(e.clientX-rect.left)/rect.width))}}
 this.onpointerleave=()=>this.show(.56)
 }
 show(a,dressed){if(this.isConnected){
 if(!here(this.item)){if(!this.wait){this.wait=true;bring(this.item).then(()=>{this.wait=false;if(this.seen&&this.isConnected&&!this.queued){this.queued=true;waiting.push(this);if(waiting.length===1)requestAnimationFrame(drawWaiting)}},()=>{this.wait=false})}return}
model(this.item,this.c,a,.38,1,true,dressed);drawnModels.delete(this);drawnModels.add(this)}}
 disconnectedCallback(){observeModels.unobserve(this);drawnModels.delete(this)}
})
