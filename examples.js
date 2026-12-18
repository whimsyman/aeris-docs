import {$,esc,icon,snippet} from './ui.js';
import {printDeskProject} from './guides/cli.js';
import gui,{copyDeskProject} from './guides/gui.js';
import {sharedProject} from './guides/projects.js';
import {download} from './zip.js';

const samples={
  cli:{name:'PrintDesk',label:'CLI',description:'Estimate a print run and make labels. Try the keyboard menu, then run the same commands in a script.',files:printDeskProject,run:'dotnet run -- --list\ndotnet run'},
  gui:{name:'CopyDesk',label:'Windows GUI',description:'Build a writing toolkit with validated forms, a custom WPF view and a cancellable background task. Use the included tides.md file to try the draft tools.',files:{...copyDeskProject,'tides.md':gui[0].sections.flatMap(s=>s.blocks).find(b=>b.label==='tides.md').code},run:'dotnet run'},
  shared:{name:'Cue',label:'CLI + GUI',description:'Schedule sessions and make badges. A shared class library supplies commands to two separate apps.',files:sharedProject,run:'dotnet run --project Cue.Cli -- --list\ndotnet run --project Cue.Gui'}
};
export const sampleKey=slug=>({
  cli:'cli','cli-layout':'cli','cli-scripting':'cli',
  gui:'gui','gui-layout':'gui','gui-tasks':'gui',
  shared:'shared',publishing:'shared'
})[slug];
export const sampleLink=key=>`<a class="download-link" href="#/examples/${key}">${icon('code')} View ${samples[key].name} files</a>`;
export const downloadButton=key=>`<button class="action" data-download="${key}">${icon('download')} ${samples[key].name}.zip</button>`;
const materialize=(files,version)=>Object.fromEntries(Object.entries(files).map(([path,body])=>[path,body.replaceAll('{{version}}',version)]));
export function inspector(target,files){
  const paths=Object.keys(files);
  let active=paths.indexOf(target.dataset.file);
  if(active===-1) active=paths.findIndex(p=>p.endsWith('Program.cs'));
  const open=i=>{
    const name=paths[i];
    target.dataset.file=name;
    target.querySelector('select').value=String(i);
    const lang=name.endsWith('.cs')?'csharp':name.endsWith('.ps1')?'powershell':/\.(md|json)$/.test(name)?'text':'xml';
    target.querySelectorAll('button[data-file]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.file===name));
    target.querySelector('.source').innerHTML=snippet(files[name],name,lang);
  };
  target.innerHTML=`<select aria-label="Project file" class="file-select">${paths.map((p,i)=>
    `<option value="${i}">${esc(p)}</option>`).join('')}</select>
    <div class="filelist" role="group" aria-label="Project files">${paths.map((p,i)=>
    `<button data-file="${esc(p)}" data-index="${i}">${esc(p)}</button>`).join('')}</div><div class="source"></div>`;
  target.querySelector('select').onchange=e=>open(Number(e.target.value));
  target.querySelector('.filelist').onclick=e=>{
    const file=e.target.closest('button');
    if(file) open(Number(file.dataset.index));
  };
  open(Math.max(active,0));
}

export function initExamples(version){
  $('#main').addEventListener('click',e=>{
    const id=e.target.closest('[data-download]')?.dataset.download;
    if(id && samples[id]){
      const {name,files}=samples[id];
      download({name,files:materialize(files,version)},version);
    }
  });
}
export function showExamples({part,release,intro,contents}){
  const key=Object.hasOwn(samples,part)?part:'cli';
  const current=samples[key];
  $('#main').innerHTML=`<div class="article"><div class="wide">
    ${intro('Getting started','Example projects','Explore complete C# projects from the guides. Each ZIP includes its project files, source code and NuGet configuration for AERIS '+release.version+'.')}
    <nav class="example-tabs" aria-label="Select an example">${Object.entries(samples).map(([id,p])=>
      `<a href="#/examples/${id}" ${id===key?'aria-current="page"':''}>${p.label}</a>`).join('')}</nav>
    <div class="tabs" id="files"><h2>${current.name}</h2>${downloadButton(key)}</div>
    <p>${current.description} <a href="#/${key}">Follow the walkthrough →</a></p>
    <div class="inspector"></div>
    <h2 id="run">Run ${current.name}</h2>
    <p>Extract the ZIP into an empty folder. ${key==='cli'?'Use the .NET 10 SDK on Windows, macOS or Linux.':'Use Windows with the .NET 10 SDK and Desktop Runtime.'} Open a terminal in the extracted folder. The first run restores packages from the AERIS feed.</p>
    ${snippet(current.run)}
    <p>Prefer a smaller project? <a href="#/starter">Build a custom project</a> or <a download href="./${esc(release.starter)}">download Orbit</a> for a single project with both interfaces.</p>
    </div>${contents('examples/'+key,[['files',current.name+' files'],['run','Run '+current.name]])}</div>`;
  inspector($('.inspector'),materialize(current.files,release.version));
}
