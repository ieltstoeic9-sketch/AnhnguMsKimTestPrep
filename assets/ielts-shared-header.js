/* Shared header for IELTS Test Prep SELECTION pages only. No auth/quiz hooks. */
(()=>{'use strict';
 const script=document.currentScript;
 if(!script||document.querySelector('.mskim-ielts-header'))return;
 const base=new URL('../',script.src); // project root; works on nested GitHub Pages paths
 const to=(path)=>new URL(path,base).href;
 const path=location.pathname.toLowerCase();
 const section=path.includes('/academic/')?'academic':path.includes('/general-training/')?'general-training':'';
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
 nav.append(link('Homepage','',!section,true));
 nav.append(link('IELTS Academic','academic/',section==='academic',false));
 nav.append(link('IELTS General Training','general-training/',section==='general-training',false));
 ['Cẩm nang IELTS Speaking','Cẩm nang IELTS Writing','IELTS Vocabulary'].forEach(t=>{const s=document.createElement('span');s.className='mskim-pending';s.textContent=t;s.title='Trang đích chưa được xác nhận';nav.append(s);});
 inner.append(top,nav);header.append(inner);
 if(document.body.firstChild)document.body.insertBefore(header,document.body.firstChild);else document.body.append(header);
})();
