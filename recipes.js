export const recipes = {
  'ConsoleDisplay.Numbered': {
    code: 'app.Display.Numbered = true;\napp.Display.ShowIcons = false;\napp.Display.ShowDescriptions = false;',
    note: 'Type the displayed number to open it. Use n and p to turn pages, b to go back and q to quit. A custom RenderMenu takes priority.'
  },
  'ConsoleDisplay.Prompt': {
    code: 'app.Display.Numbered = true;\napp.Display.Prompt = "Pick a tool";',
    note: 'The host adds the input marker. Use an empty string to show only the marker.'
  },
  'ConsoleDisplay.ShowFrame': {
    code: 'app.Display.Numbered = true;\napp.Display.ShowFrame = true;\napp.Display.TitleStyle = TitleStyle.Ascii;',
    note: 'Use simple ASCII borders around the single-line title. Small terminals drop the border to leave space for choices.'
  },
  'ConsoleDisplay.ShowPreview': {
    code: 'app.Display.ShowPreview = false;',
    note: 'Hide the numbered shortcut hint or the context preview in a classic menu.'
  },
  'ConsoleTheme.Ink': {
    code: 'app.Themes.Remove(ConsoleTheme.Ink);\napp.Themes.Insert(0, ConsoleTheme.Ink);',
    note: 'Start in violet on black. Saved user choices still take priority.'
  },
  'DesktopOptions.Mark': {
    code: 'options.Mark = DesktopMark.Calendar;',
    note: 'Choose a theme-aware symbol for the running window and sidebar. A WindowIcon image takes priority.'
  },
  'DesktopOptions.Compact': {
    code: 'options.Layout = LibraryLayout.List;\noptions.Compact = true;',
    note: 'Reduce vertical spacing between tool rows.'
  },
  'DesktopOptions.ShowDetails': {
    code: 'options.ShowDetails = true;',
    note: 'Display collection counts, arrows and group names where space permits.'
  },
  'DesktopOptions.CodeFont': {
    code: 'options.CodeFont = "JetBrains Mono, Cascadia Mono, Consolas";',
    note: 'Choose a preferred font for output and multiline input, followed by fallback families.'
  },
  'ToolMenu.ToolMenu': {
    code: 'var menu = new ToolMenu("Workshop");\nmenu.Tool("ping", "Ping", "Check the host", ctx => ctx.Success("Ready"));',
    note: 'Import `Aeris.Core` for a standalone menu. A ConsoleApp already has one at `app.Menu`.'
  },
  'ToolMenu.Tool': {
    code: String.raw`menu.Tool("title", "Title", "Trim a draft title", ctx =>
    ctx.Write(ctx.Ask("Title").Trim()), keywords: ["headline"]);

menu.Tool("timer", "Timer", "Wait one second", async ctx =>
{
    await Task.Delay(1000, ctx.CancellationToken);
    ctx.Success("Done");
});`,
    note: 'Use `menu` for the current ToolMenu. The first handler runs synchronously. The host awaits the second handler.'
  },
  'ToolMenu.Group': {
    code: String.raw`menu.Group("Notes", "Edit a short note", notes => notes
    .Tool("note.upper", "Uppercase", "Capitalize a line", ctx =>
        ctx.Write(ctx.Ask("Line").ToUpperInvariant())), icon: "Aa");`,
    note: 'Register children on `notes`. The return value of `Group` is the parent `menu`, ready for another group.'
  },
  'ToolMenu.Add': {
    code: 'menu.Group("Data", "Convert tables", group => group.Add(module));',
    note: 'Here `menu` is a ToolMenu and `module` implements IToolModule. The module registers its commands inside Data.'
  },
  'IToolModule.Register': {
    code: String.raw`public sealed class NoteTools : IToolModule
{
    public void Register(ToolMenu menu) =>
        menu.Tool("note", "Note", "Echo a line", ctx =>
            ctx.Write(ctx.Ask("Note")));
}`,
    note: 'Import `Aeris.Core` in this class file. In the host, register the module once with `app.Menu.Add(new NoteTools())`.'
  },
  'ToolMenu.Find': {
    code: String.raw`var match = menu.Find("note.upper");
if (match is not null) Console.WriteLine(match.Path);`,
    note: 'The lookup uses a case-insensitive ID across the tree containing `menu`. Missing IDs return `null`.'
  },
  'ToolMenu.Search': {
    code: String.raw`foreach (var hit in menu.Search("notes headline").Take(5))
    Console.WriteLine($"{hit.Id}  {hit.Path}");`,
    note: 'Search below `menu`. Both words must match, but one can occur in the group path and the other in the tool’s keywords.'
  },
  'ToolMenu.Tools': {
    code: 'var ids = menu.Tools.Select(t => t.Id).ToArray();\nConsole.WriteLine(string.Join(", ", ids));',
    note: 'Use `menu.Tools` to enumerate runnable commands, including those in nested groups.'
  },
  'ToolMenu.Items': {
    code: String.raw`foreach (var item in menu.Items)
    Console.WriteLine(item is ToolMenu ? $"[{item.Name}]" : item.Name);`,
    note: 'This prints one level of `menu` and puts brackets around groups.'
  },
  'MenuItem.Keywords': {
    code: String.raw`if (menu.Find("note.upper") is { } command)
    command.Keywords = [.. command.Keywords, "caps", "uppercase"];`,
    note: 'Use this after registration on `menu` to add search terms while keeping existing aliases.'
  },
  'Tool.InvokeAsync': {
    code: String.raw`var command = menu.Find("note.upper")
    ?? throw new InvalidOperationException("Missing command.");
var context = new ToolContext(ui);
await command.InvokeAsync(context);
if (context.HasErrors) Console.Error.WriteLine("Command failed.");`,
    note: 'In an async host, supply a ToolMenu named `menu` and an IToolUI named `ui`. Exceptions and cancellation propagate to the caller.'
  },

  'ToolContext.ToolContext': {
    code: 'using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));\nvar context = new ToolContext(ui, timeout.Token);',
    note: 'In a custom host, `ui` implements IToolUI. Pass the token to operations that support cancellation.'
  },
  'ToolContext.Ask': {
    code: String.raw`var name = ctx.Ask("Project", defaultValue: "Demo", validate: text =>
    text.Length <= 32 ? null : "Use at most 32 characters.");
ctx.Write(name.Trim());`,
    note: 'Inside a handler, `ctx` is the current ToolContext. Return `null` from validation to accept the answer.'
  },
  'ToolContext.AskInt': {
    code: 'int copies = ctx.AskInt("Copies", min: 1, max: 25, defaultValue: 3);\nctx.Write($"{copies * 2} labels");',
    note: 'In a tool handler, `ctx` asks again until the answer falls within the inclusive bounds. Keep the default in range too.'
  },
  'ToolContext.AskFile': {
    code: String.raw`var path = ctx.AskFile("CSV file", validate: value =>
    value.EndsWith(".csv", StringComparison.OrdinalIgnoreCase)
        ? null : "Choose a CSV file.");`,
    note: 'Use `ctx` in a handler. The desktop offers a file picker. Check for read errors when you open the file.'
  },
  'ToolContext.AskMultiline': {
    code: String.raw`var text = ctx.AskMultiline("One task per line");
var tasks = text.ReplaceLineEndings("\n").Split('\n');
ctx.Write($"{tasks.Count(s => !string.IsNullOrWhiteSpace(s))} tasks");`,
    note: 'In a handler, `ctx` accepts a block of text. A single dot on its own line ends console input.'
  },
  'ToolContext.AskSecret': {
    code: 'var destination = ctx.AskSecret("Webhook URL");',
    note: '`ctx` requests hidden input. Keep the returned value out of results, logs and validation messages.'
  },
  'ToolContext.Choose': {
    code: String.raw`int format = ctx.Choose("Format", "Text", "CSV");
string[] sizes = ["Small", "Medium", "Large"];
int size = ctx.Choose("Size", sizes, initialIndex: 1);
ctx.Write($"{(format == 0 ? "Text" : "CSV")} / {sizes[size]}");`,
    note: 'Both forms of `ctx.Choose` return a zero-based index. The second prompt starts on Medium.'
  },
  'ToolContext.Confirm': {
    code: String.raw`if (!ctx.Confirm("Keep this selection?"))
{
    ctx.Hint("Selection discarded.");
    return;
}
ctx.Success("Selection accepted.");`,
    note: 'Inside a tool handler, `ctx.Confirm` starts on No. Return early when the user declines.'
  },
  'ToolContext.CancellationToken': {
    code: 'int seconds = ctx.AskInt("Seconds", 1, 60);\nawait Task.Delay(TimeSpan.FromSeconds(seconds), ctx.CancellationToken);',
    note: 'In an async handler, pass the token from `ctx` to each cancellable operation. Let the host handle cancellation.'
  },
  'ToolContext.Progress': {
    code: String.raw`var bar = ctx.Progress("Elapsed");
for (int tick = 1; tick <= 10; tick++)
{
    await Task.Delay(100, ctx.CancellationToken);
    bar.Report(tick / 10d);
}`,
    note: 'Use `ctx` in an async handler. The floating-point denominator gives ten updates from 0.1 through 1.'
  },
  'ToolContext.Write': {
    code: 'ctx.Heading("Result");\nctx.Write("BOX-001");\nctx.Hint("Use this code on the package.");',
    note: 'In the desktop host, Copy result includes the code. The heading and hint stay on screen.'
  },
  'ToolContext.Success': {
    code: 'var count = ctx.AskInt("Pages", min: 1, max: 10000);\nctx.Success($"Sheets for double-sided printing: {(count + 1) / 2}");',
    note: 'Use `ctx` inside a tool handler. The desktop includes success messages in Copy result.'
  },
  'ToolContext.Hint': {
    code: 'ctx.Hint("Use a short code such as BOX.");\nvar prefix = ctx.Ask("Label prefix", "BOX");',
    note: 'Use `ctx.Hint` to explain the next input without adding instructions to the copied result.'
  },
  'ToolContext.HasErrors': {
    code: 'if (!ctx.HasErrors) ctx.Success("All checks passed.");',
    note: 'Run this after your checks. A call to `ctx.Error` marks the current invocation as failed. Warnings leave the flag unchanged.'
  },
  'ToolContext.Warn': {
    code: 'var text = ctx.Ask("Label");\nif (text != text.Trim()) ctx.Warn("Removed outer spaces.");\nctx.Write(text.Trim());',
    note: 'Use `ctx.Warn` for recoverable issues. The command can still succeed.'
  },
  'ToolContext.Error': {
    code: String.raw`if (ctx.AskInt("Available sheets", min: 0) < 10)
{
    ctx.Error("This job needs ten sheets.");
    return;
}
ctx.Success("Enough paper.");`,
    note: 'In a tool handler, `ctx.Error` sets HasErrors. The explicit return prevents a success message after failure.'
  },

  'FormExtensions.Form': {
    code: String.raw`var values = ctx.Form(new ToolForm("Shipping")
    .Text("name", "Recipient")
    .Choice("speed", "Delivery", "Standard", "Express"));
ctx.Write($"{values["name"]} / {values["speed"]}");`,
    note: 'Import `Aeris.Core` to use `ctx.Form` in a handler. Answers are strings keyed by field ID.'
  },
  'ToolForm.ToolForm': {
    code: 'var request = new ToolForm("New note").Text("title", "Title");\nvar answers = ctx.Form(request);',
    note: 'In a tool handler, add at least one field before passing a form to `ctx.Form`.'
  },
  'ToolForm.Text': {
    code: String.raw`form.Text("code", "Team code", initial: "DOC",
    validate: s => s.Length == 3 ? null : "Use three characters.");`,
    note: 'Here `form` is a ToolForm. Each field needs a distinct ID, even if several labels are similar.'
  },
  'ToolForm.Choice': {
    code: 'form.Choice("size", "Paper size", "A4", "Letter", "Legal");',
    note: 'Add this to a ToolForm named `form`. The first choice is the default. Read the selected label with `answers["size"]`.'
  },
  'ToolForm.Integer': {
    code: String.raw`form.Integer("weeks", "Weeks", 1, 52, initial: 2);
var answers = ctx.Form(form);
int weeks = int.Parse(answers["weeks"], System.Globalization.CultureInfo.InvariantCulture);`,
    note: 'Use a ToolForm named `form` inside a handler with `ctx`. Integer fields validate the range and return text.'
  },
  'ToolForm.Multiline': {
    code: 'form.Multiline("notes", "Extra notes", optional: true);',
    note: 'Add this to `form` when an empty answer is acceptable. A custom validator still receives optional values.'
  },
  'ToolForm.File': {
    code: 'form.File("source", "Source file", path =>\n    System.IO.File.Exists(path) ? null : "Choose an existing file.");',
    note: 'Here `form` is a ToolForm. The file may change between validation and reading.'
  },
  'ToolForm.Fields': {
    code: 'foreach (var input in form.Fields)\n    Console.WriteLine($"{input.Label} ({input.Kind})");',
    note: 'In a custom host, iterate the fields of `form` in their declaration order.'
  },
  'FormField.Kind': {
    code: String.raw`string editor = field.Kind switch
{
    FieldKind.Secret => "PasswordBox",
    FieldKind.Choice => "ComboBox",
    FieldKind.File => "File picker",
    FieldKind.Multiline => "Multiline editor",
    _ => "TextBox"
};`,
    note: 'For a custom form renderer, `field` is a FormField. Use the selected editor type to build the control.'
  },
  'FormField.Choices': {
    code: 'if (field.Kind == FieldKind.Choice)\n    Console.WriteLine(string.Join(" / ", field.Choices));',
    note: 'Read labels from a FormField named `field`. A choice field expects one of these exact strings.'
  },
  'FormField.Validate': {
    code: 'var error = field.Validate(answer);\nif (error != null) Console.WriteLine($"{field.Label} — {error}");',
    note: 'In a custom form host, pass the submitted string `answer` to its FormField. A null result means the field passed.'
  },

  'ConsoleApp.ConsoleApp': {
    code: 'var desk = new ConsoleApp("PrintDesk") { Subtitle = "Paper and labels" };\ndesk.Menu.Tool("hello", "Greeting", "Test the app", ctx => ctx.Write("Ready"));',
    note: 'Import `Aeris.ConsoleKit` in Program.cs. Finish with `return await desk.RunAsync(args);` to open the menu.'
  },
  'ConsoleApp.Menu': {
    code: 'app.Menu.Tool("echo", "Echo", "Repeat a line", ctx => ctx.Write(ctx.Ask("Line")));',
    note: 'Register on your ConsoleApp named `app` before starting the host. Run this command directly with `dotnet run -- run echo`.'
  },
  'ConsoleApp.Banner': {
    code: String.raw`app.Banner = "  ORBIT  \n  ─────  ";`,
    note: 'On your ConsoleApp, custom artwork overrides the generated title. Set `app.Banner = null` for a one-line heading.'
  },
  'ConsoleApp.Themes': {
    code: String.raw`app.Themes.Insert(0, ConsoleTheme.Aurora with
{
    Name = "Coast", Accent = 0x7DE4FA, Selection = 0x183B52
});`,
    note: 'Add a named palette to `app` before launch. The first entry is the default when no override or saved choice applies.'
  },
  'ConsoleApp.PreferencesPath': {
    code: String.raw`app.PreferencesPath = System.IO.Path.Combine(
    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
    "PrintDesk", "preferences.json");`,
    note: 'Set this on `app` to remember appearance choices, palette edits and starred tool IDs. Use a folder specific to your application.'
  },
  'ConsoleApp.RunAsync': {
    code: 'return await app.RunAsync(args);',
    note: 'Use this as the last statement in Program.cs for a configured ConsoleApp. Forward `args` to support `--list` and `run` by ID.'
  },
  'BlockTitle.Render': {
    code: 'var logo = BlockTitle.Render("DESK");\nvar ascii = BlockTitle.Render("DESK", TitleStyle.Ascii);\nConsole.WriteLine(ascii);',
    note: 'Import `Aeris.ConsoleKit`. Both overloads return a string that can be reused in your own console output.'
  },
  'ConsoleDisplay.TitleStyle': {
    code: 'app.Display.Numbered = false;\napp.Display.TitleStyle = TitleStyle.Outline;',
    note: 'Use this on a ConsoleApp with automatic lettering. A custom banner takes precedence.'
  },
  'ConsoleDisplay.MaxWidth': {
    code: 'app.Display.MaxWidth = 88;\napp.Display.ShowPreview = true;',
    note: 'On `app`, cap the menu width in columns. The host still adapts to a narrower terminal.'
  },
  'ConsoleDisplay.Compact': {
    code: 'app.Display.Compact = true;\napp.Display.ShowDescriptions = false;',
    note: 'Use these settings on `app` to fit more entries in the built-in terminal layout.'
  },
  'ConsoleDisplay.AnimationMilliseconds': {
    code: 'app.Display.Numbered = false;\napp.Display.Animate = true;\napp.Display.AnimationMilliseconds = 240;',
    note: 'Configure the opening animation on `app`. Reduced-motion settings and `--no-animation` still take precedence.'
  },
  'ConsoleDisplay.RenderMenu': {
    code: String.raw`app.Display.RenderMenu = frame =>
{
    if (frame.Height >= 3) frame.Line(frame.Path, frame.Theme.Accent);
    int footer = frame.Remaining >= 2 ? 1 : 0;
    if (frame.Rows.Count == 0) frame.Line("No matches");
    foreach (var (row, number, active) in frame.Visible(footer))
        frame.Line($"{(active ? ">" : " ")} {number}  {row.Name}", bold: active);
    if (footer == 1) frame.Line(frame.Help, frame.Theme.Muted);
};`,
    note: 'This opts into arrow navigation and custom rendering. The host manages keys and resizing. Plain mode keeps its numbered menu.'
  },
  'ConsoleFrame.Line': {
    code: 'frame.Line(frame.Path, frame.Theme.Accent, bold: true);\nif (frame.Notice is { } message) frame.Line(message, frame.Theme.Warning);',
    note: 'Inside `RenderMenu`, pass ordinary text to the current `frame`. Each call consumes one available row.'
  },
  'ConsoleFrame.Visible': {
    code: String.raw`int footer = frame.Remaining >= 2 ? 1 : 0;
foreach (var (entry, number, active) in frame.Visible(footer))
    frame.Line($"{number}. {entry.Name}", background: active ? frame.Theme.Selection : null);
if (footer != 0) frame.Line(frame.Help);`,
    note: 'Inside a renderer, draw one row per returned entry. The selection stays visible and displayed numbers start at one.'
  },
  'ConsoleFrame.Index': {
    code: 'var selected = frame.Rows.ElementAtOrDefault(frame.Index);\nframe.Line(selected?.Description ?? "No matches");',
    note: 'Inside `RenderMenu`, check for an empty search before accessing a selected entry.'
  },

  'DesktopHost.RunWithDesktopAsync': {
    code: 'var desktop = new DesktopOptions { Layout = LibraryLayout.List };\nreturn await app.RunWithDesktopAsync(args, desktop);',
    note: 'In a Windows WPF project, import `Aeris.Desktop` and use this after registering tools on `app`. Launch with `dotnet run -- --gui` for a window.'
  },
  'DesktopHost.RunDesktop': {
    code: 'return app.RunDesktop(new DesktopOptions { Theme = "Paper" });',
    note: 'In a WPF-enabled Windows project, import `Aeris.Desktop`. Use a configured ConsoleApp named `app` for a desktop-only entry point.'
  },
  'DesktopHost.CreateDesktopWindow': {
    code: 'var window = app.CreateDesktopWindow();\nwindow.Owner = owner;\nwindow.ShowDialog();',
    note: 'In an existing WPF app, import `Aeris.Desktop` and run on the UI thread. Here `app` is a ConsoleApp and `owner` is an open Window.'
  },
  'DesktopOptions.DesktopOptions': {
    code: String.raw`var desktop = new DesktopOptions
{
    Width = 1100, Height = 740,
    Layout = LibraryLayout.Grid,
    MaxColumns = 3
};`,
    note: 'Import `Aeris.Desktop` in a WPF-enabled project. Pass `desktop` to the desktop host when launching.'
  },
  'DesktopOptions.Layout': {
    code: 'options.Layout = LibraryLayout.List;\noptions.ShowDescriptions = true;',
    note: 'Set these on your DesktopOptions named `options` to start with one tool per row.'
  },
  'DesktopOptions.TileWidth': {
    code: 'options.TileWidth = 250;\noptions.MaxColumns = 4;\noptions.SidebarWidth = 210;',
    note: 'For a DesktopOptions grid, choose a tile width of at least 100 and sidebar width of at least 150. The actual column count follows available space.'
  },
  'DesktopOptions.TitleStyle': {
    code: String.raw`app.Banner = "  DESK\n  ────";
options.TitleStyle = BrandStyle.Banner;`,
    note: 'Here `app` is a ConsoleApp and `options` is its DesktopOptions. The expanded sidebar uses the custom banner.'
  },
  'DesktopOptions.Theme': {
    code: 'options.Theme = "Aurora";',
    note: 'In DesktopOptions, use a name present in `app.Themes` to override the saved theme for this launch.'
  },
  'DesktopOptions.StartTool': {
    code: 'options.StartTool = app.Menu.Find("paper.stock")?.Id;',
    note: 'Set this on DesktopOptions after registering commands on `app`. If the tool is absent, the window opens the library.'
  },
  'DesktopOptions.ConfigureWindow': {
    code: String.raw`options.ConfigureWindow = window =>
{
    window.WindowStartupLocation = System.Windows.WindowStartupLocation.CenterScreen;
    window.MinWidth = 760;
};`,
    note: 'Supply this callback on DesktopOptions before launch. It runs after construction and before the window is shown.'
  },
  'DesktopOptions.Brand': {
    code: String.raw`options.Brand = theme => new System.Windows.Controls.TextBlock
{
    Text = $"DESK  /  {theme.Name}", FontSize = 16,
    FontWeight = System.Windows.FontWeights.Bold,
    Foreground = (System.Windows.Media.Brush)new System.Windows.Media.BrushConverter()
        .ConvertFromString($"#{theme.Accent:X6}")!
};`,
    note: 'In DesktopOptions, return a fresh WPF element for the expanded sidebar whenever the factory runs.'
  },
  'DesktopOptions.Artwork': {
    code: String.raw`options.ShowArtwork = true;
options.Artwork = theme => new System.Windows.Shapes.Ellipse
{
    Height = 80, Stretch = System.Windows.Media.Stretch.Uniform, Opacity = 0.25,
    Fill = (System.Windows.Media.Brush)new System.Windows.Media.BrushConverter()
        .ConvertFromString($"#{theme.Secondary:X6}")!
};`,
    note: 'Use this DesktopOptions factory to draw a circle in the library header. The shell can hide the illustration in a narrow window.'
  },
  'DesktopOptions.Font': {
    code: 'options.Font = "Segoe UI";\noptions.CodeFont = "Cascadia Mono, Consolas";',
    note: 'Set the interface and result fonts independently on DesktopOptions. Use available fonts on the target Windows system.'
  },
  'DesktopOptions.Icon': {
    code: String.raw`options.Icon = (item, theme) => item is Tool tool && tool.Id == "paper.stock"
    ? new System.Windows.Controls.TextBlock { Text = "▤" }
    : null;`,
    note: 'Import `Aeris.Core` for Tool. Returning null lets the desktop host pick the standard icon for every other entry.'
  },
  'DesktopOptions.Card': {
    code: String.raw`options.Card = (tool, theme) => new System.Windows.Controls.TextBlock
{
    Text = $"{tool.Name}\n{tool.Id}",
    TextWrapping = System.Windows.TextWrapping.Wrap
};`,
    note: 'Use this DesktopOptions factory for card content. The desktop shell provides the open action and favorite control.'
  },
  'DesktopOptions.Views': {
    code: String.raw`options.Views["about"] = view =>
{
    var back = new System.Windows.Controls.Button { Content = "Back to tools" };
    back.Click += (_, _) => view.Back();
    return back;
};`,
    note: 'Register a tool with ID `about` first. This DesktopOptions view replaces its desktop handler. The console keeps the original handler.'
  },
  'DesktopView.CancellationToken': {
    code: String.raw`try
{
    await Task.Delay(500, view.CancellationToken);
}
catch (OperationCanceledException) when (view.CancellationToken.IsCancellationRequested)
{
    return;
}`,
    note: 'In an asynchronous WPF event handler, capture the DesktopView named `view` from the view factory. Leaving the page cancels pending work that observes this token.'
  }
};
