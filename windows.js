import {esc,icon} from './ui.js';
import titles from './titles.js';

// Use the real block characters from the title preview. Each one occupies
// a fixed cell, even on a device with a proportional fallback font.
function wordmark(){
  return titles.Extruded.split('\n').map((line,y)=>{
    const color=['#ffca92','#ffba7c','#ffa668','#ff9252','#ff7946','#713f2c'][y];
    const runs=Array.from(line,(char,x)=>{
      if(char===' ')return '';
      const h=['█','░','▒'].includes(char)?10:5;
      const fill=char==='░'?'#693b2d':char==='▒'?'#a95332':color;
      return `<rect x="${x*5.6}" y="${y*10+(char==='▄'?5:0)}" width="5.7" height="${h}" fill="${fill}"/>`;
    });
    return runs.join('');
  }).join('');
}
const controls = `<g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M352 16h8m18-4h7v7h-7zm25 0 7 7m0-7-7 7"/></g>`;
const terminal=()=>`<svg viewBox="0 0 432 234" aria-hidden="true" class="window term" font-family="Consolas,monospace" fill="#eeeae3">
  <path fill="#1b1b1e" d="M0 0h432v234H0z"/><path fill="#2b2b30" d="M0 0h432v31H0z"/>
  <path stroke="#e4ded9" fill="none" stroke-width="1.6" d="M15 11l5 5-5 5m8 0h6"/>
  <text font-size="12" x="41" y="20">AERIS / Home</text>
  <g color="#b3b1af">${controls}</g>
  <g transform="translate(20 49) scale(.83)">${wordmark()}</g>
  <g font-size="12"><text x="20" y="119" fill="#beb9b3">Personal toolkit</text>
  <text x="411" y="119" text-anchor="end" fill="#ffad81">◆ Forge</text>
  <path stroke="#575151" d="M20 129h392"/>
  <rect x="20" y="141" width="392" height="21" fill="#483127"/><path fill="#ffa475" d="M20 141h3v21h-3z"/>
  ${['Text & JSON','Generators','Conversions'].map((name,i)=>`<g transform="translate(0 ${156+i*25})" fill="${i?'#e8e5e3':'#ffa475'}">
    <text x="32">0${i+1}</text><text x="66" font-weight="bold">${esc(name)}</text>
    <text x="193" fill="${i?'#b7b3af':'#fff4e7'}">${['Format and measure text','Create UUIDs','Convert units'][i]}</text><text x="393">›</text>
  </g>`).join('')}</g></svg>`;

function glyph(name,x,y,color='#565a63',scale=.72){
  return `<g transform="translate(${x} ${y}) scale(${scale})" color="${color}">${icon(name).replace('<svg ','<svg width="24" height="24" ')}</g>`;
}
function desktop(){
  const links=[['grid','All tools'],['star','Favorites'],['code','Text & JSON'],['bolt','Generators'],['arrows','Conversions']];
  const items=[['text','Text statistics'],['code','Format JSON'],['bolt','UUID generator'],['arrows','Unit converter']];
  return `<svg viewBox="0 0 432 234" aria-hidden="true" class="window desktop" font-family="Segoe UI,Arial,sans-serif" fill="#26262a">
    <rect width="432" height="234" fill="#faf9f7"/>
    <path fill="#edece9" d="M0 0h121v234H0z"/><path stroke="#deddd9" d="M121 0v234"/>
    <path fill="#e45726" d="m14 33 9-19h5l-9 19zm12-11 3-6 8 17h-5zm-5 11 3-6 3 6z"/>
    <text x="43" y="30" font-size="17" letter-spacing="1.4" font-weight="700">AERIS</text>
    <rect x="9" y="48" width="103" height="26" rx="4" fill="#f7daca"/>
    ${links.map(([key,label],n)=>{
      const y=61+29*n+(n>1?10:0), color=n?'#4a4947':'#ad3814';
      return glyph(key,16,y-7,color,.6)+`<text x="38" y="${y+4}" font-size="11.8" font-weight="${n?'450':'600'}" fill="${color}">${esc(label)}</text>`;
    }).join('')}
    <path stroke="#d6d4d1" d="M15 109h91"/>
    <g color="#706e6a">${controls}</g>
    <g transform="translate(140 10)">
      <rect width="187" height="25" rx="5" fill="white" stroke="#dbdad6"/>
      ${glyph('search',9,6,'#7e7d79',.55)}
      <text x="30" y="17" fill="#767671" font-size="11.4">Search tools</text>
    </g>
    <text x="140" y="69" font-weight="650" font-size="19">All tools</text>
    <rect x="370" y="50" width="24" height="23" rx="4" fill="#f7daca"/>
    ${glyph('list',375,54,'#b64019',.64)}${glyph('grid',398,54,'#7b7974',.64)}
    ${items.map(([key,name],i)=>`<g transform="translate(140 ${82+i*36})">
      <path stroke="#dfdfdc" d="M0 0h275"/>
      ${glyph(key,4,10,'#555557',.67)}${glyph('star',236,11,'#94918f',.56)}
      <text x="31" y="22" font-size="12.4" font-weight="550">${name}</text>
      <path stroke="#737375" d="m263 15 3 3-3 3" fill="none"/></g>`).join('')}
  </svg>`;
}

export function showcases(){
  const link=(slug,name,desc,art)=>`<a href="#/${slug}" class="showcase">
    ${art()}<h3>${name} ${icon('arrow')}</h3><p>${desc}</p></a>`;
  return `<div class="showcases">
    ${link('cli','CLI multi-tools','Terminal menus, shortcuts and scripting on Windows, macOS and Linux.',terminal)}
    ${link('gui','GUI multi-tools','Native Windows apps with forms, custom views and background tasks.',desktop)}
  </div>`;
}
