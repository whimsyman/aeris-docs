import {defaults,validateAppearance,themeCode,themes,migrate} from './appearance-model.js';
import { sharedProject } from './guides/projects.js';

export const modules = [
  ['Utilities','UtilityTools','Essentials','Text, JSON, checksums and generators','utilities','tools'],
  ['Workbench','WorkbenchTools','Workbench','Lists, tables, case, encoding and colors','pipelines','text'],
  ['Conversions','ConversionTools','Conversions','Measurements, units and number bases','conversions','arrows'],
  ['Data','DataTools','Data analysis','CSV queries, statistics and JSON pointers','data','grid'],
  ['Files','FileTools','Files','Read, inspect, compare and search local files','files','book'],
  ['Planning','PlanningTools','Planning','Workdays, time zones and appointments','planning','list'],
  ['Discord','DiscordTools','Discord','Webhooks, IDs, links and timestamps','discord','chat'],
  ['Telegram','TelegramTools','Telegram','Bot notices, message links and formatting','telegram','chat']
].map(([pkg,type,title,description,guide,glyph])=>({pkg,type,title,description,guide,glyph}));
export const titles=['Extruded','Outline','Ascii','Block','Compact'];
export const types=['Text','Integer','Multiline','Choice','File'];
export const layouts=['Grid','List'];
export const hosts={cli:'CLI',gui:'Windows GUI',both:'CLI + GUI'};
export const presets=[
  ['Everyday','Utilities','Planning'],
  ['Data desk','Data','Files'],
  ['Writing','Workbench'],
  ['Messaging','Discord','Telegram'],
  ['Full toolkit',...modules.map(m=>m.pkg)],
  ['Empty']
];
export const sends=new Set(['telegram.notify','discord.message','discord.embed']);
export function packageOf(c){
  const id=c.id.split('.')[0];
  if(['uuid','number','time','sha256','json.check','json.format','text.stats'].includes(c.id))return 'Utilities';
  if(['case','lines','url','html','base64','csv','json','tsv','color'].includes(id))return 'Workbench';
  return ({convert:'Conversions',plan:'Planning',file:'Files',data:'Data',discord:'Discord',telegram:'Telegram'})[id];
}

export function fresh(commands){
  return {
    schema:2,name:'FieldKit',subtitle:'Personal tools',host:'cli',...defaults(),
    title:'Extruded',layout:'List',motion:true,icons:true,descriptions:true,preferences:true,
    width:1040,height:720,columns:3,terminalWidth:108,compact:false,flat:false,
    picked:commands.filter(c=>['Utilities','Planning'].includes(packageOf(c))).map(c=>c.id),custom:[]
  };
}

const short=(v,n=80)=>typeof v==='string' && v.length<=n && !/[\x00-\x1f\x7f]/.test(v);
const required=(v,n)=>short(v,n)&&v.trim().length>0;
const list=v=>v.split('|').map(x=>x.trim());
function validTool(tool){
  if(!tool||!required(tool.id,64)||!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(tool.id))return 'Give each custom command an ID starting with a letter or digit. Use letters, numbers, dots, underscores or hyphens.';
  if(!required(tool.name,48)||!required(tool.group,48))return 'Give your command a display name and a group.';
  if(!short(tool.description,180)||!short(tool.icon,8))return 'Shorten the description or icon.';
  if(!Array.isArray(tool.fields)||!tool.fields.length||tool.fields.length>12)return 'Use 1 to 12 input fields per command.';
  for(const f of tool.fields){
    if(!f||!types.includes(f.kind)||!required(f.label,64)||!short(f.choices,240))return 'Give each input a valid label and field type.';
    if(f.kind==='Choice'){
      const values=list(f.choices);
      if(values.length<2||values.some(v=>!v)||values.length!==new Set(values).size)return 'Separate two or more unique, nonempty choices with |.';
    }
  }
  if(!required(tool.output,500))return 'Enter an output format such as {1} – {2}.';
  const refs=[...tool.output.matchAll(/\{(\d+)\}/g)];
  if(!refs.length || refs.some(m=>Number(m[1])<1||Number(m[1])>tool.fields.length||m[1].startsWith('0')))
    return 'Use an existing input number in braces, starting with {1}.';
  if(!['Keep','Uppercase','Lowercase','Trim'].includes(tool.transform))return 'Choose a result format.';
}
export function validate(p,commands){
  if(!p||p.schema!==2)return 'Use aeris.json from a project created with this builder.';
  if(!short(p.name,36)||!/^[A-Za-z][A-Za-z0-9]{0,35}$/.test(p.name)||/^(con|prn|aux|nul|com[1-9]|lpt[1-9]|aeris|system|mscorlib|windowsbase|presentationcore|presentationframework)$/i.test(p.name))
    return 'Use a project name with 1–36 letters or digits, starting with a letter. Avoid reserved names.';
  if(!short(p.subtitle,90))return 'Use a subtitle up to 90 characters.';
  if(!Object.keys(hosts).includes(p.host)||!Object.keys(themes).includes(p.theme)||!titles.includes(p.title)||!layouts.includes(p.layout))return 'Choose a supported interface, theme and layout.';
  const problem=validateAppearance(p);
  if(problem)return problem;
  for(const key of ['motion','icons','descriptions','preferences','compact','flat'])if(typeof p[key]!=='boolean')return 'Invalid switch in project settings.';
  for(const [key,min,max] of [['width',480,3840],['height',395,2160],['columns',1,8],['terminalWidth',24,240]]){
    if(!Number.isInteger(p[key])||p[key]<min||p[key]>max)return `Set ${key==='terminalWidth'?'terminal width':key} between ${min} and ${max}.`;
  }
  if(!Array.isArray(p.picked)||p.picked.some(id=>!commands.some(c=>c.id===id&&packageOf(c)))||new Set(p.picked).size!==p.picked.length)return 'Unknown or repeated command in this project.';
  if(!Array.isArray(p.custom)||p.custom.length>60)return 'Add at most 60 custom commands per project.';
  const reserved=new Set(commands.map(c=>c.id.toLowerCase()));
  const groups=new Set(['home',...commands.filter(c=>!p.flat&&p.picked.includes(c.id)).map(c=>c.group.toLowerCase())]);
  for(const tool of p.custom){
    const error=validTool(tool);
    if(error)return error;
    if(groups.has(tool.group.trim().toLowerCase()))return 'Choose a custom group name distinct from Home and the selected module groups.';
    if(reserved.has(tool.id.toLowerCase()))return 'Choose a unique command ID. Built-in IDs are reserved.';
    reserved.add(tool.id.toLowerCase());
  }
  if(!p.picked.length&&!p.custom.length)return 'Select a built-in command or create a custom tool to download this project.';
  return '';
}

