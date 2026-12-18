import { install } from './start.js';

const packages = ['ConsoleKit', 'Utilities', 'Discord', 'Telegram', 'Planning',
  'Files', 'Data', 'Conversions', 'Workbench'];

function createProject(name, libraries) {
  return {
    label: 'Terminal', lang: 'shell',
    code: ['dotnet new console -n ' + name + ' --no-restore', 'cd ' + name,
      ...libraries.map(id => install(id, '{{version}}'))].join('\n')
  };
}

const keepGroups = 'menu.AddOnly(new UtilityTools(), "json.check", "text.stats");';
const pickTools = 'menu.Pick(new UtilityTools(), "json.check", "text.stats");';

export const compositionRecipes = {
  'ToolMenu.AddOnly': {
    code: keepGroups,
    note: 'Import `Aeris.Utilities`. This adds Text & JSON to `menu`. Text statistics comes first because the module defines it first.'
  },
  'ToolMenu.Pick': {
    code: pickTools,
    note: 'Import `Aeris.Utilities`. The current ToolMenu gets Validate JSON followed by Text statistics. You choose the order and parent.'
  },
  'UtilityTools.UtilityTools': {
    code: 'app.Menu.Add(new UtilityTools());',
    note: 'Import `Aeris.Utilities`. Add this module once to make all seven commands available in your app.'
  },
  'UtilityTools.Register': {
    code: 'var menu = new ToolMenu("Toolkit");\nnew UtilityTools().Register(menu);',
    note: 'Import `Aeris.Core` and `Aeris.Utilities`. This builds a standalone menu with text, JSON, generators, checksum and time tools.'
  },
  'UtilityTools.RegisterText': {
    code: 'UtilityTools.RegisterText(app.Menu);',
    note: 'This creates the Text & JSON group on a ConsoleApp. It includes `text.stats`, `json.format` and `json.check`.'
  },
  'UtilityTools.RegisterGenerators': {
    code: 'UtilityTools.RegisterGenerators(app.Menu);',
    note: 'This also adds checksum and time tools beside the Generators group. For just the two generators use `app.Menu.AddOnly(new UtilityTools(), "uuid", "number")`.'
  },
  'DiscordTools.DiscordTools': {
    code: 'app.Menu.Add(new DiscordTools());',
    note: 'Import `Aeris.Discord`. Adding the module registers all six commands. Registration sends no messages.'
  },
  'DiscordTools.Register': {
    code: 'var menu = new ToolMenu("Community");\nnew DiscordTools().Register(menu);',
    note: 'Import `Aeris.Core` and `Aeris.Discord`. To offer only offline tools, use `AddOnly` with `discord.link`, `discord.invite`, `discord.time` and `discord.snowflake` instead.'
  },
  'DiscordTools.WebhookVariable': {
    code: 'ctx.Hint($"Optional webhook setting: {DiscordTools.WebhookVariable}");',
    note: 'In a tool with a ToolContext named `ctx`, display the variable name. Keep the webhook URL private.'
  }
};

const compare = String.raw`using Aeris.Core;
using Aeris.Utilities;

var source = new UtilityTools();
var original = new ToolMenu("Original");
var custom = new ToolMenu("Custom");

original.AddOnly(source, "json.check", "text.stats");
custom.Pick(source, "json.check", "text.stats");

foreach (var tool in original.Tools.Concat(custom.Tools))
    Console.WriteLine(tool.Path);`;

