// The sample download and the copy buttons share these exact files.
export const sharedProject = {
  'NuGet.Config': `<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="Aeris" value="https://aeris.justloofy.dev/nuget/index.json" />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
  </packageSources>
  <packageSourceMapping>
    <clear />
    <packageSource key="Aeris">
      <package pattern="Aeris.*" />
    </packageSource>
    <packageSource key="nuget.org">
      <package pattern="*" />
    </packageSource>
  </packageSourceMapping>
</configuration>`,

  'Cue.slnx': `<Solution>
  <Project Path="Cue.Tools/Cue.Tools.csproj" />
  <Project Path="Cue.Cli/Cue.Cli.csproj" />
  <Project Path="Cue.Gui/Cue.Gui.csproj" />
</Solution>`,

  'Cue.Tools/Cue.Tools.csproj': `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Aeris.Core" Version="[{{version}}]" />
  </ItemGroup>
</Project>`,

  'Cue.Tools/Catalog.cs': `using Aeris.Core;

namespace Cue.Tools;

public static class Catalog
{
    public static void Register(ToolMenu menu) => menu
        .Add(new SessionTools())
        .Add(new BadgeTools());

    public static string? PreferencesPath
    {
        get
        {
            var root = Environment.GetFolderPath(
                Environment.SpecialFolder.LocalApplicationData,
                Environment.SpecialFolderOption.DoNotVerify);
            return string.IsNullOrWhiteSpace(root)
                ? null
                : Path.Combine(root, "Cue", "preferences.json");
        }
    }
}`,

  'Cue.Tools/SessionTools.cs': `using System.Globalization;
using Aeris.Core;

namespace Cue.Tools;

public sealed class SessionTools : IToolModule
{
    public void Register(ToolMenu menu) => menu.Tool(
        "session.end", "Session end", "Calculate a finish time",
        Run, icon: "◷", keywords: ["schedule", "minutes"]);

    private static void Run(ToolContext ctx)
    {
        var form = new ToolForm("Session timing")
            .Text("start", "Start (HH:mm)", initial: "09:00",
                validate: text => TimeOnly.TryParseExact(text, "HH:mm",
                    CultureInfo.InvariantCulture, DateTimeStyles.None, out _)
                    ? null : "Use a 24-hour time such as 09:30.")
            .Integer("minutes", "Length in minutes", min: 1, max: 720, initial: 45);

        var answers = ctx.Form(form);
        var start = TimeOnly.ParseExact(answers["start"], "HH:mm", CultureInfo.InvariantCulture);
        var minutes = int.Parse(answers["minutes"], CultureInfo.InvariantCulture);
        var end = start.AddMinutes(minutes, out int days);
        var clock = end.ToString("HH:mm", CultureInfo.InvariantCulture);
        var suffix = days == 0 ? "" : " next day";
        ctx.Success($"Ends at {clock}{suffix}");
    }
}`,

  'Cue.Tools/BadgeTools.cs': `using Aeris.Core;

namespace Cue.Tools;

public sealed class BadgeTools : IToolModule
{
    public void Register(ToolMenu menu) => menu.Tool(
        "badge.make", "Name badge", "Format a workshop badge", ctx =>
        {
            var form = new ToolForm("Attendee")
                .Text("name", "Display name")
                .Choice("role", "Role", "Guest", "Speaker", "Host");
            var answers = ctx.Form(form);
            ctx.Success($"{answers["name"].Trim()} / {answers["role"]}");
        }, icon: "◇", keywords: ["speaker", "attendee"]);
}`,

  'Cue.Cli/Cue.Cli.csproj': `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <OutputType>Exe</OutputType>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../Cue.Tools/Cue.Tools.csproj" />
    <PackageReference Include="Aeris.ConsoleKit" Version="[{{version}}]" />
  </ItemGroup>
</Project>`,

  'Cue.Cli/Program.cs': `using Aeris.ConsoleKit;
using Cue.Tools;

var app = new ConsoleApp("Cue")
{
    Subtitle = "Workshop tools",
    PreferencesPath = Catalog.PreferencesPath
};
Catalog.Register(app.Menu);
return await app.RunAsync(args);`,

  'Cue.Gui/Cue.Gui.csproj': `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0-windows</TargetFramework>
    <OutputType>WinExe</OutputType>
    <UseWPF>true</UseWPF>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../Cue.Tools/Cue.Tools.csproj" />
    <PackageReference Include="Aeris.Desktop" Version="[{{version}}]" />
  </ItemGroup>
</Project>`,

  'Cue.Gui/Program.cs': `using Aeris.ConsoleKit;
using Aeris.Desktop;
using Cue.Tools;

var app = new ConsoleApp("Cue")
{
    Subtitle = "Workshop tools",
    PreferencesPath = Catalog.PreferencesPath
};
Catalog.Register(app.Menu);
return await app.RunWithDesktopAsync(["--gui", .. args]);`,

  'Check.ps1': `$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    dotnet build Cue.Cli/Cue.Cli.csproj -c Release --nologo
    if ($LASTEXITCODE -ne 0) { throw 'CLI build failed.' }
    $cli = 'Cue.Cli/bin/Release/net10.0/Cue.Cli.dll'

    $timing = @('25:00', '23:45', '30') | dotnet $cli --plain run session.end
    if ($LASTEXITCODE -ne 0 -or
        -not ($timing -match 'Use a 24-hour time') -or
        -not ($timing -match 'Ends at 00:15 next day')) {
        throw "Session check failed. $timing"
    }

    $badge = @('Sam', '2') | dotnet $cli --plain run badge.make
    if ($LASTEXITCODE -ne 0 -or -not ($badge -match 'Sam / Speaker')) {
        throw "Badge check failed. $badge"
    }
    Write-Output 'Both Cue commands passed.'
} finally {
    Pop-Location
}`
};

