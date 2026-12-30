// TFW Furniture · the one description of a piece. The web picture, the price, the cut list, CadQuery and FreeCAD all read this.
// No three.js and no DOM in here: the same file runs in the browser and in node (tools/tfw).
//
// Standard (tfw-spec/1)
//   unit mm · X to the right, Y to the back, Z up · origin on the floor in the middle of the piece · the front looks to -Y
//   the web and GLB use metres, Y up: web = (X, Z, -Y) / 1000
//   every length is a formula of the parameters ("W-2*T"), so nothing is ever stretched: a board keeps its thickness, a hole its
//   diameter, a hinge its distance from the edge. FreeCAD gets the same formulas as expressions.
//   part.box   [x0,x1,y0,y1,z0,z1]        part.leg {x,y,top,foot,dx,dy} round and tapered
//   part.ops   bore {face,d,depth,at} drilled from that face inwards · groove {box}
//   part.move  the door or drawer it travels with (moves[].axis / dir)
//   part.web   what the site calls it: part (door:0, drawer:1, frame…), surface, own colour
const TFW=(()=>{
const schema='tfw-spec/1',ruleset=1
// ---- formulas: numbers, names, + - * / ( )
const kept=new Map()
function compile(s){
 s=String(s);let f=kept.get(s);if(f)return f
 let t=s.match(/\d+\.?\d*|\.\d+|[A-Za-z_]\w*|[-+*/()]/g)||[],i=0;if(t.join('')!==s.replace(/\s+/g,''))throw Error('formula '+s)
 let atom=()=>{let a=t[i++];if(a==='('){let v=sum();if(t[i++]!==')')throw Error('formula '+s);return v}if(a==='-'){let v=atom();return p=>-v(p)}if(/^[\d.]/.test(a)){let n=+a;return ()=>n}if(!/^\w/.test(a||''))throw Error('formula '+s);return p=>{if(!(a in p))throw Error('unknown '+a);return p[a]}}
 let mul=()=>{let v=atom();while(t[i]==='*'||t[i]==='/'){let o=t[i++],a=v,b=atom();v=o==='*'?p=>a(p)*b(p):p=>a(p)/b(p)}return v}
 let sum=()=>{let v=mul();while(t[i]==='+'||t[i]==='-'){let o=t[i++],a=v,b=mul();v=o==='+'?p=>a(p)+b(p):p=>a(p)-b(p)}return v}
 f=sum();if(i<t.length)throw Error('formula '+s);if(kept.size>4000)kept.clear();kept.set(s,f);return f
}
const evaluate=(s,p)=>compile(s)(p),r3=n=>Math.round(n*1000)/1000
// ---- choices
const boards=[15,18,20,25],runners=[250,300,350,400,450,500,550],topOf={15:18,18:25,20:25,25:25},bases=['taper','round','square','plinth','none'],pulls=/^(bar|knob|long|wood|cup|slot)b?$/,fronts=['flat','line','groove','frame','cane']
const cellTypes={D:'บานเดี่ยว',d:'บานคู่',R:'ลิ้นชัก',o:'ช่องเปิด',G:'กระจกเดี่ยว',g:'กระจกคู่',c:'หวายคู่',r:'ราวแขวน',C:'หวายเดี่ยว'}
const gridRule=/^(\d(\.\d{1,2})?:)?[DdRoGgCcr](\d(\.\d{1,2})?)?(\/[DdRoGgCcr](\d(\.\d{1,2})?)?){0,5}(\|(\d(\.\d{1,2})?:)?[DdRoGgCcr](\d(\.\d{1,2})?)?(\/[DdRoGgCcr](\d(\.\d{1,2})?)?){0,5}){0,4}$/
const readGrid=g=>g.split('|').map(c=>{let [a,b]=c.includes(':')?c.split(':'):[1,c];return {w:+a,cells:b.split('/').map(q=>({k:q[0],h:+q.slice(1)||1}))}})
const writeGrid=cols=>cols.map(c=>(c.w===1?'':c.w+':')+c.cells.map(q=>q.k+(q.h===1?'':q.h)).join('/')).join('|')
const supports=m=>!!m&&m.f==='cabinet'&&gridRule.test(m.grid)&&fronts.includes(m.front||'flat')&&pulls.test(m.pull||'bar')&&bases.includes(m.base||'taper')&&!m.bowl&&!m.backsplash&&!m.stoneTop&&!m.over&&!m.open&&!m.crown&&m.back!==false&&m.shelf!==0
// the build of an item: what the design came with, changed by what the customer chose. Sizes to a tenth of a centimetre = 1 mm
const defaults=m=>({t:18,g:m.grid,b:m.base||'taper',bh:Math.round((m.bh??.13)*1000)})
function buildOf(item,make){
 let a=defaults(make),c=item.cad||{},t=boards.includes(c.t)?c.t:a.t,g=typeof c.g==='string'&&gridRule.test(c.g)?c.g:a.g,b=bases.includes(c.b)?c.b:a.b
 let bh=Number.isInteger(c.bh)&&c.bh>=40&&c.bh<=250?c.bh:a.bh;if(b==='none')bh=0
 return {W:Math.round(item.w*10),D:Math.round(item.d*10),H:Math.round(item.h*10),t,g,b,bh,pull:make.pull||'bar',front:make.front||'flat'}
}
const hash=s=>{let a=0x811c9dc5,b=0x1b873593;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b+s.charCodeAt(i)^b>>>7,2654435761)>>>0}return (a.toString(36)+b.toString(36)).toUpperCase().slice(0,8)}
// ---- a cabinet: sides, top, bottom, back in a groove, dividers, shelves, doors on cup hinges, drawers on ball-bearing runners
function cabinet(b){
 let cols=readGrid(b.g),n=cols.length,sumW=cols.reduce((a,c)=>a+c.w,0),errors=[],warnings=[],parts=[],moves=[],hw=new Map()
 let P={W:b.W,D:b.D,H:b.H,T:b.t,TT:topOf[b.t],TF:Math.min(b.t,20),TB:6,TD:15,E:1,G:3,BH:b.bh,N:n}
 let depth=P.D-P.TF-2-10-P.TB-.5,RL=runners.filter(r=>r<=depth-8).pop()||0;P.RL=RL
 let derived={YF:'-D/2+TF+2',YI:'D/2-10-TB-0.5',Z1:'H-TT',IW:'W-2*T-(N-1)*T',FT:'H-TT-G/2',FH:'H-TT-G/2-BH'}
 let V={...P};for(let k in derived)V[k]=evaluate(derived[k],V)
 let val=s=>evaluate(s,V),need=(k,q)=>hw.set(k,(hw.get(k)||0)+q)
 if(V.IW/sumW*Math.min(...cols.map(c=>c.w))<150)errors.push('ช่องแคบกว่า 15 ซม. ลดจำนวนช่องหรือเพิ่มความกว้าง')
 if(V.FH<120)errors.push('ตัวตู้เตี้ยเกินไปสำหรับฐานที่เลือก');if(depth<180)errors.push('ตู้ตื้นเกินไป ต้องลึกอย่างน้อย 24 ซม.')
 if(errors.length)return {errors,warnings,params:P,derived}
 let add=(code,name,box,thick,grain,web,o={})=>{let p={code,name,box,thick,grain,web,mat:o.mat||'board',bands:o.bands||[],ops:[],...(o.move?{move:o.move}:{})};parts.push(p);return p}
 let bore=(p,face,d,depth,x,y,z,use)=>p.ops.push({op:'bore',face,d,depth,at:[x,y,z].map(String),use}),groove=(p,box)=>p.ops.push({op:'groove',box})
 let L='-W/2',R='W/2'
 let left=add('SIDE-L','แผงข้างซ้าย',[L,L+'+T','YF','D/2','BH','Z1'],'x','z',{part:'frame'},{bands:['-y','-z']}),right=add('SIDE-R','แผงข้างขวา',[R+'-T',R,'YF','D/2','BH','Z1'],'x','z',{part:'frame'},{bands:['-y','-z']})
 let top=add('TOP','แผ่นบน',[L,R,'-D/2','D/2','Z1','H'],'z','x',{part:'top'},{bands:['-y','+y','-x','+x'],mat:'top'}),floor=add('BOTTOM','แผ่นล่าง',[L+'+T',R+'-T','YF','D/2','BH','BH+T'],'z','x',{part:'frame'},{bands:['-y']})
 let back=add('BACK','แผ่นหลัง',[L+'+T-7',R+'-T+7','YI','YI+TB','BH+T-7','Z1+7'],'y','z',{part:'inner',tex:'plainwood'},{mat:'back'})
 groove(left,[L+'+T-8',L+'+T','YI','YI+TB+0.5','BH+T-8','Z1']);groove(right,[R+'-T',R+'-T+8','YI','YI+TB+0.5','BH+T-8','Z1'])
 groove(top,[L+'+T-8',R+'-T+8','YI','YI+TB+0.5','Z1','Z1+8']);groove(floor,[L+'+T',R+'-T','YI','YI+TB+0.5','BH+T-8','BH+T'])
 let cam=b.t<16?11.5:12.5
 // a cam, its bolt and a dowel. p ends against q. along: axis p runs in, s: which end. fixed: the coordinates of the joint
 let end=(p,q,axis,s,edge,ys,mid,camFace,camAt)=>{for(let [y,dy] of ys){
  let out=s>0?'-'+34:'+'+34,e=axis==='x'?[edge,y,mid]:[mid,y,edge],c=axis==='x'?[edge+out,y,camAt]:[camAt,y,edge+out],face=(s>0?'+':'-')+axis,qface=(s>0?'-':'+')+axis,w=axis==='x'?[edge,y+dy,mid]:[mid,y+dy,edge]
  bore(p,camFace,15,cam,...c,'cam');bore(p,face,8,34,...e,'cam bolt');bore(q,qface,5,11,...e,'cam bolt');bore(p,face,8,20,...w,'dowel');bore(q,qface,8,11,...w,'dowel');need('cam',1);need('dowel',1)}}
 let joints=(k,rear)=>[['YF+'+(50+k*16),'+32'],[rear+'-'+(50+k*16),'-32']]
 end(floor,left,'x',-1,L+'+T',joints(0,'YI'),'BH+T/2','-z','BH');end(floor,right,'x',1,R+'-T',joints(0,'YI'),'BH+T/2','-z','BH')
 end(left,top,'z',1,'Z1',joints(0,'YI'),L+'+T/2','+x',L+'+T');end(right,top,'z',1,'Z1',joints(0,'YI'),R+'-T/2','-x',R+'-T')
 // columns
 let run=0,A=[],B=[];cols.forEach((c,i)=>{let share=x=>x?'IW*'+r3(x)+'/'+r3(sumW):'0';A[i]=L+'+T+'+share(run)+(i?'+'+i+'*T':'');run+=c.w;B[i]=L+'+T+'+share(run)+(i?'+'+i+'*T':'')})
 let walls=[left];for(let i=1;i<n;i++){let x=B[i-1],d=add('DIV-'+i,'แผงกั้น '+i,[x,x+'+T','YF','YI','BH+T','Z1'],'x','z',{part:'inner',tex:'plainwood'},{bands:['-y']});end(d,top,'z',1,'Z1',joints(1,'YI'),x+'+T/2','+x',x+'+T');end(d,floor,'z',-1,'BH+T',joints(1,'YI'),x+'+T/2','+x',x+'+T');walls.push(d)}walls.push(right)
 let show=[],glass=0,doors=0,drawers=0,shelves=0,fixes=0,span=0,wide=0
 // boards of a panelled front: shallow lines milled into the face
 // frame: a panel milled 6 mm deep inside a rim. glass, cane: the panel is cut out and the pane lies in a rebate at the back
 function rim(p,x0,x1,z0,z1,way){let w=val(x1)-val(x0),h=val(z1)-val(z0),leaf=p.code.startsWith('DOOR'),r=leaf?55:Math.floor(Math.min(55,w*.2,h*.26)),box=d=>[x0+'+'+(r-d),x1+'-'+(r-d),z0+'+'+(r-d),z1+'-'+(r-d)];if(w-2*r<40||h-2*r<25)return leaf&&errors.push('บานแคบเกินไปสำหรับบานแบบมีกรอบ')
  let [a,b_,c,d]=box(0);p.rim=r;p.way=way;if(way==='frame'){p.sunk=6;return groove(p,[a,b_,'-D/2','-D/2+6',c,d])}
  groove(p,[a,b_,'-D/2','-D/2+TF',c,d]);let [e,f,g,k]=box(8),t=way==='glass'?4:3;groove(p,[e,f,'-D/2+TF-'+(t+1),'-D/2+TF',g,k]);let [q,u,v,m]=box(7),n=++glass
  add((way==='glass'?'GLASS-':'CANE-')+n,(way==='glass'?'กระจก ':'แผ่นหวายสาน ')+n,[q,u,'-D/2+TF-'+(t+1),'-D/2+TF-1',v,m],'y','z',{part:p.web.part,tex:way},{mat:way,move:p.move});need('clip',way==='glass'?8:0);moves.at(-1)}
 function lines(p,x0,x1,z0,z1,way=b.front){if(way==='glass'||way==='frame'||way==='cane')return rim(p,x0,x1,z0,z1,way);if(b.front==='flat')return;let up=b.front==='groove',size=up?val(x1)-val(x0):val(z1)-val(z0),n=Math.max(up?2:1,Math.round(size/(up?110:130))),deep=P.TF<18?2:4;p.face=b.front;for(let i=1;i<n;i++){let c=up?x0+'+('+x1+'-('+x0+'))*'+i+'/'+n:z0+'+('+z1+'-('+z0+'))*'+i+'/'+n;groove(p,up?[c+'-1.5',c+'+1.5','-D/2','-D/2+'+deep,z0,z1]:[x0,x1,'-D/2','-D/2+'+deep,c+'-1.5',c+'+1.5'])}}
 function pull(p,x,z,upright,cc,extra=[]){let k=b.pull.replace(/b$/,'');if(k==='slot'){let l=Math.min(160,cc+32)/2;groove(p,upright?[x+'-8',x+'+8','-D/2','-D/2+9',z+'-'+l,z+'+'+l]:[x+'-'+l,x+'+'+l,'-D/2','-D/2+9',z+'-8',z+'+8']);p.pull={kind:b.pull,x:String(x),z:String(z),upright:!!upright,cc:2*l};return}if(k==='wood')k='knob';if(k==='cup'){cc=64;upright=false}let at=k==='knob'?[[x,z]]:upright?[[x,z+'-'+cc/2],[x,z+'+'+cc/2]]:[[x+'-'+cc/2,z],[x+'+'+cc/2,z]];for(let q of [p,...extra])for(let [x,z] of at)bore(q,'-y',q===p?5:10,null,x,q===p?'-D/2':'-D/2+TF',z,'pull');need(k==='knob'?'knob':'pull:'+cc,1);p.pull={kind:b.pull,x:String(x),z:String(z),upright:!!upright,cc:k==='knob'?0:cc}}
 function door(i,x0,x1,z0,z1,hinge,way){
  let k=doors++,id='door:'+k,code='DOOR-'+(k+1),h=val(z1)-val(z0),w=val(x1)-val(x0),p=add(code,'หน้าบาน '+(k+1),[x0,x1,'-D/2','-D/2+TF',z0,z1],'y','z',{part:id},{bands:['-x','+x','-z','+z'],mat:'front',move:id}),off=100+(i%2)*40
  lines(p,x0,x1,z0,z1,way||b.front);if(h<2*off+60)off=Math.max(50,Math.round(h*.22));let count=h>1600?4:h>900?3:2,wall=hinge==='l'?walls[i]:walls[i+1],wx=hinge==='l'?A[i]:B[i],s=hinge==='l'?1:-1
  for(let j=0;j<count;j++){let z='('+z0+')+'+off+(j?'+('+z1+'-('+z0+')-'+2*off+')*'+j+'/'+(count-1):''),x=hinge==='l'?x0+'+22.5':x1+'-22.5'
   bore(p,'+y',35,Math.min(12.5,P.TF-2.5),x,'-D/2+TF',z,'hinge cup');for(let d of [-22.5,22.5])bore(p,'+y',2.5,10,x+(s>0?'+':'-')+'9.5','-D/2+TF',z+(d<0?'-22.5':'+22.5'),'hinge screw')
   for(let d of ['-16','+16'])bore(wall,s>0?'+x':'-x',5,Math.min(11,b.t/2-1.5),wx,'YF+37',z+d,'hinge plate');need('hinge',1)}
  let zt=val(z1),drop=val(z0)>1100?null:zt>1500?null:Math.round(Math.min(160,h*.3)),pz=drop!=null?z1+'-'+drop:val(z0)>1100?z0+'+'+Math.round(Math.min(160,h*.25)):z0+'+'+Math.round(Math.max(100,Math.min(1050-val(z0),h*.5))),long=/^long/.test(b.pull),cc=long?(h>700?320:h>300?160:96):h>260?128:96;{let far=Math.round(Math.min(h/2,cc/2+45));if(drop!=null)pz=z1+'-'+Math.max(Math.min(drop,Math.round(h/2)),far);else if(val(z0)<=1100)pz=z0+'+'+Math.max(far,Math.round(Math.max(100,Math.min(1050-val(z0),h*.5))));else if(val(z0)>1100)pz=z0+'+'+Math.max(far,Math.round(Math.min(160,h*.25)))}
  let slot=b.pull.startsWith('slot'),edge=slot?16:/^cup/.test(b.pull)?52:28;pull(p,hinge==='l'?x1+'-'+edge:x0+'+'+edge,pz,true,cc)
  moves.push({id,code,type:'hinge',hinge,axis:[hinge==='l'?x0:x1,'-D/2+TF','z'],angle:110,parts:parts.filter(q=>q.move===id).map(q=>q.code)});if(w>600)warnings.push('บานกว้าง '+Math.round(w)+' มม. ควรแบ่งเป็นบานคู่')
  if(w<150)errors.push('บานแคบกว่า 15 ซม. ให้เปลี่ยนเป็นบานเดี่ยวหรือเพิ่มความกว้าง');if(h<160)errors.push('บานเตี้ยกว่า 16 ซม. ใช้ลิ้นชักหรือช่องเปิดแทน')
 }
 function drawer(i,x0,x1,z0,z1,low,high){
  let k=drawers++,id='drawer:'+k,C='DRW-'+(k+1),w=val(x1)-val(x0),a='('+A[i]+')+13',e='('+B[i]+')-13',zb='('+low+')+10',room=val(high)-val(low)-20,h=Math.min(250,Math.floor(room)),zt=h<250?'('+high+')-10':zb+'+250',y0='-D/2+TF',y1=y0+'+RL',m={move:id,mat:'drawer'},wall=[walls[i],walls[i+1]]
  if(!RL||room<80||val(e)-val(a)<200){errors.push('ลิ้นชักเล็กเกินไป ต้องกว้างราว 24 ซม. และสูงราว 10 ซม. ขึ้นไป');return}
  if(w>1000)warnings.push('ลิ้นชักกว้าง '+Math.round(w)+' มม. ควรแบ่งเป็นสองช่อง')
  let f=add(C+'-F','หน้าลิ้นชัก '+(k+1),[x0,x1,'-D/2','-D/2+TF',z0,z1],'y',b.vert?'z':'x',{part:id},{bands:['-x','+x','-z','+z'],mat:'front',move:id})
  lines(f,x0,x1,z0,z1,b.front==='cane'?'frame':b.front);let web={part:id,tex:'plainwood'},sl=add(C+'-L','ข้างกล่องซ้าย '+(k+1),[a,a+'+TD',y0,y1,zb,zt],'x','y',web,{...m,bands:['+z']}),sr=add(C+'-R','ข้างกล่องขวา '+(k+1),[e+'-TD',e,y0,y1,zb,zt],'x','y',web,{...m,bands:['+z']})
  let inn=add(C+'-N','หน้ากล่อง '+(k+1),[a+'+TD',e+'-TD',y0,y0+'+TD',zb,zt],'y','x',web,{...m,bands:['+z']}),bk=add(C+'-K','หลังกล่อง '+(k+1),[a+'+TD',e+'-TD',y1+'-TD',y1,zb,zt],'y','x',web,{...m,bands:['+z']})
  let bt=add(C+'-B','พื้นกล่อง '+(k+1),[a+'+TD-6',e+'-TD+6',y0+'+TD-6',y1+'-TD+6',zb+'+10',zb+'+10+TB'],'z','x',web,{...m,mat:'back'}),g=[zb+'+10',zb+'+10+TB+0.5']
  groove(sl,[a+'+TD-7',a+'+TD',y0+'+TD-7',y1+'-TD+7',...g]);groove(sr,[e+'-TD',e+'-TD+7',y0+'+TD-7',y1+'-TD+7',...g]);groove(inn,[a+'+TD',e+'-TD',y0+'+TD-7',y0+'+TD',...g]);groove(bk,[a+'+TD',e+'-TD',y1+'-TD',y1+'-TD+7',...g])
  for(let [q,y] of [[inn,y0+'+TD/2'],[bk,y1+'-TD/2']])for(let z of [zb+'+30',zt+'-18']){bore(q,'-x',8,20,a+'+TD',y,z,'dowel');bore(sl,'+x',8,10,a+'+TD',y,z,'dowel');bore(q,'+x',8,20,e+'-TD',y,z,'dowel');bore(sr,'-x',8,10,e+'-TD',y,z,'dowel');need('dowel',2)}
  for(let x of [a+'+TD+24',e+'-TD-24'])for(let z of [zb+'+30',zt+'-18'])bore(inn,'+y',5,null,x,y0+'+TD',z,'front screw');need('screw:4x25',4)
  let first=37+(i%2)*16,steps=[0,128,...(RL>=350?[224]:[])].filter(s=>first+s<=RL-30);for(let s of steps){bore(wall[0],'+x',3,Math.min(10,b.t/2-2),A[i],'YF+'+(first+s),zb+'+23','runner');bore(wall[1],'-x',3,Math.min(10,b.t/2-2),B[i],'YF+'+(first+s),zb+'+23','runner')}
  for(let s of [0,128])for(let [q,f,x] of [[sl,'-x',a],[sr,'+x',e]])bore(q,f,3,10,x,y0+'+'+(39+s),zb+'+23','runner')
  need('runner:'+RL,1);need('screw:3.5x16',2*steps.length+4)
  let long=/^long/.test(b.pull),cc=long?(w>600?320:w>=330?160:96):w>=260?128:w>=200?96:64,cx='('+x0+'+'+x1+')/2',slot=b.pull.startsWith('slot'),cz=slot?z1+'-22':'('+z0+'+'+z1+')/2',near=z=>Math.abs(val(cz)-z)<9;if(!slot&&near(val(zt)))cz=zt+'-20';if(!slot&&(near(val(zb))||near(val(zt))))errors.push('หน้าลิ้นชักเตี้ยเกินไปสำหรับมือจับ');pull(f,cx,cz,false,cc,val(cz)<val(zt)&&val(cz)>val(zb)?[inn]:[])
  moves.push({id,code:C,type:'slide',dir:['0','-1','0'],travel:'RL*0.8',parts:['F','L','R','N','K','B'].map(q=>C+'-'+q)})
 }
 cols.forEach((c,i)=>{
  let hs=c.cells.reduce((s,q)=>s+q.h,0),run=0,at=x=>x?'FT-FH*'+r3(x)+'/'+r3(hs):'FT',fa=i?A[i]+'-T/2+G/2':L+'+G/2',fb=i<n-1?B[i]+'+T/2-G/2':R+'-G/2',plate=j=>!(c.cells[j].k==='R'&&c.cells[j+1].k==='R');wide=val(B[i])-val(A[i])
  c.cells.forEach((q,j)=>{let hi=at(run);run+=q.h;let last=j===c.cells.length-1,lo=last?'BH':at(run),low=last?'BH+T':plate(j)?lo+'+T/2':lo,high=!j?'Z1':plate(j-1)?hi+'-T/2':hi,z0=lo+'+G/2',z1=hi+'-G/2',H=val(high)-val(low),show_=q.k==='o'||q.k==='r'
   if(H<60)errors.push('ช่องเตี้ยกว่า 6 ซม. ลดจำนวนชั้นหรือเพิ่มความสูง')
   if(!last&&plate(j)){let near=show_||/[or]/.test(c.cells[j+1].k),s=add('FIX-'+(++fixes),'ชั้นยึดตาย '+fixes,[A[i],B[i],'YF','YI',lo+'-T/2',lo+'+T/2'],'z','x',near?{part:'board'}:{part:'inner',tex:'plainwood'},{bands:['-y']});end(s,walls[i],'x',-1,A[i],joints(i%2,'YI'),lo,'-z',lo+'-T/2');end(s,walls[i+1],'x',1,B[i],joints(i%2,'YI'),lo,'-z',lo+'-T/2');span=Math.max(span,wide)}
   let way={G:'glass',g:'glass',C:'cane',c:'cane'}[q.k];if('DGC'.includes(q.k))door(i,fa,fb,z0,z1,i<n/2?'l':'r',way);if('dgc'.includes(q.k)){let m='('+fa+'+'+fb+')/2';door(i,fa,m+'-G/2',z0,z1,'l',way);door(i,m+'+G/2',fb,z0,z1,'r',way)}
   if(q.k==='r'){let z='('+high+')-90',len=Math.round(wide-4);show.push({rail:[A[i],B[i],'(YF+YI)/2',z],d:25});for(let d of ['-16','+16']){bore(walls[i],'+x',3,Math.min(10,b.t/2-2),A[i],'(YF+YI)/2'+d,z,'rail');bore(walls[i+1],'-x',3,Math.min(10,b.t/2-2),B[i],'(YF+YI)/2'+d,z,'rail')}need('rail:'+len,1);need('screw:3.5x16',4)}
   if(q.k==='R')drawer(i,fa,fb,z0,z1,low,high)
   if(q.k!=='R'&&q.k!=='r'&&H>420){let m=Math.min(6,Math.round(H/340))-1,f=37+(i%2)*32;for(let k=1;k<=m;k++){let z='('+low+')+('+high+'-('+low+'))*'+k+'/'+(m+1),y=show_?'YF+2':'YF+20';add('SHELF-'+(++shelves),'ชั้นปรับระดับ '+shelves,[A[i]+'+1',B[i]+'-1',y,'YI-2',z+'-T/2',z+'+T/2'],'z','x',show_?{part:'board'}:{part:'inner',tex:'plainwood'},{bands:['-y']});span=Math.max(span,wide)
    for(let d of ['-32','+0','+32'])for(let y of ['YF+'+(f+20),'YI-'+(f+20)]){bore(walls[i],'+x',5,Math.min(11,b.t/2-1.5),A[i],y,z+'-T/2-2.5'+d,'shelf pin');bore(walls[i+1],'-x',5,Math.min(11,b.t/2-1.5),B[i],y,z+'-T/2-2.5'+d,'shelf pin')}need('pin',4)}}
  })
 })
 // base
 let far=P.W>1400?[-1,0,1]:[-1,1],legs=0
 if(b.b==='taper'||b.b==='round'||b.b==='square')for(let sx of far)for(let sy of [-1,1]){let k=++legs,x=sx?sx<0?L+'+55':R+'-55':'0',y=sy<0?'YF+53':'D/2-55'
  if(b.b!=='square')parts.push({code:'LEG-'+k,name:'ขาไม้กลึง '+k,leg:{x,y,top:40,foot:b.b==='round'?40:24,dx:String(b.b==='round'?0:sx*28),dy:String(b.b==='round'?0:sy*20),z0:'0',z1:'BH'},grain:'z',web:{part:'leg'},mat:'solid',bands:[],ops:[]})
  else add('LEG-'+k,'ขาเหลี่ยม '+k,[x+'-20',x+'+20',y+'-20',y+'+20','0','BH'],'x','z',{part:'leg'},{mat:'solid'})
  for(let [u,v] of [['-19','-19'],['+19','-19'],['-19','+19'],['+19','+19']])bore(floor,'-z',3,Math.min(12,b.t-4),x+u,y+v,'BH','leg plate');need('leg plate',1);need('screw:4x16',4)}
 if(b.b==='plinth'){let i='30';add('BASE-F','ฐานหน้า',[L+'+'+i,R+'-'+i,'YF+30','YF+30+T','0','BH'],'y','x',{part:'plinth',tex:'plain'},{bands:['-z']});add('BASE-B','ฐานหลัง',[L+'+'+i,R+'-'+i,'D/2-20-T','D/2-20','0','BH'],'y','x',{part:'plinth',tex:'plain'},{bands:['-z']})
  for(let [q,x] of [['L',L+'+30'],['M','-T/2'],['R',R+'-30-T']])if(q!=='M'||P.W>900)add('BASE-'+q,'ฐานขวาง '+q,[x,x+'+T','YF+30+T','D/2-20-T','0','BH'],'x','y',{part:'plinth',tex:'plain'},{bands:['-z']});need('bracket',P.W>900?6:4);need('screw:4x16',P.W>900?24:16)}
 if(span/b.t>50)warnings.push('ชั้นยาว '+Math.round(span)+' มม. บนไม้หนา '+b.t+' มม. อาจแอ่น เพิ่มช่องแบ่งหรือเลือกไม้หนาขึ้น')
 if(P.H/P.D>2.2){warnings.push('ตู้สูงเมื่อเทียบกับความลึก ต้องยึดกับผนัง');need('anti-tip',2)}
 return {errors:[...new Set(errors)],warnings:[...new Set(warnings)],params:P,derived,parts,moves,show,hw:Object.fromEntries([...hw].filter(q=>q[1])),V}
}
const hwName=k=>{let [a,x]=k.split(':');return {cam:'ชุดน็อตล็อก 15 มม. ก้าน 34',dowel:'เดือยไม้ 8×30',clip:'คลิปยึดกระจก',rail:'ราวแขวน Ø25 ยาว '+x+' มม.',hinge:'บานพับถ้วย 35 มม. เปิด 110°',pin:'ปุ่มรับชั้น 5 มม.',knob:'ปุ่มจับ',pull:'มือจับ ระยะรู '+x,runner:'รางลิ้นชักลูกปืน '+x+' มม. (คู่)',screw:'สกรู '+x,'leg plate':'แป้นยึดขา',bracket:'ฉากยึดฐาน','anti-tip':'ชุดยึดผนังกันล้ม'}[a]||k}
// ---- the whole spec with its numbers. look = material and colour, passed through for the workshop
const store=new Map()
function spec(item,make,look={}){
 let b=buildOf(item,make),key=JSON.stringify([ruleset,item.id,b]),s=store.get(key)
 if(!s){
  s=cabinet(b);s.build=b;s.ok=!s.errors.length
  if(s.ok){for(let p of s.parts){
   if(p.box){p.mm=p.box.map(f=>r3(evaluate(f,s.V)));let [a,b_,c,d,e,f]=p.mm,S={x:r3(b_-a),y:r3(d-c),z:r3(f-e)};p.size=S
    if(Math.min(S.x,S.y,S.z)<=0){s.ok=false;s.errors.push('ขนาดนี้ทำให้ชิ้น '+p.name+' ติดลบ')}
    let across='xyz'.replace(p.thick,'').replace(p.grain,''),band=ax=>p.bands.filter(q=>q[1]===ax).length*s.params.E;p.L=S[p.grain];p.B=S[across];p.H=S[p.thick];p.cut=[r3(p.L-band(p.grain)),r3(p.B-band(across)),p.H]
   }else{let l=p.leg;p.mm=Object.fromEntries(Object.entries(l).map(([k,f])=>[k,r3(evaluate(f,s.V))]));p.L=r3(p.mm.z1-p.mm.z0);p.B=p.H=l.top;p.cut=[p.L,p.B,p.H]}
   for(let o of p.ops){if(o.at)o.mm=o.at.map(f=>r3(evaluate(f,s.V)));else o.mm=o.box.map(f=>r3(evaluate(f,s.V)))}}
   s.edge=r3(s.parts.reduce((n,p)=>n+p.bands.reduce((m,q)=>m+(p.box?p.size['xyz'.replace(p.thick,'').replace(q[1],'')]:0),0),0)/1000)}
  s.key=key;if(store.size>60)store.delete(store.keys().next().value);store.set(key,s)
 }
 let code='TFW-'+String(item.id).padStart(3,'0')+'-'+hash(key+JSON.stringify(look));return {schema,ruleset,unit:'mm',axes:'X right, Y back, Z up; front -Y; origin floor centre',item:item.id,code,look,...s}
}
// relative cost of what goes into it. Shop's own estimates per square metre / piece, to be confirmed: only the ratio to the
// original design is used, so the price list stays the price list
const rate={board:18.500,top:19.500,front:24,back:120,drawer:19,glass:260,cane:210,solid:180,edge:14,hw:{cam:7,dowel:1,hinge:45,pin:2,knob:60,pull:95,runner:190,screw:.6,'leg plate':25,bracket:8,'anti-tip':60,rail:90,clip:4}}
function worth(s){let n=0;for(let p of s.parts){let m2=p.L*p.B/1e6;n+=p.mat==='solid'?rate.solid*Math.max(.4,p.L/130):/^(back|glass|cane)$/.test(p.mat)?m2*rate[p.mat]:m2*p.H*rate[p.mat]}for(let k in s.hw)n+=s.hw[k]*(rate.hw[k.split(':')[0]]||0);return n+s.edge*rate.edge}
// cut list: equal boards on one line
function cutList(s){let m=new Map();for(let p of s.parts){let k=[p.name.replace(/ \d+$/,''),p.mat,...p.cut,p.bands.join('')].join('|'),q=m.get(k);if(q){q.qty++;q.codes.push(p.code)}else m.set(k,{name:p.name.replace(/ \d+$/,''),mat:p.mat,cut:p.cut,done:[p.L,p.B,p.H],bands:p.bands.length,qty:1,codes:[p.code]})}return [...m.values()].sort((a,b)=>a.mat.localeCompare(b.mat)||b.cut[2]-a.cut[2]||b.cut[0]*b.cut[1]-a.cut[0]*a.cut[1])}
const exported=s=>{if(!s.ok)return {ok:false,item:s.item,errors:s.errors};let {V,store,...q}=s;return {...q,values:Object.fromEntries(Object.entries(V).map(([k,v])=>[k,r3(v)])),cutList:cutList(s),hardware:Object.entries(s.hw).map(([k,n])=>({key:k,name:hwName(k),qty:n}))}}
return {schema,spec,supports,evaluate,buildOf,defaults,readGrid,writeGrid,gridRule,boards,bases,cellTypes,hwName,cutList,worth,exported}
})()
if(typeof module!=='undefined')module.exports=TFW
