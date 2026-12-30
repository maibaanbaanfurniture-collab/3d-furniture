// Two more places outside: the sea and the mountains. Like the city they are drawn by a shader round the house: its outer
// corner is 0,0,0, the house fills x>0,z>0, the floor of the room is y=0. Seen in the tilted view of a whole room everything
// is a scale model (mini), so that the shore or the ridge still fits into an opening.
let landWorld=()=>null
;(()=>{
const kept={}
const vert=`uniform float mini;attribute float kind;varying vec3 vP,vN;varying float vK;void main(){vec3 p=position;vK=kind;vN=normal;vP=p;p*=mini;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
const frag=(noise,tone)=>`uniform vec3 sunAt,eye,look;uniform float sea;varying vec3 vP,vN;varying float vK;
${noise}${tone}
vec3 skyAt(vec3 d){return mix(vec3(.86,.93,1.)*1.05,vec3(.16,.42,.90),pow(clamp(d.y,0.,1.),.5));}
void main(){vec3 n=normalize(vN),V=length(look)>.5?-look:normalize(eye-vP),sun=vec3(1.,.93,.80)*3.6,c;float d=length(vP.xz);
 if(sea>.5&&vK<.5){ // sand, the wet edge, foam and water
  float t=-min(vP.x,vP.z)+(fbm(vP.xz*.05)-.5)*9.+(vn(vP.xz*.35)-.5)*1.4,shore=17.;
  vec3 sand=mix(vec3(.60,.49,.33),vec3(.72,.61,.43),fbm(vP.xz*.8))*(.9+.2*vn(vP.xz*21.)*(1.-smoothstep(10.,40.,d)));float wet=smoothstep(shore-4.,shore,t);sand*=mix(1.,.55,wet);
  vec3 w=mix(vec3(.16,.62,.60),vec3(.015,.17,.33),smoothstep(shore,shore+85.,t));w=mix(w,vec3(.01,.10,.24),smoothstep(90.,900.,d));
  vec2 q=vP.xz;float f=1.-smoothstep(30.,420.,d);vec3 m=normalize(vec3((vn(q*1.3)-.5)*.30*f+(vn(q*.21+4.)-.5)*.22+(vn(q*4.7)-.5)*.16*f,1.,(vn(q.yx*1.3+9.)-.5)*.30*f+(vn(q.yx*.21)-.5)*.22+(vn(q.yx*4.7)-.5)*.16*f));
  float fr=.03+.75*pow(1.-clamp(dot(m,V),0.,1.),5.);vec3 r=reflect(-V,m);r.y=abs(r.y);c=mix(w*1.25,skyAt(r),length(look)>.5?fr*.25:fr)+sun*pow(max(dot(reflect(-V,m),sunAt),0.),260.)*(length(look)>.5?.03:.8);
  float wave=sin((t-shore)*.62+fbm(q*.09)*6.),foam=smoothstep(.90,.99,wave)*smoothstep(26.,2.,t-shore)*smoothstep(.35,.6,vn(q*1.7)+.2);foam=max(foam,smoothstep(1.7,.2,abs(t-shore-.6+(vn(q*.9)-.5)*2.))*.9);
  c=mix(c,vec3(1.05,1.08,1.08),clamp(foam,0.,1.)*step(shore-1.,t));vec3 beach=sand*(sun*.30+vec3(.60,.78,1.)*.40);c=mix(beach,c,smoothstep(shore-.5,shore+.6,t));
 }else{ // meadow, wood and rock
  float k=fbm(vP.xz*.021),near=1.-smoothstep(25.,120.,d),tree=smoothstep(.36,.52,fbm(vP.xz*.018+7.)+smoothstep(30.,130.,d)*.34-near*.3);
  vec3 grass=mix(vec3(.13,.21,.045),vec3(.27,.31,.09),fbm(vP.xz*.11))*(.82+.36*vn(vP.xz*(2.+5.*near))),wood=mix(vec3(.030,.080,.026),vec3(.085,.150,.040),fbm(vP.xz*.16))*(.55+.9*vn(vP.xz*.62));
  vec3 a=mix(grass,wood,tree);float steep=smoothstep(.72,.50,n.y)*(1.-sea);a=mix(a,vec3(.30,.285,.26)*(.7+.6*fbm(vP.xz*.08+vP.y*.05)),steep);if(vK>1.5)a=vK>2.5?vec3(.30,.21,.13):vec3(.07,.17,.04);
  vec3 b=vec3(vn(vP.xz*.55)-.5,0.,vn(vP.zx*.55+3.)-.5)*tree*.9;vec3 m=normalize(n+b);c=a*(sun*max(dot(m,sunAt),0.)*.62+mix(vec3(.20,.21,.12),vec3(.55,.74,1.),.5+.5*m.y)*.62);
  if(sea<.5){float mist=(1.-smoothstep(-12.,26.,vP.y))*smoothstep(110.,420.,d)*(.5+.5*fbm(vP.xz*.006));c=mix(c,vec3(.93,.96,1.),mist*.75);}
 }
 float haze=1.-exp(-d*(sea>.5?.00055:.00078));c=mix(c,vec3(.72,.84,.98)*1.02,haze);gl_FragColor=vec4(shown(c),1.);}`
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647}
const hash=(x,y)=>{let v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},vn=(x,y)=>{let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g},fbm=(x,y)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*vn(x,y);x=x*2.03+17.1;y=y*2.03+17.1;a*=.5}return s},st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function build(name,kit){
 let sea=name==='sea',sunAt=new T.Vector3(sea?-.62:-.35,sea?.42:.62,sea?-.66:.42).normalize(),U={mini:{value:1},eye:{value:new T.Vector3()},look:{value:new T.Vector3()},sunAt:{value:sunAt},sea:{value:sea?1:0}},group=new T.Group(),mat=new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag(kit.noise,kit.tone),side:T.DoubleSide,extensions:{derivatives:true}})
 let add=(P,I,K)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('kind',new T.Float32BufferAttribute(new Float32Array(P.length/3).fill(K),1));let m=new T.Mesh(g,mat);m.frustumCulled=false;group.add(m)}
 // rings round the house, wider the further they are
 let disc=(h,far,K,R=130,A=220)=>{let P=[],I=[];for(let i=0;i<=R;i++){let r=far*Math.pow(i/R,2.6);for(let j=0;j<A;j++){let a=j/A*6.28319,x=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,h(x,z,r),z);if(i<R){let p=i*A+j,q=i*A+(j+1)%A;I.push(p,q,p+A,q,q+A,p+A)}}}add(P,I,K)}
 if(sea){
  disc((x,z)=>-.55-1.1*st(4,20,-Math.min(x,z)),4200,0,60,120)
  let R=rnd(77);for(let i=0;i<11;i++){let a=(i<8?3.3+i*.24:2.6+(i-8)*1.3)+R()*.14,r=420+R()*900,w=46+R()*120,h=24+R()*62,cx=Math.cos(a)*r,cz=Math.sin(a)*r,P=[],I=[],N=16,A=40;for(let k=0;k<=N;k++)for(let j=0;j<A;j++){let t=j/A*6.28319,q=k/N,l=w*q*(.8+.45*fbm(Math.cos(t)*1.4+i*9,Math.sin(t)*1.4)),y=h*Math.pow(1-q,.55)*(.55+.9*fbm(Math.cos(t)*q*3+i*5,Math.sin(t)*q*3))-3;P.push(cx+Math.cos(t)*l,k===N?-6:y,cz+Math.sin(t)*l*.7);if(k<N){let p=k*A+j,s=k*A+(j+1)%A;I.push(p,s,p+A,s,s+A,p+A)}}add(P,I,1)}
  // palms along the beach
  for(let i=0;i<13;i++){let side=i%2,u=1.5+i*2.1+R()*1.4,v=-(5.5+R()*7),x=side?v:u-6,z=side?u-6:v,h=5.2+R()*2.6,lean=(R()-.3)*1.7,la=R()*6.28,P=[],I=[],top=[x+Math.cos(la)*lean,h-.8,z+Math.sin(la)*lean],S=8;for(let k=0;k<=S;k++){let t=k/S,b=t*t;for(let j=0;j<7;j++){let a=j/7*6.283,r=.17*(1-.45*t);P.push(x+(top[0]-x)*b+Math.cos(a)*r,-1.2+(top[1]+1.2)*t,z+(top[2]-z)*b+Math.sin(a)*r);if(k<S){let p=k*7+j,q=k*7+(j+1)%7;I.push(p,p+7,q,q,p+7,q+7)}}}add(P,I,3)
   P=[];I=[];for(let f=0;f<15;f++){let a=f/15*6.283+R()*.3,L=2.5+R()*.8,up=.25+R()*.75,ca=Math.cos(a),sa=Math.sin(a),M=11,pt=t=>[top[0]+ca*L*t,top[1]+up*Math.sin(t*2.2)*1.15-t*t*1.7,top[2]+sa*L*t];for(let k=0;k<M;k++)for(let s of [-1,1]){let A=pt(k/M),B=pt((k+.55)/M),l=.75*Math.sin((k/M*.86+.12)*3.14),T0=[A[0]-sa*s*l+ca*.34,A[1]-l*.42,A[2]+ca*s*l+sa*.34],n=P.length/3;P.push(...A,...B,...T0);I.push(n,n+1,n+2)}}add(P,I,2)}
 }else disc((x,z,r)=>{let k=st(26,190,r),big=st(150,900,r),a=fbm(x*.0062+3,z*.0062+8),ridge=1-Math.abs(2*fbm(x*.0021+11,z*.0021+2)-1);return -1.1-7*k*(1-big)+(a-.42)*34*k*(1-big*.3)+Math.pow(Math.max(0,ridge-.32),1.5)*250*big*(1-.35*st(1600,2600,r))},2900,1,170,300)
 group.add(kit.sky(sunAt));return {scene:group,eye:U.eye.value,look:U.look.value,mini:U.mini,tiny:sea?.075:.013}
}
landWorld=(name,kit)=>kept[name]??=build(name,kit)
})()
