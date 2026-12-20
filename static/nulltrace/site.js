'use strict';
const $ = s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {home,view:defaultView}=document.body.dataset;
const paths={
outline:'<path d="M9 6h12M9 12h12M9 18h8M3 6h1M3 12h1M3 18h1"/>',
chevron:'<path d="m6 9 6 6 6-6"/>',
route:'<circle cx="5" cy="18" r="3"/><circle cx="19" cy="6" r="3"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
check:'<path d="M4 12l5 5L20 6"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><path d="M8 11l7-5M8 13l7 5"/>',
link:'<path d="M10 14l4-4M9 9l-4 4a4 4 0 0 0 6 6l3-3M15 15l4-4a4 4 0 0 0-6-6l-3 3"/>',
search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
terminal:'<path d="m4 6 6 6-6 6m9 0h7"/>',
folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h19"/>',
person:'<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
cloud:'<path d="M7 19a5 5 0 1 1 0-10 6 6 0 0 1 12 2 4 4 0 0 1 0 8z"/>',
flag:'<path d="M5 22V4c6-6 9 5 16 0v10c-7 5-10-6-16 0"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>';
function url(v,values={}) {
  if(['roadmap','about'].includes(v))return home+v+'/';
  const archive = document.body.dataset.archive;
  const isArchive = v==='writeups' && archive;
  const query = new URLSearchParams(isArchive ? values : {view:v,...values}).toString();
  return (isArchive ? archive : home) + (query ? '?' + query : '');
}
const infer=(v,str)=>/overthewire|bandit|^otw$/i.test(v||str)?'OverTheWire':/tryhackme|\bthm\b/i.test(v||str)?'TryHackMe':/hack ?the ?box|\bhtb\b/i.test(v||str)?'Hack The Box':v||'Other';
const data=[...document.querySelectorAll('#entries a')].map((a,i)=>{
const d=a.dataset, title=a.textContent.trim(),tags=d.tags.toLowerCase().split(',').map(t=>t.trim()).filter(Boolean);
const platform=infer(d.platform,title+' '+tags.join(' '));
return {...d,i,title,tags,platform,level:d.level||(/bandit/i.test(title)?'Beginner':''),href:a.getAttribute('href'),id:a.pathname||a.getAttribute('href')};
});
$('#entries').hidden=true;
const platforms=[...new Set(['OverTheWire','TryHackMe','Hack The Box',...data.map(p=>p.platform)])];
const symbols={'OverTheWire':'terminal','TryHackMe':'cloud','Hack The Box':'box'};
const tags=[...new Set(data.flatMap(p=>p.tags))].sort();
const pad=n=>String(n).padStart(2,'0');
const per=p=>data.filter(a=>a.platform===p).length;
const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const match=(p,q)=>q.toLowerCase().trim().split(/\s+/).every(w=>[p.title,p.platform,p.summary,p.level,...p.tags].join(' ').toLowerCase().includes(w.replace(/^#/,'')));
const params=new URLSearchParams(location.search);
const view=(['home','writeups','platforms','about','saved','roadmap'].includes(params.get('view'))?params.get('view'):defaultView);
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('nulltrace-saved')||'[]'))}catch{}
const main=$('main'), dialog=$('dialog');
let timer;
function notice(t){clearTimeout(timer);$('.toast').textContent=t;timer=setTimeout(()=>$('.toast').textContent='',2400)}
const posts=data.filter(p=>p.order!=='').sort((a,b)=>a.order-b.order);
const readStore=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('nulltrace-'+k))??fallback}catch{return fallback}};
function saveStore(k,v){try{localStorage.setItem('nulltrace-'+k,JSON.stringify(v))}catch{notice('Browser storage is unavailable')}}
const historyList=readStore('recent',[]).map(id=>data.find(p=>p.id===id)).filter(Boolean);
const finished=new Set(readStore('completed',[]));
const countDone=()=>posts.filter(p=>finished.has(p.id)).length;
const nextRead=()=>historyList.find(p=>posts.includes(p)&&!finished.has(p.id))||posts.find(p=>!finished.has(p.id));
const shortTitle=p=>p.order==='0'?'Introduction to Bandit':p.title.replace(/^OverTheWire Bandit /,'');
const resumeUrl=p=>p.href+(readStore('position:'+p.id,'')?'#'+encodeURIComponent(readStore('position:'+p.id,'')):'');
const readLink=()=>nextRead()?`<a class="btn primary" href="${resumeUrl(nextRead())}">${icon('book')} ${historyList.length||countDone()?'Continue reading':'Start reading'}</a>`:`<a class="btn" href="${url('writeups')}">Browse writeups</a>`;
function switchRead(p){
  if(finished.has(p.id))finished.delete(p.id);else finished.add(p.id);
  saveStore('completed',[...finished]);
  notice(finished.has(p.id)?'Marked as read':'Marked as unread')
}
function trail(){
 const next=nextRead();
 return `<div class="wrap trail">
 <div class="pathmark">${icon('route')}</div><div><small>${countDone()===posts.length?'Series up to date':historyList.length?'Continue reading':'Start here'}</small><strong>${next?esc(shortTitle(next)):'OverTheWire Bandit'}</strong></div>
 <div class="meter"><span>${countDone()} of ${posts.length} read</span><progress max="${posts.length}" value="${countDone()}"></progress></div>
 <a href="${url('roadmap')}" class="link">Bandit roadmap</a>
 ${next?`<a class="mini" href="${resumeUrl(next)}">${icon('book')} ${historyList.length?'Resume':countDone()?'Read next':'Read intro'}</a>`:''}</div>`;
}
function calendar(){
 const today=new Date(), last=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()), day=86400000;
 const start=last-(25*7+new Date(last).getUTCDay())*day;
 const days=Array.from({length:182},(_,i)=>start+i*day);
 const cells=days.map(t=>{
 const key=new Date(t).toISOString().slice(0,10), dayPosts=data.filter(p=>p.date===key);
 return dayPosts.length?`<a href="${esc(dayPosts[0].href)}" aria-label="${date(key)} · ${esc(dayPosts[0].title)}" title="${date(key)} · ${esc(dayPosts[0].title)}"></a>`:`<i ${t>last?'style="visibility:hidden"':''}></i>`
 }).join('');
 return `<article class="activity panel"><h3>Publishing activity</h3><p>${data.filter(p=>Date.parse(p.date)>=start&&Date.parse(p.date)<=last).length} posts in the last 26 weeks</p><div class="heat">${cells}</div><div class="months">${[0,5,10,15,20,25].map(w=>'<span>'+new Date(start+w*7*day).toLocaleDateString('en',{month:'short',timeZone:'UTC'})+'</span>').join('')}</div></article>`
}
function roadmap(){
 const next=nextRead(),last=Number(posts.at(-1)?.order||0);
 main.innerHTML=`<section class="wrap pathpage"><div class="eyebrow">Learning roadmap</div>
 <h1>OverTheWire <em>Bandit</em></h1>
 <p>Start with the beginner’s guide, then follow the levels in order.</p>
 <div class="route-grid"><div><h2>Reading order</h2><ol class="timeline">
 ${posts.map(p=>`<li class="${finished.has(p.id)?'done':next===p?'current':''}"><span class="pin">${icon(finished.has(p.id)?'check':p.order==='0'?'book':'terminal')}</span>
 <div><a href="${esc(resumeUrl(p))}">${esc(shortTitle(p))}</a><small>${finished.has(p.id)?'Read':next===p?'Up next':'Published'} · ${p.mins} min · ${esc(p.level)}</small></div>
 <button class="toggle-read" aria-pressed="${finished.has(p.id)}" data-order="${p.order}">${finished.has(p.id)?'Mark unread':'Mark read'}</button></li>`).join('')}
 ${[1,2,3].map(n=>`<li class="planned"><span class="pin">${icon('clock')}</span><div>Level ${last+n-1} → Level ${last+n}</div><small>Upcoming</small></li>`).join('')}</ol></div>
 <div class="route-side"><div class="panel"><h3>Your progress</h3>
 <strong>${countDone()} / ${posts.length}</strong> read
 <progress value="${countDone()}" max="${posts.length}"></progress>
 <p>${next?'Next up · '+esc(shortTitle(next)):'You’ve read every published part.'}</p>${readLink()}
 <small>Progress stays in this browser.</small></div>
 ${calendar()}</div></div></section>`;
 document.querySelectorAll('[data-order].toggle-read').forEach(b=>b.onclick=()=>{
 const p=posts.find(a=>a.order===b.dataset.order);switchRead(p);roadmap();$('.toggle-read[data-order="'+p.order+'"]').focus({preventScroll:true});
 });
}
function recent(){
 return historyList.length?`<section class="wrap recent"><div class="heading"><h2>Recently opened</h2><button id="forget">Clear history</button></div>${historyList.map(p=>`<a href="${esc(resumeUrl(p))}">${icon('book')}${esc(p.title)}</a>`).join('')}</section>`:''
}
async function copyText(text,success){
 try{await navigator.clipboard.writeText(text);notice(success)}
 catch{const el=document.createElement('textarea');el.value=text;document.body.append(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();if(ok)notice(success);else window.prompt('Copy this text',text)}
}
// Build a single outline for both the desktop sidebar and the mobile disclosure.
function articleOutline(prose,guide){
 const sections=[], entries=[];
 for(const heading of prose.querySelectorAll('h2,h3')){
  const nested=heading.tagName==='H3'&&sections.length>0;
  const label=heading.textContent.trim().replace(nested?/^\d+(?:\.\d+)*\.?\s+/:/^Step\s+\d+\s*[-–—:]\s*/i,'');
  const entry={heading,label,section:nested?sections.length-1:sections.length};
  if(nested) sections.at(-1).children.push(entry);
  else sections.push({...entry,children:[]});
  entries.push(entry);
 }
 if(!entries.length){guide.hidden=true;return ()=>{}}
 const title=icon('outline')+'On this page';
 const anchor=e=>`<a href="#${esc(e.heading.id)}">${esc(e.label)}</a>`;
 const rows=sections.map((s,i)=>`<li>
  <div class="outline-row">${anchor(s)}${s.children.length?`<button type="button" aria-label="Subsections of ${esc(s.label)}" aria-expanded="false" aria-controls="outline-sub-${i}">${icon('chevron')}</button>`:''}</div>
  ${s.children.length?`<ul id="outline-sub-${i}" hidden>${s.children.map(child=>'<li>'+anchor(child)+'</li>').join('')}</ul>`:''}
 </li>`).join('');
 guide.setAttribute('role','navigation');
 guide.setAttribute('aria-label','On this page');
 guide.innerHTML=`<div class="outline-head"><strong>${title}</strong>
  <button type="button" aria-expanded="false" aria-controls="outline-list">${title}${icon('chevron')}</button>
  <span class="outline-count"><b>01</b> / ${pad(sections.length)}</span></div>
  <ol id="outline-list">${rows}</ol>`;
 prose.before(guide);
 const list=guide.querySelector('ol'), items=[...list.children], links=[...list.querySelectorAll('a')];
 const toggle=guide.querySelector('.outline-head button'), count=guide.querySelector('b');
 const mobile=matchMedia('(max-width:1000px)');
 function showList(open){
  list.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
 }
 function expand(item,open){
  const button=item.querySelector('button');
  if(!button)return;
  button.setAttribute('aria-expanded',String(open));
  item.querySelector('ul').hidden=!open;
 }
 function reset(){showList(!mobile.matches)}
 mobile.addEventListener('change',reset);
 reset();
 toggle.onclick=()=>showList(list.hidden);
 list.onclick=e=>{
  const button=e.target.closest('button');
  if(button)expand(button.closest('li'),button.getAttribute('aria-expanded')!=='true');
  if(mobile.matches&&e.target.closest('a'))showList(false);
 };
 let active=-1;
 return function sync(atEnd){
  const i=atEnd?entries.length-1:Math.max(0,entries.findLastIndex(e=>e.heading.getBoundingClientRect().top<=100));
  const section=entries[i].section;
  if(active!==i){
   const previous=entries[active]?.section;
   links[active]?.removeAttribute('aria-current');
   if(previous!==section){
    if(previous!==undefined)expand(items[previous],false);
    count.textContent=pad(section+1);
    items.forEach((item,j)=>{
     item.classList.toggle('current',j===section);
     item.classList.toggle('passed',j<section);
    });
   }
   expand(items[section],true);
   links[i].setAttribute('aria-current','location');
   active=i;
   if(!mobile.matches){
    const bounds=list.getBoundingClientRect(), row=links[i].getBoundingClientRect();
    if(row.top<bounds.top+6)list.scrollTop-=bounds.top+6-row.top;
    else if(row.bottom>bounds.bottom-6)list.scrollTop+=row.bottom-bounds.bottom+6;
   }
  }
  return sections[section].heading;
 };
}

function article(p){
 document.title=p.title+' | NullTrace';
 saveStore('recent',[p.id,...historyList.map(x=>x.id).filter(id=>id!==p.id)].slice(0,6));
 const prose=$('.prose'), reader=$('.reader'), guide=$('.guide'), index=posts.indexOf(p);
 const siblings=index<0?[]:posts;
 const headings=[...prose.querySelectorAll('h2')];
 const tagsHTML=p.tags.map(tag=>`<a href="${url('writeups',{tag})}">#${esc(tag)}</a>`).join('');
 $('.reading-head').innerHTML=`<div class="crumbs"><a href="${url('writeups')}">Writeups</a> / <a href="${url('writeups',{platform:p.platform})}">${esc(p.platform)}</a>${index>=0?' / <a href="'+url('roadmap')+'">Bandit</a>':''}</div>
 <h1 id="${esc(reader.querySelector('h1').id)}">${esc(p.title)}</h1>
 <div class="byline">${esc(p.level)} · ${date(p.date)} · ${p.mins} min read${p.modified!==p.date?' · Updated '+date(p.modified):''}</div>
 <div class="reader-buttons"><button class="save" aria-label="Bookmark writeup" data-i="${p.i}" aria-pressed="${saved.has(p.id)}">${icon('bookmark')} Save</button>
 <button id="share">${icon('share')} Share</button><button id="copylink">${icon('link')} Copy link</button>
 <button id="prefs" aria-label="Reading preferences" aria-expanded="false" aria-controls="prefs-menu">Aa<span> Reading</span></button></div>
 <div id="prefs-menu" hidden><label>Text size<select id="scale"><option value="1">Standard</option><option value="1.125">Large</option><option value="1.25">Extra large</option></select></label>
 <label>Line width<select id="measure"><option value="46">Standard</option><option value="37">Narrow</option><option value="52">Wide</option></select></label></div>
 `;
 const canonical=new URL(p.href,'https://dron29.github.io').href;
 $('#copylink').onclick=()=>copyText(canonical,'Article link copied');
 $('#share').onclick=async()=>{if(navigator.share)try{await navigator.share({url:canonical,title:p.title});return}catch(e){if(e.name==='AbortError')return}copyText(canonical,'Share link copied')};
 $('#prefs').onclick=()=>{const m=$('#prefs-menu');m.hidden=!m.hidden;$('#prefs').setAttribute('aria-expanded',!m.hidden)};
 for(const key of ['scale','measure']){
 const sel=$('#'+key);sel.value=readStore(key,sel.value);
 const apply=()=>reader.style.setProperty('--'+key,Number(sel.value)+'rem');apply();sel.onchange=()=>{apply();saveStore(key,sel.value)}
 }
 const syncOutline=articleOutline(prose,guide);
 if(p.order==='1'){
 const hint=document.createElement('details');hint.className='hint';hint.innerHTML='<summary>Try it first · Reading hint</summary><p>Before opening the walkthrough, write down the goal in your own words. Which detail in the brief tells you when you’re done?</p>';headings[2]?.before(hint);
 }
 const take=prose.querySelector('#key-takeaways');
 if(take){take.classList.add('take');take.nextElementSibling?.classList.add('take-body')}
 else if(p.order==='0')prose.insertAdjacentHTML('beforeend','<div class="take-body"><strong>Key takeaway</strong><p>Bandit builds confidence with the Linux terminal. Keep a note of the clue that helped you choose each step.</p></div>');
 prose.querySelectorAll('pre').forEach(pre=>{
 const code=pre.querySelector('code');if(!code)return;
 const bar=document.createElement('div');bar.className='codebar';bar.textContent=code.dataset.lang||'Text';
 const copy=document.createElement('button');copy.textContent='Copy';copy.onclick=()=>copyText(code.textContent,'Copied');bar.append(copy);pre.before(bar);
 });
 prose.querySelectorAll('table').forEach(el=>{const box=document.createElement('div');box.className='table-scroll';el.before(box);box.append(el)});
 const related=data.filter(v=>v!==p&&v!==siblings[index-1]&&v!==siblings[index+1]&&v.tags.some(t=>p.tags.includes(t))).slice(0,3);
 const neighbor=(a,label)=>a?`<a href="${esc(a.href)}"><small>${label}</small>${esc(shortTitle(a))}</a>`:'';
 prose.insertAdjacentHTML('afterend',`<div class="after-read"><div class="tags">${tagsHTML}</div>
 <div class="complete">${index>=0?`<a class="link" href="${url('roadmap')}">Bandit roadmap</a>`:''}<button id="finish" class="btn"></button></div>
 <h3>Related reading</h3><div class="neighbors">${neighbor(siblings[index-1],'Previous in series')}${neighbor(siblings[index+1],'Next in series')}</div>
 ${related.length?`${related.map(r=>`<a class="related" href="${esc(r.href)}">${icon('book')} ${esc(r.title)}</a>`).join('')}`:''}
 </div>`);
 const finish=$('#finish'),markRead=()=>{finish.textContent=finished.has(p.id)?'Mark unread':'Mark as read';finish.setAttribute('aria-pressed',finished.has(p.id))};markRead();
 finish.onclick=()=>{switchRead(p);markRead()};
 const bar=document.createElement('div');bar.className='scroll-progress';reader.prepend(bar);
 let last='';
 function update(){
 const distance=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const h=syncOutline(window.scrollY>=distance-1);
 bar.style.width=Math.min(100,100*window.scrollY/distance)+'%';
 if(h&&last!==h.id&&(window.scrollY>0||h.getBoundingClientRect().top<=100)){
  last=h.id;try{localStorage.setItem('nulltrace-position:'+p.id,JSON.stringify(last))}catch{}
 }
 }
 window.addEventListener('resize',update);
 window.addEventListener('scroll',update,{passive:true});update();
}

const logo='<a class="logo" href="'+home+'"><img src="'+home+'nulltrace/mark.svg" alt=""><span>NULLTRACE<small>DRON SECURITY</small></span></a>';
const platformMenu = `<div class="platform-picker">
  <button id="pick-platform" aria-expanded="false" aria-controls="platform-links" class="${view==='platforms'?'active':''}">Platforms<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>
  <div id="platform-links" hidden>
    ${['',...platforms].map(p=>`<a href="${url('writeups',p?{platform:p}:{})}">${icon(symbols[p]|| (p?'flag':'grid'))}<span>${esc(p||'All writeups')}</span><small>${p&&!per(p)?'Coming soon':pad(p?per(p):data.length)}</small></a>`).join('')}
    <a href="${url('platforms')}">${icon('folder')}Platforms &amp; tags</a>
  </div>
</div>`;
$('#head').innerHTML=`<div class="wrap bar">${logo}<nav aria-label="Main">${['home','writeups','roadmap','platforms','about'].map(v=>v==='platforms'?platformMenu:`<a ${(v===view||v==='writeups'&&view==='article')?'aria-current="page"':''} href="${v==='home'?home:url(v)}">${v}</a>`).join('')}</nav><div class="tools">
<button class="search" aria-label="Search NullTrace">${icon('search')}<span>Search</span><kbd>Ctrl K</kbd></button>
<a class="square savedLink" aria-label="Saved writeups" title="Saved writeups" href="${url('saved')}">${icon('bookmark')}</a>
<button class="square menu" aria-label="Menu" aria-expanded="false">${icon('menu')}</button></div></div>`;
const picker=$('.platform-picker'), trigger=$('#pick-platform'), links=$('#platform-links');
function showPlatforms(open){
  links.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
}
trigger.onclick=()=>showPlatforms(links.hidden);
trigger.onkeydown=e=>{
  if(e.key==='ArrowDown'){
    e.preventDefault();
    showPlatforms(true);
    links.querySelector('a').focus();
  }
};
function closeOutside(e){
  if(!links.hidden && !picker.contains(e.target))showPlatforms(false);
}
document.addEventListener('click',closeOutside);
document.addEventListener('focusin',closeOutside);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();else showPlatforms(false)});
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
function card(p){
return `<article class="card">
<div class="cardbar"><span>${esc(p.platform)}</span><time datetime="${esc(p.date)}">${date(p.date)}</time></div>
<div class="meta">${p.level?'<span class="level">'+esc(p.level)+'</span>':''}
<button class="save" data-i="${p.i}" aria-label="Bookmark ${esc(p.title)}" aria-pressed="${saved.has(p.id)}">${icon('bookmark')}</button></div>
<h3><a href="${esc(p.href)}">${esc(p.title)}</a></h3>
<p>${esc(p.summary)}</p>
<div class="cardfoot"><div class="tags">${p.tags.slice(0,3).map(tag=>`<a href="${url('writeups',{tag})}">#${esc(tag)}</a>`).join('')}</div>
<span class="duration">${icon('clock')}${p.mins} min</span></div>
<div class="read-row" aria-hidden="true">Read writeup <span>↗</span></div></article>`
}
function groups(){return '<div class="groups">'+platforms.map(p=>`<a href="${url('writeups',{platform:p})}">${icon(symbols[p]||'flag')}<strong>${esc(p)}</strong><span>${per(p)?pad(per(p)):'Coming soon'}</span></a>`).join('')+'</div>'}
const term=`<div class="terminal">
<div class="tbar"><div class="dots"><b></b><b></b><b></b></div><span>dron@nulltrace:~</span><button id="help" aria-label="Terminal help" title="Terminal help">${icon('terminal')}</button></div>
<div class="screen"><img src="${home}nulltrace/mascot.svg" alt=""><div id="log" aria-live="polite"><div><em>$</em> whoami</div><span>Dron Patel</span><div><em>$</em> cat focus.txt</div><span>CTFs &amp; Linux<br>Security research</span></div>
<form id="shell"><label for="command"><em>$</em></label><input id="command" aria-label="Site navigation command" autocomplete="off" spellcheck="false" maxlength="55"><i></i></form>
</div><div class="status"><span><i></i> Interactive</span><button id="hint">Type <b>help</b> to explore</button></div></div>`;
function terminal(){
const input=$('#command'), log=$('#log');
input.oninput=()=>input.nextElementSibling.hidden=Boolean(input.value);
function command(){
const c=input.value.trim().toLowerCase();input.value='';input.oninput();
const dest={home,roadmap:url('roadmap'),resume:nextRead()?resumeUrl(nextRead()):url('roadmap'),recent:url('saved'),about:url('about'),writeups:url('writeups'),platforms:url('platforms'),saved:url('saved'),bandit:url('writeups',{tag:'bandit'})};
if(Object.hasOwn(dest,c)){location.href=dest[c];return}
if(c==='clear'){log.innerHTML='';return}
const responses={help:'writeups · roadmap · resume · recent · platforms · about · saved · whoami · clear',whoami:'Dron Patel',ls:'writeups · roadmap · platforms · about · saved','cat focus.txt':'CTFs & Linux, security research'};
const line=document.createElement('div');line.innerHTML='<em>$</em> '+esc(c);
const out=document.createElement('span');out.textContent=Object.hasOwn(responses,c)?responses[c]:'Try help for site commands.';
log.append(line,out);log.scrollTop=log.scrollHeight;input.focus();
}
$('#shell').onsubmit=e=>{e.preventDefault();command()};
$('#help').onclick=$('#hint').onclick=()=>{input.value='help';command()};
$('.screen').onclick=()=>input.focus();
}
if(view==='home'){
main.innerHTML=`<section class="hero"><div class="wrap intro"><div class="copy"><div class="eyebrow">Cybersecurity research</div>
<h1><span class="type-line">Exploring security.</span><br><em class="type-line">Beyond the surface.</em></h1>
<p>I’m Dron Patel. I write about cybersecurity, the clues I followed in CTF labs and the mistakes that taught me the most.</p>
<div class="actions"><a class="btn primary" href="${url('writeups')}">${icon('folder')} Browse writeups</a><a class="btn" href="${url('roadmap')}">${icon('route')} Roadmap</a></div>
</div>${term}</div></section>${trail()}
<section class="wrap latest"><div class="heading"><h2><em>//</em> Latest writeups</h2><a href="${url('writeups')}">View all ${icon('grid')}</a></div>
<div class="cards">${data.slice(0,4).map(card).join('')}</div></section>
<section class="wrap latest"><h2><em>//</em> Platforms</h2>${groups()}</section>
<section id="philosophy" aria-labelledby="philosophy-title">
  <div class="wrap">
    <div>
      <div class="eyebrow">03 / Behind the writeups</div>
      <h2 id="philosophy-title">Follow the clue.<br>Explain the <em>why.</em></h2>
    </div>
    <div class="reasoning">
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="25" r="3"/><circle cx="26" cy="7" r="3"/><path d="M9 25h11a4.5 4.5 0 0 0 0-9h-8a4.5 4.5 0 0 1 0-9h11"/></svg>
      <div>
        <h3>What made me try that next?</h3>
        <p>That’s the question I kept asking when I read walkthroughs. In my own notes, I share the wrong turns, the detail I almost missed and the moment the solution made sense.</p>
        <a href="${url('about')}">More about my approach <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </div>
</section>`;
terminal()
if(location.hash==='#command') $('#command').focus()
if(location.hash==='#philosophy') $('#philosophy').scrollIntoView()
}
if(view==='platforms'){
main.innerHTML=`<section class="wrap inner"><div class="eyebrow">CTF archive</div><h1>Platforms<em>.</em></h1><p>Browse by platform. Counts reflect published writeups.</p>${groups()}<h2><em>//</em> Tags</h2><div class="tags">${tags.map(tag=>`<a href="${url('writeups',{tag})}">#${esc(tag)}</a>`).join('')}</div></section>`
}
if(view==='about'){
  const steps = [
    ['Observe','Read the brief and write down what I know for sure.'],
    ['Enumerate','List the clues, open questions and assumptions I need to check.'],
    ['Reason','Compare what I expected with what happened. Which clue changed my mind?'],
    ['Document','Explain that turning point so someone else can follow my reasoning.']
  ];
  const notes = [
    ['person','IT support','At ERP Buddies in Mississauga, I supported around 200 users. Managing devices and accounts made me curious about how access changes when people switch roles.'],
    ['book','Learning log','I earned a postgraduate certificate in Cyber Security at Loyalist College in Ontario. I started these writeups with OverTheWire’s Bandit series.'],
    ['bookmark','Responsible practice','I keep my practice to authorized labs and follow each platform’s rules about what I can publish.'],
    ['terminal','Why I write','While helping with infrastructure recovery in Toronto, I saw how much a good handoff matters. My notes explain what I checked, why I checked it and what I’m still unsure about.']
  ];
  main.innerHTML = `<div class="wrap profile">
    <section class="operator">
      <div>
        <div class="eyebrow">About / NullTrace operator profile</div>
        <h1>Learning security by following the <em>signal.</em></h1>
        <p>I’m Dron Patel, an IT support professional in Ahmedabad, India. I’m working toward a career in penetration testing. Here I share what I learn from CTFs, especially the clues that changed how I approached a problem.</p>
        <div class="actions">
          <a class="btn primary" href="https://github.com/Dron29"><svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.67-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.03 1.13a10.6 10.6 0 0 1 5.52 0c2.1-1.43 3.02-1.13 3.02-1.13.61 1.51.23 2.63.12 2.91.7.77 1.12 1.75 1.12 2.95 0 4.23-2.57 5.16-5.02 5.43.4.34.75 1.01.75 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/></svg>GitHub</a>
          <a class="btn" href="${url('writeups')}">Read the work →</a>
        </div>
      </div>
      <div class="terminal">
        <div class="tbar"><div class="dots"><b></b><b></b><b></b></div><span>operator.json</span>${icon('terminal')}</div>
        <dl>
          <div><dt>name:</dt><dd>"Dron Patel"</dd></div>
          <div><dt>focus:</dt><dd>"web &amp; API security"</dd></div>
          <div><dt>status:</dt><dd>"learning in public"</dd></div>
          <div><dt>principle:</dt><dd>"make it reproducible"</dd></div>
        </dl>
      </div>
    </section>
    <section>
      <div class="eyebrow">01 / Methodology</div>
      <h2>A calm process for noisy problems.</h2>
      <div class="process">${steps.map(([name,desc],i)=>`<div><em>0${i+1}</em><h3>${name}</h3><p>${desc}</p></div>`).join('')}</div>
    </section>
    <section class="kit">
      <div>
        <div class="eyebrow">02 / Current toolkit</div>
        <h2>Tools are useful. Context is the multiplier.</h2>
        <p>My IT toolkit included Jamf Pro, Okta, Microsoft 365 and Google Workspace. In my labs, I’m learning when to use each of these tools and how to interpret the results.</p>
        <ul>${['Linux','SSH','Burp Suite','Nmap','ffuf','Git','Python','Wireshark'].map(name=>`<li>${name}</li>`).join('')}</ul>
      </div>
      <div class="notes">${notes.map(([symbol,title,body])=>`<div>${icon(symbol)}<div><h3>${title}</h3><p>${body}</p></div></div>`).join('')}</div>
    </section>
    <section class="next-read">
      <div><h2>Find a thread worth pulling.</h2><p>Start with Bandit or pick a platform to explore the latest CTF notes.</p></div>
      <a class="btn primary" href="${url('writeups')}">Explore writeups →</a>
    </section>
  </div>`;
}
if(view==='roadmap')roadmap();
if(view==='article')article(data.find(p=>p.href===document.body.dataset.path));
if(view==='missing')main.innerHTML=`<section class="wrap inner error-page"><div class="eyebrow">NullTrace / 404</div><h1>Page <em>not found.</em></h1><p>This link may have changed. Browse the archive or use search to find the post.</p><div class="actions"><a class="btn primary" href="${url('writeups')}">Browse writeups</a><a class="btn" href="${home}">Home</a></div></section>`;
if(!['home','article','missing','roadmap'].includes(view))document.title=view[0].toUpperCase()+view.slice(1)+' | NullTrace';
let refresh;
if(view==='writeups'||view==='saved'){
const only=view==='saved';
if(document.body.dataset.tag&&!params.has('tag'))params.set('tag',document.body.dataset.tag.toLowerCase());
let platform=platforms.includes(params.get('platform'))?params.get('platform'):'',tag=tags.includes(params.get('tag'))?params.get('tag'):'';
main.innerHTML=`<section class="wrap inner"><div class="eyebrow">NullTrace archive</div><h1>${only?'Saved writeups':'CTF writeups'}<em>.</em></h1>${only?'<p>Bookmarks are stored in this browser.</p>':''}
<div class="index"><aside><strong>Platforms</strong><div class="filters"></div><strong>Tags</strong><div class="tags"></div></aside>
<div class="list"><div class="find">${icon('search')}<input type="search" id="query" aria-label="Filter writeups" placeholder="Search writeups"><button id="reset">Reset</button></div>
<div class="count" role="status"></div><div class="cards"></div></div></div></section>`;
if(only&&historyList.length){
 main.insertAdjacentHTML('beforeend',recent());
 $('#forget').onclick=()=>{saveStore('recent',[]);data.forEach(p=>{try{localStorage.removeItem('nulltrace-position:'+p.id)}catch{}});$('.recent').remove();notice('Reading history cleared')}
}
const q=$('#query');q.value=params.get('q')||'';
refresh=()=>{
if(!only){
  const heading=platform?platform+' writeups':'CTF writeups';
  $('.inner h1').firstChild.textContent=heading;
  document.title=heading+' | NullTrace';
  links.querySelectorAll('a').forEach((link,i)=>{
    if(i===platforms.indexOf(platform)+1)link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
}
const base=data.filter(p=>!only||saved.has(p.id));
const list=base.filter(p=>(!platform||p.platform===platform)&&(!tag||p.tags.includes(tag))&&match(p,q.value));
$('.filters').innerHTML=['',...platforms].map((p,i)=>`<button data-platform="${i}" aria-pressed="${platform===p}">${esc(p||'All platforms')}<span>${p&&!per(p)?'Coming soon':pad(base.filter(a=>!p||p===a.platform).length)}</span></button>`).join('');
$('aside .tags').innerHTML=tags.map((t,i)=>`<button data-tag="${i}" aria-pressed="${t===tag}">#${esc(t)}</button>`).join('');
$('.count').textContent=list.length+' writeup'+(list.length===1?'':'s');
$('.cards').innerHTML=list.map(card).join('')||`<div class="empty">${only&&!base.length?'No bookmarks yet. Use the bookmark icon on a writeup to save it.':platform&&!per(platform)?esc(platform)+' writeups are coming soon.':'No matching writeups.'}<br><a href="${url('writeups')}">Browse all writeups</a></div>`;
const u=new URL(location.href);if(document.body.dataset.tag)u.pathname=document.body.dataset.archive;
for(const [k,v] of Object.entries({platform,tag,q:q.value}))v?u.searchParams.set(k,v):u.searchParams.delete(k);
try{history.replaceState(null,'',u)}catch{}
};
$('aside').onclick=e=>{
const b=e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-platform'))platform=['',...platforms][b.dataset.platform];
else{const t=tags[b.dataset.tag];tag=t===tag?'':t}
refresh();
const k=b.hasAttribute('data-platform')?'data-platform':'data-tag';$('['+k+'="'+b.getAttribute(k)+'"]').focus({preventScroll:true});
};
q.oninput=refresh;$('#reset').onclick=()=>{q.value=platform=tag='';refresh();q.focus()};refresh();
}
function mark(){ $('.savedLink').classList.toggle('active',data.some(p=>saved.has(p.id))) }
mark();
document.addEventListener('click',e=>{
const b=e.target.closest('.save');if(!b)return;
const p=data[b.dataset.i],on=!saved.has(p.id);
if(on)saved.add(p.id);else saved.delete(p.id);
b.setAttribute('aria-pressed',on);mark();
try{localStorage.setItem('nulltrace-saved',JSON.stringify([...saved]));notice(on?'Writeup saved':'Bookmark removed')}catch{notice('Storage unavailable. Changes only last on this page.')}
if(view==='saved')refresh()
});
dialog.innerHTML=`<div class="find">${icon('search')}<input type="search" aria-label="Search pages, topics and writeups" placeholder="Find pages, topics or writeups…" autofocus><button aria-label="Close search">${icon('close')}</button></div><div id="results"></div>`;
function showSearch(){
const q=$('dialog input');q.value='';
const options=[...data.map(p=>({name:p.title,label:p.platform,href:p.href,post:p})),
 ...[['Bandit roadmap','roadmap'],['Saved & recent','saved'],['Writeups','writeups'],['Platforms & tags','platforms'],['About Dron','about'],['Home','home']].map(([name,v])=>({name,label:'Page',href:v==='home'?home:url(v)})),
 ...tags.map(t=>({name:'#'+t,label:'Topic',href:url('writeups',{tag:t})}))];
let selected=0;
q.oninput=()=>{
 selected=0;
 $('#results').innerHTML=options.filter(x=>x.post?match(x.post,q.value):x.name.toLowerCase().includes(q.value.trim().toLowerCase())).map(x=>`<a href="${esc(x.href)}"><small>${esc(x.label)}</small>${esc(x.name)}</a>`).join('')||'<p>No matches. Try Bandit or roadmap.</p>';
 $('#results a')?.classList.add('chosen');$('#results').scrollTop=0;
};
q.onkeydown=e=>{
 const choices=[...document.querySelectorAll('#results a')];if(!choices.length)return;
 if(e.key==='Enter'){e.preventDefault();choices[selected].click();if(dialog.open)dialog.close()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();choices[selected].classList.remove('chosen');selected=(selected+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;choices[selected].classList.add('chosen');choices[selected].scrollIntoView({block:'nearest'})}
};q.oninput();
dialog.showModal();q.focus();
}
$('.search').onclick=showSearch;
$('dialog button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('keydown',e=>{
if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():showSearch()}
if(e.key==='Escape'&&!dialog.open){
  if(!links.hidden){showPlatforms(false);trigger.focus()}
  else if($('nav').classList.contains('open')){
    $('nav').classList.remove('open');
    $('.menu').setAttribute('aria-expanded','false');
    $('.menu').focus();
  }
}

});
