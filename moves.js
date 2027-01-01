// Moves of the whole body that are given by numbers: the gym, a meal on the floor, push-ups on a mat. A pose tells, in metres and seen
// from the person (x to the left, y up from the floor, z ahead), where the hips are, how they and the back are bent, where the ankles
// and the hands are; legs and arms are worked out from that, so feet stand on pedals and hands stay on the bar whatever the height.
//  h hips [x,y,z]   r how the hips are turned [forward, round, sideways]   s back   n head
//  f right and left ankle [x,y,z, toes down, toes out, knee x, y, z]   a right and left arm [x,y,z, elbow, wrist], when no hand has a place
//  g right and left hand {p place, t where the thumb points, f where the fingers point, r how thick, flat}
const mvV=Array.from({length:8},()=>new T.Vector3()),mvQ=Array.from({length:5},()=>new T.Quaternion()),mvE=new T.Euler(),mvX=new T.Vector3(1,0,0)
// a hand that is given a place, or lets go of it, gets there little by little: w
const mixN=(a,b,t)=>typeof a==='number'?a+(b-a)*t:!a&&!b?null:!a||!b?{...(a||b),w:((a||b).w??1)*(a?1-t:t)}:a&&b?Array.isArray(a)?a.map((v,i)=>mixN(v,b[i]??0,t)):{...a,p:mixN(a.p,b.p,t),t:mixN(a.t,b.t,t),f:mixN(a.f,b.f,t),r:mixN(a.r||0,b.r||0,t),w:mixN(a.w??1,b.w??1,t)}:null
const mixPose=(a,b,t)=>{let o={};for(let k of ['h','r','s','n','f','a','g'])o[k]=mixN(a[k],b[k],t);return o}
const mvRest=()=>({h:[0,.9,0],r:[0,0,0],s:[.03,0,0],n:[0,0,0],f:[-1,1].map(s=>[s*.1,.09,0,0,.09,0,0,1]),a:[-1,1].map(s=>[.05,0,s*.12,-.2,0]),g:[null,null]})
const poseOf=o=>({...mvRest(),...o})
// a point given from the person, in the room
function mvAt(A,p,out=new T.Vector3()){let y=A.root.rotation.y,c=Math.cos(y),n=Math.sin(y);return out.set(A.root.position.x+p[0]*c+p[2]*n,A.floor()+p[1],A.root.position.z-p[0]*n+p[2]*c)}
const mvWay=(A,d)=>{let y=A.root.rotation.y,c=Math.cos(y),n=Math.sin(y);return new T.Vector3(d[0]*c+d[2]*n,d[1],-d[0]*n+d[2]*c)}
// the shade under a person fades towards its edge
let softRoundMap;const softRound=()=>{if(softRoundMap)return softRoundMap;let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.45,'#bbb');g.addColorStop(.8,'#333');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64);softRoundMap=new T.CanvasTexture(c);softRoundMap.kept=true;return softRoundMap}
// the ankle is brought to a point, the knee looks along pole
function legTo(b,s,goal,pole,w){
 let u=b['thigh'+s],c=b['calf'+s],f=b['foot'+s],[t,tip,knee,dir,po,cr]=mvV,[q,turn]=mvQ;b.hip.updateWorldMatrix(true,false)
 t.copy(goal);b.hip.worldToLocal(t).sub(u.position);let d=t.length(),lo=.02,hi=2.72,end=e=>tip.copy(f.position).applyAxisAngle(mvX,e).add(c.position)
 for(let k=0;k<22;k++){let e=(lo+hi)/2;end(e).length()>d?lo=e:hi=e}
 dir.copy(t).normalize();end(lo);q.setFromUnitVectors(tip.normalize(),dir);knee.copy(c.position).applyQuaternion(q);knee.addScaledVector(dir,-knee.dot(dir)).normalize()
 po.copy(pole).applyQuaternion(b.hip.getWorldQuaternion(turn).invert());po.addScaledVector(dir,-po.dot(dir)).normalize();q.premultiply(turn.setFromAxisAngle(dir,Math.atan2(cr.crossVectors(knee,po).dot(dir),knee.dot(po))))
 u.quaternion.slerp(q,w);c.quaternion.slerp(turn.setFromAxisAngle(mvX,lo),w)
}
const mvEase=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function applyMove(A){
 let M=A.act,S=A.state;if(!M||S.ak<=.0005||A.hands.trial)return
 let a=A.age(),P=M.cur(a);if(M.prev&&S.am<1)P=mixPose(M.prev(a),P,mvEase(S.am));M.P=P
 let b=A.bones,z=A.size(),k=S.ak,rise=A.floor()-A.root.position.y,[v,pole]=[mvV[6],mvV[7]],q=mvQ[4],set=(bone,e,o='XYZ')=>bone.quaternion.slerp(q.setFromEuler(mvE.set(e[0],e[1],e[2],o)),k)
 b.hip.position.lerp(v.set(P.h[0]/z,(P.h[1]+rise)/z,P.h[2]/z),k);set(b.hip,P.r,'YXZ');set(b.spine,P.s);if(!A.K.stiff||b.head.matrixAutoUpdate)set(b.head,P.n)
 A.root.updateMatrixWorld(true)
 ;[-1,1].forEach((s,i)=>{let f=P.f[i],e=P.a[i];legTo(b,s,mvAt(A,f,v),pole.copy(mvWay(A,[f[5],f[6],f[7]])),k);let c=b['calf'+s];c.updateWorldMatrix(true,false);q.copy(A.root.getWorldQuaternion(mvQ[2])).multiply(mvQ[3].setFromEuler(mvE.set(f[3],s*f[4],0,'YXZ')));b['foot'+s].quaternion.slerp(c.getWorldQuaternion(mvQ[2]).invert().multiply(q),k)
  set(b['arm'+s],e);b['fore'+s].quaternion.slerp(q.setFromAxisAngle(mvX,e[3]),k);b['hand'+s].quaternion.slerp(q.setFromAxisAngle(mvX,e[4]),k)})
 M.things?.(P,a)
}
// after the arms have found their places: what is carried goes along with the hand
function afterMove(A){let M=A.act;if(A.hands.trial||!A.held&&!(M?.held&&A.state.ak>.0005))return;A.root.updateMatrixWorld(true);for(let H of [...A.held||[],...M?.held||[]])if(H.on)inHand(A,H);M?.after?.()}
function inHand(A,H){
 let s=H.s,h=A.bones['hand'+s],M=palms[A.who],z=A.size(),{F,Th,N}=handAxes(A,s),r=H.r/z,q=h.getWorldQuaternion(new T.Quaternion()),p=new T.Vector3().addScaledVector(F,M.f).addScaledVector(N,M.n+r).applyMatrix4(h.matrixWorld),X=Th.clone().applyQuaternion(q),Y=N.clone().negate().applyQuaternion(q),Z=new T.Vector3().crossVectors(X,Y)
 if(!H.loose)curlHand(A,s,closeRound(A.who,r,M.f,M.n+r));H.G.position.copy(p);H.G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));if(H.k<1){H.G.position.lerpVectors(H.from.p,p,H.k);H.G.quaternion.copy(H.from.q).slerp(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z)),H.k)}H.G.updateMatrixWorld(true)
}
// ---- parts of a thing that move by themselves. cuts: {name: which triangles, by their middle}; always all of a thing at once
function movingParts(it,cuts){
 let g=it.root.children[0];if(g.userData.moving)return g.userData.moving;let out={},G0=g.children.filter(m=>m.isMesh)
 for(let n in cuts){let G=out[n]=new T.Group();G.matrixAutoUpdate=false;for(let m of [...G0]){let [a,b]=cutLeaf(m.geometry,cuts[n]);if(!a.index.count)continue;if(!b.index.count){G0.splice(G0.indexOf(m),1);G.add(m);m.userData.resident=true;continue}let q=m.clone();q.geometry=a;q.userData={...m.userData,resident:true};m.geometry=b;G.add(q)}g.add(G);G.put=(...e)=>{G.matrix.set(...e);G.matrixWorldNeedsUpdate=true};G.at=(x,y,z,ax=0,py=0,pz=0)=>{let c=Math.cos(ax),n=Math.sin(ax);G.put(1,0,0,x,0,c,-n,y+py-c*py+n*pz,0,n,c,z+pz-n*py-c*pz,0,0,0,1)};G.home=()=>{G.matrix.identity();G.matrixWorldNeedsUpdate=true}}
 return g.userData.moving=out
}
// a pair of dumb-bells that is not part of a thing
function dumbbell(col='#33353a'){let G=new T.Group();G.userData.person=true;let put=(g,m)=>{let q=heldPart(g,m);G.add(q)};put(heldKept.dbar??=(()=>{let g=new T.CylinderGeometry(.013,.013,.15,14);g.rotateZ(Math.PI/2);return g})(),partMat(kitSteel,'metal'));put(heldKept.dend??=mergeAll([-1,1].map(s=>{let g=new T.CylinderGeometry(.043,.043,.055,6);g.rotateZ(Math.PI/2);g.translate(s*.085,0,0);return g})),partMat(col,'plain'));return G}
// ---- the gym. Every entry: at where one stands or sits on it [x, z, yaw], from where one walks up to it, the poses one after the
// other on the way in, and go, the exercise itself. a is the age of the person in seconds, Z the size
const TAU=Math.PI*2,wave=(a,T0,lag=0)=>.5-.5*Math.cos(((a/T0+lag)%1)*TAU),over=[[-1,0,0],[1,0,0]]
const thumbIn=s=>[-s,0,0],gUp=(s,p,r=.014)=>({p,t:thumbIn(s),f:[0,1,.12],r}),gDown=(s,p,r=.014)=>({p,t:thumbIn(s),f:[0,-1,.1],r}),gOver=(s,p,r=.014)=>({p,t:thumbIn(s),f:[0,-.3,1],r}),gSide=(s,p,r=.015)=>({p,t:[0,.12,1],f:[s*.6,-.8,0],r}),gPole=(s,p,r=.018)=>({p,t:[0,1,0],f:[0,0,1],r})
const both=f=>[-1,1].map(f)
const gymKeys='tread,spin,elliptic,row,multi,rack,press,bench,tower,dumbrack,bag,barbell,dumb,kettle,mat,matroll,ball,medball,roller,step'.split(',').map(k=>'gym_'+k)
const gymNames=[['วิ่งบนลู่','กำลังวิ่ง'],['ปั่นจักรยาน','กำลังปั่นจักรยาน'],['เดินวงรี','กำลังเดินวงรี'],['กรรเชียงบก','กำลังกรรเชียง'],['ดันอก','กำลังดันอก'],['สควอตบาร์เบล','กำลังสควอต'],['นอนดันบาร์เบล','กำลังดันบาร์เบล'],['นั่งยกดัมเบล','กำลังยกดัมเบล'],['โหนยกเข่า','กำลังยกเข่า'],['หยิบดัมเบลมายก','กำลังยกดัมเบล'],['ชกกระสอบทราย','กำลังชกกระสอบทราย'],['ยกบาร์เบล','กำลังยกบาร์เบล'],['ยกดัมเบล','กำลังยกดัมเบล'],['สควอตเคตเทิลเบล','กำลังสควอต'],['วิดพื้น ซิตอัป','กำลังออกกำลังกาย'],['ยืดเส้น','กำลังยืดเส้น'],['นั่งบอลทรงตัว','กำลังทรงตัวบนบอล'],['ยกลูกบอล','กำลังยกลูกบอล'],['นวดหลังบนโรลเลอร์','กำลังนวดหลัง'],['ก้าวขึ้นลงสเต็ป','กำลังก้าวขึ้นลง']]
const gymVerbs=Object.fromEntries(gymKeys.map((k,i)=>[k,gymNames[i]]))
// machines and weights are for grown-ups; the child has the mat, the balls and the step
const gymKid=['gym_mat','gym_matroll','gym_ball','gym_medball','gym_step','gym_roller'],gymGrown=p=>gymVerbs[p]&&!gymKid.includes(p)
const PI_=Math.PI,front=(d,o=.34)=>[[0,d+o,PI_],[0,d+o+.12,PI_],[.18,d+o,PI_],[-.18,d+o,PI_]],allRound=(R,face=0)=>[0,.7,-.7,1.57,-1.57,2.4,-2.4,3.14].map(a=>[Math.sin(a)*R,Math.cos(a)*R,a+PI_+face])
const ends_=R=>[[0,R,PI_],[0,-R,0],[0,R+.1,PI_],[0,-R-.1,0]]
const gymMoves={
 gym_tread({w,d,Z,K,an,g}){
  let y=.162,T0=.70,H=y+(K.hip-.045)*Z,run=k=>a=>{let ph=(a/T0)%1,feet=both((s,i)=>{let q=(ph+(s>0?.5:0))%1,st=.40,u=q<st?q/st:(q-st)/(1-st),z=q<st?.25-.50*u:-.25+.50*mvEase(u),up=q<st?0:Math.sin(PI_*Math.min(1,u*1.06))*.15;return [s*.065,y+an+up*k*Z+(q<st&&u>.7?(u-.7)*.12:0),z*k*Z+.02,(q<st?Math.max(0,u-.55)*.9:.75*Math.sin(PI_*u)*(1-u*.7)-.18*u)*k,.05,s*.05,0,1]})
   let w1=Math.sin(ph*TAU);return poseOf({h:[.012*w1*k,H+.028*k*Math.abs(Math.sin(ph*TAU+.6)),0],r:[.06*k,.07*w1*k,.03*w1*k],s:[.05*k,-.16*w1*k,-.02*w1*k],n:[-.06*k,.09*w1*k,0],f:feet,a:both((s,i)=>[.10-.62*s*w1*k,0,s*.16,-.3-1.28*k,0])})}
  let P=g({}),lines=new T.Group();lines.userData.person=true;for(let i=0;i<6;i++){let m=heldPart(heldKept.belt??=bars([[0,0,0,.44,.0012,.012,0]]),partMat('#3d3f43','plain'));lines.add(m)}
  return {at:[0,.22,PI_],from:front(d/2),extra:lines,poses:[[run(0),1.3]],go:run(1),things:(p,a)=>{lines.children.forEach((m,i)=>m.position.set(0,.1625,-d/2+.32+(((i/6+a/T0*.88)%1)*(d-.36))))}}},
 gym_spin({w,h,d,Z,K,an,g}){
  let P=g({pr:(x,y,z)=>x<-.087&&Math.hypot(y-.34,z-.10)<.25,pl:(x,y,z)=>x>.087&&Math.hypot(y-.34,z-.10)<.25,crank:(x,y,z)=>Math.abs(x)>.06&&Math.hypot(y-.34,z-.10)<.25,seat:(x,y,z)=>y>.40&&z>.10}),zs=.31,top=h*.845,leg=(K.thigh+K.calf)*Z*.965,R=.17
  // the saddle goes down until the lower pedal is within reach
  let hip=top+.075*Z,low=.34-R+.03+an+.05,far=Math.hypot(hip-low,zs-.10+.08),dn=far>leg?Math.min(.30,(hip-low)-Math.sqrt(Math.max(.01,leg*leg-(zs-.10+.08)**2))):0;hip-=dn
  let ride=v=>a=>{let q=a*TAU*1.15*v;return poseOf({h:[.008*Math.sin(q),hip+.004*Math.cos(q*2),0],r:[.32,0,.02*Math.sin(q)],s:[.44,0,0],n:[-.50,0,0],f:both(s=>{let o=q+(s<0?0:PI_),y=.34+R*Math.cos(o),z=zs-.10+R*Math.sin(o);return [s*.135,y+.012+an+.018,z-.07*Z,.20+.12*Math.sin(o+.6),.02,s*.05,.2,1]}),g:both(s=>({p:[s*.197,h*.93,zs+.42],t:[-s*.45,.12,.89],f:[s*.38,-.62,.35],r:.016}))})}
  return {at:[0,zs,PI_],from:[[.62,.42,-PI_/2],[-.62,.42,PI_/2],[0,d/2+.36,PI_],[.62,.1,-PI_/2],[-.62,.1,PI_/2]],poses:[[ride(0),1.4]],go:ride(1),hands:1,things:(p,a)=>{let q=a*TAU*1.15;P.seat.at(0,-dn*.98,dn*.12);P.crank.at(0,0,0,-q,.34,.10);for(let [G,o,y0] of [[P.pl,q,.17],[P.pr,q+PI_,-.17]])G.at(0,R*Math.cos(o)-y0,-R*Math.sin(o))}}},
 gym_elliptic({w,h,d,Z,K,an,g}){
  let z0=-d/2,side=(s,f)=>(x,y,z)=>x*s>.10&&f(y,z,x),P=g({hr:side(-1,(y,z,x)=>y>.30&&z<.08&&z>-.55&&Math.abs(x)>.155&&!(z<-.02&&y<.62-(z+.36)*.85&&y<.46)||y>.62),hl:side(1,(y,z,x)=>y>.30&&z<.08&&Math.abs(x)>.155&&!(z<-.02&&y<.46&&z<-.10)||y>.62),pr:side(-1,(y,z)=>y>.20&&z>.045&&z<.43&&y<.40),pl:side(1,(y,z)=>y>.30&&z>.045&&z<.43&&y<.40),rr:side(-1,(y,z,x)=>Math.abs(x)>.14&&Math.abs(x)<.20),rl:side(1,(y,z,x)=>Math.abs(x)>.14&&Math.abs(x)<.20)}),zs=.185,H=.30+(K.hip-.075)*Z
  let o=(q,s)=>q+(s>0?0:PI_),mv=(q,s)=>[.17*Math.sin(o(q,s)),.075*Math.cos(o(q,s))],grip=(q,s)=>{let [dz]=mv(q,s),y=1.40*h/1.6;return [s*.205,y,-.36*(d/1.5)-s*.082-1.695*dz*(y-.95)]}
  let go=v=>a=>{let q=a*TAU*.85*v;return poseOf({h:[.012*Math.sin(q),H+.012*Math.cos(q*2),.13],r:[.07,.06*Math.sin(q),0],s:[.17,-.17*Math.sin(q),0],n:[-.14,0,0],f:both(s=>{let S=-s,[dz,dy]=mv(q,S);return [s*.17,.302+dy+an,-dz-.03,.10+.16*Math.sin(o(q,S)-.5),.02,s*.03,0,1]}),g:both(s=>{let p=grip(q,-s);return gPole(s,[-p[0],p[1],zs-p[2]],.022)})})}
  return {at:[0,zs,PI_],from:front(d/2),poses:[[go(0),1.5]],go:go(1),hands:1,things:(p,a)=>{let q=a*TAU*.85;for(let [s,G,H_,L] of [[1,P.pl,P.hl,P.rl],[-1,P.pr,P.hr,P.rr]]){let [dz,dy]=mv(q,s),e=dy-s*.06,c=.14*Math.cos(o(q,s))-s*.14;G.at(0,e,dz);H_.put(1,0,0,0, 0,1-e/.59,0,e*.95/.59, 0,-dz/.59,1,dz*.95/.59, 0,0,0,1);L.put(1,0,0,0, 0,1,-c/1.04,c*.65/1.04, 0,0,1,0, 0,0,0,1)}}}},
 gym_row({w,h,d,Z,K,an,g}){
  let z=-d/2,P=g({seat:(x,y,zz)=>y>.332&&zz>0,bar:(x,y,zz)=>Math.abs(y-.44)<.02&&Math.abs(zz-z-.62)<.02,rope:(x,y,zz)=>Math.abs(x)<.006&&y>.395&&y<.445&&zz>z+.41&&zz<z+.63}),z0=.30,fz=z0-(z+.66)-.035,leg=(K.thigh+K.calf)*Z,T0=2.3
  let at=e=>{let l=mvEase(Math.min(1,e*1.5)),b=mvEase(Math.max(0,Math.min(1,(e-.35)*1.9))),m=mvEase(Math.max(0,Math.min(1,(e-.55)*2.2))),hz=fz-(.50+.44*l)*leg,H=.415+.075*Z;let p=.36-.62*b,sh=[H+.45*Z*Math.cos(p+.10),hz+.45*Z*Math.sin(p+.10)],hand=[.60*Z*(1-m)+.24*Z*m+.02,0],by=mixN(.60,H+.20*Z,m),bz=sh[1]+Math.sqrt(Math.max(.02,(hand[0])**2-(sh[0]-by)**2));return {p:poseOf({h:[0,H,hz],r:[p*.45,0,0],s:[p*.55+.10,0,0],n:[-p*.4,0,0],f:both(s=>[s*.12,.27+an*.55,fz-.02,-.55+.35*(1-l),.03,s*.10,1,.4]),g:both(s=>gOver(s,[s*.155,by,bz]))}),by,bz,hz}}
  let e=(a,v)=>{if(!v)return 0;let u=(a/T0)%1;return u<.36?u/.36:u<.44?1:1-(u-.44)/.56},go=v=>a=>at(e(a,v)).p
  return {at:[0,z0,PI_],from:[[.55,z0,-PI_/2],[-.55,z0,PI_/2],[.55,z0+.3,-PI_/2],[-.55,z0+.3,PI_/2],[0,d/2+.35,PI_]],poses:[[go(0),1.5]],go:go(1),hands:1,things:(p,a,k)=>{let q=at(e(a,1)),Zb=z0-q.bz,dz=z0-q.hz-d*.12,k1=mvEase(k);P.seat.at(0,0,dz*k1);let y1=mixN(.44,q.by,k1),z1=mixN(z+.62,Zb,k1);P.bar.at(0,y1-.44,z1-z-.62);let L=z1-(z+.42);P.rope.put(1,0,0,0, 0,1,(y1-.44)/.2,-(y1-.44)/.2*(z+.42), 0,0,L/.2,(z+.42)*(1-L/.2), 0,0,0,1)}}},
 gym_multi({w,h,d,Z,K,an,g}){
  let z=-d/2,py=h*.72,pz=z+.14,P=g({arms:(x,y,zz)=>Math.abs(x)>w*.17&&y>h*.42&&y<h*.735&&zz>z+.135&&Math.abs(x)<w*.49,stack:(x,y,zz)=>Math.abs(x)<.155&&y>.50&&y<.91&&zz<z+.175}),hz=-.13+.105*Z,rot=q=>{let y=h*.47-py,zz=.115-pz,t=-.34*q;return [py+y*Math.cos(t)-zz*Math.sin(t),pz+y*Math.sin(t)+zz*Math.cos(t)]},T0=2.6
  let at=q=>{let [y,zz]=rot(q);return poseOf({h:[0,.51+.082*Z,hz],r:[-.04,0,0],s:[0,0,0],n:[0,0,0],f:both(s=>[s*.30,an,.44,0,.2,s*.35,.3,1]),g:both(s=>gUp(s,[s*w*.27,y,zz],.022))})},q=(a,v)=>v?wave(a,T0):0
  return {at:[0,0,0],from:[[0,.95,0],[.25,.95,0],[-.25,.95,0],[0,1.1,0]],poses:[[a=>at(0),1.5]],go:a=>at(q(a,1)),hands:1,things:(p,a)=>{let u=q(a,1);P.arms.at(0,0,0,-.34*u,py,pz);P.stack.at(0,.24*u,0)}}},
 gym_rack({w,h,d,Z,K,an,g}){
  let y=h*.62,zb=d/2-.05+.055,P=g({bar:(x,yy,zz)=>{let r=Math.hypot(yy-y,zz-zb);return r<.018||r<.235&&Math.abs(x)>w/2-.06}}),T0=3.4,B=.465*Z,back=.092*Z,ofs=(hy,hz,t)=>[hy+B*Math.cos(t)+back*Math.sin(t),hz+B*Math.sin(t)-back*Math.cos(t)]
  let pose=(hy,hz,t)=>{let [by,bz]=ofs(hy,hz,t);return Object.assign(poseOf({h:[0,hy,hz],r:[t*.42,0,0],s:[t*.58,0,0],n:[-t*.55,0,0],f:both(s=>[s*.19*Z,an,0,0,.42,s*.42,0,1]),g:both(s=>gUp(s,[s*.37,by,bz]))}),{bar:[by,bz]})},t0=.14,z1=.10,hy0=y-B*Math.cos(t0)-back*Math.sin(t0),hz0=-z1-(B*Math.sin(t0)-back*Math.cos(t0))
  let up=.905*K.hip/.92*Z,low=(1-.44)*up,sq=u=>pose(up+(low-up)*u,-.02-.17*Z*u,t0+.56*u)
  return {at:[0,zb+z1,0],from:[[0,zb+.62,0],[.25,zb+.62,0],[-.25,zb+.62,0],[0,zb+.8,0]],poses:[[a=>pose(Math.min(up,hy0),hz0,t0),1.4],[a=>sq(0),.8]],then:[1.0,{z:zb+z1+.24},{d:.24}],back:[.9,{z:zb+z1},{d:.24}],go:a=>sq(wave(a,T0)),out:[[a=>pose(Math.min(up,hy0),hz0,t0),.7]],hands:1,
   things:(p,a,k,A)=>{if(k<.999||!A.act.lift){P.bar.home();return}let q=A.act.barAt?.(p);if(q)P.bar.at(0,q[0]-y,q[1]-zb)},barAt:(p,A)=>{let t=p.r[0]+p.s[0],[by,bz]=ofs(p.h[1],p.h[2],t);return [by,A.state.z+bz]}}},
 gym_press({w,h,d,Z,K,an,g}){
  let z=-d/2,y=h*.90,zb=z+.235,P=g({bar:(x,yy,zz)=>{let r=Math.hypot(yy-y,zz-zb);return r<.016||r<.235&&Math.abs(x)>w/2-.19}}),hz=-.20+K.shoulder*Z,H=.44+.105*Z,T0=2.8,sh=H+.0
  let lie=(by,bz)=>Object.assign(poseOf({h:[0,H,hz],r:[-PI_/2,0,0],s:[.04,0,0],n:[.05,0,0],f:both(s=>[s*.27,an,Math.min(d/2+.02,hz+.36*Z),0,.3,s*.8,1,.6]),g:both(s=>gUp(s,[s*.36,by,bz]))}),{bar:[by,bz]}),top=sh+.52*Z,low=sh+.155*Z,rep=u=>lie(top+(low-top)*u,-.21+.06*u)
  let sitUp=poseOf({h:[0,.44+.082*Z,hz+.10],r:[-.05,0,0],s:[.10,0,0],f:both(s=>[s*.24,an,hz+.10+.38*Z,0,.2,s*.4,.3,1]),a:both(s=>[-.35,0,s*.16,-.7,0])})
  return {at:[0,0,0],from:[[0,d/2+.36,0],[.2,d/2+.36,0],[-.2,d/2+.36,0],[.75,.35,-PI_/2],[-.75,.35,PI_/2]],poses:[[a=>sitUp,1.3],[a=>lie(Math.min(y,sh+.56*Z),zb+.0),1.4]],grab:1,lifted:[[a=>rep(0),.9]],go:a=>rep(wave(a,T0)),out:[[a=>lie(Math.min(y,sh+.56*Z),zb),.9]],after:[[a=>sitUp,1.3]],hands:1,
   things:(p,a,k,A)=>{if(!A.act.lift){P.bar.home();return}let q=p.g?.[0]?.p;if(q)P.bar.at(0,q[1]-y,q[2]-zb)}}},
 gym_bench({w,h,d,Z,K,an}){
  let hz=d/2-.20,T0=2.6,curl=(a,v)=>poseOf({h:[0,h+.082*Z,hz],r:[-.02,0,0],s:[.06,0,0],n:[.05,.12*Math.sin(a/T0*PI_),0],f:both(s=>[s*.19,an,hz+.40*Z,0,.2,s*.3,.3,1]),a:both(s=>{let u=v*wave(a,T0,s>0?.5:0);return [.05-.22*u,0,s*.16,-.18-2.05*u,.10-.25*u]})})
  return {at:[0,0,0],from:[[0,d/2+.36,0],[.2,d/2+.36,0],[-.2,d/2+.36,0],[.6,.2,PI_/2],[-.6,.2,-PI_/2]],poses:[[a=>curl(a,0),1.3]],go:a=>curl(a,1),bells:'#33353a'}},
 gym_tower({w,h,d,Z,K,an,g}){
  let z=-d/2+.18,X=w/2-.14,pad=h*.565,eb=pad+.045*Z,H=eb+K.upper*Z-K.shoulder*Z,hz=z+.09+.115*Z,T0=2.8
  let at=u=>poseOf({h:[0,H,hz],r:[-.10*u,0,0],s:[.02+.12*u,0,0],n:[.10*u,0,0],f:both(s=>[s*.08,H-(.80-.37*u)*Z,hz+(.03+.36*u)*Z,.5-.2*u,.04,s*.05,.2,1]),g:both(s=>gPole(s,[s*X,h*.55+.075,z+.565]))})
  return {at:[0,0,0],from:[[0,d/2+.30,0],[.2,d/2+.3,0],[-.2,d/2+.3,0],[0,d/2+.45,0]],poses:[[a=>at(0),1.4]],go:a=>at(wave(a,T0)),hands:1}},
 gym_dumbrack({w,h,d,Z,K,an,g}){
  let k=2,y=h*(.26+k*.30)+.075-.012*k+.006,zz=d*(.30-k*.24)-.01,X=i=>(w-.20)*((i+.5)/7-.5),cut=i=>(x,yy,q)=>Math.abs(x-X(i))<(w-.2)/14&&Math.abs(yy-y)<.048&&Math.abs(q-zz)<.14,P=g({dl:cut(2),dr:cut(4)}),T0=2.6,zs=d/2+.30
  let take=poseOf({h:[0,.90*K.hip/.92*Z,-.02],r:[.12,0,0],s:[.16,0,0],n:[.1,0,0],f:both(s=>[s*.12,an,0,0,.1,0,0,1]),g:both(s=>gSide(s,[s*Math.abs(X(4)),y,zs-zz],.012))})
  let press=(a,v)=>{let u=v*wave(a,T0);return poseOf({h:[0,.905*K.hip/.92*Z-.02*(1-u),0],r:[0,0,0],s:[-.03,0,0],n:[-.05*u,0,0],f:both(s=>[s*.15,an,0,0,.15,s*.1,0,1]),g:both(s=>({p:[s*(.25-.06*u)*Z,(1.38+.52*u)*Z,.10*Z-.05*u],t:[-s*.95,.1,.1],f:[0,1,.1],r:.012}))})}
  return {at:[0,zs,PI_],from:front(d/2,.40),poses:[[a=>take,1.0]],lifts:[['dr',-1],['dl',1]],parts:P,r:.012,rest:(s)=>({p:[-s*Math.abs(X(4)),y,zz],along:'z'}),then:[.8,{z:zs+.34},{d:.34}],back:[.8,{z:zs},{d:.34}],go:a=>press(a,1),ready:a=>press(a,0),down:a=>take,hands:1}},
 gym_bag({w,h,d,Z,K,an,g}){
  let P=g({bag:(x,y,z)=>y>.42}),D=.17+.60*Z,beat=.46,combo=[1,-1,1,1,-1,0]
  let hit=a=>{let i=Math.floor(a/beat),u=(a/beat)%1,s=combo[((i%6)+6)%6];return [s,u]},ext=u=>u<.26?mvEase(u/.26):u<.36?1:u<.8?1-mvEase((u-.36)/.44):0
  let box=v=>a=>{let [s0,u]=hit(a),e=v*(s0?ext(u):0),bob=.018*Math.sin(a*TAU/beat*.5);return poseOf({h:[0,.86*K.hip/.92*Z+bob*v,.02*e],r:[.06,-.35+s0*-.22*e,0],s:[.12,-.05+s0*-.30*e,0],n:[-.05,.36+s0*.45*e,0],f:[[-.13,an+.03,-.20*Z,.22,.75,.2,0,1],[.13,an,.20*Z,0,.05,.1,0,1]],g:both(s=>{let q=s===s0?e:0;return {p:[mixN(s*.12,s*.03,q),mixN(1.40,1.36,q)*Z,mixN(.27*Z,D-.17-.05,q)],t:[-s*(.35+.6*q),.93-.7*q,0],f:[0,1.1*(1-q),.45+.55*q],r:.010}})})}
  return {at:[0,D,PI_],from:allRound(D+.02),turnTo:1,poses:[[box(0),.8]],go:box(1),hands:1,things:(p,a,k,A)=>{let t=0;if(a>0)for(let j=0;j<3;j++){let i=Math.floor(a/beat)-j,s=combo[((i%6)+6)%6],q=a-(i+.27)*beat;if(s&&q>0&&i>=0)t+=.085*Math.exp(-3.4*q)*Math.sin(10.5*q)}let y=A.act.turned,m=new T.Matrix4().makeRotationY(y).multiply(new T.Matrix4().makeRotationX(-t)).multiply(new T.Matrix4().makeRotationY(-y));P.bag.matrix.copy(new T.Matrix4().makeTranslation(0,.30,0).multiply(m).multiply(new T.Matrix4().makeTranslation(0,-.30,0)));P.bag.matrixWorldNeedsUpdate=true}}},
 gym_barbell({w,h,d,Z,K,an}){
  let y0=h/2,T0=3.4,zb=.10,up=.905*K.hip/.92*Z,arm=.555*Z,dl=u=>{let t=.04+1.02*u,hy=up-.36*Z*u,hz=-.02-.21*Z*u,sy=hy+K.shoulder*Z*Math.cos(t),by=Math.max(y0,sy-arm);return poseOf({h:[0,hy,hz],r:[t*.55,0,0],s:[t*.45,0,0],n:[-t*.55,0,0],f:both(s=>[s*.12,an,.02,0,.18,s*.15,0,1]),g:both(s=>gDown(s,[s*.30,by,zb+.03*(1-u)]))})}
  return {at:[0,zb,PI_],from:front(d/2,.20).concat(front(d/2,.32)),poses:[[a=>dl(1),1.2]],go:a=>dl(1-wave(a,T0)),ready:a=>dl(1),whole:1,wholeAt:p=>[0,p.g[0].p[1]-y0,-(p.g[0].p[2]-zb)],hands:1,turn:(p)=>0}},
 gym_dumb({w,h,d,Z,K,an,g}){
  let z=d*.27,P=g({da:(x,y,zz)=>zz>0,db:(x,y,zz)=>zz<0}),T0=2.6,zs=.40,up=.905*K.hip/.92*Z,st=(a,v)=>poseOf({h:[0,up,0],s:[.02,0,0],n:[.04,.12*Math.sin(a/T0*PI_)*v,0],f:both(s=>[s*.13,an,0,0,.15,0,0,1]),a:both(s=>{let u=v*wave(a,T0,s>0?.5:0);return [.04-.24*u,0,s*.15,-.16-2.1*u,.10-.25*u]})})
  let low=s0=>{let t=.95,hy=up-.40*Z;return poseOf({h:[0,hy,-.18*Z],r:[t*.55,0,0],s:[t*.45,0,0],n:[-.3,0,0],f:both(s=>[s*.17,an,0,0,.2,s*.2,0,1]),g:both(s=>s===-1?gDown(s,[-.02,h/2,zs-z],.013):gDown(s,[.02,h/2,zs+z],.013))})}
  return {at:[0,zs,PI_],from:front(d/2,.26).concat(allRound(.45)),poses:[[a=>low(),1.2]],lifts:[['da',-1],['db',1]],parts:P,r:.013,rest:s=>({p:[0,h/2,s<0?z:-z],along:'x'}),ready:a=>st(a,0),go:a=>st(a,1),down:a=>low(),hands:'grab'}},
 gym_kettle({w,h,d,Z,K,an}){
  let zs=.26,T0=3.2,up=.905*K.hip/.92*Z,X=w*.36,gy=w,squat=(u,ky,kz)=>{let t=.06+.50*u;return poseOf({h:[0,up-.40*Z*u,-.02-.20*Z*u],r:[t*.4,0,0],s:[t*.6,0,0],n:[-t*.5,0,0],f:both(s=>[s*.18*Z,an,0,0,.45,s*.45,0,1]),g:both(s=>({p:[s*X,ky,kz],t:[0,1,.15],f:[0,.0,1],r:.014}))})}
  let gob=u=>{let t=.06+.50*u,hy=up-.40*Z*u,hz=-.02-.20*Z*u;return squat(u,hy+.31*Z*Math.cos(t),hz+.31*Z*Math.sin(t)+.23*Z)}
  let low=(()=>{let t=1.05;return poseOf({h:[0,up-.42*Z,-.20*Z],r:[t*.5,0,0],s:[t*.5,0,0],n:[-.4,0,0],f:both(s=>[s*.20*Z,an,0,0,.4,s*.4,0,1]),g:both(s=>({p:[s*X,gy,zs],t:[0,1,.2],f:[0,-.35,1],r:.014}))})})()
  return {at:[0,zs,PI_],from:ends_(.44),turnTo:1,poses:[[a=>low,1.2]],ready:a=>gob(0),go:a=>gob(wave(a,T0)),down:a=>low,whole:1,wholeAt:p=>[0,p.g[0].p[1]-gy,zs-p.g[0].p[2]],hands:1}},
 gym_mat({w,h,d,Z,K,an}){
  let L=(K.thigh+K.calf)*Z*.985,S=K.shoulder*Z,zf=-.62*Z-.10,T0=1.9,toe=.105*Z,up=.385,arm=0,hz=al=>zf+L*Math.cos(al)
  let push=u=>{let al=up-.235*u;return poseOf({h:[0,toe+L*Math.sin(al),hz(al)],r:[PI_/2-al,0,0],s:[0,0,0],n:[-.35,0,0],f:both(s=>[s*.07,toe,zf,1.05,.0,0,-.3,1]),g:both(s=>({p:[s*.21*Z,h+.004,zf+(L+S)*Math.cos(up)-.02],t:[-s*.9,0,.45],f:[-s*.28,-.02,1],r:0,flat:1}))})}
  let kneel=poseOf({h:[0,.42*Z,zf+.42*Z],r:[.95,0,0],s:[.25,0,0],n:[-.5,0,0],f:both(s=>[s*.09,.06*Z,zf+.02,1.3,0,0,-1,.6]),g:both(s=>({p:[s*.20*Z,h+.004,zf+.88*Z],t:[-s,0,0],f:[0,-.02,1],r:0,flat:1}))})
  let sitz=-.02,crunch=u=>{let t=-PI_/2+.20+.95*u;return poseOf({h:[0,.105*Z,sitz],r:[t*.62-.0,0,0],s:[t*.38+.18*u,0,0],n:[.25,0,0],f:both(s=>[s*.11,an,sitz+.46*Z,0,.1,s*.1,1,.6]),a:both(s=>[-1.15-.15*u,0,s*.05,-.25,0])})}
  let N=8*T0,plan=a=>{let u=a%(N*2+2.4);return u};return {at:[0,0,0],from:allRound(.55),poses:[[a=>crouchPose(Z,an),.8],[a=>kneel,.9],[a=>push(0),.9]],go:a=>push(wave(a,T0)),hands:1,next:[[a=>kneel,.8,0],[a=>crunch(0),1.4,0],[a=>crunch(wave(a,2.2)),.3,10],[a=>kneel,1.3,1],[a=>push(0),.8,1]],out:[[a=>kneel,.9],[a=>crouchPose(Z,an),.8]]}},
 gym_matroll({w,h,d,Z,K,an}){
  let zs=.28,up=.905*K.hip/.92*Z,X=w*.36,r=h/2,low=(()=>{let t=1.1;return poseOf({h:[0,up-.42*Z,-.20*Z],r:[t*.5,0,0],s:[t*.5,0,0],n:[-.4,0,0],f:both(s=>[s*.17*Z,an,0,0,.3,s*.3,0,1]),g:both(s=>gOver(s,[s*X,r,zs],r))})})()
  let reach=a=>{let q=.30*Math.sin(a/5*TAU),b=Math.sin(a/5*TAU);return poseOf({h:[-.05*b,up,0],r:[0,0,0],s:[-.04,0,-q],n:[-.1,0,-q*.2],f:both(s=>[s*.19*Z,an,0,0,.15,0,0,1]),g:both(s=>{let y=1.92*Z-s*X*Math.sin(q),x=s*X*Math.cos(q)+.95*Z*Math.sin(q);return {p:[x,y-(1-Math.cos(q))*Z*.9,.06],t:[-s,0,0],f:[0,.8,.5],r}})})}
  return {at:[0,zs,PI_],from:ends_(.45),turnTo:1,poses:[[a=>low,1.2]],ready:a=>poseOf({h:[0,up,0],s:[.04,0,0],f:both(s=>[s*.17*Z,an,0,0,.2,0,0,1]),g:both(s=>gOver(s,[s*X,1.10*Z,.30*Z],r))}),go:reach,down:a=>low,whole:1,wholeAt:p=>{let [a,b]=[p.g[0].p,p.g[1].p];return [-(a[0]+b[0])/2,(a[1]+b[1])/2-r,zs-(a[2]+b[2])/2,-Math.atan2(b[1]-a[1],b[0]-a[0])]},hands:1}},
 gym_ball({w,h,d,Z,K,an,g}){
  // a child's legs do not reach the floor: they lie round the ball
  let leg=(K.thigh+K.calf)*Z,small=(s,u)=>{let r=w/2+.055*Z,q=leg*.93/r,x=Math.sin(q)*r,y=h/2+Math.cos(q)*r-.03*u;return [s*x*.84,y,x*.55,.55+.12*u,.45,s*1,.9,.6]};let P=g({ball:()=>true}),T0=1.5,sink=u=>.045+.045*u,at=(a,v)=>{let u=v*wave(a,T0),b=.5+.5*Math.sin(a/6*TAU);return poseOf({h:[0,h-sink(u)+.082*Z,0],r:[-.02,0,0],s:[.04,0,0],n:[-.02,.14*Math.sin(a*.7),0],f:both(s=>leg<h*.8?small(s,u):[s*.20,an,.42*Z,0,.25,s*.3,.3,1]),a:both(s=>[-.12,0,s*(.22+v*1.05*b),-.45+.25*b*v,0])})}
  return {at:[0,0,0],from:[[0,w/2+.32,0],[.25,w/2+.32,0],[-.25,w/2+.32,0],[w/2+.35,0,PI_/2],[-w/2-.35,0,-PI_/2],[0,-w/2-.35,PI_]],turnTo:2,poses:[[a=>at(a,0),1.2]],go:a=>at(a,1),things:(p,a,k)=>{let y=k>.35?Math.min(1,(p.h[1]-.082*Z)/h):1,s=1+(1-y)*.5;P.ball.put(s,0,0,0,0,y,0,0,0,0,s,0,0,0,0,1)}}},
 gym_medball({w,h,d,Z,K,an}){
  let R=w/2,zs=.34,T0=2.8,up=.905*K.hip/.92*Z,hold=(y,z)=>both(s=>({p:[s*(R+.002),y,z],t:[0,.95,.1],f:[0,-.15,1],r:0,flat:1})),st=(u,y,z)=>{let t=.05+.45*u;return poseOf({h:[0,up-.34*Z*u,-.02-.16*Z*u],r:[t*.4,0,0],s:[t*.6,0,0],n:[-.25*(1-u),0,0],f:both(s=>[s*.18*Z,an,0,0,.4,s*.4,0,1]),g:hold(y,z)})}
  let go=a=>{let u=wave(a,T0),v=mvEase(Math.max(0,1-u*2.2)),t=.05+.45*u,hy=up-.34*Z*u;return st(u,mixN(hy+.30*Z,up+.98*Z,v),mixN(.30*Z-.02,.10*Z,v))},low=(()=>{let t=1.1,p=st(1,R,zs);p.h=[0,up-.44*Z,-.22*Z];p.r=[t*.5,0,0];p.s=[t*.5,0,0];p.n=[-.4,0,0];return p})()
  return {at:[0,zs,PI_],from:allRound(.50),turnTo:1,poses:[[a=>low,1.2]],ready:a=>st(0,up+.26*Z,.30*Z),go,down:a=>low,whole:1,wholeAt:p=>[0,p.g[0].p[1]-R,zs-p.g[0].p[2]],hands:1}},
 gym_roller({w,h,d,Z,K,an,g}){
  let r=h/2,P=g({roll:()=>true}),T0=3.6,off=.30*Z,mv=a=>.12*Math.sin(a/T0*TAU),at=(a,v)=>{let m=v*mv(a),t=-PI_/2+.10-m*.5;return poseOf({h:[0,h+.095*Z-.045,off+m],r:[t,0,0],s:[.03,0,0],n:[.18,0,0],f:both(s=>[s*.13,an,off+.50*Z,0,.1,s*.1,1,.5]),a:both(s=>[-.6,0,s*.1,-1.5,0]),g:both(s=>({p:[s*.055,h+.095*Z+.10*Z,off+m-(.17+.03*s)*Z],t:[0,0,-1],f:[-s,-.05,-.15],r:0,flat:1}))})}
  let sit=poseOf({h:[0,.11*Z,off+.12],r:[-.15,0,0],s:[.30,0,0],f:both(s=>[s*.13,an,off+.52*Z,0,.1,s*.1,1,.5]),a:both(s=>[-.9,0,s*.1,-.8,0])})
  return {at:[0,0,0],hands:1,from:[[0,.55,0],[0,-.55,PI_],[.2,.55,0],[-.2,.55,0]],turnTo:2,poses:[[a=>sit,1.4],[a=>at(a,0),1.2]],go:a=>at(a,1),out:[[a=>sit,1.1]],things:(p,a,k)=>{let m=k>.9?(p.h[2]-off)*.5*(Math.abs(p.r[0])>1.1?1:0):0;P.roll.at(0,0,m,m/r,r,0)}}},
 gym_step({w,h,d,Z,K,an}){
  let T0=2.4,zs=d/2+.20*Z,zu=zs,up=.905*K.hip/.92*Z,ph=(u,a,b)=>mvEase((u-a)/(b-a)),foot=(u,on,off)=>ph(u,on,on+.18)-ph(u,off,off+.18),arc=(u,a)=>u>a&&u<a+.18?Math.sin(PI_*(u-a)/.18):0
  let go=v=>a=>{let u=v?(a/T0)%1:0,flip=v&&Math.floor(a/T0)%2,R=foot(u,.02,.52),L=foot(u,.24,.74),ups=[R,L],arcs=[arc(u,.02)+arc(u,.52),arc(u,.24)+arc(u,.74)];if(flip){ups.reverse();arcs.reverse()}let m=(ups[0]+ups[1])/2;return poseOf({h:[0,up+h*mvEase(m)*1-.02,zu*m*.96],r:[.05,0,0],s:[.06,0,0],n:[.02,0,0],f:both((s,i)=>[s*.11,an+h*ups[i]+.10*arcs[i]*Z,zu*ups[i],.35*arcs[i],.05,0,0,1]),a:both((s,i)=>[.05-.45*(ups[1-i]-ups[i])-.1,0,s*.14,-1.15,0])})}
  return {at:[0,zs,PI_],from:front(d/2,.20*Z).concat([[0,-(d/2+.20*Z),0]]),turnTo:2,poses:[[go(0),.6]],go:go(1)}}
}
// ---- doing it: walk up, get on or take hold, go on until told to stop, and leave everything as it was
function* doGym(A,item,ask,blocked,C){
 let {t,stop,walkTo}=C,S=A.state,U=A.hands,K=A.K,Z=A.size(),{w,h,d}=A.dims(item),key=products[item.rec.v.id].prop,base=item.root.children[0],parts=null,k0=0
 let g=c=>parts=movingParts(item,c),X=gymMoves[key]({w,h,d,Z,K,an:K.ankle*Z,g}),o=yield* walkTo(item,X.from);if(!o)return stop()||blocked()
 A.enter(item);let [ax,az,ayaw]=X.at,side=[ax,az,ayaw];if(X.turnTo){let a=X.turnTo===1?Math.atan2(o[0],o[1]):o[2];let R=az;side=X.turnTo===1?[Math.sin(a)*R,Math.cos(a)*R,a+PI_]:[X.at[1]?Math.sin(o[1]<0?PI_:0)*0:0,X.at[1]?(o[1]<0?-R:R):0,X.at[1]?(o[1]<0?0:PI_):o[2]]}
 let turned=(side[2]-ayaw)
 yield t(.45,{x:o[0],z:o[1],yaw:o[2],look:0,lean:0,crouch:0})
 let act=A.act={cur:X.poses[0][0],prev:null,lift:false,turned},wrapUp=[],put=G=>{A.scene.add(G);wrapUp.push(()=>G.removeFromParent())};S.am=1;S.ak=0
 // the thing seen from the person: a whole piece that is carried is moved by its own frame
 let c0=base.position.clone(),q0=base.quaternion.clone(),res=[];if(X.whole)base.traverse(m=>{if(m.isMesh&&!m.userData.resident){m.userData.resident=true;res.push(m)}})
 let resident=()=>{A.scene.backdrop=null};resident()
 // the machine runs with the person: from the first round on, and not beyond the last
 act.things=(p,a)=>{X.things?.(p,act.t0==null?0:Math.max(0,Math.min(a,act.end??1e9)-act.t0),S.ak,A);if(X.whole&&act.lift){let q=X.wholeAt(p),[x,y,z,roll=0]=q,n=Math.sin(turned),c=Math.cos(turned);base.position.set(c0.x+x*c+z*n,c0.y+y,c0.z-x*n+z*c);base.quaternion.copy(q0);if(roll){let m=new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.sin(turned),0,Math.cos(turned)),roll);base.quaternion.premultiply(m)}}}
 if(X.barAt)act.barAt=p=>X.barAt(p,A)
 if(X.extra){item.root.add(X.extra);wrapUp.push(()=>X.extra.removeFromParent())}
 let held=act.held=[];if(X.bells)for(let s of [-1,1]){let G=dumbbell(X.bells);G.visible=false;put(G);held.push({s,r:.013,k:1,on:true,G})}
 if(X.lifts)for(let [n,s] of X.lifts){let G=X.parts[n],R=X.rest(s),H={s,r:X.r,k:0,on:false,part:G,R};H.G=new T.Object3D();held.push(H)}
 // a dumb-bell cut out of its stand goes with the hand: its own frame has the bar along x
 let carry=()=>{for(let H of held)if(H.part&&H.on){item.root.updateWorldMatrix(true,false);let m=new T.Matrix4().copy(item.root.matrixWorld).invert().multiply(new T.Matrix4().compose(H.G.position,H.G.quaternion,new T.Vector3(1,1,1))),b=new T.Matrix4();if(H.R.along==='z')b.makeRotationY(PI_/2);b.setPosition(...H.R.p);H.part.matrix.copy(m.multiply(b.invert()));H.part.matrixWorldNeedsUpdate=true}else if(H.part)H.part.home()}
 act.after=carry
 let tidy=()=>{for(let f of wrapUp)f();for(let n in parts||{})parts[n].home();base.position.copy(c0);base.quaternion.copy(q0);for(let m of res)delete m.userData.resident;A.act=null;S.ak=S.am=0;resident()};U.tidy=tidy
 let pose=function*(f,sec){act.prev=act.cur;act.cur=f;S.am=0;yield t(sec,{am:1})}
 let G_=X.hands?{[-1]:()=>handAt(A,0),1:()=>handAt(A,1)}:{};U.reach=G_
 let hands=X.hands?{gr:1,gl:1}:{},alive=()=>A.alive(item)
 // on the way in
 yield t(X.poses[0][1],{ak:1,x:side[0],z:side[1],yaw:side[2],...hands},{});for(let i=1;i<X.poses.length;i++)yield* pose(...X.poses[i])
 for(let H of held)if(!H.part)H.G.visible=true
 if(X.lifts){let snap=()=>{for(let H of held){let q=new T.Vector3(...H.R.p).applyMatrix4(item.root.matrixWorld),r=new T.Quaternion().setFromRotationMatrix(item.root.matrixWorld);if(H.R.along==='z')r.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI_/2));H.from={p:q,q:r};H.on=true}};snap();for(let i=1;i<=6;i++){for(let H of held)H.k=i/6;yield t(.05,{})}}
 act.lift=true;if(X.lifted)for(let q of X.lifted)yield* pose(...q)
 if(X.then){if(X.ready){act.prev=act.cur;act.cur=X.ready;S.am=0;yield t(X.then[0],{am:1,...X.then[1]},X.then[2])}else yield t(...X.then)}else if(X.ready)yield* pose(X.ready,1.2)
 if(X.hands==='grab')yield t(.3,{gr:0,gl:0})
 // the exercise begins at the beginning of its round
 let run=f=>{let s0=A.age();return a=>f(Math.max(0,Math.min(a,act.end??1e9)-s0))};act.t0=A.age();yield* pose(run(X.go),.35)
 let rounds=0;while(!stop()&&alive()&&(ask||rounds<1)){yield t(X.next?14:ask?1e9:12,{},{hold:true});rounds++;if(X.next&&!stop())for(let [f,sec,hold] of X.next){if(stop())break;let q=hold>1?run(f):f;if(f&&hold===0&&S.gr>.5)yield t(.4,{gr:0,gl:0});if(hold===1&&S.gr<.5){act.prev=act.cur;act.cur=q;S.am=0;yield t(sec,{am:1,gr:1,gl:1})}else yield* pose(q,sec);if(hold>1)yield t(hold,{},{hold:true})}if(X.next&&!stop())yield* pose(run(X.go),.3)}
 let p=stop();if(!alive()){useDrop(A);return}if(p?.action==='stop')A.stopped();act.end=A.age()
 // and out again
 if(X.lifts||X.ready){act.prev=act.cur;act.cur=X.down||X.poses.at(-1)[0];S.am=0;yield t(X.back?X.back[0]+.2:1.1,{am:1,...hands,...(X.back?X.back[1]:{})},X.back?.[2]||{})}else if(X.back)yield t(...X.back)
 if(X.out)for(let q of X.out)yield* pose(...q)
 act.lift=false;if(X.lifts){for(let i=5;i>=0;i--){for(let H of held)H.k=i/6;yield t(.04,{})}for(let H of held)H.on=false}for(let H of held)if(!H.part)H.G.visible=false
 if(X.after){yield t(.4,{gr:0,gl:0});for(let q of X.after)yield* pose(...q)}
 yield t(1.1,{ak:0,gr:0,gl:0,x:o[0],z:o[1],yaw:o[2]});useDrop(A);if(A.inside())A.leave()
}
// where the hand of one side belongs right now, in the room
function handAt(A,i){let g=A.act?.P?.g?.[i];if(!g)return null;return {p:mvAt(A,g.p),t:mvWay(A,g.t),f:mvWay(A,g.f),r:g.r,flat:g.flat,w:g.w??1}}

