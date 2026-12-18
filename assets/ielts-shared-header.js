/* Shared Header MASTER 2.5 — account row for learner pages; read-only Firebase session. */
(()=>{'use strict';
 const script=document.currentScript;
 if(!script)return;
 const adapterOnly=script.hasAttribute('data-adapter-only');
 const base=new URL('../',script.src); // project root; works on nested GitHub Pages paths
 const to=(path)=>new URL(path,base).href;
 const path=location.pathname.toLowerCase();
 const section=path.includes('/academic/')?'academic':path.includes('/general-training/')?'general-training':'';
 // MASTER: enable a resource only after its destination exists. Relative to project root.
 const routes=Object.freeze({home:'',academic:'academic/',general:'general-training/',speaking:'speaking/',writing:'writing/',vocabulary:'vocabulary/'});
 const labels={'Homepage':'home','IELTS Academic':'academic','IELTS General Training':'general','Cẩm nang IELTS Speaking':'speaking','Cẩm nang IELTS Writing':'writing','IELTS Vocabulary':'vocabulary'};
 const resources=new Set(['speaking','writing','vocabulary']);
 const resourceSection=[...resources].find(key=>location.pathname.replace(/index\.html$/i,'').replace(/\/$/,'')===new URL(routes[key],base).pathname.replace(/\/$/,''));
 const isTest=/\/(academic|general-training)\/no-\d+\/test\d+\/(listening|reading|writing)(?:\/|$)/i.test(location.pathname);
 const fullMenus='.site-primary-nav,.mskim-ielts-menu,.site-header .full-menu,.brand-header .brand-links,.kim-test-header .master-full';
 // Account display mirrors the homepage. Never touch test state or sign-in state.
 function isHistoryExam(){
  const body=document.body;
  if(body.dataset.listeningMode==='exam'||document.fullscreenElement)return true;
  if(body.classList.contains('reading-active')&&!body.classList.contains('review-active')&&
     (body.classList.contains('mode-exam')||body.classList.contains('kim-reading-exam')))return true;
  const activeWriting=document.querySelector('#exam:not([hidden]) #modeLabel');
  return !!activeWriting&&(activeWriting.dataset.kimExam==='true'||activeWriting.textContent.trim()==='Exam Mode');
 }
 const portalPage=location.pathname.replace(/index\.html$/i,'').replace(/\/$/,'')===new URL('portal/',base).pathname.replace(/\/$/,'');
 const studentPage=location.pathname.replace(/index\.html$/i,'').replace(/\/$/,'')===new URL('student/',base).pathname.replace(/\/$/,'');
 function logo(){
  const a=document.createElement('a');a.href=to('');a.className='mskim-ielts-brand kim-account-legacy-logo';
  a.setAttribute('aria-label','Anh ngữ Ms. Kim — Homepage');
  if(isTest)a.addEventListener('click',e=>{if(!confirm('Leave this page? Please submit or save your work before leaving.'))e.preventDefault();});
  for(const [cls,file,alt] of [['mskim-symbol','kim-symbol.png','Logo Anh ngữ Ms. Kim'],['mskim-wordmark','kim-wordmark.png','Anh ngữ Ms. Kim — Key to IELTS Mastery']]){
   const img=document.createElement('img');img.className=cls;img.src=to('assets/'+file);img.alt=alt;a.append(img);
  }
  return a;
 }
 function addAccounts(){
  // Homepage already implements the verified account row, including logout.
  if(document.querySelector('#accountArea'))return;
  const rows=new Set(document.querySelectorAll('.mskim-ielts-brandline,header.site-header .brandline,header .brand-logo-row,header .master-brandline,header.header > .container'));
  // A few older Listening pages have a compact brand outside a header.
  document.querySelectorAll('.mskim-listening-mini').forEach(row=>rows.add(row));
  // Legacy Reading: retain the crumb and teacher-back button outside the brand row.
  document.querySelectorAll('header.bar:not(.site-header) > .brand').forEach(brand=>{
   const row=document.createElement('div');row.className='kim-account-legacy-row';
   brand.replaceWith(row);row.append(logo());rows.add(row);
  });
  // Legacy Writing: replace only the textual branding, never the menu or controls.
  document.querySelectorAll('#homeHeader,#practiceHeader,#exam > header').forEach(h=>{
   if(h.querySelector('.brand-logo-row,.master-brandline,.kim-account-legacy-row'))return;
   const brand=h.querySelector(':scope > .brand-name');
   const small=h.querySelector(':scope > small');
   if(!brand&&!small)return;
   if(brand)brand.remove();
   for(const n of [...h.childNodes])if(n.nodeType===3&&/ANH NGỮ MS\. KIM/i.test(n.textContent))n.remove();
   if(small)small.remove();
   const row=document.createElement('div');row.className='kim-account-legacy-row';row.append(logo());h.prepend(row);rows.add(row);
  });
  if(portalPage||studentPage){
   const top=document.querySelector('header > .top');
   if(top){
    const brand=top.querySelector(':scope > .brand');if(brand)brand.replaceWith(logo());
    const old=top.querySelector('.kim-portal-history-nav .kim-test-history');if(old)old.remove();
    rows.add(top);
   }
  }
  const areas=[];
  for(const row of rows){
   if(row.querySelector(':scope > .kim-account-area'))continue;
   row.classList.add('kim-account-row');
   const area=document.createElement('div');area.className='kim-account-area';area.hidden=true;
   area.setAttribute('aria-label','Tài khoản');
   row.append(area);areas.push(area);
  }
  if(!areas.length)return;
  function render(label,route,caption){
   for(const area of areas){
    area.replaceChildren();
    if(label){const span=document.createElement('span');span.className='kim-account-label';span.textContent=label;area.append(span);}
    if(route){
     const a=document.createElement('a');a.href=to(route);a.textContent=caption;a.className='kim-account-link';
     // Do not abandon an active practice attempt when viewing account history.
     if(isTest){a.target='_blank';a.rel='noopener noreferrer';}
     a.addEventListener('click',e=>{if(isHistoryExam())e.preventDefault();e.stopImmediatePropagation();},true);
     area.append(a);
    }
    area.hidden=!area.childNodes.length;
   }
  }
  const guest=()=>render('',portalPage||studentPage?null:'portal/','STUDENT LOGIN');
  let revision=0;
  Promise.all([import(to('shared/firebase.js')),import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js')])
   .then(([{auth,db,roleFor},{onAuthStateChanged},{doc,getDoc}])=>{
    onAuthStateChanged(auth,async user=>{
     const current=++revision;
     if(!user){guest();return;}
     try{
      const role=await roleFor(user);
      let label='',route='',caption='';
      if(role==='student'){
       const snap=await getDoc(doc(db,'students',user.uid));
       const profile=snap.data()||{};label='✓ @'+(profile.username||'student');route='student/';caption='MY TEST HISTORY';
      }else if(role==='admin'){label='✓ Admin';route='admin/';caption='TEACHER DASHBOARD';}
      if(current!==revision)return;
      if(route)render(label,route,caption);else guest();
     }catch(err){if(current===revision)guest();console.warn('Header account unavailable:',err);}
    },()=>{revision++;guest();});
   }).catch(err=>{guest();console.warn('Header account unavailable:',err);});
 }
 function adapt(){
  document.querySelectorAll('[data-kim-full-menu]').forEach(menu=>{
   if(menu.children.length)return;
   for(const [label,key] of Object.entries(labels)){
    const a=document.createElement('a');a.textContent=label;a.href=to(routes[key]);
    if((key==='academic'&&section==='academic')||(key==='general'&&section==='general-training'))a.setAttribute('aria-current','page');
    if(isTest)a.addEventListener('click',e=>{if(!confirm('Leave this page? Please submit or save your work before leaving.'))e.preventDefault();});
    menu.append(a);
   }
  });
  document.querySelectorAll(fullMenus).forEach(menu=>{
   for(const el of [...menu.children]){
    const key=labels[el.textContent.trim()];if(!key)continue;
    if(!resources.has(key)){if(el.tagName==='A')el.href=to(routes[key]);continue;}
    const route=routes[key];
    if(route===null){if(el.tagName==='SPAN')el.setAttribute('aria-disabled','true');continue;}
    // Only accept paths inside this site, never an external or javascript URL.
    const url=new URL(route,base);if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))continue;
    if(el.tagName==='A'){el.href=url.href;continue;}
    if(el.tagName!=='SPAN')continue;
    const a=document.createElement('a');a.textContent=el.textContent;a.href=url.href;
    a.className=el.className.replace(/\b(?:mskim-pending|site-nav-pending)\b/g,'').trim();
    if(menu.classList.contains('site-primary-nav'))a.classList.add('site-nav-link');
    if(isTest)a.addEventListener('click',e=>{if(!confirm('Leave this page? Please submit or save your work before leaving.'))e.preventDefault();});
    el.replaceWith(a);
   }
  });
  addAccounts();
 }
 if(adapterOnly||document.querySelector('.mskim-ielts-header')){adapt();return;}
 const header=document.createElement('header');
 header.className='mskim-ielts-header';
 header.setAttribute('aria-label','Anh ngu Ms. Kim navigation');
 const inner=document.createElement('div');inner.className='mskim-ielts-inner';
 const top=document.createElement('div');top.className='mskim-ielts-brandline';
 const brand=document.createElement('a');brand.className='mskim-ielts-brand';brand.href=to('');brand.setAttribute('aria-label','Anh ngữ Ms. Kim — Homepage');
 const symbol=document.createElement('img');symbol.className='mskim-symbol';symbol.src=to('assets/kim-symbol.png');symbol.alt='Logo Anh ngữ Ms. Kim';
 const wordmark=document.createElement('img');wordmark.className='mskim-wordmark';wordmark.src=to('assets/kim-wordmark.png');wordmark.alt='Anh ngữ Ms. Kim — Key to IELTS Mastery';
 brand.append(symbol,wordmark);top.append(brand);
 const nav=document.createElement('nav');nav.className='mskim-ielts-menu';nav.setAttribute('aria-label','IELTS primary navigation');
 function link(label,url,isCurrent,home){const a=document.createElement('a');a.href=to(url);if(isCurrent)a.setAttribute('aria-current','page');if(home){a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg>';}
 a.append(document.createTextNode(label));return a;}
 nav.append(link('Homepage',routes.home,!section&&!resourceSection,true));
 nav.append(link('IELTS Academic',routes.academic,section==='academic',false));
 nav.append(link('IELTS General Training',routes.general,section==='general-training',false));
 ['Cẩm nang IELTS Speaking','Cẩm nang IELTS Writing','IELTS Vocabulary'].forEach(t=>{const key=labels[t];nav.append(link(t,routes[key],resourceSection===key,false));});
 inner.append(top,nav);header.append(inner);
 if(document.body.firstChild)document.body.insertBefore(header,document.body.firstChild);else document.body.append(header);
 adapt();
})();
