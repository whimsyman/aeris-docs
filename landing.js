import {esc,snippet,copyText,palettes,currentPalette,setPalette,chips} from './ui.js';
import {demo,install} from './guides/start.js';

export const meaning='An Extensible, Reusable Interface System';

function lettering(){
  const rows=[
    '01110 11111 11110 11111 01111',
    '10001 10000 10001 00100 10000',
    '11111 11110 11110 00100 01110',
    '10001 10000 10100 00100 00001',
    '10001 11111 10011 11111 11110'
  ];
  const line=(row,y)=>[...row.matchAll(/1+/g)].map(m=>`M${m.index*10} ${y*10}h${m[0].length*10}v10H${m.index*10}Z`).join('');
  const all=rows.map(line).join('');
  // Rows step from secondary to accent and the letters sit on a solid edge, like TitleStyle.Extruded.
  return `<svg class="wordmark" shape-rendering="crispEdges" viewBox="0 0 294 54" aria-label="AERIS" role="img">
    <g class="edge">${[4,3,2,1].map(n=>`<path transform="translate(${n} ${n})" d="${all}"/>`).join('')}</g>
    ${rows.map((row,y)=>`<path style="--y:${y*25}%" d="${line(row,y)}"/>`).join('')}</svg>`;
}

// Printed by the program above. Captured from Aeris.ConsoleKit 2.4.0.
const session=[
  ['dotnet run -- --list','hello                  Home / Greeting    Say hello by name'],
  ['dotnet run -- run hello',`  Orbit  /  Home / Greeting
  Say hello by name
  Type :back to cancel.

  Name [friend] > Ada
  OK  Hello, Ada!`]
];
const guides=[
  ['quickstart','Quickstart','from an empty folder to a menu you can run'],
  ['menus','Menus and commands','groups, aliases, reusing tools between projects'],
  ['appearance','Appearance','fonts, colors, icons, and how each menu is laid out'],
  ['services','Web services','calling an API from a tool, handling errors, testing offline'],
  ['cli-scripting','Scripting','exit codes and running tools without a keyboard'],
  ['examples','Example projects','three complete apps with source and a ZIP each']
];

export function showLanding(root,release,commands){
  const v=esc(release.version);
  const groups=[...new Set(commands.map(c=>c.group))].map(name=>[name,commands.filter(c=>c.group===name)]);
  root.innerHTML=`<div class="home-wrap">
    <header class="banner">
      <h1>${lettering()}</h1>
      <p>A C# library for menu-driven tools. You write a command once, and people can pick it from a terminal menu, call it from a script, or open it in a Windows app.</p>
    </header>
    <div class="panes">
      <section class="start" aria-label="Install and first program">
        <h2>Install</h2>
        ${snippet('dotnet new console -n Orbit --no-restore\ncd Orbit\n'+install('ConsoleKit',release.version))}
        <h2>First program</h2>
        ${snippet(demo,'Program.cs','csharp')}
        <p>Needs the .NET 10 SDK or newer. The packages come from this site's own NuGet feed. The <a href="#/quickstart">quickstart</a> goes through it line by line.</p>
      </section>
      <section class="terminal-demo" aria-label="Try the menu">
        <h2>Try the menu</h2>
        <div class="console-demo" role="group" aria-label="Try a numbered menu"></div>
        <div class="try-themes" role="group" aria-label="Color theme">
          ${palettes.map(name=>`<button type="button" data-palette="${name}">${chips(name)} ${name}</button>`).join('')}
        </div>
        <p class="small">A copy of the numbered menu that runs in this page. Themes are the seven in the library, and picking one repaints the site.</p>
      </section>
    </div>

    <section class="output">
      <div><h2>Skip the menu</h2>
        <p>The first argument to <code>Tool</code> is an ID. Scripts use it to run one command and exit.</p>
        <p>Exit codes are 0 for success, 1 for a failure, 2 for bad arguments and 130 if someone cancels. <a href="#/cli-scripting">More on scripting</a>.</p></div>
      <pre tabindex="0" aria-label="Output of the first program">${session.map(([cmd,out])=>`<span class="cmd">${esc(cmd)}</span>\n${esc(out).replace(/(OK)(?=  Hello)/,'<span class="ok">$1</span>')}`).join('\n\n')}</pre>
    </section>

    <section class="in-window">
      <a class="shot" href="#/gallery"><img class="dark-shot" src="previews/forge.png" width="1150" height="780" loading="lazy" alt="AERIS in a Windows window with the Forge theme: collections on the left, a searchable list of tools on the right"><img class="light-shot" src="previews/library.png" width="1150" height="780" loading="lazy" alt="AERIS in a Windows window with the Paper theme: collections on the left, a searchable list of tools on the right"></a>
      <div><h2>Same tools, in a window</h2>
      <p>Add <code>Aeris.Desktop</code>, change the last line to <code>RunWithDesktopAsync(args)</code>, and <code>dotnet run -- --gui</code> opens a WPF app with search, favorites and a form for each tool. This part is Windows only. The terminal menu also runs on macOS and Linux.</p>
      <p><a href="#/desktop">Set up both modes</a> or <a href="#/gallery">see more of the window</a>.</p></div>
    </section>

    <section class="catalog-index">
      <h2>${commands.length} commands already written</h2>
      <p>Add a whole module or pick single IDs. The <a href="#/starter">project builder</a> makes a ZIP with the ones you tick, and the <a href="#/commands">catalog</a> says what each one does.</p>
      <dl>${groups.map(([name,list])=>`<div><dt>${esc(name)}</dt><dd>${list.map(c=>`<a href="#/commands/${esc(c.id)}" title="${esc(c.name)}">${esc(c.id)}</a>`).join(' ')}</dd></div>`).join('')}</dl>
    </section>

    <section class="inside">
      <h2>Where to read next</h2>
      <ul>${guides.map(([slug,title,detail])=>`<li><a href="#/${slug}">${title}</a> ${detail}</li>`).join('')}</ul>
      <p>AERIS stands for ${meaning}. This site documents version ${v}. <a href="#/downloads">Downloads and checksums</a>.</p>
    </section>
  </div>`;
  terminalDemo(root);
}