const file = (label, lang = 'csharp') => ({label, lang, code: sharedProject[label]});
const terminal = (label, code) => ({label, lang: 'powershell', code});

export default [
  {
    slug: 'shared',
    title: 'Share tools across two apps',
    summary: 'Build Cue, a workshop toolkit with a cross-platform command line and a Windows desktop app. Both run the same C# commands for scheduling a session and preparing a name badge.',
    sections: [
      {
        title: 'Choose where each change belongs',
        blocks: [
          'A speaker takes the stage at `23:45` for 30 minutes. Both apps need to report `Ends at 00:15 next day`. Put that rule in a library, along with the field labels, validation and command IDs. Each executable then decides how to present the result.',
          { table: [
            ['Project', 'Responsibilities', 'Dependencies'],
            ['`Cue.Tools`', 'Commands, validation and the list of modules', '`Aeris.Core`'],
            ['`Cue.Cli`', 'Terminal menu and direct commands', '`Cue.Tools` and `Aeris.ConsoleKit`'],
            ['`Cue.Gui`', 'Windows desktop window and forms', '`Cue.Tools` and `Aeris.Desktop`']
          ] },
          'Use the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) or a compatible newer SDK with .NET 10 support. Build all three projects on Windows. On Linux or macOS, build `Cue.Cli` directly to bring in just the shared library and the console host.',
          { tip: 'For one Windows executable that switches interfaces with `--gui`, try the [Orbit starter](#/downloads). Cue produces separate executables so the CLI can also run on machines without WPF.' }
        ]
      },
      {
        title: 'Set up the workspace',
        blocks: [
          'If you have the Cue project files, open a terminal in the folder containing `Cue.slnx` and skip to [Run the same task twice](#/shared/run-the-same-task-twice). To assemble Cue from scratch, start with an empty directory and create these folders. Each example below names the file to save.',
          terminal('PowerShell', `New-Item -ItemType Directory -Path Cue
Set-Location Cue
New-Item -ItemType Directory -Path Cue.Tools, Cue.Cli, Cue.Gui`),
          { label: 'Completed workspace', lang: 'text', code: `Cue/
├── Cue.slnx
├── NuGet.Config
├── Check.ps1
├── Cue.Tools/
│   ├── Cue.Tools.csproj
│   ├── Catalog.cs
│   ├── SessionTools.cs
│   └── BadgeTools.cs
├── Cue.Cli/
│   ├── Cue.Cli.csproj
│   └── Program.cs
└── Cue.Gui/
    ├── Cue.Gui.csproj
    └── Program.cs` },
          'The solution lets an IDE open all three projects together. Each executable declares its own `ProjectReference` to the tools library, so building a single host also builds its dependencies.',
          file('Cue.slnx', 'xml'),
          'Keep the feed configuration at the workspace root. The `Aeris.*` mapping takes priority over `*`, so AERIS packages come from their own feed and the SDK can fetch runtime packs from NuGet.org. See [NuGet package source mapping](https://learn.microsoft.com/nuget/consume-packages/package-source-mapping) for the matching rules.',
          file('NuGet.Config', 'xml'),
          'The project files pin their package versions with square brackets. When you update AERIS, change the three direct references together and rerun the checks below.'
        ]
      },
      {
        title: 'Write the shared commands',
        blocks: [
          'Start with the library. It targets `net10.0` and has one package dependency. Both hosts already know how to display an `Aeris.Core` form.',
          file('Cue.Tools/Cue.Tools.csproj', 'xml'),
          'The first module registers `session.end`. Validate the clock before parsing it and use an integer field to enforce a duration between 1 and 720 minutes. `TimeOnly.AddMinutes` reports how many midnights the clock crossed. With this duration limit, the result is either today or tomorrow.',
          file('Cue.Tools/SessionTools.cs'),
          'Each answer is a string keyed by its field ID. The clock uses the same invariant format for validation, parsing and output. That keeps `09:30` and `21:30` unambiguous on machines configured for a 12-hour clock. This command calculates wall-clock time without a date, time zone or daylight saving adjustments.',
          'The second module registers `badge.make`. The role field returns the selected text. Someone can type `2` in the numbered console prompt or select Speaker in the desktop form. The command receives `Speaker` in both cases.',
          file('Cue.Tools/BadgeTools.cs'),
          { tip: 'Use `ctx.Form`, `ctx.Success` and the other context methods inside a module. A direct `Console.ReadLine()` would leave the Windows user without a visible prompt.' }
        ]
      },
      {
        title: 'Register the modules once',
        blocks: [
          'Both entry points call `Catalog.Register`. This is the one place to add or remove modules. The shared preference path lets the two programs remember the same theme and favorite command IDs for the current user.',
          file('Cue.Tools/Catalog.cs'),
          'Try adding another tool later by writing a new `IToolModule` in `Cue.Tools` and appending `.Add(new RoomTools())` to the chain once that class exists. Give every command a unique ID across the entire catalog. A display name can change while an existing script continues to use `session.end`.'
        ]
      },
      {
        title: 'Connect the command line',
        blocks: [
          'The console project references the shared project using a path relative to its own project file. Pass `args` through to `RunAsync` and return the host’s exit code. This preserves direct launches, scripted input and error reporting.',
          file('Cue.Cli/Cue.Cli.csproj', 'xml'),
          file('Cue.Cli/Program.cs'),
          'Change the banner, startup animation or layout in this entry point. See [Build a CLI](#/cli) for console-specific options.'
        ]
      },
      {
        title: 'Connect the Windows app',
        blocks: [
          'The Windows project targets `net10.0-windows` and enables WPF. `Aeris.Desktop` brings in `Aeris.ConsoleKit`, so the same `ConsoleApp` object can supply its menu and themes. `WinExe` lets the app open directly into a window.',
          file('Cue.Gui/Cue.Gui.csproj', 'xml'),
          file('Cue.Gui/Program.cs'),
          'The first argument is always `--gui`. The remaining arguments still reach AERIS, so you can open the window on a particular command. The host creates the WPF window and handles the UI thread. This example uses the top-level program as its entry point and needs no `App.xaml`. See [Build a GUI](#/gui) for desktop customization.'
        ]
      },
      {
        title: 'Run the same task twice',
        blocks: [
          'From the Cue root, build both hosts on Windows. The list should contain `session.end` and `badge.make`. If you are working on Linux or macOS, substitute `dotnet build Cue.Cli/Cue.Cli.csproj -c Release` for the first line.',
          terminal('Cue root', `dotnet build Cue.slnx -c Release
dotnet run --project Cue.Cli -c Release --no-build -- --list
dotnet run --project Cue.Cli -c Release --no-build -- run session.end`),
          'Enter `25:00` to check the clock validation, then `23:45` and `30`. You should see `Ends at 00:15 next day`. Now open the same command on Windows and submit those last two values in the form.',
          terminal('Cue root on Windows', 'dotnet run --project Cue.Gui -c Release --no-build -- run session.end'),
          'To check persistence, open the ordinary CLI menu with `dotnet run --project Cue.Cli`. Highlight Name badge, press F to star it, then quit. Start `dotnet run --project Cue.Gui` and check Favorites. Close the first app before changing settings in the second so both read the latest saved file.'
        ]
      },
      {
        title: 'Turn the example into a repeatable test',
        blocks: [
          'Save this PowerShell script beside the solution. It builds the CLI, supplies one answer per line, and checks both the process exit code and the useful parts of the output. The first deliberately invalid time verifies that the prompt retries.',
          file('Check.ps1', 'powershell'),
          terminal('Cue root with PowerShell 7', 'pwsh -File ./Check.ps1'),
          'A passing run prints `Both Cue commands passed.` You can run this check without a desktop session. It covers the real handlers through the CLI. To check keyboard focus, form layout and desktop validation, repeat the Windows walkthrough after changing a field.',
          'When both interfaces behave as expected, [publish the apps](#/publishing) into separate distribution folders.'
        ]
      }
    ]
  },
  {
    slug: 'publishing',
    title: 'Publish and verify your apps',
    summary: 'Create a portable CLI, Windows desktop builds or a dual-mode Orbit release. Choose the runtime, test the files your users will receive and keep preferences across upgrades.',
    sections: [
      {
        title: 'Pick a release for your audience',
        blocks: [
          'Start with the [shared Cue projects](#/shared) or the [Orbit starter](#/downloads). AERIS packages are inputs to your build. People running your tool need the files produced by `dotnet publish`. They can use those files without your source project, NuGet cache or SDK.',
          { table: [
            ['Audience', 'Publish mode', 'What the target machine needs'],
            ['CLI users on different operating systems', 'Portable framework-dependent DLL', '.NET 10 Runtime for the local operating system and architecture'],
            ['Windows users with .NET installed', 'Framework-dependent GUI or Orbit', '.NET 10 Desktop Runtime for the selected architecture'],
            ['Windows users without .NET installed', 'Self-contained CLI, GUI or Orbit', 'A Windows machine matching the selected architecture']
          ] },
          'A framework-dependent build uses an installed compatible runtime and benefits from its patch updates. A self-contained build includes the runtime, increasing download size. Republish it with updated runtime packs when you ship .NET fixes. See [Microsoft’s publishing overview](https://learn.microsoft.com/dotnet/core/deploying/) for the trade-offs.',
          { tip: 'Orbit uses WPF in the same executable as its console menu. Its framework-dependent build needs the [Windows Desktop Runtime](https://learn.microsoft.com/dotnet/core/install/windows) even if the user only runs the terminal commands. Use the separate Cue CLI for Linux and macOS.' }
        ]
      },
      {
        title: 'Choose a clean output location',
        blocks: [
          'Run the Cue commands in PowerShell from the folder containing `Cue.slnx`. Each command names a project file and writes into its own directory under `out`. Use a fresh directory for each build so old dependencies cannot slip into a new archive.',
          terminal('Cue root', `dotnet --list-sdks
dotnet --list-runtimes
pwsh -File ./Check.ps1`),
          'Look for `Microsoft.NETCore.App 10.0.x` to run the framework-dependent CLI and `Microsoft.WindowsDesktop.App 10.0.x` for the Windows app. Run the runtime check on the destination machine too. Publish from the SDK machine, with network access for any missing packages.',
          'The examples use `win-x64` for 64-bit Intel or AMD Windows. Change the runtime identifier and the output folder together for another target, for example `win-arm64`. The CLI also supports other platforms. The WPF projects target Windows. See the [.NET runtime identifier catalog](https://learn.microsoft.com/dotnet/core/rid-catalog).'
        ]
      },
      {
        title: 'Publish Cue with an installed runtime',
        blocks: [
          'For one CLI folder you can share across platforms, omit the platform launcher with `UseAppHost=false`. This sample uses managed libraries. Run the published DLL through the destination machine’s `dotnet` command.',
          terminal('Cue root', `dotnet publish Cue.Cli/Cue.Cli.csproj -c Release --self-contained false -p:UseAppHost=false -o out/cli-portable
dotnet ./out/cli-portable/Cue.Cli.dll --list
@('Sam', '2') | dotnet ./out/cli-portable/Cue.Cli.dll --plain run badge.make`),
          'The badge check should print `Sam / Speaker`. For a Windows desktop release, include the Windows launcher and keep `--self-contained false`.',
          terminal('Cue root on Windows', `dotnet publish Cue.Gui/Cue.Gui.csproj -c Release -r win-x64 --self-contained false -o out/gui-runtime
./out/gui-runtime/Cue.Gui.exe run session.end`),
          'The desktop executable supplies `--gui` itself. Enter `09:00` and `45` and check for `Ends at 09:45`. For additional launch options, see [Build a CLI](#/cli) and [Build a GUI](#/gui).'
        ]
      },
      {
        title: 'Include the runtime with Cue',
        blocks: [
          'Run either or both commands. The first restore may download runtime packs for the selected platform. Let `dotnet publish` perform its restore, especially when switching from a portable build.',
          terminal('Cue root on Windows', `dotnet publish Cue.Cli/Cue.Cli.csproj -c Release -r win-x64 --self-contained true -o out/cli-win-x64
dotnet publish Cue.Gui/Cue.Gui.csproj -c Release -r win-x64 --self-contained true -o out/gui-win-x64`),
          'Use the executables in the new folders. The CLI accepts piped input for a quick check. The second line opens a desktop form.',
          terminal('Check the two executables', `@('23:45', '30') | ./out/cli-win-x64/Cue.Cli.exe --plain run session.end
./out/gui-win-x64/Cue.Gui.exe run badge.make`),
          'Expect `Ends at 00:15 next day` from the CLI. In the GUI enter Sam, select Speaker and submit. The result should be `Sam / Speaker`. Keep the full contents of each output folder together. Self-contained publishing still produces multiple files.'
        ]
      },
      {
        title: 'Package the dual-mode Orbit starter',
        blocks: [
          'Extract Orbit and work in the folder containing `Orbit.csproj`. The commands below use `../out` to keep generated files outside this single-project directory. You can open the same executable from a terminal or launch it with `--gui`.',
          'Before a self-contained publish, check `NuGet.Config`. A configuration containing only the AERIS feed can restore the four app libraries but cannot fetch missing Microsoft runtime packs. Orbit 2.2 and newer already include both sources. For an older unmodified starter, use this file. If you already have other sources, merge the two mappings instead.',
          file('NuGet.Config', 'xml'),
          terminal('Orbit root on Windows', `dotnet publish Orbit.csproj -c Release -r win-x64 --self-contained false -o ../out/orbit-runtime
dotnet publish Orbit.csproj -c Release -r win-x64 --self-contained true -o ../out/orbit-win-x64`),
          'Choose the folder that matches your deployment. These checks exercise the self-contained build.',
          terminal('Orbit root on Windows', `../out/orbit-win-x64/Orbit.exe --list
'Robin' | ../out/orbit-win-x64/Orbit.exe --plain run hello
../out/orbit-win-x64/Orbit.exe --gui run label`),
          'The list should include `hello`, `label` and `tidy`. The prompt should print `Hello, Robin!`. The desktop command opens the project label form. For a desktop shortcut, use the full path to `Orbit.exe` as the target and add `--gui` after the closing quote.'
        ]
      },
      {
        title: 'Preserve preferences across upgrades',
        blocks: [
          'Cue already points both hosts at the same per-user settings file. The downloaded Orbit sample keeps preferences in memory. To persist them, insert the following code after creating `app` in Orbit’s `Program.cs`, then publish again.',
          { label: 'Orbit/Program.cs · after creating app', lang: 'csharp', code: `var data = Environment.GetFolderPath(
    Environment.SpecialFolder.LocalApplicationData,
    Environment.SpecialFolderOption.DoNotVerify);
if (!string.IsNullOrWhiteSpace(data))
    app.PreferencesPath = System.IO.Path.Combine(data, "Orbit", "preferences.json");` },
          'On Windows, expect `%LOCALAPPDATA%\\Orbit\\preferences.json` after saving a theme or favorite. AERIS creates the directory when saving. Keep this file outside the installation directory so users can replace the app folder without losing settings.',
          'Keep theme names and tool IDs stable between releases. Favorites are stored by ID. A theme is stored by name. Test the upgrade by starring a tool, closing the old version and opening a fresh copy from another folder as the same user.'
        ]
      },
      {
        title: 'Test the archive you plan to share',
        blocks: [
          'From the Cue root, compress the contents of the publish folder into a new ZIP. Extract it into an empty directory and run the extracted copy. Use the GUI folder and its executable for a separate Windows desktop ZIP.',
          terminal('Cue root on Windows', `Compress-Archive -Path ./out/cli-win-x64/* -DestinationPath ./out/Cue.Cli-win-x64.zip
Get-FileHash ./out/Cue.Cli-win-x64.zip -Algorithm SHA256
Expand-Archive ./out/Cue.Cli-win-x64.zip ./out/check-cli
@('Sam', '2') | ./out/check-cli/Cue.Cli.exe --plain run badge.make`),
          'Record the checksum alongside the version, platform and runtime choice. Compare it with the hash of a downloaded copy. Test on a machine matching the intended platform, ideally one without the SDK. A framework-dependent test machine needs the chosen runtime. For a self-contained check, use a machine without a separately installed .NET runtime.',
          { table: [
            ['Symptom', 'What to check'],
            ['`NU1100` names a Microsoft runtime pack', 'Confirm the NuGet.org source and its mapping are present. Run publish again with restore enabled.'],
            ['The CLI works but WPF reports a missing framework', 'Check for the .NET 10 Desktop Runtime matching the executable’s architecture.'],
            ['The copied EXE reports a missing DLL or runtime configuration', 'Extract the entire archive and compare its files with the original publish folder.'],
            ['A desktop shortcut exits before opening a window', 'Check the ID with `--list` in the matching CLI release. Verify the module was registered before startup.'],
            ['New settings disappear on restart', 'Confirm the app has a writable preferences path, then close other instances before saving.'],
            ['An output file is locked during publish', 'Close the running app or publish into a new directory and test that copy.']
          ] },
          'For the complete set of flags and output options, see [dotnet publish](https://learn.microsoft.com/dotnet/core/tools/dotnet-publish).'
        ]
      }
    ]
  }
];
