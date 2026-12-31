// What the furniture is made of: timber, cloth, leather, knitting, cane, stone, paint, plaster and metal. All drawn by us at a real
// size (tools/pbr/textures.py) and all of them wrap. <name> = base colour, <name>-n = normal, <name>-m = R occlusion G roughness B metal
// size = [per metre along the grain, per half metre across it], because the uv of every piece runs twice as fast across
const txSize={wood:[.5,.5],cloth:[3.33,1.67],knit:[5,2.5],cane:[6.6,3.3],stone:[1,.5],paint:[8,4],metal:[4,8],leather:[4.2,2.1],wall:[2.5,2.5],fibre:[4.17,4.17]},tx={}
// how deep each surface was drawn compared with the numbers used below
const txDeep={wood:1.5,cloth:2.2,knit:3.4,cane:2.4,stone:.35,paint:.5,metal:.5,leather:1,wall:1}
// leather is drawn and ready ('leather','leather-n','leather-m'); add the names here once the shop offers it, so nobody downloads it before
const txNames=['wood','wood-n','wood-m','fibre','cloth','cloth-n','cloth-m','knit','knit-n','knit-m','cane','cane-n','cane-m','stone','stone-n','stone-m','paint-n','paint-m','metal-n','metal-m','wall-n','wall-m']
const vendorPath='vendor/'
const vendorFile=async(n,bin)=>{let r=await fetch(vendorPath+n+modelsV);if(!r.ok)throw Error(n);return bin?r.arrayBuffer():r.text()}
const txFile=async n=>{let r=await fetch(txPath+n+'.ktx2'+modelsV);if(!r.ok)throw Error(n);return r.arrayBuffer()}
// the reader for .ktx2 pictures and for complete .glb models is only fetched when it is needed
let toolsLoad
const modelTools=()=>toolsLoad??=(async()=>{
 if(!window.ModelTools)await new Promise((ok,no)=>{let s=document.createElement('script');s.src=vendorPath+'loaders.min.js'+modelsV;s.onload=ok;s.onerror=()=>no(Error('loaders'));document.head.append(s)})
 let [js,wasm]=await Promise.all([vendorFile('basis/basis_transcoder.js'),vendorFile('basis/basis_transcoder.wasm',true)]);T.Cache.enabled=true;T.Cache.add('basis_transcoder.js',js);T.Cache.add('basis_transcoder.wasm',wasm)
 let k=new ModelTools.KTX2Loader().setTranscoderPath('').detectSupport(renderer);k.setWorkerLimit(gfx.small?2:4);return {k,...ModelTools}
})()
const inTime=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))])
// On a computer the small copies come first, so the page can start; the full ones replace them quietly (sharpen)
let sharpen=async()=>{}
const txReady=(async()=>{
 if(!renderer)return
 let most=renderer.capabilities.getMaxAnisotropy(),half=gfx.small
 let set=(n,t)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...txSize[n.replace(/-[nm]$/,'')]);t.anisotropy=Math.min(gfx.top?8:4,most);t.needsUpdate=true;return t}
 // KTX2: stays compressed in graphics memory, a quarter to an eighth of the size. The first small one shows whether it works here
 let packed=async()=>{
  if(gfx.soft&&!gfx.pack)throw Error('no graphics card')
  let {k}=await inTime(modelTools(),9000),big=/^(wood|cloth|leather|stone|fibre)/,one=async n=>set(n,await k._createTexture(await txFile(n+(big.test(n)?'@1k':''))))
  let first=await inTime(one('metal-m'),7000),all=await inTime(Promise.all(txNames.map(async n=>[n,n==='metal-m'?first:await one(n)])),45000);for(let [n,t] of all)tx[n]=t;gfx.textures='ktx2 1K';if(half)return k.dispose()
  sharpen=async()=>{sharpen=async()=>{};let list=await Promise.all(txNames.filter(n=>big.test(n)).map(async n=>[n,await k._createTexture(await txFile(n))]));k.dispose()
   for(let [n,t] of list){let i=['wood-n','wood-m'].indexOf(n),all=[tx[n],i<0?null:poreTex?.[i]].filter(Boolean);for(let q of all)q.dispose();for(let q of all){q.source=t.source;q.mipmaps=t.mipmaps;q.format=t.format;q.needsUpdate=true}}
   gfx.textures='ktx2 2K'}
 }
 let plain=()=>Promise.all(txNames.map(async n=>{
  let im=new Image();im.src=txPath+n+'.webp'+modelsV;await im.decode();let S=half&&im.width>512?im.width/2:im.width,c=im
  if(S!==im.width){c=document.createElement('canvas');c.width=c.height=S;let x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,S,S)}
  let t=new T.Texture(c);t.flipY=false;tx[n]=set(n,t)})).then(()=>{gfx.textures='webp '+(half?'1K':'2K')})
 try{await packed()}catch(e){console.info('ktx2 not used:',e?.message||e);await plain()}
 await envReady
})().catch(e=>{console.warn('textures',e);for(let k in tx)delete tx[k]})
// adds the surface to a material description. gloss multiplies the roughness picture, bump is the depth, k the strength of reflections
function surfaced(o,kind,gloss,bump,k=1){
 let n=tx[kind+'-n'],m=tx[kind+'-m'];if(!n)return o
 if(tx[kind])o.map=tx[kind];let d=bump/txDeep[kind]
 return Object.assign(o,{normalMap:n,normalScale:new T.Vector2(d,-d),roughnessMap:m,aoMap:m,roughness:gloss,envMap:shine(),envMapIntensity:k})
}
const madeOf=(o,extra)=>{let m=new T.MeshStandardMaterial(o);if(extra)Object.assign(m.userData,extra);if(m.normalMap&&(m.normalMap===tx['wood-n']||m.userData.pores))m.userData.fibre=true;return m}
// laminates run up the board, so the pores are turned with them; they come from the same timber as the solid pieces
let poreTex
const pores=()=>poreTex??=['wood-n','wood-m'].map(n=>{let t=tx[n].clone();t.matrixAutoUpdate=false;t.matrix.set(0,.5/.88,.13, 1/1.32,0,.27, 0,0,1);t.needsUpdate=true;return t})
// The relief of a floor, worked out from its own drawing: joints and open grain lie deeper than the boards and tiles
let reliefKit
function reliefOf(map,w,h,deep){
 let W=Math.min(gfx.small?1024:2048,w),H=Math.min(gfx.small?1024:2048,h),t=new T.WebGLRenderTarget(W,H,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false})
 if(!reliefKit){let m=new T.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},px:{value:new T.Vector2()},deep:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 q;uniform sampler2D t;uniform vec2 px;uniform float deep;
