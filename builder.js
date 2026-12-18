import {$,esc,icon,snippet} from './ui.js';
import {fresh,validate,createFiles,importProject,themes,titles,layouts,hosts,modules,types,presets,packageOf,selectedModules,sends} from './builder-model.js';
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
  return `${intro('Project settings','Choose where your tools will run. You can change these settings at any time.')}
    <div class="settings">${input('name','Project name',p.name,36)}${input('subtitle','Subtitle',p.subtitle,90)}</div>
    <h3>Interface</h3>
    <div class="host-options">${Object.entries(hosts).map(([key,name],i)=>`<button data-host="${key}" aria-pressed="${p.host===key}">${icon(['terminal','desktop','views'][i])}
      <strong>${name}</strong><small>${key==='cli'?'Cross-platform':key==='gui'?'Windows · WPF':'Windows · two modes'}</small></button>`).join('')}</div>
    <h3>Start with a collection</h3>
    <p class="small">A collection replaces your built-in selection. Your custom tools stay in the project. Message sending is always opt-in.</p>
    <div class="presets">${presets.map(([name,...pkgs],i)=>{
      const ids=commands.filter(c=>pkgs.includes(packageOf(c))&&!sends.has(c.id));
      return `<button data-preset="${i}" aria-pressed="${ids.length===p.picked.length&&ids.every(c=>p.picked.includes(c.id))}"><span>${name}</span><small>${i===4?'All offline commands':pkgs.join(' + ')||'Build from scratch'}</small></button>`;
    }).join('')}</div>
    <div class="builder-next"><a class="action" href="#/building">Read the guide</a><a class="action primary" href="#/starter/commands">Choose commands ${icon('arrow')}</a></div>`;
}
function appearance(p){
  const gui=p.host!=='cli',cli=p.host!=='gui';
  return `${intro('Appearance','Use a built-in palette or choose a custom accent. The preview shows a simplified version of your menu.')}
    <div class="palettes">${Object.entries(themes).map(([name,[accent,bg]])=>`<button data-theme-choice="${name}" aria-pressed="${p.theme===name}">
     <i style="background:${bg};color:${accent}">Aa</i>${name}</button>`).join('')}</div>
    <div class="accent-row"><label>Accent <input aria-label="Accent color" type="color" data-key="accent" value="${p.accent||themes[p.theme][0]}"></label>
    <code id="accent-value">${p.accent||themes[p.theme][0]}</code><button data-reset-color>Use theme color</button></div>
    <div class="checks">${check('motion','Animations',p.motion)}${check('icons','Icons',p.icons)}${check('descriptions','Descriptions',p.descriptions)}
      ${check('preferences','Remember theme and favorites',p.preferences)}</div>
    ${gui?`<h3>Windows desktop</h3><div class="settings">${select('layout','Tool layout',layouts,p.layout)}
      ${number('columns','Maximum grid columns',p.columns,1,8)}
      ${number('width','Window width',p.width,480,3840)}${number('height','Window height',p.height,395,2160)}</div>`:''}
    ${cli?`<h3>Terminal</h3><div class="settings">${select('title','Title style',titles,p.title)}${number('terminalWidth','Maximum columns',p.terminalWidth,24,240)}</div>
      ${check('compact','Compact rows and single-line title',p.compact)}`:''}
    <div class="builder-next"><a href="#/starter/source" class="action">Inspect source ${icon('arrow')}</a></div>`;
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
    <div class="studio-header"><h1>Project builder</h1>
      <div class="controls"><a href="#/building">How it works</a>
        <button class="action" id="import">Import settings</button><input hidden id="config" type="file" accept=".json,application/json">
        <button class="action primary" id="download">${icon('download')} Download ZIP</button>
      </div>
    </div>
    <nav class="editor-tabs" aria-label="Builder steps">${Object.entries(tabs).map(([key,label])=>`<a href="${slug(key)}" ${key===tab?'aria-current="step"':''}>${label}</a>`).join('')}</nav>
    <div id="builder-message" role="status"></div>
    <div class="editor-body ${tab==='source'?'show-source':''}">
      <section class="edit" id="builder"></section>
      <aside class="project-summary">
        <div id="mock-preview"></div>
        <div id="project-info"></div>
        <p class="small">Your choices stay in this tab until you refresh it. Keep <code>aeris.json</code> from the ZIP to import your settings later.</p>
      </aside>
    </div></div>`;
  const panel=$('#builder');
  const update=()=>{
    const problem=validate(p,commands);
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
    if(key==='accent')$('#accent-value').textContent=p.accent;
    update();
  };
  panel.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn||tab==='source')return;
    const d=btn.dataset;
    if(d.host){
      if(p.host==='cli'&&d.host!=='cli'&&p.theme==='Forge'&&!p.accent)p.theme='Paper';
      if(p.host!=='cli'&&d.host==='cli'&&p.theme==='Paper'&&!p.accent)p.theme='Forge';
      p.host=d.host;
    }else if(d.preset!=null){
      const pkgs=presets[+d.preset].slice(1);
      p.picked=commands.filter(c=>pkgs.includes(packageOf(c))&&!sends.has(c.id)).map(c=>c.id);
    }else if(d.themeChoice){p.theme=d.themeChoice;p.accent=''}
    else if('resetColor' in d)p.accent='';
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
