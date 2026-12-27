import {themes} from './appearance-model.js';

const paths = {
  aeris:'M2 21 11 3h2l9 18h-3L12 7 6 19h6v2Z',
  library:'M3 4H8V20H3Z M12 4V20 M16 5L21 19',
  folder:'M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z',
  calendar:'M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21 M8 15L11 18L16 13',
  wrench:'M14 4Q17 2 20 3L16 7L17 10L20 11L23 8Q23 16 15 15L7 22Q4 23 3 20L11 12Q9 7 14 4Z',
  braces:'M8 3Q5 3 5 6V9Q5 12 2 12Q5 12 5 15V18Q5 21 8 21 M16 3Q19 3 19 6V9Q19 12 22 12Q19 12 19 15V18Q19 21 16 21',
  book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2V21',
  star:'M12 2 15 8.6 22 9.5 17 14.6 18.2 22 12 18.3 5.8 22 7 14.6 2 9.5 9 8.6Z',
  wrap:'M3 5h18M3 11h14a4 4 0 0 1 0 8h-4m3-3-3 3 3 3M3 17h5',
  link:'M10 14a5 5 0 0 0 7 0l4-4A5 5 0 0 0 14 3l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  external:'M6 18 18 6M6 6h12v12',
  expand:'M6 9l6 6 6-6',
  menu:'M3 5h18M3 12h18M3 19h18',
  branch:'M4 8v8m0-8a3 3 0 1 0 0-6 3 3 0 1 0 0 6m0 8a3 3 0 1 0 0 6 3 3 0 1 0 0-6m16-8a3 3 0 1 0 0-6 3 3 0 1 0 0 6m0 0c0 9-9 4-13 10',
  github:'M9 22v-3.6c-4 1.1-4.3-1.9-6-2.7M15 22v-4a3.4 3.4 0 0 0-1-2.5c3.3-.4 6.6-1.6 6.6-7a5.4 5.4 0 0 0-1.5-3.7A5.2 5.2 0 0 0 19 1.5c-1.5 0-3 1-3.8 1.5a13 13 0 0 0-6.4 0C8 2.5 6.5 1.5 5 1.5a5.2 5.2 0 0 0-.1 3.3 5.4 5.4 0 0 0-1.5 3.7c0 5.4 3.3 6.6 6.6 7A3.4 3.4 0 0 0 9 18',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  upload:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
  restart:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 20l-1.5-1.5M4 20l1.5-1.5M20 4l-1.5 1.5',
  moon:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  next:'M9 5l7 7-7 7',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
  package:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  tree:'M2 3h7v5H2zM5 8v11h8M5 11h8M13 8h9v6h-9zM13 16h9v6h-9z',
  form:'M5 3h14v18H5zM8 7h8M8 12h8M8 17h4',
  test:'M8 2h8m-6 0v7l-6 10q-1 2 2 2h12q3 0 2-2l-6-10V2M7 14h10',
  terminal:'M3 5l7 7-7 7m9-1h9',
  desktop:'M2 4h20v13H2zM8 21h8m-4-4v4',
  views:'M12 2 2 7l10 5 10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5',
  chat:'M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4v-4q-1 0-1-2V5q0-2 2-2ZM7 9h10M7 13h6',
  text:'M3 8V4h18v4M12 4v16M8 20h8',
  arrows:'M3 7h17l-4-4M21 17H4l4 4',
  tools:'M4 5h16v16H4zM9 5V2h6v3M4 12h16M10 12v3h4v-3',
  code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  copy:'M8 8h13v13H8zM4 16H3V3h13v1',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7h.01'
};
export const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`;
export const $ = selector => document.querySelector(selector);
export const esc = str => String(str).replace(/[&<>"']/g, c=>({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

const symbols=new Map();
export function linkSymbols(api){
  const aliases={
    ToolMenu:['app.Menu','menu'],ConsoleApp:['app'],ToolContext:['ctx'],
    DesktopOptions:['options'],ConsoleDisplay:['app.Display'],ConsoleFrame:['frame'],
    DesktopHost:['app'],FormExtensions:['ctx']
  };
  for(const type of api){
    const href='#/api/'+type.name;
    symbols.set(type.name,href);
    for(const m of type.members){
      const target=href+'/'+m.name.toLowerCase();
      for(const owner of [type.name,...(aliases[type.name]||[])]) symbols.set(owner+'.'+m.name,target);
    }
  }
}

function inlineCode(text){
  const target=symbols.get(text.replace(/\(\)$/,''));
  if(!target)return '<code>'+text+'</code>';
  return `<a class="symbol" href="${esc(target)}" title="Open API reference"><code>${text}</code></a>`;
}
export function inline(str) {
  return esc(str).replace(/`([^`]+)`|\[([^\]]+)\]\(((?:https:\/\/|#\/)[^)\s]+)\)/g,
    (_,code,text,href) => code ? inlineCode(code) : `<a href="${href}">${text}</a>`);
}

function highlight(code,lang) {
  if(['text','plain','output'].includes(lang)) return esc(code);
  const shell = ['shell','powershell','bash'].includes(lang);
  const pattern = shell ? /https?:\/\/\S+|--?[\w-]+|\b(?:dotnet|cd)\b|"[^"]*"|\b\d+(?:\.\d+)*\b/g
    : /\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|\b(?:using|var|int|long|double|string|bool|void|async|await|return|public|private|class|static|sealed|internal|null|true|false|new|foreach|in|if|else|for|throw|try|catch|finally|this|out|is|not|record|override|default|readonly|params|enum|switch|case|break|const)\b|\b[A-Z]\w*|\b\d+(?:\.\d+)*\b/g;
  let result = '', cursor = 0;
  for(const {0:word,index} of code.matchAll(pattern)) {
    const kind = word.startsWith('//') ? 'cmt' : /^["']|^http/.test(word) ? 'str' : /^\d/.test(word) ? 'num' :
      /^[A-Z]|^-/.test(word) ? 'type' : 'kw';
    result += esc(code.slice(cursor,index))+`<span class="c-${kind}">${esc(word)}</span>`;
    cursor = index + word.length;
  }
  return result + esc(code.slice(cursor));
}

export const copyButton = label => `<button class="copy">${icon('copy')}${label}</button>`;
export function snippet(code,label='Terminal',lang='shell') {
  const glyph = ['shell','powershell','bash'].includes(lang) ? 'terminal' : 'source-code';
  // A prompt marks commands to type. It lives in CSS so Copy leaves it out.
  const typed = lang==='shell'&&code.split('\n').every(line=>/^(dotnet|cd) /.test(line));
  const body = typed?code.split('\n').map(line=>'<span class="cmd">'+highlight(line,lang)+'</span>').join('\n'):highlight(code,lang);
  const wrap = glyph==='terminal'?'':'<button class="wrap" aria-label="Wrap lines" title="Wrap lines" aria-pressed="false">'+icon('wrap')+'</button>';
  return `<div class="code"><div class="codehead">${icon(glyph==='terminal'?glyph:'code')}<span>${esc(label)}</span>${wrap}${copyButton('Copy')}</div>
    <pre class="${glyph}" tabindex="0"><code>${body}</code></pre></div>`;
}
export function table(head,rows,cls='') {
  const labels=head.map((h,i)=>i&&head.length>2?` data-label="${esc(h.replace(/<[^>]+>/g,''))}"`:'');
  const cells=row=>row.map((v,i)=>`<td${labels[i]}>${v}</td>`).join('');
  return `<div class="table-scroll"><table class="${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${cells(r)}</tr>`).join('')}</tbody></table></div>`;
}
export function block(b) {
  if(typeof b === 'string') return `<p>${inline(b)}</p>`;
  if(b.screens){
    const tabs=b.screens.length<2?'':`<div class="switch" role="group" aria-label="Window preview">
      ${b.screens.map(([,,label],i)=>`<button aria-pressed="${!i}">${esc(label)}</button>`).join('')}</div>`;
    return `<div class="screens">${tabs}${b.screens.map(([name,alt,,w,h],i)=>{
      const src='previews/'+esc(name)+'.png';
      return `<figure ${i?'hidden':''}><a target="_blank" rel="noopener" href="${src}">
        <img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}"></a>
        <figcaption>${w} × ${h} · Windows desktop · <a target="_blank" rel="noopener" href="${src}">Open full size</a></figcaption>
      </figure>`;
    }).join('')}</div>`;
  }
  if(b.code) return snippet(b.code,b.label,b.lang);
  if(b.tip) return `<div class="tip">${icon('info')}<div>${inline(b.tip)}</div></div>`;
  if(b.table) return table(b.table[0].map(inline),b.table.slice(1).map(r=>r.map(inline)));
  throw Error('Unrecognized guide block');
}

// Menu order from ConsoleTheme.Presets.
export const palettes=['Forge','Aurora','Ember','Iris','Grove','Paper','Ink'];
export const currentPalette=()=>document.documentElement.dataset.palette;
export const chips=name=>{
  const t=themes[name];
  return `<i class="chips" aria-hidden="true" style="background:${t.Background}">${[t.Accent,t.Secondary,t.Text].map(c=>`<u style="color:${c}">◆</u>`).join('')}</i>`;
};
export function setPalette(name,save=true){
  const root=document.documentElement;
  root.dataset.palette=name;
  root.dataset.theme=name==='Paper'?'light':'dark';
  $('#theme-name').textContent=name;
  $('#theme').setAttribute('aria-label','Color theme: '+name+'. Choose another');
  document.querySelectorAll('button[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===name)));
  if(!save)return;
  try{localStorage.setItem('aeris-palette',name);localStorage.setItem('aeris-theme',root.dataset.theme)}catch{}
}

export function initControls(){
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const picker=$('#themes');
  picker.innerHTML=`<strong>Themes</strong>${palettes.map((name,i)=>`<button type="button" data-palette="${name}"><b>[${i+1}]</b> <span>${name}</span>${chips(name)}</button>`).join('')}
    <p>The same seven palettes ship with Aeris.ConsoleKit.</p>`;
  picker.onclick=e=>{
    const name=e.target.closest('[data-palette]')?.dataset.palette;
    if(name){setPalette(name);picker.hidePopover()}
  };
  picker.ontoggle=e=>{if(e.newState==='open')picker.querySelector('[aria-pressed=true]').focus()};
  picker.onkeydown=e=>{
    const buttons=[...picker.querySelectorAll('button')],at=buttons.indexOf(document.activeElement);
    const next=/^[1-7]$/.test(e.key)?null:{ArrowDown:at+1,ArrowUp:at-1}[e.key];
    if(next===null){e.preventDefault();buttons[e.key-1].click()}
    else if(next!==undefined){e.preventDefault();buttons.at(next%buttons.length).focus()}
  };
  setPalette(currentPalette(),false);
  $('.mobile-links').innerHTML=$('.toplinks').innerHTML;
  $('#nav-toggle').onclick=()=>toggleNav(!document.body.classList.contains('nav-open'));
  $('#browse').onclick=()=>toggleNav(true,true);
  $('#shade').onclick=()=>toggleNav(false);
  matchMedia('(max-width:760px)').addEventListener('change',()=>toggleNav(false));
  $('#main').addEventListener('click',async event=>{
    const wrap=event.target.closest('.wrap');
    if(wrap) wrap.setAttribute('aria-pressed',wrap.closest('.code').querySelector('pre').classList.toggle('wrapped'));
    const button = event.target.closest('.copy');
    if(!button) return;
    const src = button.closest('.code')?.querySelector('code') ?? button.closest('details').querySelector('summary');
    await copyText(src.textContent,src);
  });
}
let timeout;
export async function copyText(text,src){
  try{
    await navigator.clipboard.writeText(text);
    $('#status').textContent='Copied to clipboard';
  }catch{
    if(src){
      const range = document.createRange();
      range.selectNodeContents(src);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('#status').textContent='Text selected. Use Ctrl+C or ⌘C to copy.';
    }else $('#status').textContent='Allow clipboard access to copy this page.';
  }
  clearTimeout(timeout);
  timeout=setTimeout(()=>$('#status').textContent='',2100);
}
export function toggleNav(open,browse=false) {
  const closing=document.body.classList.contains('nav-open')&&!open;
  const opener=$('#browse').getAttribute('aria-expanded')==='true'?$('#browse'):$('#nav-toggle');
  document.body.classList.toggle('nav-open',open);
  $('.mobile-links').hidden=browse;
  $('#browse').setAttribute('aria-expanded',open&&browse);
  $('#nav-toggle').setAttribute('aria-expanded',open);
  $('#nav-toggle').setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#main').inert=open;
  $('.home-foot').inert=open;
  if(open){
    const current=browse?$('#nav [aria-current]'):$('.mobile-links a');
    $('.nav').scrollTop=0;
    current?.focus();
  }else if(closing)opener.focus({preventScroll:true});
}
