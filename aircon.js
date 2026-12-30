// Air conditioners for the set dressing: a split unit on the wall and a floor-standing tower. Drawn here, not loaded, in metres:
// x across, y up from the bottom, z towards the room with the middle of the depth at 0.
// gives every corner sharper than `angle` a clean edge and keeps the rest smooth
function crease(g,angle=.6){
 g=g.index?g.toNonIndexed():g;let p=g.attributes.position,n=p.count,F=new Float32Array(n*3),at=new Map(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new Float32Array(n*3),lim=Math.cos(angle)
 let key=i=>Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4)
 for(let i=0;i<n;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);B.cross(C);for(let k=0;k<3;k++){F.set([B.x,B.y,B.z],(i+k)*3);let q=key(i+k);at.has(q)?at.get(q).push(i+k):at.set(q,[i+k])}}
 for(let i=0;i<n;i++){let x=F[i*3],y=F[i*3+1],z=F[i*3+2],l=Math.hypot(x,y,z)||1,a=0,b=0,c=0;for(let j of at.get(key(i))){let u=F[j*3],v=F[j*3+1],w=F[j*3+2],m=Math.hypot(u,v,w)||1;if((x*u+y*v+z*w)/(l*m)>=lim){a+=u;b+=v;c+=w}}let m=Math.hypot(a,b,c)||1;N.set([a/m,b/m,c/m],i*3)}
 g.setAttribute('normal',new T.BufferAttribute(N,3));return g
}
// a side view [z,y] drawn out along x, with softened ends
function drawnOut(pts,x0,x1,soft=0,angle){
 let s=new T.Shape(pts.map(([z,y])=>new T.Vector2(-z,y))),g=new T.ExtrudeGeometry(s,{depth:x1-x0-2*soft,bevelEnabled:soft>0,bevelThickness:soft,bevelSize:soft,bevelOffset:-soft,bevelSegments:4,steps:1})
 g.translate(0,0,x0+soft);g.rotateY(Math.PI/2);return crease(g,angle)
}
// corners of a side view rounded off: [z,y,radius]
function rounded(pts,n=7){
 let out=[],k=pts.length;pts.forEach(([x,y,r=0],i)=>{if(!r)return out.push([x,y]);let [a,b]=pts[(i+k-1)%k],[c,d]=pts[(i+1)%k],u=Math.hypot(a-x,b-y),v=Math.hypot(c-x,d-y),q=Math.min(r,u*.49,v*.49),p0=[x+(a-x)/u*q,y+(b-y)/u*q],p1=[x+(c-x)/v*q,y+(d-y)/v*q]
  for(let j=0;j<=n;j++){let t=j/n,s=1-t;out.push([s*s*p0[0]+2*s*t*x+t*t*p1[0],s*s*p0[1]+2*s*t*y+t*t*p1[1]])}});return out
}
// a rounded rectangle seen from above, drawn upwards
function upright(w,d,r,y0,y1,soft=.004){
 let g=new T.ExtrudeGeometry(new T.Shape(rounded([[-w/2,-d/2,r],[w/2,-d/2,r],[w/2,d/2,r],[-w/2,d/2,r]],10).map(p=>new T.Vector2(...p))),{depth:y1-y0-2*soft,bevelEnabled:soft>0,bevelThickness:soft,bevelSize:soft,bevelOffset:-soft,bevelSegments:4})
 g.translate(0,0,y0+soft);g.rotateX(-Math.PI/2);return crease(g)
}
const coolMats={}
const coolMat=(k,o)=>coolMats[k]??=new T.MeshStandardMaterial(tx.wood?{...o,envMap:shine(),envMapIntensity:.8}:o)
// the temperature, in lit figures on dark glass
function coolFigures(fridge=false){
 let id=fridge?'cold':'cool';if(artCache.has(id))return artCache.get(id)
 let c=document.createElement('canvas');c.width=256;c.height=128;let x=c.getContext('2d');x.fillStyle='#15191b';x.fillRect(0,0,256,128)
 let seg=[1,1,0,1,1,0,1],draw=(ox,on)=>{x.lineCap='round';x.lineWidth=11;let S=[[8,0,46,0],[54,8,54,36],[54,52,54,80],[8,88,46,88],[0,52,0,80],[0,8,0,36],[8,44,46,44]];S.forEach((q,i)=>{x.strokeStyle=on[i]?'#d9fbff':'#223034';x.shadowColor='#6fe9ff';x.shadowBlur=on[i]?9:0;x.beginPath();x.moveTo(ox+q[0],20+q[1]);x.lineTo(ox+q[2],20+q[3]);x.stroke()})}
 draw(42,fridge?[0,0,0,0,0,0,0]:seg);draw(124,fridge?[1,1,1,1,0,0,1]:[1,0,1,1,0,1,1]);x.lineWidth=6;x.strokeStyle='#d9fbff';x.beginPath();x.arc(205,28,9,0,7);x.stroke()
 let m=painted(artCache,id,c,.2);m.emissive=new T.Color('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.85;return m
}
const coolMakers={
 aircon(add,skin){
  let W=.86,D=.21,H=.295,z=q=>q-D/2,shift=l=>l.map(([a,b,r])=>[z(a),b,r])
  let front=[[.2,.082,.02],[.205,.2,.12],[.196,.272,.05],[.165,H,.03]],back=[[.0,H],[.0,.022,.008],[.07,.004,.02]]
  let whole=rounded(shift([...front,...back,[.17,.036,.05]])),notch=rounded(shift([...front,...back,[.084,.012],[.1,.082,.03],[.15,.106,.03],[.182,.082]]))
  add(drawnOut(notch,-W/2+.04,W/2-.04),skin)
  for(let s of [-1,1])add(drawnOut(whole,s<0?-W/2:W/2-.0405,s<0?-W/2+.0405:W/2,.007),skin)
  // the front plate stands a little proud and leaves a shadow line all round
  add(drawnOut(rounded(shift([[.196,.106,.004],[.2095,.107,.004],[.2115,.2,.12],[.201,.268,.04],[.190,.267,.004]])),-W/2+.006,W/2-.006,.003),skin)
  add(bars([[0,.1025,z(.2035),W-.03,.0035,.004,.0005]]),partMat('#b9bec1','metal'))
  // the way out: dark inside, a fan drum, upright vanes, and two long flaps that send the air down into the room
  let dark=coolMat('dark',{color:'#1d2224',roughness:.85,side:T.DoubleSide}),grey=coolMat('grey',{color:'#4b5255',roughness:.6})
  add(drawnOut(shift([[.088,.014],[.102,.081],[.15,.104],[.18,.082],[.176,.080],[.15,.0985],[.106,.077],[.092,.013]]),-W/2+.041,W/2-.041),dark)
  let drum=new T.CylinderGeometry(.021,.021,W-.1,18);drum.rotateZ(Math.PI/2);drum.translate(0,.079,z(.132));add(drum,grey)
  add(bars(Array.from({length:19},(_,i)=>[(i-9)*.0405,.062,z(.128),.0022,.05,.044,.0006])),grey)
  let flap=(w,t,turn,at,y)=>{let l=[];for(let i=0;i<=8;i++){let u=i/8;l.push([u*w,.010*Math.sin(u*Math.PI)])}for(let i=8;i>=0;i--){let u=i/8;l.push([u*w,.010*Math.sin(u*Math.PI)-t*(.35+.65*Math.sin(Math.PI*Math.min(1,.15+u*.8)))])}
   let c=Math.cos(turn),s=Math.sin(turn);return drawnOut(l.map(([a,b])=>[z(at)+a*c-b*s,y+a*s+b*c]),-W/2+.046,W/2-.046,.0015,1)}
  add(flap(.074,.0055,-.62,.150,.070),skin);add(flap(.042,.004,-.86,.103,.043),skin)
  // the air goes in on top
  add(bars([[0,H-.0008,z(.085),W-.12,.003,.128,.0005]]),dark);add(bars(Array.from({length:9},(_,i)=>[0,H+.0008,z(.027+i*.0145),W-.112,.0034,.0068,.001])),skin)
  add(bars([-1,0,1].map(i=>[i*(W-.12)/4,H+.0016,z(.085),.006,.0034,.13,.001])),skin)
  let show=new T.PlaneGeometry(.052,.026);show.translate(W/2-.085,.142,z(.2126));add(show,coolFigures(),'show')
  let dot=new T.CircleGeometry(.003,16);dot.translate(W/2-.128,.142,z(.2126));add(dot,coolMat('dot',{color:'#38d67c',emissive:'#38d67c',emissiveIntensity:.9}),'show')
 },
 airtower(add,skin){
  let W=.5,D=.32,H=1.78,dark=coolMat('dark',{color:'#1d2224',roughness:.85,side:T.DoubleSide}),grey=coolMat('grey',{color:'#4b5255',roughness:.6}),face=D/2
  add(upright(W-.03,D-.03,.085,0,.05,.004),dark);add(upright(W,D,.1,.045,H,.012),skin)
  // the front plate from the floor to the top, gently raised
  let plate=(y0,y1,w,out)=>{let l=rounded([[-w/2,y0,.03],[w/2,y0,.03],[w/2,y1,.03],[-w/2,y1,.03]]),g=new T.ExtrudeGeometry(new T.Shape(l.map(p=>new T.Vector2(...p))),{depth:out,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelOffset:-.003,bevelSegments:3});g.translate(0,0,face-.004);return crease(g)}
  add(plate(1.13,1.71,.31,.004),dark);add(plate(.09,1.09,.31,.006),skin)
  // the way out at the height of a face: level slats that point a little down, and upright ones behind them
  add(bars(Array.from({length:7},(_,i)=>[(i-3)*.04,1.45,face+.004,.0025,.47,.006,.0006])),grey)
  {let l=[];for(let i=0;i<12;i++){let y=1.225+i*.0405;l.push(drawnOut([[face+.004,y+.006],[face+.026,y-.004],[face+.026,y-.0075],[face+.004,y+.001]],-.137,.137,.001,1))}for(let g of l)add(g,skin)}
  // the air goes in below through fine grooves
  add(bars(Array.from({length:24},(_,i)=>[0,.16+i*.0155,face+.0062,.25,.0048,.0016,.0004])),grey)
  let show=new T.PlaneGeometry(.075,.0375);show.translate(0,1.165,face+.0042);add(show,coolFigures(),'show')
  let line=bars([[0,1.1085,face+.004,.31,.006,.008,.001]]);add(line,partMat('#b9bec1','metal'))
  add(bars([[0,H-.0005,-.03,W-.2,.003,.12,.001]]),dark);add(bars(Array.from({length:7},(_,i)=>[0,H+.0012,-.078+i*.016,W-.19,.004,.0075,.001])),skin)
 }
}
// the parts are drawn once and shared by every unit in the rooms
const coolParts={}
function coolUnit(v){
 let base=products[v.id],kind=base.prop,l=coolParts[kind]??=(()=>{let l=[];coolMakers[kind]((g,m,use)=>l.push([g,m,use]),'skin');return l})(),skin=partMat(v.color,kind.startsWith('fridge')&&/^#(c9cfd2|c3cacd|dde1e3|4a4e51|3a3d40)$/.test(v.color)?'metal':'ceramic'),group=new T.Group()
 for(let [g,m,use] of l){let q=new T.Mesh(g,m==='skin'?skin:m);if(use)q.userData.use=use;q.castShadow=q.receiveShadow=true;q.userData.product=v.id;group.add(q)}
 return group
}
