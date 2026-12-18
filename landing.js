import {esc,icon,snippet,copyText} from './ui.js';
import {themes} from './appearance-model.js';
import {demo} from './guides/start.js';

export const meaning='An Extensible, Reusable Interface System';
const features=[
  ['menus','Menus & modules','Group commands, add aliases and reuse tools across projects.'],
  ['appearance','Appearance','Choose fonts, colors, icons and the style of each menu.'],
  ['commands','Command catalog','Pick individual tools and add them to your project.'],
  ['gui','Windows desktop','Turn the same C# commands into a searchable desktop app.'],
  ['services','Web services','Connect an API, handle errors and test offline.']
];

function lettering(){
  const rows=[
    '01110 11111 11110 11111 01111',
    '10001 10000 10001 00100 10000',
    '11111 11110 11110 00100 01110',
    '10001 10000 10100 00100 00001',
    '10001 11111 10011 11111 11110'
  ];
  const path=rows.map((row,y)=>[...row.matchAll(/1+/g)].map(m=>`M${m.index*10} ${y*10}h${m[0].length*10}v10H${m.index*10}Z`).join('')).join('');
  return `<svg class="terminal-mark" viewBox="0 0 290 50" aria-label="AERIS" role="img">
    <defs><linearGradient id="face" x1="0" y1="0" x2="0.4" y2="1">
      <stop stop-color="var(--shine)"/><stop offset=".53" stop-color="var(--second)"/><stop offset="1" stop-color="var(--tint)"/>
    </linearGradient></defs><path d="${path}" fill="url(#face)" fill-rule="nonzero"/></svg>`;
}

