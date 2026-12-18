export default [
  {
    slug: 'desktop',
    title: 'Windows desktop',
    summary: 'Build a Windows app that runs the same C# tools in a console or in a native WPF window.',
    sections: [
      {
        title: 'Start a dual-mode project',
        blocks: [
          'Use Windows with the .NET 10 SDK or a newer compatible SDK and the .NET 10 Windows Desktop Runtime. Create an empty folder named `Orbit`. Save the two files below in that folder.',
          {
            label: 'Orbit.csproj',
            lang: 'xml',
            code: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <OutputType>Exe</OutputType>
    <DisableWinExeOutputInference>true</DisableWinExeOutputInference>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <RestoreAdditionalProjectSources>https://aeris.justloofy.dev/nuget/index.json</RestoreAdditionalProjectSources>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Aeris.Desktop" Version="{{version}}" />
  </ItemGroup>
</Project>`
          },
          '`Aeris.Desktop` brings in `Aeris.ConsoleKit` and `Aeris.Core`. The project keeps a console attached with `Exe` and `DisableWinExeOutputInference`. Both modes use the Windows target. The top-level program supplies the entry point, so leave out `App.xaml` in this example.',
          {
            label: 'Program.cs',
            lang: 'csharp',
            code: `using System.IO;
using Aeris.ConsoleKit;
using Aeris.Desktop;

var app = new ConsoleApp("ORBIT")
{
    Subtitle = "Writing tools",
    PreferencesPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "Orbit", "preferences.json")
};

static string Uppercase(string text) => text.ToUpperInvariant();

app.Menu.Group("Text", "Writing helpers", group => group
    .Tool("upper", "Uppercase", "Convert a line to capitals", ctx =>
    {
        var input = ctx.Ask("Text");
        ctx.Write(Uppercase(input));
    }, icon: "Aa", keywords: ["caps"])
    .Tool("length", "Length", "Count UTF-16 code units", ctx =>
    {
        var input = ctx.Ask("Text");
        ctx.Write(input.Length.ToString());
    }, icon: "#"), icon: "T");

var options = new DesktopOptions();
return await app.RunWithDesktopAsync(args, options);`
          },
          'Open a terminal in `Orbit` and run `dotnet run -- --gui`. Choose Uppercase, enter a line and press Enter. Use Copy result to copy the capitalized text. Close the window before running the next command.'
        ]
      },
      {
        title: 'Choose how the app starts',
        blocks: [
          { table: [
            ['Command', 'What opens'],
            ['dotnet run', 'Interactive console menu'],
            ['dotnet run -- --list', 'Console list of registered commands'],
            ['dotnet run -- run upper', 'Console prompt for Uppercase'],
            ['dotnet run -- --gui', 'Desktop tool library'],
            ['dotnet run -- --gui run upper', 'Uppercase directly in the desktop window'],
            ['dotnet run -- --gui --theme Iris --no-animation', 'Desktop with the Iris palette and motion disabled at launch']
          ] },
          '`RunWithDesktopAsync` forwards the arguments to the console unless it finds `--gui`. In desktop mode it accepts `run ID`, `--theme NAME` and `--no-animation`. An unknown option, theme or tool ID returns exit code 2. Successful desktop runs return 0 when the window closes.',
          'For a desktop-only executable, set `OutputType` to `WinExe`, remove `DisableWinExeOutputInference` and replace the final line with `return app.RunDesktop(options);`. To keep accepting the desktop launch arguments, use `return await app.RunWithDesktopAsync(["--gui", .. args], options);` instead.',
          { tip: 'Standalone desktop startup uses a single-threaded apartment (STA). RunDesktop uses the calling STA thread or creates one if needed. It waits for the window to close. The desktop branch of RunWithDesktopAsync also waits, even though the method returns a task.' }
        ]
      },
      {
        title: 'Navigate the library',
        blocks: [
          'Choose a collection in the sidebar to narrow the library. Nested collections appear inside the selected collection. Switch between a grid and a list above the tools. Shrinking the window collapses the sidebar to icons.',
          { table: [
            ['Shortcut', 'Action'],
            ['Ctrl+K or Ctrl+F', 'Focus the search box and select its contents'],
            ['Enter in search', 'Open the first matching tool when the search contains text'],
            ['Down in search, Up on the first result', 'Move from the search field to the list and back'],
            ['Esc in search or the clear button', 'Clear the query and return to the previous collection. Clearing the old query from an open form keeps the form open.'],
            ['Alt+Left and Alt+Right', 'Move back and forward through library history'],
            ['Ctrl+D inside a tool', 'Add or remove that tool from Favorites'],
            ['Enter in a single-line prompt', 'Submit the answer'],
            ['Ctrl+Enter in a multiline prompt or form', 'Submit the text or form'],
            ['Esc inside a tool', 'Leave the tool and request cancellation']
          ] },
          'Search checks tool names, IDs, descriptions, group paths and keywords. Try `caps` to find Uppercase. Click the star on a card to pin it in Favorites. The default result screen collects output from `ctx.Write` and `ctx.Success` for Copy result.'
        ]
      },
      {
        title: 'Tune the initial window',
        blocks: [
          'Replace the options declaration in the example to start in list view. Dimensions use device-independent pixels. The host limits the initial window to the available desktop area.',
          {
            label: 'Program.cs · desktop options',
            lang: 'csharp',
            code: `var options = new DesktopOptions
{
    Width = 1040,
    Height = 720,
    Layout = LibraryLayout.List,
    TileWidth = 250,
    MaxColumns = 3,
    SidebarWidth = 210,
    Radius = 8,
    TitleStyle = BrandStyle.Wordmark,
    TransitionMilliseconds = 150
};`
          },
          { table: [
            ['Setting', 'Default and behavior'],
            ['Width and Height', '1150 × 780 before adjustment to the work area'],
            ['Layout, TileWidth and MaxColumns', 'List, 242 and 5. Use a tile width of at least 100 and at least one column.'],
            ['SidebarWidth and Radius', '225 and 6. Use a sidebar width of at least 150 and a nonnegative radius.'],
            ['Font and CodeFont', 'Segoe UI Variable Text and Cascadia Mono, with Segoe UI and Consolas as fallbacks'],
            ['Animate and TransitionMilliseconds', 'Enabled and 185 ms. Zero skips page transitions.'],
            ['ShowIcons, ShowDescriptions and ShowArtwork', 'Icons and descriptions are on. Header artwork is off by default. A custom Artwork callback opts in unless you explicitly disable it.'],
            ['StartTool and Theme', 'Unset. Opens the library with the saved theme or the first palette.']
          ] },
          'Set `options.StartTool = "upper";` to start on a specific tool. A launch argument can override this choice. Motion starts enabled when both `options.Animate` and `app.Display.Animate` are true. Windows animation preferences and nonempty `NO_ANIMATION` or `AERIS_REDUCE_MOTION` variables can suppress motion.'
        ]
      },
      {
        title: 'Share themes and favorites',
        blocks: [
          'The desktop and console use the same `app.Themes` list, which starts with Forge. The AERIS desktop sample puts Paper first for a light neutral surface with a warm accent. Insert a named palette before startup to make it the default for first-time users. For one launch, `options.Theme` overrides a saved choice and `--theme` overrides `options.Theme`.',
          {
            label: 'Program.cs · before startup',
            lang: 'csharp',
            code: `app.Themes.Insert(0, ConsoleTheme.Forge with
{
    Name = "Harbor",
    Accent = 0x7DE3FF,
    Secondary = 0x98A9FF,
    Selection = 0x1A3B4B,
    Background = 0x101A23
});`
          },
          'Choose a palette under Appearance to remember it. The example stores palette edits, favorite IDs and desktop choices including fonts, layout and icons in the current user’s local application data folder. Leave `PreferencesPath` unset for in-memory preferences. See [Appearance and themes](#/appearance) for every control.',
          'For short labels such as `Aa`, pass `icon:` when you register the tool. For a specific WPF image or shape, use `options.Icon`. The window itself uses `WindowIcon`. A custom icon, card or full tool view can be added without changing the console handler.'
        ]
      }
    ]
  },
  {
    slug: 'views',
    title: 'Custom WPF views',
    summary: 'Give a tool its own Windows interface, customize its card and branding, or open the library inside an existing WPF app.',
    sections: [
      {
        title: 'Prepare the desktop project',
        blocks: [
          'Start with the Orbit project from the Windows desktop guide. Keep its `upper` registration, `Uppercase` function and `options` variable. Add these imports at the top of `Program.cs` and the helper below the existing options declaration.',
          {
            label: 'Program.cs · imports',
            lang: 'csharp',
            code: `using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Ellipse = System.Windows.Shapes.Ellipse;
using Aeris.Core;`
          },
          {
            label: 'Program.cs · palette helper',
            lang: 'csharp',
            code: `static SolidColorBrush Ink(int rgb) => new(Color.FromRgb(
    (byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb));`
          },
          'Place each customization before the call to `RunWithDesktopAsync`. The host calls these factories on the WPF UI thread and can call them again after navigation, resizing or a theme change. Return a fresh element on every call. WPF elements can only belong to one visual parent.'
        ]
      },
      {
        title: 'Brand the sidebar and header',
        blocks: [
          'Choose `BrandStyle.Wordmark` for the default name, `BrandStyle.Ascii` for generated line lettering or `BrandStyle.Banner` to display `app.Banner`. For a custom sidebar, set `Brand` instead. It takes priority while the sidebar is expanded.',
          {
            label: 'Program.cs · brand and artwork',
            lang: 'csharp',
            code: `options.Brand = theme => new TextBlock
{
    Text = "◎  " + app.Title,
    Foreground = Ink(theme.Accent),
    FontSize = 22,
    FontWeight = FontWeights.Bold,
    VerticalAlignment = VerticalAlignment.Center,
    Margin = new Thickness(20, 0, 8, 0)
};

options.Artwork = theme =>
{
    var rings = new Grid();
    foreach (var size in new[] { 32, 64, 96 })
    {
        rings.Children.Add(new Ellipse
        {
            Width = size,
            Height = size,
            Stroke = Ink(size == 64 ? theme.Accent : theme.Secondary),
            StrokeThickness = 2
        });
    }
    return rings;
};`
          },
          'The header adjusts the artwork width and hides it when space runs out. The artwork does not receive pointer input. Use it for decoration. Keep important instructions and controls in the tool view.',
          'The collapsed sidebar shows the window icon. This example creates a vector icon that can safely cross from the startup thread to the desktop thread.',
          {
            label: 'Program.cs · window icon',
            lang: 'csharp',
            code: `var mark = new DrawingImage(new GeometryDrawing(
    Brushes.DeepSkyBlue,
    new Pen(Brushes.MidnightBlue, 2),
    new EllipseGeometry(new Point(16, 16), 14, 14)));
mark.Freeze();
options.WindowIcon = mark;`
          }
        ]
      },
      {
        title: 'Replace icons and card content',
        blocks: [
          'Use the icon factory when the built-in card layout already works for you. It receives both tools and groups. Returning `null` keeps the standard icon lookup for that entry.',
          {
            label: 'Program.cs · tool icon',
            lang: 'csharp',
            code: `options.Icon = (entry, theme) =>
    entry is Tool { Id: "upper" }
        ? new TextBlock
        {
            Text = "A↑",
            Foreground = Ink(theme.Accent),
            FontWeight = FontWeights.Bold
        }
        : null;`
          },
          'For a different layout, supply `Card`. It replaces the body of every tool card in grid and list views, including the built-in icon. The host keeps the button, tooltip, opening action and favorite star. Leave room along the right edge for the star.',
          {
            label: 'Program.cs · card body',
            lang: 'csharp',
            code: `options.Card = (tool, theme) =>
{
    var content = new StackPanel { Margin = new Thickness(0, 0, 32, 0) };
    content.Children.Add(new TextBlock
    {
        Text = tool.Name,
        Foreground = Ink(theme.Text),
        FontWeight = FontWeights.SemiBold,
        FontSize = 17
    });
    if (options.ShowDescriptions)
        content.Children.Add(new TextBlock
        {
            Text = tool.Description,
            TextWrapping = TextWrapping.Wrap,
            Foreground = Ink(theme.Muted),
            Margin = new Thickness(0, 6, 0, 0)
        });
    return content;
};`
          },
          'Read `options.ShowIcons` and `options.ShowDescriptions` in your factory if you want those Appearance switches to affect your own content.'
        ]
      },
      {
        title: 'Give one tool a live preview',
        blocks: [
          'Register a factory in `options.Views` under the existing tool ID. The lookup ignores case. The desktop opens the returned element below the tool heading. The console keeps using the registered handler. Both versions call the same `Uppercase` function.',
          {
            label: 'Program.cs · custom Uppercase view',
            lang: 'csharp',
            code: `options.Views["upper"] = view =>
{
    var panel = new StackPanel();
    Border Field(TextBox editor) => new()
    {
        Child = editor,
        BorderBrush = Ink(view.Theme.Muted),
        BorderThickness = new Thickness(1),
        CornerRadius = new CornerRadius(6),
        Padding = new Thickness(12, 9, 12, 9)
    };
    var input = new TextBox();
    var result = new TextBox
    {
        IsReadOnly = true,
        TextWrapping = TextWrapping.Wrap
    };
    var back = new Button
    {
        Content = "Back to library",
        Foreground = Ink(view.Theme.Text),
        Background = Ink(view.Theme.Selection),
        Padding = new Thickness(14, 8, 14, 8),
        Margin = new Thickness(0, 16, 0, 0),
        HorizontalAlignment = HorizontalAlignment.Left
    };

    int revision = 0;
    input.TextChanged += async (_, _) =>
    {
        int current = ++revision;
        var token = view.CancellationToken;
        try
        {
            await Task.Delay(150, token);
            if (current == revision && !token.IsCancellationRequested)
                result.Text = Uppercase(input.Text);
        }
        catch (OperationCanceledException) when (token.IsCancellationRequested)
        {
            // The user left this view.
        }
    };
    back.Click += (_, _) => view.Back();
    input.Loaded += (_, _) => input.Focus();

    panel.Children.Add(new Label
    {
        Content = "_Text", Target = input, Foreground = Ink(view.Theme.Text)
    });
    panel.Children.Add(Field(input));
    panel.Children.Add(new Label
    {
        Content = "_Preview", Target = result, Foreground = Ink(view.Theme.Text)
    });
    panel.Children.Add(Field(result));
    panel.Children.Add(back);
    return new ScrollViewer
    {
        Content = panel,
        VerticalScrollBarVisibility = ScrollBarVisibility.Auto
    };
};`
          },
          'Run `dotnet run -- --gui run upper`. Type quickly and then pause. The revision check lets only the newest edit update the result. Press Esc to leave the tool. Compare with `dotnet run -- run upper` to try the same operation in the console.',
          { tip: 'A custom view owns its inputs, validation, results and actions. The usual prompt handler and Copy result button are bypassed for that tool on desktop. A read-only TextBox still lets people select and copy the preview.' }
        ]
      },
      {
        title: 'Handle cancellation and threading',
        blocks: [
          { table: [
            ['DesktopView member', 'Use'],
            ['Tool', 'Read the registered ID, name, description or menu path.'],
            ['Theme', 'Style the view with the current palette.'],
            ['CancellationToken', 'Pass the token to pending work. Leaving the view or closing the window cancels it.'],
            ['Back', 'Call view.Back() on the UI thread to return to the library.']
          ] },
          'The standard desktop host runs tool handlers on a worker thread and routes context prompts through the dispatcher. Custom view factories and WPF event handlers start on the UI thread. Return the visual tree promptly and await asynchronous operations from events.',
          'For CPU-intensive work, read inputs on the UI thread and pass plain data into `Task.Run`. Check cancellation inside long loops. Update WPF controls after awaiting on the UI thread, or use the control’s dispatcher. Handle failures inside async events and check cancellation before writing late results.',
          'Create controls inside factories. If an image must cross threads, use a frozen image source as in the window icon example.'
        ]
      },
      {
        title: 'Open the toolkit from an existing WPF window',
        blocks: [
          'In an existing WPF app with `Aeris.Desktop` installed, call `CreateDesktopWindow` from the owning window’s STA dispatcher. This example is a separate method for the window’s code-behind. It uses the existing WPF application and message loop.',
          {
            label: 'MainWindow.xaml.cs · inside MainWindow',
            lang: 'csharp',
            code: `private void OpenToolkit()
{
    var app = new Aeris.ConsoleKit.ConsoleApp("ORBIT");
    app.Menu.Tool("upper", "Uppercase", "Convert a line to capitals",
        ctx => ctx.Write(ctx.Ask("Text").ToUpperInvariant()));

    var options = new Aeris.Desktop.DesktopOptions
    {
        ConfigureWindow = window =>
        {
            window.Owner = this;
            window.WindowStartupLocation =
                System.Windows.WindowStartupLocation.CenterOwner;
        }
    };
    var window = Aeris.Desktop.DesktopHost.CreateDesktopWindow(app, options);
    window.Show();
}`
          },
          'Call `OpenToolkit();` from a button click after the owner is visible. `Show()` keeps both windows usable. Choose `ShowDialog()` when the owner should wait. With `using Aeris.Desktop;` you can also write `app.CreateDesktopWindow(options)`. Create a new window each time you reopen a closed toolkit.'
        ]
      }
    ]
  }
];
