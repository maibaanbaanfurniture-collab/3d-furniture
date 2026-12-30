// Stairs. They belong to the room like the other things in it (props.js): drawn for every size, with steps of a comfortable height.
// They climb from the front to the back; a turn goes to the left, or to the right when it is mirrored (opt 1).
// Below: the part of the room form where stairs are added and placed.
const stairKinds={
 // tread: thickness; carry: what holds the steps; rail: what fills the railing
 stair_wood:{tread:.036,riser:1,carry:'side',rail:'bars'},
 stair_float:{tread:.07,carry:'spine',rail:'glass'},
 stair_wall:{tread:.06,carry:'wall',rail:'glass',one:1},
 stair_steel:{tread:.04,carry:'side',steel:1,rail:'wire'},
 stair_l:{tread:.036,riser:1,carry:'side',rail:'bars',plan:'l'},
 stair_u:{tread:.05,carry:'side',steel:1,rail:'glass',plan:'u'},
 stair_spiral:{tread:.045,rail:'bars',plan:'spiral'}}
// ---- the stairs of the houses people really live in: town houses, town homes, twin houses, detached houses and mansions.
// plan: straight, l, lw (the corner is made of fan steps), u, uw, arc (degrees), t (one flight that parts in two), spiral
// body: slab (concrete), solid (bricked up to the floor) or carry as above; paint: its colour; tex: the surface of the steps
// rail: bars wire glass steel iron baluster slat half wall gold none; rc its colour; fw: width of a flight in metres; both: a railing on either side
const stairOf=v=>{let p=products[v.id];return typeof p.stairs==='object'?p.stairs:stairKinds[p.prop]}
const stairTypes=['ทาวน์เฮาส์','ทาวน์โฮม','บ้านแฝด','บ้านเดี่ยว','คฤหาสน์','ลอฟต์โมเดิร์น'],stairType=p=>typeof p.stairs==='object'?p.stairs.type:5
const stairTurns=v=>!!stairOf(v)
const stairRise=v=>{let n=Math.max(3,Math.round(v.h/17.8));return {n,r:v.h/100/n}}
function stairParts(v){
 let base=products[v.id],k=stairOf(v),W=v.w/100,D=v.d/100,H=v.h/100,flip=v.opt===1?-1:1,wood=base.color,dark=k.rc||'#2b2a29',{n,r}=stairRise(v),out=[],m=new Maker(wood),up=new T.Vector3(0,1,0),body=k.body,paint=k.paint||'#f1ede5',tex=k.tex||'wood',thick=.16,runs=[]
 let take=(q,M)=>{for(let e of q.done()){if(M)e.g.applyMatrix4(M);out.push(e)}}
 let steelTread=k.steel&&k.rail==='wire',tt=steelTread?'metal':tex,tc=steelTread?'#3a3b3c':wood,capTex=k.cap?'wood':k.steel||/^(steel|iron|gold)$/.test(k.rail)?'metal':'wood',capCol=k.cap||(capTex==='metal'?dark:tex==='wood'?wood:'#8a5a38')
 // a bar from a to b, w wide and h high
 let beam=(a,b,w,h,tex='metal',col=dark)=>{let A=new T.Vector3(...a),Z=new T.Vector3(...b).sub(A),L=Z.length();if(L<.01)return;Z.normalize();let X=new T.Vector3().crossVectors(up,Z);if(X.lengthSq()<1e-6)X.set(1,0,0);X.normalize();let Y=new T.Vector3().crossVectors(Z,X),q=new Maker(wood);q.bar('',[[0,0,0,w,h,L,.004]],tex,col);take(q,new T.Matrix4().makeBasis(X,Y,Z).setPosition(A.addScaledVector(Z,L/2)))}
 let sheet=(a,b,y0,y1,z0,z1)=>{let P=[a[0],y0,a[1],b[0],z0,b[1],b[0],z1,b[1],a[0],y1,a[1]],N=[],U=[0,0,1,0,1,1,0,1];let l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(let i=0;i<4;i++)N.push((b[1]-a[1])/l,0,-(b[0]-a[0])/l);m.put('','glass','#cfe0e2',P,N,U,[0,1,2,0,2,3,0,2,1,0,3,2])}
 // upright slab between two places, z0 thick
 let wallet=(a,b,ya0,ya1,yb0,yb1,th,col,tx='plain')=>{let l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)return;let q=new Maker(col),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;q.plate('',[[0,ya0],[l,yb0],[l,yb1],[0,ya1]],-th/2,th/2,tx,col);take(q,new T.Matrix4().makeBasis(new T.Vector3(x,0,z),up,new T.Vector3(-z,0,x)).setPosition(a[0],0,a[1]))}
 // the railing along one side of a flight, never above the ceiling. path: places with the height of the step under them
 let railing=(path,kind=k.rail)=>{
  if(!kind||kind==='none')return
  if(kind==='slat'){for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),c=Math.max(1,Math.round(l/.115));for(let j=i>1?1:0;j<=c;j++){let t=j/c,y=a[1]+(b[1]-a[1])*t-.05;if(H-y>.05)m.bar('',[[a[0]+(b[0]-a[0])*t,(y+H)/2,a[2]+(b[2]-a[2])*t,.034,H-y,.034,.003]],'wood',k.cap||wood)}}return}
  let G=kind==='wall'?.86:.92,P=[];for(let i=0;i<path.length;i++){let [x,y,z]=path[i];if(y+G>H-.005){let q=path[i-1];if(q&&q[1]+G<H-.01){let t=(H-.005-G-q[1])/(y-q[1]);P.push([q[0]+(x-q[0])*t,H-.005-G,q[2]+(z-q[2])*t])}break}P.push([x,y,z])}
  if(P.length<2)return;let top=P.map(([x,y,z])=>[x,y+G,z])
  if(kind==='half'){for(let i=1;i<P.length;i++){let a=P[i-1],b=P[i];wallet([a[0],a[2]],[b[0],b[2]],Math.max(0,a[1]-.24),a[1]+G-.04,Math.max(0,b[1]-.24),b[1]+G-.04,.10,paint);beam([a[0],a[1]+G-.02,a[2]],[b[0],b[1]+G-.02,b[2]],.13,.035,k.cap?'wood':'plain',k.cap||paint)}return}
  let round=/^(steel|wall)$/.test(kind)
  if(round){m.tube('',top,.024,capTex,capCol,12)}
  for(let i=1;i<P.length;i++){
   if(!round)beam(top[i-1],top[i],kind==='baluster'?.07:.05,kind==='baluster'?.055:.04,capTex,capCol);let a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),near={bars:.13,iron:.13,gold:.10,baluster:.155}[kind]||(kind==='wall'?1.1:.95),c=Math.max(1,Math.round(l/near)),fine=/^(bars|iron|gold|baluster)$/.test(kind)
   for(let j=0;j<=c;j++){if(j===0&&i>1)continue;let t=j/c,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t,end=j===0&&i===1||j===c&&i===P.length-1
    if(kind==='wall'){beam([x,y+G-.05,z],[x,y+G-.02,z],.02,.02);continue}
    if(kind==='baluster'){if(end)m.bar('',[[x,y+G/2,z,.085,G+.06,.085,.006],[x,y+G+.05,z,.11,.03,.11,.006]],'plain',k.bc||'#f6f3ec');else{let B=k.bc||'#f6f3ec',q=[[0,0],[.021,0],[.021,.16],[.013,.18],[.024,.27],[.026,.33],[.014,.46],[.017,.60],[.012,.66],[.020,.70],[.020,G-.03],[0,G-.03]];m.turn('',q,x,y,z,'plain',B,10)}continue}
    if(kind==='steel'){m.tube('',[[x,y-.02,z],[x,y+G,z]],.019,'metal',dark,10);continue}
    let s=kind==='gold'?(end?.026:.010):!fine||end?.036:.014;m.bar('',[[x,y+G/2-.03,z,s,G-.04,s,.002]],'metal',dark)
    if(kind==='iron'&&!end){let q=j%3===1?.052:0;if(q)for(let [e,f] of [[1,0],[0,1]])m.tube('',Array.from({length:13},(_,g)=>{let w=g/12*6.2832;return [x+Math.cos(w)*q*.8*(e?((b[0]-a[0])/l):((b[0]-a[0])/l)),y+G*.55+Math.sin(w)*q*(e?1.25:.7),z+Math.cos(w)*q*.8*((b[2]-a[2])/l)]}),.006,'metal',k.gild||dark,6);else m.turn('',[[0,G*.52],[.016,G*.535],[.016,G*.565],[0,G*.58]],x,y,z,'metal',k.gild||dark,8)}}
   if(kind==='glass')sheet([a[0],a[2]],[b[0],b[2]],a[1]+.10,a[1]+G-.05,b[1]+.10,b[1]+G-.05)
   if(kind==='wire'||kind==='steel')for(let q of [.25,.48,.70])kind==='steel'?m.tube('',[[a[0],a[1]+q,a[2]],[b[0],b[1]+q,b[2]]],.009,'metal',dark,8):beam([a[0],a[1]+q,a[2]],[b[0],b[1]+q,b[2]],.012,.012)
   if(kind==='iron')for(let q of [.10,G-.14])beam([a[0],a[1]+q,a[2]],[b[0],b[1]+q,b[2]],.022,.014)}
 }
 // a straight flight: from (x,z) in direction (dx,dz), s steps from height y, w wide. rails: on which sides
 let flight=(x,z,dx,dz,y,s,len,w,rails,walls=[])=>{
  if(s<1)return;runs.push({x,z,dx,dz,y,len,w,rise:r*s})
  let e=len/s,sx=-dz,sz=dx,t=k.tread||(tex==='wood'?.03:.022),lap=k.riser||body?.022:.03,along=Math.abs(dz)>.5,tilt=r*s/len
  for(let i=0;i<s;i++){let c=e*(i+.5)-lap/2,Y=y+r*(i+1),px=x+dx*c,pz=z+dz*c;m.bar('',[[px,Y-t/2,pz,along?w:e+lap,t,along?e+lap:w,.004]],tt,tc)
   if(k.nose)m.bar('',[[x+dx*(e*i-lap+.02),Y+.0008,z+dz*(e*i-lap+.02),along?w-.01:.035,.002,along?.035:w-.01,0]],'plain',k.nose)
   if(k.riser){let q=e*i+.012;m.bar('',[[x+dx*q,Y-t-(r-t)/2,z+dz*q,along?w-.02:.016,r-t+.004,along?.016:w-.02,0]],k.face?'plain':'wood',k.face||wood)}
   else if(body&&k.face){let q=e*i-.004;m.bar('',[[x+dx*q,Y-t-(r-t)/2,z+dz*q,along?w-.004:.010,r-t+.002,along?.010:w-.004,0]],tex==='wood'?'plain':tex,k.face)}
   if(k.carry==='spine')m.bar('',[[px,Y-t-.012,pz,along?w*.62:.08,.024,along?.08:w*.62,.002]],'metal',dark)
   if(k.carry==='wall')m.bar('',[[px-flip*sx*(w/2-.015),Y-t/2,pz-flip*sz*(w/2-.015),along?.03:e*.7,t+.05,along?e*.7:.03,.002]],'metal',dark)}
  if(body){let q=new Maker(paint),sof=c=>body==='solid'?0:Math.max(0,y+tilt*c-thick);for(let i=0;i<s;i++){let a=e*i,b=e*(i+1),Y=y+r*(i+1)-t;q.plate('',[[a,Math.min(sof(a),Y-.02)],[b,Math.min(sof(b),Y-.02)],[b,Y],[a,Y]],-w/2+.004,w/2-.004,'plain',paint)}take(q,new T.Matrix4().makeBasis(new T.Vector3(dx,0,dz),up,new T.Vector3(-dz,0,dx)).setPosition(x,0,z))}
  let down=(k.riser?.10:t+.10),a=c=>y+r+tilt*(c-e*.5)-down,line=(o,w1,h1,c0=0,c1=len-.004,d=0)=>{let f=c=>[x+dx*c+sx*o,Math.max(h1*.35,a(c)-d),z+dz*c+sz*o];beam(f(c0),f(c1),w1,h1,k.steel||k.carry==='spine'?'metal':k.face?'plain':'wood',k.steel||k.carry==='spine'?dark:k.face||wood)}
  if(k.carry==='side')for(let o of [-1,1])line(o*(w/2-.02),k.steel?.018:.036,k.steel?.2:.24)
  if(k.carry==='spine')line(0,.12,.16,0,len-.05,.04)
  let off=k.rail==='half'?.05:.045,go=(o,kind)=>railing([[x+dx*e*.4+sx*o*(w/2-off),y+r,z+dz*e*.4+sz*o*(w/2-off)],[x+dx*(len-e*.4)+sx*o*(w/2-off),y+r*s,z+dz*(len-e*.4)+sz*o*(w/2-off)]],kind)
  for(let o of rails)go(o);if(k.second)for(let o of [-1,1])if(!rails.includes(o))go(o,'wall')
 }
 let landing=(x0,x1,z0,z1,y,feet)=>{let t=k.tread||.03;m.box('',x0,x1,y-t,y,z0,z1,.005,tt,wood);if(body){m.box('',x0+.004,x1-.004,body==='solid'?0:y-thick-.02,y-t,z0+.004,z1-.004,.001,'plain',paint);return}m.box('',x0,x1,y-t-.03,y-t,z0,z1,.002,k.steel?'metal':'wood',k.steel?dark:wood);for(let [a,b] of feet)m.box('',a-.03,a+.03,0,y-t-.02,b-.03,b+.03,.003,k.steel?'metal':'wood',k.steel?dark:wood)}
 // a step of any outline: fan steps and curved flights
 let wedge=(o,y)=>{let t=k.tread||.03,low=body==='solid'?0:Math.max(0,y-r-(body?thick:.05));m.slab('',o,y-t,y,.004,0,tt,tc);m.slab('',o,low,y-t,.002,.004,body||k.face?'plain':k.steel?'metal':'wood',body?paint:k.face||(k.steel?dark:wood))}
 // three fan steps in a square corner of size q. I: the inner corner, a: way in, b: way out (unit directions of the two edges)
 let fan=(I,a,b,q,y)=>{let p=(u,w)=>[I[0]+a[0]*u*q+b[0]*w*q,I[1]+a[1]*u*q+b[1]*w*q],t=.57735;wedge([p(.03,.0),p(1,0),p(1,t),p(.03,.03)],y+r);wedge([p(.03,.02),p(1,t),p(1,1),p(t,1),p(.02,.03)],y+r*2);wedge([p(.03,.03),p(t,1),p(0,1),p(0,.03)],y+r*3)}
 let sq=k.fw,both=k.both
 if(k.plan==='spiral'){
  let R=Math.min(W,D)/2,turn=5.5,step=turn/n,path=[],t=k.tread||.045;m.turn('',[[0,0],[.055,0],[.055,H],[0,H]],0,0,0,'metal',dark,20)
  for(let i=0;i<n;i++){let a0=Math.PI/2+flip*step*(i-.12),a1=Math.PI/2+flip*step*(i+1),o=[];for(let j=0;j<=5;j++){let a=a0+(a1-a0)*j/5;o.push([Math.cos(a)*R,Math.sin(a)*R])}o.push([Math.cos(a1)*.05,Math.sin(a1)*.05],[Math.cos(a0)*.05,Math.sin(a0)*.05]);let y=r*(i+1);m.slab('',o,y-t,y,.004,0,tex,wood);m.turn('',[[0,y-t-.03],[.075,y-t-.03],[.075,y-t],[0,y-t]],0,0,0,'metal',dark,16);let a=(a0+a1)/2;path.push([Math.cos(a)*(R-.035),y,Math.sin(a)*(R-.035)])}
  let G=.92,top=path.filter(p=>p[1]+G<=H),tube=top.map(p=>[p[0],p[1]+G,p[2]]);if(tube.length>1){m.tube('',tube,.022,k.cap||!k.rc?'wood':'metal',k.cap||(k.rc?dark:wood),8);for(let p of top)m.tube('',[[p[0],p[1],p[2]],[p[0],p[1]+G,p[2]]],.009,'metal',dark,6);for(let i=1;i<top.length;i++){let a=top[i-1],b=top[i];m.tube('',[[(a[0]+b[0])/2*1.02,(a[1]+b[1])/2-.05,(a[2]+b[2])/2*1.02],[(a[0]+b[0])/2*1.02,(a[1]+b[1])/2+G,(a[2]+b[2])/2*1.02]],.007,'metal',dark,6)}}
 }else if(k.plan==='arc'){
  let A=(k.arc||90)*Math.PI/180,R=A>2?Math.min(W/2,D):Math.min(W,D),w=Math.min(sq||1.1,R*.62),q=R-w,cx=A>2?0:-W/2,cz=D/2,at=(a,q)=>[flip*(cx+Math.cos(a)*q),cz-Math.sin(a)*q],inn=[],outer=[]
  for(let i=0;i<n;i++){let a0=A*i/n,a1=A*(i+1)/n,grow=k.grand&&i<3?[.34,.20,.08][i]:0,o=[],N=4;a0-=.012;for(let j=0;j<=N;j++)o.push(at(a0+(a1-a0)*j/N,R+Math.min(0,-.0)-(k.grand?.34:0)+grow));for(let j=N;j>=0;j--)o.push(at(a0+(a1-a0)*j/N,Math.max(.05,q-grow*.8)));wedge(o,r*(i+1));let am=(a0+a1)/2;for(let [l,q2] of [[inn,q+.05],[outer,R-(k.grand?.34:0)-.05]]){let p=at(am,q2);l.push([p[0],r*(i+1),p[1]])}}
  railing(inn);if(both)railing(outer);runs.push({x:flip*(cx+R-w/2),z:cz,dx:0,dz:-1,y:0,len:(q+w/2)*A,w,rise:H,arc:true})
 }else if(k.plan==='t'){
  let deep=Math.min(1.3,D*.38),w=Math.min(sq||1.5,W*.34),w2=Math.min(deep,1.15),L=D-deep,Lx=(W-w)/2,s1=Math.max(2,Math.round((n-1)*L/(L+Lx))),s2=Math.max(1,n-1-s1),y=r*(s1+1)
  flight(0,D/2,0,-1,0,s1,L,w,[-1,1]);landing(-w/2,w/2,-D/2,-D/2+deep,y,[[-w/2+.05,-D/2+.05],[w/2-.05,-D/2+.05]]);for(let s of [-1,1])flight(s*w/2,-D/2+w2/2,s,0,y,s2,Lx,w2,[s])
 }else if(k.plan==='l'||k.plan==='lw'){
  let w=sq?Math.min(sq,Math.min(W,D)*.72):Math.min(1.1,Math.max(.6,Math.min(W,D)*.33)),L1=D-w,L2=W-w,c=k.plan==='lw'?3:1,s1=Math.max(L1>.15?1:0,Math.round((n-c)*L1/(L1+L2))),s2=Math.max(1,n-c-s1),x=flip*(W/2-w/2),y=r*(s1+c)
  flight(x,D/2,0,-1,0,s1,L1,w,both?[-1,1]:[-flip])
  if(c===3)fan([x-flip*w/2,-D/2+w],[flip,0],[0,-1],w,r*s1);else landing(x-w/2,x+w/2,-D/2,-D/2+w,y,[[x-w/2+.05,-D/2+.05],[x+w/2-.05,-D/2+.05],[x-w/2+.05,-D/2+w-.05],[x+w/2-.05,-D/2+w-.05]])
  flight(x-flip*w/2,-D/2+w/2,-flip,0,y,s2,L2,w,both?[-1,1]:[-flip]);if(both&&c===1)railing([[x+flip*(w/2-.045),y,-D/2+w],[x+flip*(w/2-.045),y,-D/2+.045],[x-flip*w/2,y,-D/2+.045]])
 }else if(k.plan==='u'||k.plan==='uw'){
  let gap=Math.min(k.gap??.12,W*.4),w=(W-gap)/2,c=k.plan==='uw'?6:1,deep=c===6?w:Math.min(1.1,Math.max(.6,w)),L=D-deep,s1=Math.max(1,Math.round((n-c)/2)),s2=Math.max(1,n-c-s1),x=flip*(W/2-w/2),y=r*(s1+c),X=W/2-.05
  flight(x,D/2,0,-1,0,s1,L,w,k.gap>.3?[-flip]:both===0||body?[-flip]:[-flip,flip])
  if(c===6){fan([flip*gap/2,-D/2+w],[flip,0],[0,-1],w,r*s1);fan([-flip*gap/2,-D/2+w],[0,-1],[-flip,0],w,r*(s1+3));if(gap>.05)m.box('',-gap/2,gap/2,r*(s1+3)-.2,r*(s1+3)-.004,-D/2+.002,-D/2+w,.002,body?'plain':'wood',body?paint:wood)}
  else landing(-W/2,W/2,-D/2,-D/2+deep,y,[[-X,-D/2+.05],[X,-D/2+.05],[-X,-D/2+deep-.05],[X,-D/2+deep-.05]])
  if(gap>.3&&body)m.box('',-gap/2,gap/2,0,H,-D/2+deep,D/2-(L-L*Math.min(1,s2/s1)),.002,'plain',paint)
  flight(-x,-D/2+deep,0,1,y,s2,L*Math.min(1,s2/s1),w,gap>.3?[]:body?[-flip]:[-flip,flip])
  if(!body&&c===1)railing([[flip*(W/2-.03),y,-D/2+deep],[flip*(W/2-.03),y,-D/2+.03],[-flip*(W/2-.03),y,-D/2+.03],[-flip*(W/2-.03),y,-D/2+deep]])
 }else flight(0,D/2,0,-1,0,n,D,W,k.one||body&&!both?[flip]:[-1,1])
 take(m);out.runs=runs;return out
}
const stairBooks=new Map()
function stairUnit(v){
 let base=products[v.id],key=[v.id,v.w,v.d,v.h,v.opt||0].join(),list=stairBooks.get(key),group=new T.Group();if(!list){stairBooks.set(key,list=stairParts(v));if(stairBooks.size>24){let [k,l]=stairBooks.entries().next().value;stairBooks.delete(k);l.forEach(q=>q.g.dispose())}}
 for(let {g,col,tex} of list){let m=new T.Mesh(g,tex==='glass'?clearGlass():partMat(col===base.color?v.color:col,tex,v.finish));m.castShadow=tex!=='glass';m.receiveShadow=true;m.userData.product=v.id;m.userData.tex=tex;m.userData.col=col;group.add(m)}
 return group
}
// ---- the room form
// working.stairs: [{uid,id,w,d,h,opt,color,x,z,deg,auto}]; auto: the size still follows the height of the walls
let stairSel=-1
const stairProps=()=>props.filter(p=>p.stairs),half90=s=>s.deg%180?[s.d/200,s.w/200]:[s.w/200,s.d/200]
const stairsIn=v=>v?.id?Object.entries(readLayout(layoutKey(v))).filter(([,r])=>r?.added&&!r.removed&&r.v&&products[r.v.id]?.stairs).map(([uid,r])=>({uid,id:r.v.id,w:r.v.w,d:r.v.d,h:r.v.h,opt:r.v.opt||0,color:r.v.color,x:r.x,z:r.z,deg:r.deg})):[]
// the angle of the steps: how far the flights run for the height they climb
const flatPart=(k,W,D)=>{let q=k.fw;return k.plan==='l'||k.plan==='lw'?(q?Math.min(q,Math.min(W,D)*.72):Math.min(1.1,Math.max(.6,Math.min(W,D)*.33))):0}
function goingOf(v){let k=stairOf(v),W=v.w/100,D=v.d/100,{n}=stairRise(v),f=flatPart(k,W,D);if(k.plan==='spiral')return null
 if(k.plan==='l'||k.plan==='lw')return (W+D-2*f)/(n-(k.plan==='lw'?3:1));if(k.plan==='u'||k.plan==='uw'){let gap=Math.min(k.gap??.12,W*.4),w=(W-gap)/2,c=k.plan==='uw'?6:1,deep=c===6?w:Math.min(1.1,Math.max(.6,w));return (D-deep)/Math.max(1,Math.round((n-c)/2))}
 if(k.plan==='arc'){let A=(k.arc||90)*Math.PI/180,R=A>2?Math.min(W/2,D):Math.min(W,D),w=Math.min(k.fw||1.1,R*.62);return (R-(k.grand?.34:0)-w/2)*A/n}if(k.plan==='t'){let deep=Math.min(1.3,D*.38),w=Math.min(k.fw||1.5,W*.34);return (D-deep+(W-w)/2)/(n-1)}return D/n}