// ---- on the floor: legs crossed, hands on the knees. A meal is eaten like that where there is no chair
function floorPose(Z,an,sway=0){return poseOf({h:[0,.085*Z,-.10*Z],r:[-.06,0,.015*sway],s:[.16,0,-.02*sway],n:[.04,.05*sway,0],f:[[.045*Z,.075*Z,.30*Z,.45,.75,-1,.62,.25],[-.045*Z,.075*Z,.40*Z,.45,.75,1,.62,.25]],a:both(s=>[-.62,-s*.05,s*.20,-.42,.2])})}
const crouchPose=(Z,an)=>poseOf({h:[0,.40*Z,-.16*Z],r:[.45,0,0],s:[.35,0,0],n:[-.3,0,0],f:both(s=>[s*.13*Z,an,.02,0,.35,s*.6,0,1]),a:both(s=>[-.7,0,s*.12,-.6,0])})
const restVerbs={floorsit:['นั่งเล่นบนพื้น','กำลังนั่งเล่น'],meal:['กินข้าว','กำลังกินข้าว'],rinse:['ล้างมือ','กำลังล้างมือ']}
// a spoon; its handle lies along x, the bowl at the far end. bite: what is on it
function spoon(){let G=new T.Group();G.userData.person=true;let put=(k,f,m)=>{let q=heldPart(heldKept[k]??=f(),m);G.add(q);return q},steel=partMat(kitSteel,'metal')
 put('spoonbar',()=>{let g=new T.CylinderGeometry(.0024,.0034,.15,8);g.rotateZ(Math.PI/2);g.translate(.035,0,0);return g},steel);put('spoonbowl',()=>{let g=new T.SphereGeometry(.017,16,8,0,Math.PI*2,Math.PI*.5,Math.PI*.5);g.scale(1.35,.45,1);g.translate(.13,.003,0);return g},new T.MeshStandardMaterial({color:kitSteel,metalness:.7,roughness:.35,side:T.DoubleSide}));G.userData.bite=put('spoonbite',()=>{let g=new T.SphereGeometry(.014,12,8);g.scale(1.2,.6,.95);g.translate(.13,.006,0);return g},partMat('#f6efdf','plain'));return G}
