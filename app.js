import start, {install} from './guides/start.js';
import core from './guides/core.js';
import terminal from './guides/console.js';
import desktop from './guides/desktop.js';
import integrations from './guides/integrations.js';
import {$,esc,icon,snippet,block,inline,initControls,toggleNav} from './ui.js';
import {initSearch} from './search.js';
import {createReference} from './reference.js';
import titles from './titles.js';

const main = $('#main');
const groups = [
  ['Get started',[
    ['','Overview','grid'],['quickstart','Quickstart','bolt'],['installation','Installation','package'],['downloads','Downloads','download']
  ]],
  ['Build your app',[
    ['menus','Menus and commands','tree'],['prompts','Prompts and forms','form'],['execution','Execution and testing','test'],
    ['console','Console design','terminal'],['desktop','Windows desktop','desktop'],['views','Custom WPF views','views']
  ]],
  ['Libraries',[
    ['discord','Discord','chat'],['pipelines','Text pipelines','text'],['conversions','Unit conversions','arrows'],['utilities','Utilities','tools']
  ]],
  ['Reference',[['api','API reference','code'],['commands','Command catalog','list']]]
];
const pages=groups.flatMap(([section,items])=>items.map(([slug,title,glyph])=>({slug,title,glyph,section})));
const pageFor = slug=>pages.find(p=>p.slug===slug);
const href = (slug,text) => `<a href="#/${esc(slug)}">${esc(text)}</a>`;
const sectionId = title => title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let release,api,commands,guides,ref;
async function data(name) {
  const response=await fetch('./data/'+name+'.json',{cache:'no-cache'});
  if(!response.ok) throw Error('Missing '+name);
  return response.json();
}
async function boot(){
  initControls();
  $('.skip').onclick=e=>{e.preventDefault();main.focus();};
  [release,api,commands]=await Promise.all(['release','api','commands'].map(data));
  guides=JSON.parse(JSON.stringify([...start,...core,...terminal,...desktop,...integrations])
    .replaceAll('{{version}}',release.version)
    .replace(/(dotnet add package Aeris\.\w+) --source/g,'$1 --version '+release.version+' --source'));
  $('#v').textContent='v'+release.version;
  $('#nav').innerHTML=groups.map(([heading,items])=>`<h2>${heading}</h2>`+items.map(([slug,title,glyph])=>
    `<a href="#/${slug}">${icon(glyph)}${esc(title)}</a>`).join('')).join('');
  const entries=pages.map(p=>[p.title,'#/'+p.slug,p.section,p.glyph]);
  for(const guide of guides) for(const s of guide.sections)
    entries.push([s.title,'#/'+guide.slug+'/'+sectionId(s.title),guide.title,pageFor(guide.slug).glyph,JSON.stringify(s.blocks)]);
  ref=createReference({release,api,commands,guides,entries,pageFor,href,sectionId,intro,bundle,footer});
  initSearch(entries);
  window.addEventListener('hashchange',render);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#/"]');
    if(a?.hash===location.hash && !e.ctrlKey && !e.metaKey){e.preventDefault();render()}
  });
  window.addEventListener('scroll',updateContents,{passive:true});
  render();
}
function updateContents(){
  const links=document.querySelectorAll('.toc a');
  if(!links.length) return;
  const index=Array.from(document.querySelectorAll('article h2')).findLastIndex(el=>el.getBoundingClientRect().top<125);
  links.forEach((a,i)=>a.classList.toggle('active',i===Math.max(0,index)));
}
function footer(){
  return `<footer><span>AERIS &nbsp; · &nbsp; ${href('downloads','v'+release.version)}</span>
    <a href="https://github.com/whimsyman/aeris-docs/issues">Report a documentation issue ↗</a></footer>`;
}
function intro(label,title,summary){
  return `<div class="eyebrow">${esc(label)}</div><h1>${esc(title)}</h1><p class="lead">${inline(summary)}</p>`;
}
function tile(slug,text){
  return `<a class="tile" href="#/${slug}"><span class="badge">${icon(pageFor(slug).glyph)}</span>
    <div><h3>${esc(pageFor(slug).title)}</h3><p>${esc(text)}</p></div>${icon('next')}</a>`;
}
function bundle(){
  return `<a class="action" href="./${esc(release.zip)}" download>${icon('download')}Library ZIP · v${esc(release.version)}</a>`;
}
function home(){
  return `<div class="home">
    <section class="hero"><img src="./layers.svg" alt=""><div class="hero-inner">
      <div class="eyebrow">Developer guide &nbsp;/&nbsp; C#</div>
      <h1>AERIS for .NET</h1>
      <p>Build command-line tools and Windows desktop apps from one set of C# commands.</p>
      <div class="actions"><a class="action primary" href="#/quickstart">Get started ${icon('arrow')}</a>${bundle()}</div>
    </div></section>
    <section>
      <div class="tabs"><h2>Install AERIS</h2>
        <div class="switch" role="group" aria-label="Select package">
          <button aria-pressed="true" data-package="ConsoleKit">${icon('terminal')} Console</button>
          <button aria-pressed="false" data-package="Desktop">${icon('desktop')} Windows GUI</button>
        </div>
      </div><div id="snippet"></div>
    </section>
    <section><h2>Build your app</h2><div class="tiles">
      ${tile('menus','Organize commands, group tools and register reusable modules.')}
      ${tile('prompts','Collect typed values, validate inputs and display results.')}
      ${tile('console','Style an animated title, define a palette and adapt to resizing.')}
      ${tile('desktop','Open your tools in a native WPF window with custom views.')}
    </div></section>
    <section><h2>Explore the reference</h2><div class="tiles">
      ${tile('api',`Browse ${api.length} types and ${api.reduce((n,t)=>n+t.members.length,0)} members across ${release.packages.length} packages.`)}
      ${tile('commands',`Look up IDs and descriptions for all ${commands.length} tools in the AERIS example app.`)}
    </div></section>${footer()}</div>`;
}
function selectPackage(name){
  main.querySelectorAll('[data-package]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.package===name));
  $('#snippet').innerHTML=snippet(install(name,release.version),'Aeris.'+name)+
    `<p class="small">${name==='Desktop'?'Run in a .NET 10+ Windows project with WPF enabled. '+href('desktop','Set up a desktop project'):
      'Run in your .NET 10+ project folder. '+href('quickstart','Create your first project')} →</p>`;
}
function article(guide,page){
  const i=pages.indexOf(page);
  const link=(p,direction,label)=>p?`<a class="${direction}" href="#/${p.slug}"><small>${label}</small>${esc(p.title)}</a>`:'';
  return `<div class="article"><article>${intro(page.section,guide.title,guide.summary)}
    ${guide.sections.map(s=>`<section><h2 id="${sectionId(s.title)}">${href(guide.slug+'/'+sectionId(s.title),s.title)}</h2>
      ${s.blocks.map(block).join('')}</section>`).join('')}
    <div class="paging">${link(pages[i-1],'prev','← Previous')}${link(pages[i+1],'next','Next →')}</div>${footer()}</article>
    <nav class="toc" aria-label="Contents"><strong>On this page</strong>
    ${guide.sections.map(s=>href(guide.slug+'/'+sectionId(s.title),s.title)).join('')}</nav></div>`;
}
function titlePicker(){
  const heading=document.getElementById('give-your-app-a-title');
  if(!heading) return;
  const picker=document.createElement('div');
  picker.className='preview';
  picker.innerHTML='<div class="switch" role="group" aria-label="Preview title style">'+
    Object.keys(titles).map(name=>'<button>'+name+'</button>').join('')+
    '</div><pre aria-label="AERIS title preview"><span aria-hidden="true"></span></pre><div class="setting"></div>';
  const buttons=picker.querySelectorAll('button');
  function choose(style){
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.textContent===style));
    picker.querySelector('pre span').textContent=titles[style];
    picker.querySelector('.setting').innerHTML=snippet('app.Display.TitleStyle = TitleStyle.'+style+';','Program.cs','csharp');
  }
  buttons.forEach(b=>b.onclick=()=>choose(b.textContent));
  choose('Extruded');
  heading.nextElementSibling.after(picker);
}
function render(){
  toggleNav(false);
  $('#status').textContent='';
  const [slug,part,member]=(location.hash||'#/').slice(2).split('/');
  const page=pageFor(slug);
  const guide=guides.find(g=>g.slug===slug);
  const type=slug==='api' && api.find(t=>t.name===part);
  document.title=(type?.name||page?.title||'Page unavailable')+' · AERIS Docs';
  document.querySelectorAll('#nav a').forEach(a=>{
    if(a.hash==='#/'+slug) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(guide){
    main.innerHTML=article(guide,page);
    if(slug==='console') titlePicker();
  }
  else if(!slug){
    main.innerHTML=home();
    selectPackage('ConsoleKit');
    main.querySelectorAll('[data-package]').forEach(b=>b.onclick=()=>selectPackage(b.dataset.package));
  }else if(slug==='downloads') main.innerHTML=ref.downloads();
  else if(slug==='commands') ref.catalog();
  else if(type) ref.apiDetail(type);
  else if(slug==='api'&&!part) main.innerHTML=ref.apiIndex();
  else main.innerHTML='<h1>Page unavailable</h1><a href="#/">Back to the overview</a>';
  main.focus({preventScroll:true});
  const id=type&&member?'member-'+member:part;
  const target=id && document.getElementById(id);
  if(target && main.contains(target)){
    if(target.tagName==='DETAILS') target.open=true;
    if(slug==='commands') target.closest('tr').classList.add('selected');
    target.scrollIntoView({block:'start'});
  }else scrollTo(0,0);
  updateContents();
}
boot().catch(error=>{
  console.error(error);
  main.innerHTML='<h1>Documentation unavailable</h1><p>Reload the page to try again. You can also open the <a href="./data/release.json">download manifest</a> or the <a href="https://github.com/whimsyman/aeris-docs">docs repository</a>.</p>';
});
