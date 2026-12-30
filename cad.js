// The site's side of tfw.js: pieces that are built from the same description as the workshop drawing. Nothing is stretched;
// another size is another set of boards. Everything else (colours, doors that open, people, rooms) sees the usual parts.
// started with 263; every design tfw.js can build followed after it had passed (tools/tfw/check.py)
const isCad=v=>{let p=products[v?.id];return !!p?.cad&&cadSpec(v).ok}
for(let p of products)if(TFW.supports(p.make))p.cad=1
const cadSpec=v=>TFW.spec(v,products[v.id].make,{wood:woods[v.mat||0],surface:skins[v.surface||0],finish:coats[v.finish||0],color:v.color,...(v.panel?{panel:v.panel}:{}),...(v.tint&&Object.keys(v.tint).length?{tint:v.tint}:{})})
// sizes a cad piece may have, in cm to the millimetre
const cadStep=v=>products[v.id].cad||v.mk||v.sg?.1:1
const cadLists=new Map()
function cadList(v){
 let s=cadSpec(v),k=s.key,old=cadLists.get(k);if(old){cadLists.delete(k);cadLists.set(k,old);return old}
 let m=new Maker(products[v.id].color),half=Math.min(v.w,v.d)/2,bar=(p,web=p.web)=>{let [a,b,c,d,e,f]=p.mm.map(n=>n/1000),fine=/^(drawer|back|glass|cane)$/.test(p.mat)?0:p.code==='TOP'?.005:p.mat==='front'?.003:.002
  m.bar(web.part,[[(a+b)/2,(e+f)/2,-(c+d)/2,b-a,f-e,d-c,fine]],web.tex||'wood',web.tex==='plainwood'?craftInside:web.tex==='glass'?'#b9cdd0':web.tex==='cane'?'#d9bd8b':web.tex==='plain'?craftDark:m.col)}
 for(let p of s.parts){
  if(p.leg){let l=p.mm;m.leg(p.web.part,l.x/1000,-l.y/1000,0,l.z1/1000,l.foot/2000,l.top/2000,l.dx/1000,-l.dy/1000);continue}
  if(p.rim){let [a,b,c,d,e,f]=p.mm.map(n=>n/1000),r=p.rim/1000,y=-(c+d)/2,t=d-c,L=[[a+r/2,(e+f)/2,y,r,f-e,t,.003],[b-r/2,(e+f)/2,y,r,f-e,t,.003],[(a+b)/2,e+r/2,y,b-a-2*r,r,t,.003],[(a+b)/2,f-r/2,y,b-a-2*r,r,t,.003]];if(p.sunk)L.push([(a+b)/2,(e+f)/2,-(c+p.sunk/1000+d)/2,b-a-2*r,f-e-2*r,t-p.sunk/1000,0]);m.bar(p.web.part,L)}
  else if(p.face){let [a,b,c,,e,f]=p.mm.map(n=>n/1000);craftFace(m,p.web.part,a,b,e,f,-c,p.face,p.size.y/1000)}else bar(p)
  if(p.pull){let q=p.pull,x=TFW.evaluate(q.x,s.V)/1000,y=TFW.evaluate(q.z,s.V)/1000,z=(s.params.D/2-(q.upright?0:p.sunk||0))/1000,part=p.move.startsWith('door')?'pull:'+p.move.slice(5):p.move;cadPull(m,part,q.kind,x,y,z,q.upright,q.cc/1000)}
 }
 for(let q of s.show){let [a,b,y,h]=q.rail.map(f=>TFW.evaluate(f,s.V)/1000);m.tube('metal',[[a,h,-y],[b,h,-y]],q.d/2000,'metal',craftDark)}
 let list=m.done();cadLists.set(k,list)
 if(cadLists.size>70){let [q,gone]=cadLists.entries().next().value;cadLists.delete(q);gone.forEach(x=>x.g.dispose())}
 return list
}
// handles stand on the holes that are drilled for them
function cadPull(m,part,kind,x,y,z,up,cc){
 let k=kind.replace(/b$/,''),col=kind.endsWith('b')?craftDark:craftBrass;if(k==='knob'||k==='wood'||k==='cup')return craftPull(m,part,kind,x,y,z)
 if(k==='slot')return m.bar(part,[[x,y,z+.0006,up?.016:cc,up?cc:.016,.003,0]],'metal',craftDark)
 let l=cc/2,over=k==='long'?.03:0,at=(u,o)=>up?[x,y+u,z+o]:[x+u,y,z+o]
 if(over){m.tube(part,[at(-l-over,.026),at(l+over,.026)],.006,'metal',col);for(let s of [-l,l])m.tube(part,[at(s,-.002),at(s,.026)],.004,'metal',col)}
 else m.tube(part,[at(-l,-.002),at(-l,.026),at(l,.026),at(l,-.002)],.0055,'metal',col)
}
// faces a customer can put functions on, in real metres
function cadZones(v){
 let s=cadSpec(v),E=q=>TFW.evaluate(q,s.V)/1000,d=v.d/200,out=[]
 for(let p of s.parts)if(p.mat==='front'){let [a,b,,,e,f]=p.mm.map(n=>n/1000);out.push(['f',a+.003,b-.003,e+.003,f-.003,d,'face',Math.min(.6,s.V.RL/1000)])}
 let cols=TFW.readGrid(s.build.g),sum=cols.reduce((n,c)=>n+c.w,0),T=s.params.T/1000,x=-v.w/200+T
 for(let c of cols){let w=s.V.IW/1000*c.w/sum,hs=c.cells.reduce((n,q)=>n+q.h,0),top=s.V.FT/1000;c.cells.forEach(q=>{let h=s.V.FH/1000*q.h/hs,low=top-h;if(q.k==='o'||q.k==='r')out.push(['f',x+.006,x+w-.006,low+T/2+.012,top-T/2-.004,-(s.V.YF/1000)-.002,'bay',Math.min(.6,(s.V.YI-s.V.YF)/1000-.03)]);top=low});x+=w+T}
 return out
}
// the price list stays; what the size, the boards and the layout change follows what really goes into the piece
const cadWorth=v=>{let p=products[v.id];return TFW.worth(cadSpec(v))/(p.worth0??=TFW.worth(cadSpec(p)))}
// ---- the panel in the editor: boards, base and a front the customer divides freely
let cadAt=[0,0]
const cadNow=()=>{let b=cadSpec(o).build;return {t:b.t,g:b.g,b:b.b,bh:b.bh||TFW.defaults(products[o.id].make).bh}}
const cadBaseName={taper:'ขากลึง',round:'ขากลม',square:'ขาเหลี่ยม',plinth:'ฐานทึบ',none:'วางพื้น'}
// what differs from the design as it came, in words, for the cart and the quote
function cadWords(v){if(!products[v.id].cad||!v.cad)return [];let d=TFW.defaults(products[v.id].make),c=v.cad,out=[];if(c.t&&c.t!==d.t)out.push('ไม้หนา '+c.t+' มม.');if(c.b&&c.b!==d.b||c.bh&&c.bh!==d.bh)out.push((cadBaseName[c.b||d.b])+((c.b||d.b)!=='none'?' สูง '+(c.bh||d.bh)/10+' ซม.':''));if(c.g&&c.g!==d.g){let n={};for(let q of TFW.readGrid(c.g).flatMap(c=>c.cells))n[q.k]=(n[q.k]||0)+1;out.push('ผังช่อง '+Object.entries(n).map(([k,x])=>TFW.cellTypes[k]+(x>1?' ×'+x:'')).join(' + '))}return out}
function cadSet(change,quiet){
 let d=TFW.defaults(products[o.id].make),c={...cadNow(),...change};for(let k in d)if(c[k]===d[k])delete c[k];if((c.b||d.b)==='none')delete c.bh
 let kinds=g=>TFW.readGrid(g).map(c=>c.cells.map(q=>q.k).join('')).join('|');if(change.g&&o.lf&&kinds(change.g)!==kinds(cadNow().g)){delete o.lf;delete o.sw;delete o.pc}
 let next={...o,cad:Object.keys(c).length?c:undefined},s=cadSpec(next);if(!s.ok){if(!quiet)notify(s.errors[0]);return false}
 if(next.cad)o.cad=next.cad;else delete o.cad;fitZones();settings();return true
}
function cadCard(){
 if(!products[o.id].cad||roomEdit?.preview)return ''
 let s=cadSpec(o),c=cadNow(),cols=TFW.readGrid(c.g);cadAt=[Math.min(cadAt[0],cols.length-1),0+cadAt[1]];cadAt[1]=Math.min(cadAt[1],cols[cadAt[0]].cells.length-1)
 let cell=cols[cadAt[0]].cells[cadAt[1]],glyph=q=>/[dgc]/.test(q.k)?'<i></i><i></i>':q.k==='o'?'':'<i></i>',seg=(name,list,now,at)=>'<div class="cadSeg" role="radiogroup" aria-label="'+name+'">'+list.map(([k,t])=>'<button type="button" role="radio" aria-checked="'+(k===now)+'" data-cad="'+at+':'+k+'">'+t+'</button>').join('')+'</div>'
 return '<fieldset class="pcard cadCard" id="cadCard"><legend>'+svg('M4 4h16v16H4zM12 4v16M12 11h8M9 11v2M15 7.500h2M15 15.500h2')+'โครงสร้าง <small>แตะช่องเพื่อแก้</small>'+tipDot('plan')+'</legend>'+
 '<div class="cadFront" style="aspect-ratio:'+Math.max(.55,Math.min(3.2,o.w/(o.h-(c.b==='none'?0:c.bh/10)))).toFixed(2)+'">'+cols.map((c,i)=>'<div style="flex-grow:'+c.w+'">'+c.cells.map((q,j)=>'<button type="button" class="c-'+({g:'d g',c:'d w',G:'D g',C:'D w',r:'o r'}[q.k]||q.k)+'" style="flex-grow:'+q.h+'" data-cell="'+i+','+j+'" aria-pressed="'+(i===cadAt[0]&&j===cadAt[1])+'" aria-label="'+TFW.cellTypes[q.k]+' ช่องที่ '+(i+1)+' ชั้นที่ '+(j+1)+'">'+glyph(q)+'</button>').join('')+'</div>').join('')+'</div>'+
 seg('ชนิดของช่อง',Object.entries(TFW.cellTypes).slice(0,8),cell.k,'k').replace('cadSeg','cadSeg eight')+
 '<div class="cadActs"><button type="button" data-cad="row">'+svg('M4 4h16v16H4zM4 12h16')+'แบ่งบนล่าง</button><button type="button" data-cad="col">'+svg('M4 4h16v16H4zM12 4v16')+'แบ่งซ้ายขวา</button><button type="button" data-cad="cut"'+(cols.length*cols[cadAt[0]].cells.length<2?' disabled':'')+'>'+svg('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')+'ลบช่อง</button></div>'+
 [['cw','ความกว้างช่อง',cols.length>1],['ch','ความสูงช่อง',cols[cadAt[0]].cells.length>1],['bh','ความสูงฐาน',c.b!=='none']].filter(q=>q[2]).map(([k,n])=>'<div class="cadRow"><span>'+n+'</span><div class="stepper"><button type="button" aria-label="ลด'+n+'" data-cad="'+k+':-1">−</button><output>'+cadSizeOf(k,s,cols)+'</output><button type="button" aria-label="เพิ่ม'+n+'" data-cad="'+k+':1">+</button></div></div>').join('')+
 '<p class="cadLabel">ความหนาไม้</p>'+seg('ความหนาไม้',TFW.boards.map(t=>[t,t+' มม.']),c.t,'t')+'<p class="cadLabel">ฐาน</p>'+seg('ฐาน',TFW.bases.map(b=>[b,cadBaseName[b]]),c.b,'b')+'<div id="cadNote">'+cadNote()+'</div></fieldset>'
}
function cadSizeOf(k,s,cols){if(k==='bh')return cadNow().bh/10+' ซม.';if(!s.ok)return '–';let c=cols[cadAt[0]];return Math.round(k==='cw'?s.V.IW*c.w/cols.reduce((a,c)=>a+c.w,0):s.V.FH*c.cells[cadAt[1]].h/c.cells.reduce((a,q)=>a+q.h,0))/10+' ซม.'}
function cadNote(){let s=cadSpec(o);if(!s.ok)return '<p class="cadWarn">'+svg('M12 4l9 16H3zM12 10v4M12 17v.01')+'<span>'+s.errors.join(' · ')+'<br>ภาพที่เห็นเป็นรูปทรงคร่าว ๆ ขนาดนี้ร้านต้องออกแบบโครงสร้างเพิ่ม</span></p>'
 return s.warnings.map(w=>'<p class="cadWarn">'+svg('M12 4l9 16H3zM12 10v4M12 17v.01')+'<span>'+w+'</span></p>').join('')+'<p class="cadCode"><span>รหัสแบบ</span><b>'+s.code+'</b><small>'+s.parts.length+' ชิ้นส่วน</small></p>'+(window.hatchable?.auth?.note?'<button type="button" class="cadOpen" data-cad="sheet">'+svg('M4 5h16M4 10h16M4 15h10M4 20h10M18 14v7M15 18l3 3 3-3')+'รายการชิ้นส่วนสำหรับผลิต</button>':'')}
