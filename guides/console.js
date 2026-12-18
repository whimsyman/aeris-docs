export default [
  {
    slug: 'console',
    title: 'Console design',
    summary: 'Build a keyboard-driven console with generated lettering, live theme previews and layouts that adjust as the window changes.',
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
          'Use `dotnet run` to explore the menu. Try `dotnet run -- --list` to see the IDs, then `dotnet run -- run upper` to start the uppercase tool directly. A direct command leaves its output in the shell.',
          { tip: 'The remaining examples go before `return await app.RunAsync(args);` unless labeled otherwise.' }
        ]
      },
      {
        title: 'Give your app a title',
        blocks: [
          'The constructor sets the window title and generates the banner. The default `Extruded` style uses a bright face and a shaded lower edge. A narrower version fits smaller windows when possible. Short windows switch to a single line.',
          { table: [
            ['TitleStyle', 'Appearance'],
            ['Extruded', 'Unicode blocks with a gradient and offset shadow'],
            ['Outline', 'Thin strokes with rounded corners'],
            ['Ascii', 'Line lettering drawn with ASCII punctuation'],
            ['Block', 'Solid pixel lettering'],
            ['Compact', 'The original title on one line']
          ] },
          'Set `app.Display.TitleStyle = TitleStyle.Outline;` or try `dotnet run -- --title-style ascii` for one session. To generate the lettering as a plain string, call `BlockTitle.Render("ORBIT", TitleStyle.Extruded)`.',
          'Automatic lettering handles A–Z, digits, spaces, hyphens and periods. Extruded also handles `+ # _ & ! ? / :`. Unsupported titles keep their original text.',
          {
            label: 'Custom artwork',
            lang: 'csharp',
            code: `app.Banner = """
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
          'Resize the terminal to see the menu reflow. The selection stays visible as rows move in and out of view. These settings control the default layout.',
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
          'The preview shows information about the selected entry above the shortcuts. Use `--compact` for tighter rows and a one-line heading. `--title-style compact` changes only the heading.',
          'A keystroke skips the introductory animation. Use `--no-animation`, set `AERIS_REDUCE_MOTION=1` or set `Animate` to `false` to disable it. The host respects Windows animation settings and nonempty `NO_ANIMATION` and `NO_COLOR` variables. The latter also disables colors.'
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
          'Press `T` and move through the previews. Enter saves the choice and Esc returns to the previous theme. The preferences file holds the theme, favorite tool IDs and any desktop appearance settings. Leave `PreferencesPath` unset to keep changes in memory. Try a session override with `--theme Lagoon`. For a smaller menu, see [numbered choices and prompts](#/appearance/terminal-menus).'
        ]
      },
      {
        title: 'Navigate and review results',
        blocks: [
          { table: [
            ['Input', 'Action'],
            ['↑ ↓, Home, End, Page Up, Page Down', 'Move the selection'],
            ['Enter or →', 'Open a group or run the selected tool'],
            ['Number', 'Open a numbered item. Type 01 in a long menu or press Enter to accept 1.'],
            ['← or Esc', 'Go back. Esc at Home exits.'],
            ['/', 'Search across groups, names, IDs, descriptions and keywords'],
            ['F', 'Star or unstar a tool in its group. Favorites appear on Home.'],
            ['Esc during input', 'Cancel the prompt'],
            ['Ctrl+C during a tool', 'Request cancellation. Pass ctx.CancellationToken into long operations.'],
            ['↑ ↓ or Page Up and Page Down after a tool', 'Review output. Home and End jump to the first and last pages.'],
            ['Enter after a tool', 'Return to the menu']
          ] },
          'Finish multiline input with a period on its own line. Type `..` for a line containing a single period. Use `ctx.Write` and the other context output methods for messages you want available in result review.',
          { tip: 'Redirecting input or output selects plain mode automatically. You can also pass `--plain`. Enter a number to open an item, `/query` to search, `f 2` to star item 2, `t` for themes, `b` to go back or `q` to quit. Use `:back` to cancel a prompt.' }
        ]
      },
      {
        title: 'Draw your own menu with ConsoleFrame',
        blocks: [
          'Set `app.Display.RenderMenu` to control the entire interactive menu. The host still reads keys, tracks selection, handles resizing and clears stale lines. Plain mode keeps its numbered layout.',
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
