import {themes,colors,dimensions,contrastNote,roles,marks,modes,brands,fonts,monospace,isHex} from './appearance-model.js';
import {$,esc,icon,snippet} from './ui.js';
import {fresh,validate,createFiles,importProject,titles,layouts,hosts,modules,types,presets,packageOf,selectedModules,sends} from './builder-model.js';
import {preview} from './builder-preview.js';
import {inspector} from './examples.js';
import {download} from './zip.js';

let state;
const tabs={setup:'Project',commands:'Commands',custom:'Custom tools',appearance:'Appearance',source:'Source files'};
const slug=t=>t==='setup'?'#/starter':'#/starter/'+t;
const select=(key,label,values,current)=>`<label>${label}<select data-key="${key}" name="${key}">${values.map(s=>`<option ${s===current?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
const input=(key,label,v,max=48)=>`<label>${label}<input data-key="${key}" name="${key}" value="${esc(v)}" maxlength="${max}" autocomplete="off"></label>`;
const number=(key,label,v,min,max)=>`<label>${label}<input type="number" data-key="${key}" name="${key}" min="${min}" max="${max}" value="${esc(v)}"></label>`;
const check=(key,label,value)=>`<label class="check"><input type="checkbox" data-key="${key}" name="${key}" ${value?'checked':''}>${label}</label>`;
const intro=(title,detail)=>`<h2>${title}</h2><p class="small">${detail}</p>`;
function setup(p,commands){
  return `${intro('Project settings','Choose a project name and an interface for your C# toolkit.')}
    <div class="settings">${input('name','Project name',p.name,36)}${input('subtitle','Subtitle',p.subtitle,90)}</div>
    <h3>Interface</h3>
    <div class="host-options">${Object.entries(hosts).map(([key,name],i)=>`<button data-host="${key}" aria-pressed="${p.host===key}">${icon(['terminal','desktop','views'][i])}
      <strong>${name}</strong><small>${key==='cli'?'Cross-platform':key==='gui'?'Windows · WPF':'Windows only'}</small></button>`).join('')}</div>
    <h3>Start with a collection</h3>
    <p class="small">Replace built-in commands and keep your custom tools. Sending messages is opt-in.</p>
    <div class="presets">${presets.map(([name,...pkgs],i)=>{
      const ids=commands.filter(c=>pkgs.includes(packageOf(c))&&!sends.has(c.id));
      return `<button data-preset="${i}" aria-pressed="${ids.length===p.picked.length&&ids.every(c=>p.picked.includes(c.id))}">
        <span>${name}</span><span class="preset-count" title="Built-in commands">${ids.length}</span>
        <small>${i===4?'All offline commands':pkgs.join(' + ')||'Build from scratch'}</small></button>`;
    }).join('')}</div>
    <div class="builder-next"><a class="action" href="#/building">Read the guide</a><a class="action primary" href="#/starter/commands">Choose commands ${icon('arrow')}</a></div>`;
}
function appearance(p){
  const gui=p.host!=='cli',cli=p.host!=='gui';
  const c=colors(p);
  const font=(key,label,names)=>`<label>${label}<input list="${key}-families" data-key="${key}" name="${key}" autocomplete="off" maxlength="70" value="${esc(p[key])}">
      <datalist id="${key}-families">${names.map(f=>`<option value="${f}"></option>`).join('')}</datalist></label>`;
  const dim=key=>{const [,label,min,max]=dimensions.find(([k])=>k===key);return number(key,label,p[key],min,max)};
  const section=(name,label,summary,body,open=false)=>`<details class="customize" data-section="${name}" ${open?'open':''}>
      <summary><strong>${label}</strong><small>${summary}</small>${icon('expand')}</summary><div>${body}</div></details>`;
  return `${intro('Appearance','Choose a starting theme and adjust the details below. <a href="#/appearance">See every setting →</a>')}
    <div class="theme-strip" role="group" aria-label="Starting theme">${Object.keys(themes).map(name=>{
      const t=colors(p,name);
      return `<button data-theme-choice="${name}" aria-pressed="${p.theme===name}" title="Start with ${name}">
        <i style="background:${t.Background};color:${t.Accent}">Aa</i>${name}</button>`;
    }).join('')}</div>
    ${section('menu','Theme menu',p.enabled.length+' available',`
        <p class="small">Include the palettes you want people to switch between. The starting theme stays available.</p>
        <div class="checks">${Object.keys(themes).map(name=>`<label class="check"><input type="checkbox" data-include="${name}" ${p.enabled.includes(name)?'checked':''} ${p.theme===name?'disabled':''}>${name}</label>`).join('')}</div>`)}
    ${section('colors','Colors',p.theme,`
      <p class="small">Edit this palette only. Click a swatch or type a six-digit hex code.</p>
      <div class="color-grid">${roles.map(name=>`<div><label for="hex-${name}">${name}</label>
        <div><input type="color" data-color="${name}" aria-label="Pick ${name.toLowerCase()}" value="${c[name]}">
        <input data-hex="${name}" id="hex-${name}" aria-label="${name} hex" spellcheck="false" autocomplete="off" maxlength="7" value="${c[name]}"></div></div>`).join('')}</div>
      <p id="contrast" role="status" class="small">${contrastNote(c)}</p>
      <button class="action" data-reset-color>Reset ${p.theme} colors</button>`)}
    ${section('common','General','Motion and preferences',`
      <div class="checks">${check('motion','Animations',p.motion)}${check('preferences','Save appearance and favorites',p.preferences)}</div>
      ${input('banner','Custom banner text (optional)',p.banner,100)}
      <p class="small">Overrides the CLI title. Choose Banner as the Windows title to show it in the sidebar.</p>`)}
    ${gui?section('windows','Windows desktop','Type, icon and layout',`
      <div class="settings">${font('font','Interface font',fonts)}${font('codeFont','Output font',monospace)}</div>
      <p class="small">Select a suggestion or enter an installed family. Windows falls back to Segoe UI and Consolas.</p>
      <div class="settings">${select('mark','Window icon',marks,p.mark)}${select('brand','Sidebar title',brands,p.brand)}
        ${select('layout','Tool layout',layouts,p.layout)}${dim('radius')}</div>
      <div class="checks">${check('icons','Tool icons',p.icons)}${check('descriptions','Descriptions',p.descriptions)}
      ${check('dense','Compact rows',p.dense)}${check('details','Counts, groups and arrows',p.details)}${check('art','Header artwork',p.art)}</div>
      <div class="settings">${number('width','Window width',p.width,480,3840)}${number('height','Window height',p.height,395,2160)}
      ${dim('sidebar')}${dim('transition')}${dim('tile')}${number('columns','Maximum grid columns',p.columns,1,8)}</div>`,true):''}
    ${cli?section('terminal','Terminal','Menu, prompt and font',`
      <div class="settings">${select('mode','Menu style',modes,p.mode)}${input('prompt','Numbered prompt',p.prompt,25)}
        ${select('title','Title style',titles,p.title)}${number('terminalWidth','Maximum columns',p.terminalWidth,24,240)}</div>
      <p class="small">Numbered opens each choice as you type its digits. Ascii gives the frame straight borders. Classic uses arrow keys and the full title style. <a href="#/console/navigate-and-review-results">Menu commands →</a></p>
      <div class="checks">${check('frame','Numbered frame',p.frame)}${check('hints','Hints and previews',p.hints)}
      ${check('cliIcons','Tool icons',p.cliIcons)}${check('cliDescriptions','Descriptions',p.cliDescriptions)}
      ${check('compact','Compact menu spacing',p.compact)}</div>
      <div class="settings">${font('terminalFont','Terminal font',monospace)}${dim('terminalSize')}${dim('animation')}</div>
      <p class="small">The terminal controls its font. Copy the font setting from <code>terminal-font.json</code> into your Windows Terminal profile. <a href="#/appearance/terminal-font">Font instructions →</a></p>`,true):''}
    <div class="builder-next"><a href="#/appearance">Appearance guide</a><a href="#/starter/source" class="action">Inspect source ${icon('arrow')}</a></div>`;
}
function libraryPanel(p,commands){
  return `${intro('Command library',`Choose from ${commands.length} built-in commands. The project references only the packages you need.`)}
    <div class="filters"><input type="search" id="command-query" aria-label="Search commands" placeholder="Search names, IDs and descriptions"><button class="action" data-clear>Clear selection</button></div>
    <div class="checks">${check('flat','Place commands at the top level',p.flat)}<label class="check"><input type="checkbox" id="picked-only">Selected only</label></div>
    <div id="modules"></div>`;
}
function renderModules(p,commands,keep){
  const root=$('#modules');
  const open=[...root.querySelectorAll('details[open]')].map(d=>d.dataset.pkg);
  const q=$('#command-query').value.toLowerCase().trim(),only=$('#picked-only').checked;
  root.innerHTML=modules.map(m=>{
    const source=commands.filter(c=>packageOf(c)===m.pkg);
    const rows=source.filter(c=>(!only||p.picked.includes(c.id))&&q.split(/\s+/).every(w=>[c.id,c.name,c.description,c.group,m.title].join(' ').toLowerCase().includes(w)));
    if(!rows.length)return '';
    const selected=source.filter(c=>p.picked.includes(c.id)).length;
    const normal=source.filter(c=>!sends.has(c.id));
    const full=normal.every(c=>p.picked.includes(c.id));
    return `<details class="module" data-pkg="${m.pkg}" ${q||only||open.includes(m.pkg)||(!keep&&m.pkg==='Utilities')?'open':''}>
      <summary>${icon(m.glyph)}<strong>${m.title}</strong><small>${selected} / ${source.length}</small>${icon('expand')}</summary>
      <div class="module-top"><a href="#/${m.guide}">Aeris.${m.pkg} guide</a>
      <button data-bulk="${m.pkg}" data-remove="${full}">${full?'Remove module':source.length>normal.length?'Select offline tools':'Select module'}</button></div>
      ${rows.map(c=>`<label class="command-option"><input type="checkbox" data-command="${esc(c.id)}" ${p.picked.includes(c.id)?'checked':''}>
        <span><strong>${esc(c.name)}</strong>${sends.has(c.id)?' <em>Online · confirmation required</em>':''}<small>${esc(c.description)}</small></span><code>${esc(c.id)}</code></label>`).join('')}
    </details>`;
  }).join('')||'<p>No matching commands. Try changing your filters.</p>';
}
function newTool(p){
  let n=1;
  while(p.custom.some(t=>t.id.toLowerCase()==='custom.label'+n))n++;
  return {id:'custom.label'+n,name:n===1?'Project label':'Project label '+n,group:'My tools',icon:'◇',
    description:'Combine a name with its stage',output:'{1} · {2}',transform:'Keep',
    fields:[{label:'Project',kind:'Text',choices:''},{label:'Stage',kind:'Choice',choices:'Draft | Ready | Released'}]};
}
function editor(p){
  return `${intro('Custom tools','Build forms with reusable output formats. For calculations, service calls or a custom view, extend the generated handler in CustomTools.cs.')}
    ${p.custom.map((tool,i)=>`<details class="editor" data-tool="${i}" open>
      <summary><span>${esc(tool.name)}</span>${icon('expand')}</summary>
      <div class="settings">${input('name','Display name',tool.name)}${input('id','Command ID',tool.id,64)}
        ${input('group','Menu group',tool.group)}${input('icon','Icon or initials',tool.icon,8)}</div>
      ${input('description','Description',tool.description,180)}
      <h3>Inputs</h3>
      ${tool.fields.map((f,j)=>`<div class="field-row" data-field="${j}">
        <code>{${j+1}}</code>${input('label','Prompt',f.label,64)}${select('kind','Type',types,f.kind)}
        <button class="square" data-remove-field aria-label="Remove input ${j+1}" ${tool.fields.length===1?'disabled':''}>×</button>
        ${f.kind==='Choice'?input('choices','Options separated by |',f.choices,240):''}</div>`).join('')}
      <button class="action" data-add-field ${tool.fields.length>=12?'disabled':''}>+ Add input</button>
      <div class="settings">${input('output','Output format',tool.output,500)}${select('transform','Format result',['Keep','Trim','Uppercase','Lowercase'],tool.transform)}</div>
      <p class="small">Use {1} for the first answer, {2} for the second and so on. Inputs are renumbered after removal. A file field returns its path.</p>
      <button data-remove-tool>Remove command</button></details>`).join('')}
    <div class="actions"><button class="action" data-add-tool ${p.custom.length>=60?'disabled':''}>+ Add custom command</button>
    <a href="#/services">Connect a service →</a></div>`;
}

export function showStarter({release,commands,part}){
  const tab=Object.hasOwn(tabs,part)?part:'setup';
  const p=state??=fresh(commands);
  const version=release.version;
  const main=$('#main');
  main.innerHTML=`<div class="studio">
    <header class="studio-header">
      <div><a class="studio-version" href="#/downloads">AERIS <span>/</span> v${esc(version)}</a><h1>Project builder</h1></div>
      <div class="controls"><a href="#/building">How it works</a>
        <button class="action" id="import">${icon('upload')} Import settings</button><input hidden id="config" type="file" accept=".json,application/json">
        <button class="action primary" id="download">${icon('download')} Download ZIP</button>
      </div>
    </header>
    <nav class="editor-tabs" aria-label="Builder steps">${Object.entries(tabs).map(([key,label])=>`<a href="${slug(key)}" ${key===tab?'aria-current="step"':''}>${label}</a>`).join('')}</nav>
    <nav class="compact-steps" aria-label="Builder steps">
      <label><select aria-label="Builder step">${Object.entries(tabs).map(([key,label],i)=>`<option value="${slug(key)}" ${key===tab?'selected':''}>${i+1}. ${label}</option>`).join('')}</select>${icon('expand')}</label>
      ${tab==='source'?'':`<button aria-controls="project-preview" aria-expanded="false">${icon('terminal')} Preview</button>`}
    </nav>
    <div id="builder-message" role="status"></div>
    <div class="editor-body ${tab==='source'?'show-source':''}">
      <section class="edit" id="builder"></section>
      <aside class="project-summary" id="project-preview">
        <div id="mock-preview"></div>
        <div id="project-info"></div>
        <p class="small">Your choices stay in this tab until you refresh it. Keep <code>aeris.json</code> from the ZIP to import your settings later.</p>
      </aside>
    </div></div>`;
  const panel=$('#builder');
  const steps=$('.compact-steps'),toggle=steps.querySelector('button');
  steps.querySelector('select').onchange=e=>{location.hash=e.target.value};
  if(toggle)toggle.onclick=()=>{
    const visible=$('.editor-body').classList.toggle('preview-open');
    toggle.setAttribute('aria-expanded',String(visible));
    toggle.innerHTML=visible?icon('arrow')+' Edit':icon('terminal')+' Preview';
    steps.scrollIntoView({block:'start'});
  };
  const update=()=>{
    const problem=panel.querySelector('[aria-invalid=true]')?'Complete the hex color or reset this palette.':validate(p,commands);
    $('#builder-message').textContent=problem;
    $('#download').disabled=!!problem;
    const count=p.picked.length+p.custom.length;
    const packages=selectedModules(p,commands).map(m=>m.pkg);
    const names=[p.host==='cli'?'ConsoleKit':'Desktop',...packages];
    if(tab!=='source')preview($('#mock-preview'),p,commands);
    $('#project-info').innerHTML=`<div class="project-stats"><strong>${count} ${count===1?'command':'commands'}</strong>
      <span>${p.host==='cli'?'Cross-platform':'Windows · WPF'}</span></div>
      <details><summary>${names.length} direct package references · v${esc(version)}</summary>
      ${names.map(n=>`<a href="#/downloads/Aeris.${n}">Aeris.${n}</a>`).join('')}</details>
      ${p.picked.some(id=>sends.has(id))?'<p class="small">Messaging commands need local configuration and ask before sending. Keep credentials out of the project.</p>':''}`;
    if(tab==='source'&&!problem){
      inspector($('.inspector'),createFiles(p,commands,version));
    }
  };
  function draw(){
    const sections=[...panel.querySelectorAll('[data-section]')];
    const expanded=sections.filter(d=>d.open).map(d=>d.dataset.section);
    const before=panel.querySelector('#command-query')?.value||'';
    const pickedOnly=panel.querySelector('#picked-only')?.checked;
    if(tab==='source'){
      const problem=validate(p,commands);
      panel.innerHTML=intro('Generated source',problem?'Fix the issue above to generate the project.':'These are the files in your ZIP. Change your settings in the other tabs to regenerate them.')+
      (problem?'':`<div class="inspector"></div><h3>Run your project</h3>
        <p>Extract the ZIP into a new directory and open a terminal there. Use the .NET 10 SDK${p.host==='cli'?'':' on Windows with the Desktop Runtime'}. ${p.host==='both'?'The second command opens the GUI.':''}</p>
        ${snippet(p.host==='both'?'dotnet run\ndotnet run -- --gui':'dotnet run')}
        <p>Run the checks in the <a href="#/publishing">publishing guide</a> before sharing the app.</p>`);
    }else panel.innerHTML=({setup,commands:libraryPanel,custom:editor,appearance})[tab](p,commands);
    if(sections.length)panel.querySelectorAll('[data-section]').forEach(d=>d.open=expanded.includes(d.dataset.section));
    if(tab==='commands'){
      $('#command-query').value=before;
      $('#picked-only').checked=!!pickedOnly;
      renderModules(p,commands,false);
    }
    update();
  }
  panel.oninput=e=>{
    const el=e.target;
    if(el.id==='command-query'||el.id==='picked-only'){renderModules(p,commands,true);return}
    if(el.dataset.command){
      const id=el.dataset.command;
      p.picked=el.checked?[...p.picked,id]:p.picked.filter(t=>t!==id);
      const row=el.closest('.module');
      const list=commands.filter(c=>packageOf(c)===row.dataset.pkg);
      const full=list.filter(c=>!sends.has(c.id)).every(c=>p.picked.includes(c.id));
      row.querySelector('summary small').textContent=list.filter(c=>p.picked.includes(c.id)).length+' / '+list.length;
      const toggle=row.querySelector('[data-bulk]');
      toggle.dataset.remove=String(full);
      toggle.textContent=full?'Remove module':list.some(c=>sends.has(c.id))?'Select offline tools':'Select module';
      if($('#picked-only').checked&&!el.checked)renderModules(p,commands,true);
      update();return;
    }
    if(el.dataset.include){
      const name=el.dataset.include;
      p.enabled=el.checked?[...p.enabled,name]:p.enabled.filter(t=>t!==name);
      p.themeChosen=true;
      el.closest('details').querySelector('summary small').textContent=p.enabled.length+' available';
      update();return;
    }
    const role=el.dataset.color||el.dataset.hex;
    if(role){
      const value=(el.value.startsWith('#')?'':'#')+el.value;
      const hex=panel.querySelector('[data-hex="'+role+'"]');
      hex.setAttribute('aria-invalid',String(!isHex(value)));
      if(isHex(value)){
        if(el!==hex)hex.value=value;
        panel.querySelector('[data-color="'+role+'"]').value=value;
        p.themeChosen=true;
        (p.colors[p.theme]??={})[role]=value;
        const c=colors(p);
        const swatch=panel.querySelector('[data-theme-choice="'+p.theme+'"] i');
        swatch.style.color=c.Accent;swatch.style.background=c.Background;
        $('#contrast').textContent=contrastNote(c);
      }
      update();return;
    }
    const key=el.dataset.key;
    if(!key)return;
    const parent=el.closest('[data-tool]'),field=el.closest('[data-field]');
    const item=parent?p.custom[+parent.dataset.tool]:p;
    const obj=field?item.fields[+field.dataset.field]:item;
    obj[key]=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;
    if(parent&&key==='name')parent.querySelector('summary span').textContent=el.value;
    if(key==='kind'){
      if(obj.kind==='Choice'&&!obj.choices)obj.choices='Yes | No';
      draw();return;
    }
    if(el.closest('[data-section=windows]'))$('#mock-preview').dataset.mode='gui';
    if(el.closest('[data-section=terminal]'))$('#mock-preview').dataset.mode='cli';
    update();
  };
  panel.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn||tab==='source')return;
    const d=btn.dataset;
    if(d.host){
      if(!p.themeChosen)p.theme=d.host==='cli'?'Ink':'Paper';
      p.host=d.host;
    }else if(d.preset!=null){
      const pkgs=presets[+d.preset].slice(1);
      p.picked=commands.filter(c=>pkgs.includes(packageOf(c))&&!sends.has(c.id)).map(c=>c.id);
    }else if(d.themeChoice){
      p.theme=d.themeChoice;
      p.themeChosen=true;
      if(!p.enabled.includes(p.theme))p.enabled.push(p.theme);
    }else if('resetColor' in d)delete p.colors[p.theme];
    else if(d.bulk||'clear' in d){
      const source=commands.filter(c=>packageOf(c)===d.bulk&&!sends.has(c.id)).map(c=>c.id);
      p.picked='clear' in d?[]:d.remove==='true'?p.picked.filter(id=>!commands.some(c=>c.id===id&&packageOf(c)===d.bulk)):[...new Set([...p.picked,...source])];
      renderModules(p,commands,true);update();return;
    }else if('addTool' in d)p.custom.push(newTool(p));
    else if(btn.closest('[data-tool]')){
      const i=+btn.closest('[data-tool]').dataset.tool;
      if('removeTool' in d)p.custom.splice(i,1);
      else if('addField' in d)p.custom[i].fields.push({label:'Value',kind:'Text',choices:''});
      else if('removeField' in d)p.custom[i].fields.splice(+btn.closest('[data-field]').dataset.field,1);
    }
    draw();
    if('addTool' in d)panel.querySelectorAll('.editor input[data-key=name]')[p.custom.length-1].focus();
  };
  $('#download').onclick=()=>download({name:p.name,files:createFiles(p,commands,version)},version);
  $('#import').onclick=()=>$('#config').click();
  $('#config').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      if(file.size>1024*1024)throw Error('Choose a settings file under 1 MB.');
      const imported=importProject(await file.text(),commands);
      if(!panel.isConnected)return;
      Object.assign(p,imported);draw();
      $('#builder-message').textContent='Loaded project settings for '+p.name+'.';
    }catch(err){
      if(panel.isConnected)$('#builder-message').textContent=err instanceof SyntaxError?'Choose the aeris.json file from a project ZIP.':err.message;
    }
    e.target.value='';
  };
  draw();
}

export function addToProject(commands,id){
  const p=state??=fresh(commands);
  if(commands.some(c=>c.id===id)&&!p.picked.includes(id))p.picked.push(id);
  location.hash='#/starter/commands';
}
