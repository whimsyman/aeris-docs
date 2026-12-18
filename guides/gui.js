const project = String.raw`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0-windows</TargetFramework>
    <OutputType>WinExe</OutputType>
    <UseWPF>true</UseWPF>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Aeris.Desktop" Version="{{version}}" />
  </ItemGroup>
</Project>`;

const config = String.raw`<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="Aeris" value="https://aeris.justloofy.dev/nuget/index.json" />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
  </packageSources>
  <packageSourceMapping>
    <packageSource key="Aeris">
      <package pattern="Aeris.*" />
    </packageSource>
    <packageSource key="nuget.org">
      <package pattern="*" />
    </packageSource>
  </packageSourceMapping>
</configuration>`;

const program = String.raw`using System.IO;
using Aeris.ConsoleKit;
using Aeris.Core;
using Aeris.Desktop;

var app = new ConsoleApp("CopyDesk")
{
    Subtitle = "Prepare a story for publication",
    PreferencesPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "CopyDesk", "preferences.json")
};

app.Menu.Add(new DeskTools());
var desktop = new DesktopOptions();
return app.RunDesktop(desktop);`;

const deskTools = String.raw`using System.Globalization;
using System.IO;
using System.Text;
using Aeris.Core;

internal sealed class DeskTools : IToolModule
{
    public void Register(ToolMenu menu)
    {
        menu.Group("Writing", "Prepare credits and topic labels", group =>
        {
            group.Tool("writing.byline", "Build a byline",
                "Credit a writer or photographer", Byline,
                icon: "By", keywords: ["author", "photo"]);
            group.Tool("writing.tags", "Clean tags",
                "Turn a list into unique tags", Tags,
                icon: "#", keywords: ["labels", "deduplicate"]);
        }, icon: "Aa");

        menu.Group("Review", "Check a draft before sending it", group =>
        {
            group.Tool("review.preview", "Preview a draft",
                "Read the opening lines of a text file", PreviewAsync,
                icon: "¶", keywords: ["markdown", "opening"]);
        }, icon: "≡");
    }

    private static void Byline(ToolContext ctx)
    {
        var fields = ctx.Form(new ToolForm("Credit line")
            .Text("name", "Full name", validate: text =>
                text.Trim().Length > 60 ? "Use 60 characters or fewer." : null)
            .Choice("role", "Credit", "Words", "Photos")
            .Text("desk", "Section (optional)", optional: true));

        string section = fields["desk"].Trim();
        string suffix = section.Length == 0 ? "" : " · " + section;
        ctx.Write($"{fields["role"]} by {fields["name"].Trim()}{suffix}");
    }

    internal static string[] UniqueTags(string text) =>
        text.ReplaceLineEndings("\n").Split('\n')
            .Select(line => line.Trim().TrimStart('#').Trim())
            .Where(tag => tag.Length > 0)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

    private static void Tags(ToolContext ctx)
    {
        var text = ctx.AskMultiline("One tag per line", input =>
            UniqueTags(input).Length == 0 ? "Enter at least one tag." : null);
        ctx.Write(string.Join(", ", UniqueTags(text)));
    }

    internal static string? CheckDraft(string path) =>
        Path.GetExtension(path.Trim()).ToLowerInvariant() is ".md" or ".txt"
            ? null : "Choose a .txt or .md file.";

    internal static StreamReader OpenDraft(string path) =>
        new(path.Trim(), new UTF8Encoding(true, true),
            detectEncodingFromByteOrderMarks: false);

    private static async Task PreviewAsync(ToolContext ctx)
    {
        var fields = ctx.Form(new ToolForm("Draft preview")
            .File("path", "UTF-8 draft", CheckDraft)
            .Integer("lines", "Lines to show", 1, 12, initial: 3));
        int limit = int.Parse(fields["lines"], CultureInfo.InvariantCulture);
        try
        {
            using var reader = OpenDraft(fields["path"]);
            var lines = new List<string>();
            while (lines.Count < limit &&
                await reader.ReadLineAsync(ctx.CancellationToken) is { } line)
                lines.Add(line);

            if (lines.Count == 0) ctx.Warn("This file is empty.");
            else ctx.Write(string.Join(Environment.NewLine, lines));
        }
        catch (DecoderFallbackException)
        {
            ctx.Error("Save the draft as UTF-8 and try again.");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException
            or ArgumentException or NotSupportedException)
        {
            ctx.Error("Choose an existing draft you can read.");
        }
    }
}`;

