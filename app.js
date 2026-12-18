import start,{install,demo} from './guides/start.js';
import core from './guides/core.js';
import terminal from './guides/console.js';
import desktop from './guides/desktop.js';
import integrations from './guides/integrations.js';
import cli from './guides/cli.js';
import gui from './guides/gui.js';
import projects from './guides/projects.js';
import {$,esc,icon,snippet,block,inline,initControls,toggleNav,copyText,linkSymbols} from './ui.js';
import {initSearch} from './search.js';
import {createReference} from './reference.js';
import {showcases} from './windows.js';
import {showExamples,initExamples,sampleKey,sampleLink,downloadButton} from './examples.js';
import titles from './titles.js';
import {showStarter} from './builder.js';
import building from './guides/builder.js';
import composition from './guides/composition.js';
import telegram from './guides/telegram.js';
import files from './guides/files.js';
import analysis from './guides/data.js';
import planning from './guides/planning.js';
import appearance from './guides/appearance.js';
import {showLanding,meaning} from './landing.js';

const main = $('#main');
const groups = [
  ['Getting started','book',[
    ['','Home'],['overview','Overview'],['quickstart','Quickstart'],['installation','Installation'],['examples','Example projects'],['downloads','Downloads']
  ]],
  ['Project builder','tools',[
    ['starter','Open builder'],['appearance','Appearance & themes'],['building','Build a toolkit'],['composition','Select commands'],['services','Connect an API']
  ]],
  ['CLI multi-tools','terminal',[
    ['cli','Build a CLI multi-tool'],['console','Titles and themes'],['cli-layout','Responsive menus'],['cli-scripting','Scripting and exit codes']
  ]],
  ['GUI multi-tools','desktop',[
    ['gui','Build a GUI multi-tool'],['gallery','Desktop gallery'],['gui-layout','Layouts and styling'],['gui-tasks','Background tasks'],['views','Custom WPF views']
  ]],
  ['CLI and GUI together','views',[
    ['desktop','One app, two modes'],['shared','Separate executables'],['publishing','Build and publish']
  ]],
  ['Core concepts','tree',[
    ['menus','Menus and commands'],['prompts','Prompts and forms'],['execution','Execution and testing']
  ]],
  ['Libraries','package',[
    ['data','Data analysis'],['files','Local files'],['planning','Planning'],['pipelines','Text pipelines'],['conversions','Unit conversions'],['utilities','Utilities']
  ]],
  ['Messaging','chat',[
    ['discord','Discord'],['telegram','Telegram']
  ]],
  ['Reference','code',[['api','API reference'],['commands','Command catalog']]]
];
const pages=groups.flatMap(([section,glyph,items])=>items.map(([slug,title])=>({slug,title,glyph,section})));
const pageFor=slug=>pages.find(p=>p.slug===slug);
const href=(slug,text)=>`<a href="#/${esc(slug)}">${esc(text)}</a>`;
const sectionId=title=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let release,api,commands,guides,ref;
async function data(name){
  const response=await fetch('./data/'+name+'.json',{cache:'no-cache'});
  if(!response.ok) throw Error('Missing '+name);
  return response.json();
}
async function boot(){
  initControls();
  $('.skip').onclick=e=>{e.preventDefault();main.focus()};
  [release,api,commands]=await Promise.all(['release','api','commands'].map(data));
  linkSymbols(api);
  initExamples(release.version);
  guides=JSON.parse(JSON.stringify([...start,...appearance,...building,...composition,...telegram,...analysis,...files,...planning,...cli,...gui,...projects,...core,...terminal,...desktop,...integrations])
    .replaceAll('{{version}}',release.version)
    .replace(/(dotnet add package Aeris\.\w+) --source/g,'$1 --version '+release.version+' --source'));
  $('#v').textContent='v'+release.version;
  $('.meaning').textContent=meaning;
  $('.foot-version').textContent='v'+release.version;
  $('.home-foot button').onclick=()=>{main.focus({preventScroll:true});scrollTo(0,0)};
  const desktopNav=matchMedia('(min-width:761px)').matches;
  $('#nav').innerHTML=groups.map(([heading,,items],index)=>{
    const expanded=desktopNav||index<2;
    return `<section>
      <h2><button aria-controls="pages-${index}" aria-expanded="${expanded}">${esc(heading)}${icon('expand')}</button></h2>
      <div id="pages-${index}" ${expanded?'':'hidden'}>`+items.map(([slug,title])=>
      `<a href="#/${slug}">${esc(title)}</a>`).join('')+'</div></section>';
  }).join('');
  $('#nav').onclick=e=>{
    const b=e.target.closest('button');
    if(b){
      const group=document.getElementById(b.getAttribute('aria-controls'));
      group.hidden=!group.hidden;
      b.setAttribute('aria-expanded',String(!group.hidden));
    }
  };
  const entries=pages.map(p=>[p.title,'#/'+p.slug,p.section,p.glyph,guides.find(g=>g.slug===p.slug)?.summary||'']);
  for(const [tab,label] of Object.entries({setup:'Project builder',commands:'Choose commands',custom:'Design custom tools',appearance:'Builder appearance',source:'Generated project files'}))
    entries.push([label,'#/starter/'+tab,'Builder','tools','project builder ZIP customize']);
  for(const [title,id] of [['PrintDesk','cli'],['CopyDesk','gui'],['Cue','shared']])
    entries.push([title+' project','#/examples/'+id,'Examples','download',id+' download ZIP']);
  for(const g of guides) for(const s of g.sections)
    entries.push([s.title,'#/'+g.slug+'/'+sectionId(s.title),g.title,pageFor(g.slug).glyph,JSON.stringify(s.blocks)]);
  ref=createReference({release,api,commands,guides,entries,pageFor,href,sectionId,intro,bundle,contents,updateContents});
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
  const links=document.querySelectorAll('.toc-list a:not([hidden])');
  if(!links.length) return;
  let current=0;
  links.forEach((a,i)=>{
    const id=a.hash.split('/').pop();
    const h=document.getElementById(id)||document.getElementById('member-'+id);
    if(h && h.getBoundingClientRect().top<128) current=i;
  });
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2) current=links.length-1;
  links.forEach((a,i)=>a.classList.toggle('active',i===current));
}
function intro(label,title,summary){
  return `<div class="breadcrumb">${esc(label)}${icon('next')}<span>${esc(title)}</span></div><h1>${esc(title)}</h1><p class="lead">${inline(summary)}</p>`;
}
function bundle(){
  return `<a class="action" href="./${esc(release.zip)}" download>${icon('download')}Library ZIP · v${esc(release.version)}</a>`;
}
function contents(slug,rows){
  const key=sampleKey(slug);
  const jump=rows.map(([id,name])=>href(slug+'/'+id,name)).join('');
  return `<aside class="toc"><nav aria-label="On this page"><strong>On this page</strong>
    <div class="toc-list">${jump}</div></nav>
    ${key?`<div class="resources"><strong>Example project</strong>${sampleLink(key)}${downloadButton(key)}</div>`:''}
    <div class="resources"><strong>Resources</strong>
      <a href="#/starter">${icon('tools')}Project builder</a>
      ${slug==='appearance'?'<a href="#/starter/appearance">'+icon('views')+'Edit appearance</a>':'<a href="#/appearance">'+icon('views')+'Appearance & themes</a>'}
      <a href="#/commands">${icon('list')}Command catalog</a>
      <a href="https://github.com/whimsyman/aeris-docs/issues">${icon('github')}Report a problem ${icon('external')}</a>
    </div></aside>`;
}
function crumb(page,copy=false){
  return `<div class="breadcrumb">${esc(page.section)}${icon('next')}<span>${esc(page.title)}</span>
    ${copy?`<button id="copy-page" title="Copy the guide as Markdown">${icon('copy')}Copy page</button>`:''}</div>`;
}
function overview(){
  const rows=[['overview','Overview'],['install','Installation'],['libraries','Libraries'],['first-tool','Your first tool'],['next','Next steps']];
  return `<div class="article"><article class="home">
    <header id="overview" class="hero">${crumb(pageFor('overview'))}
      <h1>AERIS documentation</h1>
      <p class="lead">Build a C# multi-tool for the terminal or Windows desktop. Define your commands once and use them in either interface.</p>
    </header>
    ${showcases()}
    <div class="build-prompt"><div><h3>Build your own toolkit</h3><p>Pick from ${commands.length} commands, design forms and preview both menus.</p></div><a class="action primary" href="#/starter">Open builder ${icon('arrow')}</a></div>
    <p class="bridge">${href('appearance','Customize menus, fonts and colors')} or ${href('desktop','switch modes with --gui')}.</p>
    <section><h2 id="install">Installation</h2>
      <p>Choose a package for your .NET 10 project. Run the command in the folder that contains your <code>.csproj</code> file.</p>
      <div class="switch install" role="group" aria-label="Select package">
        <button aria-pressed="true" data-package="ConsoleKit">${icon('terminal')} CLI</button>
        <button aria-pressed="false" data-package="Desktop">${icon('desktop')} GUI</button>
        <button aria-pressed="false" data-package="Core">${icon('package')} Core only</button>
      </div><div id="snippet"></div>
    </section>
    <section><h2 id="libraries">Libraries</h2>
    <p>Each module works in both interfaces. Register a whole module or ${href('composition','select a few commands')}.</p>
    <div class="library-index">${['data','files','planning','pipelines','conversions','utilities','discord','telegram'].map(id=>`<a href="#/${id}">${esc(pageFor(id).title)}${icon('arrow')}</a>`).join('')}</div></section>
    <section><h2 id="first-tool">Your first tool</h2>
      <p>Start with a console project and <code>Aeris.ConsoleKit</code>. Replace <code>Program.cs</code> with this example. The ID <code>hello</code> lets a script launch the tool. The menu displays its name, Greeting.</p>
      ${snippet(demo,'Program.cs','csharp')}
      ${snippet('dotnet run -- run hello')}
      <p>Enter <code>Ada</code> at the name prompt. You should see <code>Hello, Ada!</code> The ${href('quickstart','quickstart')} shows how to open the menu and add a desktop window.</p>
    </section>
    <section><h2 id="next">Next steps</h2>
      <ul class="read-next">
        <li>${href('examples','Explore complete projects')} with source files and a ZIP for each example.</li>
        <li>${href('starter','Generate a starter')} with a theme, a title style and ready-made commands.</li>
        <li>${href('prompts','Build a form')} that validates answers in both interfaces.</li>
        <li>${href('api','Browse the API')} for signatures and parameter details across ${release.packages.length} packages.</li>
      </ul></section></article>${contents('overview',rows)}</div>`;
}
function selectPackage(name){
  main.querySelectorAll('[data-package]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.package===name));
  const details={
    ConsoleKit:'Starting from scratch? '+href('quickstart','Create a console project')+'.',
    Desktop:'Target Windows and enable WPF. '+href('gui','See the project file')+'.',
    Core:'For your own interface, implement '+href('api/IToolUI','IToolUI')+' and register commands in '+href('api/ToolMenu','ToolMenu')+'.'
  };
  $('#snippet').innerHTML=snippet(install(name,release.version),'Aeris.'+name)+`<p class="small">${details[name]}</p>`;
}
function markdown(guide){
  function convert(b){
    if(typeof b==='string')return b;
    if(b.tip)return '> '+b.tip;
    if(b.screens)return b.screens.map(([name,alt])=>'!['+alt+']('+new URL('previews/'+name+'.png',location.href)+')').join('\n\n');
    if(b.code)return b.label+'\n\n'+'```'+b.lang+'\n'+b.code+'\n```';
    const row=cols=>'| '+cols.map(x=>x.replaceAll('|','\\|')).join(' | ')+' |';
    const [header,...rest]=b.table;
    return [row(header),row(header.map(()=>'---')),...rest.map(row)].join('\n');
  }
  return ['# '+guide.title,guide.summary,...guide.sections.flatMap(s=>['## '+s.title,...s.blocks.map(convert)])]
    .join('\n\n').replaceAll('](#/',']('+location.origin+location.pathname+'#/');
}
function article(guide,page){
  const i=pages.indexOf(page),key=sampleKey(page.slug);
  const link=(p,direction,label)=>p?`<a class="${direction}" href="#/${p.slug}"><small>${label}</small>${esc(p.title)}</a>`:'';
  const rows=guide.sections.map(s=>[sectionId(s.title),s.title]);
  return `<div class="article"><article>
    ${crumb(page,true)}<h1>${esc(guide.title)}</h1><p class="lead">${inline(guide.summary)}</p>
    ${key?`<div class="project-bar">${sampleLink(key)}${downloadButton(key)}</div>`:''}
    <details class="mobile-contents"><summary>On this page</summary>${rows.map(([id,title])=>href(page.slug+'/'+id,title)).join('')}</details>
    ${guide.sections.map(s=>`<section><h2 id="${sectionId(s.title)}">${href(guide.slug+'/'+sectionId(s.title),s.title)}</h2>
      ${s.blocks.map(block).join('')}</section>`).join('')}
    <div class="paging">${link(pages[i-1],'prev','← Previous')}${link(pages[i+1],'next','Next →')}</div></article>
    ${contents(page.slug,rows)}</div>`;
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
    picker.querySelector('.setting').innerHTML=snippet('app.Display.Numbered = false;\napp.Display.TitleStyle = TitleStyle.'+style+';','Program.cs','csharp');
  }
  buttons.forEach(b=>b.onclick=()=>choose(b.textContent));
  choose('Extruded');
  heading.nextElementSibling.after(picker);
}