const releaseTools = String.raw`using Aeris.Conversions;
using Aeris.Core;
using Aeris.Data;
using Aeris.Discord;
using Aeris.Files;
using Aeris.Planning;
using Aeris.Telegram;
using Aeris.Utilities;
using Aeris.Workbench;

public sealed class ReleaseTools : IToolModule
{
    public void Register(ToolMenu menu)
    {
        var calendar = new WorkCalendar(holidays: [new DateOnly(2027, 1, 1)]);

        menu.Group("Draft", "Plan and prepare release notes", draft => draft
            .Pick(new PlanningTools(calendar), "plan.shift")
            .Pick(new WorkbenchTools(), "lines.clean", "case.kebab")
            .Pick(new UtilityTools(), "text.stats")
            .Tool("release.label", "Release label", "Label a numbered build", ctx =>
            {
                var number = ctx.AskInt("Build number", min: 1);
                ctx.Write($"build-{number:D4}");
            }));

        menu.Group("Review", "Check a report before release", review => review
            .Pick(new DataTools(), "data.profile")
            .Pick(new FileTools(), "file.diff", "file.head"));

        menu.Group("Links", "Reference existing announcements", links => links
            .Pick(new DiscordTools(), "discord.link")
            .Pick(new TelegramTools(), "telegram.post"));

        menu.AddOnly(new ConversionTools(), "convert.base", "convert.storage");
    }
}`;

const releaseApp = String.raw`using Aeris.ConsoleKit;

var app = new ConsoleApp("ReleaseDesk");
app.Menu.Add(new ReleaseTools());
return await app.RunAsync(args);`;

const checkMenu = String.raw`using Aeris.Core;

var menu = new ToolMenu().Add(new ReleaseTools());
string[] expected = [
    "plan.shift", "lines.clean", "case.kebab", "text.stats", "release.label",
    "data.profile", "file.diff", "file.head", "discord.link", "telegram.post",
    "convert.storage", "convert.base"
];
var actual = menu.Tools.Select(tool => tool.Id).ToArray();
if (!actual.SequenceEqual(expected))
    throw new InvalidOperationException(string.Join(", ", actual));
Console.WriteLine($"Verified {actual.Length} commands.");`;

const catalog = String.raw`using System.Net.Http.Json;
using System.Text.Json;

public sealed class BookCatalog(HttpClient http)
{
    public static bool HasDigits(string isbn) =>
        isbn.Length == 13 && isbn.All(char.IsAsciiDigit);

    public async Task<string?> FindTitleAsync(string isbn, CancellationToken stop)
    {
        if (!HasDigits(isbn))
            throw new ArgumentException("Enter 13 digits.", nameof(isbn));

        var url = $"https://openlibrary.org/search.json?isbn={isbn}&fields=title&limit=1";
        using var reply = await http.GetAsync(url, stop);
        reply.EnsureSuccessStatusCode();

        var page = await reply.Content.ReadFromJsonAsync<Page>(stop);
        var docs = page?.Docs ?? throw new JsonException();
        if (docs.Length == 0) return null;
        var title = docs[0]?.Title;
        if (string.IsNullOrWhiteSpace(title)) throw new JsonException();
        return title;
    }

    private sealed record Page(Book?[]? Docs);
    private sealed record Book(string? Title);
}`;

const bookTools = String.raw`using System.Net;
using System.Text.Json;
using Aeris.Core;

public sealed class BookTools(BookCatalog catalog) : IToolModule
{
    public void Register(ToolMenu menu) => menu.Tool(
        "book.title", "Book title", "Find a title by ISBN-13", FindAsync);

    private async Task FindAsync(ToolContext ctx)
    {
        var isbn = ctx.Ask("ISBN-13", validate: value =>
            BookCatalog.HasDigits(value) ? null : "Enter 13 digits without hyphens.");
        var stop = ctx.CancellationToken;
        try
        {
            var title = await catalog.FindTitleAsync(isbn, stop);
            stop.ThrowIfCancellationRequested();
            if (title is null) ctx.Hint("No title found for this ISBN.");
            else ctx.Write(title);
        }
        catch (OperationCanceledException) when (!stop.IsCancellationRequested)
        {
            ctx.Error("The lookup timed out. Try again later.");
        }
        catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.TooManyRequests)
        {
            ctx.Error("The catalog is busy. Wait before another lookup.");
        }
        catch (HttpRequestException)
        {
            ctx.Error("Could not load the catalog. Check your connection.");
        }
        catch (JsonException)
        {
            ctx.Error("The catalog returned an unexpected reply.");
        }
    }
}`;

