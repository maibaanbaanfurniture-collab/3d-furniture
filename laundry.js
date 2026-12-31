// Laundry: baskets that are carried, racks that hold real clothes, and the whole round done by hand: the basket goes to the washer,
// the clothes go in, the drum turns, the clothes go to the rack one by one, and the basket goes back to where it stood.
// What is kept with a room: rec.hung, how many clothes hang on a rack; rec.out, the basket is empty.
const isBin=p=>/^bin_|^basket$/.test(p),isDryer=p=>/^dry_/.test(p),isWasher=p=>/^(front|top)washer$/.test(p),washKind=it=>products[it.rec.v.id].prop
// ---- clothes. Each hangs from the point 0,0: its own width lies along x, the front looks to z
const wear={white:'#f3efe6',cream:'#e6d7bd',orange:'#d9743c',rust:'#a9552f',navy:'#34425a',sage:'#8a9a86',sky:'#9db7c6',grey:'#9a9c9b',black:'#3a3b3d',rose:'#cf9a8c',denim:'#54708c',sand:'#cdb48f'}
// a hollow of cloth along a line of points [x,y,half width,half depth], flattened, with folds that grow on the way down
function clothTube(m,part,pts,col,to,seed=0,n=26){
 let L=[],q=i=>pts[Math.max(0,Math.min(pts.length-1,i))],K=5;for(let i=0;i<pts.length-1;i++)for(let j=0;j<K;j++){let t=j/K,[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];L.push([0,1,2,3].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t)))}L.push(pts.at(-1))
 let P=[],U=[],I=[],row=n+1,run=0;L.forEach(([x,y,w,d],r)=>{let a=L[Math.max(0,r-1)],b=L[Math.min(L.length-1,r+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,ux=-ty/l,uy=tx/l,g=Math.min(1,run/.34);if(r)run+=Math.hypot(x-L[r-1][0],y-L[r-1][1])
  for(let i=0;i<=n;i++){let k=i/n*6.28319,c=Math.cos(k),s=Math.sin(k),px=x+ux*w*c,py=y+uy*w*c,e=1-c**6,f=g*(.0085*Math.sin(px*44+seed)+.005*Math.sin(px*83+seed*2.3+py*6));P.push(...to(px,py+(r===L.length-1?.004*Math.sin(px*40+seed):0),Math.sign(s)*Math.abs(s)**.72*d+f*(.35+.65*e)));U.push(px*1.6+seed,py*1.6)}})
 for(let r=0;r<L.length-1;r++)for(let i=0;i<n;i++){let a=r*row+i,b=a+row;I.push(a,a+1,b,a+1,b+1,b)}
 clothPut(m,part,col,P,U,I,row)
}
function clothPut(m,part,col,P,U,I,row,tex='fabric'){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();let N=g.attributes.normal.array
 if(row)for(let a=0;a<P.length/3;a+=row){let b=a+row-1,v=[0,1,2].map(q=>N[a*3+q]+N[b*3+q]),l=Math.hypot(...v)||1;for(let q=0;q<3;q++)N[a*3+q]=N[b*3+q]=v[q]/l}
 m.put(part,tex,col,P,[...N],U,I);g.dispose()
}
// a sheet thrown over a bar that lies along x: front and back hang down by their own lengths
function clothOver(m,part,w,front,back,col,to,seed=0,r=.011,stripe){
 let line=[],step=.034,arc=6;for(let s=Math.ceil(front/step);s>0;s--)line.push([1,s/Math.ceil(front/step)*front]);for(let i=0;i<=arc;i++)line.push([0,i/arc*Math.PI]);for(let s=1;s<=Math.ceil(back/step);s++)line.push([-1,s/Math.ceil(back/step)*back])
 let cols=22,at=(k,v,x,t)=>{let R=r+t;if(!k)return [x,-r+R*Math.sin(v),R*Math.cos(v)];let g=Math.min(1,v/.2),f=g*(.008+.008*Math.sin(x*31+seed+k)+.004*Math.sin(x*67+seed*1.7+v*5))-.003*(1-g);return [x*(1-.03*g*Math.sin(v*9+seed)*.3),-r-v+(v>front*.98?.003*Math.sin(x*37+seed):0),k*(R+f)]}
 let sheet=(t,rows,C,flip)=>{let P=[],U=[],I=[],row=cols+1;rows.forEach(([k,v],j)=>{for(let i=0;i<=cols;i++){let x=(i/cols-.5)*w;P.push(...to(...at(k,v,x,t)));U.push(x*1.6+seed,(k>0?-v:k?v:0)*1.6)}});for(let j=0;j<rows.length-1;j++)for(let i=0;i<cols;i++){let a=j*row+i,b=a+row;flip?I.push(a,b,a+1,a+1,b,b+1):I.push(a,a+1,b,a+1,b+1,b)}clothPut(m,part,C,P,U,I)}
 sheet(.007,line,col,0);sheet(.001,line,col,1)
 if(stripe){let band=line.filter(([k,v])=>k>0&&v>front-.15&&v<front-.06);if(band.length>1)sheet(.0085,band,stripe,0)}
}
// where hands take it: [half distance between the hands, height], or one hand on the hanger
const clothes={
 tee:{hook:1,len:.68},shirt:{hook:1,len:.76},dress:{hook:1,len:1.02},kid:{hook:1,len:.46},
 towel:{hands:[.19,-.012],len:.44},wide:{hands:[.24,-.012],len:.52},pants:{hands:[.15,-.03],len:.92},shorts:{hands:[.14,-.03],len:.42},socks:{hands:[.055,-.02],len:.24},small:{hands:[.11,-.012],len:.28},baby:{hands:[.10,-.03],len:.36}}
// up: how high above the floor the rack itself is; nothing hangs longer than there is room
function garment(m,part,{k,c,x,y,z,a=0,up=0},i){
 let C=wear[c]||c,co=Math.cos(a),si=Math.sin(a),room=y+up-.05,sh=Math.min(1,room/clothes[k].len),to=(p,q,r)=>[x+p*co+r*si,y+(q<-.05?-.05+(q+.05)*sh:q),z-p*si+r*co],seed=i*1.7+.4,tube=(pts,col=C)=>clothTube(m,part,pts,col,to,seed),line=(l,r,tex,col)=>m.tube(part,l.map(p=>to(...p)),r,tex,col,6)
 if(clothes[k].hook){let s=k==='kid'?.70:1,u=k==='kid'?-.012:0
  line([[-.017,-.018,0],[-.0165,-.004,0],[-.010,.0055,0],[0,.008,0],[.011,.005,0],[.0165,-.006,0],[.011,-.020,0],[.001,-.030,0],[0,-.050,0]],.0021,'metal',kitSteel);for(let e of [-1,1])line([[0,-.050,0],[e*.10*s,-.070,0],[e*.185*s,-.108*s-.004,0]],.0042,'plainwood','#b98a55')
  let y0=-.052+u,T=(px,py,w,d)=>[px*s,y0+py*s,w*s,d*s]
  if(k==='dress'){tube([T(0,-.012,.085,.030),T(0,-.035,.150,.034),T(0,-.075,.172,.036),T(0,-.26,.160,.036),T(0,-.40,.148,.034),T(0,-.60,.205,.045),T(0,-.96,.285,.058)]);for(let e of [-1,1])tube([T(e*.135,-.045,.060,.028),T(e*.200,-.115,.066,.028),T(e*.222,-.155,.068,.026)])}
  else{let h=k==='shirt'?.70:.62;tube([T(0,-.008,.074,.030),T(0,-.026,.130,.036),T(0,-.060,.186,.040),T(0,-.130,.212,.040),T(0,-.38,.206,.034),T(0,-h,.216,.036)])
   for(let e of [-1,1])tube(k==='shirt'?[T(e*.160,-.055,.070,.032),T(e*.232,-.150,.062,.030),T(e*.262,-.33,.054,.026),T(e*.268,-.545,.046,.022)]:[T(e*.158,-.052,.072,.034),T(e*.232,-.140,.076,.030),T(e*.266,-.215,.078,.027)])
   if(k==='shirt'){m.tube(part,[-.03,-.18,-.40,-.66].map(v=>to(0,y0+v,.044)),.0065,'knit',C,6);for(let v of [-.10,-.22,-.34,-.46,-.58])m.turn(part,[[0,0],[.0055,0],[.0055,.003],[0,.003]],...to(0,y0+v,.049),'plain','#efe9dc',10,p=>[p[0]*co+p[1]*si,p[2],-p[0]*si+p[1]*co])}}
  return}
 let peg=X=>{for(let e of [-1,1])m.bar(part,[[...to(X,-.006,e*.012),Math.abs(co)*.010+Math.abs(si)*.007,.062,Math.abs(si)*.010+Math.abs(co)*.007,.001]],'plainwood','#d2ab74')}
 if(k==='towel')clothOver(m,part,.44,.44,.38,C,to,seed,.011,wear.white===C?wear.sand:'#f1eadc');if(k==='wide')clothOver(m,part,.56,.52,.46,C,to,seed);if(k==='small')clothOver(m,part,.30,.28,.24,C,to,seed,.011,wear.white===C?wear.sky:null)
 if(k==='pants'){clothTube(m,part,[[0,-.004,.175,.012],[0,-.03,.178,.022],[0,-.12,.196,.036],[0,-.25,.206,.040]],C,to,seed);for(let e of [-1,1])tube([[e*.098,-.215,.108,.040],[e*.106,-.32,.100,.036],[e*.112,-.60,.088,.031],[e*.114,-.91,.082,.028]]);peg(-.13);peg(.13)}
 if(k==='shorts'){clothTube(m,part,[[0,-.004,.170,.012],[0,-.03,.172,.022],[0,-.11,.190,.036],[0,-.22,.206,.040]],C,to,seed);for(let e of [-1,1])tube([[e*.100,-.185,.106,.040],[e*.108,-.29,.112,.038],[e*.114,-.40,.114,.036]]);peg(-.12);peg(.12)}
 if(k==='baby'){let T=(px,py,w,d)=>[px*.62,py*.62,w*.62,d*.62];tube([T(0,-.006,.09,.016),T(0,-.026,.136,.032),T(0,-.060,.186,.040),T(0,-.130,.206,.040),T(0,-.36,.200,.034),T(0,-.56,.208,.036)]);for(let e of [-1,1])tube([T(e*.160,-.052,.072,.034),T(e*.236,-.140,.074,.030),T(e*.268,-.205,.076,.027)]);peg(-.06);peg(.06)}
 if(k==='socks')for(let e of [-1,1]){tube([[e*.050,-.004,.030,.010],[e*.050,-.05,.034,.015],[e*.050,-.13,.034,.017],[e*.052,-.175,.040,.018],[e*.072,-.205,.036,.017],[e*.096,-.222,.026,.012],[e*.108,-.226,.010,.006]]);peg(e*.050)}
}
// ---- racks: how each is made, and where the clothes hang. The first of the list is hung first: far before near, high before low.
// x y z is the top of the bar, a the turn of the garment. side: which sides can be worked from (1 the front, -1 the back)
const rodR=.0085,rod_=(m,a,b,r=rodR,col=m.col)=>m.tube('',[a,b],r,'metal',col,10),foot_=(m,x,y,z,r=.014)=>m.turn('',[[0,-.012],[r,-.010],[r,.010],[0,.012]],x,y+.012,z,'plain',kitRubber,14)
const wheel_=(m,x,z)=>{m.turn('',[[0,-.013],[.023,-.013],[.025,-.009],[.025,.009],[.023,.013],[0,.013]],x,.025,z,'plain',kitRubber,20,across);m.bar('',[[x,.052,z,.034,.012,.03,.003]],'metal',kitSteel);m.tube('',[[x,.055,z],[x,.075,z]],.007,'metal',kitSteel,8)}
const dryers={
 dry_x:{side:[1,-1],slots(w,h,d){let y=h-.006,X=w/2-.10,Z=d/2-.03,e=[-1,-.5,0,.5,1].map(k=>k*Z);return [
   {k:'towel',c:'cream',x:-X*.52,y,z:e[0]},{k:'pants',c:'denim',x:X*.52,y,z:e[0],a:Math.PI},{k:'shorts',c:'black',x:-X*.50,y,z:e[2]},{k:'baby',c:'orange',x:X*.22,y,z:e[2]},{k:'socks',c:'grey',x:X*.86,y,z:e[2]},{k:'towel',c:'sage',x:-X*.55,y,z:e[4]},{k:'small',c:'white',x:X*.32,y,z:e[4]},{k:'socks',c:'navy',x:X*.90,y,z:e[4]}]},
  draw(m,w,h,d){let y=h-.006-rodR,X=w/2-.012,Z=d/2-.03;for(let s of [-1,1]){rod_(m,[s*X,.014,-Z],[s*X,y,Z],.0105);rod_(m,[s*(X-.026),.014,Z],[s*(X-.026),y,-Z],.0105);disc(m,'',.016,s*(X-.013),h/2,0,.05,'plain',kitDark,18);for(let z of [-Z,Z])foot_(m,s*(z<0?X:X-.026),0,z);rod_(m,[s*X,y,-Z],[s*X,y,Z],.0095)}
   for(let k of [-1,-.5,0,.5,1])rod_(m,[-X,y,k*Z],[X,y,k*Z]);for(let z of [-Z,Z])rod_(m,[-X,.10,z*.79],[X,.10,z*.79],.007)}},
 dry_wing:{side:[1,-1],slots(w,h,d){let y0=h-.17,m=.44,W=w/2-.02,at=x=>Math.abs(x)<=m?y0:y0+(Math.abs(x)-m)*.42,o=(k,c,x,z=0)=>({k,c,x,y:at(x)-.0,z,a:Math.PI/2});return [o('wide','white',-W+.07),o('small','sky',-W*.70),o('pants','navy',-m+.10),o('towel','orange',-.17),o('shorts','sand',0),o('towel','cream',.17),o('pants','black',m-.10),o('small','rose',W*.70),o('wide','sage',W-.07)]},
  draw(m,w,h,d){let y0=h-.17-rodR,M=.44,W=w/2-.02,Z=d/2-.012,yW=y0+(W-M)*.42;for(let s of [-1,1]){rod_(m,[-M,y0,s*Z],[M,y0,s*Z],.010);rod_(m,[s*M,y0,-Z],[s*M,y0,Z],.010);rod_(m,[s*M,y0,-Z],[s*W,yW,-Z],.0095);rod_(m,[s*M,y0,Z],[s*W,yW,Z],.0095);rod_(m,[s*W,yW,-Z],[s*W,yW,Z],.0095)
    rod_(m,[s*M*.98,y0,s*(Z-.02)],[-s*M*.94,.014,s*(Z-.02)],.0105);rod_(m,[-s*M*.94,.014,-Z*.9],[-s*M*.94,.014,Z*.9],.0105);rod_(m,[s*(M+.02),y0+.01,s*Z*.5],[s*M*.52,h*.42,s*(Z-.02)],.0055);for(let z of [-Z*.9,Z*.9])foot_(m,-s*M*.94,0,z);for(let z of [-Z,Z])disc(m,'',.017,s*M,y0,z,.026,'plain',kitDark,16)}
   for(let i=1;i<9;i++)rod_(m,[-M+i*M*2/9,y0,-Z],[-M+i*M*2/9,y0,Z],.0055);for(let s of [-1,1])for(let k of [.30,.62])rod_(m,[s*(M+(W-M)*k),y0+(yW-y0)*k,-Z],[s*(M+(W-M)*k),y0+(yW-y0)*k,Z],.0055)}},
 dry_rail:{side:[1,-1],slots(w,h){let y=h-.018,l=[['shirt','white'],['tee','orange'],['shirt','sky'],['dress','sage'],['tee','navy'],['kid','rose'],['tee','cream']];return l.map(([k,c],i)=>({k,c,x:(i-3)*(w-.30)/6,y,z:0,a:Math.PI/2}))},
  draw(m,w,h,d){let X=w/2-.05,y=h-.018-.011;m.tube('',[[-w/2,y,0],[w/2,y,0]],.011,'metal',m.col,14);for(let s of [-1,1]){rod_(m,[s*X,.10,0],[s*X,y,0],.012);m.bar('',[[s*X,.088,0,.034,.026,d-.05,.006]],'metal',m.col);for(let z of [-1,1])wheel_(m,s*X,z*(d/2-.045));disc(m,'',.015,s*(w/2),y,0,.014,'plain',kitRubber,16)}rod_(m,[-X,.14,0],[X,.14,0],.009);for(let k of [-.08,0,.08])rod_(m,[-X,.105,k],[X,.105,k],.005)}},
 dry_double:{side:[1,-1],slots(w,h,d){let y1=h-.014,y2=h*.70,zb=-d/2+.14,zf=d/2-.12,l=[['tee','navy'],['shirt','cream'],['tee','rose'],['shirt','sky'],['kid','orange']];return [...l.map(([k,c],i)=>({k,c,x:(i-2)*(w-.42)/4.4,y:y1,z:zb,a:Math.PI/2})),{k:'towel',c:'sage',x:-w*.29,y:y2,z:zf},{k:'socks',c:'black',x:0,y:y2,z:zf},{k:'towel',c:'white',x:w*.30,y:y2,z:zf}]},
  draw(m,w,h,d){let X=w/2-.02,zb=-d/2+.14,zf=d/2-.12,y1=h-.014-.0105,y2=h*.70-.0105;m.tube('',[[-w/2,y1,zb],[w/2,y1,zb]],.0105,'metal',m.col,12);m.tube('',[[-w/2,y2,zf],[w/2,y2,zf]],.0105,'metal',m.col,12);for(let s of [-1,1]){rod_(m,[s*X,.02,zb],[s*X,y1,zb],.0125);rod_(m,[s*X,.02,zf],[s*X,y2,zf],.0125);rod_(m,[s*X,y2-.02,zf],[s*X,y2-.02,zb],.009);m.bar('',[[s*X,.016,0,.030,.022,d,.006]],'metal',m.col);for(let z of [-d/2+.02,d/2-.02])foot_(m,s*X,-.004,z,.016)}rod_(m,[-X,.16,zb],[X,.16,zb],.009)}},
 dry_tower:{side:[1,-1],slots(w,h,d){let Z=d/2-.06,Y=[h-.02,h*.665,h*.34],X=w/2-.04;return [{k:'small',c:'cream',x:-X*.48,y:Y[0],z:-Z},{k:'baby',c:'sky',x:X*.48,y:Y[0],z:-Z},{k:'small',c:'orange',x:-X*.46,y:Y[0],z:Z},{k:'socks',c:'navy',x:X*.48,y:Y[0],z:Z},{k:'small',c:'sand',x:-X*.50,y:Y[1],z:Z},{k:'baby',c:'rose',x:X*.48,y:Y[1],z:Z},{k:'small',c:'sage',x:-X*.45,y:Y[2],z:Z},{k:'small',c:'white',x:X*.45,y:Y[2],z:Z}]},
  draw(m,w,h,d){let X=w/2-.012,Z=d/2-.012,Y=[h-.02,h*.665,h*.34];for(let s of [-1,1])for(let q of [-1,1]){rod_(m,[s*X,.05,q*Z],[s*X,h-.012,q*Z],.0105);wheel_(m,s*X,q*Z)}
   for(let y0 of Y){let y=y0-.0075;for(let s of [-1,1]){rod_(m,[s*X,y,-Z],[s*X,y,Z],.0085);rod_(m,[-X,y,s*Z],[X,y,s*Z],.0085)}for(let k of [-1,-.5,0,.5,1])rod_(m,[-X,y,k*(d/2-.06)],[X,y,k*(d/2-.06)],.0065)}}},
 dry_wood:{side:[1,-1],slots(w,h,d){let X=w/2-.05,z=k=>d/2*(1-k)*.92+.012,Y=[h-.02,h*.70,h*.42];return [{k:'towel',c:'white',x:-X*.48,y:Y[1],z:-z(.70)},{k:'towel',c:'rust',x:X*.48,y:Y[1],z:-z(.70)},{k:'wide',c:'cream',x:-X*.30,y:Y[0],z:0},{k:'socks',c:'black',x:X*.70,y:Y[0],z:0},{k:'towel',c:'sage',x:-X*.48,y:Y[1],z:z(.70)},{k:'shorts',c:'denim',x:X*.46,y:Y[1],z:z(.70)},{k:'small',c:'sky',x:-X*.46,y:Y[2],z:z(.42)},{k:'baby',c:'orange',x:X*.46,y:Y[2],z:z(.42)}]},
  draw(m,w,h,d){let X=w/2-.02,D=d/2-.012,y=h-.02-.012,wood=m.col;for(let s of [-1,1])for(let q of [-1,1])m.tube('',[[s*(q>0?X:X-.028),0,q*D],[s*(q>0?X:X-.028),y+.02,-q*.012]],.0135,'plainwood',wood,4);m.tube('',[[-w/2,y,0],[w/2,y,0]],.012,'plainwood',wood,12)
   for(let q of [-1,1])for(let k of [.70,.42]){let z=d/2*(1-k)*.92+.012;m.tube('',[[-w/2+.01,h*k-.0105,q*z],[w/2-.01,h*k-.0105,q*z]],.0105,'plainwood',wood,12)}for(let s of [-1,1])disc(m,'',.012,s*(X-.014),h*.955,0,.055,'metal',kitBrass,14)}},
 dry_line:{side:[1,-1],slots(w,h,d){let y=h-.055,X=w/2-.16,Z=d/2-.06,sag=x=>-.022*(1-(x/(w/2-.03))**2),o=(k,c,x,z,a=0)=>({k,c,x,y:y+sag(x),z,a});return [o('wide','white',-X*.62,-Z),o('pants','navy',0,-Z),o('towel','orange',X*.60,-Z),o('shorts','sand',-X*.86,Z),o('baby','rose',-X*.38,Z),o('socks','grey',-X*.02,Z),o('pants','denim',X*.36,Z),o('baby','sage',X*.86,Z)]},
  draw(m,w,h,d){let X=w/2-.03,Z=d/2-.06,y=h-.055;for(let s of [-1,1]){rod_(m,[s*X,.02,0],[s*X,h-.01,0],.017);m.bar('',[[s*X,h-.045,0,.034,.026,d,.006],[s*X,.014,0,.045,.024,d,.006]],'metal',m.col);rod_(m,[s*X,h*.72,0],[s*X,h-.06,-Z*.9],.008);rod_(m,[s*X,h*.72,0],[s*X,h-.06,Z*.9],.008);for(let z of [-1,1])foot_(m,s*X,-.004,z*(d/2-.03),.017);m.turn('',[[0,0],[.019,0],[.012,.012],[0,.014]],s*X,h-.012,0,'plain',kitRubber,16)}
   for(let z of [-Z,0,Z])m.tube('',Array.from({length:15},(_,i)=>{let x=(i/7-1)*X;return [x,y-.0035-.022*(1-(x/X)**2),z]}),.0032,'plain','#f0e9da',6)}},
 // turned by hand: one side after the other comes to the front
 dry_spin:{side:[1,-1],spin:4,slots(w,h){let r=w/2-.05,R=r*.66,y=h-.13,l=[['wide','white','baby','sky'],['pants','denim','small','orange'],['towel','sage','baby','rose'],['pants','black','small','cream']],out=[];l.forEach(([k,c,k2,c2],q)=>{let A=q*Math.PI/2,co=Math.cos(A),s=Math.sin(A),o=(k,c,x,z,y)=>({k,c,x:x*co+z*s,y,z:-x*s+z*co,a:A,q});out.push(o(k,c,-r*.30,r*.92,y+.075),o(k2,c2,r*.34,r*.92,y+.075))});return out},
  draw(m,w,h){let r=(w/2-.05)*.92,y=h-.13;m.turn('',[[0,0],[.20,0],[.21,.012],[.17,.040],[.035,.055],[0,.055]],0,0,0,'plain','#8d918f',40);rod_(m,[0,.04,0],[0,h-.03,0],.019);rod_(m,[0,h*.5,0],[0,h-.02,0],.015);m.turn('',[[0,0],[.028,0],[.030,.05],[.020,.06],[0,.06]],0,h-.06,0,'plain',kitDark,20);m.turn('',[[0,0],[.030,0],[.030,.07],[0,.07]],0,h*.62,0,'plain',kitDark,20)
   for(let q=0;q<4;q++){let a=q*Math.PI/2+Math.PI/4,X=Math.cos(a)*r*1.4142,Z=Math.sin(a)*r*1.4142,at=k=>[X*k,y-.045+.118*k,Z*k];rod_(m,at(.02),[X,y+.075,Z],.0095);rod_(m,[X*.03,h*.66,Z*.03],at(.46),.006)}
   for(let k of [1,.78,.56]){let R=r*k,Y=y+.075-(1-k)*.118-.0035;for(let q=0;q<4;q++){let A=q*Math.PI/2,co=Math.cos(A),s=Math.sin(A);m.tube('',[-1,-.5,0,.5,1].map(t=>[t*R*co+R*s,Y-.010*(1-t*t),-t*R*s+R*co]),.0030,'plain','#f0e9da',6)}}}},
 dry_wall:{side:[1],slots(w,h,d){let X=w/2-.06,y=h*.70,z=[-d/2+.13,-d/2+.255,d/2-.05];return [{k:'towel',c:'white',x:-X*.50,y,z:z[0]},{k:'shorts',c:'navy',x:X*.48,y,z:z[0]},{k:'baby',c:'orange',x:-X*.52,y,z:z[1]},{k:'small',c:'cream',x:X*.42,y,z:z[1]},{k:'towel',c:'sage',x:-X*.43,y,z:z[2]},{k:'socks',c:'black',x:X*.42,y,z:z[2]},{k:'socks',c:'rose',x:X*.88,y,z:z[2]}].map(s=>({...s,up:1.4}))},
  draw(m,w,h,d){let X=w/2-.02,y=h*.70-.0075,z0=-d/2;for(let s of [-1,1]){m.bar('',[[s*X,h*.5,z0+.006,.034,h,.012,.003]],'metal',m.col);rod_(m,[s*X,y,z0+.012],[s*X,y,d/2-.03],.0085);rod_(m,[s*X,.02,z0+.012],[s*X,y,z0+d*.62],.006);disc(m,'',.013,s*X,y,z0+.016,.03,'plain',kitDark,14)}for(let z of [z0+.13,z0+.255,d/2-.05])rod_(m,[-X,y,z],[X,y,z],.0075);rod_(m,[-X,h-.03,z0+.012],[X,h-.03,z0+.012],.006)}}
}
for(let k in dryers)kitMakers[k]=(m,w,h,d)=>{dryers[k].draw(m,w,h,d);dryers[k].slots(w,h,d).forEach((s,i)=>garment(m,'cloth'+i,s,i))}
const drySlots=v=>dryers[products[v.id].prop].slots(v.w/100,v.h/100,v.d/100)
// ---- baskets. grip: how far out and how high the hands take it; well: the floor of the inside, and how wide it is
const wall_=(m,rings,tex,col)=>loft(m,'',rings,tex,col)
const bins={
 bin_plastic:{grip:(w,h,d)=>[w/2-.012,h-.022],round:5,draw(m,w,h,d){wall_(m,[[0,w*.80,d*.78,0,5],[.012,w*.83,d*.81,0,5],[h*.86,w*.955,d*.945,0,5],[h-.022,w*.975,d*.965,0,5],[h-.020,w,d,0,5],[h-.004,w,d,0,5],[h,w-.012,d-.012,0,5],[h-.004,w-.036,d-.036,0,5],[h*.5,w*.86,d*.84,0,5],[.022,w*.79,d*.77,0,5],[.020,.03,.03,0,2]],'plain',m.col)
   for(let s of [-1,1]){m.box('',s*(w*.482)-.004,s*(w*.482)+.004,h-.066,h-.034,-.065,.065,.003,'plain','#55524c');for(let r=0;r<3;r++)for(let i=-3;i<4;i++){let y=h*(.24+r*.20),k=.392+.083*(y/h);m.bar('',[[i*w*.098,y,s*(d*k+.0012),w*.050,h*.120,.004,.0015]],'plain','#9b9486')}for(let r=0;r<2;r++)for(let i=-1;i<2;i++){let y=h*(.24+r*.20),k=.404+.081*(y/h);m.bar('',[[s*(w*k+.0012),y,i*d*.150,.004,h*.120,d*.075,.0015]],'plain','#9b9486')}}}},
 bin_rope:{grip:(w,h,d)=>[w/2-.006,h-.012],round:2,full:.84,draw(m,w,h,d){let k=9,H=h-.055;wall_(m,[[0,w*.74,d*.74,0,2],...Array.from({length:k},(_,i)=>[[H*(i+.10)/k,w*(.80+.17*Math.sin((i+.5)/k*1.9)),d*(.80+.17*Math.sin((i+.5)/k*1.9)),0,2],[H*(i+.9)/k,w*(.80+.17*Math.sin((i+.5)/k*1.9))+.004,d*(.80+.17*Math.sin((i+.5)/k*1.9))+.004,0,2]]).flat(),[H,w*.95,d*.95,0,2],[H-.004,w*.90,d*.90,0,2],[H*.5,w*.86,d*.86,0,2],[.022,w*.72,d*.72,0,2],[.020,.03,.03,0,2]],'knit',m.col)
   for(let s of [-1,1])m.tube('',[[s*(w*.468),H-.06,-.075],[s*(w*.478),H-.005,-.070],[s*(w/2-.010),h-.018,-.042],[s*(w/2-.006),h-.011,0],[s*(w/2-.010),h-.018,.042],[s*(w*.478),H-.005,.070],[s*(w*.468),H-.06,.075]],.0105,'leather','#a9774a',10)}},
 bin_wire:{grip:(w,h,d)=>[w/2-.010,h-.030],round:5,draw(m,w,h,d){let ring=(y,k,r)=>{let W=w/2*k,D=d/2*k,c=.05,p=[];for(let [sx,sz,a0] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<5;i++){let a=(a0+i/4)*Math.PI/2;p.push([sx*(W-c)+Math.cos(a)*c,y,sz*(D-c)+Math.sin(a)*c])}p.push(p[0]);m.tube('',p,r,'metal',m.col,8)};ring(h-.03,.96,.0052);ring(h*.62,.92,.0026);ring(h*.33,.88,.0026);ring(.006,.83,.0045)
   for(let s of [-1,1]){for(let i=-6;i<7;i++)m.tube('',[[i*w*.063,.006,s*d*.415],[i*w*.0725,h-.03,s*d*.48]],.0020,'metal',m.col,6);for(let i=-4;i<5;i++)m.tube('',[[s*w*.415,.006,i*d*.083],[s*w*.48,h-.03,i*d*.096]],.0020,'metal',m.col,6);m.tube('',[[s*w*.48,h-.03,-.062],[s*(w/2-.010),h-.012,-.058],[s*(w/2-.010),h-.012,.058],[s*w*.48,h-.03,.062]],.0040,'metal',m.col,8);m.tube('',[[s*(w/2-.010),h-.012,-.050],[s*(w/2-.010),h-.012,.050]],.0115,'plainwood','#b98a55',12)}
   for(let i=-6;i<7;i++)m.tube('',[[i*w*.063,.006,-d*.415],[i*w*.063,.006,d*.415]],.0020,'metal',m.col,6);wall_(m,[[.012,w*.80,d*.80,0,5],[h*.80,w*.905,d*.90,0,5],[h*.81,w*.90,d*.895,0,5],[h*.5,w*.86,d*.855,0,5],[.022,w*.79,d*.79,0,5],[.020,.03,.03,0,2]],'fabric','#ece4d5')}},
 bin_canvas:{grip:(w,h,d)=>[w/2+.004,h*.80],round:4,draw(m,w,h,d){wall_(m,[[0,w*.92,d*.92,0,4],[.02,w*.95,d*.95,0,4],[h*.5,w*.985,d*.985,0,4],[h-.05,w*.98,d*.98,0,4],[h-.048,w*.995,d*.995,0,4],[h-.006,w*.99,d*.99,0,4],[h,w*.97,d*.97,0,4],[h-.02,w*.955,d*.955,0,4],[h*.5,w*.95,d*.95,0,4],[.024,w*.90,d*.90,0,4],[.022,.03,.03,0,2]],'fabric',m.col);wall_(m,[[.001,w*.95,d*.95,0,4],[.055,w*.975,d*.975,0,4],[.057,w*.96,d*.96,0,4]],'leather','#a9774a')
   for(let s of [-1,1]){m.tube('',[[s*w*.492,h*.80,-.070],[s*(w/2+.006),h*.80,-.052],[s*(w/2+.010),h*.80,0],[s*(w/2+.006),h*.80,.052],[s*w*.492,h*.80,.070]],.0085,'leather','#a9774a',10);for(let z of [-.072,.072])m.bar('',[[s*(w*.4965),h*.80,z,.006,.036,.026,.003]],'leather','#a9774a')}}},
 bin_wicker:{grip:(w,h,d)=>[w/2-.004,h*.82],round:4,draw(m,w,h,d){let k=8,at=i=>.86+.12*i/k;wall_(m,[[0,w*.84,d*.84,0,4],...Array.from({length:k},(_,i)=>[[h*.95*(i+.12)/k,w*at(i+.12),d*at(i+.12),0,4],[h*.95*(i+.5)/k,w*(at(i+.5)+.008),d*(at(i+.5)+.010),0,4],[h*.95*(i+.88)/k,w*at(i+.88),d*at(i+.88),0,4]]).flat(),[h*.955,w*.99,d*.99,0,4],[h*.99,w,d,0,4],[h,w*.97,d*.96,0,4],[h*.985,w*.93,d*.91,0,4],[h*.5,w*.86,d*.84,0,4],[.024,w*.79,d*.77,0,4],[.022,.03,.03,0,2]],'knit',m.col)
   for(let s of [-1,1])m.tube('',[[s*w*.470,h*.80,-.075],[s*(w/2-.002),h*.825,-.045],[s*(w/2),h*.83,0],[s*(w/2-.002),h*.825,.045],[s*w*.470,h*.80,.075]],.0100,'knit','#7d5230',10)}},
 bin_fold:{grip:(w,h,d)=>[w/2-.012,h-.024],round:6,draw(m,w,h,d){let f='#eceae4';wall_(m,[[0,w*.84,d*.82,0,6],[.05,w*.87,d*.85,0,6],[.052,w*.90,d*.88,0,6],[.072,w*.90,d*.88,0,6],[.074,w*.885,d*.865,0,6]],'plain',f);wall_(m,[[.070,w*.885,d*.865,0,6],[h*.40,w*.930,d*.915,0,6],[h*.46,w*.905,d*.89,0,6],[h*.52,w*.935,d*.92,0,6],[h*.82,w*.965,d*.955,0,6]],'plain',m.col);wall_(m,[[h*.80,w*.975,d*.965,0,6],[h-.022,w*.98,d*.97,0,6],[h-.020,w,d,0,6],[h-.004,w,d,0,6],[h,w-.012,d-.012,0,6],[h-.004,w-.040,d-.040,0,6],[h*.5,w*.86,d*.84,0,6],[.022,w*.80,d*.78,0,6],[.020,.03,.03,0,2]],'plain',f)
   for(let s of [-1,1])m.box('',s*(w*.487)-.004,s*(w*.487)+.004,h-.054,h-.030,-.062,.062,.003,'plain','#55524c')}}
}
// the clothes in a basket: three layers, the last one stands a little over the rim
function pileOf(m,w,h,d,p,full=1){h*=full
 let C=[['sand','white','navy','sage'],['cream','denim','rust','white'],['orange','white','sky','grey']],y=[.024,h*.42,h*.70],top=[h*.42,h*.70,h*.98]
 for(let l=0;l<3;l++)C[l].forEach((c,i)=>{let f=.80+.045*l,X=w*f,D=d*f,n=36,k=24,P=[],U=[],I=[],row=k+1,sx=i%2?1:-1,sz=i<2?-1:1,x0=sx*X*.20,z0=sz*D*.19,rx=X*.31,rz=D*.315,seed=l*4+i
   for(let a=0;a<=n;a++)for(let b=0;b<=k;b++){let t=a/n*6.28319,q=b/k*Math.PI/2,r=Math.sin(q),ct=Math.cos(t),st=Math.sin(t),w1=1+.09*Math.sin(t*5+seed*2)+.05*Math.sin(t*9+seed+q*4),px=x0+rx*r*ct*w1,pz=z0+rz*r*st*w1,u=Math.cos(q),fold=.026*Math.abs(Math.sin(px*21+seed*3+pz*9+1.3*Math.sin(pz*17+seed)))+.014*Math.abs(Math.sin(pz*33-px*12+seed*2+Math.sin(px*25)))-.018
    let e=p>=4?Math.max(Math.abs(px)/(X/2),Math.abs(pz)/(D/2)):Math.hypot(px/(X/2),pz/(D/2));if(e>1){px/=e;pz/=e}let py=y[l]+(top[l]-y[l])*(.45+.55*u)+fold*Math.min(1,.3+u*2)+(i*.011)-(1-Math.min(1,u*3))*(top[l]-y[l])*.4;P.push(px,Math.max(.026,py),pz);U.push(px*1.8+seed,pz*1.8)}
   for(let a=0;a<n;a++)for(let b=0;b<k;b++){let s=a*row+b,o=s+row;I.push(s,s+1,o,s+1,o+1,o)}clothPut(m,'pile'+(l+1),wear[c],P,U,I,0,'fabric')})
}
for(let k in bins)kitMakers[k]=(m,w,h,d)=>{bins[k].draw(m,w,h,d);pileOf(m,w,h,d,bins[k].round,bins[k].full)}
// ---- a real drum behind the door and under the lid: a round hole is cut into the housing, and what lies behind it turns
const holesCut=new WeakMap()
// takes the faces that look along one axis away inside a circle; near: only from this depth on
function cutRound(g,ax,c,r,near){
 if(holesCut.has(g))return holesCut.get(g);let [i,j]=ax===2?[0,1]:[0,2],G=g.index?g.toNonIndexed():g,p=G.attributes.position.array,q=G.attributes.normal.array,u=G.attributes.uv.array,P=[],N=[],U=[],n=36,e=Array.from({length:n},(_,k)=>[Math.cos(k/n*6.28319),Math.sin(k/n*6.28319)]),R=r*Math.cos(Math.PI/n)
 let put=l=>{for(let k=1;k<l.length-1;k++)for(let v of [l[0],l[k],l[k+1]]){P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5]);U.push(v[6],v[7])}},far=(v,d)=>(v[i]-c[0])*d[0]+(v[j]-c[1])*d[1]-R
 for(let t=0;t<p.length/9;t++){let tri=[0,1,2].map(k=>{let a=(t*3+k)*3,b=(t*3+k)*2;return [p[a],p[a+1],p[a+2],q[a],q[a+1],q[a+2],u[b],u[b+1]]})
  if(Math.abs(tri[0][3+ax])<.6||Math.max(...tri.map(v=>v[ax]))<near){put(tri);continue}
  let rest=tri,out=[];for(let d of e){if(rest.length<3)break;let a=[],b=[];for(let k=0;k<rest.length;k++){let v=rest[k],w=rest[(k+1)%rest.length],f=far(v,d),h=far(w,d);(f>0?b:a).push(v);if(f>0!==h>0){let m=f/(f-h),x=v.map((z,o)=>z+(w[o]-z)*m);a.push(x);b.push(x)}}if(b.length>2)out.push(b);rest=a}
  if(rest.length<3||out.length===0&&rest.length<3)put(tri);else out.forEach(put)}
 let h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('normal',new T.Float32BufferAttribute(N,3));h.setAttribute('uv',new T.Float32BufferAttribute(U,2));holesCut.set(g,h);return h
}
const drumKept={}
function drumSkin(){return drumKept.skin??=(()=>{let c=document.createElement('canvas');c.width=512;c.height=256;let x=c.getContext('2d');x.fillStyle='#aab1b4';x.fillRect(0,0,512,256);for(let j=0;j<8;j++)for(let i=0;i<16;i++){let X=i*32+(j%2?16:0)+8,Y=j*32+16;x.fillStyle='#d3d8da';x.beginPath();x.arc(X+1,Y+1.5,6.5,0,7);x.fill();x.fillStyle='#3b4144';x.beginPath();x.arc(X,Y,5.2,0,7);x.fill()}
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,color:'#c3c8ca',roughness:.42,metalness:.35,side:T.DoubleSide,...(shine()?{envMap:shine(),envMapIntensity:.45}:{})})})()}
// a heap of clothes: lumps of crumpled cloth
function heap(l){return l.map(([x,y,z,r,c],i)=>{let g=drumKept['lump'+i+'_'+r]??=(()=>{let g=new T.IcosahedronGeometry(r,6),p=g.attributes.position;for(let k=0;k<p.count;k++){let a=p.getX(k)/r,b=p.getY(k)/r,d=p.getZ(k)/r,f=1+.15*Math.sin(a*4.2+i*2+1.5*Math.sin(d*3.1+i)+b*1.5)+.07*Math.sin(b*8.5-a*5+i*3+d*4)+.035*Math.sin(a*15+d*11+i);p.setXYZ(k,a*r*f*1.32,b*r*f*.74,d*r*f*1.12)}g.deleteAttribute('normal');g=joinPoints(g);g.computeVertexNormals();return g})(),q=new T.Mesh(g,partMat(wear[c],'fabric'));q.position.set(x,y,z);q.rotation.set(i,i*2,i*.7);q.userData.wet=true;return q})}
function joinPoints(g){let p=g.attributes.position,u=g.attributes.uv,at=new Map(),P=[],U=[],I=[];for(let i=0;i<p.count;i++){let k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();let n=at.get(k);if(n==null){at.set(k,n=P.length/3);P.push(p.getX(i),p.getY(i),p.getZ(i));U.push(u.getX(i),u.getY(i))}I.push(n)}let h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('uv',new T.Float32BufferAttribute(U,2));h.setIndex(I);return h}
function realDrum(g,kind,id){
 let front=kind==='frontwasher',ax=front?2:1,c=front?[0,.395]:[0,.066],r=front?.146:.134,deep=front?.33:.38,edge=front?.262:.893,dark=partMat(kitRubber,'plain'),steel=partMat('#b4babd','metal')
 for(let m of [...g.children]){let col=m.userData.col,tex=m.userData.tex;if(front&&(tex==='knit'||col==='#23282b'||col==='#4b5256')){g.remove(m);continue}if(tex==='ceramic'||front&&col==='#6d7173')m.geometry=cutRound(m.geometry,ax,c,r,front?.2:.85)}
 let turn=new T.Group(),still=new T.Group(),put=(to,q)=>{q.castShadow=false;q.receiveShadow=true;q.userData.product=id;q.userData.drum=true;to.add(q);return q};turn.position.set(0,front?c[1]:0,front?0:c[1]);still.position.copy(turn.position)
 let lie=q=>{if(front)q.rotateX(Math.PI/2);return q},K=k=>'drum'+(front?'f':'t')+k,at=v=>front?[0,0,edge-v]:[0,edge-v,0]
 put(turn,new T.Mesh(drumKept[K('wall')]??=(()=>{let q=lie(new T.CylinderGeometry(r*.985,r*.985,deep-.03,48,1,true));q.translate(...at(deep/2+.015));return q})(),drumSkin()))
 put(turn,new T.Mesh(drumKept[K('end')]??=(()=>{let q=new T.CircleGeometry(r*.985,48);if(!front)q.rotateX(-Math.PI/2);q.translate(...at(deep));return q})(),drumSkin()))
 put(turn,new T.Mesh(drumKept[K('ribs')]??=mergeAll(Array.from({length:front?3:4},(_,k)=>{let q;if(front){q=new T.CylinderGeometry(.006,.030,.034,4,1);q.rotateY(Math.PI/4);q.scale(1,1,1);q.translate(0,-r+.017,0);q.scale(1,1,6.2);q.translate(0,0,edge-deep*.52);q.rotateZ(k*2.0944)}else{q=new T.BoxGeometry(r*1.5,.030,.020);q.translate(0,edge-deep+.022,0);q.rotateY(k*Math.PI/4)}return q})),steel))
 put(still,new T.Mesh(drumKept[K('rim')]??=(()=>{let q=new T.TorusGeometry(r*.995,.0085,12,56);if(!front)q.rotateX(Math.PI/2);q.translate(...at(.002));return q})(),front?dark:partMat('#e8ebea','plain')))
 put(still,new T.Mesh(drumKept[K('lip')]??=(()=>{let q=lie(new T.CylinderGeometry(r*.99,r*.99,.036,48,1,true));q.translate(...at(.018));return q})(),front?dark:partMat('#dfe3e2','plain')))
 for(let q of heap(front?[[-.050,-.075,.10,.062,'rust'],[.052,-.082,.13,.060,'cream'],[.004,-.060,.20,.058,'sage'],[-.044,-.020,.06,.056,'sand'],[.048,-.030,.05,.054,'sky']]:[[-.052,edge-.250,-.030,.062,'rust'],[.050,edge-.255,.036,.062,'cream'],[-.012,edge-.235,.058,.058,'sage'],[.028,edge-.230,-.052,.056,'sky'],[.0,edge-.185,.004,.052,'sand']])){put(turn,q);q.visible=false}
 g.userData.turn=turn;g.add(still,turn)
}
// ---- what is seen of the clothes: on the rack, in the basket, in the drum
const binLoad=it=>it.rec.out?it.load||0:3,hungOn=it=>Math.min(ownRec(it).hung||0,drySlots(it.rec.v).length)
function dressLaundry(it){
 it=it.real||it;let p=isProp(it.rec.v)&&washKind(it),g=it.root.children[0];if(!g||!p)return
 if(isDryer(p)){let n=hungOn(it);if(g.userData.shown!==n){g.userData.shown=n;for(let m of g.children)if(m.userData.hang!=null)m.visible=m.userData.hang<n}}
 else if(isBin(p))showPile(g,binLoad(it));else if(isWasher(p)&&g.userData.turn){let full=!!(it.wash?.load||it.clean);if(g.userData.shown!==full){g.userData.shown=full;for(let m of g.userData.turn.children)if(m.userData.wet)m.visible=full}}
}
function showPile(g,n){if(g.userData.shown===n)return;g.userData.shown=n;for(let m of g.children)if(m.userData.pile)m.visible=m.userData.pile<=n}
// the drum turns, and under the lid of a top loader it can be seen through the glass while it does
let lidGlass=null
function turnDrum(it,a,on){
 let g=it.root.children[0],d=g.userData.turn;if(!d)return;d.rotation[washKind(it)==='frontwasher'?'z':'y']=a;dressLaundry(it)
 if(washKind(it)==='topwasher')for(let m of g.children)if(m.userData.col==='#29343a'){m.userData.own??=m.material;m.material=on?lidGlass??=new T.MeshStandardMaterial({color:'#9fb4bb',transparent:true,opacity:.24,roughness:.08,side:T.DoubleSide,depthWrite:false,...(shine()?{envMap:shine(),envMapIntensity:.7}:{})}):m.userData.own}
}
// ---- the round. kit: what use.js knows about reaching, bending and walking for this body
const wetWords={need:'ยังซักผ้าไม่ได้ ต้องมีราวตากผ้าก่อน จะวางในห้องนี้หรือห้องที่เชื่อมกันก็ได้ เพิ่มได้ที่ พล็อพ หมวดซักผ้า',far:'เดินไปที่ราวตากผ้าไม่ถึง ลองขยับของที่ขวางออกก่อน',bin:'ยังไม่มีตะกร้าผ้า จะวางในห้องนี้หรือห้องที่เชื่อมกันก็ได้ เพิ่มได้ที่ พล็อพ หมวดซักผ้า',washer:'ยังไม่มีเครื่องซักผ้า จะวางในห้องนี้หรือห้องที่เชื่อมกันก็ได้ เพิ่มได้ที่ พล็อพ หมวดซักผ้า',full:'ราวเต็มแล้ว กดที่ราวแล้วเลือก “เก็บผ้า” ก่อน',busy:'อีกคนกำลังซักผ้าอยู่ รอให้เสร็จก่อนนะ'}
// what can be asked for at a washer, a basket and a rack
function laundryTasks(it){
 let p=washKind(it);if(isWasher(p))return [it.wash?'washoff':it.clean?'hang':'wash'];if(isBin(p))return (it.rec.y||0)>1.1?[]:[it.wet?'hang':'launder']
 return hungOn(it)?['takein']:['washdry']
}
// Racks, baskets and washers in the rooms that are joined to this one: the same thing, seen from here. What is told about it (how many
// clothes, running or not) is told to the thing itself, only its place is that in this room
function farThings(scene,test){
 let suite=scene.userData.suite,out=[],V=new T.Vector3(),kept=scene.userData.farKept??=new Map();for(let r of suite?.list||[]){if(suite.unseen(r))continue;for(let i of r.scene.userData.items?.values()||[]){if(!isProp(i.rec.v)||!test(washKind(i)))continue
  V.copy(i.root.position).setY(0).applyMatrix4(r.at);let uid=r.v.id+'/'+i.uid,at={x:V.x,z:V.z,deg:(i.root.rotation.y+r.turn)*180/Math.PI},key=[at.x,at.z,at.deg].map(n=>n.toFixed(3)).join(),old=kept.get(uid)
  if(old?.key!==key||old.i!==i||old.r!==r){let rec=new Proxy(i.rec,{get:(o,k)=>k in at?at[k]:o[k]}),own={uid,rec,real:i,far:r};kept.set(uid,old={key,i,r,it:new Proxy(i,{get:(o,k)=>k in own?own[k]:o[k]})})}out.push(old.it)}}return out
}
const ownRec=i=>(i.real||i).rec
// keeps how many clothes hang there, and whether a basket is empty, with the room it stands in
function keepLaundry(scene,i){
 if(!i.far)return scene.userData.keep?.(i);let r=i.far,k=layoutKey(r.v),data=readLayout(k),o=data[i.real.uid];if(!o)return;for(let q of ['hung','out'])if(i.real.rec[q])o[q]=i.real.rec[q];else delete o[q];persist(k,data);r.sig=shotState(r.v.id).sig
}
function* useLaundry(q){
 let {A,item,action,blocked,S,U,z,t,V,stop,off,come,bend,fit,press,step,Yof,worldYaw,ahead}=q,chest=inChest,scene=A.scene,at0=item.root.getWorldPosition(V()),kind=washKind(item),angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),PI=Math.PI
 let every=(f,at=at0)=>[...scene.userData.items.values(),...farThings(scene,f)].filter(i=>isProp(i.rec.v)&&f(washKind(i))).map(i=>[i,i.root.getWorldPosition(V()).distanceTo(at)+(i.far?3:0)]).sort((a,b)=>a[1]-b[1]).map(o=>o[0]),first=(l,...tests)=>{for(let f of tests){let i=l.find(f);if(i)return i}return l[0]}
 let other=scene.userData.laundry;if(other&&other!==A)return blocked(wetWords.busy)
 // ---- who and what takes part
 let racks=every(isDryer),bin=every(isBin).filter(i=>(i.rec.y||0)<=1.1),washers=every(isWasher),gather=action==='takein',room=r=>drySlots(r.rec.v).length-hungOn(r),yawOf=i=>i.rec.deg*PI/180
 let washer=isWasher(kind)?item:action==='hang'?first(washers,i=>i.clean,i=>i.wash?.load):first(washers,i=>i.clean,i=>!i.wash)
 if(!racks.length)return blocked(wetWords.need);if(!bin.length)return blocked(wetWords.bin)
 bin=isBin(kind)?item:action==='hang'&&bin.find(i=>i.wet)||(gather||washer?.clean||washer?.wash?first(bin,i=>!binLoad(i)):first(bin,i=>i.wet,i=>binLoad(i)>0))
 let rack=isDryer(kind)?item:gather?first(racks,i=>hungOn(i)):first(every(isDryer,(washer||item).root.getWorldPosition(V())),i=>!hungOn(i),i=>room(i)>0)
 if(!gather&&!bin.wet&&!washer)return blocked(wetWords.washer)
 let wash=!gather&&!bin.wet&&!washer.clean&&!washer.wash?.load,regather=false
 // an empty basket: the clothes are on a rack, and are taken down first
 if(wash&&!binLoad(bin)){let r=hungOn(rack)?rack:racks.find(i=>hungOn(i));if(r){rack=r;regather=true}else{delete bin.rec.out;bin.load=3;dressLaundry(bin)}}
 if(!gather&&!regather&&room(rack)<1){rack=racks.find(i=>room(i)>0);if(!rack)return blocked(wetWords.full)}
 // ---- sizes
 let bv=bin.rec.v,bw=bv.w/100,bh=bv.h/100,bd=bv.d/100,bk=washKind(bin),[gx,gy]=(bins[bk]||{grip:(w,h)=>[w/2-.012,h*.93]}).grip(bw,bh,bd),floorY=Yof(bin),quarter=0
 let B={easy:1,G:heldThing('copy',bin,0)},copy=B.G.userData.copy,put=false,dirty=false,pieces=0;B.G.visible=false
 let say=s=>A.say(s),fill=n=>{bin.load=n;if(n>=3)delete bin.rec.out;else bin.rec.out=1;showPile(copy,n);dirty=true;scene.backdrop=null},here=i=>!i||A.alive(i),alive=()=>[bin,rack,washer].every(here)
 showPile(copy,binLoad(bin))
 B.grips=[-1,1].map(s=>({s,at:()=>[s*(quarter%2?bd/2:gx),gy,-.02],r:.012,t:[s*.35,.9,.1],f:[-s*.38,-.05,.92]}));B.carry=()=>({at:chest(A,[0,.18,.125+(quarter%2?bw:bd)*.5]),of:[0,gy,0]});B.home=()=>B.rest
 let half=()=>(quarter%2?bw:bd)/2,held={D:0,lean:0,c:0},D=()=>held.D,R=Math.hypot(bw,bd)*.41
 scene.userData.laundry=A;A.uses=[bin,rack,washer].filter(Boolean).map(i=>i.uid)
 let base=bin.root.children[0]
 U.tidy=()=>{if(washer?.wash)washer.wash.watch=false;B.G.removeFromParent();base.visible=true;if(scene.userData.laundry===A)scene.userData.laundry=null;A.uses=null;for(let i of [bin,rack])if(here(i))dressLaundry(i);scene.backdrop=null;if(dirty){if(here(bin))keepLaundry(scene,bin);if(here(rack))keepLaundry(scene,rack)}}
 // ---- the basket: up, down, and from place to place
 let own=()=>yawOf(bin),turnTo=()=>Math.round(angle(worldYaw()-own())/(PI/2))
 let squared=yaw=>{let a=angle(yaw-own()),n=Math.round(a/(PI/2));return (put&&(n-quarter)%2||!put&&n%2?.6:0)+Math.abs(a-n*PI/2)*.45}
 let facing=()=>{quarter=turnTo();copy.rotation.y=-quarter*PI/2;B.rest={o:bin.root.getWorldPosition(V()),yaw:own()+quarter*PI/2}}
 function* up(lean,c){S.rc=S.tk=0;U.hold=B;scene.add(B.G);U.reach={};yield t(.6,{gr:1,gl:1,lean,crouch:c});B.G.visible=true;base.visible=false;scene.backdrop=null;yield t(.12,{});yield t(.85,{rc:1,lean:0,crouch:0})}
 function* down(lean,c){yield t(.95,{rc:0,lean,crouch:c});yield t(.12,{})}
 function* fetch(){say('กำลังยกตะกร้าผ้า');let lean=yield* come(bin,floorY+gy,false,undefined,.08,squared);if(lean==null)return false;facing();put=true;held={D:Math.hypot(S.x,S.z),lean,c:q.stoop};yield* up(lean,q.stoop);A.leave();return true}
 function* home(){say('กำลังเอาตะกร้าไปเก็บที่เดิม');let lean=yield* come(bin,floorY+gy,false,undefined,.08,squared);if(lean==null)return false;facing();yield* down(lean,q.stoop);B.G.visible=false;base.visible=true;dressLaundry(bin);scene.backdrop=null;yield t(.45,{gr:0,gl:0,lean:0});return true}
 // where the basket can stand on the floor while the hands are busy. l: the places at a piece where the body stands, face: where it looks
 function floorSpot(it,l,zAt,face,likes){
  let best=null,turn=yawOf(it);for(let pad of [R,R*.75,R*.5])if(!best)for(let x of l)for(let a of [1.3,1.57,1.85,2.15,2.45,2.8])for(let s of [1,-1]){let yaw=face+s*a,X=x+Math.sin(yaw)*D(),Z=zAt+Math.cos(yaw)*D(),[wx,wz]=A.spin(it.rec,X,Z);if(A.solid(wx,wz,pad))continue
   if(l.some(o=>Math.hypot(o-X,zAt-Z)<R+.08))continue;let c=a+(likes&&likes!==Math.sign(X-x)?.5:0)+Math.abs(x)*.2;if(!best||c<best.c)best={c,x,z:zAt,yaw,o:V(wx,0,wz),yawW:yaw+turn}}
  if(!best){let yaw=face+1.6,x=l[0],[wx,wz]=A.spin(it.rec,x+Math.sin(yaw)*D(),zAt+Math.cos(yaw)*D());best={x,z:zAt,yaw,o:V(wx,0,wz),yawW:yaw+turn}}
  return best
 }
 let spot=null,turning={turn:true},leanTo=y=>bend(held.D,y,held.c)??held.lean
 function* setDown(s){spot=s;yield t(.6,{x:s.x,z:s.z,yaw:s.yaw,look:0,crouch:0,lean:0},turning);B.rest={o:s.o,yaw:s.yawW};yield* down(held.lean,held.c);yield t(.35,{gr:0,gl:0});U.hold=null;yield t(.4,{lean:.05,crouch:0})}
 function* takeUp(){yield t(.6,{x:spot.x,z:spot.z,yaw:spot.yaw,look:0,crouch:held.c,lean:held.lean*.6},turning);yield* up(held.lean,held.c);spot=null}
 let inBin=k=>()=>({o:spot.o.clone().add(V(0,bh*k,0)),yaw:worldYaw()})
 // an armful of clothes out of the basket, or into it
 let armful=()=>{let G=heldThing('cloth');return {G,easy:1,grips:[-1,1].map(s=>({s,at:[s*.10,-.075,-.02],r:.01,f:[-s*.35,0,.95],t:[s,0,0]})),carry:()=>({at:chest(A,[0,.15,.265]),of:[0,0,0]})}}
 let grasp=H=>{U.hold=H;scene.add(H.G);H.G.visible=false;S.rc=S.tk=S.tp=0},letGo=()=>{U.hold?.G.removeFromParent();U.hold=null;U.reach={};S.rc=S.tk=S.tp=0}
 // walks up to a piece with the basket. null: another order; false: no way
 let wayTo=(it,l)=>A.reachSpot(it,l)
 function* goTo(it,l){for(let n=0;n<3;n++){let go=wayTo(it,l);if(!go)return false;yield* A.travel(go.path);if(!alive())return null;let p=stop();if(p){if(p.action!=='stop')return null;A.stopped();return false}let [x,z]=A.spin(it.rec,go.o[0],go.o[1]);if(Math.hypot(S.x-x,S.z-z)<.4){A.enter(it);return go.o}}return false}
 // ---- the washer
 let leaf,front,wd,face,x0,out,outs,cs,drum,btn
 if(washer){leaf=leafOf(washer);front=washKind(washer)==='frontwasher';wd=A.dims(washer);face=wd.d/2;x0=front?.02*wd.w:0;out=step(front?.46:.40);outs=[0,.05,.10,.15].map(o=>face+out-o);cs=front?[.12,.24,.36,.44]:[0,.06];drum=front?[0,.375,.165]:[0,.945,.066];btn=front?[.03,.77,.287]:[.17,.978,-.166]}
 let bar=s=>()=>{let p=leaf.at(),f=p.clone().sub(chest(A,[s*.17,.3,0]));f.y=0;f.normalize();return {p,r:.009,t:V(0,1,0),f:f.add(ahead(-s*PI/2).multiplyScalar(.35))}},edge=s=>()=>({p:leaf.at(),r:.008,f:leaf.way(0,.12,-1),t:leaf.way(s,0,0)})
 function* openUp(){
  U.leaf=leaf;let grab=fit(leaf.at(),x0,outs,cs,0,washer),c=grab.crouch;yield t(.55,{x:x0,z:face+out,yaw:PI,crouch:c,look:0,lean:0},turning);U.reach={[-1]:front?bar(-1):edge(-1)};yield t(.55,{gr:1,lean:grab.lean,z:grab.z})
  if(front){let pull=fit(leaf.far(.5),x0,[0,.08,.16,-.06].map(o=>face+out+o),[c],0,washer);yield t(.75,{dk:.5,lean:pull.lean,z:pull.z});yield t(.5,{dk:1,gr:0,lean:.10,z:face+out,crouch:c*.5})}else{yield t(.8,{dk:.6,lean:.05});yield t(.4,{dk:1,gr:0,crouch:0})}U.reach={}
 }
 function* shut(){
  let c=front?fit(leaf.far(0),x0,outs,cs,0,washer).crouch:0;yield t(.5,{x:x0,z:face+out,yaw:PI,look:0,crouch:c,lean:.06},turning)
  if(front){let p=()=>{let w=leaf.on(.17,.395,leaf.pivot[2]-.004);return {p:w,tip:1,f:w.clone().sub(chest(A,[.17,.30,0])),t:V(0,1,0)}};U.reach={1:p};yield t(.55,{gl:1,lean:.2});yield t(.8,{dk:.30,lean:.18});yield t(.4,{dk:0,gl:0})}
  else{U.reach={[-1]:()=>({p:leaf.on(0,.91,.17),tip:1,f:leaf.on(0,.91,.17).sub(chest(A,[-.17,.34,0])),t:ahead(PI/2)})};yield t(.55,{gr:1,lean:.14});yield t(.9,{dk:0,lean:.16});yield t(.3,{gr:0})}U.reach={}
 }
 function* pushStart(){let p=()=>leaf.spot(...btn);U.reach={[-1]:press(p)};let tap=fit(p(),x0,outs,front?[0,.06,.12]:[0],0,washer);yield t(.6,{x:x0,yaw:PI,gr:1,crouch:tap.crouch,lean:tap.lean,z:tap.z});yield t(.2,{})}
 let into=()=>fit(leaf.spot(drum[0],drum[1],drum[2]+(front?.05:.0)),x0,outs,front?[.12,.24,.36,.44]:[0,.05],0,washer),inDrum=()=>({o:leaf.spot(...drum),yaw:worldYaw()})
 function* toBasket(H,x,zz){yield t(.6,{x:spot.x,z:spot.z,yaw:spot.yaw,crouch:held.c,lean:leanTo(.80*bh),...(H||{})},{turn:true,...(x!=null&&Math.hypot(spot.x-x,spot.z-zz)>.12?{d:Math.hypot(spot.x-x,spot.z-zz)}:{})})}
 function* load(){for(let k=0;k<2;k++){let H=armful();H.home=inBin(.86);H.work=inDrum;H.extra=G=>G.scale.setScalar((.72+.23*S.rc)*(1-.35*S.tk));yield* toBasket();grasp(H);yield t(.45,{gr:1,gl:1});H.G.visible=true;fill(k?0:1);yield t(.6,{rc:1,lean:.04,crouch:0});let g=into();yield t(.55,{x:x0,z:face+out,yaw:PI,crouch:g.crouch*.6},turning);yield t(.7,{tk:1,lean:g.lean,z:g.z,crouch:g.crouch});washer.clean=true;dressLaundry(washer);letGo();scene.backdrop=null;yield t(.4,{gr:0,gl:0,lean:.10,z:face+out});if(stop()&&off())return}}
 function* unload(){for(let k=0;k<2;k++){let H=armful(),g=into();H.home=inDrum;H.work=inBin(1);H.extra=G=>G.scale.setScalar(.62+.33*S.rc-.2*S.tk);yield t(.5,{x:x0,z:face+out,yaw:PI,crouch:g.crouch*.6},turning);grasp(H);yield t(.65,{gr:1,gl:1,lean:g.lean,z:g.z,crouch:g.crouch});H.G.visible=true;if(k){washer.clean=false;dressLaundry(washer);scene.backdrop=null}yield t(.6,{rc:1,lean:.05,z:face+out});yield t(.45,{x:spot.x,z:spot.z,yaw:spot.yaw,crouch:held.c*.6},turning);yield* toBasket({tk:1});fill(k?3:2);bin.wet=true;letGo();yield t(.35,{gr:0,gl:0,lean:.08,crouch:0});if(stop()&&off())return}}
 // ---- the rack: every piece of clothing is taken by the hands and hung where it stays
 let g,slots,side=1,line=[],standZ=0,rackH