function render(){
  toggleNav(false);
  main.onkeydown=null;
  $('#status').textContent='';
  const [route,part,member]=(location.hash||'#/').slice(2).split('/');
  // Older overview anchors used #//install and #//libraries.
  const slug=!route&&part?'overview':route;
  const page=pageFor(slug);
  const guide=guides.find(g=>g.slug===slug);
  const type=slug==='api' && api.find(t=>t.name===part);
  document.title=slug?(type?.name||guide?.title||page?.title||'Page unavailable')+' · AERIS Docs':'AERIS · '+meaning;
  document.body.classList.toggle('landing',!slug);
  document.body.classList.toggle('editing',slug==='starter');
  const area=['api','commands'].includes(slug)?'reference':slug==='starter'?'builder':slug==='examples'?'examples':'guides';
  document.querySelectorAll('#nav a,[data-area]').forEach(a=>{
    if(a.dataset.area?slug&&a.dataset.area===area:a.hash==='#/'+slug) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const active=$('#nav [aria-current]');
  if(active){
    active.parentElement.hidden=false;
    active.closest('section').querySelector('button').setAttribute('aria-expanded','true');
  }
  if(active && innerWidth>760){
    const r=active.getBoundingClientRect();
    if(r.top<82||r.bottom>innerHeight-16) $('.nav').scrollTop+=r.top-innerHeight*.48;
  }
  if(guide){
    main.innerHTML=article(guide,page);
    $('#copy-page').onclick=()=>copyText(markdown(guide));
    if(slug==='console') titlePicker();
    for(const group of main.querySelectorAll('.screens .switch')){
      const buttons=group.querySelectorAll('button');
      const figures=group.parentElement.querySelectorAll('figure');
      buttons.forEach((button,i)=>button.onclick=()=>{
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
        figures.forEach((f,j)=>f.hidden=i!==j);
      });
    }
  }else if(!slug)showLanding(main,release);
  else if(slug==='overview'){
    main.innerHTML=overview();
    selectPackage('ConsoleKit');
    main.querySelectorAll('[data-package]').forEach(b=>b.onclick=()=>selectPackage(b.dataset.package));
  }else if(slug==='examples') showExamples({part,release,intro,contents});
  else if(slug==='starter') showStarter({release,commands,part});
  else if(slug==='downloads') main.innerHTML=ref.downloads();
  else if(slug==='commands') ref.catalog();
  else if(type) ref.apiDetail(type);
  else if(slug==='api'&&(!part||release.packages.some(p=>part==='library-'+p.id))){
    // A jump between packages should keep the current query and filters.
    if(!part||!$('#api-filter')||!document.getElementById(part))ref.apiIndex();
  }
  else main.innerHTML='<h1>Page unavailable</h1><a href="#/overview">Back to the overview</a>';
  main.focus({preventScroll:true});
  const id=type&&member?'member-'+member:slug==='examples'?member:part;
  const target=id && document.getElementById(id);
  if(target && main.contains(target) && slug!=='starter'){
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