float hi(vec2 u){float l=sqrt(dot(texture2D(t,u).rgb,vec3(.3,.59,.11))),b=sqrt(dot(textureLod(t,u,4.).rgb,vec3(.3,.59,.11)));return clamp(l-b,-.22,.05);}
void main(){vec2 d=vec2(hi(q+vec2(px.x,0.))-hi(q-vec2(px.x,0.)),hi(q+vec2(0.,px.y))-hi(q-vec2(0.,px.y)))*deep;gl_FragColor=vec4(normalize(vec3(-d,1.))*.5+.5,1.);}`});m.userData.noSun=true
  let s=new T.Scene(),g=new T.Mesh(new T.PlaneGeometry(2,2),m);g.frustumCulled=false;s.add(g);reliefKit={s,m,c:new T.OrthographicCamera(-1,1,1,-1,0,1)}}
 let {s,m,c}=reliefKit,was=renderer.getRenderTarget();m.uniforms.t.value=map;m.uniforms.px.value.set(1/W,1/H);m.uniforms.deep.value=deep;renderer.setRenderTarget(t);renderer.render(s,c);renderer.setRenderTarget(was)
 t.texture.anisotropy=8;return t
}
// Complete models made elsewhere (Blender): uv, PBR materials, parts inside parts and movements stay exactly as they were saved.
// let m=await openModel('/models/piece.glb'); scene.add(m.scene); m.play('open')
const modelFile=async u=>{let r=await fetch(u);if(!r.ok)throw Error(u);return r.arrayBuffer()}
async function openModel(url){
 let {k,GLTFLoader,MeshoptDecoder}=await modelTools(),l=new GLTFLoader().setKTX2Loader(k).setMeshoptDecoder(MeshoptDecoder),g=await l.parseAsync(await modelFile(url),'')
 g.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;for(let q of [m.material].flat()){q.envMap??=shine();for(let t of ['map','normalMap','roughnessMap'])if(q[t])q[t].anisotropy=8}}})
 let mixer=new T.AnimationMixer(g.scene),play=(name,back)=>{let one=T.AnimationClip.findByName(g.animations,name),list=(one?[one]:g.animations).map(c=>{let a=mixer.clipAction(c);a.reset();a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.timeScale=back?-1:1;if(back)a.time=c.duration;return a.play()});return list} // no such name: everything moves
 return {scene:g.scene,animations:g.animations,mixer,play}
}