export function showLanding(root,release){
  const v=esc(release.version);
  root.innerHTML=`<section class="welcome" aria-label="AERIS">
    <div class="home-wrap home-grid">
      <div class="intro-copy">
        <a href="#/downloads" class="release-link"><b>v${v}</b> C# · .NET 10 library ${icon('arrow')}</a>
        <h1>An Extensible, Reusable <em>Interface System.</em></h1>
        <p>Build a C# toolkit for the terminal and Windows desktop. Write each command once and use it in both menus.</p>
        <div class="home-actions">
          <a href="#/starter">Build a project ${icon('arrow')}</a>
          <a href="#/overview">Read the docs ${icon('book')}</a>
        </div>
      </div>
      <div class="terminal-demo">
        <div class="demo-frame">
          <div class="demo-title">${icon('terminal')} ~/fieldkit — aeris <span aria-hidden="true">−　□　×</span></div>
          <div class="demo-content">
            ${lettering()}
            <div class="console-demo" role="group" aria-label="Try a numbered menu"></div>
          </div>
        </div>
        <div class="try-themes" role="group" aria-label="Preview terminal theme">
          <span>Try a theme</span>
          ${['Forge','Ink','Aurora','Grove','Iris','Ember','Paper'].map(name=>`<button data-palette="${name}" aria-label="${name}" title="${name}" style="--swatch:${name==='Paper'?themes.Paper.Background:themes[name].Accent}"></button>`).join('')}
          <output></output>
        </div>
      </div>
    </div>
  </section>
  <section class="first-command"><div class="home-wrap home-grid">
    <div>
      <div class="start-label">Getting started</div>
      <h2>Your first command</h2>
      <p>Give a function a name and AERIS adds it to your menu. Run the app to browse, or call the greeting directly with <code>dotnet run -- run hello</code>.</p>
      <a href="#/quickstart">Follow the walkthrough ${icon('arrow')}</a>
    </div>
    ${snippet(demo,'Program.cs','csharp')}
  </div></section>
  <section class="inside home-wrap">
    <h2>Inside AERIS</h2>
    ${features.map(([slug,title,detail],i)=>`<a href="#/${slug}"><span>0${i+1}</span><strong>${title}</strong><span>${detail}</span>${icon('arrow')}</a>`).join('')}
  </section>
  <footer class="home-foot"><div class="home-wrap">
    <a class="foot-brand" href="#/"><img alt="" src="./icon.svg" width="23" height="22"> AERIS</a>
    <span>${meaning}</span>
    <a href="#/downloads">v${v}</a>
    <a href="https://github.com/whimsyman/aeris-docs">GitHub ${icon('external')}</a>
    <button type="button">Back to top ↑</button>
  </div></footer>`;
  root.querySelector('.home-foot button').onclick=()=>{root.focus({preventScroll:true});scrollTo(0,0)};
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

function terminalDemo(root){
  const container=root.querySelector('.terminal-demo');
  const term=container.querySelector('.console-demo');
  const swatches=container.querySelectorAll('[data-palette]');
  const theme=name=>{
    const palette=themes[name];
    for(const [key,val] of Object.entries({tint:palette.Accent,shine:name==='Paper'?'#682810':'#fff1c1',second:palette.Secondary,
      screen:name==='Forge'?'#0e0e10':palette.Background,face:palette.Text,quiet:palette.Muted})){
      container.style.setProperty('--'+key,val);
    }
    swatches.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===name)));
    container.querySelector('output').textContent=name;
  };
  swatches.forEach(b=>b.onclick=()=>theme(b.dataset.palette));
  theme('Forge');
  let page=0;
  const command=(key,title)=>`<button type="button" data-key="${key}"><b>[${key.toUpperCase()}]</b> ${title}</button>`;
  function menu(focus=false){
    term.innerHTML=`<div class="demo-body">${tools.slice(page*4,page*4+4).map(([label,id],i)=>{
      const n=page*4+i+1;
      return `<button data-key="${n}"><b>[${n}]</b> ${label}<small>${id}</small></button>`;
    }).join('')}</div><div class="demo-controls">${page?command('p','Previous'):command('n','Next')}${command('q','Quit')}<span>Page ${page+1}/2</span></div>
      <label class="demo-prompt">Choose &gt; <input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a menu number, N, P or Q" maxlength="1"></label>`;
    const field=term.querySelector('input');
    field.oninput=()=>{const key=field.value.toLowerCase();field.value='';act(key)};
    if(focus)field.focus({preventScroll:true});
  }
  function tool(i){
    const [label,id,question,initial,run]=tools[i];
    page=Math.floor(i/4);
    term.innerHTML=`<div class="demo-body demo-tool">
      <div><strong>${label}</strong><a href="#/commands/${id}">${id} ↗</a></div>
      ${question?`<label>${question}<input aria-label="${question}" maxlength="500" spellcheck="false" autocomplete="off" value="${esc(initial)}"></label>`:''}
      <div class="demo-result" role="status"></div></div>
      <div class="demo-controls">${command('b','Back')}${command('q','Quit')}</div>
      <div class="demo-actions"><button class="run-tool">${question?'Run':'Generate again'} ↵</button><button class="copy-result">Copy result</button></div>`;
    const result=term.querySelector('.demo-result'),field=term.querySelector('input'),copy=term.querySelector('.copy-result');
    const execute=()=>{
      try{result.textContent=run(field?.value);copy.disabled=false}
      catch{result.textContent='Check the '+question.toLowerCase()+' and try again.';copy.disabled=true}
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
      term.innerHTML=`<div class="demo-body demo-closed">Session closed.<button data-key="r">Restart demo ↵</button></div>`;
      term.querySelector('button').focus({preventScroll:true});
    }else if(key==='r'){page=0;menu(true)}
    else if(key==='b')menu(true);
    else if(key==='n'||key==='p'){page=key==='n'?1:0;menu(true)}
    else if(/^[1-8]$/.test(key))tool(Number(key)-1);
  }
  term.onclick=e=>{
    const key=e.target.closest('button[data-key]')?.dataset.key;
    if(key)act(key);
  };
  root.onkeydown=e=>{
    // Accept a first command without moving focus or opening a phone keyboard on load.
    if(e.target===root){
      if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-8npq]$/i.test(e.key)&&term.querySelector('.demo-prompt')){
        e.preventDefault();
        act(e.key.toLowerCase());
      }
      return;
    }
    if(!term.contains(e.target))return;
    if(e.key==='Escape'){e.preventDefault();menu(true);return}
    if(!e.target.matches('input')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      const next=term.querySelector('[data-key="'+(e.key.match(/^[1-8nbpqr]$/i)?e.key.toLowerCase():'')+'"]');
      if(next){e.preventDefault();next.click()}
    }
  };
  menu();
}
