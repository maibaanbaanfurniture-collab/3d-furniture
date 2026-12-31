// What lies under the model on the front page: its shadow on the sheet of paper and the size of the whole home, drawn beside it
// like on a plan. The paper itself is the background of the page (style.css, textures/paper.webp).
// Everything is painted once: the sheet, and one strip of sizes for each of the four sides. Turning the home only fades the strips.
// plots(): the rooms in the picture, [{cells:[[x0,z0,x1,z1]…],high}]
function mountPaper(scene,plots,own){
 let c=document.createElement('canvas'),tex=own(new T.CanvasTexture(c)),mesh=new T.Mesh(own(new T.PlaneGeometry(1,1)),own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}))),last=''
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;mesh.rotation.x=-Math.PI/2;mesh.renderOrder=-9;mesh.frustumCulled=false;mesh.raycast=()=>{};Object.assign(mesh.userData,{exterior:true,beam:true});scene.add(mesh)
 const strips=[[true,1],[true,-1],[false,1],[false,-1]].map(([flat,s])=>{let c=document.createElement('canvas'),tex=own(new T.CanvasTexture(c)),m=new T.Mesh(own(new T.PlaneGeometry(1,1)),own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false})));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;m.rotation.x=-Math.PI/2;m.renderOrder=-8;m.frustumCulled=false;m.raycast=()=>{};Object.assign(m.userData,{exterior:true,beam:true});scene.add(m);return {flat,s,c,tex,m,texts:[]}})
 function paint(rooms,small){
  let cells=rooms.flatMap(r=>r.cells),b=[Math.min(...cells.map(q=>q[0])),Math.min(...cells.map(q=>q[1])),Math.max(...cells.map(q=>q[2])),Math.max(...cells.map(q=>q[3]))],w=b[2]-b[0],d=b[3]-b[1],most=Math.max(w,d),u=Math.max(.72,Math.min(2.6,most/8.5))*(small?1.5:1),M=2.7*u,k=Math.min(170,(gfx.level?2400:1500)/(most+2*M))
  let W=Math.round((w+2*M)*k),H=Math.round((d+2*M)*k),X=x=>(x-b[0]+M)*k,Z=z=>(z-b[1]+M)*k;c.width=W;c.height=H;let g=c.getContext('2d')
  // the shadow: close under the slab, wide around it, and thrown away from the light as far as the walls are high
  let t=document.createElement('canvas');t.width=W;t.height=H;let s=t.getContext('2d'),high=Math.max(...rooms.map(r=>r.high)),put=(ox,oz,by)=>{for(let q of cells)s.fillRect(X(q[0]-by+ox),Z(q[1]-by+oz),(q[2]-q[0]+2*by)*k,(q[3]-q[1]+2*by)*k)}
  let cast=(blur,alpha,dx=0,dz=0)=>{g.save();g.shadowColor='rgba(6,6,8,'+alpha+')';g.shadowBlur=blur*k;g.shadowOffsetX=W*2+dx*k;g.shadowOffsetY=dz*k;g.drawImage(t,-W*2,0);g.restore()}
  put(0,0,.1);cast(1.5*u,.5,.1,.16);cast(.5,.55);cast(.12,.6);for(let i=1;i<=16;i++)put(high*.4*i/16,-high*.5*i/16,.08);cast(.55,.34)
  // plan lines: thin ones through every corner of every room, fading out over the sheet
  let ink=a=>'rgba(236,240,246,'+a+')',px=Math.max(1,k*.011*u),line=(x0,z0,x1,z1,a,f=1,dash)=>{g.strokeStyle=ink(a);g.lineWidth=px*f;g.setLineDash(dash?dash.map(n=>n*k*u):[]);g.beginPath();g.moveTo(X(x0),Z(z0));g.lineTo(X(x1),Z(z1));g.stroke();g.setLineDash([])}
  let marks=(i,j)=>{let l=[...new Set(cells.flatMap(q=>[q[i],q[j]]).map(n=>Math.round(n*100)/100))].sort((p,q)=>p-q),out=[];for(let n of l)if(!out.length||n-out[out.length-1]>.28)out.push(n);if(l[l.length-1]-out[out.length-1]>.001)out[out.length-1]=l[l.length-1];return out},xs=marks(0,2),zs=marks(1,3),E=M*.96
  for(let x of xs){let end=x===xs[0]||x===xs[xs.length-1];line(x,b[1]-E,x,b[3]+E,end?.34:.16,1,end?null:[.16,.09])}for(let z of zs){let end=z===zs[0]||z===zs[zs.length-1];line(b[0]-E,z,b[2]+E,z,end?.34:.16,1,end?null:[.16,.09])}
  for(let [x,z] of [[b[0]-M*.8,b[1]-M*.8],[b[2]+M*.8,b[1]-M*.8],[b[0]-M*.8,b[3]+M*.8],[b[2]+M*.8,b[3]+M*.8]]){line(x-.13*u,z,x+.13*u,z,.5);line(x,z-.13*u,x,z+.13*u,.5)}
  g.globalCompositeOperation='destination-in';let f=(x0,z0,x1,z1)=>{let q=g.createLinearGradient(x0,z0,x1,z1),m=Math.min(.45,M*k*.75/Math.hypot(x1-x0,z1-z0));q.addColorStop(0,'#0000');q.addColorStop(m,'#000');q.addColorStop(1-m,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,W,H)};f(0,0,W,0);f(0,0,0,H);g.globalCompositeOperation='source-over'
  // the sizes, a strip for each side; the two towards whoever is looking are shown
  let text=(s,x,z,turn,size,a)=>{g.save();g.translate(X(x),Z(z));g.rotate(turn);g.font='600 '+size*k*u+'px "IBM Plex Sans Thai",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink(a);g.fillText(s,0,0);g.restore()},cm=n=>Math.round(n*100).toLocaleString('th-TH')
  let dim=(flat,from,to,at,out,name,a,size,f)=>{let P=(l,m)=>flat?[l,m]:[m,l],ln=(l0,m0,l1,m1,...r)=>line(...P(l0,m0),...P(l1,m1),...r),tk=.09*u;ln(from-.12*u,at,to+.12*u,at,a,f);for(let e of [from,to]){ln(e-tk,at+tk*(flat?1:-1),e+tk,at-tk*(flat?1:-1),a,f*1.5);ln(e,at-.2*u*out,e,at+.14*u*out,a*.8,f)}
   let turn=flat?out>0?0:Math.PI:out>0?-Math.PI/2:Math.PI/2;text(name,...P((from+to)/2,at+out*size*.82*u),turn,size,Math.min(1,a+.12));if(f>1)strip.texts.push(P((from+to)/2,at+out*size*.5*u))}
  let strip,two=rooms.length>1,near=.62*u,far=two?1.42*u:.8*u
  for(strip of strips){let {flat,s}=strip,l=flat?xs:zs,edge=flat?s>0?b[3]:b[1]:s>0?b[2]:b[0],all=flat?w:d,deep=far+.75*u,x0=flat?b[0]-.6*u:s>0?edge:edge-deep,z0=flat?s>0?edge:edge-deep:b[1]-.6*u,wide=flat?w+1.2*u:deep,high=flat?deep:d+1.2*u
   strip.texts=[];strip.c.width=Math.round(wide*k);strip.c.height=Math.round(high*k);g=strip.c.getContext('2d');X=x=>(x-x0)*k;Z=z=>(z-z0)*k;strip.m.scale.set(wide,high,1);strip.m.position.set(x0+wide/2,-.185,z0+high/2);strip.tex.dispose();strip.tex.needsUpdate=true
   if(two&&l.length>2)for(let i=0;i<l.length-1;i++)if(l[i+1]-l[i]>.5*u)dim(flat,l[i],l[i+1],edge+s*near,s,cm(l[i+1]-l[i]),.62,.2,1)
   dim(flat,l[0],l[l.length-1],edge+s*far,s,(flat?'กว้าง':'ลึก')+(two?'รวม ':' ')+cm(all)+' ซม.',.95,.29,1.5)}
  mesh.scale.set(w+2*M,d+2*M,1);mesh.position.set((b[0]+b[2])/2,-.186,(b[1]+b[3])/2);tex.dispose();tex.needsUpdate=true
 }
 document.fonts?.ready.then(()=>last='')
 const sheet={texts:[],show(on){mesh.visible=on;for(let q of strips)q.m.visible=on&&q.m.material.opacity>.01},update(az){
  let r=plots(),small=innerWidth<760,key=JSON.stringify([r,small]);if(key!==last&&r.length){last=key;paint(r,small)}
  sheet.texts=[];for(let q of strips){let n=q.s*(q.flat?Math.cos(az):Math.sin(az)),o=Math.max(0,Math.min(1,(n-.08)/.42));q.m.material.opacity=o*o*(3-2*o);q.m.visible=o>.01;if(n>.3)sheet.texts.push(...q.texts)}
 },margin:r=>.95*Math.max(.72,Math.min(2.6,r/8.5))*(innerWidth<760?working?1.15:1.8:1)}
 return sheet
}
