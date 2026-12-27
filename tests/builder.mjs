// From the docs root, run node tests/builder.mjs with Node.js 24.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  fresh, importProject, createFiles, selectedModules, menuItems, modules, sends
} from '../builder-model.js';
import {colors, contrastNote, roles, themes} from '../appearance-model.js';

const load = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const commands = load('commands');
const {version, packages} = load('release');
const build = settings => createFiles(settings, commands, version);
const restore = settings => importProject(JSON.stringify(settings), commands);

// Check the actual download manifest so omissions in either direction are visible.
function project(changes = {}) {
  const settings = {...fresh(commands), ...changes};
  const files = build(settings);
  const imported = importProject(files['aeris.json'], commands);
  assert.deepEqual(imported, settings);
  // Imported objects can have their keys in a different order.
  const regenerated = build(imported);
  for (const [name, content] of Object.entries(files)) {
    if (name !== 'aeris.json') assert.equal(regenerated[name], content, name);
  }
  return files;
}

for (const [host, entry] of [
  ['cli', 'await app.RunAsync(args)'],
  ['gui', 'app.RunDesktop(window)'],
  ['both', 'await app.RunWithDesktopAsync(args, window)']
]) {
  test(`${host} project files and manifest round trip`, () => {
    const files = project({host, name:'Atlas', picked:['file.info']});
    const desktop = host !== 'cli';
    const expected = ['Program.cs', 'CustomTools.cs', 'Atlas.csproj', 'README.md', 'NuGet.Config', 'aeris.json'];
    if (host !== 'gui') expected.push('terminal-font.json');
    assert.deepEqual(Object.keys(files).sort(), expected.sort());
    assert.ok(files['Program.cs'].includes(`return ${entry};`));
    assert.equal(files['Program.cs'].includes('new DesktopOptions'), desktop);
    assert.equal(files['Program.cs'].includes('app.Display.Numbered'), host !== 'gui');
    const xml = files['Atlas.csproj'];
    assert.ok(xml.includes(`<OutputType>${host === 'gui' ? 'WinExe' : 'Exe'}</OutputType>`));
    assert.ok(xml.includes(`<TargetFramework>net10.0${desktop ? '-windows' : ''}</TargetFramework>`));
    assert.equal(xml.includes('<UseWPF>true</UseWPF>'), desktop);
    assert.equal(xml.includes('<DisableWinExeOutputInference>true'), host === 'both');
    const refs = [...xml.matchAll(/<PackageReference Include="([^"]+)" Version="([^"]+)"/g)];
    assert.deepEqual(refs.map(m => m.slice(1)), [
      [desktop ? 'Aeris.Desktop' : 'Aeris.ConsoleKit', version], ['Aeris.Files', version]
    ]);
    assert.match(files['NuGet.Config'], /<package pattern="Aeris\.\*"/);
  });
}

test('the complete command catalog maps to published modules in both menu layouts', () => {
  const ids = commands.map(c => c.id);
  assert.ok(ids.length);
  assert.equal(new Set(ids.map(id => id.toLowerCase())).size, ids.length);
  for (const id of sends) {
    assert.ok(ids.includes(id), id);
    assert.ok(!fresh(commands).picked.includes(id), id);
  }
  const settings = {...fresh(commands), picked:ids, host:'both'};
  const selected = selectedModules(settings, commands);
  assert.equal(selected.length, modules.length);
  assert.deepEqual(selected.flatMap(m => m.commands.map(c => c.id)).sort(), [...ids].sort());
  for (const flat of [true, false]) {
    const files = project({...settings, flat});
    const menu = menuItems({...settings, flat}, commands);
    assert.deepEqual(menu.map(c => c.id).sort(), [...ids].sort());
    if (flat) assert.ok(menu.every(c => c.group === 'Home'));
    for (const {pkg, type} of selected) {
      assert.ok(packages.some(p => p.id === 'Aeris.' + pkg), pkg);
      assert.ok(files['FieldKit.csproj'].includes(`Include="Aeris.${pkg}"`), pkg);
      assert.ok(files['Program.cs'].includes(`app.Menu.${flat ? 'Pick' : 'AddOnly'}(new ${type}()`), type);
    }
    for (const id of ids) assert.equal(files['Program.cs'].split(JSON.stringify(id)).length, 2, id);
  }
});

test('v1 projects keep classic CLI styling, icon preferences and the old accent', () => {
  const legacy = {
    schema:1, name:'Orbit', subtitle:'Office', host:'both', theme:'Forge', accent:'#de7f24',
    title:'Outline', layout:'Grid', motion:true, icons:true, descriptions:false, preferences:false,
    width:940, height:640, columns:2, terminalWidth:96, compact:false, flat:false,
    picked:['text.stats'], custom:[]
  };
  const settings = restore(legacy);
  assert.equal(settings.schema, 2);
  assert.equal(settings.mode, 'Classic');
  assert.equal(settings.cliIcons, true);
  assert.equal(settings.cliDescriptions, false);
  assert.equal(settings.themeChosen, true);
  assert.equal(settings.theme, 'Forge');
  assert.deepEqual(settings.colors, {Forge:{Accent:'#de7f24'}});
  assert.ok(!('accent' in settings));
  assert.match(project(settings)['Program.cs'], /ConsoleTheme\.Forge with \{ Accent = 0xDE7F24 \}/);
  assert.deepEqual(restore({...legacy, accent:''}).colors, {});
  assert.throws(() => restore({...legacy, accent:'#abc'}));
});

