// Things that hang on a wall: slat panels, picture frames, small shelves, a mirror, hooks and a lamp.
// Built from the size the customer picks, so slats keep their real width and only their number changes.
// v.up: a thing that usually stands somewhere, hung on the wall by the customer. Light and shallow things can be
const canHang=v=>{let p=products[v.id];return p.type!=='wall'&&!isWindow(v)&&!p.drape&&!p.ceil&&!p.stairs&&(p.prop?p.group==='สุขภัณฑ์'?v.h>=4&&v.d<=100&&!/^(squat|drain|tub_.*|wc_(two|one|smart)|basin_ped)$/.test(p.prop):!isBin(p.prop)&&!p.solid&&v.h>=4&&v.d<=62:v.d<=46&&v.h<=170&&/ตู้|ชั้น|กระจก|กล่อง|แขวน/.test(p.kind))}
const isDecor=v=>products[v.id].type==='wall'||v.up===1,onWall=v=>isWindow(v)||isDecor(v),isSlat=v=>['Tate','Yoko'].includes(styleOf(v))
const decorOptions={slat:['สีแผ่นรองหลัง',['ดำ','เทา','ครีม','เขียวเข้ม']],art:['ภาพในกรอบ',['ภูเขาหมอก','ดวงอาทิตย์','ใบไม้','เรขาคณิต','ลายคลื่น','ทะเลสาบ']],shelf:['ของบนชั้น',['มีของโชว์','ชั้นเปล่า']],hook:['สีตะขอ',['ทองเหลือง','ดำ']],lamp:['แสงไฟ',['เปิดไฟ','ปิดไฟ']]}
const decorKind={Tate:'slat',Yoko:'slat',Oru:'slat',Gaku:'art',Mitsu:'art',Tana:'shelf',Hako:'shelf',Kake:'hook',Akari:'lamp'}
const optionOf=v=>isDecor(v)?decorOptions[styleBits(v).k?(styleBits(v).k==='shelf2'&&styleBits(v).o==='wave'?'':wallKind[styleBits(v).k]):decorKind[styleOf(v)]]:products[v.id].opts||(products[v.id].stairs&&stairTurns(v)?['ทิศทาง',['เลี้ยวซ้าย','เลี้ยวขวา']]:null)
// how high the bottom edge starts when the piece is first placed
const hangAt=v=>({Tate:.02,Yoko:.85,Oru:.8,Tana:1.35,Hako:1.25,Kake:1.6,Akari:1.5})[styleOf(v)]??products[v.id].hang??Math.max(.3,1.55-v.h/200)
const decorCache=new Map(),wallBook=new Map()
function cached(key,make){
 if(decorCache.has(key)){let g=decorCache.get(key);decorCache.delete(key);decorCache.set(key,g);return g}
 let g=make();decorCache.set(key,g);if(decorCache.size>260){let [k,old]=decorCache.entries().next().value;old.dispose();decorCache.delete(k)}
 return g
}
// what a Maker draws for a door or a window, kept by key
const madeBook=new Map()
function madeOnce(key,f){
 let l=madeBook.get(key);if(l){madeBook.delete(key);madeBook.set(key,l);return l}
 let m=new Maker('#000000');f(m);madeBook.set(key,l=m.done());if(madeBook.size>200){let [k,o]=madeBook.entries().next().value;madeBook.delete(k);for(let q of o)q.g.dispose()}return l
}
// many bars in one mesh. bar=[x,y,z centre, w,h,d, chamfer]; the grain follows the longer side
function bars(list){
 let P=[],N=[],U=[],seed=0,nth=0
 for(let [x,y,z,w,h,d,c=.003] of list){
  if(w<=0||h<=0||d<=0)continue
  let up=h>=w,a=(up?w:h)/2,L=(up?h:w)/2,b=d/2;c=Math.min(c,a*.5,d*.5);nth++;seed=(nth*nth*.617+nth*.37)%8 // no two neighbours from the same spot
  let ring=[[-a,-b],[a,-b],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c]],to=([s,q],l)=>up?[x+s,y+l,z+q]:[x+l,y-s,z+q],way=([s,q])=>up?[s,0,q]:[0,-s,q]
  let quad=(p,n,u)=>{for(let i of [0,1,2,0,2,3]){P.push(...p[i]);N.push(...n);U.push(...u[i])}}
  // a board that is longest from front to back carries its grain that way
  let deep=d>Math.max(w,h)*1.02,skin=(p,l)=>[p[1]+seed,(l+p[0])*2+seed]
  let run=0
  ring.forEach((p,i)=>{let r=ring[(i+1)%6],l=Math.hypot(r[0]-p[0],r[1]-p[1]),n=[(r[1]-p[1])/l,-(r[0]-p[0])/l],e=run+l;quad([to(p,-L),to(p,L),to(r,L),to(r,-L)].reverse(),way(n),deep&&Math.abs(r[1]-p[1])>Math.abs(r[0]-p[0])?[skin(r,-L),skin(r,L),skin(p,L),skin(p,-L)]:[[-L+seed,e*2+seed],[L+seed,e*2+seed],[L+seed,run*2+seed],[-L+seed,run*2+seed]]);run=e})
  for(let s of [-1,1]){let o=ring.map(p=>to(p,s*L)),n=up?[0,s,0]:[s,0,0];for(let i=1;i<5;i++)for(let k of (s>0)===up?[0,i+1,i]:[0,i,i+1]){P.push(...o[k]);N.push(...n);U.push(...deep?[ring[k][1]+seed,ring[k][0]*2+seed]:[ring[k][0]*2+seed,ring[k][1]*2])}}
 }
 for(let i=0;i<P.length;i+=9){let e=k=>P[i+3+k]-P[i+k],f=k=>P[i+6+k]-P[i+k],dot=(e(1)*f(2)-e(2)*f(1))*N[i]+(e(2)*f(0)-e(0)*f(2))*N[i+1]+(e(0)*f(1)-e(1)*f(0))*N[i+2];if(dot<0){for(let k=0;k<3;k++)[P[i+3+k],P[i+6+k]]=[P[i+6+k],P[i+3+k]];let j=i/9*6;for(let k=0;k<2;k++)[U[j+2+k],U[j+4+k]]=[U[j+4+k],U[j+2+k]]}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g
}
const artCache=new Map()
// six pictures of our own, drawn to the shape of the opening
function picture(n,w,h){
 let ratio=Math.max(.3,Math.min(3.3,w/h)),key=n+'/'+ratio.toFixed(1);if(artCache.has(key))return artCache.get(key)
 ratio=+ratio.toFixed(1);let H=Math.round(ratio>1?384/ratio:384),W=Math.round(H*ratio),c=document.createElement('canvas');c.width=W;c.height=H
 let x=c.getContext('2d'),m=Math.min(W,H),fill=(s,a=0,b=0,p=W,q=H)=>{x.fillStyle=s;x.fillRect(a,b,p,q)},disc=(a,b,r,s)=>{x.fillStyle=s;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
 let hills=(y,amp,f,s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<=60;i++){let u=i/60;x.lineTo(u*W,H*(y+amp*Math.sin(u*f*ratio+s)+amp*.45*Math.sin(u*f*2.3*ratio+s*2)))}x.lineTo(W,H);x.fill()}
 if(n===0){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#e9ded0');g.addColorStop(1,'#d2bca4');fill(g);hills(.42,.07,5,1,'#b9ab9c');hills(.56,.06,6,3,'#8f8a80');hills(.7,.06,4,5,'#5f665f');hills(.85,.04,6,2,'#343c38')}
 if(n===1){fill('#efe4d3');disc(W*.52,H*.42,m*.27,'#c9552b');fill('#2f3a38',0,H*.62,W,H*.38);hills(.7,.035,6,1,'#7f8a78');hills(.84,.03,5,4,'#d8b48a')}
 if(n===2){fill('#f1ebdf');x.save();x.translate(W/2,H*.93);let l=H*.8;x.strokeStyle='#4d5b45';x.lineWidth=m*.012;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(m*.05,-l*.5,0,-l);x.stroke();for(let i=0;i<11;i++){let u=i/11,s=i%2?1:-1,r=m*.27*(1-u*.62);x.save();x.translate(m*.045*Math.sin(u*3),-l*(.16+u*.8));x.rotate(s*(1.05-u*.55));x.fillStyle=['#5f7053','#7c8b68','#4d5b45'][i%3];x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(r*.36,-r*.5,0,-r*1.15);x.quadraticCurveTo(-r*.36,-r*.5,0,0);x.fill();x.restore()}x.restore()}
 if(n===3){fill('#ece2d2');fill('#b4693f',W*.12,H*.14,W*.42,H*.36);disc(W*.62,H*.5,m*.25,'#2f3a38');fill('#d9b98e',W*.3,H*.58,W*.52,H*.26);x.fillStyle='#8a8f7a';x.beginPath();x.arc(W*.3,H*.84,m*.2,Math.PI,0);x.fill()}
 if(n===4){fill('#24302f');x.lineWidth=m*.011;for(let i=0;i<26;i++){x.strokeStyle=['#e7dcc8','#c98a5a','#8d9b8a'][i%3];x.beginPath();for(let k=0;k<=70;k++){let u=k/70,y=H*(.06+i*.036)+m*.05*Math.sin(u*6*ratio+i*.42)*Math.sin(u*3.1);k?x.lineTo(u*W,y):x.moveTo(0,y)}x.stroke()}}
 if(n===5){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c9d6d6');g.addColorStop(.5,'#eee3cf');g.addColorStop(.51,'#8fa9aa');g.addColorStop(1,'#48666b');fill(g);x.save();x.beginPath();x.rect(0,0,W,H*.51);x.clip();hills(.44,.035,4,2,'#7d9190');x.restore();disc(W*.68,H*.24,m*.07,'#f7efe0');for(let i=0;i<16;i++)fill('#ffffff30',W*(.68-.02*i%.3+.04*Math.sin(i*9)),H*(.55+i*.026),W*(.05+.05*Math.sin(i*5)**2),Math.max(1,H*.004))}
 return painted(artCache,key,c,.85)
}
function painted(store,key,c,rough){
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(renderer)t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 let m=new T.MeshStandardMaterial({map:t,roughness:rough})
 if(!renderer){let f=document.createElement('canvas');f.width=c.width;f.height=c.height;let q=f.getContext('2d');q.translate(0,c.height);q.scale(1,-1);q.drawImage(c,0,0);m.pixels=q.getImageData(0,0,c.width,c.height)}
 store.set(key,m);return m
}
function mirrorMat(){
 if(artCache.has('mirror'))return artCache.get('mirror')
 let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d'),g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#dfe7e8');g.addColorStop(.45,'#b9c6c8');g.addColorStop(1,'#8f9fa3');x.fillStyle=g;x.fillRect(0,0,256,256)
 x.fillStyle='#ffffff55';for(let [a,w] of [[70,34],[122,12]]){x.beginPath();x.moveTo(a+90,0);x.lineTo(a+90+w,0);x.lineTo(a+w-70,256);x.lineTo(a-70,256);x.fill()}
 return painted(artCache,'mirror',c,.12)
}
let haloMat
function halo(){
 if(haloMat)return haloMat
 let c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#ffcf8ecc');g.addColorStop(.35,'#ffb86455');g.addColorStop(1,'#ffb06000');x.fillStyle=g;x.fillRect(0,0,128,128)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;haloMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.85});haloMat.userData.noSun=true;return haloMat
}
// origin: centre of the bottom edge, wall side at z=-d/2, room side +z (same as the windows)
function decorUnit(v){
 let name=styleOf(v),st=styleBits(v),W=v.w/100,H=v.h/100,D=v.d/100,back=-D/2,group=new T.Group(),opt=v.opt||0,key=[products[v.id].name,v.w,v.d,v.h].join()
 let wood=skinMat(lookFor(v,'frame')),hang=lookFor(v,'metal'),metalSkin=hang&&skinMat(hang,1,true)
 function show(g,m,cast=true){let part=m==='wood'?'frame':m.userData.kind==='metal'?'metal':'';if(part==='metal'&&metalSkin&&!loose)m=metalSkin;if(m==='wood')m=wood;let mesh=new T.Mesh(m.panel?ppMesh(g):g,m);if(part&&!loose)mesh.userData.look=part;mesh.castShadow=cast;mesh.receiveShadow=true;mesh.userData.product=v.id;if(loose)mesh.userData.part='deco:item';group.add(mesh);return mesh}
 let loose=false,asItem=f=>(...a)=>{loose=true;try{return f(...a)}finally{loose=false}}
 let wooden=(id,list)=>show(cached(key+id,()=>bars(list())),'wood')
 let plain=(id,col,tex,list)=>show(cached(key+id,()=>bars(list())),partMat(col,tex,0))
 let turned=(id,pts,x,y,z,col,tex)=>{let m=show(cached('turn'+id,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),24)),partMat(col,tex,0));m.position.set(x,y,z);return m}
 let vase=asItem((x,y,z,s,col)=>{turned('vase',[[0,0],[.035,0],[.05,.04],[.045,.08],[.018,.11],[.022,.125],[.016,.125],[.012,.11],[0,.1]],x,y,z,col,'ceramic').scale.setScalar(s)})
 let books=asItem((id,x,y,z,n,s=1)=>{let cols=['#a9552f','#e8dfd0','#3f4a44','#c9a877','#5b6a72'];let at=x;for(let i=0;i<n;i++){let w=[.022,.03,.018,.026,.02][i%5]*s,h=[.17,.15,.185,.16,.14][i%5]*s,b=show(cached('book'+[i%5,s],()=>bars([[0,0,0,w,h,.11*s,.002]])),partMat(cols[(i+id)%5],'plain',0));b.position.set(at+w/2,y+h/2,z);at+=w+.001}})
 let plant=asItem((x,y,z,s,bare)=>{if(!bare)turned('pot',[[0,0],[.034,0],[.044,.07],[.04,.07],[.034,.062],[0,.062]],x,y,z,'#e9e1d3','ceramic').scale.setScalar(s);let g=cached('leaves',()=>{let P=[];for(let i=0;i<15;i++){let a=i*2.4,l=.07+.03*(i%3),t=.35+.13*(i%5),q=new T.Vector3(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)),s=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(.017),o=new T.Vector3(0,.06,0),m=o.clone().addScaledVector(q,l*.55),e=o.clone().addScaledVector(q,l).add(new T.Vector3(0,-.012*t,0));for(let p of [o,m.clone().add(s),e,o,e,m.clone().sub(s)])P.push(p.x,p.y,p.z)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}),m=show(g,partMat('#6d8557','plain',0));m.position.set(x,y,z);m.scale.setScalar(s)})
 let slats=(x0,x1,y0,y1,z0,d,up,pitch=.042,gap=.015)=>{let span=up?x1-x0:y1-y0,n=Math.max(1,Math.round((span+gap)/pitch)),p=(span+gap)/n,out=[];for(let i=0;i<n;i++){let c=(up?x0:y0)+p*i+(p-gap)/2;out.push(up?[c,(y0+y1)/2,z0+d/2,p-gap,y1-y0,d,.0025]:[(x0+x1)/2,c,z0+d/2,x1-x0,p-gap,d,.0025])}return out}
 let felt=['#26231f','#77746e','#d9cfbd','#39483d'][opt]
 if(st.k){
  // drawn once for every size: the parts, then what is laid on them (a mirror, a picture, things on the shelves)
  let lit=!opt,f=D/2,q0=wallBook.get(key+'|'+st.k+lit);if(!q0){
   let m=new Maker('#000000'),late=[],flat=(o,z)=>{let g=new T.ShapeGeometry(new T.Shape(ccw(o).map(p=>new T.Vector2(...p))));g.translate(0,0,z);return g},span=(g,x0,x1,y0,y1)=>{let p=g.attributes.position,U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0));return g}
   wallMore[st.k](m,{W,H,b:back,f,st,glow:lit,glass:(o,z)=>late.push(['glass',span(flat(o,z),-W/2,W/2,0,H)]),art:(o,z)=>{let X=o.map(p=>p[0]),Y=o.map(p=>p[1]),e=[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)];late.push(['art',span(flat(o,z),...e),e[1]-e[0],e[3]-e[2]])},things:l=>late.push(['things',l]),plants:l=>late.push(['plants',l])})
   // brought to exactly the size on the label: outlines like a shell or a clover do not fill their box
   let list=m.done(),box=new T.Box3(),fit=new T.Matrix4();for(let q of list){q.g.computeBoundingBox();box.union(q.g.boundingBox)}
   let k=['x','y','z'].map((a,i)=>{let s=[W,H,D][i]/(box.max[a]-box.min[a]);return s>.72&&s<1.4?s:1});fit.makeScale(...k).setPosition(-(box.min.x+box.max.x)/2*k[0],-box.min.y*k[1],back-box.min.z*k[2])
   if(fit.elements.some((x,i)=>Math.abs(x-(i%5?0:1))>1e-4)){for(let q of list)q.g.applyMatrix4(fit);for(let l of late){if(l[1].isBufferGeometry)l[1].applyMatrix4(fit);else l[1]=l[1].map(([a,...r])=>l[0]==='things'?((p=new T.Vector3(r[2]||0,a,0).applyMatrix4(fit))=>[p.y,r[0],r[1],p.x,...r.slice(3)])():((p=new T.Vector3(a,r[0],r[1]).applyMatrix4(fit))=>[p.x,p.y,p.z,r[2]])())}}
   wallBook.set(key+'|'+st.k+lit,q0={list,late});if(wallBook.size>90){let [k,o]=wallBook.entries().next().value;wallBook.delete(k);for(let q of o.list)q.g.dispose();for(let l of o.late)l[1].dispose?.()}
  }
  for(let q of q0.list){let own=q.tex==='wood'&&q.col==='#000000',e=show(q.g,own?'wood':partMat(q.col,q.tex,0),q.part!=='glow');if(!own&&q.tex!=='metal')delete e.userData.look}
  for(let [t,g,w,h] of q0.late){
   if(t==='glass')show(g,mirrorMat(),false);if(t==='art')show(g,picture(opt%6,w,h),false)
   if(t==='plants')for(let [x,y,z,s] of g)for(let k of [0,1])plant(x+(k?.03:-.02)*s,y-.062*s*1.15,z,s*1.15,1)
   if(t==='things'&&!opt)g.forEach(([y,hw,room,x=0,k=1],i)=>{let s=Math.min(1,D*k/.16,room/.22),z=back+D*k/2+.004,j=(i+(st.seed||0)+Math.round(W*50))%4;if(s<.4||hw<.05)return
    if(j===0){books(i,x-hw,y,z,Math.max(2,Math.min(6,Math.floor(hw*1.1/.025/s))),s*.95);if(hw>.2)vase(x+hw*.62,y,z,s*.95,'#e9e1d3')}if(j===1){plant(x+(hw>.2?hw*.5:0),y,z,s*.95);if(hw>.2)books(i+2,x-hw,y,z,3,s*.9)}
    if(j===2){vase(x-(hw>.2?hw*.4:0),y,z,s,'#a9552f');if(hw>.2)plant(x+hw*.55,y,z,s*.8)}if(j===3){books(i+1,x-hw*.9,y,z,Math.max(2,Math.min(4,Math.floor(hw/.03))),s*.9);if(hw>.26)vase(x+hw*.5,y,z,s*.8,'#4d5b52')}})
  }
  if(st.k==='lamp2'&&!opt&&renderer){let h=show(viewPlane,halo(),false);h.receiveShadow=false;h.userData.beam=true;h.scale.set(1.15,1.25,1);h.position.set(0,H*.55,back+.0015)}
  return group
 }
 if(name==='Tate'||name==='Yoko'){
  let b=Math.min(.007,D*.35);plain('felt',felt,'fabric',()=>[[0,H/2,back+b/2,W,H,b,0]]);wooden('slat',()=>{let l=slats(-W/2,W/2,0,H,back+b,D-b,name==='Tate',st.pitch,st.gap);if(st.wave)l.forEach((q,i)=>{let k=.55+.45*Math.sin(i*.55);q[2]=back+b+(D-b)*k/2;name==='Tate'?q[5]=(D-b)*k:q[5]=(D-b)*k});if(st.duo)l.forEach((q,i)=>{if((st.pair?Math.floor(i/st.duo)%2:i%st.duo)){q[5]=(D-b)*.5;q[2]=back+b+q[5]/2}});if(st.rim)for(let s of [-1,1])l.push([s*(W/2-.012),H/2,back+b+(D-b)/2+.001,.024,H,D-b+.002,.003]);return l})
 }
 if(name==='Oru'){
  let t=Math.min(.028,D*.5),b=.009;plain('felt',felt,'fabric',()=>[[0,H/2,back+b/2,W,H,b,0]]);wooden('slat',()=>slats(-W/2,W/2,0,H,back+b,t-b,true))
  wooden('shelf',()=>[[-W*.14,H*.72,back+t+(D-t)/2,W*.62,.022,D-t,.004],[W*.17,H*.42,back+t+(D-t)/2,W*.56,.022,D-t,.004]])
  plain('hook','#b08d57','metal',()=>[.12,.24,.36,.48].map(q=>[-W/2+W*q,H*.2,back+t+.022,.014,.05,.044,.005]))
  let z=back+t+(D-t)/2,k=Math.min(1,(D-t)/.13);if(k>.4){books(0,-W*.4,H*.72+.011,z,4,k);vase(W*.06,H*.72+.011,z,k,'#e9e1d3');plant(W*.31,H*.42+.011,z,k);vase(W*.02,H*.42+.011,z,k*.8,'#a9552f')}
 }
 let frame=(id,cx,cy,w,h,art)=>{
  let f=Math.min(st.thick?.045:st.thin?.012:.024,w*.12,h*.12),m=Math.min(w,h)*(st.thick?.08:.11),iw=w-2*f,ih=h-2*f
  wooden('frame'+id,()=>[[cx-(w-f)/2,cy,0,f,h,D,.004],[cx+(w-f)/2,cy,0,f,h,D,.004],[cx,cy+(h-f)/2,0,iw,f,D,.004],[cx,cy-(h-f)/2,0,iw,f,D,.004]])
  let z=D/2-Math.min(.012,D*.45);plain('mount'+id,'#f6f2ea','plain',()=>[[cx,cy,(back+z)/2,iw,ih,z-back,0]])
  let p=show(viewPlane,picture(art%6,iw-2*m,ih-2*m),false);p.position.set(cx,cy,z+.0012);p.scale.set(iw-2*m,ih-2*m,1)
 }
 if(name==='Gaku')frame(0,0,H/2,W,H,opt)
 if(name==='Mitsu'&&st.layout){let [c,r]=st.layout,g=.035,w=(W-(c-1)*g)/c,h=(H-(r-1)*g)/r;for(let i=0;i<c;i++)for(let j=0;j<r;j++)frame(j*c+i,-W/2+w/2+i*(w+g),h/2+j*(h+g),w,h,opt+i+j)}
 else if(name==='Mitsu'){let g=Math.min(.05,W*.05),w=(W-2*g)/3;for(let i=0;i<3;i++)frame(i,(i-1)*(w+g),H/2,w,H,opt+i)}
 if(name==='Tana'&&(st.tiers||st.lip)){
  let n=st.tiers||1,t=Math.min(.026,H*.3);wooden('board',()=>{let l=[];for(let i=0;i<n;i++){let y=n>1?t/2+(H-t)*i/(n-1)*(n>1?.86:1):t/2;l.push([0,y,0,W,t,D,.005]);if(st.lip)l.push([0,y+.03,D/2-.008,W,.05,.014,.004],[-W/2+.008,y+.03,0,.014,.05,D-.02,.003],[W/2-.008,y+.03,0,.014,.05,D-.02,.003])}if(n>1)for(let s of [-1,1])l.push([s*W*.34,H/2,back+.010,.05,H,.018,.004]);return l})
  let k=Math.min(1,D/.17);if(!opt)for(let i=0;i<n;i++){let y=(n>1?(H-t)*i/(n-1)*.86:0)+t;i%2?(plant(-W*.30,y,.005,k),books(i,W*.05,y,.005,4,k*.9)):(books(1,-W*.40,y,.005,4,k*.9),vase(W*.22,y,.005,k,'#e9e1d3'))}
 }else if(name==='Tana'){
  let t=Math.min(.03,H*.3);wooden('board',()=>[[0,t/2,0,W,t,D,.005],[0,t+(H-t)/2,back+.009,W,H-t,.018,.004]])
  let k=Math.min(1,D/.17);if(!opt&&W>.3){books(1,-W*.42,t,.005,W>.6?5:3,k);vase(W*.12,t,.005,k*1.1,'#e9e1d3');plant(W*.34,t,.005,k)}
 }
 if(name==='Hako'&&st.cells){
  let [c,r]=st.cells,t=Math.min(.018,W*.05),cw=(W-t)/c,ch=(H-t)/r;wooden('box',()=>[...Array.from({length:c+1},(_,i)=>[-W/2+t/2+cw*i,H/2,0,t,H,D,.003]),...Array.from({length:r+1},(_,i)=>[0,t/2+ch*i,0,W-2*t+.002,t,D,.003]),[0,H/2,back+.004,W-t,H-t,.008,0]])
  let k=Math.min(1,D/.16,ch/.24);if(!opt&&k>.45)for(let i=0;i<c;i++)for(let j=0;j<r;j++){let x=-W/2+t/2+cw*(i+.5),y=t+ch*j,q=(i*2+j*3)%4;if(q===0)books(i+j,x-cw*.34,y,0,Math.max(2,Math.floor(cw/.05)-1),k*.9);if(q===1)vase(x,y,0,k,'#e9e1d3');if(q===2)plant(x,y,0,k*.9)}
 }else if(name==='Hako'){
  // two staggered open boxes in one unit
  let t=Math.min(.018,W*.06),box=(x0,x1,y0,y1)=>[[x0+t/2,(y0+y1)/2,0,t,y1-y0,D,.003],[x1-t/2,(y0+y1)/2,0,t,y1-y0,D,.003],[(x0+x1)/2,y0+t/2,0,x1-x0-2*t,t,D,.003],[(x0+x1)/2,y1-t/2,0,x1-x0-2*t,t,D,.003],[(x0+x1)/2,(y0+y1)/2,back+.004,x1-x0-2*t,y1-y0-2*t,.008,0]]
  wooden('box',()=>[...box(-W/2,W*.12,H*.4,H),...box(W*.12-t,W/2,0,H*.62)])
  let k=Math.min(1,D/.16);if(!opt&&W>.3){books(2,-W/2+t+.015,H*.4+t,0,3,k);vase(0,H*.4+t,0,k*.95,'#a9552f');plant(W*.31,t,0,k)}
 }
 if(name==='Kagami'&&st.shape&&st.shape!=='oval'){
  let f=Math.min(.034,W*.08),o=e=>{let w=W/2-e,l=[],arch=st.shape==='arch';if(arch){let r=w,c=H-e-r;l=[[-w,e],[w,e]];for(let i=0;i<=20;i++){let a=i/20*Math.PI;l.push([Math.cos(a)*r,c+Math.sin(a)*r])}}else{let r=.03;for(let [a,b,s] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){let t=(s+i/5)*Math.PI/2;l.push([a*(w-r)+Math.cos(t)*r,H/2+b*(H/2-e-r)+Math.sin(t)*r])}}return l},shape=(l,hole)=>{let s=new T.Shape(l.map(p=>new T.Vector2(...p)));if(hole)s.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))));return s}
  let ring=show(cached(key+'ring',()=>{let g=new T.ExtrudeGeometry(shape(o(.002),o(f)),{depth:D-.006,bevelEnabled:true,bevelSize:.002,bevelThickness:.003,bevelSegments:2}),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getY(i),U.getX(i)*2);return g}),'wood');ring.position.z=back+.003
  let glass=show(cached(key+'glass',()=>{let g=new T.ShapeGeometry(shape(o(f-.004))),p=g.attributes.position,U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,p.getX(i)/W+.5,p.getY(i)/H);return g}),mirrorMat(),false);glass.position.z=back+D*.45
 }else if(name==='Kagami'){
  let ring=show(cached('mirror-ring'+(v.d/Math.min(v.w,v.h)).toFixed(2),()=>{let q=v.d/Math.min(v.w,v.h),p=[[.425,-q/2],[.5,-q/2],[.5,q/2-.02],[.48,q/2],[.445,q/2],[.425,q/2-.03]].map(a=>new T.Vector2(...a));p.push(p[0].clone());let g=new T.LatheGeometry(p,72);g.rotateX(Math.PI/2);let P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++){let a=Math.atan2(P.getY(i),P.getX(i));U.setXY(i,a*.45,Math.hypot(P.getX(i),P.getY(i))*2+P.getZ(i))}return g}),'wood')
  let s=Math.min(W,H);ring.scale.set(W,H,s);ring.position.set(0,H/2,0)
  let glass=show(cached('mirror-glass',()=>new T.CircleGeometry(.44,64)),mirrorMat(),false);glass.scale.set(W,H,1);glass.position.set(0,H/2,back+D*.45)
 }
 if(name==='Kake'){
  let t=Math.min(.02,D*.35),n=Math.max(1,Math.round(W/.15));wooden('rail',()=>st.shelf?[[0,H*.36,back+t/2,W,H*.55,t,.006],[0,H-.010,0,W,.020,D,.005],[-W/2+.03,H*.72,back+D*.35,.018,H*.42,D*.6,.004],[W/2-.03,H*.72,back+D*.35,.018,H*.42,D*.6,.004]]:st.two?[[0,H*.80,back+t/2,W,H*.36,t,.005],[0,H*.22,back+t/2,W,H*.36,t,.005]]:[[0,H/2,back+t/2,W,H,t,.006]])
  let col=opt?'#26231f':'#b08d57',l=D-t;for(let i=0;i<n;i++){let x=W*((i+.5)/n-.5);let peg=show(cached('peg'+l.toFixed(3),()=>{let g=new T.LatheGeometry([[0,0],[.008,0],[.007,l*.7],[.013,l*.82],[.014,l*.95],[.009,l],[0,l]].map(p=>new T.Vector2(...p)),18);g.rotateX(Math.PI/2);return g}),partMat(col,'metal',0));peg.position.set(x,st.shelf?H*.30:st.two?(i%2?H*.80:H*.22):H*.45,back+t);if(st.shelf)peg.scale.z=Math.min(1,.07/l)}
 }
 if(name==='Akari'){
  let t=Math.min(.018,D*.2),r=Math.min(W*.5,(D-t-.02)/2),z=D/2-r,sh=H*.62,y=H*.24;if(st.shade==='ball')sh=Math.min(2*r,H-y);wooden('plate',()=>[[0,st.shade?H/2:H*.45,back+t/2,W*.62,st.shade?H:H*.9,t,.005],[0,y-.012,(back+t+z)/2,.022,.02,z-back-t,.004],[0,y-.008,z,r*1.5,.014,r*1.5,.004]])
  let m=show(cached('shade'+(st.shade||''),()=>st.shade==='ball'?new T.SphereGeometry(1,32,20).scale(1,.5,1):st.shade==='box'?new T.BoxGeometry(2,1,1.8):st.shade==='cone'?new T.CylinderGeometry(.55,1,1,32,1,false):st.shade==='tube'?new T.CylinderGeometry(1,1,1,28):st.shade==='wide'?new T.CylinderGeometry(1,1,1,32,1,false).rotateZ(Math.PI/2).scale(2,.5,1):new T.CylinderGeometry(1,.86,1,32,1,false)),opt?partMat('#f3ead9','plain',0):partMat('#fff0d2','glow',0),false);m.scale.set(st.shade?W/2:r,sh,r);m.position.set(0,y+sh/2,z)
  if(!opt&&renderer){let h=show(viewPlane,halo(),false);h.receiveShadow=false;h.userData.beam=true;h.scale.set(1.15,1.25,1);h.position.set(0,y+sh/2,back+.0015)}
 }
 return group
}
