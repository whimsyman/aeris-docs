const cs=(label,code)=>({label,code,lang:'csharp'});

export default [{
  slug:'appearance',title:'Customize your toolkit',
  summary:'Choose the fonts, icon, colors and menu style for your CLI and Windows app. Use the builder for a new project or copy individual settings into Program.cs.',
  sections:[
    {title:'Where to make changes',blocks:[
      'Open [Appearance in the builder](#/starter/appearance). To see both sets of controls, choose CLI + GUI on the [Project tab](#/starter). The preview lets you open groups and inspect commands. The [desktop gallery](#/gallery) shows the actual Windows layout.',
      {table:[
        ['I want to change','Where to go'],
        ['My own installed app','Choose Appearance at the bottom of the Windows sidebar. Press `T` in a CLI menu to change themes.'],
        ['The starting palette or themes users can pick','[Theme menu](#/appearance/theme-menu)'],
        ['An individual color','[Colors](#/appearance/colors)'],
        ['Type, window icon or spacing','[Desktop settings](#/appearance/desktop-settings)'],
        ['Numbered choices, prompt or ASCII title','[Terminal menus](#/appearance/terminal-menus)'],
        ['Font in the terminal window','[Terminal font](#/appearance/terminal-font)'],
        ['A fully custom card, header or command view','[Custom rendering](#/appearance/custom-rendering)'],
        ['An older choice that keeps coming back','[Saved settings](#/appearance/saved-settings)']
      ]},
      'The builder writes your choices to `Program.cs` and `aeris.json`. Keep the JSON file for the next edit. Import settings also reads older 2.2 drafts, preserving their classic menu and accent. Handwritten C# changes stay in your project when you import a draft, so compare files before replacing them.'
    ]},
    {title:'Theme menu',blocks:[
      'Click a starting theme, then expand Theme menu. Uncheck any palettes you want to leave out. To remove the starting theme, choose another one first. Editing colors changes only the selected palette. Switch to another palette and back to compare.',
      {table:[
        ['Preset','Appearance'],['Ink','Violet on near black, the numbered CLI sample'],['Paper','Dark ink on off-white, the Windows sample'],
        ['Forge','Orange on graphite, the library default'],['Aurora','Teal and blue on navy'],['Ember','Peach and coral on brown'],
        ['Grove','Green and mint on deep green'],['Iris','Lavender and pink on violet']
      ]},
      'In C#, place this after creating `app` and before starting either host. The first entry is the fallback. Both the Windows theme menu and the CLI picker follow this list. Keep at least one palette and give each a distinct name.',
      cs('Offer two themes',`app.Themes.Clear();
app.Themes.Add(ConsoleTheme.Paper);
app.Themes.Add(ConsoleTheme.Ink);`),
      'Type `t` in a numbered menu and choose a theme by number. Use `b` to leave the list unchanged. In Classic, press T, preview with the arrow keys, then Enter to save or Esc to cancel. Use `--theme Ink` to try a theme for one run. An unavailable name returns usage error 2.'
    ]},
    {title:'Colors',blocks:[
      'Expand Colors in the builder and click a swatch or type a value such as `#4168B2`. In the Windows app, choose Appearance → Edit colors, enter the hex codes and select Apply colors. Reset colors restores the current project palette. The app checks text and accent contrast before saving.',
      {table:[
        ['Role','Where you see it'],
        ['Accent','Number labels, prompt, focus outlines, primary buttons and active navigation'],
        ['Secondary','Second color of the logo and terminal lettering'],
        ['Selection','Background of selected entries'],
        ['Text','Names, headings and ordinary output'],
        ['Muted','Descriptions, hints and secondary labels'],
        ['Background','Window and terminal surface'],
        ['Success, Warning, Error','Feedback from tools and the host']
      ]},
      'Use `0xRRGGBB` integers in C#. Start with a preset to keep defaults for any values you omit. This adds an alternative to the existing palettes.',
      cs('Add a custom palette',`app.Themes.Insert(0, ConsoleTheme.Ink with
{
    Name = "Dusk",
    Background = 0x101319,
    Text = 0xF0F3F8,
    Muted = 0xABB4C2,
    Accent = 0xA9C7FF,
    Secondary = 0xB7A4FF,
    Selection = 0x243550,
    Success = 0x77E0AB,
    Warning = 0xFFD077,
    Error = 0xFF9099
});`),
      'Check ordinary text against Background. Then check Text and Accent against Selection. Use [the API reference](#/api/ConsoleTheme) to look up a property.'
    ]},
    {title:'Desktop settings',blocks:[
      {screens:[['appearance','Windows Appearance page with seven theme previews, font selectors, window icons and library switches','Appearance',1150,780]]},
      'Choose Interface for the menu font, or Output for code, results and multiline input. Search the installed families, check the sample characters and select a row. Project default returns that font to the choice in C#. The builder accepts a suggested family or a font name you type. Fonts must be available on the target machine.',
      {table:[
        ['Builder control','C# and behavior'],
        ['Interface and output','`DesktopOptions.Font` and `DesktopOptions.CodeFont` accept a comma-separated list of families in fallback order.'],
        ['Window icon','`DesktopOptions.Mark` can be Aeris, Library, Star, Folder, Grid, Tools, Code or Calendar. It follows the active colors.'],
        ['Sidebar title','`DesktopOptions.TitleStyle` supports Wordmark, Ascii and Banner. Set `app.Banner` for custom text. A narrow sidebar keeps just the mark.'],
        ['Tool layout','`DesktopOptions.Layout` opens a List or Grid. The two buttons above the library switch views.'],
        ['Compact rows','`DesktopOptions.Compact` reduces vertical padding in list view.'],
        ['Tool icons and descriptions','`DesktopOptions.ShowIcons` and `DesktopOptions.ShowDescriptions` affect library entries.'],
        ['Counts, groups and arrows','`DesktopOptions.ShowDetails` adds sidebar counts, collection names on wide rows and action arrows.'],
        ['Header artwork','`DesktopOptions.ShowArtwork` enables the built-in illustration. Supply `DesktopOptions.Artwork` to draw your own.'],
        ['Window dimensions','`DesktopOptions.Width` and `DesktopOptions.Height` are initial sizes in device-independent pixels. AERIS fits them to the work area.'],
        ['Sidebar width','`DesktopOptions.SidebarWidth` defaults to 225. Below the sidebar width plus 530, the sidebar folds to icons.'],
        ['Minimum card width and maximum columns','`DesktopOptions.TileWidth` and `DesktopOptions.MaxColumns` control how many grid cards fit across.'],
        ['Corner radius','`DesktopOptions.Radius` uses 6 by default. Use 0 for square corners.'],
        ['Animations and page transition','`DesktopOptions.Animate` and `DesktopOptions.TransitionMilliseconds` control motion. Zero milliseconds skips the transition.']
      ]},
      'In a [Windows GUI project](#/gui), replace the lines that create the desktop options and launch the app. This opens a dense list and leaves the descriptions on.',
      cs('Program.cs · Windows GUI',`var window = new DesktopOptions
{
    Font = "Aptos, Segoe UI",
    CodeFont = "Cascadia Mono, Consolas",
    Mark = DesktopMark.Folder,
    Layout = LibraryLayout.List,
    Compact = true,
    ShowDetails = false,
    ShowArtwork = false,
    Radius = 4,
    Width = 980,
    Height = 680
};
return app.RunDesktop(window);`),
      'For a [dual-mode project](#/desktop), keep `return await app.RunWithDesktopAsync(args, window);` as the final line. Use `DesktopOptions.StartTool` to open a particular command. Use `DesktopOptions.Theme` to override the saved palette on launch.'
    ]},
    {title:'Terminal menus',blocks:[
      'Numbered opens an item as soon as you type its displayed digits. A short window splits a long menu into pages. Use `n` for next, `p` for previous, `b` for the parent menu and `q` to quit. Open [menu commands](#/console/navigate-and-review-results) for search, favorites and multi-digit choices.',
      {label:'Numbered menu · example',lang:'text',code:`╭────────────╮
│  Notebook  │
╰────────────╯

[1] Count words
[2] Format JSON
[Q] Quit

Choose >`},
      cs('Before RunAsync or RunWithDesktopAsync',`app.Themes.Remove(ConsoleTheme.Ink);
app.Themes.Insert(0, ConsoleTheme.Ink);
app.Display.Numbered = true;
app.Display.Prompt = "Choose";
app.Display.ShowFrame = true;
app.Display.ShowIcons = false;
app.Display.ShowDescriptions = false;
app.Display.ShowPreview = false;`),
      {table:[
        ['Setting','What changes'],
        ['`ConsoleDisplay.Numbered`','New apps start in Numbered. Set this to false for Classic with arrow navigation. Override for one run with `--numbered` or `--classic`.'],
        ['`ConsoleDisplay.Prompt` and `ConsoleDisplay.ShowFrame`','Change the text before > and the title frame. An empty prompt leaves only the marker.'],
        ['`ConsoleDisplay.TitleStyle`','Classic supports Extruded, Outline, Ascii, Block and Compact. Numbered uses one line and Ascii gives it straight borders. [Compare title styles](#/console/give-your-app-a-title).'],
        ['`app.Banner`','A custom title overrides generated lettering. Use one line for Numbered. Classic also accepts multiline art.'],
        ['`ConsoleDisplay.ShowPreview`','Toggle the shortcut hint in Numbered or context for the highlighted entry in Classic.'],
        ['`ConsoleDisplay.ShowIcons` and `ConsoleDisplay.ShowDescriptions`','Show an icon or explanation when space permits. Set a command icon using `icon: "Aa"` when registering it.'],
        ['`ConsoleDisplay.Compact` and `ConsoleDisplay.MaxWidth`','Remove extra spaces between sections, or cap the content width. The host adapts to smaller windows.'],
        ['`ConsoleDisplay.Animate` and `ConsoleDisplay.AnimationMilliseconds`','Enable or time the Classic title animation. The shared Animate switch also gates desktop motion.']
      ]},
      'Try `dotnet run -- --classic --title-style outline`. Clear a custom banner in the builder if you want automatic lettering. Redirected streams and `--plain` use line input with no terminal controls.'
    ]},
    {title:'Terminal font',blocks:[
      'Choose Terminal font and Font size in the builder. The ZIP includes `terminal-font.json` for CLI and dual-mode projects. For Windows Terminal, merge the font property into the profile you launch. Keep its other settings intact.',
      {label:'terminal-font.json',lang:'json',code:`{
  "font": {
    "face": "Cascadia Mono",
    "size": 12
  }
}`},
      'You can also select the family and point size in the profile’s Appearance settings. See [Microsoft’s Windows Terminal font reference](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance#font). Other terminals have their own font preferences. Pick a fixed-width family with box drawing characters, or choose Ascii. AERIS leaves terminal settings unchanged.'
    ]},
    {title:'Custom rendering',blocks:[
      'Use C# for an image of your own. Add a local `brand.png` to the project, set it to copy to the output folder, and assign it to the desktop options before launch.',
      {label:'Project file · inside Project',lang:'xml',code:`<ItemGroup>
  <None Update="brand.png" CopyToOutputDirectory="PreserveNewest" />
</ItemGroup>`},
      cs('Program.cs · after creating window',`var path = System.IO.Path.Combine(AppContext.BaseDirectory, "brand.png");
window.WindowIcon = new System.Windows.Media.Imaging.BitmapImage(
    new Uri(path, UriKind.Absolute));`),
      '`DesktopOptions.WindowIcon` takes precedence over Mark and hides the preset icon picker. This changes the running window. Use the project’s ApplicationIcon property and an .ico file to change the executable icon in File Explorer.',
      {table:[
        ['Extension point','Use it to replace'],
        ['`DesktopOptions.Brand`','Expanded sidebar title and logo'],
        ['`DesktopOptions.Icon`','Individual tool and group glyphs'],
        ['`DesktopOptions.Card`','The content of each tool entry'],
        ['`DesktopOptions.Views`','An entire command screen, while keeping the [console handler](#/views)'],
        ['`DesktopOptions.ConfigureWindow`','Window resources or behavior before display'],
        ['`ConsoleDisplay.RenderMenu`','The complete terminal menu. Supply a [custom renderer](#/cli-layout) to take precedence over both built-in styles.']
      ]}
    ]},
    {title:'Saved settings',blocks:[
      'Save appearance and favorites gives generated apps their own `preferences.json` under the local application data folder. Both hosts read theme names, color edits and favorite IDs. Windows also remembers the chosen view, font families, mark, density, visibility switches and motion. Prompt input and output are excluded.',
      'Reset in the desktop Appearance page restores project defaults for all palettes and window settings and keeps favorites. Reset colors restores just one palette. Use a distinct `ConsoleApp.PreferencesPath` for each independent project, or leave it unset for in-memory changes.',
      'An existing choice can explain why a newly built app opens in an older theme. Try `--theme Paper` if Paper is enabled, or reset the preferences from Appearance. Use `--no-animation` to test without motion.'
    ]}
  ]
}];
