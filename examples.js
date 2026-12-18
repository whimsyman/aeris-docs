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
function inspector(target,files){
  const paths=Object.keys(files);
  let active=paths.indexOf(target.dataset.file);
  if(active===-1) active=paths.findIndex(p=>p.endsWith('Program.cs'));
  const open=i=>{
    const name=paths[i];
    target.dataset.file=name;
    target.querySelector('select').value=String(i);
    const lang=name.endsWith('.cs')?'csharp':name.endsWith('.ps1')?'powershell':name.endsWith('.md')?'text':'xml';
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
export function showExamples({part,release,intro,footer}){
  const key=Object.hasOwn(samples,part)?part:'cli';
  const current=samples[key];
  $('#main').innerHTML=`<div class="wide">
    ${intro('Getting started','Example projects','Explore complete C# projects from the guides. Each ZIP includes its project files, source code and NuGet configuration for AERIS '+release.version+'.')}
    <nav class="example-tabs" aria-label="Select an example">${Object.entries(samples).map(([id,p])=>
      `<a href="#/examples/${id}" ${id===key?'aria-current="page"':''}>${p.label}</a>`).join('')}</nav>
    <div class="tabs"><h2>${current.name}</h2>${downloadButton(key)}</div>
    <p>${current.description} <a href="#/${key}">Follow the walkthrough →</a></p>
    <div class="inspector"></div>
    <h2>Run ${current.name}</h2>
    <p>Extract the ZIP into an empty folder. ${key==='cli'?'Use the .NET 10 SDK on Windows, macOS or Linux.':'Use Windows with the .NET 10 SDK and Desktop Runtime.'} Open a terminal in the extracted folder. The first run restores packages from the AERIS feed.</p>
    ${snippet(current.run)}
    <p>Prefer a smaller project? <a href="#/starter">Choose your own settings</a> or <a download href="./${esc(release.starter)}">download Orbit</a> for a single project with both interfaces.</p>
    ${footer()}</div>`;
  inspector($('.inspector'),materialize(current.files,release.version));
}

function createFiles(p,version){
  const desktop=p.host!=='cli',dual=p.host==='both';
  const packages=[desktop?'Desktop':'ConsoleKit'];
  if(p.workbench) packages.push('Workbench');
  if(p.units) packages.push('Conversions');
  const xml=`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>${p.host==='gui'?'WinExe':'Exe'}</OutputType>
    <TargetFramework>net10.0${desktop?'-windows':''}</TargetFramework>${desktop?'\n    <UseWPF>true</UseWPF>':''}${dual?'\n    <DisableWinExeOutputInference>true</DisableWinExeOutputInference>':''}
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
${packages.map(name=>`    <PackageReference Include="Aeris.${name}" Version="${version}" />`).join('\n')}
  </ItemGroup>
</Project>`;
  const program=`${packages.filter(n=>n!=='Desktop').concat(desktop?['ConsoleKit','Desktop']:[]).map(n=>'using Aeris.'+n+';').join('\n')}

var app = new ConsoleApp("${p.name}") { Subtitle = "Personal tools" };
app.Themes.Remove(ConsoleTheme.${p.theme});
app.Themes.Insert(0, ConsoleTheme.${p.theme});${p.host!=='gui'?'\napp.Display.TitleStyle = TitleStyle.'+p.title+';':''}
app.Display.Animate = ${!!p.motion};

app.Menu.Group("Notes", "Writing helpers", group => group
    .Tool("notes.trim", "Trim text", "Remove surrounding spaces", ctx =>
    {
        var line = ctx.Ask("Text");
        ctx.Write(line.Trim());
    })
    .Tool("notes.length", "Length", "Count UTF-16 code units", ctx =>
    {
        var line = ctx.Ask("Text");
        ctx.Write(line.Length.ToString());
    }));
${p.workbench?'app.Menu.Add(new WorkbenchTools());\n':''}${p.units?'app.Menu.Add(new ConversionTools());\n':''}
${desktop?`var window = new DesktopOptions
{
    Layout = LibraryLayout.${p.layout},
    Animate = ${!!p.motion}
};
${dual?'return await app.RunWithDesktopAsync(args, window);':'return app.RunDesktop(window);'}`:'return await app.RunAsync(args);'}`;
  return {'Program.cs':program,[p.name+'.csproj']:xml,'NuGet.Config':sharedProject['NuGet.Config']};
}

export function showStarter({release,intro,footer}){
  const choose=(label,key,opts)=>`<label>${label}<select name="${key}">${opts.map(o=>`<option>${o}</option>`).join('')}</select></label>`;
  $('#main').innerHTML=`<div class="wide">
    ${intro('Getting started','Starter builder','Choose an interface and a theme. Preview the resulting project, then download the same files as a ZIP. All choices stay in your browser.')}
    <form id="builder">
      <div class="settings">
        <label>Project name<input name="name" value="FieldKit" required maxlength="36" pattern="[a-zA-Z][a-zA-Z0-9]{0,35}" aria-describedby="naming"></label>
        <label>Interface<select name="host"><option value="cli">CLI</option><option value="gui">Windows GUI</option><option value="both">CLI + GUI</option></select></label>
        ${choose('Palette','theme',['Forge','Aurora','Grove','Paper','Ember','Iris'])}
        ${choose('Terminal title','title',['Extruded','Outline','Ascii','Block','Compact'])}
        ${choose('Desktop view','layout',['Grid','List'])}
      </div>
      <p id="naming" class="small">Use letters and digits, beginning with a letter. The name becomes the project filename and window title.</p>
      <fieldset><legend>Options</legend>
        <label><input type="checkbox" name="workbench">Text, tables and colors</label>
        <label><input type="checkbox" name="units">Unit conversions</label>
        <label><input type="checkbox" name="motion" checked>Animations</label>
      </fieldset>
      <div class="actions"><button class="action primary" type="submit">${icon('download')} Download ZIP</button><span id="target" class="small" aria-live="polite"></span></div>
    </form>
    <div class="inspector"></div>
    <h2>Run your project</h2><div id="run-directions"></div>
    <p>To add a third command to Notes, continue the chain after <code>notes.length</code>. Give it a unique ID and call <code>ctx.Write</code> with your result. See <a href="#/menus">menus and commands</a> and <a href="#/prompts">prompts and forms</a>.</p>
    ${footer()}</div>`;
  const form=$('#builder'), name=form.elements.namedItem('name');
  let project;
  function preview(){
    const params=Object.fromEntries(new FormData(form));
    form.elements.title.parentElement.hidden=params.host==='gui';
    form.elements.layout.parentElement.hidden=params.host==='cli';
    name.setCustomValidity(/^(con|prn|aux|nul|com[1-9]|lpt[1-9]|aeris)$/i.test(params.name)?'Choose another project name.':'');
    const invalid=!form.checkValidity();
    $('#builder button').disabled=invalid;
    $('#target').textContent=invalid?'Choose a valid project name.':params.name+' · AERIS '+release.version+(params.host==='cli'?' · Cross-platform':' · Windows only');
    $('.inspector').hidden=invalid;
    if(!invalid){
      project={name:params.name,files:createFiles(params,release.version)};
      inspector($('.inspector'),project.files);
    }
    $('#run-directions').innerHTML=`<p>Extract into a new directory. Use ${params.host==='cli'?'the .NET 10 SDK on Windows, macOS or Linux':'Windows with the .NET 10 SDK and Desktop Runtime'}. From that directory run ${params.host==='both'?'the first command for the CLI or the second for the desktop':'the command below'}.</p>`+
      snippet(params.host==='both'?'dotnet run\ndotnet run -- --gui':'dotnet run');
  }
  form.oninput=preview;
  form.onsubmit=e=>{e.preventDefault();if(form.checkValidity())download(project,release.version)};
  preview();
}
