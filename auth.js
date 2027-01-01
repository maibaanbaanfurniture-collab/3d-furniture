// Public Firebase Web config only. Never add service account credentials here.
const storeFirebaseConfig = {apiKey:"AIzaSyCuZxrO2pOyrCMo8oB0UknjoOc7kvKI5ic",authDomain:"tfw-furniture-storefront.firebaseapp.com",projectId:"tfw-furniture-storefront",appId:"1:907397134994:web:d275da73fe62c04c54844b"}
let storeAuthTask
function storeAuth(){
 if(!storeFirebaseConfig)return Promise.reject(new Error('missing-app'))
 return storeAuthTask??=Promise.all([
  import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js')
 ]).then(async ([apps,sdk])=>{
  const app=apps.getApps().find(a=>a.name==='tfw-store')||apps.initializeApp(storeFirebaseConfig,'tfw-store')
  const auth=sdk.getAuth(app)
  auth.languageCode='th'
  await auth.authStateReady()
  try{await sdk.setPersistence(auth,sdk.browserLocalPersistence)}
  catch{try{await sdk.setPersistence(auth,sdk.indexedDBLocalPersistence)}catch{notify('อุปกรณ์นี้จำการเข้าสู่ระบบไม่ได้ กรุณาอนุญาตให้เว็บไซต์เก็บข้อมูล')}}
  const profile=u=>{
   if(!u?.emailVerified)return null
   putText('tfw.lastEmail',u.email)
   return {id:u.uid,email:u.email}
  }
  sdk.onAuthStateChanged(auth,u=>{
   if(user&&user.id!==u?.uid&&!explicitLogout)location.reload()
  })
  let explicitLogout=false
  return {
   current:()=>profile(auth.currentUser),
   token(uid){
    const u=auth.currentUser
    if(!u?.emailVerified||u.uid!==uid)throw Error('session')
    return u.getIdToken()
   },
   async logout(){
    explicitLogout=true
    try{await sdk.signOut(auth);putText('tfw.lastEmail',null)}
    finally{setTimeout(()=>{explicitLogout=false},0)}
   },
   reset:email=>sdk.sendPasswordResetEmail(auth,email),
   async google(){
    const provider=new sdk.GoogleAuthProvider()
    provider.setCustomParameters({prompt:'select_account'})
    const result=await sdk.signInWithPopup(auth,provider)
    if(!profile(result.user)){await sdk.signOut(auth);throw Error('verify')}
    return profile(result.user)
   },
   async password(email,password,register){
    const action=register?sdk.createUserWithEmailAndPassword:sdk.signInWithEmailAndPassword
    const {user}=await action(auth,email,password)
    if(user.emailVerified)return profile(user)
    try{await sdk.sendEmailVerification(user)}finally{await sdk.signOut(auth)}
    return null
   }
  }
 }).catch(e=>{storeAuthTask=null;throw e})
}
function authMessage(e){
 return ({
 'auth/popup-blocked':'อนุญาตหน้าต่างป๊อปอัปแล้วลองอีกครั้ง',
 'auth/popup-closed-by-user':'ยกเลิกการเข้าสู่ระบบแล้ว',
 'auth/too-many-requests':'ลองหลายครั้งเกินไป กรุณารอสักครู่',
 'auth/network-request-failed':'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง',
 'auth/email-already-in-use':'ลองเข้าสู่ระบบหรือขอเปลี่ยนรหัสผ่าน',
 'auth/invalid-credential':'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
 'auth/weak-password':'กรุณาตั้งรหัสผ่านที่เดายากขึ้น',
 'auth/unauthorized-domain':'ยังไม่ได้เปิดใช้บัญชีสำหรับเว็บไซต์นี้',
 'auth/operation-not-allowed':'ยังไม่ได้เปิดใช้วิธีเข้าสู่ระบบนี้'
 })[e.code]||'เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง'
}
function deviceAccountData(path,data){
 if(!user)throw Error('401')
 if(!['cart','rooms','saves'].includes(path))throw Error('offline')
 const key='tfw.device.v1.'+user.id+'.'+path
 const rows=JSON.parse(localStorage.getItem(key)||'[]')
 if(path==='saves'){
  if(!data)return rows
  const prior=rows.find(x=>x.name===data.name)
  if((prior?.rev||0)!==data.rev)return {rev:0,data:{},...prior,clash:true}
  const row={...data,rev:data.rev+1}
  localStorage.setItem(key,JSON.stringify([...rows.filter(x=>x.name!==data.name),row]))
  return row
 }
 if(path==='cart'){
  if(data?.send)throw Error('offline')
  if(data)localStorage.setItem(key,JSON.stringify(data.items))
  return {cart:data?.items||rows,orders:[]}
 }
 if(!data)return rows.filter(roomValid)
 const rest=rows.filter(p=>p.id!==data.id)
 if(!data.remove&&rest.some(p=>roomKey(p.name)===roomKey(data.name)))throw Error('409')
 const v={...data,id:data.id||crypto.randomUUID()}
 localStorage.setItem(key,JSON.stringify(data.remove?rest:[v,...rest]))
 if(data.remove)flagDeletion(user.id,v.id)
 queueCloud(150)
 return v
}

