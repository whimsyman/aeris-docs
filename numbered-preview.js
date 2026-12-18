import {esc} from './ui.js';
import {colors} from './appearance-model.js';

// The preview never executes a handler or writes preferences. Only this prompt
// accepts shortcuts, so typing in a builder field cannot navigate the menu.
export function numberedPreview(target,p,home,all,glyph,describe){
  const box=target.querySelector('.numbered-box');
  const caption=target.querySelector('.preview-caption');
  const mock=target.querySelector('.mock');
  const tip='Type a number at the prompt or click an item to inspect it. Commands stay offline.';
  const stars=new Set(),history=[];
  let menu={name:'',items:home,anchor:0},theme=p.theme;
  let editing=false,starring=false,help=false,first=0,size=1;
  const rowHeight=p.compact?19:25;
  box.style.setProperty('--row',rowHeight+'px');
  box.classList.toggle('dense',p.compact);
  box.innerHTML=`<strong class="${p.frame?'framed':''} ${p.title==='Ascii'?'ascii':''}"></strong>
    <div class="page-space" aria-hidden="true"></div>
    <div class="mock-list"></div><div class="keys"></div>
    <label class="mock-prompt"><span></span><input aria-label="Try a menu command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120"></label>`;
  const prompt=box.querySelector('input');
  const space=box.querySelector('.page-space');
  caption.setAttribute('role','status');
  caption.textContent=tip;
  function items(){
    if(menu.favorites)return all.filter(t=>stars.has(t.id));
    if(!menu.name&&stars.size)return [...home,{name:'Favorites',favorites:true}];
    return menu.items;
  }
  function draw(){
    const list=items(),count=list.length;
    size=Math.max(1,Math.floor(space.clientHeight/rowHeight));
    first=Math.floor(Math.min(menu.anchor,Math.max(0,count-1))/size)*size;
    box.querySelector('strong').textContent=(p.banner||p.name||'Untitled')+(menu.name?' / '+menu.name:'');
    box.querySelector('.mock-list').innerHTML=list.slice(first,first+size).map((t,i)=>{
      const number=String(first+i+1).padStart(String(count).length,'0');
      return `<button class="fake-row" data-row="${first+i}" type="button"><small>[${number}]</small>
        ${p.cliIcons&&!t.palette?`<b>${esc(glyph(t))}</b>`:''}
        <span>${stars.has(t.id)?'* ':''}${esc(t.name)}${t.palette&&t.name===theme?' (current)':''}</span>
        ${p.cliDescriptions&&t.description?`<em>${esc(t.description)}</em>`:''}</button>`;
    }).join('')||`<p class="empty">${menu.name?'No matches.':'Choose a command or add a custom tool.'}</p>`;
    const key=(k,label)=>`<button type="button" data-keypress="${k}">[${k}] ${label}</button>`;
    const actions=[];
    if(editing)actions.push(key('Enter','Results'),key('Esc','Cancel'));
    else{
      if(first)actions.push(key('P','Previous'));
      if(first+size<count)actions.push(key('N','Next'));
      if(history.length)actions.push(key('B','Back'));
      actions.push(key('Q','Quit'));
      if(count>size)actions.push(`<span>Page ${first/size+1}/${Math.ceil(count/size)}</span>`);
      if(starring)actions.push(key('Esc','Cancel star'));
      else if(help||p.hints&&space.clientWidth>=520&&actions.length<=3){
        actions.push(key('/','Search'));
        if(!menu.themes)actions.push(key('T','Themes'),key('F','Star'));
      }
      if(help||p.hints&&!starring)actions.push(key('?',help?'Close help':'Help'));
    }
    box.querySelector('.keys').innerHTML=actions.join('');
    box.querySelector('label span').textContent=(editing?'Search':starring?'Star':p.prompt)+' >';
  }
  function enter(next){
    history.push(menu);
    menu={...next,anchor:0};
    starring=help=false;
  }
  function choose(index){
    const t=items()[index];
    if(!t){caption.textContent='Type a number from this menu.';return}
    menu.anchor=index;
    if(starring){
      if(!t.id)caption.textContent='Choose a tool inside a group to star it.';
      else if(!stars.delete(t.id))stars.add(t.id);
      starring=false;
    }else if(t.open)enter({name:t.open,items:all.filter(x=>x.group===t.open)});
    else if(t.favorites)enter(t);
    else if(t.palette){
      theme=t.name;
      const c=colors(p,theme);
      for(const [key,v] of Object.entries({a:c.Accent,base:c.Background,fg:c.Text,faint:c.Muted}))
        mock.style.setProperty('--'+key,v);
      caption.textContent=theme+' preview only. Set the starting theme in Appearance.';
      menu=history.pop();
    }else caption.innerHTML=describe(t);
  }
  function filter(){
    const words=prompt.value.trim().toLowerCase().split(/\s+/);
    menu.items=all.filter(t=>{
      const text=[t.name,t.id,t.description,t.group].join(' ').toLowerCase();
      return words.every(w=>text.includes(w));
    });
    draw();
  }
  function act(key){
    const count=items().length;
    caption.textContent=tip;
    key=key.toLowerCase();
    if(key==='esc'||key==='enter'){
      if(editing){
        if(key==='esc'||!prompt.value.trim())menu=history.pop();
        editing=false;
      }else if(key==='esc')starring=help=false;
      else if(prompt.value)choose(Number(prompt.value)-1);
    }else if(/^\d+$/.test(key)){
      if(key.length<String(count).length&&Number(key)*10<=count)return;
      choose(Number(key)-1);
    }else if(key==='q'){
      box.innerHTML='<button type="button" class="restart">Restart preview</button>';
      caption.textContent='Preview closed. Your project is unchanged.';
      box.querySelector('button').onclick=()=>{numberedPreview(target,p,home,all,glyph,describe);box.querySelector('input').focus()};
      return;
    }else if(key==='b'){
      menu=history.pop()||menu;
      help=starring=false;
    }else if(key==='n'&&first+size<count)menu.anchor=first+size;
    else if(key==='p'&&first>0)menu.anchor=first-size;
    else if(key==='/'){
      enter({name:'Search',items:all});
      editing=true;
    }else if(key==='t'&&!menu.themes){
      const names=[p.theme,...p.enabled.filter(n=>n!==p.theme)];
      enter({name:'Themes',themes:true,items:names.map(name=>({name,palette:true}))});
    }else if(key==='f'&&!menu.themes)starring=!starring;
    else if(key==='?'){
      help=!help;
      if(help)caption.textContent='Type the printed digits. Use n and p for pages, b to return, q to quit and f before a tool number to star it.';
    }
    else caption.textContent='Type a displayed number or ? for help.';
    prompt.value='';
    draw();
  }
  prompt.oninput=e=>{
    if(e.isComposing)return;
    if(editing)filter();
    else if(prompt.value.startsWith('/')&&prompt.value.length>1){
      const query=prompt.value.slice(1);
      act('/');
      prompt.value=query;
      filter();
    }else if(prompt.value)act(prompt.value.replace(/^\d+(?=\D)/,''));
  };
  prompt.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Backspace'&&!prompt.value&&starring){starring=false;draw()}
    if(e.key==='Escape'||e.key==='Enter'){
      e.preventDefault();
      act(e.key==='Escape'?'Esc':'Enter');
    }
  };
  box.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.keypress)act(button.dataset.keypress);
    if(button.dataset.row!=null){
      editing=false;
      prompt.value='';
      caption.textContent=tip;
      choose(+button.dataset.row);
      draw();
    }
    if(prompt.isConnected)prompt.focus({preventScroll:true});
  };
  // The space probe follows the preview height even on a height-only resize.
  const observer=new ResizeObserver(()=>{
    if(!space.isConnected)observer.disconnect();
    else draw();
  });
  observer.observe(space);
  draw();
}
