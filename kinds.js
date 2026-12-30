// The designs of the functions: ten shapes in five finishes for every function, fifty of each. A function keeps its design
// as n = 10 + shape × 5 + finish; numbers below 10 are the first designs of the shop and are drawn in parts.js.
// Prices are the shop's own estimates: [name, price on top of the plain one, width it takes in cm]
const fxTone=[['ดำด้าน','#26231f'],['ทองเหลือง','#b08d57'],['สเตนเลส','#c9c7c2'],['โรสโกลด์','#b8735a'],['ขาว','#f4f2ec']]
const fxDesigns={
 drawer:{f:fxTone,s:[['หน้าเรียบ มือจับเส้น',0],['หน้าเรียบ ปุ่มกลม',0],['หน้าเรียบ ขอบจับด้านบน',60],['กรอบเชคเกอร์ ปุ่มกลม',250],['กรอบเชคเกอร์ มือจับถ้วย',290],['เซาะร่องตั้ง มือจับยาว',240],['ลอนกลม มือจับยาว',390],['เซาะร่องนอน มือจับเส้น',220],['มุมโค้ง มือจับครึ่งวงกลม',260],['ระแนง มือจับห่วง',350]]},
 door:{f:fxTone,s:[['หน้าเรียบ มือจับยาว',0],['หน้าเรียบ ปุ่มกลม',0],['กรอบเชคเกอร์ ปุ่มกลม',290],['กรอบเชคเกอร์ มือจับเส้น',320],['เซาะร่องตั้ง',280],['ลอนกลม',450],['กระจกใสกรอบไม้',520],['กระจกลอน',620],['หวายสาน',560],['บานเกล็ด',480]]},
 led:{f:[['2200K อำพัน','#ffb65c'],['3000K วอร์ม','#ffd49a'],['4000K นวล','#fff0d6'],['6500K ขาว','#e6f1ff'],['เปลี่ยนสีได้','#c9a4ff']],s:[['เส้นบางฝังผิว',0],['รางแบน',60],['รางโค้งมน',90],['รางเข้ามุม 45°',120],['ท่อกลม',220],['ไฟจุดเรียงแถว',90],['ดาวน์ไลท์กลม',360],['แท่งพร้อมเซนเซอร์',290],['เส้นคู่',180],['รางลึกกันแสบตา',240]]},
 plug:{f:[['ขาว','#f4f2ec'],['ดำ','#2a2826'],['เทา','#8d8f90'],['แชมเปญ','#c3a878'],['ลายไม้','#a9764a']],s:[['เต้ารับเดี่ยว',0,8.6],['เต้ารับเดี่ยวทรงกลม',60,8.6],['เต้ารับคู่',140,14.6],['เต้ารับคู่ + USB',440,14.6],['เต้ารับเดี่ยว + USB-C',420,8.6],['เต้ารับสามช่อง',290,20.6],['USB 4 ช่อง',640,8.6],['เต้ารับ + สวิตช์',180,14.6],['ปลั๊กป๊อปอัปทรงกลม',990,9],['เต้ารับ + LAN + HDMI',760,20.6]]},
 wheel:{f:[['ดำ','#26231f'],['เทา','#8b8d8f'],['ขาว','#eeece6'],['ส้ม','#e8632a'],['ไม้','#a9764a']],s:[['ล้อเดี่ยว',0],['ล้อคู่',40],['ล้อลูกบอล',90],['ล้อมีเบรก',60],['ล้อใส PU',130],['ล้อซี่ลวดวินเทจ',260],['ล้อหน้ากว้าง',80],['ล้อซ่อนในกระโปรง',150],['ล้ออุตสาหกรรม',190],['ล้อตายแนวตรง',20]]},
 shelf:{f:fxTone,s:[['แขนรับตัว L',0],['แขนสามเหลี่ยม',80],['ชั้นลอยซ่อนแขน',190],['มีขอบกันตก',220],['แขนท่อเหล็ก',240],['มุมโค้งมน',160],['ราวกันตกโลหะ',280],['กล่องเปิดหน้า',420],['แผ่นหนา 4 ซม.',260],['มีราวแขวนใต้ชั้น',310]]},
 rail:{f:fxTone,s:[['ท่อกลม',0],['ท่อเหลี่ยม',40],['ท่อแบน',60],['ราวคู่',190],['ราวพร้อมตะขอ',220],['ราวไม้ ขาโลหะ',140],['ฐานกลมใหญ่',90],['ปลายโค้งเข้าผนัง',120],['ราวพร้อมห่วงแขวน',210],['ราวแขวนสายหนัง',260]]},
 hook:{f:fxTone,s:[['หมุดกลม',0,4],['ตะขอเดี่ยว',20,4],['ตะขอคู่',60,5],['ตะขอเหลี่ยม',40,4],['ปุ่มแขวนใหญ่',70,6],['ตะขอพับเก็บ',120,4],['แผงไม้ 3 ตะขอ',190,30],['แผงไม้ 5 ตะขอ',270,46],['ปุ่มไม้',50,5],['ตะขอห่วง',60,5]]},
 grip:{f:fxTone,s:[['ปุ่มกลม',0],['ปุ่มเหลี่ยม',20],['มือจับโค้ง',50],['มือจับเหลี่ยม',30],['มือจับยาว 32 ซม.',120],['มือจับถ้วย',60],['มือจับห่วง',80],['ครึ่งวงกลม',90],['หูหนัง',110],['มือจับขอบบาง',50]]},
 mirror:{f:[['กรอบดำ','#26231f'],['กรอบทอง','#b08d57'],['กรอบเงิน','#c9c7c2'],['กรอบไม้',''],['กรอบขาว','#f4f2ec']],s:[['เหลี่ยมกรอบบาง',0],['ไร้กรอบ',-60],['มุมโค้ง',90],['โค้งบน',160],['วงรี',190],['แปดเหลี่ยม',170],['กรอบหนา',180],['แบ่งช่องหน้าต่าง',260],['มีไฟรอบ',690],['มีชั้นวางเล็ก',240]]},
 lamp:{f:fxTone,s:[['กรวยคอโค้ง',0],['โดมกลม',60],['ทรงกระบอก',40],['ลูกแก้ว',190],['แขนพับ 2 ข้อ',290],['แท่ง LED',220],['คอตรง',30],['โคมผ้า',180],['ส่องขึ้น-ลง',260],['แผ่นกลม',150]]},
 charger:{f:[['ดำ','#2b2927'],['ขาว','#f1efe9'],['เทา','#9a9c9d'],['ไม้โอ๊ค','#c69867'],['วอลนัท','#6b4327']],s:[['กลมบาง',0],['เหลี่ยมมน',40],['แท่นตั้งเอียง',290],['คู่ 2 เครื่อง',490],['3 in 1',990],['ฝังเรียบกับผิว',180],['ผิวผ้า',90],['ผิวหนัง',150],['วงแหวนไฟ',220],['ถาดวงรี',260]]},
 grommet:{f:fxTone,s:[['วงกลม',0],['วงกลม มีแปรง',40],['วงกลม ฝาปิดครึ่ง',30],['เหลี่ยม',30],['เหลี่ยมผืนผ้า',50],['ฝาพับยาว',190],['วงรี',60],['แปรงยาว',120],['วงกลมใหญ่ 8 ซม.',40],['ช่องคู่',70]]},
 lock:{f:fxTone,s:[['กุญแจกลม',0],['กุญแจเหลี่ยม',30],['รหัส 3 หลัก',240],['ปุ่มกดรหัส',990],['สแกนนิ้ว',1490],['กลอนเลื่อน',-60],['สายยูคล้องกุญแจ',-30],['ลูกบิดกุญแจ',180],['คีย์การ์ด',890],['กลอนหมุน',40]]}
}
const fxAt=a=>a.n>=10&&a.n<60?{s:Math.floor((a.n-10)/5),f:(a.n-10)%5}:null,fxWords=(t,n)=>{let q=fxAt({n});return q?fxDesigns[t].s[q.s][0]+' · '+fxDesigns[t].f[q.f][0]:fxTypes[t].n?.[n||0]||'แบบเดิม'}
const fxFinishAdd={drawer:[0,40,30,70,20],door:[0,40,30,70,20]},fxExtra=a=>{let q=fxAt(a);return q?fxDesigns[a.t].s[q.s][1]+(fxFinishAdd[a.t]||[0,30,20,50,0])[q.f]:0}
// width on the surface in cm
const fxSpan=a=>{let q=fxAt(a),w=q&&fxDesigns[a.t].s[q.s][2];return w||(a.t==='plug'?a.n?14.6:8.6:a.t==='hook'&&a.n&&!q?40:a.t==='grip'&&q?.s===4?32:7)}
const fxSwing=a=>fxAt(a)?!!a.s:!!a.n // a door hinged on its right
// ---- drawing. add(group, geometry, material, x, y, z, shadow)
const fxMetalOf=i=>i===4?partMat(fxTone[4][1],'plain',0):partMat(fxTone[i][1],'metal',0)
function fxTools(add,key){
 let R=(p,id,m,list,x=0,y=0,z=0)=>add(p,cached('fk'+key+id,()=>bars(list)),m,x,y,z),L=(p,id,m,pts,x=0,y=0,z=0,n=26)=>add(p,cached('fk-l'+id+pts.join('_')+n,()=>{let g=new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),n);g.rotateX(Math.PI/2);return g}),m,x,y,z)
 let tube=(p,m,pts,r,round=true)=>add(p,cached('fk-t'+pts.join('_')+r+round,()=>{let v=pts.map(q=>new T.Vector3(...q)),c;if(round)c=new T.CatmullRomCurve3(v);else{c=new T.CurvePath();for(let i=1;i<v.length;i++)c.add(new T.LineCurve3(v[i-1],v[i]))}return new T.TubeGeometry(c,round?26:v.length*6,r,10)}),m)
 // a flat shape cut from a board: outline [x,y], holes, depth
 let cut=(p,id,m,draw,depth,z=0,hole=null,bevel=0)=>add(p,cached('fk-c'+key+id,()=>{let s=new T.Shape();draw(s);if(hole){let h=new T.Path();hole(h);s.holes.push(h)}return new T.ExtrudeGeometry(s,{depth:depth-bevel*2,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:22})}),m,0,0,z+bevel)
 let rr=(w,h,r,cy=0)=>s=>{let x=w/2,a=cy-h/2,b=cy+h/2;r=Math.min(r,x,h/2);s.moveTo(-x+r,a);s.lineTo(x-r,a);s.absarc(x-r,a+r,r,-Math.PI/2,0);s.lineTo(x,b-r);s.absarc(x-r,b-r,r,0,Math.PI/2);s.lineTo(-x+r,b);s.absarc(-x+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-x,a+r);s.absarc(-x+r,a+r,r,Math.PI,Math.PI*1.5)}
 let ring=(p,m,R1,r,x,y,z,arc=Math.PI*2,rz=0)=>{let q=add(p,cached('fk-r'+[R1,r,arc].join(),()=>new T.TorusGeometry(R1,r,10,32,arc)),m,x,y,z);q.rotation.z=rz;return q}
 let ball=(p,m,r,x,y,z)=>add(p,cached('fk-b'+r,()=>new T.SphereGeometry(r,24,18)),m,x,y,z)
 // handles, lying; tall turns them upright
 let pull=(p,kind,m,x,y,z,tall,wide=.3)=>{let g=new T.Group();g.position.set(x,y,z);if(tall)g.rotation.z=Math.PI/2;p.add(g);let l=Math.min(.16,wide*.45)
  if(kind==='knob')L(g,'kn',m,[[0,0],[.007,0],[.007,.012],[.015,.017],[.0155,.024],[.012,.028],[0,.029]])
  if(kind==='square')R(g,'sq',m,[[0,0,.007,.012,.012,.014,.001],[0,0,.020,.030,.030,.012,.002]])
  if(kind==='bow')tube(g,m,[[-l/2,0,0],[-l/2+.004,0,.016],[-l/4,0,.028],[0,0,.032],[l/4,0,.028],[l/2-.004,0,.016],[l/2,0,0]],.0055)
  if(kind==='bar')R(g,'ba'+l,m,[[0,0,.027,l,.012,.010,.002],[l/2-.010,0,.012,.010,.012,.022,.001],[-l/2+.010,0,.012,.010,.012,.022,.001]])
  if(kind==='long'){let w=Math.min(.32,wide*.72);tube(g,m,[[-w/2,0,.028],[w/2,0,.028]],.0065,false);for(let s of [-1,1])L(g,'lp',m,[[0,0],[.008,0],[.008,.003],[.005,.004],[.005,.028],[0,.028]],s*w*.38,0,0,14)}
  if(kind==='cup'){let q=add(g,cached('fk-cup',()=>new T.SphereGeometry(.045,24,12,0,Math.PI*2,0,Math.PI/2)),m,0,-.008,0);q.scale.set(1,.62,.58);if(tall)q.rotation.z=-Math.PI/2}
  if(kind==='ring'){L(g,'rb',m,[[0,0],[.013,0],[.013,.005],[.006,.008],[.006,.014],[0,.014]]);let q=ring(g,m,.022,.0035,0,-.022,.013);if(tall){q.position.set(-.022,0,.013)}}
  if(kind==='half'){cut(g,'hf',m,s=>{s.moveTo(-.045,0);s.absarc(0,0,.045,Math.PI,0,true);s.lineTo(-.045,0)},.012,.012,null,.002);R(g,'hl',m,[[0,.018,.006,.03,.012,.012,.001]])}
  if(kind==='leather'){let c=partMat(fxTone.findIndex(q=>q[1]===m.userData?.tone)>=0?'#7a4a2c':'#7a4a2c','leather',0);R(g,'le',c,[[0,0,.020,.12,.024,.004,.001],[-.052,0,.009,.018,.024,.018,.002],[.052,0,.009,.018,.024,.018,.002]]);for(let s of [-1,1])L(g,'ls',m,[[0,0],[.007,0],[.007,.002],[0,.003]],s*.052,0,.022,16)}
  if(kind==='edge'){let w=Math.min(.24,wide*.6);R(g,'ed'+w,m,[[0,0,.0015,w,.026,.003,.0005],[0,tall?-.012:.012,.011,w,.003,.020,.001]])}
  return g}
 return {R,L,tube,cut,rr,ring,ball,pull}
}
// the front of a drawer or a door. Middle at (0, H/2), its back at z
function fxFront(p,style,W,H,z,wood,add,K,t=.018){
 let f=Math.min(.055,W*.18,H*.26),rails=(r=f)=>[[-(W-r)/2,H/2,z+t/2,r,H,t,.002],[(W-r)/2,H/2,z+t/2,r,H,t,.002],[0,r/2,z+t/2,W-2*r,r,t,.002],[0,H-r/2,z+t/2,W-2*r,r,t,.002]],back=(d=t*.5)=>[0,H/2,z+d/2,W-.004,H-.004,d,0],id=style+[W,H,z,t].map(q=>q.toFixed(4)).join()
 if(style==='flat')return K.R(p,id,wood,[[0,H/2,z+t/2,W,H,t,.004]])
 if(style==='round')return K.cut(p,id,wood,K.rr(W,H,Math.min(.024,H*.2),H/2),t,z,null,.002)
 if(style==='frame')return K.R(p,id,wood,[back(),...rails()])
 if(style==='groove'||style==='flute'||style==='slat'){let e=style==='groove'?.085:style==='flute'?.026:.030,n=Math.max(2,Math.round(W/e));e=W/n;return K.R(p,id,wood,[back(t*.45),...Array.from({length:n},(_,i)=>[-W/2+e*(i+.5),H/2,z+t*(style==='slat'?.66:.5)+(style==='flute'?.001:0),style==='slat'?e*.62:e-.003,H,style==='slat'?t*.68:t,style==='flute'?.009:.0015])])}
 if(style==='lines'){let n=Math.max(2,Math.round(H/.06)),e=H/n;return K.R(p,id,wood,[back(),...Array.from({length:n},(_,i)=>[0,e*(i+.5),z+t/2,W,e-.004,t,.0015])])}
 if(style==='louvre'){let n=Math.max(3,Math.round((H-2*f)/.036)),e=(H-2*f)/n;return K.R(p,id,wood,[back(.004),...rails(),...Array.from({length:n},(_,i)=>[0,f+e*(i+.42),z+.009,W-2*f,e*.72,.007,.002])])}
 K.R(p,id,wood,rails());let w=W-2*f,h=H-2*f
 if(style==='cane')K.R(p,'cane'+id,partMat('#d9bd8f','cane',0),[[0,H/2,z+t*.4,w+.004,h+.004,.004,0]])
 else{let q=K.R(p,'pane'+id,clearGlass(),[[0,H/2,z+t*.45,w+.004,h+.004,.004,0]]);q.castShadow=false;if(style==='reed'){let n=Math.round(w/.014),e=w/n;q=K.R(p,'reed'+id,fxReed(),Array.from({length:n},(_,i)=>[-w/2+e*(i+.5),H/2,z+t*.45,e*.94,h,.008,.0035]));q.castShadow=false}}
}
let reedMat;const fxReed=()=>reedMat??=new T.MeshStandardMaterial({color:'#dbe6e4',transparent:true,opacity:.62,roughness:.22,side:T.DoubleSide,...(shine()?{envMap:shine(),envMapIntensity:.7}:{})})
const drawerLook=[['flat','bar'],['flat','knob'],['flat','edge'],['frame','knob'],['frame','cup'],['groove','long'],['flute','long'],['lines','bar'],['round','half'],['slat','ring']],doorLook=[['flat','long'],['flat','knob'],['frame','knob'],['frame','bar'],['groove','long'],['flute','long'],['glass','bar'],['reed','bar'],['cane','knob'],['louvre','ring']]
const fxGrips=['knob','square','bow','bar','long','cup','ring','half','leather','edge']
// everything but drawers and doors, which are built in parts.js around their front. W,H,Q in metres
function fxDraw(a,v,u,{g,add,wood,W,H,Q,lit,own}){
 let {s,f}=fxAt(a),K=fxTools(add,a.t+[a.w,a.h,a.d,s].join()+'.'),{R,L,tube,cut,rr,ring,ball}=K,met=own||(fxDesigns[a.t].f===fxTone?fxMetalOf(f):null),col=fxDesigns[a.t].f[f][1],plain=c=>partMat(c,'plain',0),dark=plain('#231a14'),steel=partMat('#c9c7c2','metal',0)
 let glow=(x,y,z,w,h,to=g,tone=f)=>{let q=add(to,viewPlane,ledHalo(tone),x,y,z,false);q.scale.set(w,h,1);q.userData.beam=true;q.renderOrder=4;q.visible=lit;return q}
 let lights=(tone,bulbs,halos,long)=>{u.light=on=>{for(let b of bulbs)b.material=ledMat(tone,on);for(let h of halos)h.visible=on};u.long=long;for(let b of bulbs)b.castShadow=false}
 if(a.t==='grip'){let q=new T.Group();if(a.r)q.rotation.z=Math.PI/2;g.add(q);K.pull(q,fxGrips[s],met,0,0,0,true,s===4?.45:.36)}
 if(a.t==='led'){
  let q=new T.Group(),tone=[3,0,1,2,4][f],shell=partMat(s===9?'#26231f':'#c9c7c2','metal',0),on=ledMat(tone,lit),b=[],h=[];if(a.r)q.rotation.z=Math.PI/2;g.add(q)
  if(s===0)b.push(R(q,'b',on,[[0,0,.0015,W,.008,.003,.001]]))
  if(s===1){R(q,'r',shell,[[0,0,.003,W,.024,.006,.001]]);b.push(R(q,'b',on,[[0,0,.0065,W-.006,.016,.002,.0008]]))}
  if(s===2){R(q,'r',shell,[[0,0,.002,W,.020,.004,.001]]);b.push(R(q,'b',on,[[0,0,.008,W-.004,.016,.014,.007]]))}
  if(s===3){let e=new T.Group();e.rotation.x=.78;e.position.z=.004;q.add(e);R(e,'r',shell,[[0,0,.004,W,.020,.004,.001]]);R(q,'k',shell,[[0,-.006,.004,W,.018,.008,.001]]);b.push(R(e,'b',on,[[0,0,.0075,W-.006,.014,.004,.0018]]))}
  if(s===4){for(let x of [-1,1])R(q,'c'+x,shell,[[x*(W/2-.012),0,.012,.024,.030,.024,.004]]);let c=add(q,cached('fk-tb'+a.w,()=>{let c=new T.CylinderGeometry(.011,.011,W-.04,18);c.rotateZ(Math.PI/2);return c}),on,0,0,.014,false);b.push(c)}
  if(s===5){let n=Math.max(3,Math.round(W/.05));R(q,'r',plain('#f1eee8'),[[0,0,.0015,W,.012,.003,.0005]]);b.push(R(q,'b',on,Array.from({length:n},(_,i)=>[-W/2+W*(i+.5)/n,0,.0045,.010,.008,.004,.0015])))}
  if(s===6){let n=Math.max(2,Math.min(8,Math.round(W/.28)));for(let i=0;i<n;i++){let x=-W/2+W*(i+.5)/n;L(q,'dr',shell,[[.022,0],[.032,0],[.032,.008],[.029,.011],[.022,.010]],x);b.push(L(q,'db',on,[[0,.004],[.0225,.004],[.0225,.0075],[0,.0085]],x));h.push(glow(x,0,.012,.30,.30,q,tone))}}
  if(s===7){R(q,'r',shell,[[0,0,.006,W,.030,.012,.003]]);b.push(R(q,'b',on,[[-.02,0,.0125,W-.07,.020,.003,.001]]));L(q,'se',dark,[[0,.012],[.007,.012],[.006,.016],[0,.0175]],W/2-.018)}
  if(s===8){R(q,'r',shell,[[0,0,.003,W,.036,.006,.001]]);b.push(R(q,'b',on,[-1,1].map(y=>[0,y*.011,.0065,W-.006,.007,.003,.001])))}
  if(s===9){R(q,'r',shell,[[0,.017,.013,W,.004,.026,.0008],[0,-.017,.013,W,.004,.026,.0008],[0,0,.002,W,.034,.004,0]]);b.push(R(q,'b',on,[[0,0,.006,W-.006,.022,.004,.001]]))}
  if(s!==6)h.push(glow(0,0,.003,W+.18,s===8?.46:s===0?.28:.36,q,tone));lights(tone,b,h,W)
 }
 if(a.t==='plug'){
  let face=f===3?partMat(col,'metal',0):f===4?mat(col,true,0):plain(col),pad=plain(f===1?'#3a3835':f===0?'#e6e3db':f===2?'#a6a8a9':'#ece4d5'),hole=plain('#1f1d1b'),w=fxDesigns.plug.s[s][2]/100
  let sock=(x,y=0,q=g,z=0,k=1)=>{R(q,'sk'+x+y+z,pad,[[x,y,z+.009,.044*k,.044*k,.003,.002]]);R(q,'sh'+x+y+z,hole,[[x-.0095*k,y+.004,z+.0107,.005,.013,.001,0],[x+.0095*k,y+.004,z+.0107,.005,.013,.001,0],[x,y-.013*k,z+.0107,.007,.007,.001,0]])},port=(x,y,W=.016,H=.007,m=hole)=>R(g,'pt'+x+y,m,[[x,y,.0088,W,H,.0012,H<.006?0:.0008]])
  if(s===1)L(g,'rp',face,[[0,0],[.043,0],[.043,.005],[.040,.008],[0,.008]],0,0,0,40);else if(s!==8)R(g,'pl',face,[[0,0,.004,w,.086,.008,.003]])
  if(s===0||s===1)sock(0);if(s===2)[-.036,.036].forEach(x=>sock(x));if(s===3){[-.036,.036].forEach(x=>{sock(x,.012);port(x,-.028)})}
  if(s===4){sock(0,.012);port(-.013,-.028,.010,.0042);port(.013,-.028,.010,.0042)}if(s===5)[-.064,0,.064].forEach(x=>sock(x))
  if(s===6){R(g,'pd',pad,[[0,0,.0085,.056,.056,.002,.001]]);for(let [x,y] of [[-.013,.013],[.013,.013],[-.013,-.013],[.013,-.013]])R(g,'pu'+x+y,hole,[[x,y,.0099,.015,.0065,.001,0]])}
  if(s===7){sock(-.036);R(g,'sw',pad,[[.036,0,.0095,.034,.052,.004,.0015]]);R(g,'sd',plain('#ff6a2b'),[[.036,.018,.012,.010,.0022,.001,0]])}
  if(s===8){L(g,'po',face,[[0,0],[.045,0],[.045,.003],[.041,.005],[.034,.005],[.034,.052],[.031,.055],[0,.055]],0,0,0,40);for(let k of [0,1]){let q=new T.Group();q.rotation.set(Math.PI/2,0,0);q.position.set(0,k?.029:-.029,.030);if(k)q.rotation.x=-Math.PI/2;g.add(q);sock(0,0,q,0,.8)}L(g,'pt',steel,[[.024,.0552],[.027,.0552],[.027,.0562],[.024,.0562]])}
  if(s===9){[-.064,-.006].forEach(x=>sock(x));R(g,'mp',pad,[[.062,0,.0085,.052,.056,.002,.001]]);R(g,'lan',hole,[[.062,.013,.0099,.015,.012,.001,0]]);R(g,'hd',hole,[[.062,-.013,.0099,.019,.007,.001,0]])}
 }
 if(a.t==='wheel'){
  let tyre=f===4?mat(col,true,0):plain(col),black=partMat('#2b2927','metal',0),cyl=(id,r,w,m,x=0,y=-.032,z=.006,n=28)=>add(g,cached('fk-w'+id,()=>{let c=new T.CylinderGeometry(r,r,w,n);c.rotateZ(Math.PI/2);return c}),m,x,y,z)
  let fork=(w=.0155,m=black)=>R(g,'fk'+w,m,[[0,-.003,0,.056,.006,.056,.001],[-w,-.022,0,.003,.034,.030,.001],[w,-.022,0,.003,.034,.030,.001]])
  if(s===2){L(g,'bt',steel,[[0,0],[.028,0],[.028,-.006],[.024,-.022],[0,-.022]],0,0,0);g.children.at(-1).rotation.x=-Math.PI/2;ball(g,tyre,.024,0,-.036,0);return u}
  if(s===1){R(g,'tw',black,[[0,-.003,0,.050,.006,.050,.001],[0,-.018,0,.010,.030,.022,.001]]);cyl('t1',.028,.015,tyre,-.0165);cyl('t1',.028,.015,tyre,.0165);cyl('h1',.012,.050,steel);return u}
  if(s===7){R(g,'hs',black,[[0,-.003,0,.064,.006,.064,.002],[0,-.022,-.027,.064,.034,.006,.002],[0,-.022,.031,.064,.034,.006,.002],[-.029,-.022,0,.006,.034,.060,.002],[.029,-.022,0,.006,.034,.060,.002]]);cyl('t2',.028,.030,tyre);return u}
  fork(s===6?.021:s===8?.019:.0155,s===8?steel:black)
  if(s===4){let c=cyl('t4',.028,.024,fxClear(col));c.castShadow=false;cyl('h4',.017,.026,steel)}
  else if(s===5){let q=add(g,cached('fk-wv',()=>{let t=new T.TorusGeometry(.0245,.0036,10,36);t.rotateY(Math.PI/2);return t}),tyre,0,-.032,.006);for(let i=0;i<4;i++){let k=R(g,'sp',steel,[[0,0,0,.003,.046,.003,0]],0,-.032,.006);k.rotation.x=i*Math.PI/4}cyl('h5',.007,.034,steel)}
  else{cyl('t'+(s===6?6:s===8?8:0),.028,s===6?.034:s===8?.030:.024,tyre);cyl('h0'+(s===8),s===8?.017:.011,s===6?.044:s===8?.040:.034,steel)}
  if(s===3)R(g,'brk',plain('#ff6a2b'),[[0,-.013,.040,.024,.005,.034,.002]]);if(s===8)R(g,'bolt',steel,[[-.02,.0005,.02,.008,.004,.008,.001],[.02,.0005,.02,.008,.004,.008,.001]]);if(s===9)R(g,'fix',black,[[0,-.010,0,.036,.012,.006,.001]])
 }
 if(a.t==='shelf'){
  let th=s===8?.040:.022,at=[-1,1].map(k=>k*(W/2-Math.min(.08,W*.2)))
  if(s===5)add(g,cached('fk-sr'+[a.w,a.d],()=>{let q=new T.Shape(),r=Math.min(.09,W/2,Q*.7);q.moveTo(-W/2,0);q.lineTo(W/2,0);q.lineTo(W/2,Q-r);q.absarc(W/2-r,Q-r,r,0,Math.PI/2);q.lineTo(-W/2+r,Q);q.absarc(-W/2+r,Q-r,r,Math.PI/2,Math.PI);q.lineTo(-W/2,0);let e=new T.ExtrudeGeometry(q,{depth:.018,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelOffset:-.002,bevelSegments:2,curveSegments:16});e.rotateX(Math.PI/2);e.translate(0,.009,0);return e}),wood)
  else R(g,'bd',wood,[[0,.011-th/2,Q/2,W,th,Q,.004]])
  if(s===0||s===5)R(g,'ar',met,at.flatMap(x=>[[x,-.014,Q*.42,.022,.005,Q*.8,.001],[x,-.060,.003,.022,.095,.006,.001]]))
  if(s===1)for(let x of at){let q=cut(g,'tr'+x,met,p=>{p.moveTo(0,-.012);p.lineTo(Q*.82,-.012);p.lineTo(0,-Math.min(.16,Q*.8));p.lineTo(0,-.012)},.006,0,p=>{let b=Math.min(.16,Q*.8);p.moveTo(.012,-.024);p.lineTo(Q*.60,-.024);p.lineTo(.012,-b*.74);p.lineTo(.012,-.024)});q.rotation.y=-Math.PI/2;q.position.set(x+.003,0,0)}
  if(s===2)R(g,'fl',dark,[[0,0,.001,W-.02,.016,.002,0]])
  if(s===3){R(g,'lip',wood,[[0,.030,Q-.007,W,.044,.014,.003],[-W/2+.007,.030,Q/2,.014,.044,Q-.02,.003],[W/2-.007,.030,Q/2,.014,.044,Q-.02,.003]]);R(g,'ar',met,at.map(x=>[x,-.014,Q*.42,.022,.005,Q*.8,.001]))}
  if(s===4)for(let x of at){L(g,'fg',met,[[0,0],[.024,0],[.024,.005],[.012,.008],[0,.008]],x,-.062,0);tube(g,met,[[x,-.062,.004],[x,-.062,Q*.62],[x,-.052,Q*.70],[x,-.022,Q*.72]],.009,false);L(g,'fg2',met,[[0,0],[.018,0],[.018,.004],[0,.004]],x,0,0);let q=g.children.at(-1);q.rotation.x=Math.PI/2;q.position.set(x,-.012,Q*.72)}
  if(s===6){R(g,'ar',met,at.map(x=>[x,-.014,Q*.42,.022,.005,Q*.8,.001]));let y=.060,q=[[-W/2+.012,y,.012],[-W/2+.012,y,Q-.012],[W/2-.012,y,Q-.012],[W/2-.012,y,.012]];tube(g,met,q,.004,false);let n=Math.max(1,Math.round(W/.3));for(let i=0;i<=n;i++){let x=-W/2+.012+(W-.024)*i/n;R(g,'ps'+i,met,[[x,.036,Q-.012,.007,.050,.007,.001]])}}
  if(s===7){let h=Math.min(.24,Math.max(.14,Q*.9));R(g,'bx',wood,[[0,-h+.011,Q/2,W,.018,Q,.003],[-W/2+.009,-h/2+.006,Q/2,.018,h-.03,Q,.002],[W/2-.009,-h/2+.006,Q/2,.018,h-.03,Q,.002],[0,-h/2+.006,.005,W-.03,h-.03,.008,0]]);R(g,'bh',met,[[0,-h+.013,Q+.001,W*.4,.005,.003,.0005]])}
  if(s===8)R(g,'fl',met,[[0,-.009,Q+.0006,W*.985,.004,.0016,0]])
  if(s===9){R(g,'ar',met,at.flatMap(x=>[[x,-.014,Q*.42,.022,.005,Q*.8,.001],[x,-.040,Q*.55,.008,.058,.008,.001]]));tube(g,met,[[-W/2+.02,-.068,Q*.55],[W/2-.02,-.068,Q*.55]],.008,false)}
 }
 if(a.t==='rail'){
  let post=(x,r=.016,m=met,z=.055)=>L(g,'po'+r+z,m,[[0,0],[r,0],[r,.004],[.007,.006],[.007,z],[0,z]],x),ends=[-1,1].map(k=>k*(W/2-.02)),n=Math.max(2,Math.round(W/.12))
  if(s===1)R(g,'sq',met,[[0,0,.055,W,.016,.016,.001],...ends.map(x=>[x,0,.024,.016,.016,.048,.001]),...ends.map(x=>[x,0,.002,.034,.034,.004,.001])])
  else if(s===2)R(g,'fl',met,[[0,0,.055,W,.030,.009,.004],...ends.map(x=>[x,0,.026,.012,.022,.052,.002]),...ends.map(x=>[x,0,.002,.030,.044,.004,.001])])
  else if(s===7)tube(g,met,[[-W/2+.012,0,0],[-W/2+.012,0,.034],[-W/2+.018,0,.048],[-W/2+.034,0,.055],[0,0,.055],[W/2-.034,0,.055],[W/2-.018,0,.048],[W/2-.012,0,.034],[W/2-.012,0,0]],.009,false),ends.forEach(x=>L(g,'pf',met,[[0,0],[.018,0],[.018,.004],[0,.005]],x+Math.sign(x)*.008))
  else if(s===9){let hide=partMat('#7a4a2c','leather',0);tube(g,met,[[-W/2,-.05,.030],[W/2,-.05,.030]],.010,false);for(let x of ends){R(g,'lt'+x,hide,[[x,-.012,.002,.026,.060,.004,.001]]);ring(g,hide,.016,.005,x,-.046,.028).rotation.y=Math.PI/2;L(g,'st',met,[[0,0],[.007,0],[.007,.003],[0,.004]],x,.008,.004,16)}}
  else{let bar=s===5?mat('#b9824f',true,0):met;tube(g,bar,[[-W/2,0,.055],[W/2,0,.055]],s===5?.013:.009,false);ends.forEach(x=>post(x,s===6?.030:.016));if(s===3){tube(g,met,[[-W/2,-.045,.095],[W/2,-.045,.095]],.008,false);ends.forEach(x=>tube(g,met,[[x,0,.055],[x,-.045,.095]],.006,false))}
   for(let i=0;i<n;i++){let x=-W/2+W*(i+.5)/n;if(s===4)tube(g,met,[[x,.012,.055],[x,.004,.068],[x,-.018,.066],[x,-.045,.058],[x,-.058,.068],[x,-.050,.082]],.003);if(s===8)ring(g,met,.021,.0022,x,-.012,.055).rotation.y=Math.PI/2}}
 }
 if(a.t==='hook'){
  let jay=(x,m=met,q=1)=>{L(g,'jb',m,[[0,0],[.013,0],[.013,.004],[.006,.006],[0,.006]],x,.012*q);tube(g,m,[[x,.012*q,.004],[x,.004*q,.020],[x,-.018*q,.022],[x,-.030*q,.034],[x,-.022*q,.050],[x,-.010*q,.054]],.0045);ball(g,m,.007,x,-.008*q,.054)},peg=(x,z=0,m=met)=>L(g,'pg',m,[[0,0],[.013,0],[.013,.003],[.007,.006],[.006,.036],[.013,.042],[.013,.052],[0,.056]],x,0,z)
  if(s===0)peg(0);if(s===1)jay(0);if(s===2){L(g,'dp',met,[[0,0],[.022,0],[.022,.004],[0,.006]]);for(let k of [-1,1])tube(g,met,[[0,0,.004],[k*.012,-.010,.020],[k*.020,-.024,.030],[k*.024,-.018,.048],[k*.024,-.004,.054]],.0045)}
  if(s===3)R(g,'sq',met,[[0,0,.003,.030,.070,.006,.001],[0,-.028,.022,.020,.006,.040,.001],[0,-.014,.040,.020,.030,.005,.001]])
  if(s===4)L(g,'bg',met,[[0,0],[.012,0],[.010,.024],[.028,.032],[.029,.040],[.024,.044],[0,.045]],0,0,0,36)
  if(s===5)R(g,'fo',met,[[0,0,.004,.034,.080,.008,.002],[0,.006,.012,.020,.050,.006,.001],[0,-.021,.026,.020,.006,.030,.001],[0,-.016,.040,.020,.014,.005,.001]])
  if(s===6||s===7){let n=s===6?3:5,w=n*.08+.06;R(g,'bd',wood,[[0,0,.008,w,.056,.016,.006]]);for(let i=0;i<n;i++)s===6?peg((i-1)*.09,.016):R(g,'h'+i,met,[[(i-2)*.082,0,.018,.018,.040,.004,.001],[(i-2)*.082,-.017,.036,.018,.005,.038,.001],[(i-2)*.082,-.008,.054,.018,.022,.004,.001]])}
  if(s===8){L(g,'wk',mat('#b9824f',true,0),[[0,.004],[.011,.004],[.010,.030],[.023,.040],[.023,.050],[.018,.055],[0,.056]],0,0,0,32);L(g,'wb',met,[[0,0],[.016,0],[.016,.004],[0,.004]])}
  if(s===9){L(g,'rh',met,[[0,0],[.017,0],[.017,.005],[.006,.008],[.006,.016],[0,.016]],0,.010);ring(g,met,.020,.0035,0,-.010,.015)}
 }
 if(a.t==='mirror'){
  let fm=f===3?wood:own||(f===4?plain(col):partMat(col,'metal',0)),b=[.010,0,.010,.010,.012,.012,.045,.018,.008,.014][s],glass=(draw,z=.009)=>{let q=cut(g,'gl'+z,mirrorMat(),draw,.001,z);let p=q.geometry.attributes.position,uv=q.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/W+.5,p.getY(i)/H);uv.needsUpdate=true;q.castShadow=false;return q}
  let shape=e=>{let w=W-2*e,h=H-2*e;if(s===2||s===8)return rr(w,h,Math.max(.004,Math.min(.06,W*.2)-e),H/2);if(s===3)return p=>{let r=w/2,c=Math.max(e,H-e-r);p.moveTo(-r,e);p.lineTo(r,e);p.lineTo(r,c);p.absellipse(0,c,r,H-e-c,0,Math.PI);p.lineTo(-r,e)};if(s===4)return p=>p.absellipse(0,H/2,w/2,h/2,0,Math.PI*2);if(s===5)return p=>{let k=Math.min(w,h)*.28;[[-w/2+k,e],[w/2-k,e],[w/2,e+k],[w/2,H-e-k],[w/2-k,H-e],[-w/2+k,H-e],[-w/2,H-e-k],[-w/2,e+k]].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath()};return rr(w,h,.002,H/2)}
  if(s!==1)cut(g,'fr',fm,shape(0),s===6?.026:.016,0,shape(b),.001);glass(shape(Math.max(0,b-.001)),s===1?.004:.008);if(s===1)cut(g,'bk',steel,shape(.006),.004)
  if(s===7){let nx=Math.max(1,Math.round(W/.22)),ny=Math.max(2,Math.round(H/.22)),l=[];for(let i=1;i<nx;i++)l.push([-W/2+W*i/nx,H/2,.011,.010,H-.02,.008,.001]);for(let i=1;i<ny;i++)l.push([0,H*i/ny,.011,W-.02,.010,.008,.001]);R(g,'mu',fm,l)}
  if(s===8){let k=cut(g,'li',ledMat(0,lit),shape(.022),.002,.0095,shape(.034)),h=glow(0,H/2,.002,W+.26,H+.26,g,0);lights(0,[k],[h],Math.min(W,H))}
  if(s===9)R(g,'sf',fm,[[0,.006,.055,W,.012,.110,.003]])
 }
 if(a.t==='lamp'){
  let up=a.f==='t'?-1:1,q=new T.Group(),foot=()=>L(g,'ft',met,[[0,0],[.030,0],[.030,.010],[.008,.014],[.008,.020],[0,.020]]),Y=.20*up,Z=up>0?.17:.20,shade=p=>L(q,'sh',met,p,0,0,0,30),bulb=(p,z=0)=>L(q,'bu'+s,ledMat(1,lit),p,0,0,z),b,h=[],neck=p=>tube(g,met,p,.0055),bent=[[0,0,.015],[0,.02*up,.07],[0,.10*up,up>0?.12:.20],[0,.17*up,up>0?.13:.24],[0,Y,Z]]
  q.position.set(0,Y,Z);q.rotation.x=up>0?.95:Math.PI-.4;if(s!==8)foot();if(![4,6,8].includes(s))neck(bent)
  if(s===4){tube(g,met,[[0,0,.015],[0,.13*up,.05],[0,Y,Z]],.0055,false);ball(g,met,.010,0,.13*up,.05);ball(g,met,.009,0,Y,Z)}if(s===6)tube(g,met,[[0,0,.015],[0,Y,Z]],.0055,false)
  if(s===0||s===6||s===4){shade([[.010,-.012],[.014,-.006],[.036,.050],[.033,.050],[.010,-.004]]);b=bulb([[0,0],[.022,.018],[.027,.040],[0,.044]])}
  if(s===1){shade([[.008,-.014],[.030,-.006],[.050,.016],[.056,.040],[.053,.040],[.046,.018],[.028,-.002],[.008,-.010]]);b=bulb([[0,.004],[.020,.014],[.024,.030],[0,.036]])}
  if(s===2){shade([[0,-.020],[.026,-.020],[.028,-.016],[.028,.075],[.025,.075],[.025,-.012],[0,-.012]]);b=bulb([[0,.050],[.024,.052],[.024,.060],[0,.062]])}
  if(s===3){shade([[0,-.012],[.014,-.012],[.016,.004],[0,.004]]);b=add(q,cached('fk-gb',()=>new T.SphereGeometry(.040,28,20)),ledMat(1,lit),0,0,.036)}
  if(s===5){R(q,'bh',met,[[0,0,.004,.26,.022,.012,.003]]);b=R(q,'bb',ledMat(1,lit),[[0,0,.011,.25,.014,.003,.001]])}
  if(s===7){L(q,'fs',partMat('#eee3cf','fabric',0),[[.030,-.020],[.056,.066],[.054,.066],[.028,-.020]],0,0,0,36);b=bulb([[0,.004],[.018,.016],[.020,.034],[0,.044]])}
  if(s===9){L(q,'ds',met,[[0,-.006],[.050,-.006],[.054,0],[.054,.006],[.050,.006],[0,.006]],0,0,0,40);b=bulb([[0,.006],[.047,.006],[.047,.009],[0,.0095]])}
  if(s===8){R(g,'ud',met,[[0,0,.010,.050,.050,.020,.002],[0,0,.045,.062,.150,.055,.006]]);b=R(g,'ub',ledMat(1,lit),[[0,.074,.045,.044,.004,.038,.001],[0,-.074,.045,.044,.004,.038,.001]]);for(let k of [-1,1])h.push(glow(0,k*.15,.004,.20,.24,g,1))}else{g.add(q);h.push(glow(0,0,s===5?.02:.05,s===5?.44:.30,.30,q,1))}
  lights(1,[b],h,s===5?.2:.05)
 }
 if(a.t==='charger'){
  let m=f>2?mat(col,true,0):plain(col),soft=plain(f===0?'#d9d5cc':'#4a4744'),mark=(x=0,y=0,z=.0092,to=g)=>L(to,'mk',soft,[[.026,z],[.0285,z],[.0285,z+.0006],[.026,z+.0006]],x,y,0,36),disc=(r,x=0,y=0,h=.009)=>L(g,'dc'+r+h,m,[[0,0],[r,0],[r,h*.6],[r-.003,h],[0,h]],x,y,0,40),tile=(id,w,h,r,d=.010)=>cut(g,id,m,rr(w,h,r),d,0,null,.002)
  if(s===0){disc(.050);mark()}if(s===1){tile('sq',.095,.095,.022);mark(0,0,.0102)}
  if(s===2){tile('st',.090,.080,.012,.012);let q=new T.Group();q.position.set(0,.022,.010);q.rotation.x=1.15;g.add(q);cut(q,'sp',m,rr(.080,.120,.018,.055),.010,-.005,null,.002);L(q,'mk2',soft,[[.026,.0056],[.0285,.0056],[.0285,.0062],[.026,.0062]],0,.062,0,36);R(q,'lp',m,[[0,.006,.012,.060,.010,.018,.003]])}
  if(s===3){tile('du',.200,.095,.030);mark(-.050,0,.0102);mark(.050,0,.0102)}
  if(s===4){tile('tr',.210,.100,.030);mark(-.058,0,.0102);R(g,'tb',m,[[.045,.020,.035,.012,.012,.070,.003]]);let q=L(g,'wt',m,[[0,-.006],[.019,-.006],[.019,.006],[0,.006]],.045,.014,.070);q.rotation.x=.3;R(g,'bd',soft,[[.080,-.012,.0104,.034,.034,.001,.0005]])}
  if(s===5){L(g,'in',m,[[.034,.0004],[.040,.0004],[.040,.0022],[.034,.0022]],0,0,0,44);R(g,'cr',m,[[0,0,.0011,.018,.003,.0016,0],[0,0,.0011,.003,.018,.0016,0]])}
  if(s===6||s===7){disc(.054,0,0,.008);L(g,'cv',partMat(s===6?'#9a9c98':'#7a4a2c',s===6?'fabric':'leather',0),[[0,.008],[.050,.008],[.050,.0098],[0,.0105]],0,0,0,40)}
  if(s===8){disc(.050);let b=L(g,'gl',ledMat(1,lit),[[.050,.002],[.0535,.002],[.0535,.0055],[.050,.0055]],0,0,0,44),h=glow(0,0,.001,.20,.20,g,1);mark();lights(1,[b],[h],.05)}
  if(s===9){cut(g,'ov',m,p=>p.absellipse(0,0,.125,.055,0,Math.PI*2),.010,0,null,.002);ring(g,m,.0525,.003,0,0,.010).scale.set(2.28,1,1);mark(-.052,0,.0102)}
 }
 if(a.t==='grommet'){
  let eye=(r,R1,x=0)=>{L(g,'ey'+r,met,[[r,.0005],[R1,.0005],[R1,.004],[R1-.003,.006],[r,.006],[r,.0005]],x,0,0,36);L(g,'eh'+r,dark,[[0,.0006],[r+.001,.0006],[r+.001,.0012],[0,.0012]],x,0,0,36)},frame=(w,h,r)=>{cut(g,'gf',met,rr(w,h,r),.006,0,rr(w-.016,h-.016,Math.max(.002,r-.008)),.001);cut(g,'gh',dark,rr(w-.014,h-.014,Math.max(.002,r-.007)),.0012)},brush=(w,h)=>R(g,'br',plain('#3a3835'),Array.from({length:Math.round(w/.004)},(_,i)=>[-w/2+.002+i*.004,(i%2?1:-1)*h*.26,.0032,.0026,h*.5,.003,0]))
  if(s===0)eye(.024,.036);if(s===1){eye(.024,.036);R(g,'bs',plain('#3a3835'),Array.from({length:22},(_,i)=>{let x=-.0215+i*.00205,h=Math.sqrt(Math.max(0,.024**2-x*x));return [x,0,.0030+(i%2)*.0006,.0016,h*2-.002,.002,0]}))}
  if(s===2){eye(.024,.036);cut(g,'lid',met,p=>{p.moveTo(-.024,0);p.absarc(0,0,.024,Math.PI,0,true);p.lineTo(-.024,0)},.004,.002)}if(s===3)frame(.070,.070,.008);if(s===4)frame(.140,.060,.008)
  if(s===5){R(g,'fl',met,[[0,0,.002,.200,.090,.004,.001],[0,.012,.0055,.190,.058,.003,.001]]);R(g,'gp',dark,[[0,-.028,.0046,.176,.014,.001,0]])}
  if(s===6){let o=(x,y)=>p=>p.absellipse(0,0,x,y,0,Math.PI*2);cut(g,'ov',met,o(.055,.032),.006,0,o(.043,.021),.001);cut(g,'oh',dark,o(.044,.022),.0012)}
  if(s===7){frame(.240,.056,.006);brush(.224,.040)}if(s===8)eye(.040,.054);if(s===9){eye(.022,.032,-.036);eye(.022,.032,.036);R(g,'jn',met,[[0,0,.003,.022,.020,.005,.001]])}
 }
 if(a.t==='lock'){
  let key=(x=0,y=0,z=.0095)=>R(g,'ky'+x+y,dark,[[x,y,z,.003,.012,.001,0]]),black=plain('#232120')
  if(s===0){L(g,'cm',met,[[0,0],[.013,0],[.013,.007],[.011,.009],[0,.009]]);key()}
  if(s===1){R(g,'sq',met,[[0,0,.004,.040,.040,.008,.002]]);L(g,'ci',met,[[0,.008],[.010,.008],[.010,.010],[0,.010]]);key(0,0,.0105)}
  if(s===2){R(g,'cd',met,[[0,0,.007,.036,.078,.014,.003]]);R(g,'dl',black,[-1,0,1].map(i=>[0,i*.017+.006,.0148,.022,.013,.004,.0015]));R(g,'dm',plain('#f4f2ec'),[-1,0,1].map(i=>[0,i*.017+.006,.0170,.003,.007,.0004,0]));R(g,'bt',black,[[0,-.030,.015,.018,.008,.003,.001]])}
  if(s===3){R(g,'pb',met,[[0,0,.008,.050,.110,.016,.004]]);R(g,'pg',black,[[0,.006,.0165,.042,.086,.001,0]]);R(g,'pk',plain('#cfcac2'),Array.from({length:12},(_,i)=>[(i%3-1)*.0125,.036-Math.floor(i/3)*.017,.0175,.0085,.0085,.0012,.0005]));L(g,'pl',ledMat(1,true),[[0,.0168],[.0025,.0168],[.0025,.0178],[0,.0178]],0,-.044)}
  if(s===4){R(g,'fb',met,[[0,0,.009,.046,.092,.018,.006]]);L(g,'fr',steel,[[.012,.018],[.0155,.018],[.0155,.0195],[.012,.0195]],0,.016,0,32);L(g,'ff',black,[[0,.018],[.012,.018],[.012,.0185],[0,.0185]],0,.016,0,32);for(let r of [.003,.006,.009])ring(g,steel,r,.0004,0,.016,.0187);R(g,'fl',ledMat(2,true),[[0,-.026,.0184,.014,.002,.0006,0]])}
  if(s===5){R(g,'sb',met,[[0,0,.0015,.090,.036,.003,.0005],[-.030,0,.008,.010,.026,.012,.001],[.026,0,.008,.010,.026,.012,.001]]);tube(g,met,[[-.040,0,.010],[.056,0,.010]],.0052,false);ball(g,met,.007,0,0,.020)}
  if(s===6){R(g,'hp',met,[[-.022,0,.002,.060,.028,.004,.001],[.026,0,.0015,.026,.034,.003,.001]]);ring(g,met,.009,.0025,.026,0,.008).rotation.x=Math.PI/2;R(g,'pd',partMat('#b08d57','metal',0),[[.026,-.030,.012,.032,.028,.012,.003]]);tube(g,steel,[[.016,-.018,.012],[.016,-.004,.012],[.026,.004,.012],[.036,-.004,.012],[.036,-.018,.012]],.0025);R(g,'pk',dark,[[.026,-.032,.0186,.003,.009,.0008,0]])}
  if(s===7){L(g,'kn',met,[[0,0],[.024,0],[.024,.005],[.009,.008],[.009,.026],[.023,.034],[.025,.046],[.020,.054],[0,.056]],0,0,0,36);key(0,0,.0565)}
  if(s===8){R(g,'cr',met,[[0,0,.006,.054,.086,.012,.005]]);R(g,'cb',black,[[0,0,.0122,.046,.078,.001,0]]);for(let i of [1,2,3])ring(g,plain('#e9e5dc'),.005*i,.0007,-.008,.004,.0130,1.6,-.8);L(g,'cd',ledMat(1,true),[[0,.0125],[.002,.0125],[.002,.0135],[0,.0135]],0,-.030)}
  if(s===9){L(g,'tb',met,[[0,0],[.018,0],[.018,.004],[.008,.006],[.008,.014],[0,.014]]);R(g,'tl',met,[[.018,0,.017,.056,.014,.006,.002]])}
 }
 return u
}
const clearWheel={},fxClear=c=>clearWheel[c]??=new T.MeshStandardMaterial({color:c==='#26231f'?'#9aa0a2':c,transparent:true,opacity:.55,roughness:.12,...(shine()?{envMap:shine(),envMapIntensity:.7}:{})})
// ---- choosing a design: a function is a heading, its fifty designs open behind it with a large picture that can be turned.
// Nothing is put on the piece before "วางบนชิ้นงาน", or before a design is dragged onto the model
let fxPick=null;const fxLast={}
function fxOpen(t,at=null){
 let n=at!=null?o.add[at].n||0:fxLast[t]??10;fxPick={t,n,at,fin:-1,yaw:-.45,list:0};setTab='more';settings();let b=document.querySelector('#settings .setBody');if(b)b.scrollTop=0;let shop=document.querySelector('.fxShop'),bar=document.querySelector('.setTabs');if(shop&&bar&&matchMedia('(max-width:760px)').matches)scrollBy(0,shop.getBoundingClientRect().top-bar.getBoundingClientRect().bottom-14)
}
function fxBack(){fxPick=null;settings()}
const fxSample=(t,n)=>{let k=fxTypes[t],a={t,f:k.on&&!k.on.includes('f')?k.on[0]:'f',x:0,y:.2,z:0,n};for(let q of ['w','h','d'])if(k[q])a[q]=k[q][2];if(t==='led')a.w=22;if(t==='rail')a.w=36;if(t==='shelf')a.w=44;return a}
let fxStage=null;const fxSeen=new Map()
function fxShot(canvas,t,n,size,yaw=-.45,high=size){
 fxStage??=(()=>{let s=new T.Scene(),l=lights(s,false);l.position.set(-1.5,2.5,3);return {s,cam:new T.PerspectiveCamera(22,1,.01,60)}})()
 let {s,cam}=fxStage,u=fxUnit(fxSample(t,n),isProp(o)?full({id:2}):o,true),g=u.g,b=new T.Box3(),flat=/^(charger|grommet)$/.test(t)||t==='plug'&&fxAt({n})?.s===8,h=new T.Group();h.add(g);if(flat)g.rotation.x=-Math.PI/2
 if(t==='drawer')u.set?.(.45);if(t==='led'||t==='lamp')g.traverse(m=>{if(m.userData.beam&&t==='led')m.scale.multiplyScalar(.5)});h.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh&&!m.userData.beam)b.expandByObject(m)});let c=b.getCenter(new T.Vector3()),R=b.getSize(new T.Vector3()).length()/2*1.02,D=R/Math.sin(11*Math.PI/180),p=flat?.72:.30
 h.position.sub(c);s.add(h);cam.position.set(Math.sin(yaw)*Math.cos(p)*D,Math.sin(p)*D,Math.cos(yaw)*Math.cos(p)*D);cam.lookAt(0,0,0);cam.aspect=size/high;cam.updateProjectionMatrix();render3(canvas,s,cam,size,high);s.remove(h)
}
const fxSkin=()=>JSON.stringify([o.id,o.surface,o.color,o.panel,o.finish,o.tint?.drawer,o.tint?.door,o.tint?.frame,o.tint?.tray])
function fxListHTML(){
 let {t,n,at,fin}=fxPick,k=fxTypes[t],D=fxDesigns[t],mine=at!=null&&o.add[at],led=t==='led'||t==='charger'||t==='plug'
 let ids=D.s.flatMap((_,s)=>D.f.map((_,f)=>10+s*5+f)).filter(i=>fin<0||(i-10)%5===fin)
 return '<div class="fxShop"><div class="fxTop"><button type="button" class="fxBack" onclick="fxBack()" aria-label="กลับไปเลือกฟังก์ชัน">'+svg('M15 6l-6 6 6 6')+'</button><div><b>'+(mine?'เปลี่ยนแบบ'+k.name:k.name)+'</b><small>'+D.s.length+' ทรง × '+D.f.length+' '+(t==='led'?'สีแสง':'สี')+' = '+D.s.length*D.f.length+' แบบ</small></div></div>'+
 '<div class="fxHero pcard"><canvas id="fxHero" aria-label="ภาพแบบที่เลือก ลากเพื่อหมุน"></canvas><small class="fxTurn">ลากเพื่อหมุนดู</small></div>'+
 '<div class="fxNow pcard"><div><b id="fxName">'+fxWords(t,n)+'</b><small id="fxCost">'+fxCostText()+'</small></div><button type="button" class="cta" id="fxPut">'+(mine?svg('M5 12.500l4.500 4.500L19 7.500')+'เสร็จ':svg('M12 5v14M5 12h14')+'วางบนชิ้นงาน')+'</button></div>'+
 '<div class="fxFins" role="radiogroup" aria-label="'+(t==='led'?'สีแสง':'สี')+'"><button type="button" role="radio" data-fin="-1" aria-checked="'+(fin<0)+'">ทั้งหมด</button>'+D.f.map(([name,c],i)=>'<button type="button" role="radio" data-fin="'+i+'" aria-checked="'+(fin===i)+'"><i style="background:'+(c||'#a9764a')+'"></i>'+name+'</button>').join('')+'</div>'+
 '<div class="fxTiles">'+ids.map(i=>'<button type="button" data-kind="'+i+'" aria-pressed="'+(i===n)+'" aria-label="'+k.name+' '+fxWords(t,i)+'"><canvas width="8" height="8"></canvas><b>'+D.s[fxAt({n:i}).s][0]+'</b><small>'+D.f[(i-10)%5][0]+'</small></button>').join('')+'</div></div>'
}
const fxCostText=()=>{let {t,n,at}=fxPick,a=at!=null&&o.add[at]?{...o.add[at],n}:{...fxPlain(t),n};return (at!=null?'':'+')+money(fxPrice(a))+(a.w?' · ขนาดเริ่มต้น '+a.w+(a.h?' × '+a.h:a.d?' × '+a.d:'')+' ซม.':'')}
let fxWatch=null
function mountFxList(){
 fxWatch?.disconnect();fxWatch=null;let box=document.querySelector('.fxShop');if(!box)return
 let hero=$('fxHero'),r=Math.min(devicePixelRatio||1,2),draw=()=>{let w=hero.clientWidth,h=hero.clientHeight;if(w&&fxPick)fxShot(hero,fxPick.t,fxPick.n,Math.round(w*r),fxPick.yaw,Math.round(h*r));stage?.refresh()};draw();box.draw=draw
 let drag=null;hero.onpointerdown=e=>{drag=[e.clientX,fxPick.yaw];hero.setPointerCapture(e.pointerId)};hero.onpointermove=e=>{if(!drag)return;fxPick.yaw=drag[1]-(e.clientX-drag[0])*.012;cancelAnimationFrame(hero.f);hero.f=requestAnimationFrame(draw)};hero.onpointerup=hero.onpointercancel=()=>drag=null
 // pictures are made when they come into view, a few at a time
 let queue=[],busy=0,skin=fxSkin(),work=()=>{busy=0;let t0=performance.now();while(queue.length&&performance.now()-t0<14){let b=queue.shift(),c=b.querySelector('canvas'),key=fxPick?.t+b.dataset.kind+skin;if(!b.isConnected||!fxPick)continue;let old=fxSeen.get(key);if(!old){old=document.createElement('canvas');fxShot(old,fxPick.t,+b.dataset.kind,184);let q=document.createElement('canvas');q.width=q.height=184;q.getContext('2d').drawImage(old,0,0,184,184);old=q;fxSeen.set(key,q);if(fxSeen.size>420)fxSeen.delete(fxSeen.keys().next().value)}c.width=c.height=184;c.getContext('2d').drawImage(old,0,0);b.dataset.on=1}if(queue.length)busy=requestAnimationFrame(work);else stage?.refresh()}
 let body=box.closest('.setBody');fxWatch=new IntersectionObserver(l=>{for(let e of l)if(e.isIntersecting&&!e.target.dataset.on){queue.push(e.target);fxWatch.unobserve(e.target)}if(queue.length&&!busy)busy=requestAnimationFrame(work)},{rootMargin:'240px'});box.querySelectorAll('[data-kind]').forEach(b=>fxWatch.observe(b))
 box.querySelectorAll('[data-fin]').forEach(b=>b.onclick=()=>{let f=+b.dataset.fin,q=fxAt(fxPick);fxPick.fin=f;if(f>=0&&q){fxPick.n=10+q.s*5+f;fxApply()}let y=body.scrollTop;settings();document.querySelector('#settings .setBody').scrollTop=y})
 $('fxPut').onclick=()=>fxPick.at!=null?fxBack():stage.place(fxPick.t)
}
// the change of a design that is on the piece already shows at once
function fxApply(){let {t,n,at}=fxPick;fxLast[t]=n;if(at==null||!o.add[at])return;o.add=o.add.map((a,i)=>{if(i!==at)return a;let b={...a,n};if(t==='door'&&!fxAt(a)&&a.n)b.s=1;delete b.c;return b});refreshPrices();paint()}
function fxChoose(n){
 if(!fxPick)return;fxPick.n=n;fxApply();document.querySelectorAll('.fxTiles [data-kind]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.kind===n));$('fxName').textContent=fxWords(fxPick.t,n);$('fxCost').textContent=fxCostText();document.querySelector('.fxShop')?.draw()
}