// the right hand goes from the plate to the mouth and back. plate(): the place of the food in the room. Returns the grip for now
const mealWay=(A,plate)=>{let T0=3.6;return ()=>{
 let u=(A.age()/T0)%1,m=u<.30?0:u<.48?mvEase((u-.30)/.18):u<.62?1:u<.82?1-mvEase((u-.62)/.20):0,dip=u<.30?Math.sin(PI_*u/.30):0,z=A.size(),f=mvWay(A,[0,0,1]),l=mvWay(A,[1,0,0]),up=new T.Vector3(0,1,0),P=plate(),Mo=mouthOf(A),tip=P.clone().addScaledVector(up,.045-.028*dip).addScaledVector(l,.018*Math.sin(u*19)*(1-m)).lerp(Mo.clone().addScaledVector(f,.012),m);if(m>0&&m<1)tip.y+=.03*Math.sin(PI_*m)
 let D0=window.__d0||[.75,-.65,-.10],G0=window.__g0||[.20,.10,.95],d0=l.clone().multiplyScalar(D0[0]).addScaledVector(up,D0[1]).addScaledVector(f,D0[2]).normalize(),d1=l.clone().multiplyScalar(.72).addScaledVector(up,.05).addScaledVector(f,-.62).normalize(),d=d0.lerp(d1,m).normalize(),g0=f.clone().multiplyScalar(G0[2]).addScaledVector(l,G0[0]).addScaledVector(up,G0[1]),g1=up.clone().multiplyScalar(.62).addScaledVector(l,.7).addScaledVector(f,.1)
 window.__tip=tip.clone();return {p:tip.addScaledVector(d,-.13),t:d,f:g0.lerp(g1,m),r:.004,bite:u>.24&&u<.60,open:m}}}
