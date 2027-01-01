// Sixteen more headings of functions, each with ten shapes in five finishes, next to the fourteen of parts.js and kinds.js.
// A heading says where it may sit (on), how large it may be made [least, most, usual], and what it costs from the price book.
// tall: it has a height along the face it hangs on, measured from its lower edge. flat: it stands on a top, so its h goes up.
const fxSoft=[['ดำด้าน','#26231f'],['ขาวนวล','#f1ede4'],['น้ำตาลไม้','#a9764a'],['เทาหิน','#8d8a84'],['เขียวมะกอก','#6f7556']]
const fxGrain=[['สีเดียวกับชิ้นงาน',''],['โอ๊กอ่อน','#c9a97c'],['สัก','#a9713f'],['วอลนัท','#6b4630'],['ดำด้าน','#26231f']]
const fxCloth=[['ผ้าครีม','#e6dccb'],['ผ้าเทา','#9b9a96'],['ผ้าเขียวมะกอก','#6f7556'],['ผ้าส้มอิฐ','#b0603c'],['หนังดำ','#2b2826']]
const fxLegs=[['ดำด้าน','#26231f'],['ทองเหลือง','#b08d57'],['สเตนเลส','#c9c7c2'],['ไม้โอ๊ก','#c9a97c'],['ไม้วอลนัท','#6b4630']]
const fxArea=t=>a=>rate('fx.'+t)+a.w*a.h*rate('fx.'+t+'.wh'),fxLong=t=>a=>rate('fx.'+t)+a.w*rate('fx.'+t+'.w'),fxOnce=t=>()=>rate('fx.'+t)
Object.assign(fxTypes,{
 flap:{name:'บานพับขึ้น–ลง',icon:'M4 14h16v6H4zM4 14l4-9h13l-1 9M11 9.500h4',zone:1,w:[25,150,60],h:[15,70,32],price:fxArea('flap')},
 slide:{name:'บานเลื่อน',icon:'M3 4h18v16H3zM3 7h18M12 7v13M8 13.500h.010M16 13.500h.010',zone:1,w:[40,220,90],h:[20,200,50],price:fxArea('slide')},
 foot:{name:'ขาเฟอร์นิเจอร์',icon:'M4 4h16v4H4zM7 8l1.500 12M17 8l-1.500 12',on:'u',h:[4,30,12],price:a=>rate('fx.foot')+a.h*rate('fx.foot.h')},
 cushion:{name:'แผงเบาะ',icon:'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9.500 4v16M14.500 4v16',on:side,tall:1,w:[20,180,60],h:[20,120,40],price:fxArea('cushion')},
 basket:{name:'ตะกร้าแขวน',icon:'M3 9h18l-2.500 11h-13zM7 9l3-6M17 9l-3-6M9 13v4M12 13v4M15 13v4',on:side,tall:1,w:[15,80,36],h:[8,40,16],d:[10,35,18],price:a=>rate('fx.basket')+a.w*a.d*rate('fx.basket.wd')},
 pocket:{name:'ช่องใส่เอกสาร',icon:'M4 9v11h16V9M6 9V4h9v5M4 12h16',on:side,tall:1,w:[18,80,30],h:[12,45,24],d:[4,15,7],price:a=>rate('fx.pocket')+a.w*a.h*rate('fx.pocket.wh')},
 peg:{name:'แผงแขวนของ',icon:'M4 4h16v16H4zM8 8h.010M12 8h.010M16 8h.010M8 12h.010M12 12h.010M16 12h.010M8 16h.010M12 16h.010M16 16h.010',on:side,tall:1,w:[30,180,80],h:[20,120,50],price:fxArea('peg')},
 board:{name:'กระดานโน้ต',icon:'M3 5h18v13H3zM7 9h7M7 12.500h5M9 21l1-3M15 21l-1-3',on:side,tall:1,w:[20,180,60],h:[20,120,40],price:fxArea('board')},
 organ:{name:'กล่องจัดระเบียบ',icon:'M3 8h18v11H3zM9 8v11M15 8v11M6 8V4',on:'t',flat:1,w:[10,80,30],d:[8,40,16],h:[4,30,9],price:a=>rate('fx.organ')+a.w*a.d*rate('fx.organ.wd')},
 divider:{name:'ที่กั้นหนังสือ',icon:'M4 20V6M20 20V6M4 20h5M20 20h-5M9 20V9h3v11M12 20V7h3v13',on:'t',flat:1,w:[15,160,40],h:[10,60,22],price:fxLong('divider')},
 stand:{name:'ที่ตั้งแท็บเล็ต',icon:'M8 3h9l2 12H10zM6 20h13M13 15l-2 5',on:'t',flat:1,price:fxOnce('stand')},
 arm:{name:'แขนจับจอ',icon:'M3 4h12v9H3zM15 8.500h3v7M12 21h10M18 15.500V21',on:'t',flat:1,price:fxOnce('arm')},
 vent:{name:'ช่องระบายอากาศ',icon:'M3 6h18v12H3zM6 9.500h12M6 12h12M6 14.500h12',on:side,tall:1,w:[10,80,30],h:[5,30,10],price:fxArea('vent')},
 deco:{name:'แผงลายตกแต่ง',icon:'M4 4h16v16H4zM12 4l8 8-8 8-8-8z',on:side,tall:1,w:[15,200,50],h:[10,200,40],price:fxArea('deco')},
 wine:{name:'ที่วางขวด',icon:'M10 3h4v4l1.500 3v10h-7V10L10 7zM8.500 14h7',on:side,w:[20,120,50],price:fxLong('wine')},
 shoe:{name:'ชั้นรองเท้า',icon:'M3 9c2 2.500 4 1 5.500 0l4 4c2 1 6 .500 8 3v2H3zM3 21h18',on:side,w:[30,120,60],d:[18,32,26],price:fxLong('shoe')}
})
Object.assign(fxDesigns,{
 flap:{f:fxTone,s:[['ยกขึ้น หน้าเรียบ'],['ยกขึ้น กรอบเชคเกอร์'],['ยกขึ้น กระจกใส'],['ยกขึ้น เซาะร่องตั้ง'],['ยกขึ้น เกล็ดไม้'],['พับลง หน้าเรียบ'],['พับลง กรอบเชคเกอร์'],['พับลง หวายสาน'],['พับลง ลอนกลม'],['พับลง ระแนงนอน']]},
 slide:{f:fxTone,s:[['หน้าเรียบ'],['กรอบเชคเกอร์'],['กระจกใส'],['กระจกลอน'],['หวายสาน'],['เซาะร่องตั้ง'],['ลอนกลม'],['ระแนงตั้ง'],['เกล็ดไม้'],['ระแนงนอน']]},
 foot:{f:fxLegs,s:[['ขาเรียวกลม'],['ขาแฮร์พิน'],['ขาบล็อกเหลี่ยม'],['ขากลมป้อม'],['ขาท่อกลม'],['ขาแผ่นตัว L'],['ขาเรียวเฉียง'],['ขาโค้งคลาสสิก'],['ปุ่มปรับระดับ'],['ขากรวยเหลี่ยม']]},
 cushion:{f:fxCloth,s:[['เบาะเรียบ'],['ลอนตั้ง'],['ลอนนอน'],['ตารางหมอน'],['ดึงกระดุม'],['ขอบบนโค้ง'],['มุมมนกุ๊นขอบ'],['หมอนคู่'],['หกเหลี่ยมเรียงต่อ'],['กรอบไม้ล้อมเบาะ']]},
 basket:{f:fxSoft,s:[['ลวดตาราง'],['ลวดเส้นตั้ง'],['หวายสาน'],['ผ้าทอ'],['หนังเย็บ'],['ไม้ทึบ'],['ไม้ระแนง'],['โลหะเจาะรู'],['โลหะติดป้ายชื่อ'],['อะคริลิกใส']]},
 pocket:{f:fxSoft,s:[['หน้าเรียบ'],['หน้าเอียง'],['ซ้อนสองชั้น'],['แบ่งสามช่อง'],['ผ้าทอ'],['สายหนังคาด'],['ลวดเหล็ก'],['อะคริลิกใส'],['ไม้ระแนง'],['หน้าเว้า']]},
 peg:{f:fxSoft,s:[['รูกลม'],['รูยาว'],['ร่องนอน'],['ตะแกรงลวด'],['ราวคู่พร้อมตะขอ'],['แผ่นแม่เหล็ก'],['รูกลมพร้อมชั้น'],['หมุดไม้'],['ระแนงตั้ง'],['สักหลาดพร้อมช่อง']]},
 board:{f:fxDesigns.mirror.f,s:[['ไวต์บอร์ด'],['กระดานดำ'],['ไม้ก๊อก'],['กระจกเขียนได้'],['สักหลาด'],['แผ่นแม่เหล็ก'],['ก๊อกครึ่งไวต์บอร์ดครึ่ง'],['ปฏิทินรายเดือน'],['ร่องเสียบตัวอักษร'],['ไวต์บอร์ดพร้อมราง']]},
 organ:{f:fxSoft,s:[['ถาดเรียบ'],['ถาดสามช่อง'],['ช่องปากกาสองระดับ'],['ลิ้นชักเล็กคู่'],['ขั้นบันได'],['กระบอกคู่'],['ช่องเอกสารตั้ง'],['ถาดหนัง'],['กล่องมีฝา'],['อะคริลิกสี่ช่อง']]},
 divider:{f:fxSoft,s:[['แผ่น L คู่'],['ครึ่งวงกลมคู่'],['สามเหลี่ยมคู่'],['แผงผ้า'],['แผงระแนง'],['แผงหวาย'],['ลวดโค้งห้าช่อง'],['แผงอะคริลิกฝ้า'],['แผงไม้มุมมน'],['บล็อกไม้คู่']]},
 stand:{f:fxTone,s:[['แท่นไม้เซาะร่อง'],['แผ่นพับตัว L'],['ขาตั้งสามเหลี่ยม'],['ลวดโค้ง'],['แท่นกลมหมุนได้'],['ขาตั้งคอยาว'],['แท่นวางหนังสือ'],['แท่นโน้ตบุ๊ก'],['แท่นคู่'],['ที่แขวนหูฟัง']]},
 arm:{f:fxTone,s:[['แขนสองข้อ'],['เสาตรง'],['สองจอ'],['แขนสปริง'],['คานเสาคู่'],['ฐานแผ่น'],['ถาดโน้ตบุ๊ก'],['สองจอซ้อนตั้ง'],['แขนสั้น'],['แขนแท็บเล็ต']]},
 vent:{f:fxTone,s:[['เกล็ดนอน'],['เกล็ดตั้ง'],['รูกลมเรียง'],['รูยาว'],['รังผึ้ง'],['ตาราง'],['หวายสาน'],['เส้นเฉียง'],['ลายคลื่น'],['รูกลมใหญ่']]},
 deco:{f:fxGrain,s:[['ระแนงตั้ง'],['ลอนกลม'],['กรอบคิ้ว'],['คิ้วซ้อนสองชั้น'],['ก้างปลา'],['ข้าวหลามตัด'],['หวายในกรอบไม้'],['ตารางนูน'],['ซุ้มโค้ง'],['รัศมีแสง']]},
 wine:{f:fxSoft,s:[['แผ่นไม้หยัก'],['ห่วงเหล็ก'],['หมุดคู่'],['รางคู่'],['แผ่นเจาะเสียบคอขวด'],['ลวดลอน'],['สายหนัง'],['ช่องสี่เหลี่ยม'],['รางลาดเอียง'],['ห่วงแขวนแก้ว']]},
 shoe:{f:fxTone,s:[['ท่อคู่ลาดเอียง'],['ระแนงไม้'],['แผ่นลาดกันตก'],['ลวดถี่'],['ท่อคู่สองชั้น'],['ราวแขวนส้นสูง'],['แผ่นเซาะร่อง'],['ท่อไม้'],['แบ่งช่องเป็นคู่'],['ถาดรองน้ำ']]}
})
Object.assign(fxFaces,{flap:['f']})
const fxTopOnly=t=>fxTypes[t]?.on==='t',fxFooted=t=>t==='wheel'||t==='foot',fxLeafy=t=>/^(door|flap|slide)$/.test(t)
// things that are hung by their lower edge, and room for them: not higher than the piece, not over its edge
const fxTall=a=>a.t==='mirror'||!!fxTypes[a.t].tall
function fxKeep(v,a,p){
 let k=fxTypes[a.t],cl=(x,m)=>Math.max(-m,Math.min(m,x))
 if(k.tall&&!isBed(v)){let up=a.f==='t'||a.f==='u';if(!up){a.h=Math.max(Math.min(k.h[0],v.h),Math.min(a.h,Math.floor(v.h)));p.y=Math.max(0,Math.min(v.h/100-a.h/100,p.y))}}
 if(k.flat&&a.d&&!isBed(v)){a.d=Math.max(Math.min(k.d[0],v.d),Math.min(a.d,Math.floor(v.d)));p.z=cl(p.z,Math.max(0,v.d/200-a.d/200))}
 return p
}
// how high something on a top stands
const fxRises=new Map(),fxRise=(a,v)=>{let key=[a.t,fxAt(a)?.s,a.w,a.d,a.h].join(),n=fxRises.get(key);if(n==null){n=new T.Box3().setFromObject(fxUnit(a,v,true).g).max.z;fxRises.set(key,n)}return n}
// the headings by what one wants to do
const fxGroups=[['เก็บของ',['drawer','door','flap','slide','shelf','basket','pocket','wine','shoe','organ']],['แขวนและจัดระเบียบ',['hook','rail','peg','board','divider']],['ไฟและอุปกรณ์',['led','lamp','plug','charger','grommet','stand','arm']],['ขาและมือจับ',['foot','wheel','grip','lock']],['ตกแต่ง',['mirror','cushion','deco','vent']]]
const fxFrosted=()=>fxFrosted.m??=new T.MeshStandardMaterial({color:'#e6ecec',transparent:true,opacity:.55,roughness:.6,side:T.DoubleSide})
const flapLook=[['flat','bar'],['frame','knob'],['glass','bar'],['groove','bar'],['louvre','bar'],['flat','edge'],['frame','bar'],['cane','knob'],['flute','bar'],['lines','edge']],slideLook=['flat','frame','glass','reed','cane','groove','flute','slat','louvre','lines']
const fxMore={
 // hinged at the top it swings up, hinged at the bottom it comes down to a level leaf
 flap({s,f,K,g,add,W,H,dark,u}){
  let up=s<5,m=new T.Group(),q=new T.Group(),[front,pull]=flapLook[s];K.R(g,'hole',dark,[[0,H/2,.001,W-.014,H-.014,.002,0]]);m.position.set(0,up?H:0,.002);g.add(m);q.position.y=up?-H:0;m.add(q)
  fxFront(q,front,W,H,0,'wood',add,K,.018);let r=/frame|glass|cane|louvre/.test(front)?Math.min(.055,W*.18,H*.26)/2:.022;K.pull(q,pull,fxMetalOf(f),0,up?pull==='edge'?.012:r:pull==='edge'?H-.013:H-r,.018,false,W)
  let steel=partMat('#c9c7c2','metal',0),stay=[-1,1].map(e=>{let b=add(g,cached('fx-stay',()=>{let g=new T.CylinderGeometry(.0035,.0035,1,8);g.translate(0,.5,0);return g}),steel,e*(W/2-.022),up?H-.03:.03,-.004);b.scale.y=.001;b.visible=false;return b})
  // the stay goes from the side of the box to the leaf, wherever that is
  let far=Math.min(H*.62,.24);u.set=k=>{let t=up?-1.5*k:1.57*k;m.rotation.x=t;for(let b of stay){b.visible=k>.05;let y=(up?H:0)+(up?-far:far)*Math.cos(t),z=.002+(up?-far:far)*Math.sin(t),y0=up?Math.max(.02,H-.18):Math.min(H-.02,.20),dy=y-y0,dz=z+.004,l=Math.hypot(dy,dz);b.position.set(b.position.x,y0,-.004);b.scale.set(1,l,1);b.rotation.x=Math.atan2(dz,dy)}};u.carry=m;u.reach=H;u.box=[W,H,.4]
 },
 // two leaves on two tracks; the front one slides over the other
 slide({s,f,K,g,add,W,H,dark,u,met}){
  let w=W/2+.018,t=.016,a=new T.Group(),b=new T.Group();K.R(g,'hole',dark,[[0,H/2,.001,W-.004,H-.004,.002,0]]);K.R(g,'rail',met,[[0,H-.004,.020,W,.008,.036,.001],[0,.004,.020,W,.008,.036,.001]])
  g.add(a,b);a.position.set(-(W-w)/2,.009,.003);b.position.set((W-w)/2,.009,.021);for(let [q,e] of [[a,-1],[b,1]]){fxFront(q,slideLook[s],w,H-.018,0,'wood',add,K,t);let y=(H-.018)/2,x=e*(w/2-.028);K.L(q,'cup',met,[[0,.0002],[.013,.0002],[.013,.002],[.011,.0024],[.010,.0010],[0,.0008]],x,y,t,24)}
  u.set=k=>{b.position.x=(W-w)/2-k*(W-w)};u.carry=b;u.reach=W-w;u.box=[W,H,.05]
 },
 foot({s,f,K,g,H,col}){
  let {R,L,tube,cut}=K,m=f===0?partMat(col,'plain',0):f<3?partMat(col,'metal',0):partMat(col,'plainwood',0),steel=partMat('#8d8f90','metal',0),pad=partMat('#2b2a28','plain',0),turn=(id,p,x=0,z=0)=>{let q=L(g,id,m,p.map(([r,y])=>[r,y]),x,0,z,30);q.rotation.x=Math.PI/2;return q}
  // a lathe lies along z; turned over it hangs down, from 0 to H
  if(s===0)turn('tp',[[0,0],[.026,0],[.026,.006],[.022,.010],[.013,H-.003],[.011,H],[0,H]])
  if(s===1){R(g,'pl',m,[[0,-.002,0,.080,.004,.080,.001]]);for(let e of [-1,1])tube(g,m,[[e*.030,-.004,-.030],[e*.012,-H*.86,.018],[0,-H+.005,.024],[-e*.002,-H*.9,.022]].slice(0,3),.0048);tube(g,m,[[-.030,-.004,.030],[0,-H+.005,.024],[.030,-.004,.030]],.0048)}
  if(s===2)R(g,'bl',m,[[0,-H/2,0,.052,H,.052,.003]])
  if(s===3)turn('bn',[[0,0],[.019,0],[.0205,H*.03],...Array.from({length:15},(_,i)=>{let q=i/14;return [.022+.0145*Math.sin(Math.PI*Math.pow(q,.9)),H*(.06+.88*q)]}),[.0195,H*.97],[.018,H],[0,H]])
  if(s===4){R(g,'pl',m,[[0,-.002,0,.074,.004,.074,.001]]);turn('tb',[[0,.003],[.017,.003],[.017,H-.006],[0,H-.006]]);let q=L(g,'cp',pad,[[0,H-.007],[.018,H-.007],[.018,H],[0,H]],0,0,0,26);q.rotation.x=Math.PI/2}
  if(s===5)R(g,'an',m,[[0,-H/2,-.028,.060,H,.005,.001],[-.028,-H/2,0,.005,H,.060,.001],[0,-.0025,0,.060,.005,.060,.001],[0,-H+.0025,0,.060,.005,.060,.001]])
  if(s===6){let q=turn('sl',[[0,.007],[.023,.007],[.0225,.014],[.012,H*1.02],[0,H*1.02]]);q.rotation.x=Math.PI/2-.16;q.rotation.y=.16;R(g,'sp',steel,[[0,-.0015,0,.060,.003,.060,.001]])}
  if(s===7){R(g,'kn',m,[[0,-.006,0,.060,.012,.060,.004]]);add(g,cached('fx-horn'+H,()=>{let c=new T.CatmullRomCurve3([[0,-.008,-.006],[0,-H*.20,.006],[0,-H*.45,.004],[0,-H*.72,-.004],[0,-H*.90,.002],[0,-H+.006,.016]].map(p=>new T.Vector3(...p))),N=40,g=new T.TubeGeometry(c,N,1,20),p=g.attributes.position,v=new T.Vector3(),o=new T.Vector3(),n=21,r=q=>q<.22?.024+.004*Math.sin(q/.22*Math.PI):q<.80?.024-.0135*(q-.22)/.58:.0105+.0085*Math.sin((q-.80)/.20*Math.PI*.62);for(let i=0;i<=N;i++){c.getPointAt(i/N,o);for(let j=0;j<n;j++){let k=i*n+j;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(r(i/N)).add(o);if(v.y<-H)v.y=-H;p.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();return g}),m);let q=L(g,'to',m,[[0,H-.012],[.014,H-.010],[.019,H-.004],[.018,H],[0,H]],0,0,.016,26);q.rotation.x=Math.PI/2}
  if(s===8){let q=L(g,'st',steel,[[0,0],[.0055,0],[.0055,H-.012],[0,H-.012]],0,0,0,18);q.rotation.x=Math.PI/2;turn('ds',[[0,H-.016],[.010,H-.016],[.026,H-.008],[.028,H],[0,H]]);turn('nt',[[0,.002],[.014,.002],[.014,.010],[0,.010]])}
  if(s===9){let q=K.R(g,'cq',m,[[0,0,0,1,1,1,.02]]);q.geometry=cached('fx-cone'+H,()=>{let c=new T.CylinderGeometry(.036,.021,H,4,1);c.rotateY(Math.PI/4);let n=c.toNonIndexed();n.computeVertexNormals();n.setIndex([...Array(n.attributes.position.count).keys()]);return n});q.position.y=-H/2}
 },
 cushion({s,f,K,g,W,H,col,wood}){
  let {R,L,tube,cut,rr}=K,m=partMat(col,f===4?'leather':'knit',0),z=.030,t=.042,b=.012,r=.017,board=()=>R(g,'bk','wood',[[0,H/2,b/2,W-.010,H-.010,b,.001]]),pads=l=>R(g,'pd',m,l.map(([x,y,w,h])=>[x,y,b+t/2-.002,w-.003,h-.003,t,Math.min(r,w*.45,h*.45)]))
  if(s!==5&&s!==6)board()
  if(s===0)pads([[0,H/2,W,H]])
  if(s===1){let n=Math.max(2,Math.round(W/.09)),e=W/n;pads(Array.from({length:n},(_,i)=>[-W/2+e*(i+.5),H/2,e,H]))}
  if(s===2){let n=Math.max(2,Math.round(H/.09)),e=H/n;pads(Array.from({length:n},(_,i)=>[0,e*(i+.5),W,e]))}
  if(s===3||s===4){let n=Math.max(2,Math.round(W/.15)),k=Math.max(2,Math.round(H/.15)),x=W/n,y=H/k;if(s===3)pads(Array.from({length:n*k},(_,i)=>[-W/2+x*(i%n+.5),y*(Math.floor(i/n)+.5),x,y]));else{pads([[0,H/2,W,H]]);for(let i=0;i<n;i++)for(let j=0;j<k;j++)L(g,'bt',m,[[0,.0005],[.010,.0005],[.011,.003],[.008,.006],[0,.0075]],-W/2+x*(i+.5),y*(j+.5),b+t-.004,18)}}
  if(s===5){let a=p=>{let x=W/2,c=Math.min(H*.34,W*.28);p.moveTo(-x,0);p.lineTo(x,0);p.lineTo(x,H-c);p.quadraticCurveTo(x*.92,H,0,H);p.quadraticCurveTo(-x*.92,H,-x,H-c);p.lineTo(-x,0)};cut(g,'ab','wood',a,b);cut(g,'ap',m,a,t,b,null,.013)}
  if(s===6){let q=Math.min(.07,H*.25,W*.25);cut(g,'rb','wood',rr(W-.006,H-.006,q,H/2),b);cut(g,'rp',m,rr(W-.004,H-.004,q,H/2),t,b,null,.012);let x=W/2-.008,y0=.008,y1=H-.008,k=q*.3;tube(g,partMat(f===0?'#a9764a':'#efe6d6','plain',0),[[0,y0],[x-q,y0],[x-k,y0+k],[x,y0+q],[x,y1-q],[x-k,y1-k],[x-q,y1],[0,y1],[-x+q,y1],[-x+k,y1-k],[-x,y1-q],[-x,y0+q],[-x+k,y0+k],[-x+q,y0],[0,y0]].map(([a,c])=>[a,c,b+t-.007]),.0032)}
  if(s===7)pads([[-W/4,H/2,W/2,H],[W/4,H/2,W/2,H]])
  if(s===8){let R0=Math.min(.085,W/3.6,H/2.1),dx=R0*1.5,dy=R0*1.732,n=Math.max(2,Math.floor((W-R0*2)/dx)+1),x0=-(n-1)*dx/2;for(let i=0;i<n;i++){let k=Math.max(1,Math.floor((H-(i%2?dy/2:0))/dy)),y0=(H-(k-1)*dy-(i%2?0:0))/2;if(i%2&&k*dy+dy/2>H+.001)k=Math.max(1,k-1),y0=(H-(k-1)*dy)/2;for(let j=0;j<k;j++){let q=cut(g,'hx',m,p=>{for(let e=0;e<6;e++){let a=e*Math.PI/3;p[e?'lineTo':'moveTo'](Math.cos(a)*(R0-.003),Math.sin(a)*(R0-.003))}p.closePath()},t,0,null,.011);q.position.set(x0+i*dx,y0+j*dy,b+.011)}}}
  if(s===9){let e=.030;R(g,'fr','wood',[[-(W-e)/2,H/2,.024,e,H,.048,.004],[(W-e)/2,H/2,.024,e,H,.048,.004],[0,e/2,.024,W-2*e,e,.048,.004],[0,H-e/2,.024,W-2*e,e,.048,.004]]);R(g,'pd',m,[[0,H/2,b+.018,W-2*e-.004,H-2*e-.004,.036,.014]])}
 },
 // a container on the wall of the piece: a box from z 0 to Q, its height H
 basket({s,f,K,g,W,H,Q,col}){
  let {R,L,tube,cut}=K,met=partMat(col,f?'plain':'plain',0),w=W/2,rim=(m,y=H,r=.006)=>R(g,'rm'+y,m,[[0,y-r/2,.004,W,r,.008,.002],[0,y-r/2,Q-.004,W,r,.008,.002],[-w+.004,y-r/2,Q/2,.008,r,Q,.002],[w-.004,y-r/2,Q/2,.008,r,Q,.002]])
  let box=(m,t,h=H,part='bx')=>R(g,part,m,[[0,t/2,Q/2,W,t,Q,.002],[0,h/2,t/2,W,h,t,.002],[0,h/2,Q-t/2,W,h,t,.002],[-w+t/2,h/2,Q/2,t,h,Q-2*t,.002],[w-t/2,h/2,Q/2,t,h,Q-2*t,.002]])
  let wires=(ex,ey)=>{let l=[],n=Math.max(2,Math.round(W/ex)),d=Math.max(2,Math.round(Q/ex)),k=ey?Math.max(2,Math.round(H/ey)):0,r=.0026;for(let i=0;i<=n;i++){let x=-w+.003+(W-.006)*i/n;l.push([x,H/2,.003,r,H,r,0],[x,H/2,Q-.003,r,H,r,0],[x,.002,Q/2,r,r,Q,0])}for(let i=1;i<d;i++){let z=Q*i/d;l.push([-w+.003,H/2,z,r,H,r,0],[w-.003,H/2,z,r,H,r,0],[0,.002,z,W,r,r,0])}for(let i=0;i<k;i++){let y=.002+H*i/k;l.push([0,y,.003,W,r,r,0],[0,y,Q-.003,W,r,r,0],[-w+.003,y,Q/2,r,r,Q,0],[w-.003,y,Q/2,r,r,Q,0])}R(g,'wr'+ex+ey,met,l)}
  if(s===0){wires(.032,.032);rim(met)}if(s===1){wires(.020,0);rim(met);rim(met,H*.5,.004)}
  if(s===2){box(partMat(f===2?'#c99a5f':col,'cane',0),.008,H-.006);rim(partMat(f===2?'#a9764a':col,'plainwood',0),H,.012)}
  if(s===3){box(partMat(col,'knit',0),.007,H-.004);rim(partMat(f===2?'#7a4a2c':'#a9764a','leather',0),H,.014);for(let e of [-1,1])tube(g,partMat('#7a4a2c','leather',0),[[e*W*.12,H*.80,Q],[e*W*.12,H*.98,Q+.010],[0,H*1.06,Q+.016]],.0042)}
  if(s===4){box(partMat(f===2?'#8a5430':col,'leather',0),.006);let l=[];for(let e of [-1,1])for(let i=0;i<Math.round(H/.012);i++)l.push([e*(w-.010),.008+i*.012,Q+.0004,.0012,.006,.0010,0]);R(g,'st',partMat('#e6d9c2','plain',0),l)}
  if(s===5)box(partMat(col,f===2?'plainwood':'plain',0),.012)
  if(s===6){let m=partMat(col,f===2?'plainwood':'plain',0),n=Math.max(2,Math.round(H/.045)),e=H/n,l=[[0,.005,Q/2,W-.02,.010,Q-.004,.001]];for(let x of [-1,1])for(let z of [.008,Q-.008])l.push([x*(w-.009),H/2,z,.018,H,.016,.002]);for(let i=0;i<n;i++){let y=e*(i+.5);l.push([0,y,Q-.002,W,e*.62,.008,.001],[0,y,.002,W,e*.62,.004,.001],[-w-.002,y,Q/2,.008,e*.62,Q-.004,.001],[w+.002,y,Q/2,.008,e*.62,Q-.004,.001])}R(g,'sl',m,l)}
  if(s===7||s===8){box(met,.003,s===8?H*.98:H,'mb');if(s===7){let n=Math.max(3,Math.round(W/.030)),k=Math.max(2,Math.round(H/.030)),l=[];for(let i=1;i<n;i++)for(let j=1;j<k;j++)l.push([-w+W*i/n,H*j/k,Q+.0002,.011,.011,.0008,.0003]);R(g,'ho',partMat(f?'#3a3733':'#77736c','plain',0),l)}else{rim(met,H,.010);R(g,'lb',partMat('#b08d57','metal',0),[[0,H*.52,Q+.002,Math.min(.08,W*.4),.022,.004,.001],[0,H*.52,Q+.0045,Math.min(.066,W*.33),.014,.001,0]])}}
  if(s===9){let q=box(fxClear(col),.004);q.castShadow=false;rim(partMat(col,'plain',0),H,.005)}
 },
 pocket({s,f,K,g,W,H,Q,col}){
  let {R,L,tube,cut}=K,m=partMat(col,s===4?'knit':f===2?'plainwood':'plain',0),w=W/2,t=.010,fh=H*.62,shell=(front,h=fh,mm=m)=>R(g,'sh'+h,mm,[[0,H/2,.004,W,H,.008,.002],[0,.005,Q/2,W,.010,Q,.002],[-w+t/2,h/2,Q/2,t,h,Q,.002],[w-t/2,h/2,Q/2,t,h,Q,.002],...front])
  if(s===0)shell([[0,fh/2,Q-t/2,W,fh,t,.002]])
  if(s===1){R(g,'bk',m,[[0,H/2,.004,W,H,.008,.002],[0,.005,.024,W,.010,.048,.002]]);let q=R(g,'fr',m,[[0,fh/2,0,W,fh,t,.002]]);q.position.z=.040;q.rotation.x=Math.atan2(Q-.02,fh);let a=Math.atan2(Q-.02,fh);for(let e of [-1,1]){let p=cut(g,'sd'+e,m,z=>{z.moveTo(0,0);z.lineTo(.044,0);z.lineTo(.040+Math.sin(a)*fh,Math.cos(a)*fh);z.lineTo(0,Math.cos(a)*fh);z.closePath()},.008);p.rotation.y=-Math.PI/2;p.position.set(e*(w-.004)+.004,0,0)}}
  if(s===2){shell([[0,fh*.42,Q-t/2,W,fh*.84,t,.002],[0,H*.5,Q*.5,W-2*t,H*.92,.006,.001]],fh*.84)}
  if(s===3)shell([[0,fh/2,Q-t/2,W,fh,t,.002],[-w/3,fh/2,Q/2,.006,fh,Q-.012,.001],[w/3,fh/2,Q/2,.006,fh,Q-.012,.001]])
  if(s===4){R(g,'cb',m,[[0,H/2,.003,W,H,.006,.003],[0,fh/2,Q*.62,W-.006,fh,.010,.005],[0,.010,Q*.32,W-.006,.018,Q*.62,.007],[-w+.006,fh/2,Q*.32,.008,fh*.96,Q*.60,.003],[w-.006,fh/2,Q*.32,.008,fh*.96,Q*.60,.003]]);R(g,'hm',partMat('#7a4a2c','leather',0),[[0,fh-.006,Q*.62+.001,W-.004,.014,.012,.003],[0,H-.008,.004,W,.016,.010,.002]])}
  if(s===5){R(g,'bk',m,[[0,H/2,.005,W,H,.010,.003],[0,.006,Q*.5,W,.012,Q,.003]]);let c=partMat('#7a4a2c','leather',0),l=[];for(let y of [.30,.62])l.push([0,H*y,Q-.003,W+.002,.030,.004,.001],[-w-.001,H*y,Q/2,.004,.030,Q-.004,.001],[w+.001,H*y,Q/2,.004,.030,Q-.004,.001]);R(g,'st',c,l);for(let y of [.30,.62])for(let e of [-1,1])L(g,'rv',partMat('#b08d57','metal',0),[[0,0],[.006,0],[.005,.002],[0,.003]],e*(w-.022),H*y,Q-.001,16)}
  if(s===6){let l=[],n=Math.max(3,Math.round(W/.030)),r=.003;for(let i=0;i<=n;i++){let x=-w+.003+(W-.006)*i/n;l.push([x,fh/2,Q-.003,r,fh,r,0],[x,H/2,.003,r,H,r,0],[x,.002,Q/2,r,r,Q,0])}for(let [y,z] of [[fh,Q-.003],[fh*.5,Q-.003],[H-.002,.003]])l.push([0,y,z,W,.005,.005,.001]);for(let e of [-1,1])l.push([e*(w-.003),fh,Q/2,.005,.005,Q,.001],[e*(w-.003),fh*.5,Q/2,r,r,Q,0]);R(g,'wr',partMat(col,'plain',0),l)}
  if(s===7){let c=fxClear(col),q=shell([[0,fh/2,Q-.002,W,fh,.004,.001]],fh,c);q.castShadow=false}
  if(s===8){let n=Math.max(2,Math.round(fh/.038)),e=fh/n;shell(Array.from({length:n},(_,i)=>[0,e*(i+.5),Q-t/2,W,e*.62,t,.001]))}
  if(s===9){shell([],fh);cut(g,'sc',m,p=>{p.moveTo(-w,0);p.lineTo(w,0);p.lineTo(w,fh);p.lineTo(w*.62,fh);p.quadraticCurveTo(0,fh*.10,-w*.62,fh);p.lineTo(-w,fh);p.closePath()},t,Q-t,null,.001)}
 },
 peg({s,f,K,g,W,H,col}){
  let {R,L,tube,cut}=K,m=partMat(col,f===2?'plainwood':'plain',0),dark=partMat(f===0?'#8a857c':'#3a3733','plain',0),met=partMat('#b08d57','metal',0),t=.012,z0=.012,back=()=>R(g,'bk',m,[[0,H/2,z0+t/2,W,H,t,.003],[-W*.36,H/2,z0/2,.030,H*.8,z0,0],[W*.36,H/2,z0/2,.030,H*.8,z0,0]]),z=z0+t
  let dots=(ex,ey,w,h,r)=>{let l=[],n=Math.max(2,Math.floor((W-.05)/ex)),k=Math.max(1,Math.floor((H-.05)/ey));for(let i=0;i<=n;i++)for(let j=0;j<=k;j++)l.push([(i-n/2)*ex,H/2+(j-k/2)*ey,z+.0002,w,h,.0012,r]);R(g,'dt',dark,l)},pegs=(x,y,l=.055,mm=met)=>L(g,'pg'+l,mm,[[0,0],[.0055,0],[.0055,l],[.009,l],[.009,l+.005],[0,l+.006]],x,y,z,16)
  if(s===0||s===6){back();dots(.05,.05,.008,.008,.0006);if(s===6){let y=H*.36,w=Math.min(W*.55,.45);R(g,'sh',partMat('#c9a97c','plainwood',0),[[-W/2+w/2+.05,y,z+.055,w,.014,.11,.002]])}pegs(W*.30,H*.68);pegs(W*.18,H*.68)}
  if(s===1){back();dots(.04,.07,.006,.026,.0005);pegs(W*.25,H*.66);pegs(-W*.25,H*.66)}
  if(s===2){let n=Math.max(2,Math.round(H/.09)),e=H/n;R(g,'sw',m,Array.from({length:n},(_,i)=>[0,e*(i+.5),.012,W,e-.010,.018,.002]));R(g,'gr',dark,[[0,H/2,.003,W-.004,H-.004,.006,0]]);R(g,'hk',met,[-.26,0,.26].flatMap(x=>[[x*W,H-e-.010,.028,.030,.030,.003,.001],[x*W,H-e-.022,.045,.008,.004,.036,.001],[x*W,H-e-.013,.062,.008,.020,.003,.001]]))}
  if(s===3){let l=[],n=Math.max(2,Math.round(W/.05)),k=Math.max(2,Math.round(H/.05));for(let i=0;i<=n;i++)l.push([-W/2+.003+(W-.006)*i/n,H/2,.016,i%n?.0028:.006,H,i%n?.0028:.006,.0005]);for(let i=0;i<=k;i++)l.push([0,.003+(H-.006)*i/k,.0185,W,i%k?.0028:.006,i%k?.0028:.006,.0005]);for(let x of [-1,1])for(let y of [.12,.88])l.push([x*W*.42,H*y,.008,.012,.012,.016,.001]);R(g,'wr',partMat(col,'plain',0),l)}
  if(s===4){let bar=partMat(col,'plain',0);for(let y of [H*.22,H*.80]){tube(g,bar,[[-W/2+.006,y,.040],[W/2-.006,y,.040]],.0058,false);for(let e of [-1,1])L(g,'ps',bar,[[0,0],[.013,0],[.013,.004],[.005,.006],[.005,.040],[0,.040]],e*(W/2-.03),y,0,18)}let n=Math.max(3,Math.round(W/.14));for(let i=0;i<n;i++){let x=-W/2+W*(i+.5)/n,y=H*.80;tube(g,bar,[[x,y+.008,.034],[x,y+.010,.044],[x,y-.004,.048],[x,y-.040,.046],[x,y-.056,.058],[x,y-.044,.072]],.0026)}}
  if(s===5){R(g,'mg',partMat(col,'metal',0),[[0,H/2,.005,W,H,.010,.002]]);let n=Math.max(2,Math.min(6,Math.round(W/.16)));for(let i=0;i<n;i++){let x=-W/2+W*(i+.5)/n;L(g,'tn',partMat(f===0?'#c9c7c2':'#b08d57','metal',0),[[0,.010],[.030,.010],[.030,.034],[.026,.035],[0,.034]],x,H*.68,0,28);L(g,'tg',partMat('#3a3733','plain',0),[[0,.010],[.013,.010],[.013,.018],[0,.019]],x,H*.28,0,20)}}
  if(s===7){R(g,'bk',m,[[0,H/2,.009,W,H,.018,.004]]);let n=Math.max(3,Math.round(W/.12)),k=Math.max(2,Math.round(H/.14)),p=partMat('#d8b98c','plainwood',0);for(let i=0;i<n;i++)for(let j=0;j<k;j++){let q=L(g,'wp',p,[[0,0],[.008,0],[.008,.058],[.006,.062],[0,.062]],-W/2+W*(i+.5)/n,H*(j+.5)/k,.016,18);q.rotation.x=-.10}}
  if(s===8){let n=Math.max(4,Math.round(W/.048)),e=W/n;R(g,'sl',m,[...Array.from({length:n},(_,i)=>[-W/2+e*(i+.5),H/2,.020,e*.56,H,.016,.002]),[0,H*.15,.006,W-.02,.034,.012,.001],[0,H*.85,.006,W-.02,.034,.012,.001]]);R(g,'hk',met,[-.3,0,.3].flatMap(x=>[[x*W,H*.70,.029,.018,.050,.003,.001],[x*W,H*.70-.023,.045,.018,.003,.034,.001],[x*W,H*.70-.013,.061,.018,.022,.003,.001]]))}
  if(s===9){R(g,'bk',partMat(col,'knit',0),[[0,H/2,.006,W,H,.012,.004]]);let n=Math.max(2,Math.round(W/.24)),e=(W-.03)/n,l=[];for(let i=0;i<n;i++)l.push([-W/2+.015+e*(i+.5),H*.24,.022,e-.016,H*.36,.020,.008]);R(g,'pk',partMat(f===2?'#7a4a2c':'#a9764a','leather',0),l);for(let e2 of [-1,1])L(g,'ey',met,[[.004,.011],[.009,.011],[.009,.0135],[.004,.0135]],e2*(W/2-.022),H-.022,0,18)}
 },
 board({s,f,K,g,W,H,col}){
  let {R,L}=K,m=col?partMat(col,f===4||f===0?'plain':'metal',0):'wood',e=s===1||s===2||s===4?.022:.012,z=.010,face=(x,w,mm,id='fc')=>R(g,id,mm,[[x,H/2,z,w,H-2*e+.002,.006,0]]),frame=()=>R(g,'fr',m,[[-(W-e)/2,H/2,.009,e,H,.018,.002],[(W-e)/2,H/2,.009,e,H,.018,.002],[0,e/2,.009,W-2*e,e,.018,.002],[0,H-e/2,.009,W-2*e,e,.018,.002]]),iw=W-2*e
  frame()
  if(s===0||s===9)face(0,iw,partMat('#fafaf8','plain',0));if(s===1)face(0,iw,partMat('#2c3a35','plain',0));let cork=(x,w,id)=>{face(x,w,partMat('#c4935a','plain',0),id);let l=[],n=Math.min(900,Math.round(w*(H-2*e)*2600)),q=7;for(let i=0;i<n;i++){q=(q*1103515245+12345)%2147483648;let a=q/2147483648;q=(q*1103515245+12345)%2147483648;let b=q/2147483648,k=.003+.005*((i*.618)%1);l.push([x+(a-.5)*(w-.012),e+.006+b*(H-2*e-.012),z+.0031,k,k*(.5+(i*.37)%1*.6),.0004,0])}for(let j of [0,1])R(g,'ck'+id+j,partMat(['#93622f','#ddb27c'][j],'plain',0),l.filter((_,i)=>i%2===j))}
  if(s===2)cork(0,iw,'fc');if(s===3){let q=face(0,iw,fxFrosted());q.castShadow=false;for(let x of [-1,1])for(let y of [-1,1])L(g,'pt',partMat('#c9c7c2','metal',0),[[0,.012],[.008,.012],[.008,.018],[0,.019]],x*(W/2-.034),H/2+y*(H/2-.034),0,20)}
  if(s===4)face(0,iw,partMat('#8b8a83','knit',0));if(s===5)face(0,iw,partMat('#a9abac','metal',0))
  if(s===6){cork(-iw/4,iw/2,'fa');face(iw/4,iw/2,partMat('#fafaf8','plain',0),'fb');R(g,'jn',m,[[0,H/2,.012,.008,H-2*e,.012,.001]])}
  if(s===7){face(0,iw,partMat('#fafaf8','plain',0));let l=[],h=H-2*e,hd=h*.14,c=partMat('#4a4742','plain',0);for(let i=0;i<=7;i++)l.push([-iw/2+iw*i/7,e+(h-hd)/2,.0133,.0014,h-hd,.0006,0]);for(let j=0;j<=5;j++)l.push([0,e+(h-hd)*j/5,.0133,iw,.0014,.0006,0]);l.push([-iw*.32,H-e-hd*.5,.0133,iw*.26,hd*.34,.0006,0]);R(g,'ln',c,l)}
  if(s===8){let n=Math.max(6,Math.round((H-2*e)/.018)),h=(H-2*e)/n;R(g,'lt',partMat('#2b2a28','plain',0),[[0,H/2,.006,iw,H-2*e,.004,0],...Array.from({length:n},(_,i)=>[0,e+h*(i+.5),.011,iw,h*.70,.008,.001])])}
  if(s===5||s===4||s===0){for(let [x,y] of [[-.34,.80],[-.24,.80],[.36,.30]])L(g,'mg',partMat(s===4?'#b08d57':'#e8632a',s===4?'metal':'plain',0),[[0,.0125],[.009,.0125],[.009,.018],[0,.0195]],x*W,e+(H-2*e)*y,0,20)}
  if(s===9){R(g,'tr',m,[[0,.004,.036,W*.62,.004,.044,.001],[0,.010,.057,W*.62,.014,.003,.001]]);for(let [x,c] of [[-.14,'#2a2826'],[.02,'#e8632a']]){let q=L(g,'pn'+c,partMat(c,'plain',0),[[0,0],[.0065,0],[.0065,.105],[.004,.112],[0,.112]],x*W,.0135,.036,14);q.rotation.y=Math.PI/2}}
 },
 // on a top: x to the right, y to the back, z up
 organ({s,f,K,g,W,H,Q,col}){
  let {R,L,tube}=K,m=partMat(col,f===2?'plainwood':'plain',0),w=W/2,q=Q/2,t=.007,met=partMat('#b08d57','metal',0),walls=(h,l=[])=>[[0,0,t/2,W,Q,t,.002],[0,-q+t/2,h/2,W,t,h,.002],[0,q-t/2,h/2,W,t,h,.002],[-w+t/2,0,h/2,t,Q,h,.002],[w-t/2,0,h/2,t,Q,h,.002],...l]
  if(s===0)R(g,'a',m,walls(Math.min(H,.030)))
  if(s===1)R(g,'a',m,walls(Math.min(H,.050),[-1,1].map(e=>[e*W/6,0,Math.min(H,.050)/2,t,Q-2*t,Math.min(H,.050)*.92,.001])))
  if(s===2)R(g,'a',m,[[0,0,t/2,W,Q,t,.002],[-w+t/2,0,H/2,t,Q,H,.002],[0,0,H/2,t,Q,H,.002],[w-t/2,0,H*.30,t,Q,H*.60,.002],[-w/2,-q+t/2,H/2,w,t,H,.002],[-w/2,q-t/2,H/2,w,t,H,.002],[w/2,-q+t/2,H*.30,w,t,H*.60,.002],[w/2,q-t/2,H*.30,w,t,H*.60,.002]])
  if(s===3){R(g,'a',m,[[0,0,t/2,W,Q,t,.002],[0,0,H-t/2,W,Q,t,.002],[0,q-t/2,H/2,W,t,H,.002],[-w+t/2,0,H/2,t,Q,H,.002],[w-t/2,0,H/2,t,Q,H,.002],[0,0,H/2,t,Q,H,.001]]);let l=[];for(let e of [-1,1])l.push([e*w/2,-q+.004,H/2,w-t*1.7,.010,H-2*t-.004,.002]);R(g,'d',partMat(f===2?'#c9a97c':'#a9764a','plainwood',0),l);for(let e of [-1,1]){let k=L(g,'k',met,[[0,0],[.005,0],[.005,.008],[.008,.012],[0,.015]],e*w/2,-q-.001,H/2,16);k.rotation.x=Math.PI/2}}
  if(s===4){let l=[],n=3;for(let i=0;i<n;i++){let y0=-q+Q*i/n,d=Q/n,h=H*(.45+.275*i);l.push([0,y0+t/2,h/2,W,t,h,.002],[-w+t/2,y0+d/2,h/2,t,d,h,.002],[w-t/2,y0+d/2,h/2,t,d,h,.002])}l.push([0,q-t/2,H/2,W,t,H,.002],[0,0,t/2,W,Q,t,.001]);R(g,'a',m,l)}
  if(s===5){let r=Math.min(q,w/2)-.002;for(let [x,h] of [[-w+r,H],[w-r,H*.68]])L(g,'c'+h,m,[[0,0],[r,0],[r,h],[r-.004,h],[r-.004,.006],[0,.006]],x,0,0,40)}
  if(s===6)R(g,'a',m,[[0,0,t/2,W,Q,t,.002],...[-1,-1/3,1/3,1].map((e,i)=>[e*(w-t/2),0,H*(.62+.127*i),t,Q,H*(1.24+.253*i)/1,.002]).map(([x,y,z,a,b,c,r])=>{let h=Math.min(H,c/2+.002);return [x,y,h/2+.001,a,b,h,r]}),[0,q-t/2,H*.25,W,t,H*.5,.001]])
  if(s===7){let c=partMat(f===2?'#8a5430':col,'leather',0),h=Math.min(H,.032);R(g,'a',c,[[0,0,.004,W-.02,Q-.02,.008,.003],[0,-q+.006,h/2,W-.04,.008,h,.003],[0,q-.006,h/2,W-.04,.008,h,.003],[-w+.006,0,h/2,.008,Q-.04,h,.003],[w-.006,0,h/2,.008,Q-.04,h,.003]]);for(let x of [-1,1])for(let y of [-1,1])L(g,'s',met,[[0,0],[.006,0],[.006,.003],[0,.004]],x*(w-.014),y*(q-.014),h*.70,16)}
  if(s===8){R(g,'a',m,walls(H-.012));R(g,'l',partMat(f===2?'#c9a97c':'#a9764a','plainwood',0),[[0,0,H-.006,W+.004,Q+.004,.012,.003]]);L(g,'k',met,[[0,0],[.007,0],[.007,.008],[.010,.012],[.008,.018],[0,.019]],0,0,H,20)}
  if(s===9){let c=R(g,'a',fxClear(col),walls(H,[[0,0,H/2,.004,Q-2*t,H*.94,0],[0,0,H/2,W-2*t,.004,H*.94,0]]));c.castShadow=false}
 },
 divider({s,f,K,g,add,W,H,col}){
  let {R,L,tube,cut,rr}=K,m=partMat(col,f===2?'plainwood':'plain',0),w=W/2,d=.13,up=(id,draw,x,mm=m,t=.018)=>{let q=cut(g,id,mm,draw,t,0,null,.002);q.rotation.set(Math.PI/2,Math.PI/2,0,'YXZ');q.position.set(x,0,0);return q}
  // a board across the depth: drawn with x to the back and y up
  let across=(id,draw,x,mm=m,t=.018)=>{let p=new T.Group();p.position.set(x-t/2,0,0);p.matrixAutoUpdate=false;p.matrix.makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)).setPosition(x-t/2,0,0);g.add(p);return cut(p,id,mm,draw,t,0,null,.002)}
  let panel=(id,mm,t=.016,list)=>R(g,id,mm,list||[[0,0,H/2+.004,W,t,H-.008,Math.min(.004,t/3)]]),clip=()=>R(g,'cl',partMat('#c9c7c2','metal',0),[-1,1].map(e=>[e*W*.32,0,.008,.036,.044,.016,.002]))
  if(s===0)for(let e of [-1,1])R(g,'l'+e,partMat(col,'plain',0),[[e*(w-.0015),0,H/2,.003,d,H,.001],[e*(w-.05),0,.0015,.10,d,.003,.001]])
  if(s===1)for(let e of [-1,1])across('hc'+e,p=>{let r=Math.min(H,.14);p.moveTo(-r,0);p.lineTo(r,0);p.absarc(0,0,r,0,Math.PI,false)},e*(w-.012),m,.024)
  if(s===2)for(let e of [-1,1]){let q=cut(g,'tr'+e,m,p=>{let b=Math.min(.12,W*.34);p.moveTo(0,0);p.lineTo(-e*b,0);p.lineTo(0,H);p.closePath()},d*.7,0,null,.002);q.rotation.x=Math.PI/2;q.position.set(e*w,d*.35,0)}
  if(s===3){panel('p',partMat(col,'knit',0),.026);clip()}
  if(s===4){let n=Math.max(3,Math.round(W/.040)),e=W/n;panel('p',m,0,[...Array.from({length:n},(_,i)=>[-w+e*(i+.5),0,H/2+.008,e*.58,.016,H-.016,.002]),[0,0,.008,W,.030,.016,.002],[0,0,H-.008,W,.020,.016,.002]])}
  if(s===5){let e=.022;panel('p',m,0,[[-w+e/2,0,H/2,e,.022,H,.002],[w-e/2,0,H/2,e,.022,H,.002],[0,0,e/2,W-2*e,.022,e,.002],[0,0,H-e/2,W-2*e,.022,e,.002]]);panel('c',partMat('#d9bd8f','cane',0),0,[[0,0,H/2,W-2*e+.004,.005,H-2*e+.004,0]])}
  if(s===6){let c=partMat(col,'plain',0),r=Math.min(H*.98,.20);for(let i=0;i<6;i++){let x=-w+.006+(W-.012)*i/5;tube(g,c,[[x,-d/2,.004],[x,-d/2+.004,r*.62],[x,0,r],[x,d/2-.004,r*.62],[x,d/2,.004]],.0036)}R(g,'b',c,[[0,-d/2,.004,W,.008,.008,.002],[0,d/2,.004,W,.008,.008,.002]])}
  if(s===7){let q=panel('p',fxFrosted(),.008);q.castShadow=false;clip()}
  if(s===8){let q=cut(g,'rp',m,rr(W,H,Math.min(.06,H*.3,W*.2),H/2),.018,0,null,.003);q.rotation.x=Math.PI/2;q.position.y=.009;R(g,'ft',partMat('#c9c7c2','metal',0),[-1,1].map(e=>[e*W*.32,0,.003,.040,.10,.006,.001]))}
  if(s===9)for(let e of [-1,1])R(g,'bl'+e,m,[[e*(w-.035),0,Math.min(H,.16)/2,.070,.10,Math.min(H,.16),.004]])
 },
 stand({s,K,g,met,f}){
  let {R,L,tube,cut}=K,oak=partMat('#c9a97c','plainwood',0),dark=partMat('#2b2a28','plain',0),lean=(id,m,w,h,t,y,z,a=.34,lip=.020)=>{let p=new T.Group();p.position.set(0,y,z);p.rotation.x=-a;g.add(p);R(p,id,m,[[0,0,h/2,w,t,h,.002],[0,-lip/2,t/2,w,lip,t,.001]]);return p}
  if(s===0){R(g,'b',oak,[[0,0,.011,.18,.075,.022,.006]]);R(g,'g',dark,[[0,-.008,.0222,.15,.013,.0008,0]]);R(g,'t',met,[[0,.024,.0235,.15,.004,.003,.001]])}
  if(s===1){R(g,'b',met,[[0,.02,.002,.13,.12,.004,.001]]);lean('p',met,.13,.15,.004,-.030,.004)}
  if(s===2){R(g,'b',met,[[0,0,.004,.014,.13,.008,.001],[0,-.055,.004,.12,.020,.008,.002]]);lean('p',met,.10,.16,.005,-.045,.006);tube(g,met,[[0,.060,.006],[0,.030,.13]],.0045,false)}
  if(s===3)for(let e of [-1,1])tube(g,met,[[e*.05,-.075,.026],[e*.05,-.070,.005],[e*.05,-.030,.004],[e*.05,.055,.004],[e*.05,.050,.030],[e*.035,.028,.13],[0,.022,.155]],.0036)
  if(s===4){L(g,'b',met,[[0,0],[.075,0],[.075,.008],[.070,.012],[0,.012]],0,0,0,44);L(g,'n',met,[[0,.012],[.012,.012],[.012,.030],[0,.030]]);lean('p',met,.12,.14,.006,-.018,.028,.30)}
  if(s===5){L(g,'b',met,[[0,0],[.080,0],[.080,.008],[.074,.013],[0,.013]],0,0,0,44);tube(g,met,[[0,.02,.012],[0,.035,.12],[0,.020,.22],[0,-.010,.28]],.0068);let p=new T.Group();p.position.set(0,-.020,.29);p.rotation.x=-.45;g.add(p);R(p,'h',met,[[0,0,0,.10,.012,.022,.004],[-.052,-.004,0,.010,.022,.040,.003],[.052,-.004,0,.010,.022,.040,.003]])}
  if(s===6){lean('p',oak,.32,.22,.012,-.050,.004,.50,.030);R(g,'b',oak,[[0,.045,.006,.30,.10,.012,.003]]);tube(g,met,[[-.10,.075,.012],[-.10,.040,.13]],.004,false);tube(g,met,[[.10,.075,.012],[.10,.040,.13]],.004,false)}
  if(s===7){for(let e of [-1,1]){tube(g,met,[[e*.11,-.10,.006],[e*.11,.10,.006],[e*.11,.09,.11],[e*.11,-.10,.060],[e*.11,-.118,.075]],.0055,false)}R(g,'x',met,[[0,.09,.008,.22,.014,.008,.002],[0,.085,.104,.22,.014,.008,.002],[0,-.085,.064,.22,.014,.008,.002]])}
  if(s===8){R(g,'b',oak,[[0,0,.010,.26,.10,.020,.005]]);for(let e of [-1,1]){let p=new T.Group();p.position.set(e*.064,-.010,.020);p.rotation.x=-.28;g.add(p);R(p,'q',met,[[0,0,.065,.095,.004,.13,.001],[0,-.010,.002,.095,.022,.004,.001]])}}
  if(s===9){L(g,'b',met,[[0,0],[.065,0],[.065,.008],[.060,.012],[0,.012]],0,0,0,40);tube(g,met,[[0,0,.010],[0,0,.24]],.0065,false);tube(g,met,[[-.045,0,.240],[-.022,0,.256],[0,0,.260],[.022,0,.256],[.045,0,.240]],.0095)}
 },
 // no screen: only what is fixed on the top. The plate is a VESA plate 10 × 10 cm
 arm({s,K,g,met}){
  let {R,L,tube}=K,dark=partMat('#2b2a28','plain',0),pole=(x,h,y=0)=>L(g,'po'+h,met,[[0,0],[.034,0],[.034,.010],[.0175,.014],[.0175,h],[0,h+.002]],x,y,0,30),hub=(x,y,z,h=.05)=>L(g,'hu'+h,met,[[0,0],[.024,0],[.024,h],[0,h]],x,y,z,28)
  let bar=(a,b,w=.034,t=.026)=>{let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),q=R(g,'ar'+[a,b].join(),met,[[l/2,0,0,l,t,w,.008]]);q.position.set(...a);q.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(...d).normalize());return q},vesa=(x,y,z,w=.115)=>R(g,'ve'+[x,y,z].join(),dark,[[x,y,z,w,.006,.115,.002],[x,y+.016,z,.040,.028,.040,.004],...[-1,1].flatMap(i=>[-1,1].map(j=>[x+i*.0375,y-.0036,z+j*.0375,.008,.002,.008,0]))]),clamp=(x=0)=>R(g,'cm'+x,met,[[x,0,.004,.090,.090,.008,.002]])
  if(s===0){clamp();pole(0,.20);hub(0,0,.20);bar([0,0,.225],[.20,.05,.225]);hub(.20,.05,.200,.09);bar([.20,.05,.275],[.06,-.13,.275]);vesa(.06,-.165,.275)}
  if(s===1){clamp();pole(0,.40);bar([0,0,.33],[0,-.05,.33]);vesa(0,-.085,.33)}
  if(s===2){clamp();pole(0,.38);hub(0,0,.30,.06);for(let e of [-1,1]){bar([0,0,.33],[e*.26,.02,.33]);bar([e*.26,.02,.33],[e*.26,-.06,.33]);vesa(e*.26,-.09,.33)}}
  if(s===3){clamp();pole(0,.10);hub(0,0,.10,.07);bar([0,0,.15],[.13,.06,.36],.046,.040);hub(.13,.06,.35,.05);bar([.13,.06,.38],[.0,-.13,.33],.044,.036);vesa(0,-.165,.33)}
  if(s===4){for(let e of [-1,1]){clamp(e*.30);pole(e*.30,.36)}R(g,'bm',met,[[0,0,.34,.66,.030,.040,.006]]);for(let e of [-1,1])vesa(e*.16,-.034,.34)}
  if(s===5){R(g,'bp',met,[[0,0,.005,.26,.18,.010,.004]]);pole(0,.36);bar([0,0,.30],[0,-.05,.30]);vesa(0,-.085,.30)}
  if(s===6){clamp();pole(0,.22);bar([0,0,.20],[.16,.02,.20]);hub(.16,.02,.175,.05);bar([.16,.02,.215],[.02,-.10,.215]);R(g,'ty',met,[[.02,-.18,.236,.30,.24,.006,.003],[.02,-.298,.246,.30,.006,.022,.001]])}
  if(s===7){clamp();pole(0,.72);for(let z of [.26,.60]){bar([0,0,z],[0,-.05,z]);vesa(0,-.085,z)}}
  if(s===8){clamp();pole(0,.26);bar([0,0,.23],[.0,-.12,.23]);vesa(0,-.155,.23)}
  if(s===9){clamp();tube(g,met,[[0,0,.008],[0,.03,.12],[.03,.05,.24],[.05,-.02,.32],[.04,-.08,.33]],.0085);R(g,'cl',met,[[.04,-.09,.33,.13,.012,.024,.004],[-.027,-.098,.33,.010,.026,.044,.003],[.107,-.098,.33,.010,.026,.044,.003]])}
 },
 vent({s,f,K,g,W,H,met}){
  let {R,L,cut}=K,e=.008,w=W-2*e,h=H-2*e,z=.004,dark=partMat(f?'#231a14':'#7b756b','plain',0);R(g,'bk',dark,[[0,H/2,.0008,W-.004,H-.004,.0012,0]]);R(g,'fr',met,[[-(W-e)/2,H/2,z,e,H,.008,.001],[(W-e)/2,H/2,z,e,H,.008,.001],[0,e/2,z,w,e,.008,.001],[0,H-e/2,z,w,e,.008,.001]])
  let grid=(ex,ey)=>[Math.max(1,Math.round(w/ex)),Math.max(1,Math.round(h/ey))],sheet=(id,holes,m=met)=>add2(id,holes,m),add2=(id,holes,m)=>cut(g,id,m,p=>{p.moveTo(-w/2,e);p.lineTo(w/2,e);p.lineTo(w/2,H-e);p.lineTo(-w/2,H-e);p.closePath();for(let q of holes()){let c=new T.Path();q(c);p.holes.push(c)}},.003,.002)
  if(s===0){let n=Math.max(2,Math.round(h/.016)),k=h/n,q=Array.from({length:n},(_,i)=>[0,e+k*(i+.5),.0045,w,k*.60,.005,.001]);R(g,'a',met,q)}
  if(s===1){let n=Math.max(3,Math.round(w/.016)),k=w/n;R(g,'a',met,Array.from({length:n},(_,i)=>[-w/2+k*(i+.5),H/2,.0045,k*.55,h,.005,.001]))}
  if(s===2||s===9){let [n,k]=s===2?grid(.016,.016):[Math.max(1,Math.floor(w/(h*1.12))),1],r=s===2?Math.min(w/n,h/k)*.32:h*.40;sheet('h',()=>Array.from({length:n*k},(_,i)=>c=>c.absarc(-w/2+w*(i%n+.5)/n,e+h*(Math.floor(i/n)+.5)/k,r,0,Math.PI*2,true)))}
  if(s===3){let [n,k]=grid(.050,.018),a=w/n*.40,b=h/k*.24;sheet('s',()=>Array.from({length:n*k},(_,i)=>c=>{let x=-w/2+w*(i%n+.5)/n,y=e+h*(Math.floor(i/n)+.5)/k;c.moveTo(x-a+b,y-b);c.lineTo(x+a-b,y-b);c.absarc(x+a-b,y,b,-Math.PI/2,Math.PI/2,false);c.lineTo(x-a+b,y+b);c.absarc(x-a+b,y,b,Math.PI/2,Math.PI*1.5,false)}))}
  if(s===4){let r=Math.min(.0115,h/3.6),dx=r*1.74,dy=r*1.5,l=[];for(let j=0;j*dy<h-2*r+.001;j++)for(let i=0;i*dx+(j%2?dx/2:0)<w-2*r+.001;i++)l.push([i*dx+(j%2?dx/2:0),j*dy]);let mx=Math.max(...l.map(q=>q[0])),my=Math.max(...l.map(q=>q[1]));sheet('x',()=>l.map(([x,y])=>c=>{for(let a=0;a<6;a++){let t=Math.PI/6+a*Math.PI/3;c[a?'lineTo':'moveTo'](x-mx/2+Math.cos(t)*r*.84,H/2+y-my/2+Math.sin(t)*r*.84)}c.closePath()}))}
  if(s===5){let [n,k]=grid(.018,.018),l=[];for(let i=1;i<n;i++)l.push([-w/2+w*i/n,H/2,.0045,.0028,h,.004,0]);for(let j=1;j<k;j++)l.push([0,e+h*j/k,.0045,w,.0028,.004,0]);R(g,'a',met,l)}
  if(s===6)R(g,'a',partMat('#d9bd8f','cane',0),[[0,H/2,.0042,w+.002,h+.002,.002,0]])
  if(s===7){let n=Math.max(3,Math.round((w+h)/.018));sheet('d',()=>{let l=[],b=.0052;for(let i=1;i<n;i++){let c0=(w+h)*i/n,x0=Math.max(0,c0-h),x1=Math.min(w,c0);let y0=c0-x0,y1=c0-x1;if(x1-x0<.012)continue;let u=.0045;l.push(c=>{let A=[x0+u,y0-u],B=[x1-u,y1+u],k=b*.707;c.moveTo(-w/2+A[0]-k,e+A[1]-k);c.lineTo(-w/2+A[0]+k,e+A[1]+k);c.lineTo(-w/2+B[0]+k,e+B[1]+k);c.lineTo(-w/2+B[0]-k,e+B[1]-k);c.closePath()})}return l.filter((_,i)=>i>0&&i<l.length-1)})}
  if(s===8){let n=Math.max(1,Math.round(h/.022));for(let j=0;j<=n;j++){let y=e+h*(j+.5)/(n+1),k=Math.max(2,Math.round(w/.05)),pts=[];for(let i=0;i<=k*4;i++)pts.push([-w/2+w*i/(k*4),y+Math.sin(i/4*Math.PI*2)*h/(n+1)*.28,.0045]);K.tube(g,met,pts,.0022)}}
 },
 deco({s,f,K,g,add,W,H,col}){
  let {R,L,tube,cut}=K,m=f&&col?mat(col,true,0):'wood',b=.006,back=()=>R(g,'bk',m,[[0,H/2,b/2,W,H,b,.001]]),frame=(e,z,d,i=0)=>[[-(W-e)/2+i,H/2,z,e,H-2*i,d,.002],[(W-e)/2-i,H/2,z,e,H-2*i,d,.002],[0,e/2+i,z,W-2*e-2*i,e,d,.002],[0,H-e/2-i,z,W-2*e-2*i,e,d,.002]]
  if(s===0||s===1){back();let e0=s?.024:.032,n=Math.max(3,Math.round(W/e0)),e=W/n;R(g,'a',m,Array.from({length:n},(_,i)=>[-W/2+e*(i+.5),H/2,b+(s?.005:.007),s?e-.001:e*.60,H,s?.012:.014,s?.0058:.001]))}
  if(s===2){back();R(g,'a',m,frame(.022,b+.005,.010))}
  if(s===3){back();R(g,'a',m,[...frame(.018,b+.006,.012),...frame(.012,b+.004,.008,.045)])}
  if(s===4||s===5){back();let e=s===4?.045:.070,L0=[],n=Math.max(2,Math.round(W/(e*2))),cw=W/n;
   if(s===4){let k=Math.ceil(H/e)+3;for(let i=0;i<n*2;i++){let x0=-W/2+cw/2*i,up=i%2?-1:1;for(let j=-3;j<k;j++)L0.push([x0,x0+cw/2,j*e,up])}
    let g2=cached('fx-herr'+[W,H],()=>{let shapes=[];for(let [x0,x1,y0,up] of L0){let dy=(x1-x0)*.9,p=[[x0,up>0?y0:y0+dy],[x1,up>0?y0+dy:y0],[x1,(up>0?y0+dy:y0)+e*.88],[x0,(up>0?y0:y0+dy)+e*.88]].map(([x,y])=>[x,Math.max(0,Math.min(H,y))]);if(Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1]))<.003)continue;let s=new T.Shape();p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0]+(i===0||i===3?.0016:-.0016),q[1]));s.closePath();shapes.push(s)}return new T.ExtrudeGeometry(shapes,{depth:.012,bevelEnabled:false})});add(g,g2,m,0,0,b)}
   else{let k=Math.max(1,Math.round(H/(e*2))),ch=H/k,g2=cached('fx-diam'+[W,H],()=>{let shapes=[];for(let i=0;i<n;i++)for(let j=0;j<k;j++){let x=-W/2+cw*(i+.5),y=ch*(j+.5),a=cw/2-.003,c=ch/2-.003,s=new T.Shape();s.moveTo(x-a,y);s.lineTo(x,y-c);s.lineTo(x+a,y);s.lineTo(x,y+c);s.closePath();shapes.push(s)}return new T.ExtrudeGeometry(shapes,{depth:.005,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelOffset:-.004,bevelSegments:1})});add(g,g2,m,0,0,b)}}
  if(s===6){let e=Math.min(.030,W*.15,H*.15);R(g,'a',m,frame(e,.009,.018));R(g,'c',partMat('#d9bd8f','cane',0),[[0,H/2,.007,W-2*e+.004,H-2*e+.004,.004,0]])}
  if(s===7){back();let n=Math.max(2,Math.round(W/.11)),k=Math.max(2,Math.round(H/.11)),x=W/n,y=H/k;R(g,'a',m,Array.from({length:n*k},(_,i)=>[-W/2+x*(i%n+.5),y*(Math.floor(i/n)+.5),b+(((i%n)+Math.floor(i/n))%2?.005:.009),x-.004,y-.004,((i%n)+Math.floor(i/n))%2?.010:.018,.003]))}
  if(s===8){back();let n=Math.max(1,Math.round(W/.16)),w=W/n;for(let i=0;i<n;i++)for(let [k,r] of [[0,1],[1,.66],[2,.34]]){let a=(w/2-.004)*r,h=Math.max(a+.01,(H-.012)*(1-.10*k)-(k?.0:0));let q=cut(g,'ar'+k,m,p=>{p.moveTo(-a,.004);p.lineTo(a,.004);p.lineTo(a,h-a);p.absarc(0,h-a,a,0,Math.PI,false);p.lineTo(-a,.004)},.008,0,null,.002);q.position.set(-W/2+w*(i+.5),0,b+.002+k*.0072)}}
  if(s===9){back();let n=15,g2=cached('fx-sun'+[W,H],()=>{let shapes=[],Rm=Math.hypot(W/2,H),pt=(t,r)=>{let c=Math.cos(t),d=Math.sin(t),m=Math.min(r,c?W/2/Math.abs(c):1e9,d>0?H/d:1e9);return [c*m,d*m]};for(let i=0;i<n;i++){let a0=Math.PI*i/n+.018,a1=Math.PI*(i+1)/n-.018,r0=Math.min(W*.10,H*.22),s=new T.Shape(),c=[pt(a0,Rm),pt(a1,Rm)],corner=[[W/2,H],[-W/2,H]].filter(([x,y])=>{let t=Math.atan2(y,x);return t>a0&&t<a1});let l=[pt(a0,r0),c[0],...corner,c[1],pt(a1,r0)];l.forEach((q,j)=>s[j?'lineTo':'moveTo'](...q));s.closePath();shapes.push(s)}return new T.ExtrudeGeometry(shapes,{depth:.012,bevelEnabled:false})});add(g,g2,m,0,0,b);let r=Math.min(W*.10,H*.22)-.008;cut(g,'so',m,p=>{p.moveTo(-r,0);p.lineTo(r,0);p.absarc(0,0,r,0,Math.PI,false)},.016,b)}
 },
 // bottles lie across, 9 cm wide each, about 10 kg for every six: the fixing goes into the frame
 wine({s,f,K,g,W,col}){
  let {R,L,tube,cut}=K,m=partMat(col,f===2?'plainwood':'plain',0),met=partMat(col,'plain',0),n=Math.max(1,Math.floor(W/.105)),e=W/n,x=i=>-W/2+e*(i+.5),q=.18,wood=partMat(f===2?col:'#a9764a','plainwood',0)
  if(s===0)for(let z of [.045,q])cut(g,'sc'+z,m,p=>{p.moveTo(-W/2,-.035);p.lineTo(W/2,-.035);p.lineTo(W/2,.022);for(let i=n-1;i>=0;i--){p.lineTo(x(i)+.038,.022);p.absarc(x(i),.022,.038,0,Math.PI,true)}p.lineTo(-W/2,.022);p.closePath()},.018,z,null,.002),R(g,'sb'+z,m,[[0,-.026,.09+z*.0,W*.3,.018,.18,.002]])
  if(s===1){R(g,'pl',met,[[0,0,.003,W,.030,.006,.002]]);for(let i=0;i<n;i++){let c=K.ring(g,met,.042,.0032,x(i),0,.075);tube(g,met,[[x(i),-.042,.004],[x(i),-.042,.075]],.0032,false);tube(g,met,[[x(i),.042,.004],[x(i),.042,.075]],.0032,false)}}
  if(s===2){R(g,'bk',wood,[[0,0,.009,W,.070,.018,.004]]);for(let i=0;i<n;i++)for(let k of [-1,1])L(g,'pg',met,[[0,.016],[.0062,.016],[.0062,.215],[.0085,.216],[.0085,.223],[0,.223]],x(i)+k*.024,-.004,0,18)}
  if(s===3){for(let z of [.050,.165]){R(g,'rl'+z,m,[[0,-.030,z,W,.026,.020,.003]]);R(g,'st'+z,m,Array.from({length:n+1},(_,i)=>[-W/2+.006+(W-.012)*i/n,-.004,z,.012,.030,.020,.003]))}R(g,'ar',m,[-1,1].map(k=>[k*(W/2-.03),-.034,.09,.022,.018,.18,.002]))}
  if(s===4){let y=.0;cut(g,'nk',m,p=>{p.moveTo(-W/2,-.060);p.lineTo(W/2,-.060);p.lineTo(W/2,.060);p.lineTo(-W/2,.060);p.closePath();for(let i=0;i<n;i++){let c=new T.Path();c.absarc(x(i),0,.0185,0,Math.PI*2,true);p.holes.push(c)}},.022,.0,null,.002).rotation.x=-.62;for(let k of [-1,1])R(g,'br'+k,met,[[k*(W/2-.02),-.045,.018,.018,.006,.040,.001],[k*(W/2-.02),0,.003,.018,.100,.006,.001]])}
  if(s===5)for(let z of [.040,.160]){let p=[];for(let i=0;i<n;i++)p.push([x(i)-e*.48,.014,z],[x(i)-e*.30,-.022,z],[x(i),-.036,z],[x(i)+e*.30,-.022,z],[x(i)+e*.48,.014,z]);tube(g,met,p,.0036);for(let k of [-1,1])tube(g,met,[[k*(W/2-.004),.014,.002],[k*(W/2-.004),.014,.160]],.0036,false)}
  if(s===6){R(g,'bk',wood,[[0,.045,.009,W,.050,.018,.004]]);let c=partMat(f===2?'#8a5430':col,'leather',0);for(let i=0;i<n;i++){for(let z of [.055])tube(g,c,[[x(i)-.004,.050,.018],[x(i)-.040,.010,.045],[x(i)-.030,-.050,.060],[x(i),-.066,.064],[x(i)+.030,-.050,.060],[x(i)+.040,.010,.045],[x(i)+.004,.050,.018]],.0055);L(g,'sn',partMat('#b08d57','metal',0),[[0,.018],[.009,.018],[.008,.024],[0,.026]],x(i),.050,0,18)}}
  if(s===7){let h=.105,l=[[0,-h/2,.12,W,.010,.24,.001],[0,h/2,.12,W,.010,.24,.001],[0,0,.003,W,h,.006,0]];for(let i=0;i<=n;i++)l.push([-W/2+.005+(W-.010)*i/n,0,.12,.010,h-.010,.24,.001]);R(g,'bx',m,l)}
  if(s===8){let p=new T.Group();p.position.set(0,.02,0);p.rotation.x=.20;g.add(p);let l=[];for(let i=0;i<=n;i++)l.push([-W/2+.007+(W-.014)*i/n,.012,.12,.014,.030,.24,.004]);l.push([0,-.006,.12,W,.010,.24,.001],[0,.004,.236,W,.030,.008,.001]);R(p,'sl',m,l)}
  if(s===9){R(g,'bk',m,[[0,.02,.14,W,.014,.28,.003],[0,.02,.006,W,.060,.012,.002]]);let k=Math.max(1,Math.round(W/.095)),c=W/k,l=[];for(let i=0;i<k;i++){let a=-W/2+c*(i+.5);for(let j of [-1,1])l.push([a+j*.017,.004,.145,.004,.020,.26,.001],[a+j*.011,-.005,.145,.016,.003,.26,.001])}R(g,'gr',met,l)}
 },
 shoe({s,f,K,g,W,Q,met}){
  let {R,L,tube,cut}=K,oak=partMat('#c9a97c','plainwood',0),p=new T.Group();p.rotation.x=.24;g.add(p);let w=W/2,sides=(y=0,to=p)=>R(to,'sd'+y,met,[-1,1].map(k=>[k*(w-.004),y,Q/2,.008,.018,Q,.002])),rods=(l,m,r=.0062,to=p)=>{for(let [y,z] of l)tube(to,m,[[-w+.004,y,z],[w-.004,y,z]],r,false)}
  if(s===0){sides();rods([[.004,Q*.36],[.004,Q*.86],[.040,Q*.94]],met);R(p,'up',met,[-1,1].map(k=>[k*(w-.004),.022,Q*.94,.008,.050,.010,.002]))}
  if(s===1){sides();let n=5;R(p,'sl',oak,Array.from({length:n},(_,i)=>[0,.012,Q*(i+.6)/n,W-.004,.010,Q/n*.62,.002]));R(p,'lp',oak,[[0,.030,Q-.006,W,.032,.010,.002]])}
  if(s===2)R(p,'pl',met,[[0,0,Q/2,W,.003,Q,.001],[0,.014,Q-.002,W,.028,.003,.001],[0,-.020,.002,W,.040,.003,.001]])
  if(s===3){sides();rods(Array.from({length:9},(_,i)=>[.006,Q*(i+.7)/9]),met,.0024);rods([[.038,Q-.004]],met,.0036);R(p,'up',met,[-1,1].map(k=>[k*(w-.004),.022,Q-.006,.008,.040,.008,.002]))}
  if(s===4){for(let y of [0,.17]){let q=new T.Group();q.position.y=y;p.add(q);sides(0,q);rods([[.004,Q*.36],[.004,Q*.88],[.036,Q*.94]],met,.0055,q)}R(g,'bk',met,[-1,1].map(k=>[k*(w-.004),.085,.004,.012,.24,.008,.002]))}
  if(s===5){p.rotation.x=0;R(p,'bk',oak,[[0,0,.009,W,.080,.018,.004]]);rods([[.010,.070]],met,.0070);for(let k of [-1,1])tube(p,met,[[k*(w-.012),.010,.014],[k*(w-.012),.010,.070]],.0070,false)}
  if(s===6){let n=Math.max(4,Math.round(Q/.03));R(p,'pl',oak,[[0,0,Q/2,W,.012,Q,.002],[0,.022,Q-.006,W,.032,.012,.002],...Array.from({length:n-1},(_,i)=>[0,.0075,Q*(i+.8)/n,W-.03,.004,.012,.0015])]);sides(-.012)}
  if(s===7){sides();rods([[.006,Q*.30],[.006,Q*.60],[.006,Q*.88],[.046,Q*.95]],oak,.0085);R(p,'up',met,[-1,1].map(k=>[k*(w-.004),.026,Q*.95,.008,.060,.012,.002]))}
  if(s===8){let n=Math.max(1,Math.round(W/.24)),l=[[0,0,Q/2,W,.012,Q,.002],[0,.018,Q-.005,W,.030,.010,.002]];for(let i=0;i<=n;i++)l.push([-w+.005+(W-.010)*i/n,.045,Q*.42,.010,.080,Q*.80,.002]);R(p,'bx',oak,l);sides(-.012)}
  if(s===9){p.rotation.x=0;let rub=partMat('#2f2e2c','plain',0);R(p,'ty',met,[[0,0,Q/2,W,.004,Q,.001],[0,.012,Q-.003,W,.024,.006,.002],[0,.012,.003,W,.024,.006,.002],[-w+.003,.012,Q/2,.006,.024,Q,.002],[w-.003,.012,Q/2,.006,.024,Q,.002]]);let n=Math.max(4,Math.round(W/.05));R(p,'rb',rub,Array.from({length:n},(_,i)=>[-w+.012+(W-.024)*(i+.5)/n,.006,Q/2,(W-.024)/n*.6,.006,Q-.03,.002]))}
 }
}