test('the site stylesheet repeats the console palettes exactly', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const names = {accent:'Accent', second:'Secondary', select:'Selection', fg:'Text', dim:'Muted', base:'Background', good:'Success', warn:'Warning'};
  const read = block => Object.fromEntries([...block.matchAll(/--([a-z]+):(#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]));
  const fallback = read(css.match(/^:root\{(--accent[^}]*)\}/m)[1]);
  for (const [name, palette] of Object.entries(themes)) {
    const used = {...fallback, ...read(css.match(new RegExp(`data-palette=${name}\\]\\{([^}]*)`))[1])};
    for (const [key, role] of Object.entries(names)) assert.equal(used[key], palette[role].toLowerCase(), `${name} ${role}`);
    assert.ok(page.match(/\/\^\(([^)]+)\)\$\//)[1].split('|').includes(name), name + ' can be restored');
  }
});

test('the opening theme comes first, only enabled themes ship and edits stay separate', () => {
  const edits = {Paper:{Accent:'#0012ff'}, Forge:{Muted:'#c0ffee'}, Ink:{Text:'#111111'}};
  const settings = {theme:'Paper', enabled:['Forge','Paper'], colors:edits};
  const code = project(settings)['Program.cs'];
  assert.match(code, /app\.Themes\.Clear\(\)/);
  assert.deepEqual(code.match(/app\.Themes\.Add\(.+\);/g), [
    'app.Themes.Add(ConsoleTheme.Paper with { Accent = 0x0012FF });',
    'app.Themes.Add(ConsoleTheme.Forge with { Muted = 0xC0FFEE });'
  ]);
  assert.deepEqual(colors(settings), {...themes.Paper, Accent:'#0012ff'});
  assert.deepEqual(colors(settings,'Forge'), {...themes.Forge, Muted:'#c0ffee'});
  assert.ok(contrastNote({...themes.Paper, Text:themes.Paper.Background}));
  const all = Object.fromEntries(roles.map(role => [role,'#aabbcc']));
  const program = project({theme:'Ink', enabled:['Ink'], colors:{Ink:all}})['Program.cs'];
  for (const role of roles) assert.ok(program.includes(role + ' = 0xAABBCC'), role);
});

test('desktop styles and terminal fonts are independent', () => {
  const files = project({
    host:'both', font:'Aptos', codeFont:'Fira Code', mark:'Calendar', dense:true,
    terminalFont:'JetBrains Mono', terminalSize:15, mode:'Numbered', frame:false, prompt:'Pick'
  });
  const code = files['Program.cs'];
  assert.match(code, /Font = "Aptos, Segoe UI"/);
  assert.match(code, /CodeFont = "Fira Code, Consolas"/);
  assert.match(code, /Mark = DesktopMark\.Calendar/);
  assert.match(code, /Compact = true/);
  assert.match(code, /app\.Display\.Numbered = true/);
  assert.match(code, /app\.Display\.ShowFrame = false/);
  assert.match(code, /app\.Display\.Prompt = "Pick"/);
  assert.deepEqual(JSON.parse(files['terminal-font.json']), {font:{face:'JetBrains Mono', size:15}});
  const classic = project({mode:'Classic', title:'Block', hints:false})['Program.cs'];
  assert.match(classic, /app\.Display\.Numbered = false/);
  assert.match(classic, /app\.Display\.TitleStyle = TitleStyle\.Block/);
  assert.match(classic, /app\.Display\.ShowPreview = false/);
});

const label = {
  name:'Shipping label', id:'shipping.label', group:'Packing', icon:'P', description:'Print a parcel label',
  fields:[
    {kind:'Text', label:'Order "ID"', choices:''},
    {kind:'Choice', label:'Delivery', choices:'Standard | Express'},
    {kind:'Integer', label:'Boxes', choices:''}
  ],
  output:'{2} / {1} / boxes {3}', transform:'Uppercase'
};

test('custom-only forms emit escaped labels and results in template order', () => {
  const files = project({picked:[], custom:[label]});
  const code = files['CustomTools.cs'];
  assert.ok(code.includes('.Text("1", "Order \\"ID\\"")'));
  assert.ok(code.includes('.Choice("2", "Delivery", "Standard", "Express")'));
  assert.ok(code.includes('.Integer("3", "Boxes")'));
  assert.ok(code.includes('var result = answers["2"] + " / " + answers["1"] + " / boxes " + answers["3"];'));
  assert.ok(code.includes('ctx.Write(result.ToUpperInvariant());'));
  assert.doesNotMatch(files['Program.cs'], /app\.Menu\.(AddOnly|Pick)/);
});

test('invalid project files are rejected both during import and before generation', () => {
  const invalid = [
    {schema:99}, {name:'../Atlas'}, {picked:[]}, {picked:['unknown.id']}, {picked:['uuid','uuid']},
    {custom:[{...label,id:'JSON.FORMAT'}]}, {custom:[{...label,id:'bad id'}]},
    {custom:[label, {...label,id:'Shipping.Label'}]}, {custom:[{...label,output:'{4}'}]},
    {enabled:[]}, {theme:'Ink',enabled:['Forge']}, {enabled:['Ink','Ink']}, {enabled:['Ink','Unknown']},
    {colors:{Ink:{Accent:'#abc'}}}, {colors:{Paper:{Text:'#abcdef;'}}}, {colors:{Ink:{Border:'#123456'}}},
    {font:'  '}, {font:'a'.repeat(71)}, {codeFont:'Aptos\\file'}, {terminalFont:'Mono\n12'},
    {terminalSize:0}, {mark:'Missing'}, {mode:'Unknown'}, {prompt:'Pick\none'}
  ];
  for (const changes of invalid) {
    const settings = {...fresh(commands), ...changes};
    const message = JSON.stringify(changes);
    assert.throws(() => restore(settings), Error, message);
    assert.throws(() => build(settings), Error, message);
  }
});