const deskStyle = String.raw`using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Aeris.ConsoleKit;
using Aeris.Core;
using Aeris.Desktop;

internal static class DeskStyle
{
    internal static SolidColorBrush Ink(int rgb) => new(Color.FromRgb(
        (byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb));

    internal static DesktopOptions Create(ConsoleApp app)
    {
        app.Themes.Insert(0, ConsoleTheme.Paper with
        {
            Name = "Newsprint",
            Background = 0xF8F6EF,
            Text = 0x242D33,
            Muted = 0x52616B,
            Accent = 0x00675F,
            Secondary = 0x97501F,
            Selection = 0xD3EBE3
        });

        return new DesktopOptions
        {
            Width = 1080,
            Height = 720,
            Layout = LibraryLayout.Grid,
            TileWidth = 230,
            MaxColumns = 3,
            SidebarWidth = 210,
            Radius = 8,
            TransitionMilliseconds = 140,
            ShowArtwork = false,
            Icon = (entry, theme) => entry is Tool tool
                ? Badge(tool.Icon ?? "·", theme)
                : null,
            WindowIcon = MakeIcon()
        };
    }

    private static TextBlock Badge(string text, ConsoleTheme theme) => new()
    {
        Text = text,
        FontFamily = new FontFamily("Georgia"),
        FontWeight = FontWeights.Bold,
        Foreground = Ink(theme.Accent)
    };

    private static DrawingImage MakeIcon()
    {
        var drawing = new DrawingGroup();
        using (var canvas = drawing.Open())
        {
            canvas.DrawRoundedRectangle(Ink(0x00675F), null,
                new Rect(0, 0, 32, 32), 6, 6);
            for (int i = 0; i < 3; i++)
                canvas.DrawRectangle(Ink(0xF8F6EF), null,
                    new Rect(7, 7 + 7 * i, i == 2 ? 11 : 18, 3));
        }
        var icon = new DrawingImage(drawing);
        icon.Freeze();
        return icon;
    }
}`;

const tagsView = String.raw`using System.Windows;
using System.Windows.Controls;
using Aeris.Desktop;

internal static class TagsView
{
    internal static FrameworkElement Create(DesktopView view)
    {
        var theme = view.Theme;
        var panel = new StackPanel();

        TextBox AddField(string label, bool readOnly)
        {
            var box = new TextBox
            {
                AcceptsReturn = !readOnly,
                IsReadOnly = readOnly,
                TextWrapping = TextWrapping.Wrap,
                MinHeight = readOnly ? 44 : 120,
                MaxHeight = 220,
                VerticalScrollBarVisibility = ScrollBarVisibility.Auto
            };
            var border = new Border
            {
                Child = box,
                BorderBrush = DeskStyle.Ink(theme.Muted),
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(6),
                Padding = new Thickness(12)
            };
            box.IsKeyboardFocusWithinChanged += (_, _) =>
                border.BorderBrush = DeskStyle.Ink(
                    box.IsKeyboardFocusWithin ? theme.Accent : theme.Muted);
            panel.Children.Add(new Label
            {
                Content = label, Target = box,
                Foreground = DeskStyle.Ink(theme.Text)
            });
            panel.Children.Add(border);
            return box;
        }

        var input = AddField("_Tags, one per line", false);
        var count = new TextBlock
        {
            Text = "Enter a tag to start.",
            Foreground = DeskStyle.Ink(theme.Accent),
            Margin = new Thickness(0, 12, 0, 12)
        };
        panel.Children.Add(count);
        var output = AddField("_Result", true);
        input.TextChanged += (_, _) =>
        {
            if (input.Text.Length > 12000)
            {
                output.Clear();
                count.Text = "Shorten the list to 12,000 characters.";
                return;
            }
            var tags = DeskTools.UniqueTags(input.Text);
            output.Text = string.Join(", ", tags);
            count.Text = tags.Length == 0
                ? "Enter a tag to start."
                : $"Unique tags   {tags.Length}";
        };
        input.Loaded += (_, _) => input.Focus();
        return new ScrollViewer
        {
            Content = panel,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto
        };
    }
}`;

const auditRegistration = String.raw`            group.Tool("review.audit", "Find TODOs",
                "List draft lines with unfinished work", DraftAudit.RunAsync,
                icon: "!", keywords: ["checklist", "markers"]);`;