// a hand that rests on the knee of its side. kneeTop: how far the cloth is above the middle of the knee
const kneeTop={man:.098,woman:.076,kid:.086}
const onKnee=(A,s)=>()=>{let b=A.bones,z=A.size(),c=new T.Vector3().setFromMatrixPosition(b['calf'+s].matrixWorld),h=new T.Vector3().setFromMatrixPosition(b['thigh'+s].matrixWorld),d=c.clone().sub(h).normalize(),up=new T.Vector3(0,1,0).addScaledVector(d,-d.y).normalize();return {p:c.addScaledVector(d,-.075*z).addScaledVector(up,(kneeTop[A.who]||.09)*z),t:mvWay(A,[-s,0,.25]),f:d.clone().multiplyScalar(1).addScaledVector(up,-.12).add(mvWay(A,[-s*.25,0,.35])),r:0,flat:1}}
// Places to eat in a room: a chair or a bench with a table before it. at: where the plate goes, free: nothing else stands there
// high: a bar table goes with bar stools. A table and a chair made for children are for the child only
const dineTable=(v,kid)=>{let p=products[v.id];return !p.prop&&/^(table|desk)$/.test(p.type)&&(/โต๊ะ(อาหาร|ทำงาน|ประชุม|สนาม)/.test(p.kind)&&v.h>=60&&v.h<=84||p.kind==='โต๊ะบาร์'||kid&&/^โต๊ะเด็ก/.test(p.kind))},dineSeat=(v,kid)=>{let p=products[v.id];return !p.prop&&/^(chair|bench)$/.test(p.type)&&(/^(เก้าอี้ทานข้าว|เก้าอี้ทำงาน|เก้าอี้สนาม|สตูลบาร์|ม้านั่ง|ม้านั่งสนาม|ม้านั่งโต๊ะอาหาร)$/.test(p.kind)||kid&&/^(เก้าอี้|ม้านั่ง)เด็ก/.test(p.kind))},dineBar=t=>/บาร์/.test(products[t.rec.v.id].kind)
// both: whether there is a table and a chair at all, drawn up to each other or not
function dineSpots(scene,plate,who,both){
 let all=[...(scene.userData.items?.values()||[])],kid=who==='kid',tables=all.filter(t=>dineTable(t.rec.v,kid)&&!(t.rec.y>.05)),seats=all.filter(c=>dineSeat(c.rec.v,kid)&&!(c.rec.y>.05)),out=[];if(both)return tables.length&&seats.length
 for(let c of seats){let yaw=c.rec.deg*PI_/180,f=[Math.sin(yaw),Math.cos(yaw)],half=c.rec.v.d/200
  for(let T of tables){if(dineBar(T)!==dineBar(c))continue;let a=T.rec.deg*PI_/180,W=T.rec.v.w/200-.14,D=T.rec.v.d/200-.12,hit=null;for(let r=half-.10;r<half+.62&&!hit;r+=.02){let x=c.rec.x+f[0]*r,z=c.rec.z+f[1]*r,dx=x-T.rec.x,dz=z-T.rec.z,u=dx*Math.cos(a)-dz*Math.sin(a),w=dx*Math.sin(a)+dz*Math.cos(a);if(Math.abs(u)<=Math.max(.05,W)&&Math.abs(w)<=Math.max(.05,D))hit=[x,z]}
   if(!hit)continue;let mine=plate&&Math.hypot(plate.rec.x-hit[0],plate.rec.z-hit[1])<.30,y=T.rec.v.h/100,free=!all.some(o=>o!==plate&&o!==T&&o!==c&&o.rec.y>.3&&Math.hypot(o.rec.x-hit[0],o.rec.z-hit[1])<.15+Math.min(o.rec.v.w,o.rec.v.d)/230);out.push({c,T,at:[hit[0],y,hit[1]],yaw,mine,free});break}}
 return out
}
// ---- what useProp hands over: a meal, clean hands, a rest on the rug
function* doRest(A,item,action,ask,blocked,C){
 let {t,stop,walkTo,come,pick,put,done,homeOf,off,hold}=C,S=A.state,U=A.hands,K=A.K,Z=A.size(),an=K.ankle*Z,{w,h,d}=A.dims(item),V=(...a)=>new T.Vector3(...a)
 let sway=a=>floorPose(Z,an,Math.sin(a*.55)),mix=function*(f,sec,o={}){A.act.prev=A.act.cur;A.act.cur=f;S.am=0;yield t(sec,{am:1,...o})}
 let down=function*(){A.act={cur:a=>crouchPose(Z,an),prev:null};S.am=1;S.ak=0;yield t(.9,{ak:1});yield* mix(sway,.9)},rise=function*(){yield* mix(a=>crouchPose(Z,an),.9);yield t(.9,{ak:0});A.act=null}
 if(action==='floorsit'){
  let r=Math.min(w,d)/2,o=yield* walkTo(item,[0,.6,-.6,1.57,-1.57,2.4,-2.4,PI_].flatMap(a=>[Math.max(0,r-.45),r*.5,0].map(q=>[Math.sin(a)*q,Math.cos(a)*q,a])));if(!o)return stop()||blocked();A.enter(item);yield t(.45,{x:o[0],z:o[1],yaw:o[2],look:0});yield* down();U.reach={[-1]:onKnee(A,-1),1:onKnee(A,1)};yield t(.6,{gr:1,gl:1})
  for(let i=0;!stop()&&(ask||i<4);i++)yield t(2.6,{look:i%2?.16:-.18});if(off())return;yield t(.4,{look:0,gr:0,gl:0});U.reach={};yield* rise();yield* done();return}
 if(action==='rinse'){
  let top=item.root.getWorldPosition(V()).y+h,lean=yield* come(item,top+.03,true,undefined,.02);if(lean==null)return
  let at=s=>()=>{let a=A.age(),p=V(-s*(.020+.006*Math.sin(a*7)),h+.035+.010*Math.sin(a*7+s),d*.10+.026*Math.sin(a*7)*s);item.root.updateWorldMatrix(true,false);return {p:p.applyMatrix4(item.root.matrixWorld),t:mvWay(A,[-s*.2,1,.2]),f:mvWay(A,[-s*.35,-.55,1]),r:0,flat:1}},G=new T.Group(),line=pourLine(G,[0,0,0],.005,'#a9cbd2');G.userData.person=true;A.scene.add(G);U.tidy=()=>G.removeFromParent();item.root.updateWorldMatrix(true,false);G.position.copy(V(0,h+.15,d*.08).applyMatrix4(item.root.matrixWorld));line.scale.y=.20
  U.reach={[-1]:at(-1),1:at(1)};yield t(.7,{gr:1,gl:1,lean:lean+.02,nod:.12});line.visible=true;for(let i=0;!stop()&&i<(ask?6:3);i++)yield t(1.3,{look:i%2?.04:-.04});line.visible=false;yield t(.35,{});yield t(.55,{gr:0,gl:0,lean:0,nod:0});yield* done();return}
 // a meal: on a chair that stands at the plate, else the plate is carried to a chair at a table. Only where there is no table with a
 // chair is it eaten on the floor: at a low table, or with the plate on the lap
 let plate=()=>item.root.getWorldPosition(V()).add(V(0,h*.75,0)),G=spoon(),way=mealWay(A,()=>dish?dish():plate()),dish=null,H={s:-1,r:.004,k:1,on:true,loose:1,G},eat=on=>()=>{let k=on();if(k<=0){G.visible=false;return null}let q=way();G.visible=k>.6;G.userData.bite.visible=q.bite;q.w=k;S.nod=.10*(1-q.open);return q}
 // Two hands on a plate or a tray: each one on the side it is on, however the plate lies on the table. It is kept the way it lies, to the
 // nearest quarter turn, so the arms never cross and it does not spin in the air
 let tray=()=>{let rel=Math.round((item.root.rotation.y-A.root.rotation.y)/(PI_/2))*PI_/2,c=Math.cos(rel),n=Math.sin(rel),own=([x,y,z])=>[x*c-z*n,y,x*n+z*c],half=Math.min(Math.abs(c)>.5?w:d,.30)/2;return {rel,grips:both(s=>({s,at:own([s*half,h*.45,0]),r:.006,t:own([0,.25,1]),f:own([-s*.9,-.1,.25])}))}}
 // up with the plate, over to a chair at a table, and back with it afterwards
 function* atTable(spots){
  if(!spots.length){useDrop(A);return blocked('ที่นั่งกินข้าวไม่ว่าง รอแป๊บนะ')}
  let y=item.root.getWorldPosition(V()).y,lean=yield* come(item,y+h*.5);if(lean==null)return;let C0=heldThing('copy',item,0),two=tray(),T0=0,last=A.age(),ramp=(a,b)=>Math.max(0,Math.min(1,(T0-a)/(b-a))),spot=()=>{let [x,z]=[A.root.position.x,A.root.position.z];return spots.reduce((b,q)=>{let e=Math.hypot(q.c.rec.x-x,q.c.rec.z-z);return !b||e<b[0]?[e,q]:b},null)[1]}
  // the clock of the meal runs while somebody sits: the plate goes down, the right hand lets go of it and takes the spoon
  let CH={G:C0,grips:two.grips,home:homeOf(item),carry:()=>{let now=A.age(),dt=Math.max(0,Math.min(.1,now-last));last=now;T0=S.seat>.985?Math.min(2.1,T0+dt):Math.max(0,T0-dt*3.2);let up=inChest(A,[0,.10,.30]),yaw=A.root.rotation.y+two.rel,k=mvEase(ramp(0,.9));if(k>0){let q=spot();up.lerp(V(q.at[0],q.at[1]+h*.4+.004,q.at[2]),k);up.y+=.05*Math.sin(PI_*k)}return {at:up,of:[0,h*.4,0],yaw}}}
  CH.grips.find(g=>g.s<0).w=()=>1-ramp(.95,1.30);yield* pick(item,CH,lean);if(off())return;A.leave();A.resume?.()
  A.scene.add(G);G.visible=false;A.held=[H];let tidy=U.tidy;U.tidy=()=>{tidy?.();G.removeFromParent();A.held=null};dish=()=>C0.localToWorld(V(0,h*.75,0));U.reach={[-1]:eat(()=>ramp(1.35,1.85))}
  let sat=yield* A.sitDown('กำลังกินข้าว',(x,z)=>{let q=spots.find(q=>q.c.rec.x===x&&q.c.rec.z===z);return q?Math.hypot(x-S.x,z-S.z):9});if(off())return;G.visible=false;A.held=null;A.using=item.uid;U.hold||hold(CH);A.resume?.()
  let l2=yield* come(item,y+h*.5);if(l2==null){useDrop(A);if(A.inside())A.leave();return}yield* put(l2,y+h*.5);yield* done();if(!sat&&!stop())blocked('ที่นั่งกินข้าวไม่ว่าง รอแป๊บนะ')
 }
 let begin=()=>{G.visible=false;A.scene.add(G);A.held=[H];U.tidy=()=>{G.removeFromParent();A.held=null}}
 let P=plate(),low=P.y<.52,near=(x,z,yaw)=>{let dx=P.x-x,dz=P.z-z,q=Math.hypot(dx,dz),turn=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-yaw),Math.cos(Math.atan2(dx,dz)-yaw)));return q<(low?1.0:.34+.34*Z)&&turn<.75?q+turn:9}
 begin();U.reach={[-1]:eat(()=>Math.max(0,Math.min(1,(S.seat-.97)*40)))};S.gr=1
 if(yield* A.sitDown('กำลังกินข้าว',near)){if(off())return;useDrop(A);return}
 if(stop()){if(!off())useDrop(A);return}
 useDrop(A);A.using=item.uid;A.resume?.()
 let dine=dineSpots(A.scene,item,A.who);if(dine.length){yield* atTable(dine.filter(q=>q.free&&!(q.mine&&near(q.c.rec.x,q.c.rec.z,q.yaw)<9)));return}
 if(dineSpots(A.scene,item,A.who,1)){useDrop(A);return blocked('เลื่อนเก้าอี้เข้าหาโต๊ะก่อนนะ จะได้นั่งกินข้าว')}
 if([...(A.scene.userData.suite?.list||[])].some(r=>r.scene&&r.scene!==A.scene&&dineSpots(r.scene,null,A.who,1))){useDrop(A);return blocked('ที่นั่งกินข้าวอยู่อีกห้อง ย้ายจานไปวางที่โต๊ะก่อนนะ')}
 begin()
 if(low&&P.y>.05){// the table is low: down on the floor beside it, at the side where the plate is
  let host=A.scene.userData.items.get(item.rec.on),it=host||item,q=it.root.worldToLocal(P.clone()),D=A.dims(it),l=[[q.x,D.d/2+.24*Z,PI_],[q.x,-D.d/2-.24*Z,0],[D.w/2+.24*Z,q.z,-PI_/2],[-D.w/2-.24*Z,q.z,PI_/2]].sort((a,b)=>Math.hypot(a[0]-q.x,a[1]-q.z)-Math.hypot(b[0]-q.x,b[1]-q.z)).filter(o=>Math.hypot(o[0]-q.x,o[1]-q.z)<.75),o=yield* walkTo(it,l)
  if(o){A.enter(it);yield t(.45,{x:o[0],z:o[1],yaw:o[2],look:0});yield* down();U.reach={[-1]:eat(()=>1),1:onKnee(A,1)};yield t(.6,{gr:1,gl:1});for(let i=0;!stop()&&(ask||i<5);i++)yield t(2.6,{});if(off())return;yield t(.5,{gr:0,gl:0,nod:0});G.visible=false;yield* rise();yield* done();return}
  if(stop()){if(!off())useDrop(A);return}}
 useDrop(A);A.using=item.uid
 // up with the plate, and down on the floor with it
 let y=item.root.getWorldPosition(V()).y,lean=yield* come(item,y+h*.5);if(lean==null)return;let C0=heldThing('copy',item,0),hold2=tray(),knees=()=>{let y=s=>new T.Vector3().setFromMatrixPosition(A.bones['calf'+s].matrixWorld).y-A.floor();return Math.max(y(-1),y(1))+(kneeTop[A.who]||.09)*Z+.004},L=()=>S.ak>.5?mvAt(A,[.03,knees(),.16+.13*Z]):inChest(A,[0,.10,.30])
 let CH={G:C0,grips:hold2.grips,home:homeOf(item),carry:()=>({at:L(),of:[0,h*.4,0],yaw:A.root.rotation.y+hold2.rel})}
 yield* pick(item,CH,lean);if(off())return;A.leave();A.resume?.()
 let a0=A.root.rotation.y,back=null;for(let turn of [PI_,2.4,-2.4,1.6,-1.6,0])for(let D of [.55,.8,1.1]){let x=S.x+Math.sin(a0+turn)*D,z=S.z+Math.cos(a0+turn)*D;if(!back&&!A.solid(x,z,.30)&&!A.walled(S.x,S.z,x,z))back=[x,z,a0+turn]}
 if(back){let go=A.route(S.x,S.z,back[0],back[1]);if(go)yield* A.travel(go);if(off())return}
 A.act={cur:a=>crouchPose(Z,an),prev:null};S.am=1;S.ak=0;yield t(.9,{ak:1});yield* mix(sway,.9);if(off())return
 // the left hand keeps the plate, the right one takes the spoon
 let tidy=U.tidy;A.scene.add(G);G.visible=false;A.held=[H];U.tidy=()=>{tidy?.();G.removeFromParent();A.held=null};dish=()=>C0.localToWorld(V(0,h*.75,0)).add(U.slip);let gR=CH.grips.shift();yield t(.4,{gr:0});let far=CH.grips[0];U.free=-1;U.reach={[-1]:eat(()=>1)};yield t(.6,{gr:1})
 for(let i=0;!stop()&&(ask||i<5);i++)yield t(2.6,{});if(off())return;yield t(.45,{gr:0,nod:0});G.visible=false;A.held=null;U.reach={};U.free=0;CH.grips.unshift(gR);yield t(.4,{gr:1});yield* mix(a=>crouchPose(Z,an),.9);yield t(.9,{ak:0});A.act=null
 let l2=yield* come(item,y+h*.5);if(l2==null){useDrop(A);if(A.inside())A.leave();return}yield* put(l2,y+h*.5);yield* done()
}
