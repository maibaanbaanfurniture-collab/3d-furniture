// Set dressing: pillows, lamps, a computer, cups, plants, books, clocks... The shop does not sell these, so they have
// no price, never show in the catalogue and cannot go into the cart. They only dress a room.
// Ids start at 1000 so new products can be added without disturbing saved rooms.
const propRows=[
["blanket","ผ้าห่มคลุม","ผ้า",152,126,7,"#a9552f",{"drape":1}],
["folded","ผ้าห่มพับ","ผ้า",59,39,14,"#7b8a86",{}],
["pillow","หมอนหนุน","ผ้า",66,44,17,"#efe7da",{}],
["cushion","หมอนอิง","ผ้า",45,23,43,"#6f7560",{}],
["rug","พรมกลม","ผ้า",160,160,2,"#d8c9b0",{"floor":1}],
["tablelamp","โคมไฟตั้งโต๊ะ","โคมไฟ",30,30,43,"#a9552f",{}],
["floorlamp","โคมไฟตั้งพื้น","โคมไฟ",42,42,153,"#26221f",{"floor":1}],
["candle","เทียนหอม","โคมไฟ",8,8,9,"#e8dfd0",{}],
["computer","คอมพิวเตอร์","เครื่องใช้ไฟฟ้า",62,38,48,"#26282a",{}],
["laptop","โน้ตบุ๊ก","เครื่องใช้ไฟฟ้า",33,30,22,"#b9bab8",{}],
["speaker","ลำโพง","เครื่องใช้ไฟฟ้า",18,21,30,"#8f5f3b",{}],
["tv","ทีวี","เครื่องใช้ไฟฟ้า",124,21,75,"#232425",{}],
["mug","แก้วกาแฟ","บนโต๊ะ",11,8,9,"#e9e1d3",{}],
["glass","แก้วน้ำ","บนโต๊ะ",7,7,12,"#cfe0e2",{}],
["plates","จานซ้อน","บนโต๊ะ",26,26,5,"#efe7da",{}],
["dining","ชุดจานอาหาร","บนโต๊ะ",44,30,5,"#efe7da",{}],
["teapot","กาน้ำชา","บนโต๊ะ",20,16,19,"#3f4a44",{}],
["fruit","ชามผลไม้","บนโต๊ะ",28,28,15,"#8f5f3b",{}],
["smallplant","กระถางเล็ก","ต้นไม้",18,17,24,"#e9e1d3",{}],
["bigplant","ต้นไม้ใหญ่","ต้นไม้",62,61,128,"#d8cbb8",{}],
["flowers","แจกันดอกไม้","ต้นไม้",19,17,44,"#7b8a86",{}],
["bookrow","หนังสือตั้ง","หนังสือและของโชว์",27,16,24,"#b5633a",{}],
["bookstack","หนังสือซ้อน","หนังสือและของโชว์",26,19,9,"#3f4a44",{}],
["photo","กรอบรูปตั้งโต๊ะ","หนังสือและของโชว์",16,11,21,"#8f5f3b",{}],
["basket","ตะกร้าสาน","หนังสือและของโชว์",36,36,31,"#b9976b",{}],
["deskclock","นาฬิกาตั้งโต๊ะ","หนังสือและของโชว์",17,7,18,"#8f5f3b",{"clock":[0,0.094,0.0325]}],
["wallclock","นาฬิกาแขวน","หนังสือและของโชว์",34,4,34,"#c69867",{"wall":1,"clock":[0,0.17,0.012]}],
["frontwasher","เครื่องซักผ้าฝาหน้า","เครื่องใช้ไฟฟ้า",60,60,85,"#eef0ee",{"floor":1,"solid":1}],
["topwasher","เครื่องซักผ้าฝาบน","เครื่องใช้ไฟฟ้า",57,57,99,"#eef0ee",{"floor":1,"solid":1}],
["aircon","แอร์ติดผนัง","เครื่องใช้ไฟฟ้า",86,21,30,"#f3f4f2",{"wall":1,"high":1,"cool":1}],
["airtower","แอร์ตั้งพื้น","เครื่องใช้ไฟฟ้า",50,33,178,"#f3f4f2",{"floor":1,"solid":1,"cool":1}]
]
propRows.forEach(([key,kind,group,w,d,h,color,extra],i)=>products[1000+i]={name:key,kind,room:-1,w,d,h,price:0,type:extra.wall?'wall':'prop',color,id:1000+i,mat:0,finish:0,surface:0,qty:1,prop:key,group,...extra})
const isProp=v=>!!products[v.id].prop,isLoose=v=>isProp(v)&&!isDecor(v),goods=products.filter(p=>!p.prop),props=products.filter(p=>p.prop),propGroups=[...new Set(props.map(p=>p.group))]
const propColors=['#efe7da','#d8c9b0','#a9552f','#c9a878','#6f7560','#3f4a44','#7b8a86','#8fa3b5','#8f5f3b','#e3b7a4','#26282a','#ffffff']
const screens={computer:[.598,.334,0,.2975,-.1128,0],laptop:[.31,.195,0,.115,-.1385,-.30],tv:[1.22,.676,0,.402,.0141,0]}
function propUnit(v){
 let base=products[v.id],group=new T.Group(),now=new Date()
 if(base.cool)group.add(coolUnit(v));else for(let {g,col,tex,part} of meshes.Props){
  let [key,hand]=part.split('|');if(key!==base.prop||tex==='screen')continue
  let own=col.toLowerCase()===base.color.toLowerCase(),m=new T.Mesh(g,partMat(own?v.color:col,tex,v.finish))
  m.castShadow=tex!=='glow'&&tex!=='glassjar';m.receiveShadow=!(base.solid&&tex==='ceramic');m.userData.product=v.id
  if(hand){m.position.set(...base.clock);m.rotation.z=-6.28319*(hand==='hour'?(now.getHours()%12+now.getMinutes()/60)/12:now.getMinutes()/60);m.castShadow=false}
  group.add(m)
 }
 let s=screens[base.prop];if(s){let m=new T.Mesh(viewPlane,picture(base.prop==='tv'?5:0,s[0],s[1]));m.scale.set(s[0],s[1],1);m.position.set(s[2],s[3],s[4]);m.rotation.x=s[5];m.userData.product=v.id;group.add(m)}
 group.scale.set(v.w/base.w,v.h/base.h,v.d/base.d);return group
}
// a blanket takes the shape of whatever it lies on: flat on top, folding over the edges and hanging down
function drapeOver(root,v,under,floorY){
 let w=v.w/100,d=v.d/100,gx=72,gz=60,H=new Float32Array(gx*gz).fill(floorY),inv=root.matrixWorld.clone().invert(),p=new T.Vector3()
 under?.traverse(m=>{
  if(!m.isMesh||!m.visible||m.userData.beam||m.userData.view||m.isSkinnedMesh)return
  let a=m.geometry.attributes.position,idx=m.geometry.index?.array,n=idx?idx.length:a.count,mw=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),V=new Float32Array(a.count*3)
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(mw);V[i*3]=(p.x/w+.5)*(gx-1);V[i*3+1]=p.y;V[i*3+2]=(p.z/d+.5)*(gz-1)}
  for(let t=0;t<n;t+=3){
   let A=(idx?idx[t]:t)*3,B=(idx?idx[t+1]:t+1)*3,C=(idx?idx[t+2]:t+2)*3;if(Math.max(V[A+1],V[B+1],V[C+1])>.3)continue
   let x0=Math.max(0,Math.ceil(Math.min(V[A],V[B],V[C]))),x1=Math.min(gx-1,Math.floor(Math.max(V[A],V[B],V[C]))),z0=Math.max(0,Math.ceil(Math.min(V[A+2],V[B+2],V[C+2]))),z1=Math.min(gz-1,Math.floor(Math.max(V[A+2],V[B+2],V[C+2])))
   if(x0>x1||z0>z1)continue
   let e=(V[B]-V[A])*(V[C+2]-V[A+2])-(V[C]-V[A])*(V[B+2]-V[A+2]);if(Math.abs(e)<1e-9)continue
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){let s=((x-V[A])*(V[C+2]-V[A+2])-(V[C]-V[A])*(z-V[A+2]))/e,q=((V[B]-V[A])*(z-V[A+2])-(x-V[A])*(V[B+2]-V[A+2]))/e;if(s<-.001||q<-.001||s+q>1.001)continue;let y=V[A+1]+s*(V[B+1]-V[A+1])+q*(V[C+1]-V[A+1]);if(y>H[z*gx+x])H[z*gx+x]=y}
  }
 })
 // cloth has some stiffness: widen every top a little, and slope rather than tear at the two ends
 let W1=H;for(let k=0;k<2;k++){let F=W1;W1=F.slice();for(let z=0;z<gz;z++)for(let x=0;x<gx;x++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){let X=x+a,Z=z+b;if(X>=0&&Z>=0&&X<gx&&Z<gz&&F[Z*gx+X]-.002>W1[z*gx+x])W1[z*gx+x]=F[Z*gx+X]-.002}}
 let dz=d/(gz-1)*4;for(let x=0;x<gx;x++){for(let z=1;z<gz;z++)W1[z*gx+x]=Math.max(W1[z*gx+x],W1[(z-1)*gx+x]-dz);for(let z=gz-2;z>=0;z--)W1[z*gx+x]=Math.max(W1[z*gx+x],W1[(z+1)*gx+x]-dz)}
 let at=(x,z)=>{let a=Math.max(0,Math.min(gx-1.001,(x/w+.5)*(gx-1))),b=Math.max(0,Math.min(gz-1.001,(z/d+.5)*(gz-1))),i=a|0,j=b|0,f=a-i,g=b-j,k=j*gx+i;return (W1[k]*(1-f)+W1[k+1]*f)*(1-g)+(W1[k+gx]*(1-f)+W1[k+gx+1]*f)*g}
 let N=54,M=40,P=new Float32Array((N+1)*(M+1)*3),U=new Float32Array((N+1)*(M+1)*2),I=[],ds=w/N,put=(i,j,x,y,z)=>{let k=j*(N+1)+i;P.set([x,y,z],k*3);U.set([i*ds,j/M*d],k*2)}
 for(let j=0;j<=M;j++){
  let z=(j/M-.5)*d,zz=z+.012*Math.sin(z*3)
  for(let s of [-1,1]){
   let x=0,y=at(0,z)+.017,top=y
   for(let i=0;i<=N/2;i++){
    let hang=Math.max(0,Math.min(1,(top-y-.05)/.18)),fold=hang*(.013+.013*Math.sin(z*21+s)+.007*Math.sin(z*47+2*s))
    put(N/2+s*i,j,s*(x+fold)+.006*Math.sin(z*6),y+(1-hang)*(.004*Math.sin(x*17+z*9)+.003*Math.sin(x*31-z*23)),zz)
    let to=at(s*(x+ds),z)+.017,dy=to-y
    if(dy<-ds*1.2){y=Math.max(to,y-ds*.985);x+=ds*.1}else{dy=Math.max(-ds*.96,Math.min(ds*.96,dy));x+=Math.sqrt(ds*ds-dy*dy);y+=dy}
   }
  }
 }
 for(let r=0;r<2;r++){let Q=P.slice();for(let j=1;j<M;j++)for(let i=0;i<=N;i++)for(let k=0;k<2;k++){let q=(j*(N+1)+i)*3+k;P[q]=Q[q]*.5+(Q[q-(N+1)*3]+Q[q+(N+1)*3])*.25}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g
}
