import { install } from './start.js';

const main = String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("PrintDesk") { Subtitle = "Paper and labels" };
app.Menu.Add(new PrintTools());
return await app.RunAsync(args);`;

const commands = String.raw`using Aeris.Core;

public sealed class PrintTools : IToolModule
{
    public void Register(ToolMenu menu)
    {
        menu.Group("Paper", "Plan a print job", group => group
            .Tool("paper.sheets", "Sheet count", "Calculate sheets per print job",
                Sheets, keywords: ["duplex", "copies"])
            .Tool("paper.stock", "Stock check", "Check a job against available paper",
                Stock));

        menu.Group("Labels", "Create packing labels", group => group
            .Tool("labels.batch", "Numbered labels", "Generate a sequence of box IDs",
                Batch, keywords: ["serial", "boxes"])
            .Tool("labels.list", "Address list", "Keep one copy of each address line",
                Addresses));
    }

    private static void Sheets(ToolContext ctx)
    {
        int pages = ctx.AskInt("Pages per copy", 1, 10000);
        int copies = ctx.AskInt("Copies", 1, 1000, defaultValue: 1);
        int sides = ctx.Choose("Printing", "Single-sided", "Double-sided");
        int perCopy = sides == 0 ? pages : (pages + 1) / 2;
        ctx.Write($"Sheets needed: {perCopy * copies}");
    }

    private static void Stock(ToolContext ctx)
    {
        int required = ctx.AskInt("Sheets needed", 1, 10000000);
        int available = ctx.AskInt("Sheets in stock", min: 0);
        if (available < required)
        {
            ctx.Error($"Missing sheets: {required - available}");
            return;
        }
        ctx.Write($"Sheets left: {available - required}");
    }

    private static void Batch(ToolContext ctx)
    {
        var prefix = ctx.Ask("Prefix", "BOX", validate: s =>
            s.Length <= 8 && s.All(char.IsAsciiLetterOrDigit)
                ? null : "Use 1 to 8 letters A-Z or digits.");
        int count = ctx.AskInt("Labels", 1, 100, defaultValue: 3);
        for (int i = 1; i <= count; i++)
            ctx.Write($"{prefix.ToUpperInvariant()}-{i:D3}");
    }

    private static void Addresses(ToolContext ctx)
    {
        var input = ctx.AskMultiline("One address per line");
        var lines = input.ReplaceLineEndings("\n").Split('\n',
            StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        foreach (var address in lines.Distinct(StringComparer.OrdinalIgnoreCase))
            ctx.Write(address);
    }
}`;

const layout = String.raw`using Aeris.ConsoleKit;
using Aeris.Core;

public static class DeskLayout
{
    public static void Apply(ConsoleApp app)
    {
        app.Themes.Insert(0, ConsoleTheme.Aurora with
        {
            Name = "Blueprint",
            Background = 0x101827,
            Selection = 0x213C5D,
            Accent = 0x8BD5FF,
            Secondary = 0xFFC987
        });
        app.Display.MaxWidth = 96;
        app.Display.AnimationMilliseconds = 280;
        app.Display.RenderMenu = Draw;
    }

