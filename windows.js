import {esc} from './ui.js';

// The numbered menu as ConsoleKit draws it, in the palette the reader picked.
const menu=['Discord','Text & JSON','Generators','Conversions','Case & naming','Line tools'];
const terminal=()=>`<pre class="window mini-menu" aria-hidden="true"><b>╭──────────╮
│</b>  <strong>AERIS</strong>   <b>│
╰──────────╯</b>

${menu.map((name,i)=>`<b>[${i+1}]</b> ${esc(name)}`).join('\n')}

<i>[N] Next   [Q] Quit   Page 1/2</i>
<b>Choose &gt;</b> </pre>`;
const desktop=()=>'<img class="window" src="previews/library.png" width="1150" height="780" loading="lazy" alt="AERIS on Windows with a searchable list of tools and a sidebar of collections">';

export function showcases(){
  const link=(slug,name,desc,art)=>`<a href="#/${slug}" class="showcase">
    ${art()}<h3>${name}</h3><p>${desc}</p></a>`;
  return `<div class="showcases">
    ${link('cli','CLI multi-tools','Terminal menus, shortcuts and scripting on Windows, macOS and Linux.',terminal)}
    ${link('gui','GUI multi-tools','Native Windows apps with forms, custom views and background tasks.',desktop)}
  </div>`;
}
