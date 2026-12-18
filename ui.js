const paths = {
  menu:'M3 5h18M3 12h18M3 19h18',
  github:'M9 22v-3.6c-4 1.1-4.3-1.9-6-2.7M15 22v-4a3.4 3.4 0 0 0-1-2.5c3.3-.4 6.6-1.6 6.6-7a5.4 5.4 0 0 0-1.5-3.7A5.2 5.2 0 0 0 19 1.5c-1.5 0-3 1-3.8 1.5a13 13 0 0 0-6.4 0C8 2.5 6.5 1.5 5 1.5a5.2 5.2 0 0 0-.1 3.3 5.4 5.4 0 0 0-1.5 3.7c0 5.4 3.3 6.6 6.6 7A3.4 3.4 0 0 0 9 18',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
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

export function inline(str) {
  return esc(str).replace(/`([^`]+)`|\[([^\]]+)\]\(((?:https:\/\/|#\/)[^)\s]+)\)/g,
    (_,code,text,href) => code ? '<code>'+code+'</code>' : `<a href="${href}">${text}</a>`);
}

function highlight(code,lang) {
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
  const glyph = ['shell','powershell','bash'].includes(lang) ? 'terminal' : 'code';
  return `<div class="code"><div class="codehead">${icon(glyph)}${esc(label)}${copyButton('Copy')}</div>
    <pre class="${glyph}" tabindex="0"><code>${highlight(code,lang)}</code></pre></div>`;
}
export function table(head,rows,cls='') {
  const row = (items,cell) => '<tr>'+items.map(v=>`<${cell}>${v}</${cell}>`).join('')+'</tr>';
  return `<div class="table-scroll"><table class="${cls}"><thead>${row(head,'th')}</thead><tbody>${rows.map(r=>row(r,'td')).join('')}</tbody></table></div>`;
}
export function block(b) {
  if(typeof b === 'string') return `<p>${inline(b)}</p>`;
  if(b.code) return snippet(b.code,b.label,b.lang);
  if(b.tip) return `<div class="tip">${icon('info')}${inline(b.tip)}</div>`;
  if(b.table) return table(b.table[0].map(inline),b.table.slice(1).map(r=>r.map(inline)));
  throw Error('Unrecognized guide block');
}

export function initControls(){
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const theme = () => {
    const dark = document.documentElement.dataset.theme !== 'light';
    $('#theme').innerHTML = icon(dark?'sun':'moon');
    $('#theme').setAttribute('aria-label','Use '+(dark?'light':'dark')+' theme');
  };
  theme();
  $('#theme').onclick=()=>{
    const next = document.documentElement.dataset.theme === 'light'?'dark':'light';
    document.documentElement.dataset.theme = next;
    try{localStorage.setItem('aeris-theme',next)}catch{}
    theme();
  };
  $('#nav-toggle').onclick=()=>toggleNav(!document.body.classList.contains('nav-open'));
  $('#shade').onclick=()=>toggleNav(false);
  matchMedia('(max-width:940px)').addEventListener('change',()=>toggleNav(false));
  let timeout;
  $('#main').addEventListener('click',async event=>{
    const button = event.target.closest('.copy');
    if(!button) return;
    const src = button.closest('.code')?.querySelector('code') ?? button.closest('details').querySelector('summary');
    try{
      await navigator.clipboard.writeText(src.textContent);
      $('#status').textContent='Copied to clipboard';
    }catch{
      const range = document.createRange();
      range.selectNodeContents(src);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('#status').textContent='Text selected. Use Ctrl+C or ⌘C to copy.';
    }
    clearTimeout(timeout);
    timeout=setTimeout(()=>$('#status').textContent='',2100);
  });
}
export function toggleNav(open) {
  document.body.classList.toggle('nav-open',open);
  $('#nav-toggle').setAttribute('aria-expanded',open);
  $('#nav-toggle').setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
