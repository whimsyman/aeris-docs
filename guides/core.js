export default [
  {
    slug: 'menus',
    title: 'Menus and commands',
    summary: 'Register a command, organize related tools into groups and reuse the same menu in a console or desktop app.',
    sections: [
      {
        title: 'Register your first command',
        blocks: [
          'Start in a .NET 10 console project. `Aeris.ConsoleKit` brings in `Aeris.Core`, which defines the menu and the context passed to each tool. Each `Program.cs` example on this page runs on its own.',
          {
            code: 'dotnet add package Aeris.ConsoleKit --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Writing desk");
app.Menu.Tool("text.trim", "Trim text", "Remove spaces at both ends", ctx =>
{
    var text = ctx.Ask("Text");
    ctx.Write(text.Trim());
}, icon: "Aa", keywords: ["whitespace", "clean"]);

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Run `dotnet run` to open the menu. `dotnet run -- --list` lists the registered commands. Use `dotnet run -- run text.trim` to skip navigation and open just this command.',
          'The first three arguments give the tool its ID, display name and description. The final function runs when someone opens the tool. Use `ctx` for prompts and results so the same function works in either interface.',
          { tip: 'Keep IDs stable so saved favorites and command-line shortcuts keep working when you rename a tool. Start with an ASCII letter or digit, then use letters, digits, dots, hyphens or underscores. IDs are unique across the whole tree, ignoring case.' }
        ]
      },
      {
        title: 'Group related actions',
        blocks: [
          '`Group` gives its callback a child menu. Register tools on that child to put them inside the group. The call returns the parent, so the next group starts alongside it.',
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Notes");
app.Menu.Group("Writing", "Work with a short note", writing => writing
    .Tool("note.upper", "Uppercase", "Capitalize a note", ctx =>
        ctx.Write(ctx.Ask("Note").ToUpperInvariant()))
    .Group("Files", "Read a saved note", files => files
        .Tool("note.first", "First line", "Preview the first line of a file", async ctx =>
        {
            var path = ctx.AskFile("Text file");
            try
            {
                using var reader = File.OpenText(path);
                var first = await reader.ReadLineAsync(ctx.CancellationToken);
                if (first is null) ctx.Hint("This file is empty.");
                else ctx.Write(first);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                ctx.Error("Check the path and read permissions.");
            }
        })));

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          '`note.upper` completes synchronously. `note.first` returns a `Task` that the host awaits before showing completion. For a named asynchronous handler, use `static async Task PreviewAsync(ToolContext ctx)` and pass `PreviewAsync` to `Tool`. An `async void` handler gives the host no task to await.',
          'The path for the second command is `Home / Writing / Files / First line`. Nesting changes the display path. Its ID stays `note.first`.'
        ]
      },
      {
        title: 'Find and search tools',
        blocks: [
          'Use `Find` when you already know an ID. Use `Search` for a phrase someone typed. The search below matches `writing` in the group path and `headline` in the tool’s keywords.',
          {
            code: String.raw`using Aeris.Core;

var menu = new ToolMenu();
menu.Group("Writing", "Prepare an article", group => group
    .Tool("post.title", "Title", "Trim a draft title", ctx =>
        ctx.Write(ctx.Ask("Title").Trim()), keywords: ["headline"]));

var tool = menu.Find("POST.TITLE");
Console.WriteLine(tool?.Name ?? "Unknown command");
foreach (var match in menu.Search("writing headline"))
    Console.WriteLine($"{match.Id}  {match.Path}");`,
            lang: 'csharp', label: 'Program.cs'
          },
          { table: [
            ['Member', 'What it returns'],
            ['Items', 'Immediate tools and groups in registration order'],
            ['Tools', 'Every command below this menu, in depth-first order'],
            ['Find(id)', 'One tool anywhere in the tree, or null if absent'],
            ['Search(query)', 'Matching tools in this menu and its descendants']
          ] },
          'All query words must match somewhere in the path, ID, description or tool keywords. Matching ignores case. Exact IDs rank first, followed by names that start with the query. Add common synonyms to a tool’s `keywords` so people can find it without knowing its ID.'
        ]
      },
      {
        title: 'Reuse a group with IToolModule',
        blocks: [
          'A module’s `Register` method receives the menu where its commands belong. This example passes in a project prefix, so a second app can reuse the module with its own naming convention.',
          {
            code: String.raw`using Aeris.ConsoleKit;
using Aeris.Core;

var app = new ConsoleApp("Issue desk");
app.Menu.Group("Planning", "Prepare issue references", group =>
    group.Add(new IssueTools("DOC")));
return await app.RunAsync(args);

public sealed class IssueTools(string prefix) : IToolModule
{
    public void Register(ToolMenu menu)
    {
        menu.Tool("issue.ref", "Issue reference", "Format a ticket number", ctx =>
        {
            var number = ctx.AskInt("Ticket number", min: 1);
            ctx.Write($"{prefix}-{number}");
        });
    }
}`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Enter `42` to get `DOC-42`. Move `IssueTools` to its own file with `using Aeris.Core;` when the menu grows. A reusable class library can reference just `Aeris.Core`. Each host can then register the module with `app.Menu.Add(new IssueTools("DOC"))`.',
          { tip: 'Adding the same module twice to one tree will collide if both registrations use `issue.ref`. To support multiple instances, give the constructor a unique ID prefix and use it in each registered ID.' }
        ]
      }
    ]
  },
  {
    slug: 'prompts',
    title: 'Prompts and forms',
    summary: 'Collect and validate input through ToolContext so your commands work with keyboard prompts and Windows forms.',
    sections: [
      {
        title: 'Ask for a value and check it',
        blocks: [
          'Every command receives a `ToolContext` for that run. In a .NET 10 console project with `Aeris.ConsoleKit` installed, try each example as a separate `Program.cs`.',
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Labels");
app.Menu.Tool("label", "Make labels", "Number a set of labels", ctx =>
{
    var name = ctx.Ask("Label", defaultValue: "Box", validate: value =>
        value.Trim().Length <= 24 ? null : "Use at most 24 characters.");
    var count = ctx.AskInt("How many?", min: 1, max: 20, defaultValue: 3);
    for (int i = 1; i <= count; i++)
        ctx.Write($"{name.Trim()} {i:D2}");
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Accept both defaults to print `Box 01`, `Box 02` and `Box 03`. Empty input selects the default. An answer made entirely of spaces is rejected unless you set `allowEmpty: true`. Trim the accepted text yourself when whitespace is unimportant.',
          'A validator returns `null` to accept an answer or a short correction to ask again. Returning an empty string still means failure. `AskInt` includes both bounds, and any default must fall within those bounds.'
        ]
      },
      {
        title: 'Choose an option and confirm',
        blocks: [
          '`Choose` returns an index starting at zero. `Confirm` returns a Boolean and starts on No. This command previews the destination and proposed text before adding the result to the output.',
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Drafts");
app.Menu.Tool("draft", "Draft a note", "Prepare a note for a team", ctx =>
{
    string[] teams = ["Design", "Support", "Engineering"];
    var choice = ctx.Choose("Team", teams, initialIndex: 1);
    var note = ctx.AskMultiline("Note");
    var draft = $"For {teams[choice]}\n{note}";
    ctx.Heading("Preview");
    ctx.Hint(draft);
    if (!ctx.Confirm("Keep this draft?"))
    {
        ctx.Hint("Draft discarded.");
        return;
    }
    ctx.Write(draft);
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Here `initialIndex: 1` selects Support. You can also call `ctx.Choose("Team", "Design", "Support")` to start on the first option. Keep the option list nonempty and choose a valid initial index.',
          { tip: 'In the console, end a multiline answer with a single dot on its own line. Enter two dots to include a line containing one dot. The desktop opens a multiline editor with its own submit button.' }
        ]
      },
      {
        title: 'Choose the right input control',
        blocks: [
          { table: [
            ['Call', 'Use it for', 'What comes back'],
            ['ctx.Ask("Name")', 'A short answer', 'One string'],
            ['ctx.AskInt("Count", 1, 10)', 'A whole number in range', 'An int from 1 through 10'],
            ['ctx.AskMultiline("Notes")', 'Pasted text or several lines', 'One string with line breaks'],
            ['ctx.AskFile("Source file")', 'Choosing a local file', 'A path string'],
            ['ctx.AskSecret("Webhook URL")', 'A private value the integration needs', 'A string entered with hidden input']
          ] },
          '`AskFile` accepts a typed path in the terminal and offers a file picker on Windows. The default console reader strips surrounding spaces and double quotes. Opening the file can still fail. Catch file errors around the read itself.',
          '`AskSecret` hides input on screen. The returned string is still available to your code. Keep it out of output, validation errors, preferences and logs. A custom `IToolUI` must honor the `secret` flag when reading a line.'
        ]
      },
      {
        title: 'Collect several fields at once',
        blocks: [
          'Use `ToolForm` when you know all the questions up front. The desktop lays out the fields together. The console asks in declaration order. Add `using Aeris.Core;` to bring the `Form` extension into scope.',
          {
            code: String.raw`using System.Globalization;
using Aeris.ConsoleKit;
using Aeris.Core;

var app = new ConsoleApp("Projects");
app.Menu.Tool("project", "Project brief", "Summarize a new project", ctx =>
{
    var form = new ToolForm("Project details")
        .Text("name", "Project name", validate: s =>
            s.Length <= 40 ? null : "Shorten the name to 40 characters.")
        .Choice("stage", "Stage", "Draft", "Review", "Ready")
        .Integer("weeks", "Duration in weeks", 1, 52, initial: 2)
        .Multiline("notes", "Notes", optional: true);

    var values = ctx.Form(form);
    var weeks = int.Parse(values["weeks"], CultureInfo.InvariantCulture);
    ctx.Write($"{values["name"]} · {values["stage"]} · {weeks * 7} days");
    if (!string.IsNullOrWhiteSpace(values["notes"]))
        ctx.Write(values["notes"]);
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The result is a read-only dictionary keyed by your field IDs. Every value is a string. An integer field returns validated numeric text, and a choice returns its selected label. Use `File` and `Secret` for the corresponding specialized controls.',
          'Use distinct field IDs and distinct, nonblank choice labels. The first choice is the default. A form needs at least one field. If a later question depends on an earlier answer, use separate prompts or open a second form after the first.'
        ]
      },
      {
        title: 'Make results easy to copy',
        blocks: [
          'The desktop Copy result button combines normal and success output. Keep instructions in headings and hints when the result should be a clean URL, code snippet or converted value.',
          { table: [
            ['Method', 'Effect'],
            ['Write', 'Adds ordinary output, or a blank line with no argument'],
            ['Heading', 'Introduces a section'],
            ['Hint', 'Shows guidance or a preview'],
            ['Success', 'Adds a positive result or completion message'],
            ['Warn', 'Highlights a recoverable issue'],
            ['Error', 'Sets HasErrors to true and displays the failure']
          ] },
          'Calling `ctx.Error` leaves the handler running. Follow it with `return` when continuing would produce an invalid result. For a direct CLI invocation, a completed handler with `HasErrors` set returns exit code 1.'
        ]
      }
    ]
  },
  {
    slug: 'execution',
    title: 'Execution and testing',
    summary: 'Make long-running commands easy to cancel, report progress in both interfaces and exercise real handlers with scripted input.',
    sections: [
      {
        title: 'Report progress from a command',
        blocks: [
          'Use one `ctx.Progress` reporter per operation. Report a fraction between 0 and 1 as work finishes. This small timer lets you test progress and cancellation without a file or network connection.',
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Timers");
app.Menu.Tool("timer", "Start timer", "Wait for a short interval", async ctx =>
{
    var seconds = ctx.AskInt("Seconds", 1, 60, defaultValue: 5);
    var progress = ctx.Progress("Elapsed");
    progress.Report(0);
    for (int elapsed = 1; elapsed <= seconds; elapsed++)
    {
        await Task.Delay(TimeSpan.FromSeconds(1), ctx.CancellationToken);
        progress.Report((double)elapsed / seconds);
    }
    ctx.Success("Time is up.");
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Run `dotnet run -- run timer` in a .NET 10 console app with `Aeris.ConsoleKit` installed. A five-second run reports 20% after the first second. The cast to `double` preserves the fraction. Integer division would stay at zero until the last step.',
          'The interactive console and desktop show a progress bar. Both skip repeated whole percentages. Plain console output prints only completion. If you do not know the total yet, start with a hint and create the reporter once you can measure progress.'
        ]
      },
      {
        title: 'Let people stop work',
        blocks: [
          'Each invocation gets a fresh context and cancellation token. Pass `ctx.CancellationToken` into asynchronous operations that accept it. For work done inside your own loop, call `ThrowIfCancellationRequested` between items.',
          { table: [
            ['Interface', 'How to cancel'],
            ['Interactive console', 'Press Esc at a prompt or Ctrl+C during work.'],
            ['Plain console', 'Type :back at a text prompt to cancel the command.'],
            ['Windows desktop', 'Choose Cancel or return to the library. Leaving the tool signals cancellation.']
          ] },
          'Cancellation is cooperative. If a handler ignores the token, its work can continue after the person leaves the screen. Await the work you start, dispose open files with `using`, and let `OperationCanceledException` reach the host.',
          { tip: 'Report completion after the last successful step. A `finally` block also runs on failure and cancellation, so putting `progress.Report(1)` there can show a misleading 100%.' }
        ]
      },
      {
        title: 'Handle a failure where you can explain it',
        blocks: [
          'Use validation when a user can correct an answer. Use `ctx.Error` and return when a command cannot finish. Catch the specific exceptions you know how to explain, and keep private input out of the message.',
          {
            code: String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("Files");
app.Menu.Tool("size", "File size", "Read a file size in bytes", ctx =>
{
    var path = ctx.AskFile();
    try
    {
        var bytes = new FileInfo(path).Length;
        ctx.Write($"{bytes:N0} bytes");
    }
    catch (FileNotFoundException)
    {
        ctx.Error("This file no longer exists. Choose another file.");
    }
    catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
    {
        ctx.Error("Check the file location and read permissions.");
    }
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The standard hosts show the exception type for an unexpected failure. Calling `Tool.InvokeAsync` yourself passes exceptions to your caller. A handler that explicitly reports an error can complete normally, so also check `ctx.HasErrors`.',
          { table: [
            ['Direct CLI exit code', 'Meaning'],
            ['0', 'The command completed without errors.'],
            ['1', 'The handler reported an error or threw an unexpected exception.'],
            ['2', 'The arguments or command ID were invalid.'],
            ['130', 'The command was canceled or input ended during a prompt.']
          ] }
        ]
      },
      {
        title: 'Test a handler without opening a window',
        blocks: [
          'Use `Aeris.Core` alone for a scripted test. The following program feeds an invalid answer and then a valid one into the real `AskInt` loop. It fails if the handler accepts the first answer, skips the warning or produces the wrong output.',
          {
            code: 'dotnet add package Aeris.Core --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Test project directory'
          },
          {
            code: String.raw`using Aeris.Core;

var menu = new ToolMenu();
menu.Tool("double", "Double", "Multiply a number by two", ctx =>
{
    var number = ctx.AskInt("Number", 1, 10);
    ctx.Write((number * 2).ToString());
});

var ui = new ScriptedUI("99", "4");
var context = new ToolContext(ui);
var tool = menu.Find("double") ?? throw new Exception("Missing tool.");
await tool.InvokeAsync(context);

if (context.HasErrors || ui.Output.Count != 2 ||
    ui.Output[0].Tone != Tone.Warning || ui.Output[1] != ("8", Tone.Normal))
    throw new Exception("Expected a warning followed by 8.");
Console.WriteLine("Passed");

sealed class ScriptedUI(params string[] answers) : IToolUI
{
    private readonly Queue<string> _answers = new(answers);
    public List<(string Text, Tone Tone)> Output { get; } = [];

    public void Write(string text, Tone tone) => Output.Add((text, tone));
    public string Read(string label, bool secret) => _answers.Dequeue();
    public int Select(string label, IReadOnlyList<string> options, int initialIndex)
        => initialIndex;
    public IProgress<double> Progress(string label)
        => throw new InvalidOperationException("Unexpected progress report.");
}`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Run `dotnet run` and expect `Passed`. The queue throws if the command asks an extra question. `Select` returns the default choice. The default implementations of `ReadFile` and `ReadMultiline` use `Read`, so the same fake can supply a path or lines ending in a dot.',
          'For cancellation coverage, create another context with `new ToolContext(ui, new CancellationToken(canceled: true))`. Calling `InvokeAsync` with that context should throw `OperationCanceledException` before the first prompt. Use a fresh context for each run so an earlier `HasErrors` value cannot affect the next test.'
        ]
      }
    ]
  }
]
