/* Shared header for IELTS Test Prep SELECTION pages only. No auth/quiz hooks. */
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
 // MASTER 2.4: Test History on every student-facing shared header. Opens in a new tab
 // so unsaved work, audio, and the current attempt remain in their own tab.
 function isHistoryExam(){
  const body=document.body;
  if(body.dataset.listeningMode==='exam')return true;
  if(body.classList.contains('reading-active')&&!body.classList.contains('review-active')&&
     (body.classList.contains('mode-exam')||body.classList.contains('kim-reading-exam')))return true;
  const activeWriting=document.querySelector('#exam:not([hidden]) #modeLabel');
  return !!activeWriting&&(activeWriting.dataset.kimExam==='true'||activeWriting.textContent.trim()==='Exam Mode');
 }
 function addTestHistory(){
  const skill=path.match(/\/(listening|reading|writing)(?:\/|$)/)?.[1];
  function appendHistory(parent,extra=''){
   if(!parent||parent.querySelector(':scope > [data-kim-test-history]'))return;
   const a=document.createElement('a');
   a.href=to('student/');a.textContent='Test History';
   a.target='_blank';a.rel='noopener noreferrer';
   a.className='kim-test-history'+(parent.classList.contains('site-primary-nav')?' site-nav-link':'')+(extra?' '+extra:'');
   a.setAttribute('data-kim-test-history','');
   a.setAttribute('aria-label','Test History (opens in a new tab)');
   // A history tab does not leave this attempt. Keep the old leave
   // confirmation on all other links; block access from the exam UI.
   a.addEventListener('click',e=>{if(isHistoryExam())e.preventDefault();e.stopImmediatePropagation();},true);
   parent.append(a);
  }
  // Modern landing, practice and review menus, including compact headers.
  document.querySelectorAll(fullMenus+',.site-header .compact-menu,.mskim-listening-mini .mskim-mini-links,[data-kim-full-menu]').forEach(menu=>appendHistory(menu));
  if(!isTest)return;
  // Existing legacy data-kim-full-menu is hidden after START. Add small,
  // mode-gated links instead of changing any original header display rules.
  document.querySelectorAll('header:has(> [data-kim-full-menu])').forEach(h=>{
   if(skill==='reading')appendHistory(h,'kim-history-fallback kim-history-reading');
   if(skill==='listening'){
    appendHistory(h,'kim-history-fallback kim-history-listening-review');
    appendHistory(document.querySelector('.sticky'),'kim-history-fallback kim-history-listening-practice');
   }
   if(skill==='writing'&&h.id==='homeHeader'&&!h.querySelector('.brand-links'))appendHistory(h,'kim-history-fallback kim-history-writing-result');
  });
  if(skill==='writing'){
   const h=document.querySelector('#exam > header');
   if(h&&!h.querySelector('nav'))appendHistory(h,'kim-history-writing-practice');
  }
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
  addTestHistory();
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