document.addEventListener('click',e=>{
 let t=e.target.closest?.('#cadCard [data-cell],#cadCard [data-cad]');if(!t||t.disabled)return
 if(t.dataset.cell){cadAt=t.dataset.cell.split(',').map(Number);settings();$('cadCard')?.querySelector('[data-cell="'+cadAt+'"]')?.focus({preventScroll:true});return}
 let [k,x]=t.dataset.cad.split(':'),c=cadNow(),cols=TFW.readGrid(c.g),col=cols[cadAt[0]],cell=col.cells[cadAt[1]],round=n=>Math.round(n*100)/100,grid=()=>cadSet({g:TFW.writeGrid(cols)})
 if(k==='sheet')return cadSheet();if(k==='t')return cadSet({t:+x});if(k==='b')return cadSet({b:x})
 if(k==='bh')return cadSet({bh:Math.max(40,Math.min(250,c.bh+x*10))})
 if(k==='k'){cell.k=x;return grid()}
 if(k==='row'){if(col.cells.length>5)return notify('แบ่งได้ไม่เกิน 6 ชั้นต่อช่อง');if(col.cells.every(q=>q.h<=4.5))for(let q of col.cells)q.h=round(q.h*2);let h=round(cell.h/2);cell.h=h;col.cells.splice(cadAt[1]+1,0,{k:/[dDgGcC]/.test(cell.k)?'R':cell.k==='r'?'o':cell.k,h});return grid()}
 if(k==='col'){if(cols.length>4)return notify('แบ่งได้ไม่เกิน 5 ช่องตามแนวกว้าง');if(cols.every(q=>q.w<=4.5))for(let q of cols)q.w=round(q.w*2);let w=round(col.w/2);col.w=w;cols.splice(cadAt[0]+1,0,{w,cells:col.cells.map(q=>({...q,k:/[dgc]/.test(q.k)?q.k.toUpperCase():q.k}))});for(let q of col.cells)if(/[dgc]/.test(q.k))q.k=q.k.toUpperCase();return grid()}
 if(k==='cut'){if(col.cells.length>1)col.cells.splice(cadAt[1],1);else cols.splice(cadAt[0],1);return grid()}
 // one centimetre more or less for this opening, taken from its neighbours
 let list=k==='cw'?cols:col.cells,key=k==='cw'?'w':'h',me=k==='cw'?col:cell,sum=list.reduce((a,q)=>a+q[key],0),mm=cadSpec(o).V?.[k==='cw'?'IW':'FH'];if(!mm)return
 let goal=Math.round(mm*me[key]/sum/10+ +x)*10,rest=mm-goal,others=sum-me[key];if(rest<=0||goal<=0)return;for(let q of list){let size=q===me?goal:rest*q[key]/others;q.s=size}
 let big=Math.max(...list.map(q=>q.s));for(let q of list){q[key]=Math.max(.05,Math.round(q.s/big*900)/100);delete q.s}grid()
})
// what the workshop gets. The preview shows it; on the site the shop makes it from the order (tools/tfw)
function cadSheet(){
 let s=cadSpec(o),x=TFW.exported(s),mats={top:'แผ่นบน',board:'โครงตู้',front:'หน้าบาน',drawer:'กล่องลิ้นชัก',back:'แผ่นหลังและพื้นลิ้นชัก',glass:'กระจก 4 มม.',cane:'แผ่นหวาย 3 มม.',solid:'ไม้จริง'},last=''
 dialog('ชิ้นส่วนสำหรับผลิต','<p class="cadCode"><span>รหัสแบบ</span><b>'+s.code+'</b></p><p class="sub">'+[o.w*10,o.d*10,o.h*10].map(n=>Math.round(n)).join(' × ')+' มม. · ขนาดตัดหักแถบปิดขอบ '+s.params.E+' มม. แล้ว</p><div class="cadTable"><table><thead><tr><th>ชิ้นส่วน</th><th>ยาว</th><th>กว้าง</th><th>หนา</th><th>จำนวน</th></tr></thead><tbody>'+
 x.cutList.map(q=>(q.mat!==last?'<tr class="cadGroup"><td colspan="5">'+mats[last=q.mat]+'</td></tr>':'')+'<tr><td>'+q.name+'<small>'+q.codes.join(', ')+'</small></td>'+q.cut.map(n=>'<td>'+Math.round(n*10)/10+'</td>').join('')+'<td>'+q.qty+'</td></tr>').join('')+'</tbody></table></div><h3>อุปกรณ์</h3><ul class="cadHw">'+x.hardware.map(h=>'<li><span>'+h.name+'</span><b>'+h.qty+'</b></li>').join('')+'<li><span>แถบปิดขอบ</span><b>'+s.edge.toFixed(1)+' ม.</b></li></ul><button class="cta" id="cadSave">ดาวน์โหลดสเปกผลิต (.json)</button>')
 $('cadSave').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(x,null,1)],{type:'application/json'}));a.download=s.code+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
}