let spotsR=i=>{let v=i.rec.v,w=v.w/200,d=v.d/200;return dryers[washKind(i)].side.flatMap(s=>[0,.15,-.15,.3,-.3,.45,-.45].filter(x=>Math.abs(x)<=w).flatMap(x=>[.30,.36,.44].map(k=>[x,s*(d+k*z),s>0?PI:0,s])))}
 function* toRack(){
  say('ยกตะกร้าไปที่ราวตากผ้า');g=rack.root.children[0];slots=drySlots(rack.rec.v);let rv=rack.rec.v,w=rv.w/200,o=yield* goTo(rack,spotsR(rack));if(!o)return o
  side=o[3];standZ=o[1];let free=x=>{let [X,Z]=A.spin(rack.rec,x,standZ);return !A.solid(X,Z,.13)};line=[o[0]];for(let s of [1,-1])for(let x=o[0]+s*.05;Math.abs(x)<=w&&free(x);x+=s*.05)line.push(x);return o
 }
 let faceR=()=>side>0?PI:0,nearX=x=>line.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),rackSpot=()=>floorSpot(rack,[Math.min(...line),(Math.min(...line)+Math.max(...line))/2,Math.max(...line)],standZ,faceR(),0)
 let slotPose=i=>{let s=slots[i],p=V(s.x,s.y,s.z);g.updateWorldMatrix(true,false);p.applyMatrix4(g.matrixWorld);return {p,yaw:yawOf(rack)+g.rotation.y+(s.a||0)}},kept={}
 // ways as the body sees them: to its left, up, ahead
 let way=(l,u,f)=>ahead(PI/2).multiplyScalar(l).add(ahead().multiplyScalar(f)).add(V(0,u,0)),own2=(H,l,u,f)=>()=>way(l,u,f).applyQuaternion(H.G.quaternion.clone().invert()).toArray()
 // One garment and the two hands on it. What goes over a line is held by its corners; what hangs on a hanger is held by the neck of the
 // hanger with the right hand, while the left one steadies the shoulder that is nearer to the body
 function piece(i){
  let s=slots[i],c=clothes[s.k],at=slotPose(i),want=yawOf(rack)+faceR(),a0=angle(at.yaw-want),flip=Math.abs(a0)<=PI/4||a0>0&&a0<PI*.75?0:PI,cross=Math.abs(angle(at.yaw+flip-want))>.8,G=new T.Group(),inner=new T.Group(),k=s.k==='kid'?.70:1;G.userData.person=true
  inner.matrixAutoUpdate=false;inner.matrix.makeRotationY(-flip).multiply(new T.Matrix4().makeRotationY(s.a||0).setPosition(s.x,s.y,s.z).invert());for(let m of g.children)if(m.userData.hang===i){let n=new T.Mesh(m.geometry,m.material);n.castShadow=true;n.receiveShadow=true;n.userData.resident=true;inner.add(n)}G.add(inner)
  let of=c.hook?[0,-.052,0]:[0,c.hands[1],0],H={G,easy:1,cross,hook:!!c.hook,line:!c.hook,
   // a flick of the wrists straightens wet cloth: up, and sharply down, twice
   carry(){let u=S.bk*2%1,up=Math.sin(PI*u)**2,on=S.bk>0&&S.bk<1&&H.line;return {at:chest(A,c.hook?[-.035,.285,.31]:[0,.255+(on?.12*up:0),.325+(on?.06*up:0)]),of,x:on?-.50*Math.sin(2*PI*u):0}},
   pose:()=>{let q=slotPose(i);return {o:q.p.add(V(0,.060*(1-S.tp),0)),yaw:q.yaw+flip}}}
  H.grips=c.hook?[{s:-1,at:of,r:.007,t:[0,1,0],f:own2(H,.42,.05,.9)},{s:1,at:[.150*k,-.150*k,0],r:.022,t:own2(H,.10,.98,.1),f:own2(H,-.62,.10,.78)}]
   :[-1,1].map(s=>({s,at:[s*c.hands[0]*(cross?.62:1),c.hands[1],0],r:.005,t:own2(H,s*.25,.95,0),f:own2(H,-s*.30,.05,.95)}))
  let p=at.p.clone();p.y+=of[1];let X=rack.root.worldToLocal(at.p.clone()),x=nearX(X.x+(c.hook?.07:0)*side),key=[p.y*20,X.z*20,(X.x-x)*15].map(Math.round).join(),y=p.y/z;H.x=x;H.nod=Math.max(-.10,Math.min(.13,(1.42-y)*.24))
  H.fit=kept[key]??=fit(p,x,[.42,.38,.34,.30,.26,.23,.20,.17,.14,.11].map(k=>side*(rack.rec.v.d/200+k*z)),y>1.42?[0,-.065]:y>1.12?[0]:y>.80?[0,.05,.10]:[.12,.24,.36,.48],0,rack,faceR(),y>.8?1.5:.6,.022)
  // both hands smooth it on the way down; between two lines there is only room for a short stroke
  let deep=Math.abs(side*rack.rec.v.d/200-X.z),long=(c.hook?.20:Math.min(.20,c.len*.5))*(deep>.16?.55:1);H.smooth=()=>Object.fromEntries([-1,1].map(s=>[s,()=>{let q=slotPose(i),d=S.bk*long,w=way(0,0,1),l=way(1,0,0),o=q.p.clone();
   if(c.hook)o.addScaledVector(w,-.135*k).addScaledVector(l,s*.040).add(V(0,-.135*k-d,0));else if(cross)o.addScaledVector(w,-s*c.hands[0]*.62).addScaledVector(l,s*.022).add(V(0,-.02-d,0));else o.addScaledVector(l,s*c.hands[0]).addScaledVector(w,-.020).add(V(0,-.02-d,0));return {p:o,r:.014,t:way(s*.2,.95,.1),f:way(-s*.30,-.10,.95)}}]))
  return H
 }
 let squash=(G,k)=>G.scale.set(.5+.5*k,.2+.8*k,.6+.4*k)
 // the round line is turned by a push of the hand until the next side is in front
 function* turnRack(i){let s=slots[i];if(s.q==null)return;let to=-s.q*PI/2+(side<0?PI:0),from=g.rotation.y,by=angle(to-from);if(Math.abs(by)<.02)return
  let r=rack.rec.v.w/200*.62,y=slots[0].y,p=()=>{let a=from+by*S.bk*.55+(side>0?0:PI);return V(Math.sin(a+.5*Math.sign(-by))*r,y,Math.cos(a+.5*Math.sign(-by))*r).applyMatrix4(rack.root.matrixWorld)};yield t(.4,{x:nearX(0),z:standZ,yaw:faceR(),crouch:0,lean:.05},turning);U.reach={[-1]:press(p)};yield t(.4,{gr:1});S.bk=0;U.turn=()=>{g.rotation.y=from+by*S.bk;scene.backdrop=null};yield t(.55+Math.abs(by)*.3,{bk:1});g.rotation.y=from+by;U.turn=null;S.bk=0;U.reach={};yield t(.3,{gr:0})}
 // to the place where a garment is hung from, on foot
 let stepTo=(H,more={},time=.42)=>{U.low=false;let far=Math.hypot(H.x-S.x,H.fit.z-S.z);return t(time+far*.45,{x:H.x,z:H.fit.z,yaw:faceR(),...more},{turn:true,...(far>.12?{d:far}:{})})}
 function* hang(){
  let from=hungOn(rack),n=slots.length,total=n-from;for(let i=from;i<n;i++){
   say('กำลังตากผ้า '+(i-from+1)+'/'+total);yield* turnRack(i);let H=piece(i),x=S.x,zz=S.z;H.home=()=>({...inBin(.80)(),yaw:worldYaw()});H.work=H.pose;H.extra=G=>squash(G,Math.min(1,S.rc*1.15))
   U.low=true;yield* toBasket({nod:.10},x,zz);grasp(H);yield t(.38,{gr:1,gl:1});H.G.visible=true;fill(Math.min(binLoad(bin),Math.ceil((n-i-1)/total*3)))
   yield t(.50,{rc:1,lean:.05,crouch:0,nod:.06});yield stepTo(H,{lean:.02,crouch:0,nod:.03})
   if(H.line){S.bk=0;yield t(.66,{bk:1},{flat:true});S.bk=0}
   yield t(.72,{tk:1,lean:H.fit.lean,crouch:H.fit.crouch,nod:H.nod});yield t(.26,{tp:1})
   ownRec(rack).hung=i+1;dirty=true;dressLaundry(rack);letGo();S.bk=0;U.reach=H.smooth();scene.backdrop=null;yield t(.12,{});yield t(.50,{bk:1,nod:H.nod+.05});yield t(.30,{gr:0,gl:0,lean:.04,crouch:0,nod:0});U.reach={};S.bk=0
   if(stop()&&off())return;if(A.quit||!alive())break}
  if(hungOn(rack)>=n){fill(0);bin.wet=false}
 }
 function* takeDown(){
  for(let i=hungOn(rack)-1;i>=0;i--){say('กำลังเก็บผ้า เหลือ '+(i+1)+' ชิ้น');yield* turnRack(i);let H=piece(i);H.home=H.pose;S.tp=1;H.work=inBin(.80);H.extra=G=>squash(G,1-S.tk)
   yield stepTo(H,{crouch:H.fit.crouch,lean:H.fit.lean*.6,nod:H.nod},.5);grasp(H);S.tp=1;yield t(.45,{gr:1,gl:1,lean:H.fit.lean});H.G.visible=true;ownRec(rack).hung=i;if(!i)delete ownRec(rack).hung;dirty=true;dressLaundry(rack);scene.backdrop=null;yield t(.22,{tp:0});yield t(.55,{rc:1,lean:.03,crouch:0,nod:.04})
   U.low=true;let x=S.x,zz=S.z,dd=Math.hypot(spot.x-x,spot.z-zz);yield t(.42+dd*.45,{x:spot.x,z:spot.z,yaw:spot.yaw,crouch:held.c*.4,lean:.1,nod:.08},{turn:true,...(dd>.12?{d:dd}:{})});yield* toBasket({tk:1});fill(Math.max(binLoad(bin),3-Math.floor(i/Math.max(1,slots.length)*3)));letGo();yield t(.3,{gr:0,gl:0,lean:.08,crouch:0,nod:0});if(stop()&&off())return;if(A.quit||!alive())break}
  if(!hungOn(rack)){fill(3);bin.wet=false;if(gather&&!A.quit&&typeof notify==='function')notify('เก็บผ้าเสร็จแล้ว')}
 }
 let gone=()=>!alive()||off(),lost=function*(){useDrop(A);if(A.inside())A.leave()}
 // ---- the whole of it
 let spotsW=()=>[[x0,face+out],[x0,face+out+.12],[x0+.15,face+out],[x0-.15,face+out]]
 if(!gather&&!bin.wet&&!wayTo(washer,spotsW())){useDrop(A);return blocked('เดินไปที่เครื่องซักผ้าไม่ถึง ลองขยับของที่ขวางหน้าเครื่องออกก่อน')}
 if(!wayTo(rack,spotsR(rack))){let r=gather||regather?null:racks.find(i=>i!==rack&&room(i)>0&&wayTo(i,spotsR(i)));if(!r){useDrop(A);return blocked(wetWords.far)}rack=r;A.uses.push(r.uid)}
 if(!(yield* fetch())){yield* lost();return}
 let ok=true
 if((gather||regather)&&!A.quit){let o=yield* toRack();if(o===null||gone()){yield* lost();return}if(!o)ok=false;else{yield* setDown(rackSpot());yield* takeDown();if(U.tidy==null)return;yield* takeUp();A.leave()}}
 if(gone()){yield* lost();return}
 if(!gather&&!bin.wet&&ok&&!A.quit){
  say('ยกตะกร้าไปที่เครื่องซักผ้า');let o=yield* goTo(washer,spotsW());if(o===null||gone()){yield* lost();return}
  if(!o)ok=false;else{
   yield* setDown(floorSpot(washer,[x0],face+out,PI,front?1:0));if(gone()){yield* lost();return}
   if(wash&&!A.quit){say('กำลังใส่ผ้าเข้าเครื่อง');yield* openUp();yield* load();if(U.tidy==null)return;yield* shut();if(gone()){yield* lost();return}{yield* pushStart();washer.wash={t:22,a:0,load:1,watch:true};if(washer.far)scene.userData.farWash=washer.real;washer.clean=false;yield t(.3,{});yield t(.5,{gr:0,lean:0,crouch:0,z:face+out})}U.reach={}}
   for(let n=0;washer.wash&&!A.quit;n++){say('เครื่องกำลังซัก อีก '+Math.max(1,Math.ceil(washer.wash.t))+' วินาที');yield t(1,{look:[0,.16,.05,-.18][n%4],nod:n%5===2?.10:0,crouch:0,lean:0});if(!alive()||stop()&&off()){yield* lost();return}}
   if(washer.wash)washer.wash.watch=false
   if(washer.clean&&!A.quit){say('กำลังเอาผ้าออกจากเครื่อง');yield* openUp();yield* unload();if(U.tidy==null)return;yield* shut()}
   if(gone()){yield* lost();return}yield* takeUp();S.dk=0;U.leaf=null;A.leave()}
 }
 if(gone()){yield* lost();return}
 let hungAll=false;if(!gather&&bin.wet&&ok&&!A.quit){let o=yield* toRack();if(o===null||gone()){yield* lost();return}if(!o)ok=false;else{yield* setDown(rackSpot());yield* hang();if(U.tidy==null)return;hungAll=!bin.wet;yield* takeUp();A.leave()}}
 if(gone()){yield* lost();return}
 if(!ok&&!A.quit&&typeof notify==='function')notify('เดินไปไม่ถึง ลองขยับของที่ขวางออกก่อน')
 if(yield* home()){yield* q.done();if(hungAll&&typeof notify==='function')notify('ตากผ้าเสร็จแล้ว ตะกร้ากลับที่เดิมแล้ว')}else yield* lost()
}
