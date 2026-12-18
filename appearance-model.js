// RGB defaults mirror ConsoleTheme. Store only user edits in the project.
export const roles=['Accent','Secondary','Selection','Text','Muted','Background','Success','Warning','Error'];
const palette=(...values)=>Object.fromEntries(roles.map((role,i)=>[role,'#'+(values[i]||['','','','ecf2fc','a2b1c8','0d1422','7fe6ab','ffd580','ff8994'][i])]));
export const themes={
  Ink:palette('be85ff','d7b5ff','30203f','f2f1f5','aaa7b2','0d0d0f'),
  Paper:palette('b33d15','994020','f9e5d9','202022','606065','fcfcfb','126138','824000','a80021'),
  Forge:palette('ff8154','ffbd82','402b24','fff4e6','b9b0a9','171719'),
  Aurora:palette('63ecdf','91a6ff','153942'),
  Ember:palette('ffbd78','ff7888','462625',null,null,'221719'),
  Grove:palette('b4e880','60d7ab','243c2d',null,null,'0d1b18'),
  Iris:palette('d9acff','ff92c3','382751',null,null,'1d152d')
};
export const marks=['Aeris','Library','Star','Folder','Grid','Tools','Code','Calendar'];
export const modes=['Numbered','Classic'];
export const brands=['Wordmark','Ascii','Banner'];
export const fonts=['Segoe UI Variable Text','Segoe UI','Aptos','Inter','Arial','Tahoma','Verdana','Georgia','Trebuchet MS','Calibri'];
export const monospace=['Cascadia Mono','Cascadia Code','Consolas','JetBrains Mono','Fira Code','Courier New'];
export const colors=(p,name=p.theme)=>({...themes[name],...p.colors[name]});
export const defaults=()=>({
  theme:'Ink',enabled:Object.keys(themes),colors:{},themeChosen:false,
  mark:'Aeris',font:fonts[0],codeFont:monospace[0],brand:'Wordmark',banner:'',
  details:false,dense:false,art:false,radius:6,sidebar:225,tile:242,transition:185,
  mode:'Numbered',prompt:'Choose',frame:true,hints:true,cliIcons:false,cliDescriptions:false,
  terminalFont:monospace[0],terminalSize:12,animation:198
});

// A 2.2 draft has a shared icon switch, classic terminal layout and one optional accent.
export function migrate(p){
  if(p?.schema!==1)return p;
  const extra=defaults();
  if(p.accent!==''&&!isHex(p.accent))throw Error('Invalid accent in older project.');
  return {...p,...extra,schema:2,theme:p.theme,themeChosen:true,mode:'Classic',
    colors:p.accent?{[p.theme]:{Accent:p.accent}}:{},details:true,cliIcons:p.icons,cliDescriptions:p.descriptions};
}
export const isHex=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s);
const record=o=>o&&typeof o==='object'&&!Array.isArray(o);
const names=Object.keys(themes);
export function validateAppearance(p){
  if(!Array.isArray(p.enabled)||!p.enabled.includes(p.theme)||p.enabled.some(n=>!names.includes(n))||new Set(p.enabled).size!==p.enabled.length)
    return 'Choose an opening theme and include it in the theme menu.';
  if(!record(p.colors)||Object.entries(p.colors).some(([name,changes])=>!names.includes(name)||!record(changes)||
    Object.entries(changes).some(([role,value])=>!roles.includes(role)||!isHex(value))))return 'Use six hexadecimal digits for each color.';
  if(!marks.includes(p.mark)||!brands.includes(p.brand)||!modes.includes(p.mode))return 'Choose a valid icon, desktop title and terminal style.';
  for(const key of ['themeChosen','details','dense','art','frame','hints','cliIcons','cliDescriptions'])
    if(typeof p[key]!=='boolean')return 'Invalid appearance switch.';
  for(const key of ['font','codeFont','terminalFont'])
    if(typeof p[key]!=='string'||!p[key].trim()||!/^[\p{L}\p{N} ._+()-]{1,70}$/u.test(p[key]))return 'Enter a font family name up to 70 characters.';
  for(const [key,max] of [['banner',100],['prompt',25]])
    if(typeof p[key]!=='string'||p[key].length>max||/[\x00-\x1f\x7f]/.test(p[key]))return 'Use single-line titles and prompts.';
  for(const [key,label,min,max] of dimensions)
    if(!Number.isInteger(p[key])||p[key]<min||p[key]>max)return 'Set '+label.toLowerCase()+' between '+min+' and '+max+'.';
  return '';
}
export const dimensions=[
  ['radius','Corner radius',0,24],['sidebar','Sidebar width',150,320],['tile','Minimum card width',150,440],
  ['transition','Page transition (ms)',0,1200],['animation','Title animation (ms)',0,1500],['terminalSize','Font size (pt)',6,48]
];
export function themeCode(p){
  const ordered=[p.theme,...p.enabled.filter(n=>n!==p.theme)];
  return ['app.Themes.Clear();',...ordered.map(name=>{
    const edits=Object.entries(p.colors[name]||{}).map(([key,val])=>key+' = 0x'+val.slice(1).toUpperCase());
    return 'app.Themes.Add(ConsoleTheme.'+name+(edits.length?' with { '+edits.join(', ')+' }':'')+');';
  })].join('\n');
}

function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
export function contrastNote(c){
  const pairs=[['Text','Background'],['Accent','Background'],['Muted','Background'],['Text','Selection'],['Accent','Selection']];
  for(const [x,y] of pairs){
    const a=luminance(c[x]),b=luminance(c[y]);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<3)return 'Low contrast between '+x.toLowerCase()+' and '+y.toLowerCase()+'.';
  }
  return '';
}
