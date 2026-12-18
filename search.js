import {$,esc,icon,toggleNav} from './ui.js';

export function initSearch(entries) {
  const dialog = $('#dialog'), query = $('#query'), results = $('#matches');
  const index = entries.map(([title,url,group,glyph,body=''])=>({
    title,url,group,glyph,primary:title.toLowerCase(),
    text:[title,group,body].join(' ').toLowerCase()
  }));
  let cursor=0;
  function refresh(){
    const input = query.value.toLowerCase().trim();
    const words = input.split(/\s+/);
    const hits = index.filter(i=>words.every(w=>i.text.includes(w))).map(i=>({
      ...i,score:i.primary===input || (i.group.toLowerCase()===input && i.url.startsWith('#/commands/'))?100:i.primary.startsWith(input)?50:i.primary.includes(input)?25:
          words.filter(w=>i.primary.includes(w)).length
    })).sort((a,b)=>b.score-a.score).slice(0,input?45:10);
    results.innerHTML = hits.map(({title,url,group,glyph})=>
      `<a class="match" href="${esc(url)}">${icon(glyph)}<span>${esc(title)}</span><small>${esc(group)}</small></a>`
    ).join('') || '<p class="small">No matches. Try a shorter name or a command ID.</p>';
    results.scrollTop=cursor=0;
    results.firstElementChild?.classList.add('current');
  }
  function open(){
    toggleNav(false);
    if(!dialog.open) dialog.showModal();
    query.value='';
    query.focus();
    refresh();
  }
  query.oninput=refresh;
  $('#search').onclick=open;
  $('#escape').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target.closest('a') || e.target===dialog) dialog.close();
  };
  query.onkeydown=e=>{
    const links=results.querySelectorAll('a');
    if(!links.length) return;
    if(e.key==='Enter') { e.preventDefault(); links[cursor].click(); }
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      links[cursor].classList.remove('current');
      cursor=(cursor+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;
      links[cursor].classList.add('current');
      links[cursor].scrollIntoView({block:'nearest'});
    }
  };
  if(/Mac/.test(navigator.platform)) $('#search kbd').textContent='⌘ K';
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !dialog.open) toggleNav(false);
    if(((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') ||
        (e.key==='/' && !dialog.open && !e.target.matches('input,select,textarea'))){
      e.preventDefault();open();
    }
  });
}
