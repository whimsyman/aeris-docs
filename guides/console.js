export default [
  {
    slug: 'console',
    title: 'Console design',
    summary: 'Open tools by number, page through large menus and customize how your terminal responds to resizing.',
    sections: [
      {
        title: 'Create the menu',
        blocks: [
          'In a .NET 10 console project with `Aeris.ConsoleKit` installed, replace `Program.cs` with this example. Pass `args` to the host so people can also launch a command by ID.',
          {
            label: 'Program.cs',
            lang: 'csharp',
            code: `using Aeris.ConsoleKit;

var app = new ConsoleApp("ORBIT") { Subtitle = "Writing tools" };
app.Menu.Group("Text", "Work with a line of text", group => group
    .Tool("upper", "Uppercase", "Change letters to capitals", ctx =>
    {
        var text = ctx.Ask("Text");
        ctx.Write(text.ToUpperInvariant());
    }, icon: "Aa", keywords: ["caps"]), icon: "≡");

return await app.RunAsync(args);`
          },
          'Run `dotnet run`. Type `1` to enter Text and `1` again to run Uppercase. Type `hello` at the text prompt and press Enter. You should see `HELLO`. Type `b` to return to Text and `b` again to reach Home. Type `q` to quit.',
          'Try `dotnet run -- --list` to see the IDs, then `dotnet run -- run upper` to start the uppercase tool directly. A direct command leaves its output in the shell.',
          { tip: 'The remaining examples go before `return await app.RunAsync(args);` unless labeled otherwise.' }
        ]
      },
      {
        title: 'Give your app a title',
        blocks: [
          'Numbered uses a one-line title. Turn the frame off with `app.Display.ShowFrame = false;` or choose Ascii for straight edges. For larger letters, choose Classic. Try these styles in the preview.',
          { table: [
            ['TitleStyle', 'Appearance'],
            ['Extruded', 'Unicode blocks with a gradient and offset shadow'],
            ['Outline', 'Thin strokes with rounded corners'],
            ['Ascii', 'Line lettering drawn with ASCII punctuation'],
            ['Block', 'Solid pixel lettering'],
            ['Compact', 'The original title on one line']
          ] },
          'Run `dotnet run -- --classic --title-style ascii` for one session. A short window switches to a smaller title. To generate the lettering as a plain string, call `BlockTitle.Render("ORBIT", TitleStyle.Extruded)`.',
          'Automatic lettering handles A–Z, digits, spaces, hyphens and periods. Extruded also handles `+ # _ & ! ? / :`. Unsupported titles keep their original text.',
          {
            label: 'Custom artwork',
            lang: 'csharp',
            code: `app.Display.Numbered = false;
app.Banner = """
    ◇  O R B I T
       Writing tools
    """;`
          },
          'Custom artwork overrides the style setting. Set `app.Banner = null;` for an ordinary heading. To use automatic lettering, leave the banner unset.'
        ]
      },
      {
        title: 'Adjust the layout and motion',
        blocks: [
          'Numbered fits as many choices as the window allows, with space for the prompt. Resize the terminal to change how many rows fit on a page. Item numbers stay the same.',
          {
            label: 'Display settings',
            lang: 'csharp',
            code: `app.Display.MaxWidth = 96;
app.Display.ShowIcons = true;
app.Display.ShowDescriptions = true;
app.Display.ShowPreview = false;
app.Display.Compact = false;
app.Display.Animate = true;
app.Display.AnimationMilliseconds = 350;`
          },
          '`ShowPreview` controls optional shortcuts in Numbered and the highlighted entry’s details in Classic. Use `--compact` to reduce spacing. For Classic, `--title-style compact` changes only the heading.',
          'In Classic, a keystroke skips the introductory animation. Use `--no-animation`, set `AERIS_REDUCE_MOTION=1` or set `Animate` to `false` to disable it. The host respects Windows animation settings and nonempty `NO_ANIMATION` and `NO_COLOR` variables. The latter also disables colors.'
        ]
      },
      {
        title: 'Create and remember a theme',
        blocks: [
          'Each palette uses 24-bit RGB values. Copy a preset with `with` and change just the colors you need. Give the theme a distinct name. The first theme is the default when no saved choice applies.',
          {
            label: 'Custom palette and local preferences',
            lang: 'csharp',
            code: `app.Themes.Insert(0, ConsoleTheme.Forge with
{
    Name = "Lagoon",
    Accent = 0x65E4D1,
    Secondary = 0xA8F4EB,
    Selection = 0x18433F,
    Background = 0x101D20
});

app.PreferencesPath = System.IO.Path.Combine(
    System.Environment.GetFolderPath(
        System.Environment.SpecialFolder.LocalApplicationData),
    "Orbit", "preferences.json");`
          },
          'Type `t` and the number beside Lagoon to apply the palette. Use `b` to leave the picker unchanged. The preferences file holds the theme, favorite tool IDs and any desktop appearance settings. Leave `PreferencesPath` unset to keep changes in memory. Try a session override with `--theme Lagoon`. See [numbered choices and prompts](#/appearance/terminal-menus).'
        ]
      },
      {
        title: 'Navigate and review results',
        blocks: [
          'The numbered menu opens an entry immediately when you type its displayed number. A menu with twelve choices labels them `01` through `12`. Type `01` for the first or `12` for the last. A lone `1` can start several numbers, so it waits for another digit. Enter can finish a partial number. Enter by itself opens nothing.',
          { table: [
            ['Input', 'Action'],
            ['`n` and `p`', 'Go to the next or previous page of a menu or long result.'],
            ['`b`', 'Return from a result to its menu, or from a submenu to its parent.'],
            ['`q`', 'Quit from a menu or result.'],
            ['`/` then a phrase and Enter', 'Show numbered search results. Try `/caps` in Orbit. Use Esc while typing to cancel the search.'],
            ['`f` then a tool number', 'Toggle a favorite. Starred tools appear under Favorites at Home.'],
            ['`t` then a theme number', 'Apply a theme.'],
            ['`?`', 'Toggle shortcut help.'],
            ['Esc during input', 'Cancel the prompt'],
            ['Ctrl+C during a tool', 'Request cancellation. Pass ctx.CancellationToken into long operations.']
          ] },
          'Try opening a large collection in a short window. Type `n` to see more choices. On the last page, `p` returns to the previous page of the same collection. Typing `b` takes you straight to its parent menu.',
          'At a text prompt, type your answer normally and press Enter. Menu commands such as `b` and `q` are ordinary letters inside a text answer.',
          'Finish multiline input with a period on its own line. Type `..` for a line containing a single period. Use `ctx.Write` and the other context output methods for messages you want available in result review.',
          'For arrow controls, launch with `--classic` or set `app.Display.Numbered = false;`. In Classic, use the arrows to move, Enter to open and Esc to return or quit at Home.',
          { tip: 'Redirecting input or output selects plain mode automatically. You can also pass `--plain`. Enter a number to open an item, `/query` to search, `f 2` to star item 2, `t` for themes, `b` to go back or `q` to quit. Use `:back` to cancel a prompt.' }
        ]
      },
      {
        title: 'Draw your own menu with ConsoleFrame',
        blocks: [
          'Set `app.Display.RenderMenu` to control the entire interactive menu. This opts into Classic navigation with arrow keys and a tracked selection. The host handles resizing and clears stale lines. Plain mode keeps its numbered layout.',
          {
            label: 'Compact custom renderer',
            lang: 'csharp',
            code: `app.Display.RenderMenu = frame =>
{
    var colors = frame.Theme;
    if (frame.Height >= 3)
        frame.Line($"ORBIT  /  {frame.Path}", colors.Accent, bold: true);

    bool showHelp = frame.Remaining >= 2;
    bool showNotice = frame.Notice != null && frame.Remaining >= 3;
    int reserved = (showHelp ? 1 : 0) + (showNotice ? 1 : 0);

    if (frame.Rows.Count == 0) frame.Line("No matches", colors.Muted);
    foreach (var (entry, number, active) in frame.Visible(reserved))
    {
        var marker = active ? ">" : " ";
        var star = entry.Starred ? "*" : " ";
        frame.Line($"{marker} {number,2} {star} {entry.Name}  {entry.Detail}",
            active ? colors.Accent : colors.Text,
            active ? colors.Selection : null, active);
    }

    if (showNotice) frame.Line(frame.Notice!, colors.Warning);
    if (showHelp) frame.Line(frame.Help, colors.Muted);
};`
          },
          'Use `frame.Width` and `frame.Height` for the available columns and rows. `Line` clips text and accepts optional foreground and background colors. `Visible` keeps the selection in view after reserving footer lines. Its numbers start at one, while `frame.Index` starts at zero.',
          'A renderer can run many times during startup. Read `frame.Animation` for progress from 0 to 1. It stays at 1 when animation is disabled. Keep I/O and prompts inside tool handlers so redraws remain quick.'
        ]
      }
    ]
  }
];
