'use strict';
const $ = s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {home,view:defaultView}=document.body.dataset;
const paths={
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
const view=(['home','writeups','platforms','about','saved'].includes(params.get('view'))?params.get('view'):defaultView);
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('nulltrace-saved')||'[]'))}catch{}
const main=$('main'), dialog=$('dialog');
let timer;
function notice(t){clearTimeout(timer);$('.toast').textContent=t;timer=setTimeout(()=>$('.toast').textContent='',2400)}
const logo='<a class="logo" href="'+home+'"><img src="'+home+'nulltrace/mark.svg" alt=""><span>NULLTRACE<small>DRON SECURITY</small></span></a>';
const platformMenu = `<div class="platform-picker">
  <button id="pick-platform" aria-expanded="false" aria-controls="platform-links" class="${view==='platforms'?'active':''}">Platforms<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>
  <div id="platform-links" hidden>
    ${['',...platforms].map(p=>`<a href="${url('writeups',p?{platform:p}:{})}">${icon(symbols[p]|| (p?'flag':'grid'))}<span>${esc(p||'All writeups')}</span><small>${pad(p?per(p):data.length)}</small></a>`).join('')}
    <a href="${url('platforms')}">${icon('folder')}Platforms &amp; tags</a>
  </div>
</div>`;
$('#head').innerHTML=`<div class="wrap bar">${logo}<nav aria-label="Main">${['home','writeups','platforms','about'].map(v=>v==='platforms'?platformMenu:`<a ${v===view?'aria-current="page"':''} href="${v==='home'?home:url(v)}">${v}</a>`).join('')}</nav><div class="tools">
<button class="search" aria-label="Search writeups">${icon('search')}<span>Search</span><kbd>Ctrl K</kbd></button>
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
window.addEventListener('pageshow',()=>showPlatforms(false));
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('footer').innerHTML=`<div class="wrap"><span>© ${new Date().getFullYear()} Dron Patel</span><a href="https://github.com/Dron29">GitHub</a><a href="https://www.linkedin.com/in/dronpatel29/">LinkedIn</a><a href="mailto:dronpatel9@gmail.com">Email</a></div>`;
function card(p){
return `<article class="card">
<div class="meta"><span class="platform">${icon(symbols[p.platform]||'flag')}${esc(p.platform)}</span>${p.level?'<span class="level">'+esc(p.level)+'</span>':''}
<button class="save" data-i="${p.i}" aria-label="Bookmark ${esc(p.title)}" aria-pressed="${saved.has(p.id)}">${icon('bookmark')}</button></div>
<h3><a href="${esc(p.href)}">${esc(p.title)}</a></h3>
<p>${esc(p.summary)}</p>
<div class="cardfoot"><div class="tags">${p.tags.slice(0,3).map(tag=>`<a href="${url('writeups',{tag})}">#${esc(tag)}</a>`).join('')}</div>
<span>${date(p.date)} · ${p.mins} min</span></div></article>`
}
function groups(){return '<div class="groups">'+platforms.map(p=>`<a href="${url('writeups',{platform:p})}">${icon(symbols[p]||'flag')}<strong>${esc(p)}</strong><span>${pad(per(p))}</span></a>`).join('')+'</div>'}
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
const dest={home,about:url('about'),writeups:url('writeups'),platforms:url('platforms'),saved:url('saved'),bandit:url('writeups',{tag:'bandit'})};
if(Object.hasOwn(dest,c)){location.href=dest[c];return}
if(c==='clear'){log.innerHTML='';return}
const responses={help:'writeups · platforms · about · saved · whoami · clear',whoami:'Dron Patel',ls:'writeups · platforms · about · saved','cat focus.txt':'CTFs & Linux, security research'};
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
<h1>Security notes<br>for the <em>curious.</em></h1>
<p>My CTF writeups and field notes from OverTheWire, TryHackMe and Hack The Box. What I tried, what worked and why.</p>
<div class="actions"><a class="btn primary" href="${url('writeups')}">${icon('folder')} Browse writeups</a><a class="btn" href="${url('about')}">${icon('person')} About me</a></div>
</div>${term}</div></section>
<section class="wrap latest"><div class="heading"><h2><em>//</em> Latest writeups</h2><a href="${url('writeups')}">View all ${icon('grid')}</a></div>
<div class="cards">${data.slice(0,4).map(card).join('')}</div></section>
<section class="wrap latest"><h2><em>//</em> Platforms</h2>${groups()}</section>`;
terminal()
}
if(view==='platforms'){
main.innerHTML=`<section class="wrap inner"><div class="eyebrow">CTF archive</div><h1>Platforms<em>.</em></h1><p>Browse by platform. Counts reflect published writeups.</p>${groups()}<h2><em>//</em> Tags</h2><div class="tags">${tags.map(tag=>`<a href="${url('writeups',{tag})}">#${esc(tag)}</a>`).join('')}</div></section>`
}
if(view==='about'){
  const firstRead = data.find(p=>p.href.includes('/what-is-overthewire-bandit/'));
  main.innerHTML = `
  <section class="hero">
    <div class="wrap intro bio-intro">
      <div class="copy">
        <div class="eyebrow">About the author</div>
        <h1>Hi, I’m <em>Dron Patel.</em></h1>
        <p>I’m an IT support professional based in Ahmedabad, India. I’m working toward a career in penetration testing, and NullTrace is where I document what I learn along the way.</p>
        <div class="actions">
          <a class="btn primary" href="${url('writeups')}">${icon('folder')} Read writeups</a>
          <a class="btn" href="https://github.com/Dron29">GitHub</a>
          <a class="btn" href="https://www.linkedin.com/in/dronpatel29/">LinkedIn</a>
        </div>
      </div>
      <div class="terminal">
        <div class="tbar"><div class="dots"><b></b><b></b><b></b></div><span>dron@nulltrace:~</span>${icon('terminal')}</div>
        <div class="screen"><img src="${home}nulltrace/mascot.svg" alt="">
          <div class="bio-file"><em>$</em> cat profile.txt</div>
          <dl>
            <dt>Work</dt><dd>IT support</dd>
            <dt>Studying</dt><dd>Web &amp; API security</dd>
            <dt>Writing about</dt><dd>Linux &amp; CTFs</dd>
          </dl>
        </div>
      </div>
    </div>
  </section>
  <div class="wrap bio-notes">
    <section>
      <h2><em>//</em> From IT support to security</h2>
      <p>When someone joins a team, getting them signed in is only half the job. Which files should they see? Who approves their access? What happens when they change roles?</p>
      <p>At ERP Buddies in Mississauga, Canada, I supported around 200 users. I helped set up new hires, managed devices with Jamf Pro and handled access across Okta, Microsoft 365 and Google Workspace.</p>
      <p>I also supported infrastructure recovery during a contract in Toronto. That work gave me a different perspective on documentation. When another person needs to pick up where you left off, they need to know what you checked and what you’re still unsure about.</p>
    </section>
    <section>
      <h2><em>//</em> What I’m studying</h2>
      <p>I earned a postgraduate certificate in Cyber Security from Loyalist College in Ontario. These days, I’m especially interested in how web applications and APIs decide what each user can do.</p>
      <p>In capture the flag (CTF) labs, I’m also building fluency with Linux. OverTheWire’s Bandit series is where I started writing about the small decisions that can be easy to skip when you already know the answer.</p>
    </section>
    <section>
      <h2><em>//</em> Why I write</h2>
      <p><strong>What made you try that next?</strong> That’s the question I often have when reading a walkthrough. In my own notes, I try to answer it by explaining what I expected, what I actually saw and how I chose my next step.</p>
      ${firstRead ? `<a class="bio-read" href="${esc(firstRead.href)}">${icon('book')}<span><small>Start here</small>${esc(firstRead.title)}</span></a>` : ''}
      <p>Spotted a mistake or found a clearer explanation? <a href="mailto:dronpatel9@gmail.com">Email me</a> with the post and the part you’d change.</p>
    </section>
  </div>`;
}
if(view!=='home')document.title=view[0].toUpperCase()+view.slice(1)+' | NullTrace';
let refresh;
if(view==='writeups'||view==='saved'){
const only=view==='saved';
let platform=platforms.includes(params.get('platform'))?params.get('platform'):'',tag=tags.includes(params.get('tag'))?params.get('tag'):'';
main.innerHTML=`<section class="wrap inner"><div class="eyebrow">NullTrace archive</div><h1>${only?'Saved writeups':'CTF writeups'}<em>.</em></h1>${only?'<p>Bookmarks are stored in this browser.</p>':''}
<div class="index"><aside><strong>Platforms</strong><div class="filters"></div><strong>Tags</strong><div class="tags"></div></aside>
<div class="list"><div class="find">${icon('search')}<input type="search" id="query" aria-label="Filter writeups" placeholder="Search writeups"><button id="reset">Reset</button></div>
<div class="count" role="status"></div><div class="cards"></div></div></div></section>`;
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
$('.filters').innerHTML=['',...platforms].map((p,i)=>`<button data-platform="${i}" aria-pressed="${platform===p}">${esc(p||'All platforms')}<span>${pad(base.filter(a=>!p||p===a.platform).length)}</span></button>`).join('');
$('aside .tags').innerHTML=tags.map((t,i)=>`<button data-tag="${i}" aria-pressed="${t===tag}">#${esc(t)}</button>`).join('');
$('.count').textContent=list.length+' writeup'+(list.length===1?'':'s');
$('.cards').innerHTML=list.map(card).join('')||`<div class="empty">${only&&!base.length?'No bookmarks yet. Use the bookmark icon on a writeup to save it.':platform&&!per(platform)?'No '+esc(platform)+' writeups published yet.':'No matching writeups.'}<br><a href="${url('writeups')}">Browse all writeups</a></div>`;
const u=new URL(location.href);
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
dialog.innerHTML=`<div class="find">${icon('search')}<input type="search" aria-label="Search all writeups" placeholder="Search writeups…" autofocus><button aria-label="Close search">${icon('close')}</button></div><div id="results"></div>`;
function showSearch(){
const q=$('dialog input');q.value='';
q.oninput=()=>{$('#results').innerHTML=data.filter(p=>match(p,q.value)).map(p=>`<a href="${esc(p.href)}"><small>${esc(p.platform)}</small>${esc(p.title)}</a>`).join('')||'<p>No matching writeups.</p>'};q.oninput();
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
if(dialog.open&&e.key==='Enter'&&e.target===$('dialog input'))$('#results a')?.click();
});