    private static void Draw(ConsoleFrame frame)
    {
        var ink = frame.Theme;
        var selected = frame.Rows.ElementAtOrDefault(frame.Index);
        if (frame.Height < 3 || frame.Width < 16)
        {
            frame.Line(selected?.Name ?? "No matches", ink.Accent, bold: true);
            return;
        }

        bool wide = frame.Width >= 60;
        string title = wide ? $"PRINTDESK   /   {ink.Name}   /   " : "";
        frame.Line(title + frame.Path, ink.Accent, bold: true);
        if (frame.Height >= 9)
        {
            int length = (int)Math.Round(frame.Width * frame.Animation);
            frame.Line(new string('─', length), ink.Secondary);
        }

        bool notice = frame.Notice != null;
        int reserved = notice ? 1 : 0;
        bool help = frame.Remaining - reserved >= 2;
        if (help) reserved++;
        bool preview = selected != null && frame.Remaining - reserved >= 4;
        if (preview) reserved++;

        if (selected is null) frame.Line("No matches", ink.Muted);
        foreach (var (row, number, active) in frame.Visible(reserved))
        {
            string cursor = active ? ">" : " ";
            string star = row.Starred ? "*" : " ";
            string extra = wide ? $"   {row.Description}" : "";
            string line = $"{cursor}{number,2} {star} {row.Name} {row.Detail}{extra}";
            frame.Line(line, active ? ink.Accent : ink.Text,
                active ? ink.Selection : null, bold: active);
        }

        if (preview && selected != null)
        {
            string detail = selected.Item is Tool tool
                ? $"run {tool.Id}   /   {tool.Description}"
                : selected.Description;
            frame.Line(detail, ink.Secondary);
        }
        if (notice) frame.Line(frame.Notice!, ink.Warning);
        if (help) frame.Line(frame.Help, ink.Muted);
    }
}`;

const withLayout = main.replace('return await', 'DeskLayout.Apply(app);\nreturn await');

const checks = String.raw`$app = Join-Path $PSScriptRoot 'bin/Debug/net10.0/PrintDesk.dll'
if (!(Test-Path -LiteralPath $app)) { throw 'Build PrintDesk first.' }

function Test-PrintDeskCommand($id, $answers, $expectedCode, $expectedText) {
    $lines = $answers | dotnet $app run $id
    $code = $LASTEXITCODE
    if ($code -ne $expectedCode -or !($lines -match [regex]::Escape($expectedText))) {
        throw "$id returned $code with output $lines"
    }
    Write-Output "PASS $id"
}

Test-PrintDeskCommand 'paper.sheets' @('5', '3', '2') 0 'Sheets needed: 9'
Test-PrintDeskCommand 'paper.stock' @('9', '7') 1 'Missing sheets: 2'`;

export const printDeskProject = {
  'PrintDesk.csproj': `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Aeris.ConsoleKit" Version="{{version}}" />
  </ItemGroup>
</Project>`,
  'NuGet.Config': `<?xml version="1.0" encoding="utf-8"?>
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
</configuration>`,
  'Program.cs': main,
  'PrintTools.cs': commands,
  'DeskLayout.cs': layout,
  'check.ps1': checks
};

export default [
  {
    slug: 'cli',
    title: 'Build a CLI multi-tool',
    summary: 'Create PrintDesk, a terminal app that estimates paper use, checks stock and generates two kinds of labels.',
    sections: [
      {
        title: 'Start a fresh project',
        blocks: [
          'Use a terminal and a text editor on Windows, macOS or Linux. Install the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and check that `dotnet --list-sdks` shows it. From the directory where you keep projects, run these commands.',
          {
            label: 'Terminal', lang: 'shell',
            code: 'dotnet new console -n PrintDesk -f net10.0 --no-restore\ncd PrintDesk\n' + install('ConsoleKit', '{{version}}')
          },
          '`Aeris.ConsoleKit` includes the terminal host and brings in `Aeris.Core` for registration and input. The project needs two C# files. Keep both beside `PrintDesk.csproj`.',
          { tip: 'The `--source` option applies to this install. If other people or a build server will restore the project, add the [project-level NuGet.Config](#/installation) before sharing it.' }
        ]
      },
      {
        title: 'Connect the menu to the terminal',
        blocks: [
          'Replace `Program.cs` with the code below. It names the app, adds a collection of commands and passes arguments through to the host. The final `return` gives your shell the command’s exit code.',
          { label: 'Program.cs', lang: 'csharp', code: main },
          'The compiler will recognize `PrintTools` once you add the next file. This separation lets you change the title, palette or layout without touching the calculations.'
        ]
      },
      {
        title: 'Add four tools in two groups',
        blocks: [
          'Create `PrintTools.cs`. The first two tools answer different questions about one print job. Each copy starts on a new sheet, so a five-page document uses three double-sided sheets per copy. Round up before multiplying by the number of copies.',
          { label: 'PrintTools.cs', lang: 'csharp', code: commands },
          '`AskInt` keeps the quantities in range. `Choose` returns zero for single-sided printing and one for double-sided printing. The label validator asks again if the prefix contains spaces or punctuation. A stock shortage is a valid answer to the question, so that handler reports a failed check and returns.',
          'For more on these design choices, see [command groups and modules](#/menus), [prompts and validation](#/prompts) and the [ToolContext API](#/api/ToolContext).'
        ]
      },
      {
        title: 'Try a small order',
        blocks: [
          { label: 'Terminal', lang: 'shell', code: 'dotnet build\ndotnet run --no-build' },
          'Type `1` to open Paper, then `1` again to run Sheet count. Try the first row below. When the result appears, type `b` to return to Paper and `b` again to return to Home. To find Numbered labels, type `/serial`, press Enter and type `1` to run the match.',
          { table: [
            ['Command', 'Answers in order', 'Expected result'],
            ['paper.sheets', '5 pages, 3 copies, Double-sided', 'Sheets needed: 9'],
            ['paper.stock', '9 needed, 12 in stock', 'Sheets left: 3'],
            ['paper.stock', '9 needed, 7 in stock', 'Missing sheets: 2'],
            ['labels.batch', 'kit, then 3', 'KIT-001, KIT-002 and KIT-003 on separate lines'],
            ['labels.list', 'Oak St, oak st, Pine St, then a single dot, each on its own line', 'Oak St and Pine St on separate lines']
          ] },
          'Try `0` for the page count. PrintDesk asks again. Try `kit!` for the prefix, then enter `kit`. The tool keeps working after a corrected answer. Type `q` at a menu to quit.'
        ]
      },
      {
        title: 'Launch one command by ID',
        blocks: [
          'Run the first line to confirm that all four commands were registered. The second opens the sheet calculator directly. It still asks for the three answers. The result stays in the terminal when the program exits.',
          { label: 'Terminal', lang: 'shell', code: 'dotnet run -- --list\ndotnet run -- run paper.sheets' },
          'The first `run` belongs to the .NET SDK. The `--` separator passes the next `run` and command ID to [ConsoleApp](#/api/ConsoleApp). A built application accepts those arguments directly.',
          'Continue with [scripting the CLI](#/cli-scripting) to check results from a shell, or [design a responsive layout](#/cli-layout) to give PrintDesk its own terminal interface. For the built-in title and theme options, see [Console design](#/console).'
        ]
      }
    ]
  },
  {
    slug: 'cli-scripting',
    title: 'Script and test CLI tools',
    summary: 'Run PrintDesk without a keyboard, capture a transcript and use exit codes to catch a failed stock check.',
    sections: [
      {
        title: 'Choose a launch mode',
        blocks: [
          'Start in the [PrintDesk project](#/cli). Build once, then call the DLL directly. This keeps compiler output out of your transcript and avoids rebuilding on every check.',
          { label: 'Terminal', lang: 'shell', code: 'dotnet build\ndotnet ./bin/Debug/net10.0/PrintDesk.dll --list' },
          { table: [
            ['Arguments after the DLL', 'Behavior'],
            ['None', 'Browse the menu until you quit.'],
            ['--plain', 'Browse a numbered menu using line input.'],
            ['run paper.sheets', 'Skip navigation, ask for this tool’s inputs and exit.'],
            ['--plain run paper.sheets', 'Use line input and exit after this tool.'],
            ['--list or --help', 'Print command IDs or usage and exit without a prompt.']
          ] },
          'Direct execution selects a tool. Plain mode controls how the terminal reads and displays it. Redirecting either input or output selects plain mode automatically. For automation, prefer `run` with a stable ID because menu numbers can change.'
        ]
      },
      {
        title: 'Supply answers on standard input',
        blocks: [
          'Send one line per answer in prompt order. The third line below selects Double-sided. A plain menu numbers its choices from 1, even though the C# handler receives index 1 for the second option.',
          {
            label: 'PowerShell', lang: 'powershell',
            code: String.raw`$app = './bin/Debug/net10.0/PrintDesk.dll'
@('5', '3', '2') | dotnet $app run paper.sheets`
          },
          {
            label: 'Bash', lang: 'bash',
            code: String.raw`app=./bin/Debug/net10.0/PrintDesk.dll
printf '%s\n' 5 3 2 | dotnet "$app" run paper.sheets`
          },
          'Both runs end with `Sheets needed: 9`. You may see the prompts and numbered options too. `--plain` produces readable text that includes headings and questions. If a script needs a structured result, call your calculation directly from C# or use a [custom IToolUI](#/execution).',
          { tip: 'A blank input line accepts a default where one exists. Missing input ends the stream. Invalid input consumes another line when validation asks again, which can shift every later answer.' }
        ]
      },
      {
        title: 'Redirect multiline input and output',
        blocks: [
          'In a fresh working directory, the next examples create `addresses.txt` and `report.txt`. Use different filenames if you already have files with those names. The final dot completes the multiline prompt. A line containing `..` represents a literal dot.',
          {
            label: 'PowerShell', lang: 'powershell',
            code: String.raw`@('Oak St', 'oak st', 'Pine St', '.') | Set-Content addresses.txt
Get-Content addresses.txt | dotnet ./bin/Debug/net10.0/PrintDesk.dll run labels.list > report.txt
Get-Content report.txt`
          },
          {
            label: 'Bash', lang: 'bash',
            code: String.raw`printf '%s\n' 'Oak St' 'oak st' 'Pine St' '.' > addresses.txt
dotnet ./bin/Debug/net10.0/PrintDesk.dll run labels.list < addresses.txt > report.txt
cat report.txt`
          },
          'The final two result lines are `Oak St` and `Pine St`. PrintDesk keeps the first spelling of a duplicate. Capture only data you can safely store in a transcript. Use fictitious values in test files.'
        ]
      },
      {
        title: 'Turn a scenario into a repeatable check',
        blocks: [
          'This test checks a calculation and an expected shortage. Save it as `check.ps1` beside `PrintDesk.csproj`, build the project and run `pwsh -File ./check.ps1`. It throws if a direct command returns the wrong exit code or its result changes.',
          {
            label: 'check.ps1', lang: 'powershell',
            code: checks
          },
          'Read `$LASTEXITCODE` immediately after the native command. In Bash, use `$?` immediately after the pipeline. A script configured to stop on a nonzero native exit needs to handle the expected shortage explicitly.'
        ]
      },
      {
        title: 'Diagnose a run that stops early',
        blocks: [
          { table: [
            ['Direct exit code', 'Why it happened', 'What to check'],
            ['0', 'The handler completed successfully.', 'In menu mode, quitting normally also returns 0 even after a failed tool.'],
            ['1', 'The handler called ctx.Error or threw an unexpected exception.', 'Check the tool transcript on standard output. A stock shortage is an intentional failure.'],
            ['2', 'The host rejected an ID or arguments.', 'Read standard error and compare the ID with --list. Answers belong on standard input.'],
            ['130', 'Cancellation or end of input during a tool prompt.', 'Check for a missing answer, a missing multiline terminator or the reserved :back line.']
          ] },
          'For a cancellation test, pipe `:back` into the first prompt. In an interactive terminal, Esc cancels a prompt and Ctrl+C requests cancellation during a tool. Long operations must observe [ToolContext.CancellationToken](#/api/ToolContext).',
          {
            label: 'PowerShell', lang: 'powershell',
            code: String.raw`':back' | dotnet ./bin/Debug/net10.0/PrintDesk.dll run paper.stock
$LASTEXITCODE`
          },
          'If the script keeps waiting, confirm that the command ID follows `run`. With `--plain` alone, the first input goes to the menu. See [Console design](#/console) for numbered navigation and [Execution and testing](#/execution) for in-process tests.'
        ]
      }
    ]
  },
  {
    slug: 'cli-layout',
    title: 'Design a responsive CLI',
    summary: 'Give PrintDesk a custom menu that adapts to a narrow terminal, previews commands and keeps the current selection visible.',
    sections: [
      {
        title: 'Decide how much to customize',
        blocks: [
          'Use the built-in [console design options](#/console) for banners, spacing and palette changes. Reach for `RenderMenu` when you want to decide which rows survive a resize or where the command ID appears.',
          'The default [numbered menu](#/console/navigate-and-review-results) already fits the terminal and uses typed commands. This optional example builds an arrow-driven menu with `RenderMenu`. Keep `PrintTools.cs` from [PrintDesk](#/cli) and add `DeskLayout.cs`. The downloadable project already includes this file. Activate it in `Program.cs` as shown below.',
          { table: [
            ['Available space', 'Layout decision'],
            ['Below 16 columns or 3 rows', 'Keep just the active name or the empty-state message.'],
            ['16 to 59 columns', 'Keep the path, cursor, number and name. Use spare rows for a preview.'],
            ['60 columns or more', 'Include the app and palette names, plus descriptions beside entries.'],
            ['9 rows or more', 'Draw a short animated rule below the heading.']
          ] }
        ]
      },
      {
        title: 'Draw one frame at a time',
        blocks: [
          'Copy this entire file into the project. `Apply` installs the Blueprint palette and registers the renderer. `Draw` reads the live palette on every call so theme previews also change your custom menu.',
          { label: 'DeskLayout.cs', lang: 'csharp', code: layout },
          'The arrow and asterisk identify the selection and favorites even with colors disabled. `Line` clips to available terminal cells. Giving the selected line a background extends that highlight across the row. Pass ordinary text and RGB values so the host can handle terminal styling.',
          'See the [ConsoleFrame API](#/api/ConsoleFrame), [ConsoleEntry API](#/api/ConsoleEntry) and [ConsoleTheme API](#/api/ConsoleTheme) for all available fields.'
        ]
      },
      {
        title: 'Connect and run the layout',
        blocks: [
          'Replace `Program.cs` with this version. The new line applies the layout before the menu opens.',
          { label: 'Program.cs', lang: 'csharp', code: withLayout },
          { label: 'Terminal', lang: 'shell', code: 'dotnet run\ndotnet run -- --theme Paper --no-animation' },
          'Run the first command in a terminal with no pipes or redirects. Press `T` and move through the choices to see the palette update. Press Esc to discard the preview. Quit the menu before trying the second launch to check the layout against a light background.',
          'Only the interactive menu calls the renderer. Direct commands skip it and [plain mode](#/cli-scripting) keeps the numbered interface. To return to the built-in menu while keeping Blueprint, remove the `app.Display.RenderMenu = Draw;` assignment.'
        ]
      },
      {
        title: 'Keep the active tool in view',
        blocks: [
          'After drawing the header, `frame.Remaining` reports the unused lines. The renderer reserves a line for any notice, then makes room for help and a preview only if it can still show an entry. `frame.Visible(reserved)` chooses the slice of rows around the selection.',
          'Draw one line per returned entry. Adding an extra description line inside that loop consumes twice the space that `Visible` budgeted. Put longer details in a single preview below the list instead.',
          '`frame.Index` starts at zero and `number` starts at one. Search can return no rows, so `ElementAtOrDefault` protects the empty state. Theme entries and the Favorites shortcut can have a null `Item`. The `is Tool` check keeps the run hint specific to executable commands.',
          { tip: 'Redraws happen on navigation, resize and startup animation. Keep file reads, prompts and command execution outside the renderer. With reduced motion, `frame.Animation` is already 1 and the rule appears at full width.' }
        ]
      },
      {
        title: 'Test resizing and result review',
        blocks: [
          { table: [
            ['Try this', 'What to look for'],
            ['Press / and then End with an empty query.', 'All four tools are searchable. The last entry stays highlighted as you shorten the window.'],
            ['Type zzz in search.', 'The menu displays No matches without indexing a missing row.'],
            ['Press Esc, open Labels and press F on a tool.', 'An asterisk marks the tool and Favorites appears at Home.'],
            ['Open Numbered labels and request 100 labels.', 'After completion, Page Up, Page Down, Home and End move through the results.'],
            ['Run with --plain.', 'The standard numbered menu remains usable without a custom frame.']
          ] },
          'The custom renderer owns menu rows only. Write tool results with `ctx.Write` or `ctx.Success` so the console can keep them for review. Use [prompts and output methods](#/prompts) to separate instructions, warnings and results.'
        ]
      }
    ]
  }
];