const draftAudit = String.raw`using System.IO;
using System.Text;
using Aeris.Core;

internal static class DraftAudit
{
    internal static async Task RunAsync(ToolContext ctx)
    {
        var path = ctx.AskFile("UTF-8 draft", DeskTools.CheckDraft);
        var token = ctx.CancellationToken;
        ctx.Hint("Looking for [TODO] markers. Press Esc to stop.");
        var progress = ctx.Progress("Checking draft");
        try
        {
            var report = await ScanAsync(path, progress, token);
            token.ThrowIfCancellationRequested();
            if (report.Lines == 0)
            {
                ctx.Warn("The draft is empty. Choose a file with text.");
                return;
            }

            if (report.Marked > 0)
                ctx.Warn("Review the marked lines before publishing.");
            string summary = $"Lines checked   {report.Lines}\nMarked lines    {report.Marked}";
            if (report.Marked > 0)
                summary += "\nFirst matches   " + string.Join(", ", report.First);
            ctx.Write(summary);
        }
        catch (DecoderFallbackException)
        {
            ctx.Error("Save the draft as UTF-8 and try again.");
        }
        catch (FileNotFoundException)
        {
            ctx.Error("The draft has moved or was deleted. Choose it again.");
        }
        catch (UnauthorizedAccessException)
        {
            ctx.Error("Choose a file you have permission to read.");
        }
        catch (Exception ex) when (ex is IOException or ArgumentException
            or NotSupportedException)
        {
            ctx.Error("Check the path and close any app locking the draft.");
        }
    }

    internal static async Task<(long Lines, long Marked, List<long> First)>
        ScanAsync(string path, IProgress<double> progress, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        using var reader = DeskTools.OpenDraft(path);
        long totalBytes = reader.BaseStream.Length;
        long lines = 0, marked = 0;
        var first = new List<long>(5);
        progress.Report(0);

        while (await reader.ReadLineAsync(token) is { } line)
        {
            token.ThrowIfCancellationRequested();
            lines++;
            if (line.Contains("[TODO]", StringComparison.OrdinalIgnoreCase))
            {
                marked++;
                if (first.Count < 5) first.Add(lines);
            }

            if (lines % 128 == 0 && totalBytes > 0)
                progress.Report(Math.Min(0.99, reader.BaseStream.Position / (double)totalBytes));
        }

        token.ThrowIfCancellationRequested();
        progress.Report(1);
        return (lines, marked, first);
    }
}`;

const sample = String.raw`A field guide to tides
[TODO] Add a chart.
The next high tide is at noon.
[todo] Check the date.`;

const basicBoot = String.raw`var desktop = new DesktopOptions();`;

const styledBoot = String.raw`var desktop = DeskStyle.Create(app);`;

const liveBoot = String.raw`desktop.Views["writing.tags"] = TagsView.Create;`;

const finalBoot = styledBoot + '\n' + liveBoot;
const reviewEnd = '        }, icon: "≡");';

// Both the project download and the guide use the same source strings.
export const copyDeskProject = {
  'CopyDesk.csproj': project,
  'NuGet.Config': config,
  'Program.cs': program.replace(basicBoot, finalBoot),
  'DeskTools.cs': deskTools.replace(reviewEnd, auditRegistration + '\n' + reviewEnd),
  'DeskStyle.cs': deskStyle,
  'TagsView.cs': tagsView,
  'DraftAudit.cs': draftAudit
};

const source = (label, code, lang = 'csharp') => ({ label, code, lang });