// Copy only the supported settings. Imported JSON is data, never executable code.
export function importProject(raw,commands){
  const parsed=migrate(JSON.parse(raw));
  const error=validate(parsed,commands);
  if(error)throw Error(error);
  const output=fresh(commands);
  for(const key of Object.keys(output))output[key]=parsed[key];
  output.custom=parsed.custom.map(({name,id,description,group,icon,output,transform,fields})=>({
    name,id,description,group,icon,output,transform,fields:fields.map(({kind,label,choices})=>({kind,label,choices}))
  }));
  return output;
}

export function selectedModules(p,commands){
  return modules.map(m=>({...m,commands:commands.filter(c=>packageOf(c)===m.pkg&&p.picked.includes(c.id))})).filter(m=>m.commands.length);
}
export function menuItems(p,commands){
  const items=selectedModules(p,commands).flatMap(m=>m.commands);
  return [...items.map(c=>({...c,group:p.flat?'Home':c.group})),...[...new Set(p.custom.map(c=>c.group))].flatMap(g=>p.custom.filter(c=>c.group===g))];
}

// Emit ordinary C# string literals. Escape every non-ASCII UTF-16 unit as well
// as quotes and backslashes so source cannot gain extra lines or directives.
const literal=s=>JSON.stringify(s).replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
function customCommand(t){
  const form=t.fields.map((f,i)=>{
    const args=[String(i+1),f.label,...(f.kind==='Choice'?list(f.choices):[])];
    return '                    .'+f.kind+'('+args.map(literal).join(', ')+')';
  }).join('\n');
  const result=t.output.split(/(\{\d+\})/).filter(Boolean).map(s=>
    /^\{\d+\}$/.test(s)?'answers['+literal(s.slice(1,-1))+']':literal(s)).join(' + ');
  const end={Keep:'',Uppercase:'.ToUpperInvariant()',Lowercase:'.ToLowerInvariant()',Trim:'.Trim()'}[t.transform];
  return `            group.Tool(${literal(t.id)}, ${literal(t.name)}, ${literal(t.description)}, ctx =>
            {
                var answers = ctx.Form(new ToolForm(${literal(t.name)})
${form});
                var result = ${result};
                ctx.Write(result${end});
            }, icon: ${literal(t.icon)});`;
}
function customModule(p){
  const groups=[...new Set(p.custom.map(t=>t.group))];
  return `using Aeris.Core;

public sealed class CustomTools : IToolModule
{
    public void Register(ToolMenu menu)
    {
        // Put additional commands here. Both interfaces use the same handlers.
${groups.map(g=>`        menu.Group(${literal(g)}, "Custom commands", group =>
        {
${p.custom.filter(t=>t.group===g).map(customCommand).join('\n')}
        });`).join('\n')}
    }
}
`;
}
export function createFiles(p,commands,version){
  const problem=validate(p,commands);
  if(problem)throw Error(problem);
  const desktop=p.host!=='cli',dual=p.host==='both',cli=p.host!=='gui';
  const included=selectedModules(p,commands);
  const packages=[desktop?'Desktop':'ConsoleKit',...included.map(m=>m.pkg)];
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
</Project>
`;
  const imports=['Core','ConsoleKit',...packages.filter(n=>n!=='ConsoleKit')];
  const program=`${imports.map(n=>'using Aeris.'+n+';').join('\n')}

var app = new ConsoleApp(${literal(p.name)}) { Subtitle = ${literal(p.subtitle)} };
${p.preferences?`var local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
if (!string.IsNullOrWhiteSpace(local))
    app.PreferencesPath = System.IO.Path.Combine(local, ${literal(p.name)}, "preferences.json");
`:''}${themeCode(p)}
${p.banner?'app.Banner = '+literal(p.banner)+';\n':''}app.Display.AnimationMilliseconds = ${p.animation};
app.Display.Animate = ${p.motion};
app.Display.ShowIcons = ${p.cliIcons};
app.Display.ShowDescriptions = ${p.cliDescriptions};
${cli?`app.Display.Numbered = ${p.mode==='Numbered'};
app.Display.Prompt = ${literal(p.prompt)};
app.Display.ShowFrame = ${p.frame};
app.Display.ShowPreview = ${p.hints};
app.Display.TitleStyle = TitleStyle.${p.title};
app.Display.Compact = ${p.compact};
app.Display.MaxWidth = ${p.terminalWidth};\n`:''}
${included.map(m=>{
  const ids=m.commands.map(c=>literal(c.id));
  const lines=[];
  for(let i=0;i<ids.length;i+=4)lines.push('    '+ids.slice(i,i+4).join(', '));
  return `app.Menu.${p.flat?'Pick':'AddOnly'}(new ${m.type}(),\n${lines.join(',\n')});`;
}).join('\n')}
app.Menu.Add(new CustomTools());

${desktop?`var window = new DesktopOptions
{
    Width = ${p.width}, Height = ${p.height}, MaxColumns = ${p.columns},
    Layout = LibraryLayout.${p.layout}, Compact = ${p.dense}, ShowDetails = ${p.details},
    Font = ${literal(p.font+', Segoe UI')}, CodeFont = ${literal(p.codeFont+', Consolas')},
    TitleStyle = BrandStyle.${p.brand}, Mark = DesktopMark.${p.mark},
    SidebarWidth = ${p.sidebar}, TileWidth = ${p.tile}, Radius = ${p.radius},
    TransitionMilliseconds = ${p.transition}, ShowArtwork = ${p.art},
    ShowDescriptions = ${p.descriptions}, ShowIcons = ${p.icons}, Animate = ${p.motion}
};
${dual?'return await app.RunWithDesktopAsync(args, window);':'return app.RunDesktop(window);'}`:'return await app.RunAsync(args);'}
`;
  const notes=`# ${p.name}

Extract this folder and run dotnet run from it with the .NET 10 SDK${desktop?' on Windows with the Desktop Runtime':''}. The first build restores from the AERIS feed.
${dual?'Use dotnet run -- --gui to open the Windows interface.\n':''}${cli?'Use dotnet run -- --list to see the command IDs.\n':''}
Edit CustomTools.cs to add your own C# handlers. Use Program.cs to change the selected commands and appearance. Import aeris.json into the project builder to reopen these settings. Manual changes to C# files are separate from those settings.
${p.picked.includes('telegram.notify')?'\nConfigure AERIS_TELEGRAM_BOT_TOKEN in your local launch environment to send a single confirmed notification. Never add secrets to this project.\n':''}${p.picked.some(id=>id==='discord.message'||id==='discord.embed')?'\nThe Discord tools prompt for a webhook or use AERIS_DISCORD_WEBHOOK_URL. Keep the URL private.\n':''}
${cli?'The terminal controls its font. To use the chosen face in Windows Terminal, merge the font property from terminal-font.json into your profile. The project does not change terminal settings.\n':''}
See https://aeris.justloofy.dev/#/appearance for the customization guide.
`;
  return {'Program.cs':program,'CustomTools.cs':customModule(p),[p.name+'.csproj']:xml,'NuGet.Config':sharedProject['NuGet.Config'],'README.md':notes,'aeris.json':JSON.stringify(p,null,2),
    ...(cli?{'terminal-font.json':JSON.stringify({font:{face:p.terminalFont,size:p.terminalSize}},null,2)}:{})};
}