const demoHandler = String.raw`using System.Net;
using System.Text;

public sealed class DemoHandler : HttpMessageHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken stop)
    {
        stop.ThrowIfCancellationRequested();
        if (request.Method != HttpMethod.Get ||
            request.RequestUri is not { Scheme: "https", Host: "openlibrary.org",
                AbsolutePath: "/search.json" } uri)
            throw new InvalidOperationException("Unexpected catalog request.");

        var query = uri.Query;
        if (query.StartsWith("?isbn=0000000000001&"))
            return new HttpResponseMessage(HttpStatusCode.TooManyRequests);
        if (query.StartsWith("?isbn=0000000000002&"))
            await Task.Delay(TimeSpan.FromSeconds(20), stop);

        var body = query switch
        {
            "?isbn=9780140328721&fields=title&limit=1" =>
                """{"docs":[{"title":"Fantastic Mr. Fox"}]}""",
            "?isbn=0000000000003&fields=title&limit=1" => "{}",
            _ => """{"docs":[]}"""
        };
        return new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(body, Encoding.UTF8, "application/json")
        };
    }
}`;

const serviceApp = String.raw`using Aeris.ConsoleKit;

var options = args.ToList();
bool online = options.Remove("--online");
HttpMessageHandler handler = online
    ? new SocketsHttpHandler { AllowAutoRedirect = false, UseCookies = false }
    : new DemoHandler();

using var http = new HttpClient(handler)
{
    Timeout = TimeSpan.FromSeconds(8),
    MaxResponseContentBufferSize = 64 * 1024
};
http.DefaultRequestHeaders.UserAgent.ParseAdd("ShelfDesk/1.0");

var app = new ConsoleApp("ShelfDesk")
{
    Subtitle = online ? "Open Library" : "Offline demo"
};
app.Menu.Add(new BookTools(new BookCatalog(http)));
return await app.RunAsync(options.ToArray());`;

