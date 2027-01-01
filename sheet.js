// Working drawing of the customer's piece: every side as clean lines with sizes, on A4 sheets, on screen and as a PDF.
// Lines come from the model itself (creases and outlines, with hidden parts removed), so the drawing always matches it.
const edgeStore=new WeakMap()
// edges of a mesh with the two faces beside them; points in the same place count as one
function edgesOf(g){
 if(edgeStore.has(g))return edgeStore.get(g)
 let p=g.attributes.position,I=g.index?.array,n=I?I.length:p.count,ids=new Map(),pts=[],at=new Int32Array(p.count).fill(-1)
 let id=i=>{if(at[i]>=0)return at[i];let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x*8e3)+'_'+Math.round(y*8e3)+'_'+Math.round(z*8e3),j=ids.get(k);if(j===undefined){j=pts.length/3;ids.set(k,j);pts.push(x,y,z)}return at[i]=j}
 let tris=[],map=new Map(),edges=[]
 for(let i=0;i<n;i+=3){let a=id(I?I[i]:i),b=id(I?I[i+1]:i+1),c=id(I?I[i+2]:i+2);if(a===b||b===c||a===c)continue;let f=tris.length/3;tris.push(a,b,c);for(let [u,v] of [[a,b],[b,c],[c,a]]){let k=u<v?u*4194304+v:v*4194304+u,e=map.get(k);if(e===undefined){map.set(k,edges.length);edges.push([u,v,f,-1])}else if(edges[e][3]<0)edges[e][3]=f}}
 let r={pts:new Float32Array(pts),tris:Int32Array.from(tris),edges};edgeStore.set(g,r);return r
}
const paperViews={front:['ด้านหน้า',[1,0,0],[0,1,0],[0,0,1]],back:['ด้านหลัง',[-1,0,0],[0,1,0],[0,0,-1]],left:['ด้านซ้าย',[0,0,1],[0,1,0],[-1,0,0]],right:['ด้านขวา',[0,0,-1],[0,1,0],[1,0,0]],top:['ด้านบน',[1,0,0],[0,0,-1],[0,1,0]],under:['ด้านล่าง',[1,0,0],[0,0,1],[0,-1,0]]}
{let a=.62,p=.42,c=Math.cos,s=Math.sin;paperViews.iso=['มุมเฉียง',[c(a),0,-s(a)],[-s(a)*s(p),c(p),-c(a)*s(p)],[s(a)*c(p),s(p),c(a)*c(p)]]}
// flat line drawing of a group seen along one direction. Returns segments in metres: [x1,y1,x2,y2,outer]
function linesOf(root,[,R,U,N],keep=()=>true){
 root.updateMatrixWorld(true);let parts=[],lo=[1e9,1e9],hi=[-1e9,-1e9]
 root.traverse(m=>{
  if(!m.isMesh||m.userData.beam||m.material.isShadowMaterial||!keep(m))return;for(let q=m;q;q=q.parent)if(!q.visible)return
  let {pts,tris,edges}=edgesOf(m.geometry),E=m.matrixWorld.elements,n=pts.length/3,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n)
  let row=V=>[V[0]*E[0]+V[1]*E[1]+V[2]*E[2],V[0]*E[4]+V[1]*E[5]+V[2]*E[6],V[0]*E[8]+V[1]*E[9]+V[2]*E[10],V[0]*E[12]+V[1]*E[13]+V[2]*E[14]],a=row(R),b=row(U),c=row(N)
  for(let i=0;i<n;i++){let x=pts[i*3],y=pts[i*3+1],z=pts[i*3+2];X[i]=a[0]*x+a[1]*y+a[2]*z+a[3];Y[i]=b[0]*x+b[1]*y+b[2]*z+b[3];Z[i]=c[0]*x+c[1]*y+c[2]*z+c[3];if(X[i]<lo[0])lo[0]=X[i];if(X[i]>hi[0])hi[0]=X[i];if(Y[i]<lo[1])lo[1]=Y[i];if(Y[i]>hi[1])hi[1]=Y[i]}
  parts.push({X,Y,Z,tris,edges,cloth:/fabric|knit/.test(m.userData.tex||'')||/^soft/.test(m.userData.part||''),clear:!!m.material.transparent})
 })
 if(!parts.length)return {segs:[],lo:[0,0],hi:[1,1]}
 let K=1500/Math.max(hi[0]-lo[0],hi[1]-lo[1]),W=Math.ceil((hi[0]-lo[0])*K)+7,H=Math.ceil((hi[1]-lo[1])*K)+7,D=new Float32Array(W*H).fill(-1e9),ox=3-lo[0]*K,oy=3-lo[1]*K
 for(let {X,Y,Z,tris,clear} of parts){if(clear)continue
  for(let i=0;i<tris.length;i+=3){
   let a=tris[i],b=tris[i+1],c=tris[i+2],x0=X[a]*K+ox,y0=Y[a]*K+oy,x1=X[b]*K+ox,y1=Y[b]*K+oy,x2=X[c]*K+ox,y2=Y[c]*K+oy,det=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(det)<1e-4)continue
   let ya=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yb=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5)),za=Z[a],zb=Z[b],zc=Z[c],A=(y1-y2)/det,B=(x2-x1)/det,C=(y2-y0)/det,F=(x0-x2)/det
   let xa=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xb=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5))
   for(let y=ya;y<=yb;y++){let py=y+.5-y2,o=y*W;for(let x=xa;x<=xb;x++){let px=x+.5-x2,u=A*px+B*py,v=C*px+F*py;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;let z=u*za+v*zb+(1-u-v)*zc;if(z>D[o+x])D[o+x]=z}}
  }
 }
 let segs=[],seen=new Set(),far=(x,y,z,e)=>{let i=Math.max(1,Math.min(W-2,x|0)),j=Math.max(1,Math.min(H-2,y|0)),free=false,out=false;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){let d=D[(j+b)*W+i+a];if(d<=z+e)free=true;if(d<-1e8)out=true}return free?out?2:1:0}
 for(let {X,Y,Z,tris,edges,cloth} of parts){
  let nf=tris.length/3,nx=new Float32Array(nf),ny=new Float32Array(nf),nz=new Float32Array(nf)
  for(let f=0;f<nf;f++){let a=tris[f*3],b=tris[f*3+1],c=tris[f*3+2],ux=X[b]-X[a],uy=Y[b]-Y[a],uz=Z[b]-Z[a],vx=X[c]-X[a],vy=Y[c]-Y[a],vz=Z[c]-Z[a],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;nx[f]=x/l;ny[f]=y/l;nz[f]=z/l}
  let sharp=cloth?.2:.64
  for(let [a,b,f,g] of edges){
   let show;if(g<0)show=!cloth;else{let p=nz[f],q=nz[g];if(p<.002&&q<.002)continue;show=(p>.002)!==(q>.002)||nx[f]*nx[g]+ny[f]*ny[g]+p*q<sharp}
   if(!show)continue
   let x0=X[a]*K+ox,y0=Y[a]*K+oy,x1=X[b]*K+ox,y1=Y[b]*K+oy,z0=Z[a],z1=Z[b],L=Math.hypot(x1-x0,y1-y0);if(L<.35)continue
   let k=[Math.round(x0*2),Math.round(y0*2),Math.round(x1*2),Math.round(y1*2)];if(k[0]>k[2]||k[0]===k[2]&&k[1]>k[3])k=[k[2],k[3],k[0],k[1]];k=k.join();if(seen.has(k))continue
   let n=Math.max(1,Math.ceil(L/2)),e=.0035,from=-1,kind=0,any=false
   for(let i=0;i<=n;i++){
    let t=(i+(i<n?.5:0))/n,s=i<n?far(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t,e):0
    if(s&&from<0){from=i;kind=s}else if(from>=0&&(!s||s!==kind)){let u=from/n,v=i/n;if((v-u)*L>.9||L<2){segs.push([(x0+(x1-x0)*u-ox)/K,(y0+(y1-y0)*u-oy)/K,(x0+(x1-x0)*v-ox)/K,(y0+(y1-y0)*v-oy)/K,kind===2?1:0]);any=true}from=s?i:-1;kind=s}
   }
   if(any)seen.add(k)
  }
 }
 return {segs,lo,hi}
}
// join end-to-end pieces of the same straight line; keeps the file small and the strokes clean
function joinLines(segs){
 let out=[],bins=new Map(),q=x=>Math.round(x*2e3)
 for(let s of segs){let dx=s[2]-s[0],dy=s[3]-s[1],flat=Math.abs(dy)<4e-4,up=Math.abs(dx)<4e-4;if(!flat&&!up){out.push(s);continue}let k=(flat?'h'+q(s[1]):'v'+q(s[0]))+s[4],r=flat?[Math.min(s[0],s[2]),Math.max(s[0],s[2]),s[1]]:[Math.min(s[1],s[3]),Math.max(s[1],s[3]),s[0]];if(!bins.has(k))bins.set(k,[]);bins.get(k).push(r)}
 for(let [k,l] of bins){l.sort((a,b)=>a[0]-b[0]);let cur=null,o=+k.at(-1),push=()=>cur&&out.push(k[0]==='h'?[cur[0],cur[2],cur[1],cur[2],o]:[cur[2],cur[0],cur[2],cur[1],o]);for(let r of l){if(cur&&r[0]<=cur[1]+.0012)cur[1]=Math.max(cur[1],r[1]);else{push();cur=[...r]}}push()}
 return out
}
// levels worth measuring: long straight lines, not too close together
function levels(segs,axis,lo,hi,span,extra=[],least=.022){
 let size=hi-lo,bins=new Map(),i=axis==='y'?1:0,j=1-i;for(let s of segs)if(Math.abs(s[i]-s[i+2])<6e-4){let k=Math.round(s[i]*250),l=Math.abs(s[j]-s[j+2]);bins.set(k,(bins.get(k)||0)+l)}
 let min=Math.max(least,size*.04),picked=[lo,hi],list=[...extra.map(e=>[e,9]),...[...bins].filter(([,l])=>l>span*.42).map(([k,l])=>[k/250,l/span])].sort((a,b)=>b[1]-a[1])
 if(axis==='x'&&list.filter(l=>l[1]<9).length>10)list=list.filter(l=>l[1]===9)
 for(let [v] of list)if(picked.length<8&&v>lo+min&&v<hi-min&&picked.every(p=>Math.abs(p-v)>min))picked.push(v)
 return picked.sort((a,b)=>a-b)
}
// ---- pages as a list of simple marks in millimetres, drawn the same on screen and in the PDF
const inkC='#1c1a18',dimC='#c2410c',greyC='#77716a'
function drawPiece(v,opts={}){ // group in the state the drawing needs
 let g=furniture(isWindow(v)?{...v,open:opts.open??0}:showcase(v),true);setExamples(g,v,false);if(isDecor(v))for(let m of g.children)if(m.userData.beam)m.visible=false
 for(let m of g.userData.movers||[])if(m.key!=='sash')m.set(opts.open||0)
 if(opts.inside)for(let m of g.userData.movers||[]){for(let q of m.meshes)q.visible=false;if(m.group)m.group.traverse(q=>{if(q.isGroup&&q!==m.group&&q.parent===m.group)q.visible=false})}
 if(opts.bare&&v.foam!==undefined)g.traverse(m=>{if(m.userData.part==='soft:mattress')m.visible=false})
 let outer=new T.Group();outer.add(g);return outer
}
const cmText=n=>{let c=Math.round(n*1000)/10;return Number.isInteger(c)?String(c):c.toFixed(1)}
function placeView(page,v,name,root,box,scale,marks,opt={}){
 let view=paperViews[name],{segs,lo,hi}=linesOf(root,view),lines=joinLines(segs),w=(hi[0]-lo[0])*1000/scale,h=(hi[1]-lo[1])*1000/scale
 let x0=box[0]+(box[2]-w)/2+(opt.plain?0:5),y0=box[1]+(box[3]-h)/2-(opt.plain?0:3),X=x=>x0+(x-lo[0])*1000/scale,Y=y=>y0+h-(y-lo[1])*1000/scale
 let thin=[],thick=[];for(let s of lines)(s[4]?thick:thin).push(X(s[0]),Y(s[1]),X(s[2]),Y(s[3]))
 page.push({k:'segs',p:thin,w:.13,c:'#4b4641'},{k:'segs',p:thick,w:.36,c:inkC},{k:'text',x:box[0]+box[2]/2,y:box[1]+box[3]+(opt.low||1),s:3.6,t:opt.title||view[0],a:'middle',b:1},{k:'text',x:box[0]+box[2]/2,y:box[1]+box[3]+(opt.low||1)+4.4,s:2.6,t:'มาตราส่วน 1:'+scale,a:'middle',c:greyC})
 if(opt.plain)return
 // chains of measures: detail nearest to the piece, the whole size outside
 // the ordered size, without handles and other things that stick out
 let W0=[lo[0],lo[1]],W1=[hi[0],hi[1]];if(opt.whole){let q=opt.whole,span=V=>{let a=0,b=0;V.forEach((k,i)=>{let e=[q.min,q.max].map(p=>k*p.getComponent(i));a+=Math.min(...e);b+=Math.max(...e)});return [a,b]},[a,b]=span(view[1]),[c,d]=span(view[2]);W0=[a,c];W1=[b,d]}
 let ex=opt.x||[],ey=opt.y||[],xs=levels(lines,'x',W0[0],W1[0],W1[1]-W0[1],ex,.0068*scale),ys=levels(lines,'y',W0[1],W1[1],W1[0]-W0[0],ey,.0056*scale),b=y0+h
 let chain=(list,at,up)=>{for(let i=1;i<list.length;i++)measureLine(page,list[i-1],list[i],at,up,up?Y:X)}
 let dx=xs.length>2,dy=ys.length>2;if(dx)chain(xs,b+6,false);measureLine(page,W0[0],W1[0],b+(dx?12.5:7),false,X,true);if(dy)chain(ys,x0-6,true);measureLine(page,W0[1],W1[1],x0-(dy?12.5:7),true,Y,true)
 for(let q of new Set([...(dx?xs:[]),W0[0],W1[0]])){let edge=q===W0[0]||q===W1[0];page.push({k:'segs',p:[X(q),b+1.2,X(q),b+(edge&&dx?14:dx?7.3:8.3)],w:.1,c:dimC})}
 for(let q of new Set([...(dy?ys:[]),W0[1],W1[1]])){let edge=q===W0[1]||q===W1[1];page.push({k:'segs',p:[x0-1.2,Y(q),x0-(edge&&dy?14:dy?7.3:8.3),Y(q)],w:.1,c:dimC})}
 // numbered marks for added functions that can be seen from here
 for(let m of marks||[]){if(!m.on.includes(name))continue;let x=X(m.p[0]*view[1][0]+m.p[1]*view[1][1]+m.p[2]*view[1][2]),y=Y(m.p[0]*view[2][0]+m.p[1]*view[2][1]+m.p[2]*view[2][2]);page.push({k:'dot',x,y,r:2.3,c:dimC},{k:'text',x,y:y+.95,s:2.7,t:String(m.n),a:'middle',c:'#ffffff',b:1})}
}
function measureLine(page,a,b,at,up,P,whole){
 let p=P(a),q=P(b);if(p>q)[p,q]=[q,p];let l=q-p,s=whole?3.1:2.6,t=cmText(Math.abs(b-a)),tick=.9,m=(p+q)/2,tight=l<t.length*s*.58+1.6
 page.push({k:'segs',p:up?[at,p,at,q]:[p,at,q,at],w:.13,c:dimC},{k:'segs',p:[p,q].flatMap(e=>up?[at-tick,e+tick,at+tick,e-tick]:[e-tick,at+tick,e+tick,at-tick]),w:.24,c:dimC})
 page.push(up?{k:'text',x:at-1.1,y:m,s:tight?2.1:s,t,a:'middle',c:dimC,r:-90,b:whole}:{k:'text',x:m,y:at-1,s:tight?2.1:s,t,a:'middle',c:dimC,b:whole})
}
const niceScales=[2,3,4,5,6,8,10,12,15,20,25,30,40,50,60]
function scaleFor(list){for(let s of niceScales)if(list.every(([w,h,W,H])=>w*1000/s<=W&&h*1000/s<=H))return s;return 80}
async function makeSheets(v,progress=()=>{}){
 let pages=[],now=new Date(),code=(products[v.id].name+'-'+v.w+'x'+v.d+'x'+v.h).toUpperCase(),date=now.toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric'}),wait=()=>new Promise(r=>setTimeout(r)),step=async(i,s)=>{progress(i,s);await wait()}
 let root=drawPiece(v);root.updateMatrixWorld(true);let unit=root.children[0].userData,movers=nameMovers(unit.movers||[]),whole=new T.Box3();root.traverse(m=>{if(!m.isMesh||m.userData.beam||!m.visible||/^(pull|soft)/.test(m.userData.part||''))return;for(let q=m;q;q=q.parent)if(!q.visible||typeof q.userData.fx==='number')return;whole.union(boxOf2(m))});if(unit.lift)whole.min.y=0
 let S=whole.getSize(new T.Vector3())
 let marks=(v.add||[]).map((a,i)=>{let p=placeOf(v,a);if(fxTypes[a.t].zone||fxTall(a))p.y+=a.h/200;p.y+=unit.lift||0;return {n:i+1,a,p:p.toArray(),on:({f:['front'],b:['back'],l:['left'],r:['right'],t:['top'],u:['under']})[faceOf(v,a)]}})
 let frame=(title)=>{let p=[];pages.push(p);p.title=title;return p}
 // edges of leaves and drawers are always measured
 let cut=(f,axis)=>{let out=[];for(let m of movers){if(m.meshes.length&&f==='f'){let b=new T.Box3();for(let q of m.meshes)if(/^(door|drawer)/.test(q.userData.part))b.union(boxOf2(q,/^drawer/.test(q.userData.part)));out.push(b.min[axis],b.max[axis])}else if(m.fx!=null){let a=v.add[m.fx];if(faceOf(v,a)!==f)continue;let p=placeOf(v,a),u=faceU(f,p);out.push(...(axis==='y'?[p.y+(unit.lift||0),p.y+(unit.lift||0)+a.h/100]:[u-a.w/200,u+a.w/200]))}}return out}
 // 1: picture and data
 let p1=frame('ภาพรวม');await step(0,'ภาพรวม')
 let pic=document.createElement('canvas');Object.defineProperty(pic,'clientWidth',{value:1500});Object.defineProperty(pic,'clientHeight',{value:1200});sheetPicture(v,pic);p1.push({k:'img',x:12,y:26,w:165,h:132,c:pic})
 let rows=[['ประเภท',products[v.id].kind],['แบบ',products[v.id].name],['ขนาดรวม','กว้าง '+cmText(S.x)+' × ลึก '+cmText(S.z)+' × สูง '+cmText(S.y)+' ซม.'],['วัสดุโครง',woods[v.mat]],...lookLines(v).slice(0,9).map(([a,b])=>['สี '+a,b])]
 if(isBed(v))rows.push(['หัวเตียง',heads[v.head][0]],['ตัวเตียง',v.box?'ฐานทึบเก็บของ':'ขาไม้ ใต้เตียงโล่ง'],['ฟูกที่นอน',v.foam===0?'ไม่รับ':'แถม '+(v.w-9)+' × '+(v.d-17)+' ซม.'])
 let nd=movers.filter(m=>m.type==='door').length,nw=movers.filter(m=>m.type==='drawer').length;if(nd)rows.push(['บานเปิด',nd+' บาน']);if(nw)rows.push(['ลิ้นชัก',nw+' ช่อง']);if(unit.lift)rows.push([v.add?.some(a=>a.t==='foot')?'ขา':'ล้อ','ยกชิ้นงานสูงขึ้น '+cmText(unit.lift)+' ซม.'])
 if(v.add?.length)rows.push(['ฟังก์ชันเสริม',v.add.length+' รายการ']);rows.push(['ราคาประเมิน',money(cost(v))])
 let y=32;for(let [a,b] of rows){let list=wrapText(b,66,3.5);p1.push({k:'text',x:186,y,s:3.2,t:a,c:greyC});list.forEach((t,i)=>p1.push({k:'text',x:214,y:y+i*5,s:3.5,t,b:a==='ราคาประเมิน'}));y+=Math.max(7.4,list.length*5+2.4);p1.push({k:'segs',p:[186,y-4.7,285,y-4.7],w:.1,c:'#d8d3cc'})}
 // 2-4: six sides
 let sides=[['front','back'],['left','right'],['top','under']],faces={front:'f',back:'b',left:'l',right:'r',top:'t',under:'u'}
 for(let k=0;k<3;k++){
  let [a,b]=sides[k],w=k===1?S.z:S.x,h=k===2?S.z:S.y,s=scaleFor([[w,h,112,126]]),page=frame(paperViews[a][0]+' และ'+paperViews[b][0]);await step(k+1,page.title)
  for(let [i,name] of [a,b].entries()){placeView(page,v,name,root,[12+i*137,26,136,142],s,marks,k<2?{x:cut(faces[name],'x'),y:cut(faces[name],'y'),low:15,whole}:{low:15,whole});await wait()}
 }
 // 5: opened and inside
 if(movers.length){
  let page=frame('เปิดบานและลิ้นชัก');await step(4,page.title);let wide=drawPiece(v,{open:1}),sash=movers.some(m=>m.key==='sash'),iso=(r)=>{let q=linesOf(r,paperViews.iso);return [q.hi[0]-q.lo[0],q.hi[1]-q.lo[1]]},n=iso(wide),s=scaleFor([[n[0],n[1],122,134]])
  placeView(page,v,'iso',wide,[12,26,136,142],s,null,{plain:true,title:'เปิดทุกบานและลิ้นชัก',low:8});await wait()
  if(sash)placeView(page,v,'front',wide,[149,26,136,142],scaleFor([[S.x*1.5,S.y,112,126]]),null,{title:'ด้านหน้า ตอนเปิด',low:15});else placeView(page,v,isBed(v)?'right':'front',drawPiece(v,{inside:true}),[149,26,136,142],scaleFor([[isBed(v)?S.z:S.x,S.y,112,126]]),null,{title:isBed(v)?'ด้านขวา เมื่อถอดหน้าลิ้นชัก':'ด้านใน เมื่อถอดหน้าบาน',low:15,whole})
 }else{let page=frame('มุมเฉียง');await step(4,page.title);let q=linesOf(root,paperViews.iso);placeView(page,v,'iso',root,[12,26,273,142],scaleFor([[q.hi[0]-q.lo[0],q.hi[1]-q.lo[1],250,136]]),null,{plain:true,low:8})}
 // 6: list of doors, drawers and functions
 if(v.add?.length||movers.length>0){
  let list=[...movers.filter(m=>m.meshes.length).sort((a,b)=>a.label.localeCompare(b.label,'th',{numeric:true})).map(m=>{let b=new T.Box3();for(let q of m.meshes)if(/^(door|drawer)/.test(q.userData.part))b.union(boxOf2(q));let s=b.getSize(new T.Vector3());return ['–',m.label,cmText(s.x)+' × '+cmText(s.y)+' ซม.','ด้านหน้า','รวมในตัวชิ้นงาน','']}),...marks.map(({n,a})=>{let h=hostOf(v,a),p=placeOf(v,a),up=a.f==='t'||a.f==='u',half=a.f==='l'||a.f==='r'?v.d/200:v.w/200,wide=fxHalf(a);return [String(n),fxName({...a,w:0}).replace(/ 0(×[^ ]+)? ซม\./,''),a.w?a.w+(a.h?' × '+a.h:'')+(a.d?' × ลึก '+a.d:'')+' ซม.':'–',h?'บน'+fxTypes[h.t].name+' ('+(hostAt(a)+1)+')':({f:'ด้านหน้า',b:'ด้านหลัง',l:'ด้านซ้าย',r:'ด้านขวา',t:'ด้านบน',u:'ใต้ชิ้นงาน'})[a.f],h?'จากซ้าย '+cmText(a.x+h.w/200-wide)+(a.t==='drawer'||h.t==='shelf'&&a.f==='f'?'':a.f==='f'?' · จากล่าง '+cmText(a.y):' · จากหน้า '+cmText(h.d/100-a.z))+' ซม.':up?'จากซ้าย '+cmText(p.x+v.w/200-wide)+' · จากหน้า '+cmText(v.d/200-p.z)+' ซม.':'จากซ้าย '+cmText(faceU(a.f,p)+half-wide)+' · จากพื้น '+cmText(p.y+(unit.lift||0))+' ซม.',money(fxPrice(a))]})]
  if(list.length)for(let at=0;at<list.length;at+=17){let page=frame('รายการประกอบ'+(at?' (ต่อ)':'')),cols=[14,26,102,152,182,283],y=33;await step(5,page.title);['ที่','รายการ','ขนาด','ตำแหน่ง','ระยะ','ราคา'].forEach((t,i)=>page.push({k:'text',x:cols[i],y,s:3.1,t,c:greyC,a:i===5?'end':'start',b:1}));page.push({k:'segs',p:[12,y+2.4,285,y+2.4],w:.3,c:inkC});for(let r of list.slice(at,at+17)){y+=7.5;r.forEach((t,i)=>t&&page.push({k:'text',x:cols[i],y,s:3.3,t,a:i===5?'end':'start'}));page.push({k:'segs',p:[12,y+2.4,285,y+2.4],w:.1,c:'#d8d3cc'})}}
 }
 // frame and title block on every sheet
 pages.forEach((p,i)=>p.unshift({k:'rect',x:7,y:7,w:283,h:196,lw:.35,c:inkC},{k:'segs',p:[7,20,290,20,7,190,290,190],w:.2,c:inkC},{k:'text',x:12,y:15.6,s:5,t:'TFW Furniture',b:1},{k:'text',x:148.5,y:15.4,s:4.2,t:p.title,a:'middle',b:1},{k:'text',x:285,y:15.4,s:3.2,t:'แผ่นที่ '+(i+1)+' / '+pages.length,a:'end',c:greyC},{k:'text',x:12,y:197.6,s:3.1,t:products[v.id].kind+' '+products[v.id].name+' · รหัสแบบ '+code},{k:'text',x:148.5,y:197.6,s:2.7,t:'หน่วยเป็นเซนติเมตร · แบบเพื่อประเมินราคา ร้านจะวัดและยืนยันก่อนผลิต',a:'middle',c:greyC},{k:'text',x:285,y:197.6,s:3.1,t:date,a:'end'}))
 pages.code=code;return pages
}
function boxOf2(m,frontOnly){m.updateWorldMatrix(true,false);let b=new T.Box3(),q=new T.Vector3(),a=m.geometry.attributes.position,I=m.geometry.index?.array,n=I?I.length:a.count;for(let i=0;i<n;i++)b.expandByPoint(q.fromBufferAttribute(a,I?I[i]:i).applyMatrix4(m.matrixWorld));return b}
function sheetPicture(v,c){
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(19,1500/1200,.2,90),key=lights(scene,false),g=drawPiece(v).children[0],floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.16}));scene.add(g,floor);key.position.set(-2.7,9,3.6);floor.receiveShadow=true;if(isDecor(v)){floor.position.z=-v.d/200-.001;key.position.set(-1.6,4.2,10)}else{floor.rotation.x=-Math.PI/2;floor.position.y=-.002}
 let b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3()),m=b.getCenter(new T.Vector3()),flat=Math.hypot(v.w,v.d)/100,h=s.y,p=.34,need=Math.max(flat*1200/1500,h*Math.cos(p)+flat*Math.sin(p))*1.16,dist=need/2/Math.tan(19*Math.PI/360)+flat*.32,a=isDecor(v)?.36:.58
 cam.position.set(Math.sin(a)*Math.cos(p)*dist,h/2+Math.sin(p)*dist,Math.cos(a)*Math.cos(p)*dist);cam.lookAt(0,h/2,0);let raw=document.createElement('canvas');render3(raw,scene,cam,1500,1200);c.width=1500;c.height=1200;let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1500,1200);x.drawImage(raw,0,0);key.shadow.dispose();floor.geometry.dispose()
}
const ruler=document.createElement('canvas').getContext('2d'),sheetFont='"IBM Plex Sans Thai","Noto Sans Thai","Leelawadee UI",Tahoma,sans-serif'
function textWidth(t,s,b){ruler.font=(b?600:400)+' 100px '+sheetFont;return ruler.measureText(t).width/100*s}
function wrapText(t,w,s){
 if(textWidth(t,s)<=w)return [t];let words=[];try{words=[...new Intl.Segmenter('th',{granularity:'word'}).segment(t)].map(x=>x.segment)}catch{words=t.split(/(?<= )/)}
 let out=[''];for(let q of words){if(textWidth(out.at(-1)+q,s)>w&&out.at(-1).trim())out.push('');out[out.length-1]+=q}return out.map(q=>q.trim())
}
function sheetSVG(page){
 let r=x=>Math.round(x*100)/100,seg=p=>{let d='';for(let i=0;i<p.length;i+=4)d+='M'+r(p[i])+' '+r(p[i+1])+'L'+r(p[i+2])+' '+r(p[i+3]);return d}
 return '<svg class="sheet" viewBox="0 0 297 210" role="img" aria-label="'+esc(page.title)+'">'+page.map(m=>m.k==='segs'?m.p.length?'<path d="'+seg(m.p)+'" stroke="'+m.c+'" stroke-width="'+m.w+'"/>':'':m.k==='rect'?'<rect x="'+m.x+'" y="'+m.y+'" width="'+m.w+'" height="'+m.h+'" stroke="'+m.c+'" stroke-width="'+m.lw+'"/>':m.k==='dot'?'<circle cx="'+r(m.x)+'" cy="'+r(m.y)+'" r="'+m.r+'" style="fill:'+m.c+';stroke:#fff;stroke-width:.4"/>':m.k==='img'?'<image href="'+m.c.toDataURL('image/jpeg',.9)+'" x="'+m.x+'" y="'+m.y+'" width="'+m.w+'" height="'+m.h+'"/>':'<text x="'+r(m.x)+'" y="'+r(m.y)+'" font-size="'+m.s+'" text-anchor="'+(m.a||'start')+'" style="fill:'+(m.c||inkC)+(m.b?';font-weight:600':'')+'"'+(m.r?' transform="rotate('+m.r+' '+r(m.x)+' '+r(m.y)+')"':'')+'>'+esc(m.t)+'</text>').join('')+'</svg>'
}
// ---- PDF: lines stay lines; words are drawn by the browser so Thai vowels and tone marks sit where they should
async function sheetPDF(pages){
 let parts=[],size=0,offs=[],enc=new TextEncoder(),put=x=>{let b=typeof x==='string'?enc.encode(x):x;parts.push(b);size+=b.length},objs=1,U=72/25.4,H=210*U,n=x=>(Math.round(x*1000)/1000).toString()
 let zip=async b=>{if(typeof CompressionStream==='undefined')return null;let s=new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'));return new Uint8Array(await new Response(s).arrayBuffer())}
 let obj=async(dict,data,id=objs++)=>{offs[id]=size;put(id+' 0 obj\n');if(data){let z=dict.includes('/DCTDecode')?null:await zip(data);if(z){data=z;dict+='/Filter/FlateDecode'}put('<<'+dict+'/Length '+data.length+'>>\nstream\n');put(data);put('\nendstream')}else put(dict);put('\nendobj\n');return id}
 let rgb=c=>[1,3,5].map(i=>n(parseInt(c.slice(i,i+2),16)/255)).join(' '),words=new Map(),dpmm=16
 put('%PDF-1.5\n%\u00e2\u00e3\n');let catalog=objs++,tree=objs++,kids=[]
 // one soft mask per different word
 let word=async(t,s,b)=>{let k=[t,s,b?1:0].join('|');if(words.has(k))return words.get(k);let px=s*dpmm,c=document.createElement('canvas'),x=c.getContext('2d'),f=(b?600:400)+' '+px+'px '+sheetFont;x.font=f;let w=Math.ceil(x.measureText(t).width)+4,h=Math.ceil(px*1.9);c.width=w;c.height=h;x=c.getContext('2d');x.font=f;x.fillStyle='#000';x.fillText(t,2,px*1.35);let d=x.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]
  let mask=await obj('/Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceGray/BitsPerComponent 8',m),r={mask,w:w/dpmm,h:h/dpmm,up:h/dpmm-px*1.35/dpmm,left:2/dpmm,by:{}};words.set(k,r);return r}
 let ink=async(r,c)=>r.by[c]??=await obj('/Type/XObject/Subtype/Image/Width 1/Height 1/ColorSpace/DeviceRGB/BitsPerComponent 8/SMask '+r.mask+' 0 R',Uint8Array.from([1,3,5].map(i=>parseInt(c.slice(i,i+2),16))))
 for(let page of pages){
  let s='1 J 1 j\n',use=new Map(),name=id=>{if(!use.has(id))use.set(id,'I'+id);return use.get(id)}
  for(let m of page){
   if(m.k==='segs'){if(!m.p.length)continue;s+=rgb(m.c)+' RG '+n(m.w*U)+' w\n';for(let i=0;i<m.p.length;i+=4)s+=n(m.p[i]*U)+' '+n(H-m.p[i+1]*U)+' m '+n(m.p[i+2]*U)+' '+n(H-m.p[i+3]*U)+' l\n';s+='S\n'}
   if(m.k==='rect')s+=rgb(m.c)+' RG '+n(m.lw*U)+' w '+n(m.x*U)+' '+n(H-(m.y+m.h)*U)+' '+n(m.w*U)+' '+n(m.h*U)+' re S\n'
   if(m.k==='dot'){let r=m.r*U,k=r*.5523,x=m.x*U,y=H-m.y*U;s+=rgb(m.c)+' rg '+n(x+r)+' '+n(y)+' m '+[[x+r,y+k,x+k,y+r,x,y+r],[x-k,y+r,x-r,y+k,x-r,y],[x-r,y-k,x-k,y-r,x,y-r],[x+k,y-r,x+r,y-k,x+r,y]].map(q=>q.map(n).join(' ')+' c').join(' ')+' f\n'}
   if(m.k==='img'){let d=atob(m.c.toDataURL('image/jpeg',.92).split(',')[1]),b=Uint8Array.from(d,c=>c.charCodeAt(0)),id=await obj('/Type/XObject/Subtype/Image/Width '+m.c.width+'/Height '+m.c.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode',b);s+='q '+n(m.w*U)+' 0 0 '+n(m.h*U)+' '+n(m.x*U)+' '+n(H-(m.y+m.h)*U)+' cm /'+name(id)+' Do Q\n'}
   if(m.k==='text'){
    let w=textWidth(m.t,m.s,m.b),dx=m.a==='middle'?-w/2:m.a==='end'?-w:0
    let r=await word(m.t,m.s,m.b),id=await ink(r,m.c||inkC),A=(-(m.r||0))*Math.PI/180,c=Math.cos(A),q=Math.sin(A),lx=(dx-r.left)*U,ly=-r.up*U
    s+='q '+[c,q,-q,c,m.x*U,H-m.y*U].map(n).join(' ')+' cm '+n(r.w*U)+' 0 0 '+n(r.h*U)+' '+n(lx)+' '+n(ly)+' cm /'+name(id)+' Do Q\n'}
  }
  let content=await obj('',enc.encode(s)),id=await obj('<</Type/Page/Parent '+tree+' 0 R/MediaBox[0 0 '+n(297*U)+' '+n(H)+']/Contents '+content+' 0 R/Resources<</XObject<<'+[...use].map(([i,k])=>'/'+k+' '+i+' 0 R').join('')+'>>>>>>');kids.push(id)
 }
 await obj('<</Type/Catalog/Pages '+tree+' 0 R>>',null,catalog);await obj('<</Type/Pages/Kids['+kids.map(k=>k+' 0 R').join(' ')+']/Count '+kids.length+'>>',null,tree)
 let at=size;put('xref\n0 '+objs+'\n0000000000 65535 f \n');for(let i=1;i<objs;i++)put(String(offs[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<</Size '+objs+'/Root '+catalog+' 0 R>>\nstartxref\n'+at+'\n%%EOF')
 return new Blob(parts,{type:'application/pdf'})
}
// ---- the viewer
let sheetPages=null
async function openSheet(){
 let d=$('sheetView');if(!d){d=document.createElement('dialog');d.id='sheetView';document.body.append(d);d.addEventListener('close',()=>{d.innerHTML='';sheetPages=null});d.addEventListener('click',e=>{if(e.target===d)d.close()})}
 let v={...o,add:[...(o.add||[])]}
 d.innerHTML='<div class="sheetTop"><div><b>แบบ 2 มิติ</b><small>'+esc(products[v.id].kind+' '+products[v.id].name)+' · ทุกด้านพร้อมขนาด</small></div><div class="sheetTools"><button class="pillBtn" id="sheetZoom" aria-pressed="false">'+svg('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5M8 11h6M11 8v6')+'<span>ขยาย</span></button><button class="cta" id="sheetSave" disabled>'+svg('M12 3v12M7 11l5 5 5-5M4 21h16')+'ดาวน์โหลด PDF</button><button class="shutSheet" aria-label="ปิด">'+svg('M6 6l12 12M18 6 6 18')+'</button></div></div><div class="sheetBody"><p class="sheetWait" role="status">กำลังเขียนแบบ…</p></div>'
 d.querySelector('.shutSheet').onclick=()=>d.close();$('sheetZoom').onclick=()=>{let b=d.querySelector('.sheetBody'),on=b.classList.toggle('big');$('sheetZoom').setAttribute('aria-pressed',on);$('sheetZoom').lastChild.textContent=on?'พอดีจอ':'ขยาย'}
 if(!d.open)d.showModal()
 try{
  await document.fonts?.load('600 20px "IBM Plex Sans Thai"','กขค');await document.fonts?.load('400 20px "IBM Plex Sans Thai"','กขค')
  let pages=await makeSheets(v,(i,s)=>{let w=d.querySelector('.sheetWait');if(w)w.textContent='กำลังเขียนแบบ '+s+'…'});if(!d.open)return
  sheetPages=pages;d.querySelector('.sheetBody').innerHTML=pages.map(sheetSVG).join('')
  let save=$('sheetSave');save.disabled=false;save.onclick=async()=>{save.disabled=true;try{let b=await sheetPDF(pages),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='TFW-Furniture-'+pages.code.toLowerCase()+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}catch(e){console.error(e);notify('สร้างไฟล์ PDF ไม่สำเร็จ ลองอีกครั้ง')}save.disabled=false}
 }catch(e){console.error(e);let b=d.querySelector('.sheetBody');if(b)b.innerHTML='<p class="sheetWait">เขียนแบบไม่สำเร็จ ลองปิดแล้วเปิดใหม่</p>'}
}
