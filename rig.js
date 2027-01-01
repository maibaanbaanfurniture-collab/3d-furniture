// The skeleton between the joints. The files of the people (tools/people/rig.py) know more bones than the pose solver: a shoulder
// turns in three steps, elbow, knee, hip, waist and wrist in two, the twist of an arm is spread over its length, and every finger
// has three joints. These bones follow the ones that are posed on their own, whenever their place in the room is worked out, so
// nobody has to think of them. The order is the one in the files.
const rigParts=['sh','sm','ar','el','ft','wr','hp','kn'],rigOwn={sp:'spine',sh:'spine',sm:'arm',ar:'arm',el:'fore',ft:'fore',wr:'hand',hp:'thigh',kn:'calf',f:'hand'}
const fingerNames=[1,2,3,4,5].flatMap(f=>[1,2,3].map(k=>'f'+f+k)),rigExtra=['sp',...['-1','1'].flatMap(s=>[...rigParts,...fingerNames].map(p=>p+s))]
// joints of the left hand from the wrist, the axes they turn about and how thick the fingers are, in metres at a height of 1.75
const handRigs={"man":{"J":[[[-0.0012,-0.0258,0.0241],[-0.0233,-0.0397,0.0392],[-0.0396,-0.0714,0.0498],[-0.0478,-0.0989,0.0467]],[[0.0035,-0.0948,0.0302],[-0.0006,-0.121,0.0348],[-0.0111,-0.142,0.0373],[-0.0278,-0.1637,0.0399]],[[0.0078,-0.0952,0.0052],[0.0003,-0.1293,0.003],[-0.0153,-0.1529,0.0034],[-0.035,-0.1716,0.0032]],[[0.0077,-0.0905,-0.0138],[-0.0009,-0.1194,-0.0195],[-0.0173,-0.1384,-0.0214],[-0.039,-0.1534,-0.0242]],[[0.0024,-0.0821,-0.0322],[-0.0049,-0.1022,-0.0374],[-0.0162,-0.1129,-0.0391],[-0.0324,-0.1241,-0.0403]]],"A":[[[0.575,-0.817,-0.055],[0.656,-0.301,0.692],[0.656,-0.301,0.692]],[[0.059,-0.176,-0.983],[0.059,-0.176,-0.983],[0.059,-0.176,-0.983]],[[-0.045,0.069,-0.997],[-0.045,0.069,-0.997],[-0.045,0.069,-0.997]],[[-0.013,0.203,-0.979],[-0.013,0.203,-0.979],[-0.013,0.203,-0.979]],[[-0.119,0.304,-0.945],[-0.119,0.304,-0.945],[-0.119,0.304,-0.945]]],"r":[[0.0193,0.0117,0.009],[0.0128,0.0125,0.0067],[0.0146,0.0123,0.0068],[0.0134,0.0113,0.0061],[0.0103,0.008,0.0051]]},"woman":{"J":[[[0.0012,-0.0247,0.0189],[-0.0159,-0.0392,0.0309],[-0.0267,-0.0695,0.0385],[-0.0314,-0.095,0.035]],[[0.0105,-0.0876,0.0215],[0.0093,-0.112,0.0243],[0.0023,-0.1319,0.0257],[-0.0098,-0.1528,0.027]],[[0.014,-0.0868,0.0009],[0.0105,-0.1182,-0.0021],[-0.0006,-0.1407,-0.0026],[-0.0154,-0.1588,-0.0034]],[[0.0134,-0.0816,-0.0146],[0.0085,-0.1083,-0.0202],[-0.0035,-0.1265,-0.0224],[-0.0203,-0.1413,-0.0252]],[[0.0082,-0.0735,-0.0294],[0.0038,-0.0921,-0.0344],[-0.0047,-0.1025,-0.0361],[-0.0173,-0.1135,-0.0374]]],"A":[[[0.636,-0.766,-0.094],[0.682,-0.279,0.676],[0.682,-0.279,0.676]],[[0.065,-0.128,-0.99],[0.065,-0.128,-0.99],[0.065,-0.128,-0.99]],[[-0.057,0.108,-0.992],[-0.057,0.108,-0.992],[-0.057,0.108,-0.992]],[[-0.035,0.244,-0.969],[-0.035,0.244,-0.969],[-0.035,0.244,-0.969]],[[-0.148,0.335,-0.93],[-0.148,0.335,-0.93],[-0.148,0.335,-0.93]]],"r":[[0.0159,0.0097,0.0074],[0.0105,0.0103,0.0056],[0.0121,0.0102,0.0056],[0.011,0.0093,0.005],[0.0085,0.0066,0.0042]]},"kid":{"J":[[[0.0023,-0.0293,0.0282],[-0.0223,-0.0489,0.0462],[-0.0375,-0.0863,0.0573],[-0.0437,-0.1171,0.0516]],[[0.0173,-0.1028,0.0312],[0.016,-0.1319,0.0351],[0.0062,-0.1564,0.0369],[-0.0109,-0.1827,0.0387]],[[0.0222,-0.1011,-0.0],[0.0178,-0.1388,-0.0049],[0.0021,-0.1669,-0.006],[-0.0191,-0.1903,-0.0074]],[[0.0213,-0.0949,-0.0233],[0.0147,-0.1271,-0.0322],[-0.0024,-0.1502,-0.0358],[-0.0267,-0.17,-0.0402]],[[0.0136,-0.0858,-0.0456],[0.0074,-0.1084,-0.0534],[-0.0048,-0.1217,-0.0561],[-0.0229,-0.1364,-0.0582]]],"A":[[[0.678,-0.728,-0.102],[0.698,-0.246,0.672],[0.698,-0.246,0.672]],[[0.07,-0.114,-0.991],[0.07,-0.114,-0.991],[0.07,-0.114,-0.991]],[[-0.066,0.115,-0.991],[-0.066,0.115,-0.991],[-0.066,0.115,-0.991]],[[-0.051,0.251,-0.967],[-0.051,0.251,-0.967],[-0.051,0.251,-0.967]],[[-0.169,0.335,-0.927],[-0.169,0.335,-0.927],[-0.169,0.335,-0.927]]],"r":[[0.0238,0.0144,0.0111],[0.0157,0.0154,0.0083],[0.018,0.0152,0.0083],[0.0165,0.0139,0.0075],[0.0127,0.0099,0.0063]]}}
// for every bone in a file the posed bone it goes with
const rigMain=K=>{let base=Object.keys(K.layout).filter(n=>!K.stiff||n!=='head');return [...base,...rigExtra.map(n=>{let s=n.endsWith('-1')?'-1':n==='sp'?'':'1',p=n.slice(0,n.length-s.length);return p==='sp'?'spine':rigOwn[p[0]==='f'&&p!=='ft'?'f':p]+(s||'')})]}
// the posed bone that moves a point the most: index into the layout's names
function ownBones(P,K){
 if(P.own)return P.own;let main=rigMain(K),names=Object.keys(K.layout),to=main.map(n=>names.indexOf(n)),i4=P.g.attributes.skinIndex,w=P.g.attributes.skinWeight,out=new Uint8Array(i4.count),sum=new Float32Array(names.length)
 for(let i=0;i<out.length;i++){sum.fill(0);let b=0;for(let j=0;j<4;j++){let k=to[i4.getComponent(i,j)];sum[k]+=w.getComponent(i,j);if(sum[k]>sum[b])b=k}out[i]=b}
 return P.own=out
}
// How far the upper arm is turned about itself, in radians. Real shoulders allow about a quarter turn either way; more wrings the sleeve
const twistV=new T.Vector3(),twistQ=new T.Quaternion()
function armTwist(K,s,q){let a=K.layout['arm'+s][1],b=K.layout['fore'+s][1];twistOf(q,twistV.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),twistQ);return 2*Math.acos(Math.min(1,Math.abs(twistQ.w)))}
const strain=t=>t<1.1?0:(t-1.1)*1.2+(t>1.65?(t-1.65)*6:0)
const rigQ=new T.Quaternion(),rigI=new T.Quaternion()
// the part of a turn that goes round the axis a
function twistOf(q,a,out){let d=q.x*a.x+q.y*a.y+q.z*a.z,l=Math.hypot(d,q.w);if(l<1e-6)return out.identity();if(q.w<0)l=-l;return out.set(a.x*d/l,a.y*d/l,a.z*d/l,q.w/l)}
function rigBones(K,who,bones){
 let list=Object.entries(bones).filter(([n])=>!K.stiff||n!=='head').map(q=>q[1]),C={},fingers={};for(let n in K.layout)C[n]=new T.Vector3(...K.layout[n][1]).divideScalar(100)
 // a bone at the place of the joint b, hanging on parent, whose turn is worked out from the joint's
 let add=(parent,b,turn)=>{let o=new T.Bone();o.position.copy(b.position);let plain=o.updateMatrix;o.updateMatrix=function(){turn(b.quaternion,o.quaternion);plain.call(o)};parent.add(o);list.push(o);return o},part=k=>(q,o)=>{rigQ.copy(q);o.copy(rigI).slerp(rigQ,k)}
 add(bones.hip,bones.spine,part(.5))
 for(let s of ['-1','1']){
  let ax=(a,b)=>C[b+s].clone().sub(C[a+s]).normalize(),up=ax('arm','fore'),lo=ax('fore','hand'),t=new T.Quaternion(),swing=(q,u,o)=>o.copy(q).multiply(twistOf(q,u,t).invert())
  for(let k of [1/3,2/3,1])add(bones.spine,bones['arm'+s],(q,o)=>{swing(q,up,rigQ);k===1?o.copy(rigQ):o.copy(rigI).slerp(rigQ,k)})
  add(bones['arm'+s],bones['fore'+s],part(.5));add(bones['fore'+s],bones['fore'+s],(q,o)=>twistOf(bones['hand'+s].quaternion,lo,o)).position.set(0,0,0)
  add(bones['fore'+s],bones['hand'+s],(q,o)=>{swing(q,lo,rigQ);o.copy(rigI).slerp(rigQ,.5).multiply(t.invert())})
  add(bones.hip,bones['thigh'+s],part(.5));add(bones['thigh'+s],bones['calf'+s],part(.5))
  let R=handRigs[who],m=s==='1'?1:-1;fingers[s]=R.J.map((j,f)=>{let up=bones['hand'+s],from=[0,0,0];return [0,1,2].map(k=>{let o=new T.Bone();o.position.set((j[k][0]-from[0])*m,j[k][1]-from[1],j[k][2]-from[2]);o.axis=new T.Vector3(R.A[f][k][0],R.A[f][k][1]*m,R.A[f][k][2]*m);from=j[k];up.add(o);up=o;list.push(o);return o})})
 }
 return {list,fingers}
}
// ---- how a hand closes. Angles are what every joint bends on top of its loose, natural curl: [thumb, index ... little] x 3
const fingerLeast=[[-.25,-.2,-.2],...Array(4).fill([-.30,-.36,-.20])],fingerMost=[[.95,.75,.8],...Array(4).fill([1.12,1.42,.95])]
const handShapes={loose:Array(5).fill([0,0,0]),point:[[.42,.35,.35],[-.12,-.24,-.14],[.75,1.05,.6],[.8,1.05,.6],[.8,1.0,.6]],type:[[.05,.1,.1],[.10,.22,.10],[.08,.24,.10],[.10,.22,.10],[.12,.20,.10]],flat:[[-.1,-.1,-.1],...Array(4).fill([-.22,-.32,-.18])]}
// where joints and tip of a finger of the left hand are when it is bent like that
function fingerAt(who,f,a){let R=handRigs[who],j=R.J[f].map(p=>new T.Vector3(...p)),q=new T.Quaternion(),r=new T.Quaternion(),out=[j[0].clone()];for(let k=0;k<3;k++){q.multiply(r.setFromAxisAngle(new T.Vector3(...R.A[f][k]),a[k]));out.push(j[k+1].clone().sub(j[k]).applyQuaternion(q).add(out[k]))}return out}
const palmWays={}
// the hand's own directions in the left hand of the drawing: f to the finger tips, t to the thumb, n out of the palm
function palmWay(who){return palmWays[who]??=(()=>{let L=people[who].layout,f=new T.Vector3(...L.hand1[1]).sub(new T.Vector3(...L.fore1[1])).normalize(),t=new T.Vector3(0,0,1);t.addScaledVector(f,-t.dot(f)).normalize();return {f,t,n:new T.Vector3().crossVectors(t,f).negate()}})()}
const gripsKept=new Map()
// closes the fingers round a bar of radius r that crosses the palm at f along the hand, n in front of it; only: how many fingers go round
function closeRound(who,r,f,n,only=4,axis=[0,0,1],up=0){
 let key=[who,Math.round(r*1000),Math.round(f*500),Math.round(n*1000),only,...axis.map(v=>Math.round(v*12)),Math.round(up*200)].join();if(gripsKept.has(key))return gripsKept.get(key)
 let W=palmWay(who),R=handRigs[who],c=new T.Vector3().addScaledVector(W.f,f).addScaledVector(W.n,n).addScaledVector(W.t,up),d=new T.Vector3().addScaledVector(W.f,axis[0]).addScaledVector(W.n,axis[1]).addScaledVector(W.t,axis[2]).normalize(),v=new T.Vector3(),off=p=>{v.copy(p).sub(c);return v.addScaledVector(d,-v.dot(d)).length()-r},out=[]
 for(let i=0;i<5;i++){
  let a=[...fingerLeast[i]],fat=k=>Math.min(R.r[i][k],[.0095,.0082,.0072][k]*(who==='kid'?1.15:1))*(i?1:1.12),hits=k=>{let p=fingerAt(who,i,a),worst=9;for(let q=k;q<3;q++)for(let u=.15;u<=1;u+=.17)worst=Math.min(worst,off(gripV.lerpVectors(p[q],p[q+1],u))-fat(q));return worst}
  if(i>only){out.push(handShapes.loose[i].map((_,k)=>[.80,1.10,.65][k]));continue}
  if(!i){// the thumb swings across, then lays its tip on
   for(;a[0]<fingerMost[0][0]&&hits(0)>0;)a[0]+=.03;for(let k of [1,2])for(;a[k]<fingerMost[0][k]*.8&&hits(k)>0;)a[k]+=.04}
  else for(let k=0;k<3;k++){// a joint bends until its own part or what follows touches; the last ones wrap further round
   let was=hits(k);for(;a[k]<fingerMost[i][k];){a[k]+=.035;let now=hits(k);if(now<0&&now<was-1e-4){a[k]-=.035;break}was=now}}
  out.push(a)}
 gripsKept.set(key,out);return out
}
const gripV=new T.Vector3()
// bends the fingers of one side towards a shape, w how far; null lets them hang loose
function setFingers(fingers,s,shape,w=1){let F=fingers[s];for(let i=0;i<5;i++)for(let k=0;k<3;k++)F[i][k].quaternion.setFromAxisAngle(F[i][k].axis,shape?shape[i][k]*w:0)}
