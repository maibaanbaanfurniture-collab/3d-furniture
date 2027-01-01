// Doors stand on the floor in any wall. They share the window system: they open by any amount, let daylight in through
// the open part, and can be tapped during the walk-through. They are built from the size the customer picks.
// origin: centre of the bottom edge, wall side at z=-d/2, room side +z (same as the windows)
let yardMat
// what is seen through an open door: a garden path under trees
function yard(){
 if(yardMat)return yardMat
 let W=512,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;let x=c.getContext('2d'),R=n=>{let q=Math.sin(n*91.7)*43758.5453;return q-Math.floor(q)},g=x.createLinearGradient(0,0,0,H*.62)
 g.addColorStop(0,'#bcdcf2');g.addColorStop(.7,'#eef3e6');g.addColorStop(1,'#fdf1d0');x.fillStyle=g;x.fillRect(0,0,W,H)
 x.filter='blur(7px)';for(let [y,col,n,r] of [[.50,'#b3c79a',8,62],[.545,'#8fae74',7,54],[.585,'#6f9559',8,44]])for(let i=0;i<=n;i++){x.fillStyle=col;x.beginPath();x.arc(i*W/n+24*Math.sin(i*7+y*90),H*y+22*Math.sin(i*3.1+y*50),r*(.8+R(i+y)*.5),0,7);x.fill();x.fillRect(0,H*y+16,W,H)}
 x.filter='none';g=x.createLinearGradient(0,H*.6,0,H);g.addColorStop(0,'#86a765');g.addColorStop(1,'#55763f');x.fillStyle=g;x.fillRect(0,H*.61,W,H)
 for(let i=0;i<900;i++){let y=H*(.615+R(i)*.385),k=(y/H-.6)*2.4;x.strokeStyle=R(i+.4)<.5?'#ffffff16':'#22401c20';x.lineWidth=1+k*1.5;x.beginPath();let a=R(i+.7)*W;x.moveTo(a,y);x.lineTo(a+(R(i+.2)-.5)*10*k,y-14*k);x.stroke()}
 for(let i=0,y=.635;y<1.03;i++){let k=(y-.59)*2.5,w=W*(.10+.40*k),h=H*.026*(.35+k*1.5);x.fillStyle='#3c56302e';x.beginPath();x.ellipse(W*(.5+.03*Math.sin(i*2.1)),H*y+h*.28,w*.53,h*.55,0,0,7);x.fill();x.fillStyle=['#d9d0bf','#cfc5b2','#e0d8c8'][i%3];x.beginPath();x.ellipse(W*(.5+.03*Math.sin(i*2.1)),H*y,w*.5,h*.5,0,0,7);x.fill();y+=.030+.062*k}
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;yardMat=renderer?gardenPane(t):new T.MeshBasicMaterial({map:t});yardMat.userData.noSun=true
 if(!renderer){let f=document.createElement('canvas');f.width=W;f.height=H;let q=f.getContext('2d');q.translate(0,H);q.scale(1,-1);q.drawImage(c,0,0);yardMat.pixels=q.getImageData(0,0,W,H)}
 return yardMat
}
let paneMat,paperMat
const pane=()=>paneMat??=(()=>{let m=new T.MeshStandardMaterial({color:'#dcebee',transparent:true,opacity:.14,roughness:.03,metalness:0,side:T.DoubleSide,depthWrite:false,...(shine()?{envMap:shine(),envMapIntensity:1.2}:{})});m.userData.glass=true;return m})()
const paper=()=>paperMat??=new T.MeshStandardMaterial({color:'#fbf5e8',emissive:'#fff1d6',emissiveIntensity:.16,roughness:.95,side:T.DoubleSide})
function doorUnit(v){
 let kind=styleOf(v),st=styleBits(v),W=v.w/100,H=v.h/100,D=v.d/100,group=new T.Group(),moves=[],key=['door',products[v.id].name,v.w,v.d,v.h].join(),dir=1,at=v.open??.2
 let skins2=k=>{let l=lookFor(v,k);return {wood:skinMat(l),deep:skinMat(l,.72)}},looks={frame:skins2('frame'),door:skins2('door')},knob=lookFor(v,'handle'),deep='deep'
 function mesh(p,g,m,cast=true){let part=p===group?'frame':'door',hand=m===brass||m===black;if(typeof m==='string')m=looks[part][m];let q=new T.Mesh(m.panel?ppMesh(g):g,m);q.userData.look=hand?'handle':part;q.castShadow=cast;q.receiveShadow=true;q.userData.product=v.id;p.add(q);return q}
 let brass=knob?skinMat(knob,1,true):partMat('#b08d57','metal',0),black=knob?brass:partMat('#26231f','metal',0)
 let bar=(p,id,m,list)=>mesh(p,cached(key+id,()=>bars(list())),m)
 let hub=(x,y,z)=>{let g=new T.Group();g.position.set(x,y,z);group.add(g);return g}
 let F=Math.min(.06,W*.08),iw=W-2*F,ih=H-F-.022,y0=.014,t=Math.min(.038,D*.36),front=D/2
 // the garden behind, the frame and the threshold
 let view=new T.Mesh(viewPlane,yard());view.scale.set(iw+.02,H-F+.01,1);view.position.set(0,(H-F)/2,-D/2+.046);view.userData.view=view.userData.scenery=true;view.userData.product=v.id;group.add(view)
 bar(group,'frame','wood',()=>[[-(W-F)/2,H/2,0,F,H,D,.004],[(W-F)/2,H/2,0,F,H,D,.004],[0,H-F/2,0,iw,F,D,.004]]);bar(group,'sill',deep,()=>[[0,.006,.012,iw,.012,D-.03,.002]])
 // the way it opens: out: away from this room, right: hinged on the other side. A leaf is mirrored as a whole, so its lock stays right
 // leaves that open by themselves: ats is how far each one stands open, in the order of leafHubs()
 let ats=[],hubsOwn=[],moveBy=(p,f)=>{let i=hubsOwn.indexOf(p);if(i<0)i=hubsOwn.push(p)-1;f.leaf=i;moves.push(f)},pose=()=>{for(let f of moves)f(ats[f.leaf]??at)}
 let out=0,right=0,swings=[],swing=(p,to)=>{swings.push([p,p.position.x,p.position.z]);moveBy(p,o=>p.rotation.y=to*o*(out?-.86:1)*(right?-1:1))}
 let hand=(a,b)=>{out=a?1:0;right=b?1:0;for(let [p,x,z] of swings){p.position.set(right?-x:x,p.position.y,out?-z:z);p.scale.set(right?-1:1,1,out?-1:1)}view.position.z=out?-D/2-.004:-D/2+.046;pose()}
 let glass=(p,x,y,w,h,z=-t/2)=>{let q=mesh(p,viewPlane,pane(),false);q.scale.set(w,h,1);q.position.set(x,y,z);q.receiveShadow=false;q.userData.view=true;q.renderOrder=3;return q}
 // a lever on both faces of a leaf; x is the centre of the lock, s points back to the hinge
 let lever=(p,x,s,m=brass,y=Math.min(1,H*.48))=>{for(let f of [0,-t])bar(p,'lever'+[s,f===0,x.toFixed(3)],m,()=>{let k=f===0?1:-1,z=f;return [[x,y,z+k*.004,.038,.13,.008,.003],[x,y+.018,z+k*.022,.016,.016,.036,.004],[x-s*.052,y+.018,z+k*.042,.125,.017,.012,.004]]})}
 // stiles and rails of a leaf that is hinged at x=0 and reaches to s*w; its front face is z=0
 let rails=(w,h,s,side,list)=>[[s*side/2,y0+h/2,-t/2,side,h,t,.004],[s*(w-side/2),y0+h/2,-t/2,side,h,t,.004],...list.map(([a,b])=>[s*w/2,y0+(a+b)/2,-t/2,w-2*side,b-a,t,.004])]
 // a leaf with a pattern of craft2.js on both faces and, when it has one, a light: top, side strip, round or three small ones
 let nth=0,made=(p,f)=>{for(let q of madeOnce(key+'|'+nth++,f)){let own=q.tex==='wood';mesh(p,q.g,own?'wood':partMat(q.col,q.tex,0))}}
 let faced=(p,w,h,s,style,lite,grid)=>{
  let X0=s>0?0:-w,both=(x0,x1,a,b,how)=>made(p,m=>{let f=()=>craftFace(m,'',X0+x0,X0+x1,y0+a,y0+b,0,how,t*.5);f();m.spun(Math.PI,2*X0+x0+x1,-t,f)}),solid=(x0,x1,a,b)=>made(p,m=>m.box('',X0+x0,X0+x1,y0+a,y0+b,-t,0,.003)),view_=(x0,x1,a,b,how)=>{glass(p,X0+(x0+x1)/2,y0+(a+b)/2,x1-x0,b-a);if(how)made(p,m=>paneBars(m,X0+x0,X0+x1,y0+a,y0+b,-t*.8,-t*.2,how,grid))},q=Math.min(.10,w*.15)
  if(lite==='top'){let a=h*.56,b=h-q;both(0,w,0,a,style);solid(0,q,a,h);solid(w-q,w,a,h);solid(q,w-q,b,h);solid(q,w-q,a,a+q*.8);view_(q,w-q,a+q*.8,b,grid?'grid':null)}
  else if(lite==='arch'){let a=h*.54,b=h-q;both(0,w,0,a,style);solid(0,q,a,h);solid(w-q,w,a,h);solid(q,w-q,b,h);solid(q,w-q,a,a+q*.8);view_(q,w-q,a+q*.8,b,'arch')}
  else if(lite==='side'){let a=w*.66,b=w*.80;both(0,a,0,h,style);solid(b,w,0,h);solid(a,b,0,h*.12);solid(a,b,h*.90,h);view_(a,b,h*.12,h*.90)}
  else if(lite==='round'){let r=Math.min(w*.27,.21),c=h*.72,a=c-r-.05,b=c+r+.05;both(0,w,0,a,style);both(0,w,b,h,/^(arch|sun|half|panel3)$/.test(style)?'flat':style);made(p,m=>{let x=X0+w/2,k=u=>Math.abs(u-x)>=r?0:Math.sqrt(r*r-(u-x)**2);m.curved('',X0,X0+w,()=>y0+a,u=>y0+c-k(u),-t,0,60);m.curved('',X0,X0+w,u=>y0+c+k(u),()=>y0+b,-t,0,60);let P=arc2(x,y0+c,r+.012,r+.012,0,TAU2,40);for(let z of [.004,-t-.004])m.tube('',P.map(([u,y])=>[u,y,z]),.012,'metal','#b08d57',8)});view_(w/2-r,w/2+r,c-r,c+r)}
  else if(lite==='three'){let e=.13,x=w*.30,n=3;both(0,x,0,h,'flat');both(x+w*.40,w,0,h,'flat');for(let i=0;i<=n;i++){let a=i?h*(.42+.17*(i-1))+e:0,b=i<n?h*(.42+.17*i):h;solid(x,x+w*.40,a,b)}for(let i=0;i<n;i++)view_(x,x+w*.40,h*(.42+.17*i),h*(.42+.17*i)+e)}
  else if(lite==='twin'){let e=.10,a=w*.5-.05-e,b=w*.5-.05,c=w*.5+.05,d=w*.5+.05+e,p=h*.14,r=h*.88;solid(0,a,0,h);solid(b,c,0,h);solid(d,w,0,h);for(let [x0,x1] of [[a,b],[c,d]]){solid(x0,x1,0,p);solid(x0,x1,r,h);view_(x0,x1,p,r)}}
  else if(lite==='low'){let a=h*.50,b=h*.10;both(0,w,a,h,style);solid(0,q,0,a);solid(w-q,w,0,a);solid(q,w-q,0,b);solid(q,w-q,a-q*.6,a);view_(q,w-q,b,a-q*.6,grid?'grid':'kite')}
  else if(lite==='four'){let e=w*.20,x=w*.5,p=h*.58,g=.045;solid(0,x-e-g/2,0,h);solid(x+e+g/2,w,0,h);solid(x-e-g/2,x+e+g/2,0,p);let y=p;for(let j=0;j<2;j++){for(let s of [0,1]){let a=s?x+g/2:x-e-g/2;view_(a,a+e,y,y+e)}solid(x-g/2,x+g/2,y,y+e);y+=e;if(!j){solid(x-e-g/2,x+e+g/2,y,y+g);y+=g}}solid(x-e-g/2,x+e+g/2,y,h)}
  else both(0,w,0,h,style)}
 // what one holds: a lever as before, a long bar, a round knob, a ring
 let gripOn=(p,x,s,how=st.grip)=>{let y=Math.min(1,H*.48);if(how==='bar')for(let f of [0,-t]){let k=f===0?1:-1;bar(p,'gb'+[s,f===0,x.toFixed(3)],black,()=>[[x,y+.05,f+k*.048,.020,Math.min(.9,H*.42),.016,.004],[x,y+.05+Math.min(.33,H*.16),f+k*.022,.016,.020,.044,.003],[x,y+.05-Math.min(.33,H*.16),f+k*.022,.016,.020,.044,.003]])}
  else if(how==='knob'||how==='ring')made(p,m=>{for(let f of [0,1])m.spun(f*Math.PI,f?2*x:0,f?-t:0,()=>{if(how==='knob')m.turn('',[[0,0],[.028,0],[.028,.006],[.011,.012],[.011,.030],[.026,.040],[.029,.054],[.022,.066],[0,.070]],x,y,0,'metal','#b08d57',26,toFront2);else{m.turn('',[[0,0],[.026,0],[.026,.006],[.012,.012],[0,.018]],x,y+.03,0,'metal','#26231f',22,toFront2);m.tube('',arc2(x,y-.018,.045,.045,0,TAU2,22).map(([u,q])=>[u,q,.014]),.006,'metal','#26231f',8)}})});else lever(p,x,s,how==='dark'?black:brass)}
 // a leaf with panels in rows (from the top down, by share) and columns; the top row may be glass
 if(kind==='Tobira'&&st.face){let p=hub(-iw/2+.003,0,front-.004),w=iw-.006;faced(p,w,ih,1,st.face,st.lite,st.grid);gripOn(p,w-Math.min(.055,w*.08),1);swing(p,-1.75)}
 else if(kind==='Tobira'&&st.rows){
  let p=hub(-iw/2+.003,0,front-.004),w=iw-.006,h=ih,q=Math.min(.105,w*.14),b=Math.min(.18,h*.09),sum=st.rows.reduce((a,x)=>a+x,0),room=h-q-b-q*(st.rows.length-1),cols=st.cols||1,mid=.06,ys=[],y=h-q;for(let r of st.rows){let e=room*r/sum;ys.push([y-e,y]);y-=e+q}
  bar(p,'leaf','wood',()=>{let out=rails(w,h,1,q,[[0,b],[h-q,h],...ys.slice(0,-1).map(([a])=>[a-q,a])]),inner=w-2*q,e=(inner-mid*(cols-1))/cols
   ys.forEach(([a,c],k)=>{for(let i=1;i<cols;i++)if(!(st.glass&&!k))out.push([q+e*i+mid*(i-.5),y0+(a+c)/2,-t/2,mid,c-a,t,.004]);if(st.glass&&!k){let [gx,gy]=st.grid||[1,1];for(let i=1;i<gx;i++)out.push([q+inner*i/gx,y0+(a+c)/2,-t/2,.020,c-a,t*.7,.003]);for(let i=1;i<gy;i++)out.push([w/2,y0+a+(c-a)*i/gy,-t/2,inner,.020,t*.7,.003]);return}
    out.push([w/2,y0+(a+c)/2,-t/2,inner,c-a,t*.3,0]);for(let i=0;i<cols;i++){let g=Math.min(.03,e*.14);out.push([q+e*(i+.5)+mid*i,y0+(a+c)/2,-t/2,e-2*g,c-a-2*g,t*.78,.008])}});return out})
  if(st.glass){let [a,c]=ys[0];glass(p,w/2,y0+(a+c)/2,w-2*q,c-a)}gripOn(p,w-q/2,1);swing(p,-1.75)}
 else if(kind==='Tobira'){
  let p=hub(-iw/2+.003,0,front-.004),w=iw-.006,h=ih,q=Math.min(.105,w*.14),lock=h*.40,b=Math.min(.2,h*.1)
  bar(p,'leaf','wood',()=>{let out=rails(w,h,1,q,[[0,b],[lock,lock+q*1.2],[h-q,h]]),inner=w-2*q,mid=Math.min(.07,inner*.12)
   for(let [a,c] of [[b,lock],[lock+q*1.2,h-q]]){out.push([w/2,y0+(a+c)/2,-t/2,mid,c-a,t,.004],[w/2,y0+(a+c)/2,-t/2,inner,c-a,t*.3,0]);for(let k of [-1,1]){let e=(inner-mid)/2,g=Math.min(.03,e*.14);out.push([w/2+k*(mid+e)/2,y0+(a+c)/2,-t/2,e-2*g,c-a-2*g,t*.78,.008])}}
   return out});lever(p,w-q/2,1);swing(p,-1.75)}
 if(kind==='Hikari'&&st.face)for(let s of [-1,1]){let p=hub(s*iw/2-s*.002,0,front-.004),w=iw/2-.004;faced(p,w,ih,-s,st.face,st.lite,st.grid);if(s>0||st.grip==='bar')gripOn(p,-s*(w-Math.min(.05,w*.09)),-s);else bar(p,'bolt',brass,()=>[[w-.045,Math.min(1,H*.48),.004,.012,.16,.008,.003]]);swing(p,s*1.75)}
 else if(kind==='Hikari')for(let s of [-1,1]){
  let p=hub(s*iw/2-s*.002,0,front-.004),w=iw/2-.004,h=ih,q=Math.min(.082,w*.15),b=st.kick?h*st.kick:Math.min(.24,h*.13),e=.022,cw=(w-2*q-e)/2,n=st.grid?st.grid[1]:Math.max(2,Math.round((h-q-b)/.42)),ch=(h-q-b-e*(n-1))/n
  bar(p,'leaf'+s,'wood',()=>{let out=rails(w,h,-s,q,[[0,b],[h-q,h]]);{let c=st.grid?st.grid[0]:2;for(let i=1;i<c;i++)out.push([-s*(q+(w-2*q)*i/c),y0+(b+h-q)/2,-t/2,e,h-q-b,t*.7,.004])}for(let i=1;i<n;i++)out.push([-s*w/2,y0+b+i*(ch+e)-e/2,-t/2,w-2*q,e,t*.7,.004]);out.push([-s*w/2,y0+b/2,-t/2,w-2*q-.05,b-.07,t+.008,.005]);return out})
  glass(p,-s*w/2,y0+(b+h-q)/2,w-2*q,h-q-b);if(s>0||st.grip==='bar')gripOn(p,-s*(w-q/2),-s);else bar(p,'bolt',brass,()=>[[w-q/2,Math.min(1,H*.48),.004,.012,.16,.008,.003]]);swing(p,s*1.75)}
 if(kind==='Shoji'){
  let n=4,pw=iw/n+.012,th=Math.min(.024,D*.22),h=ih+.006,f=.034,kick=st.kick!=null?Math.max(f*1.4,h*st.kick):Math.min(.34,h*.17),mid=h*.52,z1=front-.006-th/2,z2=z1-th-.004
  for(let i=0;i<n;i++){let inner=i===1||i===2,x=-iw/2+iw*(i+.5)/n+(inner?(i===1?-.0063:.0063):0),p=hub(x,0,inner?z1:z2) // the two that slide meet in the middle
   bar(p,'panel','wood',()=>{let r=(a,b,d=th,c=.003)=>[0,y0+(a+b)/2,0,pw-2*f,b-a,d,c],out=[[-(pw-f)/2,y0+h/2,0,f,h,th,.003],[(pw-f)/2,y0+h/2,0,f,h,th,.003],r(0,f*1.3),r(h-f,h),r(kick,kick+f*.9),[0,y0+(f+kick)/2,0,pw-2*f,kick-f,th*.4,0]]
    let a0=kick+f*.9,a1=h-f,rows=st.grid?st.grid[1]:Math.max(3,Math.round((a1-a0)/.26)),cols=st.grid?st.grid[0]:2;for(let k=1;k<rows;k++)out.push([0,y0+a0+(a1-a0)*k/rows,th*.22,pw-2*f,.011,th*.45,.002]);for(let k=1;k<=cols;k++)out.push([-(pw-2*f)/2+(pw-2*f)*k/(cols+1),y0+(a0+a1)/2,th*.22,.011,a1-a0,th*.45,.002]);return out})
   let q=mesh(p,viewPlane,paper(),false);q.scale.set(pw-2*f,h-kick-f*1.5,1);q.position.set(0,y0+(kick+h)/2,-th*.1)
   if(inner){let s=i===1?1:-1;bar(p,'pull'+s,deep,()=>[[s*(pw/2-f/2),Math.min(.95,H*.46),th/2,.018,.10,.004,.002]]);moveBy(p,o=>p.position.x=x-s*o*(iw/4-.004))}}
 }
 if(kind==='Kurado'){
  // hangs from a steel rail and rolls along the wall towards the side with more room
  let w=W+.05,h=H-.004,p=hub(0,0,front+t+.014),q=Math.min(.12,w*.13),n=st.n||Math.max(3,Math.round((w-2*q)/.125)),how=st.brace||'z2',rail=hub(0,0,0)
  if(how==='glass'){glass(p,0,y0+h*.72,w-2*q,h*.46)}
  if(st.face)made(p,m=>{let f=()=>craftFace(m,'',-w/2,w/2,y0,y0+h,0,st.face,t*.5);f();m.spun(Math.PI,0,-t,f)});else bar(p,'leaf','wood',()=>{let out=[],e=(w-2*q)/n,hb=how==='glass'?h*.5:h-.02;if(how==='line'){let k=Math.round(h/.14);for(let i=0;i<k;i++)out.push([0,y0+h*(i+.5)/k,-t*.62,w-2*q,h/k-.004,t*.6,.004])}else for(let i=0;i<n;i++)out.push([-w/2+q+e*(i+.5),y0+hb/2+.005,-t*.62,e-.004,hb,t*.6,.004]);if(how==='glass')for(let i of [1,2])out.push([-w/2+q+(w-2*q)*i/3,y0+h*.74,-t*.4,.022,h*.44,t*.5,.003]);out.push([-(w-q)/2,y0+h/2,-t/2,q,h,t,.005],[(w-q)/2,y0+h/2,-t/2,q,h,t,.005]);for(let y of [q/2,h*.5,h-q/2])out.push([0,y0+y,-t*.26,w-2*q,q,t*.5,.005]);return out})
  let L=Math.hypot(w-2*q,h*.5-q*1.5),ang=Math.atan2(h*.5-q*1.5,w-2*q);if(!st.face)for(let i of [0,1])for(let turn of how==='xx'||how==='x'?[1,-1]:how==='none'||how==='line'?[]:how==='glass'?(i?[]:[1]):how==='z'?[1]:how==='chevron'?[i?1:1]:[1]){if(how==='x'&&i)continue;let m=bar(p,'brace','wood',()=>[[0,0,0,L-q*.35,q*.9,t*.46,.004]]);m.position.set(0,y0+h*(.25+.5*i),-t*.27-(turn<0?.0012:0));m.rotation.z=(how==='z'?1:how==='chevron'?(i?-1:1):i?-1:1)*turn*ang}
  for(let s of [-1,1]){bar(p,'strap'+s,black,()=>[[s*(w/2-q/2),H-.03,.003,.036,.24,.006,.002]]);let r=mesh(p,cached('door-wheel',()=>{let g=new T.CylinderGeometry(.038,.038,.018,28);g.rotateX(Math.PI/2);return g}),black);r.position.set(s*(w/2-q/2),H+.105,-.006)}
  bar(p,'grip',black,()=>[[-(w/2-q/2),Math.min(1.02,H*.48),.03,.018,.32,.014,.005],[-(w/2-q/2),Math.min(1.02,H*.48)+.13,.013,.016,.016,.026,.003],[-(w/2-q/2),Math.min(1.02,H*.48)-.13,.013,.016,.016,.026,.003]])
  bar(rail,'rail',black,()=>[[W/2,H+.058,front+t+.008,W*2+.1,.034,.008,.002],...[-.42,.1,.62,1.14,1.42].map(k=>[W*k,H+.058,front/2+(t+.008)/2-D*.12,.022,.022,front+t+D*.2,.003])])
  moveBy(p,o=>{p.position.x=dir*o*(W+.01);rail.scale.x=dir});group.userData.side=d=>{dir=d;p.scale.x=d;pose()};let z0=p.position.z;hand=a=>{out=a?1:0;p.position.z=out?-z0:z0;p.scale.z=rail.scale.z=out?-1:1};group.userData.rolls=true
 }
 if(kind==='Koshi'){
  let p=hub(-iw/2+.003,0,front-.004),w=iw-.006,h=ih,q=Math.min(.092,w*.13),b=Math.min(.17,h*.09),lock=h*(st.split||.45),one=st.split===0,in_=w-2*q
  bar(p,'leaf','wood',()=>rails(w,h,1,q,[[0,b],...(one?[]:[[lock,lock+q]]),[h-q,h]]))
  mesh(p,cached(key+'slats',()=>{let one=bars([[0,0,0,in_+.004,.052,.009,.002]]),n=one.attributes.position.count,ys=[];for(let [a,c] of one?[[b,h-q]]:[[b,lock],[lock+q,h-q]]){let k=Math.max(2,Math.round((c-a)/(st.pitch||.040)));for(let i=0;i<k;i++)ys.push(y0+a+(c-a)*(i+.5)/k)}
   let P=new Float32Array(ys.length*n*3),N=new Float32Array(ys.length*n*3),U=new Float32Array(ys.length*n*2),A=one.attributes,c=Math.cos(.62),s=Math.sin(.62)
   ys.forEach((y,j)=>{for(let i=0;i<n;i++){let k=(j*n+i)*3;for(let [o,a,dx,dy,dz] of [[P,A.position,w/2,y,-t/2],[N,A.normal,0,0,0]]){let Y=a.getY(i),Z=a.getZ(i);o[k]=a.getX(i)+dx;o[k+1]=Y*c-Z*s+dy;o[k+2]=Y*s+Z*c+dz}U[(j*n+i)*2]=A.uv.getX(i)+j*.31;U[(j*n+i)*2+1]=A.uv.getY(i)+j*.17}})
   let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));return g}),'wood')
  lever(p,w-q/2,1,black);swing(p,-1.75)}
 if(kind==='Genkan'){
  // a wide leaf with a slit of glass and a narrow one beside it
  let part=iw*(st.part||.66),boards=(x0,x1,h,gap)=>{if(st.lines){let k=Math.round(h/.13);return Array.from({length:k},(_,i)=>[(x0+x1)/2,y0+h*(i+.5)/k,-t/2,x1-x0-gap,h/k-.003,t,.005])}let n=Math.max(1,Math.round((x1-x0)/.095)),e=(x1-x0)/n;return Array.from({length:n},(_,i)=>[x0+e*(i+.5),y0+h/2,-t/2,e-gap,h,t,.005])}
  let a=hub(-iw/2+.003,0,front-.004),wa=part-.005,g0=wa*(st.slit||.62),g1=g0+Math.min(st.sw||.11,wa*(st.sw?st.sw*1.4:.13))
  bar(a,'main','wood',()=>[...boards(0,g0,ih,.003),...boards(g1,wa,ih,.003),[(g0+g1)/2,y0+ih*.08,-t/2,g1-g0,ih*.16,t,.003],[(g0+g1)/2,y0+ih*.96,-t/2,g1-g0,ih*.08,t,.003]]);bar(a,'lap','wood',()=>[[wa-.009,y0+ih/2,.004,.026,ih,.012,.004]]);bar(a,'mainback',deep,()=>[[g0/2,y0+ih/2,-t/2,g0,ih-.01,t*.6,0],[(g1+wa)/2,y0+ih/2,-t/2,wa-g1,ih-.01,t*.6,0]])
  glass(a,(g0+g1)/2,y0+ih*.54,g1-g0,ih*.76)
  for(let f of [1,-1])bar(a,'grip'+f,black,()=>{let z=f>0?0:-t,x=wa-.062;return [[x,H*.5,z+f*.045,.022,Math.min(1.1,H*.52),.022,.006],[x,H*.5+Math.min(.4,H*.19),z+f*.02,.016,.016,.044,.003],[x,H*.5-Math.min(.4,H*.19),z+f*.02,.016,.016,.044,.003]]})
  let b=hub(iw/2-.003,0,front-.004),wb=iw-part-.005;bar(b,'side','wood',()=>boards(-wb,0,ih,.003));bar(b,'sideback',deep,()=>[[-wb/2,y0+ih/2,-t/2,wb,ih-.01,t*.6,0]]);swing(a,-1.75);swing(b,1.75)}
 group.userData.setOpen=o=>{at=o;ats=hubsOwn.map(()=>o);pose()};group.userData.setLeaves=l=>{ats=[...l];at=l.reduce((a,b)=>a+b,0)/l.length;pose()};group.userData.leafHubs=()=>hubsOwn;group.userData.leafAt=()=>[...ats]
 if(kind!=='Shoji')group.userData.hand=hand;group.userData.swings=swings.length
 // the whole doorway counts as opening: the leaves themselves throw the right shadow on the floor
 group.userData.opening=()=>({hw:iw/2,hh:(H-F)/2,cy:(H-F)/2});if(kind==='Hikari')group.userData.clear=.72
 group.userData.setOpen(at);return group
}