// Local examples only. Keep typed text in this demo and discard it on navigation.
const tools=[
  ['Text statistics','text.stats','Text','Hello from AERIS',s=>`${s.trim()?s.trim().split(/\s+/).length:0} words · ${Array.from(s).length} characters · ${new TextEncoder().encode(s).length} bytes`],
  ['UUID generator','uuid',null,'',()=>crypto.randomUUID()],
  ['Time converter','time','Unix seconds','1767225600',s=>{
    if(!/^-?\d+$/.test(s.trim()))throw Error();
    return new Date(Number(s)*1000).toISOString();
  }],
  ['Hex to RGB','color.hex','Hex color','#ff8154',s=>{
    if(!/^#?[0-9a-f]{6}$/i.test(s.trim()))throw Error();
    return 'rgb('+s.trim().replace('#','').match(/../g).map(v=>parseInt(v,16)).join(', ')+')';
  }],
  ['Uppercase','case.upper','Text','Hello, world!',s=>s.toUpperCase()],
  ['Format JSON','json.format','JSON','{"name":"AERIS","tools":8}',s=>JSON.stringify(JSON.parse(s),null,2)],
  ['Invert color','color.invert','Hex color','#63ecdf',s=>{
    if(!/^#?[0-9a-f]{6}$/i.test(s.trim()))throw Error();
    return '#'+(0xffffff-parseInt(s.trim().replace('#',''),16)).toString(16).padStart(6,'0');
  }],
  ['RGB to hex','color.rgb','RGB','255, 129, 84',s=>{
    const parts=s.trim().split(/[,\s]+/);
    if(parts.length!==3||parts.some(v=>!/^\d{1,3}$/.test(v)||Number(v)>255))throw Error();
    return '#'+parts.map(v=>Number(v).toString(16).padStart(2,'0')).join('');
  }]
];

const perPage=5;

function terminalDemo(root){
  const term=root.querySelector('.console-demo');
  let page=0,themes=false;
  const pages=Math.ceil(tools.length/perPage);
  const command=(key,title)=>`<button type="button" data-key="${key}">[${key.toUpperCase()}] ${title}</button>`;
  // Same frame as NumberedScreen: two spaces either side of the title.
  const frame=title=>{
    const rule='─'.repeat(title.length+4);
    return `<pre class="demo-frame"><b>╭${rule}╮\n│</b>  <strong>${esc(title)}</strong>  <b>│\n╰${rule}╯</b></pre>`;
  };
  const prompt=label=>`<label class="demo-prompt">Choose &gt; <input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${label}" maxlength="1"></label>`;
  function listen(focus){
    const field=term.querySelector('.demo-prompt input');
    field.oninput=()=>{const key=field.value.toLowerCase();field.value='';act(key)};
    if(focus)field.focus({preventScroll:true});
  }
  function menu(focus=false){
    themes=false;
    term.innerHTML=`${frame('FieldKit')}<div class="demo-body">${tools.slice(page*perPage,page*perPage+perPage).map(([label,id],i)=>{
      const n=page*perPage+i+1;
      return `<button type="button" data-key="${n}"><b>[${n}]</b> <span>${label}</span><small>${id}</small></button>`;
    }).join('')}</div><div class="demo-controls">${page?command('p','Previous'):''}${page<pages-1?command('n','Next'):''}${command('q','Quit')}<span>Page ${page+1}/${pages}</span>${command('t','Themes')}</div>
      ${prompt('Type a menu number, N, P, T or Q')}`;
    listen(focus);
  }
  function themeMenu(focus=true){
    themes=true;
    term.innerHTML=`${frame('FieldKit / Themes')}<div class="demo-body">${palettes.map((name,i)=>
      `<button type="button" data-key="${i+1}"><b>[${i+1}]</b> <span>${name}${name===currentPalette()?' (current)':''}</span></button>`).join('')}</div>
      <div class="demo-controls">${command('b','Back')}${command('q','Quit')}</div>${prompt('Type a theme number, B or Q')}`;
    listen(focus);
  }
  function tool(i){
    const [label,id,question,initial,run]=tools[i];
    page=Math.floor(i/perPage);
    term.innerHTML=`${frame('FieldKit / '+label)}<div class="demo-body demo-tool">
      ${question?`<label>${question} &gt; <input aria-label="${question}" maxlength="500" spellcheck="false" autocomplete="off" value="${esc(initial)}"></label>`:''}
      <div class="demo-result" role="status"></div>
      <div class="demo-actions"><button type="button" class="run-tool">[Enter] ${question?'Run':'Generate again'}</button><button type="button" class="copy-result">Copy result</button><a href="#/commands/${id}">About ${id}</a></div></div>
      <div class="demo-controls">${command('b','Back')}${command('q','Quit')}</div>`;
    const result=term.querySelector('.demo-result'),field=term.querySelector('input'),copy=term.querySelector('.copy-result');
    const execute=()=>{
      try{result.textContent=run(field?.value);result.classList.remove('bad');copy.disabled=false}
      catch{result.textContent='Check the '+question+' and try again.';result.classList.add('bad');copy.disabled=true}
    };
    copy.onclick=()=>copyText(result.textContent,result);
    term.querySelector('.run-tool').onclick=execute;
    if(field){
      field.oninput=execute;
      field.onkeydown=e=>{if(e.key==='Enter')execute()};
      field.focus({preventScroll:true});field.select();
    }else term.querySelector('.run-tool').focus({preventScroll:true});
    execute();
  }
  function act(key){
    if(key==='q'){
      term.innerHTML=`<div class="demo-closed"><p>Session closed.</p><button type="button" data-key="r">[R] Restart</button></div>`;
      term.querySelector('button').focus({preventScroll:true});
    }else if(key==='r'){page=0;menu(true)}
    else if(key==='b')menu(true);
    else if(key==='t')themeMenu();
    else if(themes){
      const name=/^[1-7]$/.test(key)&&palettes[key-1];
      if(name){setPalette(name);menu(true)}
    }
    else if(key==='n'){page=Math.min(page+1,pages-1);menu(true)}
    else if(key==='p'){page=Math.max(page-1,0);menu(true)}
    else if(/^[1-8]$/.test(key))tool(Number(key)-1);
  }
  term.onclick=e=>{
    const key=e.target.closest('button[data-key]')?.dataset.key;
    if(key)act(key);
  };
  root.querySelector('.try-themes').onclick=e=>{
    const name=e.target.closest('button')?.dataset.palette;
    if(name){setPalette(name);if(themes)themeMenu(false)}
  };
  root.onkeydown=e=>{
    // Accept a first command without moving focus or opening a phone keyboard on load.
    if(e.target===root){
      if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-8npqt]$/i.test(e.key)&&term.querySelector('.demo-prompt')){
        e.preventDefault();
        act(e.key.toLowerCase());
      }
      return;
    }
    if(!term.contains(e.target))return;
    if(e.key==='Escape'){e.preventDefault();menu(true);return}
    if(!e.target.matches('input')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      const next=term.querySelector('[data-key="'+(e.key.match(/^[1-8nbpqrt]$/i)?e.key.toLowerCase():'')+'"]');
      if(next){e.preventDefault();next.click()}
    }
  };
  menu();
  setPalette(currentPalette(),false);
}
