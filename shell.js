// The phone's own frame: a slim bar on top that names the page (or leads back), and the tabs at the bottom where the thumb is.
// Everything about its looks is in mobile.css, which only phones load. On wider screens both stay hidden.
const appTabs=[['home','หน้าแรก','M3 10.500 12 3l9 7.500M5.500 8.600V21h13V8.600M9.500 21v-6h5v6'],['design','ออกแบบ','M4 11h16v5H4zM6 16v4M18 16v4M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4'],['order','สั่งซื้อ','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],['coupon','คูปอง','M3 7h18v3.500a1.700 1.700 0 0 0 0 3.400V17H3v-3.100a1.700 1.700 0 0 0 0-3.400zM14 7v2M14 11v2M14 15v2'],['more','เพิ่มเติม','M4 7h16M4 12h16M4 17h16']]
const appTitles={design:'ออกแบบเฟอร์นิเจอร์',order:'คำสั่งซื้อ',coupon:'คูปองส่วนลด',guide:'คู่มือการใช้งาน',about:'เกี่ยวกับเรา',inbox:'คำสั่งซื้อจากลูกค้า',prices:'ราคาและต้นทุน'}
document.getElementById('tabs').innerHTML=appTabs.map(([k,n,d])=>(k==='more'?'<button type="button"':'<a href="#'+k+'"')+' data-tab="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg><span>'+n+'</span></'+(k==='more'?'button>':'a>')).join('')
function appBar(){requestAnimationFrame(()=>{
 let piece=page==='design'&&/^#design\/\d/.test(location.hash)||!!document.querySelector('.editor'),deep=piece||page==='guide'||page==='about'||page==='inbox',bar=document.querySelector('header'),back=bar.querySelector('.appBack')
 bar.querySelector('.appTitle').textContent=piece&&o?o.name+' · '+products[o.id].kind:appTitles[page]||'';bar.classList.toggle('deep',deep);bar.classList.toggle('named',piece||!!appTitles[page]);back.hidden=!deep
 back.onclick=()=>{let b=document.querySelector('.viewer .back');b?b.click():history.length>1&&history.state?.signin===undefined?history.back():location.hash='home'}
 for(let t of document.querySelectorAll('#tabs [data-tab]')){let on=t.dataset.tab===page||t.dataset.tab==='more'&&(page==='guide'||page==='about');t.classList.toggle('on',on);on?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current')}
})}
document.querySelector('#tabs [data-tab=more]').onclick=()=>document.querySelector('header .burger').click()