export default [
  {
    slug: 'gui',
    title: 'Build a GUI multi-tool',
    summary: 'Create CopyDesk, a Windows app that builds bylines, cleans up tags and previews a local draft.',
    sections: [
      {
        title: 'Decide what each tool should return',
        blocks: [
          'CopyDesk puts three publishing tasks in one searchable window. You can prepare a credit line, tidy a list of topic labels and check the opening paragraph. Each tool returns text you can copy and leaves the original draft untouched. See the [desktop gallery](#/gallery) for the menu and an example form.',
          { table: [
            ['Collection', 'Tool', 'Example result'],
            ['Writing', 'Build a byline', 'Words by Maya Chen · Science'],
            ['Writing', 'Clean tags', 'Oceans, Field notes'],
            ['Review', 'Preview a draft', 'The first three lines of a local UTF-8 file']
          ] },
          'Use Windows with the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) or a compatible newer SDK and the .NET 10 Windows Desktop Runtime. Create an empty folder named `CopyDesk`. Save the next four files at its top level.',
          { tip: 'This project always opens a graphical window. If you want a console and a GUI in the same executable, use [Windows desktop](#/desktop) for the startup code.' }
        ]
      },
      {
        title: 'Set up the Windows project',
        blocks: [
          'The project targets Windows, enables WPF and builds a `WinExe` that opens without a companion console. Installing `Aeris.Desktop` also supplies the menu and form APIs.',
          source('CopyDesk.csproj', project, 'xml'),
          'Give this folder its own package sources. The specific `Aeris.*` rule routes the toolkit packages to the AERIS feed. The second source is available for other packages.',
          source('NuGet.Config', config, 'xml'),
          'Open PowerShell inside the folder and run `dotnet restore`. If the package cannot be found, check that both files are in the same directory and see [Installation](#/installation).'
        ]
      },
      {
        title: 'Start directly in the tool library',
        blocks: [
          'The `ConsoleApp` object holds the tool catalog, title and palettes. Calling `RunDesktop` opens the Windows interface and waits until it closes. The top-level program is the only entry point. A separate `App.xaml` file is unnecessary.',
          source('Program.cs', program),
          'The preferences file belongs to the current Windows user. It stores [appearance settings](#/appearance), palette edits and favorite IDs. You can pin Preview a draft without saving the path or contents of the last file you opened.'
        ]
      },
      {
        title: 'Add the Writing and Review collections',
        blocks: [
          'Create one module for the three commands. `Register` describes the library. A handler runs only when its tool opens. Each group becomes a collection in the sidebar, and its commands also appear in All tools.',
          source('DeskTools.cs', deskTools),
          'Each `group.Tool` call supplies an ID, a name for the card, a short description and the method to run. The remaining arguments add an icon and search terms. A display name can change while the ID stays stable.',
          'The byline form assigns a key to each answer. For example, `fields["role"]` returns the selected credit label. The name is required and has a length limit. The optional section adds a separator only when it contains text.',
          'Clean tags strips leading hash signs and ignores blank lines and case differences. Its formatting logic lives in `UniqueTags`, which the next guide also uses for a live preview.',
          'The file field has a Browse button. Its validator checks only the extension, keeping file access out of the form. The handler opens the file after submission and reports problems such as invalid UTF-8 or a missing file. The preview reads up to 12 lines. A long single line can still be large.',
          { tip: 'Use the [prompts and forms guide](#/prompts) to add another field or change the validation rules. Give each new command a unique ID so search and saved favorites keep referring to the right tool.' }
        ]
      },
      {
        title: 'Run the app and check the results',
        blocks: [
          'Save this short test draft as UTF-8 in the project folder. Keep it for the later task guide.',
          source('tides.md', sample, 'text'),
          source('PowerShell · CopyDesk folder', 'dotnet build\ndotnet run --no-build', 'powershell'),
          'The first window should show three cards. Press Ctrl+K, type `author` and press Enter. That search works because the byline registration includes an alias. Try sending the form with the name blank, then enter Maya Chen and Science. Press Ctrl+Enter to submit the corrected form.',
          { table: [
            ['Try', 'Expected behavior'],
            ['Leave the name blank', 'The name field shows an error and the other answers remain available.'],
            ['Use the default credit with Maya Chen and Science', 'Copy result gives `Words by Maya Chen · Science`.'],
            ['Choose Photos and leave the section empty', 'The output is `Photos by Maya Chen` with no trailing separator.'],
            ['Paste #Oceans, oceans and Field notes on three separate lines into Clean tags', 'Submit with Ctrl+Enter to get `Oceans, Field notes`.'],
            ['Browse to tides.md and enter 13', 'The form asks for a number from 1 to 12.'],
            ['Change the count to 2', 'The preview shows the title and the line beginning with `[TODO]`.']
          ] },
          'Use Esc to return to the library. Star a tool, close the window and run the project again. The favorite should survive the restart. Next, [design the window](#/gui-layout) or [add a background task](#/gui-tasks).'
        ]
      }
    ]
  },
  {
    slug: 'gallery',
    title: 'Desktop gallery',
    summary: 'Compare the native Windows menus, then apply the same settings to your own toolkit.',
    sections: [
      {
        title: 'Browse a large collection',
        blocks: [
          { screens: [
            ['library', 'Paper theme with 86 tools, a collection sidebar, and one row per command', 'Paper', 1150, 780],
            ['forge', 'The same list in the dark Forge theme', 'Forge', 1150, 780],
            ['compact', 'Compact Paper window with an icon sidebar and wrapped descriptions', 'Narrow', 480, 545]
          ] },
          'These views come from the AERIS sample app. Select a collection to narrow the list, or press Ctrl+K and type a word from the description. Press Enter to open the first match. Down moves focus from search to the results. The star pins a tool to Favorites.',
          'To build a similar app, open the [project builder](#/starter), choose Windows GUI and select Full toolkit. The three commands that send messages need an explicit selection in [Commands](#/starter/commands). In [Appearance](#/starter/appearance), choose Paper and List. Leave icons and descriptions on, then [download the project](#/starter/source).'
        ]
      },
      {
        title: 'Set a first-run theme',
        blocks: [
          'In the [CopyDesk example](#/gui), replace the last two lines of `Program.cs` with the following code. Moving Paper to the first position sets a default while allowing a returning user to keep the theme they saved.',
          source('Program.cs · after registering the tools', `app.Themes.Remove(ConsoleTheme.Paper);
app.Themes.Insert(0, ConsoleTheme.Paper);

var desktop = new DesktopOptions
{
    Layout = LibraryLayout.List,
    ShowDescriptions = true,
    ShowIcons = true,
    ShowArtwork = false,
    Radius = 6
};
return app.RunDesktop(desktop);`),
          'Choose Forge under Appearance for the dark view. To preview a palette for one launch, set `desktop.Theme = "Forge";` before calling `RunDesktop`. Remove the assignment when you want saved choices to apply again.'
        ]
      },
      {
        title: 'Test a narrow window',
        blocks: [
          'Try the Narrow view above, then drag the right edge of your own app inward. With the default sidebar width of 225, the sidebar shrinks to 60 when the content area falls below 755 device-independent pixels. That breakpoint follows `SidebarWidth + 530`.',
          'Test your longest tool name and its first sentence at that size. Keep the action in the name so it remains clear if you turn off descriptions. For a small, visual collection, [switch to a grid and supply your own icons](#/gui-layout).'
        ]
      },
      {
        title: 'Open a form',
        blocks: [
          { screens: [['form', 'Message link form with three fields and one highlighted Continue button in Forge', 'Message link', 1150, 780]] },
          'This example builds a Discord link locally. Add `discord.link` from [Commands](#/starter/commands) and open Message link. Enter the server, channel and message IDs, then press Ctrl+Enter. Esc cancels the form.',
          'To skip the menu at startup, add `StartTool = "discord.link",` inside the `DesktopOptions` initializer. The ID must be registered in your project. For your own form, start with [custom tools](#/starter/custom) or write a [ToolForm in C#](#/prompts).'
        ]
      }
    ]
  },
  {
    slug: 'gui-layout',
    title: 'Design the tool window',
    summary: 'Give CopyDesk a readable color palette, responsive cards, its own icon and a live editor for tags.',
    sections: [
      {
        title: 'Choose what stays visible',
        blocks: [
          'Start with the working [CopyDesk project](#/gui). An editor opens the same few commands repeatedly, so put the action names near the top, keep the descriptions short and leave the search box easy to reach. Switch from the [default list](#/gallery) to a grid and add a live preview for tags.',
          { table: [
            ['Decision', 'CopyDesk setting', 'What to check'],
            ['Show up to three cards per row', '`MaxColumns = 3` and `TileWidth = 230`', 'Long titles still fit as the window narrows.'],
            ['Reserve room for the library', '`SidebarWidth = 210` and `ShowArtwork = false`', 'The header stays quiet and the sidebar folds to icons on narrow windows.'],
            ['Keep secondary text legible', 'Dark slate text on warm paper', 'Descriptions, focus borders and selection marks remain distinct.'],
            ['Keep familiar navigation', 'Use the built-in tool cards', 'Stars, search, keyboard navigation and the list switch keep working.']
          ] },
          'The next two files go alongside `Program.cs`. Close the running app before rebuilding so the executable can be replaced.'
        ]
      },
      {
        title: 'Define the palette and icons',
        blocks: [
          'Add this file first. It puts a light palette called Newsprint at the front of the theme list and gives the window a dark green mark with three lines of type. The mark is drawn in memory and needs no image files.',
          source('DeskStyle.cs', deskStyle),
          'In `Program.cs`, replace `var desktop = new DesktopOptions();` with the following line. Keep the call to `app.RunDesktop(desktop)` at the end.',
          source('Program.cs · choose the window style', styledBoot),
          'Run `dotnet run`. A first launch uses Newsprint. If the previous guide saved another palette, open Appearance and select Newsprint. Inserting a palette preserves the choice of a returning user.',
          'The `Icon` factory makes a new text badge for each tool. Returning `null` for a group preserves its regular sidebar icon. The separate `WindowIcon` appears in the window and collapsed sidebar. Freezing the drawing lets the desktop thread use it even if startup created it on another thread.'
        ]
      },
      {
        title: 'Build a live tag editor',
        blocks: [
          'Repeatedly submitting a form makes it hard to spot duplicate labels. Give this one tool two editors. The upper editor accepts one tag per line. The lower editor displays exactly what a person will copy into the publishing system.',
          source('TagsView.cs', tagsView),
          'The view uses the same `DeskTools.UniqueTags` function as the original handler. Each edit updates the count and the read-only output. Clearing the source clears the result. A visible warning handles input over 12,000 UTF-16 code units so the editor never silently drops part of a pasted list.',
          'Each label targets its editor, and the border changes color on focus. The outer scroll viewer keeps the result within reach in a short window. Using the current theme for the border and text keeps the editor readable when you switch palettes.'
        ]
      },
      {
        title: 'Connect the new view to its command',
        blocks: [
          'Replace the final two lines of `Program.cs` with these three lines. Keep the original `app.Menu.Add(new DeskTools());` registration above them.',
          source('Program.cs · final three lines', finalBoot + '\nreturn app.RunDesktop(desktop);'),
          'The key matches the existing command ID. Opening Clean tags now creates this editor, while Build a byline and Preview a draft still use standard forms. The host provides the title, description, star and back navigation. The custom view supplies its own controls and result.',
          { tip: 'The built-in Copy result action belongs to standard handlers. For this editor, focus Result with Alt+R, then press Ctrl+A and Ctrl+C. See [Custom WPF views](#/views) for card factories, custom branding and embedding the library in a larger application.' }
        ]
      },
      {
        title: 'Check the design at different sizes',
        blocks: [
          'Run `dotnet run`, open Clean tags and paste these lines.',
          source('Tag input', '#Oceans\n oceans \n\nField notes\n#OCEANS', 'text'),
          'The count should be 2 and the result should read `Oceans, Field notes`. Remove both unique labels and check that the previous result disappears. A line containing only `#` is ignored.',
          'Return to the library. Drag the window narrower until the sidebar labels disappear, then widen it again. Check both grid and list view. Switch from Newsprint to Forge and reopen the editor. Verify that the text, input outline and active border still stand out.',
          'If a large set of tools makes the grid hard to scan, try `Layout = LibraryLayout.List` in `DeskStyle.Create`. To add a file analysis command that keeps the window responsive, continue to [Desktop tasks](#/gui-tasks).'
        ]
      }
    ]
  },
  {
    slug: 'gui-tasks',
    title: 'Desktop tasks',
    summary: 'Add a cancellable draft checker that reports progress, distinguishes unfinished work from read errors and returns a short report.',
    sections: [
      {
        title: 'Choose the result before writing the loop',
        blocks: [
          'Use either the [original CopyDesk app](#/gui) or the [styled version](#/gui-layout). Editors leave `[TODO]` in drafts to mark unfinished work. The new command should identify the first places to look without copying every matching paragraph into the window.',
          'Each line counts at most once. Case does not matter, so `[todo]` also matches. The report includes the number of lines checked, the number marked and up to five one-based line numbers. The source stays unchanged.',
          { table: [
            ['Situation', 'Feedback'],
            ['A valid draft contains markers', 'Show a warning and a copyable report. The scan itself succeeded.'],
            ['A valid draft contains no markers', 'Show a report with zero marked lines.'],
            ['The file is empty', 'Explain why there is nothing to review.'],
            ['The file cannot be opened or decoded', 'Suggest a corrective action without showing raw exception details.'],
            ['The person leaves during a scan', 'Stop reading and discard the unfinished report.']
          ] }
        ]
      },
      {
        title: 'Separate the scan from the interface',
        blocks: [
          'Save the following file alongside `DeskTools.cs`. The handler asks for a path, creates a progress indicator and presents results. The scanner takes a path, a progress callback and a cancellation token. That smaller interface also makes it possible to test the scan without opening a window.',
          source('DraftAudit.cs', draftAudit),
          'The scanner reads one line at a time. Its list stops growing at five entries even if every line contains a marker. The reader still needs enough memory for the longest individual line. The `using` declaration closes the file on completion, cancellation and failure.',
          'The file reader can fetch bytes ahead of the current line. Its position gives an estimate of work completed. The code checks that estimate every 128 lines, caps it at 99% and reports 100% only after reaching the end. Empty files skip the division.'
        ]
      },
      {
        title: 'Add Find TODOs to Review',
        blocks: [
          'Inside `DeskTools.Register`, find the Review group. Insert this statement immediately after the existing Preview a draft registration, before the closing brace of that group.',
          source('DeskTools.cs · inside Review', auditRegistration.replace(/^ {12}/gm, '')),
          'The method returns `Task`, so the host waits for the operation before showing its completion controls. The standard desktop host runs registered handlers on a worker thread and sends context output to the UI dispatcher. The handler can await file reads directly.',
          'Use `ctx.Hint` for instructions and `ctx.Warn` for a recoverable issue. Use `ctx.Write` for the final report. Copy result includes the report and leaves those instructions and warnings behind. An error reported with `ctx.Error` marks the invocation as failed. It does not end the method by itself.'
        ]
      },
      {
        title: 'Check progress and cancellation',
        blocks: [
          'To exercise the progress indicator, create a larger test file from PowerShell. This script writes a uniquely named draft to your temporary folder and prints its path. Paste that path into Find TODOs. You can delete the test file after checking the report.',
          source('PowerShell · create a test draft', `$name = "copydesk-" + [Guid]::NewGuid() + ".txt"
$draft = Join-Path $env:TEMP $name
$newline = [Environment]::NewLine
$chunk = (("Ready" + $newline) * 999) + "[TODO] Check caption" + $newline
$writer = [IO.StreamWriter]::new($draft)
try {
    for ($i = 0; $i -lt 1000; $i++) { $writer.Write($chunk) }
} finally {
    $writer.Dispose()
}
$draft`, 'powershell'),
          'The report should show 1,000,000 lines checked and 1,000 marked. The first five matches are lines 1000, 2000, 3000, 4000 and 5000. Fast machines may finish before you see every progress update.',
          'The desktop requests cancellation when you leave the tool or close the window. Pass the token to reads and check it inside loops so even buffered operations can stop. Check once more before writing the result.',
          'The catch clauses handle expected file errors. They let `OperationCanceledException` reach the host. A canceled invocation should never display a message telling the person to fix the file.',
          { tip: 'A short draft may finish before the progress bar becomes visible. To test cancellation deterministically, temporarily add `await Task.Delay(5000, token);` immediately after `progress.Report(0);` in ScanAsync. Run the app, start a scan, press Esc during the delay and open Build a byline. Verify that no old report appears. Remove the delay and rebuild.' }
        ]
      },
      {
        title: 'Verify the report and recovery paths',
        blocks: [
          'Run `dotnet run`. Search for `checklist`, open Find TODOs and browse to the UTF-8 draft below. Use the same `tides.md` file if you made it earlier.',
          source('tides.md', sample, 'text'),
          source('Expected Copy result', 'Lines checked   4\nMarked lines    2\nFirst matches   2, 4', 'text'),
          'The warning should appear above the report. Try the following variations with copies of the draft.',
          { table: [
            ['Test', 'Expected result'],
            ['Repeat the marker twice on line 2', 'Two marked lines in total, with first matches 2 and 4.'],
            ['Remove both markers', 'Four lines checked, zero marked and no first-matches row.'],
            ['Use seven lines, each containing a marker', 'Seven marked lines, with only 1 through 5 listed.'],
            ['Select a zero-byte text file', 'A warning asks for a draft with text.'],
            ['Type a nonexistent path ending in .txt inside an existing folder', 'A message asks you to choose the file again.'],
            ['Use a valid draft immediately afterward', 'A new report appears without errors from the previous run.']
          ] },
          'For other kinds of background work, the same division applies. Give the worker plain input, progress and a token. Let the handler translate the result into messages. The [execution and testing guide](#/execution) shows how to exercise tool handlers with scripted input.'
        ]
      }
    ]
  }
];
