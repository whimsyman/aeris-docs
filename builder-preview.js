import {esc,icon} from './ui.js';
import {menuItems,modules,packageOf} from './builder-model.js';
import {colors} from './appearance-model.js';

const symbols={'Case & naming':'Aa',Colors:'◐',Conversions:'⇄',Discord:'◈',Telegram:'↗',Planning:'▦',Generators:'✧','Text & JSON':'{}',Tables:'▦',Files:'▤','Data analysis':'∑',Encoding:'%', 'Line tools':'↕'};
const media=p=>p.host==='both'?['cli','gui']:[p.host];
export function preview(target,p,commands){
  const all=menuItems(p,commands), hosts=media(p);
  const c=colors(p);
  let host=hosts.includes(target.dataset.mode)?target.dataset.mode:hosts[0];
  let group=target.dataset.group||'',id=target.dataset.command;
  const categories=[...new Set(all.map(t=>t.group))].filter(g=>g!=='Home');
  if(!categories.includes(group))group='';
  const home=[];
  for(const item of all){
    if(item.group==='Home') home.push(item);
    else if(!home.some(t=>t.open===item.group)){
      const count=all.filter(t=>t.group===item.group).length;
      home.push({name:item.group,open:item.group,description:count===1?'1 tool':count+' tools'});
    }
  }
  const rows=()=>group?all.filter(t=>t.group===group):host==='gui'?all:home;
  function draw(){
    target.dataset.mode=host;
    target.dataset.group=group;
    const items=rows();
    const tool=items.find(t=>t.id===id&&id);
    const module=tool&&modules.find(m=>m.pkg===packageOf(tool));
    const isCli=host==='cli';
    const heading=p.compact?'Compact':p.title;
    const title=esc(p.name||'Untitled');
    const numbered=isCli&&p.mode==='Numbered';
    const banner=esc(p.banner)||title;
    const mark=({Tools:'wrench',Code:'braces'})[p.mark]||p.mark.toLowerCase();
    const main=items.map((t,i)=>{
      const glyph=t.icon||symbols[t.open||t.group]||'◆';
      return `<button type="button" data-row="${i}" class="fake-row${(tool?tool===t:i===0)&&isCli||t===tool?' chosen':''}">
        ${isCli?`<small>${numbered?'['+(i+1)+']':String(i+1).padStart(2,'0')}</small>`:''}
        ${(isCli?p.cliIcons:p.icons)?`<b>${esc(glyph)}</b>`:''}<span>${esc(t.name)}</span>
        ${(isCli?p.cliDescriptions:p.descriptions)?`<em>${esc(t.description)}</em>`:''}
        ${(t.open&&!numbered||!isCli&&p.details)?'›':''}</button>`;
    }).join('')||'<p class="empty">Choose a command or add a custom tool.</p>';
    const chooser=hosts.length>1?`<div class="host-switch">${hosts.map(h=>`<button data-mode="${h}" aria-pressed="${h===host}">${h.toUpperCase()}</button>`).join('')}</div>`:'';
    const toolbar=`<div class="mock-title">${icon(isCli?'terminal':mark)} ${!isCli&&p.brand==='Banner'?banner:title} <span>—　□　×</span></div>`;
    const body=numbered?`<div class="numbered-box ${p.compact?'dense':''}">
      <strong class="${p.frame?'framed':''} ${p.title==='Ascii'?'ascii':''}">${banner}${group?' / '+esc(group):''}</strong>
      <div class="mock-list">${main}
      <button class="fake-row" data-back ${group?'':'disabled'}><small>[0]</small> ${group?'Back':'Exit'}</button></div>
      ${p.hints?'<div class="keys">/ Search　 T Theme　 Esc Back</div>':''}
      <div class="mock-prompt">${esc(p.prompt)} &gt; <span>▏</span></div></div>`:isCli?`<div class="console-box">
        <div class="type-${p.banner?'Compact':heading}">${banner}</div>
        <div class="mock-line">${esc(p.subtitle)}<span>${esc(p.theme)}</span></div>
        <div class="mock-line">${group?'<button data-back>‹ Home</button><span>'+esc(group)+'</span>':'Home'}</div>
        <div class="mock-list ${p.compact?'dense':''}">${main}</div>
        <div class="mock-foot">↑↓ Move　 Enter Open　 / Search　 Esc Back</div></div>`:
      `<div class="gui-box"><aside>${['',...categories].map((name,i)=>`<button data-group="${i}" class="${name===group?'chosen':''}">${esc(name||'All tools')}</button>`).join('')}</aside>
       <div><strong>${esc(group||'All tools')}</strong><div class="mock-list ${p.layout} ${p.dense?'tight':''}" style="--cols:${Math.min(3,Math.max(1,p.columns||1))}">${main}</div></div></div>`;
    target.innerHTML=`<div class="preview-label"><strong>Menu preview</strong>${chooser}</div>
      <div class="mock ${isCli?'terminal-window':'desktop-window'}" style="--a:${c.Accent};--base:${c.Background};--fg:${c.Text};--selected:${c.Selection};--faint:${c.Muted};--corner:${p.radius}px">${toolbar}${body}</div>
      <div class="preview-caption">${tool?`<code>${esc(tool.id)}</code> · ${esc(tool.description)} ${module?`<a href="#/${module.guide}">Guide →</a>`:''}`:'Select an entry to inspect the menu. Layout is approximate.'}
        ${isCli?'':' <a href="#/gallery">See Windows screenshots →</a>'}</div>`;
    const mock=target.querySelector('.mock');
    mock.style.fontFamily=JSON.stringify(isCli?p.terminalFont:p.font)+(isCli?', monospace':', sans-serif');
    target.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const d=b.dataset;
      if(d.mode){host=d.mode;group='';id=''}
      else if(d.row!=null){
        const t=items[+d.row];
        if(t.open){group=t.open;id=''}else id=t.id;
      }else {group=d.group>0?categories[d.group-1]:'';id=''}
      target.dataset.command=id||'';
      const top=target.querySelector('.mock-list').scrollTop;
      draw();
      if(id)target.querySelector('.mock-list').scrollTop=top;
    });
  }
  draw();
}
