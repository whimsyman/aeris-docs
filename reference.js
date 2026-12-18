import {install} from './guides/start.js';
import {recipes as coreRecipes} from './recipes.js';
import {planningRecipes} from './guides/planning.js';
import {dataRecipes} from './guides/data.js';
import {filesRecipes} from './guides/files.js';
import {telegramRecipes} from './guides/telegram.js';
import {compositionRecipes} from './guides/composition.js';
import {addToProject} from './builder.js';
const recipes={...coreRecipes,...dataRecipes,...filesRecipes,...telegramRecipes,...planningRecipes,...compositionRecipes};
import {$,esc,inline,icon,snippet,copyButton,table} from './ui.js';

const guideFor = {'Aeris.Data':'data','Aeris.Files':'files','Aeris.Telegram':'telegram','Aeris.Planning':'planning','Aeris.Core':'menus','Aeris.ConsoleKit':'cli','Aeris.Desktop':'gui','Aeris.Discord':'discord',
  'Aeris.Workbench':'pipelines','Aeris.Conversions':'conversions','Aeris.Utilities':'utilities'};
const bytes = n => (n/1024).toFixed(1)+' KB';

export function createReference({release,api,commands,guides,entries,pageFor,href,sectionId,intro,bundle,contents,updateContents}){
  const version=release.version;
  function memberId(type,i){
    const name=type.members[i].name;
    const n=type.members.slice(0,i).filter(m=>m.name===name).length;
    return sectionId(name)+(n?'-'+(n+1):'');
  }
  for(const type of api){
    const base='#/api/'+type.name;
    entries.push([type.name,base,type.library,'code',type.summary]);
    type.members.forEach((m,i)=>{
      const name=type.name+'.'+m.name;
      entries.push([name,base+'/'+memberId(type,i),recipes[name]?'API example':'API','code',[m.signature,m.summary,type.library,recipes[name]?.note].join(' ')]);
    });
  }
  for(const c of commands) entries.push([c.name,'#/commands/'+c.id,c.id,'terminal',c.group+' '+c.description]);
  for(const p of release.packages) entries.push([p.id,'#/downloads/'+p.id,'Download','package',p.description]);
  function downloads(){
    return `<div class="article"><div class="wide">${intro('Release '+version+'  /  '+release.date,'Downloads',
      'Install directly with the .NET SDK, download the packages for offline use or start with a working Windows app.')}
      <div class="actions">${bundle()}<a class="action primary" href="./${esc(release.starter)}" download>${icon('download')} Orbit starter · Windows</a>
        <a class="small" href="./downloads/${esc(version)}/SHA256SUMS.txt">SHA-256 checksums ↗</a></div>
      <p class="small">The library ZIP contains ${release.packages.length} NuGet packages (${bytes(release.bytes)}). Extract the ZIP and use the folder as a local NuGet source.</p>
      <h2 id="examples">Download an example</h2>
      <p>Use the ${href('starter','project builder')} to configure a project, or open one of the walkthroughs. Each example has a source preview and a ZIP download.</p>
      ${table(['Project','Interface','What you’ll build'],[
        [href('examples/cli','PrintDesk'),'CLI','A print calculator with a custom menu and scripting tests.'],
        [href('examples/gui','CopyDesk'),'Windows GUI','A writing toolkit with a tag editor and background file scanning.'],
        [href('examples/shared','Cue'),'CLI and GUI','Separate apps with a single command library.']
      ])}
      <h2 id="starter">Run the starter</h2>
      <p>Extract Orbit, open a terminal next to <code>Orbit.csproj</code> and run one of the following commands. The project includes a NuGet.Config that restores its dependencies on the first run. Use Windows with the .NET 10 SDK and Desktop Runtime.</p>
      ${snippet('dotnet run\ndotnet run -- --gui','Terminal · console or desktop')}
      <p>To distribute Orbit with its own runtime, follow the ${href('publishing/package-the-dual-mode-orbit-starter','publishing guide')} for package source configuration and verification.</p>
      <h2 id="libraries">Choose a library</h2>
      <p>Expand a package to copy its install command, or download a single file. The SDK resolves dependencies for you. See ${href('installation','Installation')} for source mapping, upgrades and troubleshooting.</p>
      ${release.packages.map(p=>`<details class="api-member" id="${esc(p.id)}">
        <summary>${esc(p.id)} <span class="small"> · ${bytes(p.bytes)}</span></summary><p>${esc(p.description)}</p>
        <div class="member-more">${p.id==='Aeris.Desktop'?'Enable WPF and use a Windows target first. ':''}
        ${href(guideFor[p.id]||'installation','Read the guide')} &nbsp; · &nbsp; <a href="./${esc(p.path)}" download>Download .nupkg</a>
        ${snippet(install(p.id.slice(6),version))}
        <p>Target <code>${esc(p.tfm)}</code> &nbsp; · &nbsp; Dependencies &nbsp;${esc(p.dependencies.join(', ')||'None')}</p>
        <div class="hash">SHA-256 &nbsp; ${esc(p.sha256)}</div></div></details>`).join('')}
      <p class="small">This page follows the latest verified build. Your project keeps its selected version. <a href="./data/release.json">Release metadata ↗</a></p>
      </div>${contents('downloads',[['examples','Download an example'],['starter','Run the starter'],['libraries','Choose a library']])}</div>`;
  }
  function apiIndex(){
    const sections=release.packages.map(p=>['library-'+p.id,p.id]);
    $('#main').innerHTML=`<div class="article"><div class="wide">${intro('Reference · v'+version,'API reference',
      'Open a type to inspect its members, parameters and examples. Search by name or purpose to jump straight to a method or property.')}
      <div class="filters">
        <label class="lookup">${icon('search')}<input type="search" id="api-filter" aria-label="Search types and members" placeholder="Filter by type or member"></label>
        <select aria-label="Package" id="library"><option value="">All packages</option>
          ${release.packages.map(p=>`<option>${esc(p.id)}</option>`).join('')}</select>
      </div>
      <label class="has-code"><input type="checkbox" id="has-code"> Show members with code examples only</label>
      <div id="api-results"></div></div>${contents('api',sections)}</div>`;
    const filter=()=>{
      const words=$('#api-filter').value.trim().toLowerCase().split(/\s+/);
      const selected=$('#library').value, examplesOnly=$('#has-code').checked;
      const search=examplesOnly||words[0];
      const libraries=release.packages.filter(p=>!selected||p.id===selected);
      let count=0;
      const result=libraries.map(p=>{
        const matches=[];
        for(const type of api.filter(t=>t.library===p.id)){
          const base='api/'+type.name;
          if(!search){
            matches.push([href(base,type.name),inline(type.summary)]);
            continue;
          }
          const includes=text=>words.every(w=>text.toLowerCase().includes(w));
          if(!examplesOnly&&includes(type.name+' '+type.summary))matches.push([href(base,type.name),inline(type.summary)]);
          const used=new Set();
          type.members.forEach((m,i)=>{
            const name=type.name+'.'+m.name;
            const example=recipes[name];
            if((examplesOnly&&!example)||used.has(name))return;
            if(!includes([name,m.summary,m.signature,example?.note].join(' ')))return;
            if(examplesOnly) used.add(name);
            const link=href(base+'/'+memberId(type,i),name);
            matches.push([link+(example?' '+icon('code'):''),inline(m.summary)]);
          });
        }
        count+=matches.length;
        return matches.length?`<h2 id="library-${esc(p.id)}">${esc(p.id)}</h2>`+table([search?'Name':'Type','Purpose'],matches):'';
      }).join('');
      const description=search?count+' results':count+' types';
      $('#api-results').innerHTML=`<p class="small" role="status">${description}</p>`+(result||'<p>Try a shorter search or change the filters.</p>');
      $('.toc-list').querySelectorAll('a').forEach((a,i)=>a.hidden=!document.getElementById(sections[i][0]));
      $('.toc nav').hidden=!count;
      updateContents();
    };
    $('#library').onchange=$('#has-code').onchange=$('#api-filter').oninput=filter;
    filter();
  }
  function usage(type,member){
    const example=recipes[type.name+'.'+member.name];
    if(!example)return '';
    return `<p>${inline(example.note)}</p>${snippet(example.code,'Usage · C#','csharp')}`;
  }
  function examples(t){
    const links=[];
    for(const g of guides) for(const s of g.sections) {
      if(s.blocks.some(b=>b.code && new RegExp('\\b'+t.name+'\\b').test(b.code))) links.push(href(g.slug+'/'+sectionId(s.title),s.title));
    }
    const slug=guideFor[t.library]||'installation';
    return links.length?links.slice(0,3).join(' &nbsp; · &nbsp; '):href(slug,pageFor(slug).title);
  }
  function apiDetail(type){
    const members=[...new Set(type.members.map(m=>m.name))].map(name=>[sectionId(name),name]);
    $('#main').innerHTML=`<div class="article"><div class="wide"><div class="breadcrumb">${href('api','API reference')}${icon('next')}<span>${esc(type.library)}</span>${icon('next')}<span>${esc(type.kind)}</span></div>
      <h1>${esc(type.name)}</h1><p class="lead">${inline(type.summary)}</p>
      <div class="tip">${icon('code')}<div>${examples(type)}</div></div>
      <div class="tabs"><h2>Members</h2><button class="action" id="expand">Expand all</button></div>
      ${type.members.map((m,i)=>`<details class="api-member" id="member-${memberId(type,i)}">
         <summary>${esc(m.signature)}${recipes[type.name+'.'+m.name]?'<span class="example-mark" title="Includes a C# example">'+icon('code')+'</span>':''}</summary>
         <p>${inline(m.summary)}</p><div class="member-more">
         ${m.parameters.length?table(['Parameter','Description'],m.parameters.map(p=>[`<code>${esc(p.name)}</code>`,inline(p.description)])):''}
         ${usage(type,m)}
         ${copyButton('Copy signature')} &nbsp; ${href('api/'+type.name+'/'+memberId(type,i),'Permalink')}</div></details>`).join('')}
      </div>${contents('api/'+type.name,members)}</div>`;
    $('#expand').onclick=()=>{
      const items=[...document.querySelectorAll('main details')];
      const open=items.some(d=>!d.open);
      items.forEach(d=>d.open=open);
    };
    document.querySelectorAll('main details').forEach(d=>d.ontoggle=()=>{
      if(d.isConnected) $('#expand').textContent=$('main details:not([open])')?'Expand all':'Collapse all';
    });
  }
  function catalog(){
    $('#main').innerHTML=`<div class="wide">${intro('Reference · v'+version,'Command catalog',
      'Choose Add to project to include an action in your draft. This opens the builder without running the command. In your own app, use --list to see the IDs you registered.')}
      ${snippet('Aeris.exe run discord.snowflake','Example · Windows command prompt')}
      <div class="filters"><input type="search" id="filter" aria-label="Filter commands" placeholder="Find a name, ID or description…">
        <select id="group" aria-label="Group"><option value="">All groups</option>
        ${[...new Set(commands.map(c=>c.group))].sort().map(g=>`<option>${esc(g)}</option>`).join('')}</select></div>
      <div id="results"></div></div>`;
    $('#results').onclick=e=>{
      const id=e.target.closest('button[data-add-id]')?.dataset.addId;
      if(id)addToProject(commands,id);
    };
    $('#group').onchange=$('#filter').oninput=filter;
    filter();
  }
  function filter(){
    const q=$('#filter').value.toLowerCase().trim(), group=$('#group').value;
    const matches=commands.filter(c=>(!group||c.group===group) &&
      [c.id,c.name,c.description,c.group].join(' ').toLowerCase().includes(q));
    $('#results').innerHTML=`<div class="small" role="status">${matches.length} of ${commands.length} commands</div>`+
      (matches.length?table(['Command','ID','Group','Description','Builder'],matches.map(c=>[
        `<span id="${esc(c.id)}">${esc(c.name)}</span>`,`<code>${esc(c.id)}</code>`,esc(c.group),esc(c.description),`<button class="add-id" data-add-id="${esc(c.id)}">Add to project</button>`]),'catalog'):'<p>No commands match these filters.</p>');
  }
  return {downloads,apiIndex,apiDetail,catalog};
}