export default [
  {
    slug: 'composition', title: 'Compose your own menu',
    summary: 'Choose commands from eight libraries, put them in a new order and verify exactly what your users can run.',
    sections: [
      {
        title: 'Choose the tools for a release',
        blocks: [
          'ReleaseDesk helps a small team draft notes, review a report and link to announcements. The finished app has twelve commands. Eleven come from built-in libraries and one is your own. Every command runs locally, including the two message link builders.',
          'For a visual start, use the [starter builder](#/starter) and its [project guide](#/building). For the examples here, create a fresh .NET 10 console project. Run the following commands in one terminal.',
          createProject('ReleaseDesk', packages),
          'Each package supplies a class that implements [IToolModule](#/api/IToolModule). The class goes in the namespace with the same name as its package. For example, `FileTools` lives in `Aeris.Files`.',
          { table: [
            ['Package', 'Module', 'What ReleaseDesk uses'],
            ['Aeris.Utilities', 'UtilityTools', 'Text statistics'],
            ['Aeris.Discord', 'DiscordTools', 'Message link from public IDs'],
            ['Aeris.Telegram', 'TelegramTools', 'Public post link'],
            ['Aeris.Planning', 'PlanningTools', 'Workday deadline with a custom day off'],
            ['Aeris.Files', 'FileTools', 'Text diff and first lines'],
            ['Aeris.Data', 'DataTools', 'CSV column profile'],
            ['Aeris.Conversions', 'ConversionTools', 'Storage units and integer bases'],
            ['Aeris.Workbench', 'WorkbenchTools', 'List cleanup and slug generation']
          ] }
        ]
      },
      {
        title: 'Keep the original groups or pick your own order',
        blocks: [
          'Use `Add` for every command in a module. With `AddOnly` and `Pick`, the arguments after the module are command IDs. Run this short experiment with `dotnet run` before building ReleaseDesk.',
          { label: 'Program.cs · experiment', lang: 'csharp', code: compare },
          { label: 'Expected output', lang: 'text', code: 'Original / Text & JSON / Text statistics\nOriginal / Text & JSON / Validate JSON\nCustom / Validate JSON\nCustom / Text statistics' },
          'Both calls ask for Validate JSON first. `AddOnly` keeps the original group and registration order, including only branches that contain a selected command. `Pick` places commands directly under the current menu in the order you specify.',
          { tip: 'To discover IDs, add a whole module to an empty app and run `dotnet run -- --list`. Copy the ID from the first column. You can also inspect the tools in a separate `new ToolMenu().Add(module)` without touching the live menu.' }
        ]
      },
      {
        title: 'Combine eight modules in one reusable class',
        blocks: [
          'Create `ReleaseTools.cs` beside `Program.cs`. Put the commands people use together in Draft, Review and Links. Keep the existing Conversions group with `AddOnly`. The two link commands can build URLs without configuring a Discord webhook or Telegram bot.',
          { label: 'ReleaseTools.cs', lang: 'csharp', code: releaseTools },
          'Replace the experiment with the following entry point. If you use the [shared CLI and GUI project](#/shared), put ReleaseTools and its command packages in the shared library and call `menu.Add(new ReleaseTools())` in the shared registration method.',
          { label: 'Program.cs', lang: 'csharp', code: releaseApp },
          'The module receives a [WorkCalendar](#/planning) that closes the office on January 1, 2027. The selected handler keeps that calendar. You can supply dependencies to your own modules in the same way, as shown in [API tools](#/services).'
        ]
      },
      {
        title: 'Check the menu and run a few commands',
        blocks: [
          { label: 'Terminal', lang: 'shell', code: 'dotnet run -- --list\ndotnet run -- run release.label\ndotnet run -- run plan.shift\ndotnet run -- run case.kebab' },
          { table: [
            ['Command', 'Try this', 'Expected result'],
            ['--list', 'Count the output rows', '12 commands across Draft, Review, Links and Conversions'],
            ['release.label', 'Enter 7', 'build-0007'],
            ['plan.shift', 'Enter 2026-12-31, then 1', '2027-01-04 after the closure and weekend'],
            ['case.kebab', 'Enter Spring Release Notes', 'spring-release-notes']
          ] },
          'A selected tool keeps its ID, description, icon, search keywords and handler. Moving it changes its path. A script using `run case.kebab` still works after you rename Draft. A search that includes the old group name may need updating.'
        ]
      },
      {
        title: 'Catch duplicate or missing commands before release',
        blocks: [
          'To check the selection after a package update, temporarily replace `Program.cs` with this test. Keep `ReleaseTools.cs` in the project. Run `dotnet run`, check for `Verified 12 commands.`, then restore the entry point. The test enumerates registrations without invoking any tool.',
          { label: 'Program.cs · registration check', lang: 'csharp', code: checkMenu },
          'IDs are unique across a [ToolMenu](#/api/ToolMenu) tree, ignoring case. Both selective methods reject an empty selection, an unknown ID, a repeated ID or a collision with any existing command before copying that selection. A previous successful call stays in place. If you already added an entire module, remove that registration before picking from it.',
          'Each selective call registers its source module once in a temporary menu. Keep registration quick and put prompts, file reads and requests inside handlers. Combine several IDs in a single `AddOnly` call to avoid making separate copies of a group with the same name.'
        ]
      }
    ]
  },
  {
    slug: 'services', title: 'Build a tool around a web API',
    summary: 'Look up a book title by ISBN, test the entire command offline and switch to Open Library for a read-only request.',
    sections: [
      {
        title: 'Set up ShelfDesk',
        blocks: [
          'Create a .NET 10 console project, then save the four C# files below in its project directory. The app uses a local example response unless you pass `--online`. You can test the prompts, request, JSON parsing and error messages without a network connection after installing the package.',
          createProject('ShelfDesk', ['ConsoleKit']),
          { table: [
            ['File', 'Responsibility'],
            ['BookCatalog.cs', 'Build one request and extract a title'],
            ['BookTools.cs', 'Ask for input and present the result in either interface'],
            ['DemoHandler.cs', 'Return predictable responses in memory'],
            ['Program.cs', 'Choose the HTTP handler and own the client for the life of the app']
          ] },
          'This is constructor injection. The host gives an HTTP client to `BookCatalog`, then gives the catalog to `BookTools`. There is no extra framework to configure. To add the command to a larger project, follow the [menu composition guide](#/composition).'
        ]
      },
      {
        title: 'Read one title from a fixed address',
        blocks: [
          'The [Open Library Search API](https://openlibrary.org/dev/docs/api/search) returns a list of matching works in `docs`. The [ISBN search parameter](https://github.com/internetarchive/openlibrary/blob/master/openlibrary/plugins/worksearch/schemes/works.py) narrows the search to a book number. Ask for one work and just its title. This gives a useful display name, which can differ from the exact wording on a particular edition.',
          { label: 'BookCatalog.cs', lang: 'csharp', code: catalog },
          'Only 13 ASCII digits can enter the query. This checks the shape of the input and leaves ISBN assignment and checksum verification outside the example. Keeping the number as a string preserves leading zeros. An empty `docs` array means there were no matches. A missing array or unusable first title is an unexpected reply.'
        ]
      },
      {
        title: 'Connect the catalog to an async tool',
        blocks: [
          { label: 'BookTools.cs', lang: 'csharp', code: bookTools },
          'Pass [ToolContext.CancellationToken](#/api/ToolContext) to the request and JSON reader. If the user cancels, the catch filter lets the exception reach the host. A client timeout gets a short message. `ctx.Error` marks the direct command as failed, while `ctx.Hint` keeps an ordinary empty result successful.',
          'The module talks to [ToolContext](#/prompts) for every prompt and result. It can run in a [desktop host](#/desktop) without changing how the catalog works.'
        ]
      },
      {
        title: 'Choose a local response or a live request',
        blocks: [
          'The demo handler verifies the HTTP method, host and path, then returns a small response. It never opens a connection. The long delay lets you test the difference between canceling a request and waiting for the client timeout.',
          { label: 'DemoHandler.cs', lang: 'csharp', code: demoHandler },
          'Replace the generated entry point. `--online` belongs to ShelfDesk, so remove it before passing the remaining arguments to [ConsoleApp](#/api/ConsoleApp). The host reuses one client, limits the response to 64 KiB, sets an eight-second timeout and disables redirects on the live handler.',
          { label: 'Program.cs', lang: 'csharp', code: serviceApp }
        ]
      },
      {
        title: 'Test success, failure and cancellation offline',
        blocks: [
          'Run `dotnet run -- run book.title` for each row. Leave `--online` off for all these tests. The numbers beginning with zeros are local test cases.',
          { table: [
            ['Input', 'What to expect', 'Exit code'],
            ['9780140328721', 'Fantastic Mr. Fox from the local example', '0'],
            ['123', 'The prompt asks again for 13 digits', 'Still running'],
            ['0000000000000', 'No title found', '0'],
            ['0000000000001', 'Rate limit message', '1'],
            ['0000000000002', 'Timeout after about eight seconds', '1'],
            ['0000000000002, then Ctrl+C during the delay', 'User cancellation', '130'],
            ['0000000000003', 'Unexpected reply because docs is missing', '1']
          ] },
          'For a repeatable local check, run the following in PowerShell. It fails if the title changes or the tool exits unsuccessfully. See [CLI scripting](#/cli-scripting) for more ways to test a command.',
          { label: 'PowerShell', lang: 'powershell', code: String.raw`$output = "9780140328721" | dotnet run -- --plain run book.title | Out-String
if ($LASTEXITCODE -ne 0 -or $output -notmatch "Fantastic Mr\. Fox") {
    throw "Book lookup failed"
}` },
          { tip: 'For a real lookup, run `dotnet run -- --online run book.title` and enter a public ISBN. This sends the number to Open Library. Results depend on the current catalog. No API key is required.' },
          'Follow [Open Library’s usage guidelines](https://openlibrary.org/developers/api) for occasional, human-initiated requests. Keep unidentified requests to at most one per second. For regular use, include a real project contact in the User-Agent, cache repeated lookups and respect rate limits. The example makes one request per lookup and has no automatic retry.'
        ]
      }
    ]
  }
];