const pitchOf=v=>{let g=goingOf(v);return g?Math.round(Math.atan(stairRise(v).r/g)*180/Math.PI):null}
// width and length for a height and an angle; without one the angle the design was drawn with
function stairSize(id,h,pitch,wide){
 let p={...products[id]},k=stairOf(p),five=x=>Math.min(500,Math.max(60,Math.round(x*20)*5)),q={...p,h},{n,r}=stairRise(q),g0=goingOf(p),g=pitch?r/Math.tan(pitch*Math.PI/180):g0;if(!g0)return [p.w,p.d]
 let W=(wide||p.w)/100,D=p.d/100,n0=stairRise(p).n;if(k.plan==='l'||k.plan==='lw'){let f=flatPart(k,p.w/100,D),c=k.plan==='lw'?3:1,s=(n-c)*g/((n0-c)*g0);return [five(f+(p.w/100-f)*s),five(f+(D-f)*s)]}
 if(k.plan==='u'||k.plan==='uw'){let gap=Math.min(k.gap??.12,W*.4),w=(W-gap)/2,c=k.plan==='uw'?6:1,deep=c===6?w:Math.min(1.1,Math.max(.6,w));return [five(W),five(deep+Math.max(1,Math.round((n-c)/2))*g)]}
 if(k.plan==='arc'){let A=(k.arc||90)*Math.PI/180,R=n*g/A+(k.fw||1.1)/2+(k.grand?.34:0);return A>2?[five(2*R),five(R)]:[five(R),five(R)]}if(k.plan==='t'){let s=g*(n-1)/(g0*(n0-1)),a=1.3;return [five(1.45+(p.w/100-1.45)*s),five(a+(D-a)*s)]}return [five(W),five(n*g)]
}
function seatStair(s,v){ // stays on the floor of the room; too long for it: turned, then made steeper
 let [hx,hz]=half90(s),c=(x,m)=>Math.max(-m,Math.min(m,x)),X=Math.max(0,v.w/2-hx),Z=Math.max(0,v.d/2-hz);s.x=c(s.x,X);s.z=c(s.z,Z);let sh=roomShape(v);if(sh.cut)[s.x,s.z]=sh.fit(s.x,s.z,Math.min(hx,v.w/2),Math.min(hz,v.d/2));s.x=Math.round(s.x*100)/100;s.z=Math.round(s.z*100)/100
}
document.addEventListener('input',e=>{let r=e.target;if(r.closest?.('.pitchRow'))r.style.setProperty('--p',(r.value-r.min)/((r.max-r.min)||1)*100+'%')})
const stairsHTML=()=>'<fieldset class="stairBox"><legend>บันได'+tipDot('steps')+'</legend><p class="stairHint">แตะแบบที่ชอบเพื่อเพิ่มลงในห้อง</p><div class="stairTypes" role="tablist" aria-label="ประเภทบ้าน"></div><div class="stairKinds"></div></fieldset>'
function addStair(id){
 let v=working,h=Math.min(500,Math.round(wallHigh(v)*100)),[w,d]=stairSize(id,h),s={uid:crypto.randomUUID(),id,w,d,h,opt:0,color:products[id].color,x:0,z:0,deg:0,auto:true},W=Math.floor(v.w*100),D=Math.floor(v.d*100),fits=(a,b)=>a<=W&&b<=D
 if(v.stairs.length>=4)return notify('ใส่บันไดได้สูงสุด 4 ตัวต่อห้อง')
 if(!fits(w,d)&&fits(d,w))s.deg=90;else if(!fits(w,d)){s.w=Math.min(w,W);s.d=Math.max(60,Math.min(d,D));s.auto=false;notify(stairOf({id}).plan==='spiral'?'ห้องเล็กกว่าบันได จึงย่อให้พอดี':'ห้องสั้นกว่าบันได ขั้นจึงแคบลง ลองบันไดเวียนหรือตัว U')}
 let [hx,hz]=half90(s),X=v.w/2-hx,Z=v.d/2-hz,free=(x,z)=>!v.stairs.some(q=>{let [a,b]=half90(q);return Math.abs(q.x-x)<a+hx-.01&&Math.abs(q.z-z)<b+hz-.01}),at=[[-X,-Z],[X,-Z],[-X,Z],[X,Z],[0,-Z],[0,0]].find(p=>free(...p))||[0,0];[s.x,s.z]=at;seatStair(s,v)
 v.stairs=[...v.stairs,s];stairSel=v.stairs.length-1;cutSel=-1;readPlan();openPane('extra');$('planMap').scrollIntoView({block:'center',behavior:'smooth'})
}
// the designs by kind of house. pick: the chosen one
let stairTab=1
function stairShelf(tabs,grid,pick=null,only=()=>true){
 if(pick!=null)stairTab=stairType(products[pick])
 let fill=()=>{tabs.innerHTML=stairTypes.map((n,i)=>!stairProps().some(p=>stairType(p)===i&&only(p))?'':'<button type="button" role="tab" data-type="'+i+'" aria-selected="'+(i===stairTab)+'">'+n+'</button>').join('');grid.innerHTML=stairProps().filter(p=>stairType(p)===stairTab&&only(p)).map(p=>'<button type="button" data-stair="'+p.id+'" aria-pressed="'+(p.id===pick)+'"><span>'+thumb({...p,qty:1})+'</span><b>'+p.kind+'</b></button>').join('')}
 tabs.onclick=e=>{let b=e.target.closest('[data-type]');if(!b)return;e.stopPropagation();stairTab=+b.dataset.type;let y=tabs.scrollLeft;fill();tabs.scrollLeft=y;tabs.querySelector('[aria-selected=true]').scrollIntoView({block:'nearest',inline:'nearest'})};fill()
}
function mountStairs(){
 let box=document.querySelector('.stairBox');if(!box)return;stairSel=working.stairs.length?0:-1
 stairShelf(box.querySelector('.stairTypes'),box.querySelector('.stairKinds'))
 let now=document.querySelector('.stairNow');box.onclick=now.onclick=e=>{let a=e.target.closest('[data-stair]'),b=e.target.closest('[data-st]'),c=e.target.closest('[data-pick]');if(a)return addStair(+a.dataset.stair);if(c){stairSel=+c.dataset.pick;readPlan();return redrawShape()}if(!b)return
  let s=working.stairs[stairSel],k=b.dataset.st;if(!s)return;if(k==='turn')s.deg=(s.deg+90)%360;if(k==='flip')s.opt=s.opt?0:1;if(k==='del'){working.stairs=working.stairs.filter(q=>q!==s);stairSel=working.stairs.length-1}else seatStair(s,working);readPlan();redrawShape()}
 now.oninput=e=>{let k=e.target.dataset.size,s=working.stairs[stairSel];if(!k||!s)return;e.stopPropagation();let q=Math.round(+e.target.value);if(k==='pitch'){[s.w,s.d]=stairSize(s.id,s.h,q,s.w);s.pitch=q;seatStair(s,working);readPlan();return redrawShape()}if(!(q>=60&&q<=500))return;s[k]=q;s.auto=false;seatStair(s,working);readPlan();redrawShape()}
}
function showStairs(){
 let box=document.querySelector('.stairBox');if(!box)return;let v=working,now=document.querySelector('.stairNow'),h=Math.min(500,Math.round(wallHigh(v)*100))
 for(let s of v.stairs){if(s.auto){s.h=h;[s.w,s.d]=stairSize(s.id,h,s.pitch,/^(l|lw|arc|t|spiral)$/.test(stairOf(s).plan||'')?0:s.w)}seatStair(s,v)}
 let s=v.stairs[stairSel],ico=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';now.hidden=!s;if(!s)return
 let html=(v.stairs.length>1?'<div class="stairTabs" role="group" aria-label="บันไดในห้องนี้">'+v.stairs.map((q,i)=>'<button type="button" data-pick="'+i+'" aria-pressed="'+(i===stairSel)+'">'+(i+1)+'. '+products[q.id].kind+'</button>').join('')+'</div>':'<b class="stairName">'+products[s.id].kind+'</b>')+
 '<div class="stairTools"><button type="button" data-st="turn">'+ico('M20 4v6h-6M20 10a8 8 0 1 0-1 7')+'หมุน 90°</button>'+(stairTurns(s)?'<button type="button" data-st="flip">'+ico('M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5')+'กลับด้าน</button>':'')+'<button type="button" data-st="del">'+ico('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5')+'เอาออก</button></div>'+
 '<div class="measures">'+[['w','กว้าง'],['d','ยาว']].map(([k,n])=>'<label>'+n+' (ซม.)<input type="number" data-size="'+k+'" min="60" max="500" step="5" inputmode="numeric" value="'+s[k]+'"></label>').join('')+'</div>'+(pitchOf(s)?'<label class="pitchRow"><span>ความชัน</span><input type="range" data-size="pitch" min="24" max="50" step="1" style="--p:'+(pitchOf(s)-24)/26*100+'%" value="'+pitchOf(s)+'" aria-label="ความชันบันได องศา"><output>'+pitchOf(s)+'°</output></label>':'')+'<small class="stairInfo">สูง '+(s.h/100).toLocaleString('th-TH')+' ม. · '+Math.max(3,Math.round(s.h/17.8))+' ขั้น ขั้นละ '+(s.h/Math.max(3,Math.round(s.h/17.8))).toFixed(1)+' ซม.</small>'
 if(now.last===html)return;now.last=html;let typing=now.contains(document.activeElement)&&document.activeElement.dataset.size;if(typing){let P=now.querySelector('.pitchRow output');if(P)P.textContent=pitchOf(s)+'°';if(typing==='pitch')for(let k of ['w','d'])now.querySelector('[data-size='+k+']').value=s[k];else if(now.querySelector('[data-size=pitch]'))now.querySelector('[data-size=pitch]').value=pitchOf(s);now.querySelector('.stairInfo')?.replaceWith(Object.assign(document.createElement('div'),{innerHTML:html}).querySelector('.stairInfo'));return}
 let keep=now.contains(document.activeElement)&&document.activeElement.dataset.st;now.innerHTML=html;if(keep)now.querySelector('[data-st="'+keep+'"]')?.focus({preventScroll:true})
}
// on the small plan: the steps and an arrow that points up
function stairMap(v,X,Z,k){return (v.stairs||[]).map((s,i)=>{let w=s.w/100*k,d=s.d/100*k,q=stairOf(s),n=Math.max(3,Math.round(s.h/17.8)),t='',f=s.opt?-1:1
 if(q.plan==='spiral'){let R=Math.min(w,d)/2;t='<circle r="'+R+'"/>';for(let j=0;j<n;j++){let a=j/n*5.5*f+Math.PI/2;t+='<path d="M0 0L'+(Math.cos(a)*R).toFixed(1)+' '+(Math.sin(a)*R).toFixed(1)+'"/>'}}
 else{t='<rect x="'+-w/2+'" y="'+-d/2+'" width="'+w+'" height="'+d+'"/>';if(!q.plan)for(let j=1;j<n;j++)t+='<path d="M'+-w/2+' '+(d/2-d*j/n).toFixed(1)+'h'+w+'"/>'
  if(q.plan==='arc'){t='';let A=(q.arc||90)*Math.PI/180,R=A>2?Math.min(w/2,d):Math.min(w,d),cx=A>2?0:-w/2,I=R*.6,P=(a,r)=>(f*(cx+Math.cos(a)*r)).toFixed(1)+' '+(d/2-Math.sin(a)*r).toFixed(1);t='<rect class="bare" x="'+-w/2+'" y="'+-d/2+'" width="'+w+'" height="'+d+'"/>';for(let j=0;j<=n;j++)t+='<path d="M'+P(A*j/n,I)+'L'+P(A*j/n,R)+'"/>';t+='<path d="M'+Array.from({length:19},(_,j)=>P(A*j/18,R)).join('L')+'L'+Array.from({length:19},(_,j)=>P(A*(1-j/18),I)).join('L')+'Z"/>'}if(q.plan==='t')t+='<path d="M'+-w*.145+' '+d/2+'V'+(-d/2+d*.36)+'H'+-w/2+'M'+w*.145+' '+d/2+'V'+(-d/2+d*.36)+'H'+w/2+'"/>'
  if(q.plan==='l'||q.plan==='lw'){let e=q.fw?flatPart(q,s.w/100,s.d/100)*k:Math.min(w,d)*.33,x=f*(w/2-e);t+='<path d="M'+x+' '+d/2+'V'+(-d/2+e)+'H'+-f*w/2+'"/>'}if(q.plan==='u'||q.plan==='uw')t+='<path d="M0 '+d/2+'V'+(-d/2+w/2)+'"/>'
  t+='<path class="up" d="'+(q.plan==='arc'?'M'+f*(w/2-(q.arc===180?w*.1:w*.2))+' '+(d/2-4)+'v-14':q.plan==='t'?'M0 '+(d/2-6)+'V'+(-d/2+d*.4):q.plan==='l'||q.plan==='lw'?'M'+f*(w/2-Math.min(w,d)*.165)+' '+(d/2-6)+'V'+(-d/2+Math.min(w,d)*.165)+'H'+(-f*(w/2-9)):q.plan==='u'||q.plan==='uw'?'M'+f*w/4+' '+(d/2-6)+'V'+(-d/2+w/4)+'H'+-f*w/4+'V'+(d/2-9):'M0 '+(d/2-6)+'V'+(-d/2+9))+'"/>'}
 return '<g class="st'+(i===stairSel?' on':'')+'" data-stair-at="'+i+'" transform="translate('+X(s.x)+' '+Z(s.z)+') rotate('+-s.deg+')">'+t+'</g>'}).join('')}
// in the model while the room is being built
function drawStairs(scene,v){
 let sig=JSON.stringify(v.stairs);if(scene.userData.stairSig===sig)return;scene.userData.stairSig=sig;scene.userData.stairs?.removeFromParent();let g=scene.userData.stairs=new T.Group();g.userData.beam=true
 for(let s of v.stairs){let u=stairUnit({...products[s.id],...s});u.position.set(s.x,.002,s.z);u.rotation.y=s.deg*Math.PI/180;g.add(u)}
 scene.add(g);scene.backdrop=null
}
// saved with the things of the room
function keepStairs(v,list){
 let k=layoutKey(v),data=readLayout(k),ids=new Set(list.map(s=>s.uid));for(let [uid,r] of Object.entries(data))if(r?.v&&products[r.v.id]?.stairs&&!ids.has(uid))delete data[uid]
 for(let {uid,id,w,d,h,opt,color,x,z,deg} of list)data[uid]={...data[uid],added:true,removed:undefined,v:{...products[id],...data[uid]?.v,w,d,h,opt,color,qty:1},x,z,y:0,deg};persist(k,data)
}
