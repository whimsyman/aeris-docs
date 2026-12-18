import {$,esc,icon,toggleNav} from './ui.js';

// Keep both "ToolContext" and the words "tool context" searchable.
const normalize = text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\p{N}#]+/gu,' ').replace(/\bcolour/g,'color').replace(/\bcustomis/g,'customiz').trim();
function terms(text){
  const split=text.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2');
  return ' '+normalize(text)+' '+normalize(split)+' ';
}
const appearanceTerms=' appearance customize customization theme themes dark light mode colors palette fonts icons typography title menu layout ';
function indexEntry([title,url,group,glyph,body='']){
  const command=url.startsWith('#/commands/');
  const appearance=url==='#/appearance'||url==='#/starter/appearance';
  const name=normalize(title);
  const id=command?normalize(group):'';
  const primary=terms(title+(command?' '+group:''));
  const category=terms(group)+(appearance?' desktop gui windows console terminal cli ':'');
  const content=terms(body.replace(/"(code|label|lang|table|tip|screens)":/g,' '));
  return {title,url,group,glyph,name,id,primary,category,content,appearance};
}
function score(entry,input,words){
  if(entry.name===input||entry.id===input)return 10000;
  let total=entry.name.startsWith(input)?24:entry.primary.includes(' '+input+' ')?16:0;
  for(const word of words){
    const prefix=' '+word;
    if(entry.primary.includes(prefix+' '))total+=18;
    else if(entry.primary.includes(prefix))total+=13;
    else if(entry.appearance&&appearanceTerms.includes(prefix))total+=entry.url==='#/appearance'?12:10;
    else if(entry.primary.includes(word))total+=9;
    else if(word==='search'&&entry.primary.includes(' find '))total+=8;
    else if(entry.category.includes(prefix))total+=7;
    else if(entry.category.includes(word))total+=5;
    else if(entry.content.includes(prefix))total+=2;
    else if(word.length<3||!entry.content.includes(word))return -1;
  }
  return total;
}

export function initSearch(entries) {
  const dialog=$('#dialog'),query=$('#query'),results=$('#matches'),trigger=$('#search');
  const index=entries.map(indexEntry);
  const shortcuts=['quickstart','starter','appearance','cli','gui','api','commands','downloads']
    .map(route=>index.find(entry=>entry.url==='#/'+route)).filter(Boolean);
  const clear=document.createElement('button');
  clear.id='clear-query';
  clear.setAttribute('aria-label','Clear search');
  clear.textContent='×';
  query.after(clear);
  const status=document.createElement('span');
  status.setAttribute('role','status');
  $('.dialog-footer').append(status);
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',dialog.id);
  query.type='text';
  query.inputMode='search';
  query.setAttribute('role','combobox');
  query.setAttribute('aria-autocomplete','list');
  query.setAttribute('aria-controls',results.id);
  query.setAttribute('enterkeyhint','go');
  // Leave a gap between the caret and the empty field's hint.
  query.placeholder='\u2002Search the docs…';
  query.spellcheck=false;
  results.setAttribute('role','listbox');
  results.setAttribute('aria-label','Documentation results');

  let active;
  function select(option){
    active?.classList.remove('current');
    active?.setAttribute('aria-selected','false');
    active=option;
    if(active){
      active.classList.add('current');
      active.setAttribute('aria-selected','true');
      query.setAttribute('aria-activedescendant',active.id);
    }else query.removeAttribute('aria-activedescendant');
  }
  function refresh(){
    const input=normalize(query.value);
    const words=[...new Set(input.split(' '))];
    const hits=!query.value.trim()?shortcuts:!input?[]:index
      .map(entry=>({entry,rank:score(entry,input,words)}))
      .filter(hit=>hit.rank>=0).sort((a,b)=>b.rank-a.rank).map(hit=>hit.entry);
    clear.hidden=!query.value;
    results.innerHTML=hits.slice(0,45).map(({title,url,group,glyph},i)=>
      `<a class="match" id="match-${i}" role="option" aria-selected="false" tabindex="-1" href="${esc(url)}">
        ${icon(glyph)}<span>${esc(title)}</span><small>${esc(group)}</small></a>`
    ).join('');
    results.hidden=!hits.length;
    results.scrollTop=0;
    query.setAttribute('aria-expanded',String(!!hits.length));
    select(results.firstElementChild);
    status.textContent=!query.value.trim()?'Quick links':!hits.length?'No results. Try a shorter name or command ID.':
      hits.length>45?'Top 45 of '+hits.length:hits.length===1?'1 result':hits.length+' results';
  }
  // A phone's on-screen keyboard can cover part of the layout viewport.
  function fit(){
    if(window.visualViewport)dialog.style.setProperty('--visible-height',window.visualViewport.height+'px');
  }
  function open(){
    if(dialog.open){query.focus();query.select();return;}
    toggleNav(false);
    query.value='';
    refresh();
    fit();
    window.visualViewport?.addEventListener('resize',fit);
    dialog.showModal();
    query.focus();
  }
  dialog.onclose=()=>window.visualViewport?.removeEventListener('resize',fit);
  query.oninput=refresh;
  clear.onclick=()=>{query.value='';refresh();query.focus()};
  trigger.onclick=open;
  $('#escape').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target.closest('a')||e.target===dialog)dialog.close();
  };
  query.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();dialog.close();return;}
    if(!active)return;
    if(e.key==='Enter'){e.preventDefault();active.click();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      select(e.key==='ArrowDown'?active.nextElementSibling||results.firstElementChild:
        active.previousElementSibling||results.lastElementChild);
      active.scrollIntoView({block:'nearest'});
    }
  };
  if(/Mac/.test(navigator.platform)) $('#search kbd').textContent='⌘ K';
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented)return;
    if(e.key==='Escape'&&!dialog.open)toggleNav(false);
    if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||
        (e.key==='/'&&!dialog.open&&!e.target.isContentEditable&&!e.target.matches('input,select,textarea'))){
      e.preventDefault();open();
    }
  });
}
