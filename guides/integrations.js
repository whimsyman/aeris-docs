export default [
  {
    slug: 'discord',
    title: 'Discord',
    summary: 'Build links from public IDs, request only the bot permissions you need, and preview a webhook message before sending it.',
    sections: [
      {
        title: 'Choose a Discord tool',
        blocks: [
          'The AERIS app includes six Discord commands. Four work entirely on your computer. Only the two webhook commands contact Discord, and both ask for confirmation.',
          { table: [
            ['Command', 'What to provide', 'Result'],
            ['discord.snowflake', 'A numeric Discord ID', 'Creation time in UTC and local time'],
            ['discord.time', 'Unix seconds or an ISO timestamp', 'A timestamp tag to paste into Discord'],
            ['discord.link', 'Server, channel and message IDs', 'A link to the message'],
            ['discord.invite', 'Your public application ID', 'A bot installation link'],
            ['discord.message', 'A webhook URL and text', 'One text message after approval'],
            ['discord.embed', 'A webhook URL, title, body and color', 'One card after approval']
          ] },
          'To build your own tools, install the library in a .NET 10 project. Each C# example on this page can replace `Program.cs` in a standard console app.',
          {
            code: 'dotnet add package Aeris.Discord --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          { tip: 'Keep user tokens, bot tokens and client secrets out of these tools. The invite builder takes a public application ID. A webhook URL itself authorizes posting, so keep it out of source control, logs, screenshots and chat.' }
        ]
      },
      {
        title: 'Read an ID and link to a message',
        blocks: [
          'Discord calls its numeric IDs [snowflakes](https://docs.discord.com/developers/reference#snowflakes). A timestamp is embedded in the number. You can read it locally even when Discord is offline.',
          {
            code: String.raw`using Aeris.Discord;

const string messageId = "175928847299117063";
var created = DiscordIds.CreatedAt(messageId);
Console.WriteLine(created.UtcDateTime.ToString("O"));

var link = DiscordIds.MessageLink(
    serverId: "123", channelId: "456", messageId: messageId);
Console.WriteLine(link.AbsoluteUri);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The example ID gives `2016-04-30 11:18:25.796 UTC`. The server and channel IDs are placeholders. Replace all three with the [IDs from your server](https://support.discord.com/hc/en-us/articles/206346498-Where-can-I-find-my-User-Server-Message-ID). For a message inside a thread, pass the thread ID as `channelId`.',
          'Keep IDs as strings. `DiscordIds.IsValid` accepts positive decimal IDs in the unsigned 64-bit range without leading zeros. It checks syntax only. A generated link still requires permission to view the channel.'
        ]
      },
      {
        title: 'Create a bot invite',
        blocks: [
          'Open your application in the [Discord Developer Portal](https://discord.com/developers/applications) and copy its Application ID from General Information. The following program prints an [OAuth2 bot invitation](https://docs.discord.com/developers/topics/oauth2#bot-authorization-flow). You choose the server and review the request in Discord.',
          {
            code: String.raw`using Aeris.Discord;

Console.Write("Public application ID > ");
var id = Console.ReadLine()?.Trim() ?? "";
if (!DiscordIds.IsValid(id))
{
    Console.WriteLine("Enter the numeric application ID.");
    return;
}

var invite = DiscordIds.BotInvite(id, BotPermissions.SendMessages);
Console.WriteLine(invite.AbsoluteUri);`,
            lang: 'csharp', label: 'Program.cs'
          },
          { table: [
            ['Preset', 'Requested permissions'],
            ['BotPermissions.None', 'No additional permissions. This is the default.'],
            ['BotPermissions.SendMessages', 'View channels and send messages'],
            ['BotPermissions.EmbedLinks', 'View channels, send messages and embed links']
          ] },
          'Use `DiscordIds.BotInvite(id)` for the smallest request. Aeris accepts only these presets. Discord applies [server roles and channel overrides](https://docs.discord.com/developers/topics/permissions) when deciding what the bot can do.'
        ]
      },
      {
        title: 'Preview a webhook message',
        blocks: [
          'Create an [incoming webhook](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks) for a text channel you manage. The app offers a hidden prompt when `AERIS_DISCORD_WEBHOOK_URL` is unset. For the standalone example, supply that variable through your local secret manager or launch environment.',
          'This example prints the card without printing its destination. Press Enter to discard it. Typing `SEND` posts one real message to the configured channel.',
          {
            code: String.raw`using Aeris.Discord;

var url = Environment.GetEnvironmentVariable("AERIS_DISCORD_WEBHOOK_URL")?.Trim() ?? "";
if (!DiscordWebhook.IsValidUrl(url))
{
    Console.WriteLine("Configure a Discord text-channel webhook first.");
    return;
}

var card = new DiscordEmbed("Build complete", "All checks passed.", 0x44AADD);
Console.WriteLine($"{card.Title}\n{card.Description}");
Console.Write("Type SEND to post this card > ");
if (Console.ReadLine() != "SEND") return;

try
{
    var hook = new DiscordWebhook(url);
    await hook.SendAsync(embed: card);
    Console.WriteLine("Discord confirmed delivery.");
}
catch (DiscordWebhookException error)
{
    Console.Error.WriteLine(error.Message);
}`,
            lang: 'csharp', label: 'Program.cs'
          },
          'For plain text, replace the send line with `await hook.SendAsync("All checks passed.");`. You can also pass both `content` and `embed` in a single call. Aeris disables mentions and requests [delivery confirmation](https://docs.discord.com/developers/resources/webhook#execute-webhook) with `wait=true`.',
          'Text can use up to 2,000 UTF-16 code units. An embed requires a title up to 256 units, a description up to 4,096 units and a 24-bit RGB color. Use `string.Length` to check these limits in C#.'
        ]
      },
      {
        title: 'Handle a failed delivery',
        blocks: [
          'Use `DiscordWebhookException.StatusCode` to distinguish a rejected request from an unconfirmed delivery. The client makes no automatic retry. Its error message is safe to display without the webhook URL.',
          { table: [
            ['Signal', 'Next action'],
            ['ArgumentException', 'Check for blank or oversized fields. Use the original HTTPS discord.com webhook URL without query parameters or fragments.'],
            ['HTTP 400', 'Check the message and destination. Forum and media channels require thread details that this client does not supply.'],
            ['HTTP 401, 403 or 404', 'Confirm the webhook still exists and belongs to the intended channel.'],
            ['HTTP 429', 'Wait at least the reported RetryAfter interval. If it is absent, pause and try later.'],
            ['Timeout or cancellation', 'Check the channel before trying again. The message may have arrived.']
          ] },
          '`RetryAfter` is a nullable `TimeSpan` read from the response. [Discord rate limits](https://docs.discord.com/developers/topics/rate-limits#exceeding-a-rate-limit) can change. For an interactive tool, pass `cancellationToken: ctx.CancellationToken` to `SendAsync` and let the host handle `OperationCanceledException`.'
        ]
      }
    ]
  },
  {
    slug: 'pipelines',
    title: 'Text pipelines',
    summary: 'Combine Workbench functions into reusable tools for cleaning lists, converting tables, encoding text and mixing colors.',
    sections: [
      {
        title: 'Clean a list in four steps',
        blocks: [
          'Install `Aeris.Workbench` in a .NET 10 project. You can use the functions directly, with no menu or prompts. Each C# example on this page is a separate console program.',
          {
            code: 'dotnet add package Aeris.Workbench --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          'Suppose a pasted list contains blank rows, stray spaces and repeated names. Trim first so that `Ada` and ` Ada ` become the same value before duplicate removal.',
          {
            code: String.raw`using Aeris.Workbench;

var clean = TextPipeline.From(TextTransforms.TrimLines)
    .Then(TextTransforms.RemoveBlankLines)
    .Then(TextTransforms.UniqueLines);
var sorted = clean.Then(TextTransforms.SortLines);

const string input = " Zoe \nAda\n\nZoe\n Ada ";
Console.WriteLine(clean.Apply(input));  // Zoe, then Ada
Console.WriteLine(sorted.Apply(input)); // Ada, then Zoe`,
            lang: 'csharp', label: 'Program.cs'
          },
          '`Then` returns a new pipeline, so you can keep both versions. Each step accepts a string and returns a string. Pass a cancellation token to `Apply` to stop between steps.',
          { tip: '`UniqueLines` compares exact text and keeps the first occurrence. `SortLines` ignores case and keeps ties in their original order. If you want lowercase output, add `.Then(text => text.ToLowerInvariant())` before deduplication.' }
        ]
      },
      {
        title: 'Turn a function into a menu command',
        blocks: [
          'Add `Aeris.ConsoleKit` to run a menu. The same registration works in a desktop host. This example creates a URL slug from a page title and adds the five built-in table commands under one group.',
          {
            code: 'dotnet add package Aeris.ConsoleKit --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          {
            code: String.raw`using Aeris.ConsoleKit;
using Aeris.Workbench;

var app = new ConsoleApp("Publisher");
var slug = TextPipeline.From(TextTransforms.KebabCase)
    .Then(value => value.Length > 0
        ? value
        : throw new FormatException("Include a letter or digit."));

app.Menu.Transform("page.slug", "URL slug", "Turn a page title into a slug",
    slug, prompt: "Page title", multiline: false, keywords: ["permalink"]);
app.Menu.Group("Tables", "Prepare data for a post", WorkbenchTools.RegisterTables);

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Run `dotnet run -- run page.slug` and enter `HTTPServer Log`. The result is `http-server-log`. A punctuation-only title triggers the custom message. `Transform` turns a `FormatException` into a tool error and accepts either a pipeline or a single function.',
          'For all 31 tools, replace the `Group` line with `app.Menu.Add(new WorkbenchTools());`. To choose individual categories, use `RegisterCase`, `RegisterLines`, `RegisterEncoding`, `RegisterTables` or `RegisterColors`. Register each category once to keep command IDs unique.'
        ]
      },
      {
        title: 'Keep table values intact',
        blocks: [
          'Use `TableTransforms` to move data between a spreadsheet, JSON and Markdown. The CSV reader treats a quoted comma as part of a cell and keeps numeric-looking codes as strings.',
          {
            code: String.raw`using Aeris.Workbench;

const string csv = """
    code,place
    001,"Portland, OR"
    002,"York, UK"
    """;

var json = TableTransforms.CsvToJson(csv);
Console.WriteLine(json);
Console.WriteLine(TableTransforms.JsonToMarkdown(json));`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The first row retains the code `001`. To go directly to Markdown, use `CsvToMarkdown` for a comma-delimited export or `TsvToMarkdown` for tab-separated cells copied from a spreadsheet.',
          { table: [
            ['Input', 'Rule'],
            ['CSV or TSV', 'Use a unique, nonblank header for every column. Each row needs the same number of cells.'],
            ['JSON', 'Supply a nonempty array of flat objects with matching keys. The first object sets column order.'],
            ['JSON to CSV', 'JsonToCsv writes null as an empty cell. Numeric and Boolean values become text on a CSV round trip.']
          ] },
          'For user-supplied tables, catch `FormatException` and display its message. If a row has extra columns, look for an unquoted comma. To include a double quote inside a quoted field, write it twice.'
        ]
      },
      {
        title: 'Encode one value at a time',
        blocks: [
          'Escape one path segment or query value before assembling a URL. Escaping the whole URL would also encode its separators. The decoder preserves a literal plus sign.',
          {
            code: String.raw`using Aeris.Workbench;

const string title = "C# + café";
var encoded = Uri.EscapeDataString(title);
Console.WriteLine(encoded);                         // C%23%20%2B%20caf%C3%A9
Console.WriteLine(TextTransforms.UrlDecode(encoded)); // C# + café

var base64 = TextTransforms.Base64Encode(title);
Console.WriteLine(TextTransforms.Base64Decode(base64));`,
            lang: 'csharp', label: 'Program.cs'
          },
          '`UrlDecode` requires two hexadecimal digits after every percent sign. Both decoders expect UTF-8 text and throw `FormatException` for malformed input. Use `Convert.FromBase64String` when you need raw bytes. Anyone can reverse Base64, so keep confidential data out of shared examples.'
        ]
      },
      {
        title: 'Generate a five-color palette',
        blocks: [
          '`RgbColor.Parse` accepts three or six hex digits with an optional leading hash. A short code such as `#4AD` expands to `#44AADD`.',
          {
            code: String.raw`using Aeris.Workbench;

var start = RgbColor.Parse("#4AD");
var end = new RgbColor(255, 255, 255);
const int count = 5;

for (var i = 0; i < count; i++)
{
    var color = start.Mix(end, i / (count - 1d));
    Console.WriteLine($"{color}  {color.ToCssRgb()}");
}`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The denominator keeps the division in floating point and includes both endpoints. `Mix` interpolates each RGB channel and rounds to a byte. Use a fraction from 0 to 1 and at least two stops. For the inverse color, `start.Invert()` returns `#BB5522`.'
        ]
      }
    ]
  },
  {
    slug: 'utilities',
    title: 'Utilities',
    summary: 'Use the standalone .NET helpers to validate JSON, measure Unicode text, compare file checksums and convert timestamps.',
    sections: [
      {
        title: 'Validate and format JSON',
        blocks: [
          'Install `Aeris.Utilities` in a .NET 10 project. The helpers work independently of the AERIS menus. Try each example as `Program.cs` in a standard console app.',
          {
            code: 'dotnet add package Aeris.Utilities --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          '`JsonTools.Validate` returns `null` for one valid JSON value or a message describing the problem. Use it in an input validator. If you already need the formatted text, call `Format` directly and handle the exception to avoid parsing twice.',
          {
            code: String.raw`using System.Text.Json;
using Aeris.Utilities;

const string json = """{"project":"Demo","checks":[1,2,3]}""";
try
{
    Console.WriteLine(JsonTools.Format(json));
    Console.WriteLine(JsonTools.Format(json, indented: false));
}
catch (JsonException error)
{
    Console.Error.WriteLine(error.Message);
}

Console.WriteLine(JsonTools.Validate("[1,]") ?? "Valid JSON");`,
            lang: 'csharp', label: 'Program.cs'
          },
          'The last line reports the trailing comma. When a syntax error has a location, the message counts lines and UTF-8 bytes from one. A byte position can differ from the visible column after accented letters or emoji.',
          { tip: 'For a menu prompt, use `ctx.AskMultiline("Paste JSON", JsonTools.Validate)`. Valid JSON may be an array, object, string, number, Boolean or null. Check the expected shape separately.' }
        ]
      },
      {
        title: 'Count the characters a reader sees',
        blocks: [
          'The same text has different lengths depending on what you count. This sample uses an `e` followed by a combining accent, a space, a waving hand and a final newline.',
          {
            code: String.raw`using Aeris.Utilities;

const string text = "Cafe\u0301 👋\n";
var stats = TextStatistics.Measure(text);
Console.WriteLine($"Words       {stats.Words}");
Console.WriteLine($"Characters  {stats.Characters}");
Console.WriteLine($"Lines       {stats.Lines}");
Console.WriteLine($"UTF-8 bytes {stats.Utf8Bytes}");
Console.WriteLine($"UTF-16 units {text.Length}");`,
            lang: 'csharp', label: 'Program.cs'
          },
          { table: [
            ['Measure', 'Result', 'What it counts'],
            ['Words', '2', 'Runs of non-whitespace characters, including the emoji'],
            ['Characters', '7', 'Grapheme clusters, including the space and newline'],
            ['Lines', '2', 'The trailing newline leaves an empty second line'],
            ['UTF-8 bytes', '12', 'Encoded size without a byte order mark'],
            ['String.Length', '9', 'UTF-16 code units']
          ] },
          'An empty string returns zero in every field. For a byte-limited export, compare `Utf8Bytes` with the size limit. For a visible character counter, use `Characters`.'
        ]
      },
      {
        title: 'Compare a file checksum',
        blocks: [
          '`FileChecksum.Sha256Async` streams a file in 64 KiB chunks and returns 64 lowercase hex digits. To show progress and support cancellation, add ConsoleKit and pass the current tool context’s progress reporter and cancellation token.',
          {
            code: 'dotnet add package Aeris.ConsoleKit --source https://aeris.justloofy.dev/nuget/index.json',
            lang: 'powershell', label: 'Project directory'
          },
          {
            code: String.raw`using Aeris.ConsoleKit;
using Aeris.Utilities;

var app = new ConsoleApp("File check");
app.Menu.Tool("verify", "Verify file", "Compare a SHA-256 checksum", async ctx =>
{
    var path = ctx.AskFile();
    var expected = ctx.Ask("Expected SHA-256", validate: value =>
        value.Length == 64 && value.All(char.IsAsciiHexDigit)
            ? null : "Enter exactly 64 hexadecimal digits.");
    try
    {
        var actual = await FileChecksum.Sha256Async(
            path, ctx.CancellationToken, ctx.Progress("Reading file"));
        if (actual.Equals(expected, StringComparison.OrdinalIgnoreCase))
            ctx.Success("Checksums match.");
        else
            ctx.Error($"Checksums differ. Calculated {actual}");
    }
    catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
    {
        ctx.Error("Check the file path and read permissions.");
    }
});

return await app.RunAsync(args);`,
            lang: 'csharp', label: 'Program.cs'
          },
          'Run `dotnet run -- run verify` and supply the checksum for the exact file and version you downloaded. The progress fraction reaches 1 on success, even for an empty file. Cancellation propagates to the host.',
          'If you only need the digest, use `await FileChecksum.Sha256Async(path)`. A different line ending in a text file changes the underlying bytes and therefore the digest.'
        ]
      },
      {
        title: 'Convert a time without guessing the offset',
        blocks: [
          '`UnixTime.Parse` accepts signed Unix seconds or an ISO 8601 timestamp with `Z` or an explicit offset. It returns a `DateTimeOffset`, so you can display the same instant in UTC and in the computer’s local time zone.',
          {
            code: String.raw`using Aeris.Utilities;

var release = UnixTime.Parse("2026-01-01T14:00+02:00");
var fromSeconds = UnixTime.Parse("1767268800");

Console.WriteLine(release == fromSeconds);             // True
Console.WriteLine(release.ToUnixTimeSeconds());        // 1767268800
Console.WriteLine(release.UtcDateTime.ToString("O"));  // Noon UTC
Console.WriteLine(release.ToLocalTime().ToString("O"));`,
            lang: 'csharp', label: 'Program.cs'
          },
          'An offset-free timestamp such as `2026-01-01T14:00` raises `FormatException`. If your source reports milliseconds, call `DateTimeOffset.FromUnixTimeMilliseconds` instead. The library interprets every plain integer as seconds.',
          { tip: 'The AERIS time converter accepts `now` through its own prompt. In library code use `DateTimeOffset.Now` or `DateTimeOffset.UtcNow` for the current time.' }
        ]
      }
    ]
  }
]
