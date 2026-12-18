export const filesRecipes = {
  'FileInspector.Describe': {
    code: `using Aeris.Files;

var file = FileInspector.Describe("draft.txt");
Console.WriteLine($"{file.Name}   {file.Bytes} bytes");
Console.WriteLine($"Modified {file.ModifiedUtc:u}");
Console.WriteLine(file.Attributes);`,
    note: 'Read file metadata without decoding the contents. This works with binary files too.'
  },
  'FileInspector.MeasureAsync': {
    code: `using Aeris.Files;

var stats = await FileInspector.MeasureAsync("draft.txt");
Console.WriteLine($"{stats.Lines} lines, {stats.BlankLines} blank");
Console.WriteLine($"{stats.Words} words, {stats.Bytes} bytes");`,
    note: 'Measure a UTF-8 file in one pass. Empty files have zero lines. A final line terminator closes the last line.'
  },
  'FileInspector.HeadAsync': {
    code: `using Aeris.Files;

var first = await FileInspector.HeadAsync("draft.txt", count: 2);
foreach (var line in first)
    Console.WriteLine($"{line.Number}  {line.Text}");`,
    note: 'Use numbered previews to check the beginning of an existing UTF-8 file. Choose a count from 1 to 100.'
  },
  'FileInspector.TailAsync': {
    code: `using Aeris.Files;

var last = await FileInspector.TailAsync("draft.txt", count: 2);
foreach (var (number, text) in last)
    Console.WriteLine($"{number}  {text}");`,
    note: 'TailAsync scans the file once, keeping the requested lines in a queue. The output retains the original line numbers and order.'
  },
  'FileInspector.FindAsync': {
    code: `using Aeris.Files;

var matches = await FileInspector.FindAsync(
    "draft.txt", "Check", ignoreCase: true, limit: 10);

foreach (var line in matches)
    Console.WriteLine($"{line.Number}  {line.Text}");`,
    note: 'Find literal text within each line. Pass a nonempty query and a limit from 1 to 100. The default match is case-sensitive.'
  },
  'FileInspector.FirstDifferenceAsync': {
    code: `using Aeris.Files;

long? offset = await FileInspector.FirstDifferenceAsync(
    "draft.txt", "revised.txt");

Console.WriteLine(offset is null
    ? "Byte-for-byte match"
    : $"First difference at offset {offset}");`,
    note: 'Compare two files in any format. An offset of zero means they differ at the start. Only `null` means they are identical.'
  },
  'FileInspector.DiffAsync': {
    code: `using Aeris.Files;

var edits = await FileInspector.DiffAsync("draft.txt", "revised.txt");
foreach (var edit in edits)
{
    if (edit.Before is int original)
        Console.WriteLine($"- {original}  {edit.Text}");
    else
        Console.WriteLine($"+ {edit.After}  {edit.Text}");
}`,
    note: 'Compare two small UTF-8 files by line. Deletions refer to the original file and additions refer to the revised file. Equal lines are omitted.'
  },
  'FileTools.FileTools': {
    code: `using Aeris.Core;
using Aeris.Files;

var menu = new ToolMenu();
menu.Add(new FileTools());
Console.WriteLine(menu.Tools.Count());`,
    note: 'The module adds a Files group with seven commands. An existing console or desktop host already provides a menu at `app.Menu`.'
  },
  'FileTools.Register': {
    code: `using Aeris.Core;
using Aeris.Files;

var menu = new ToolMenu();
var files = new FileTools();
menu.Group("Local", "Offline helpers", files.Register);
Console.WriteLine(menu.Find("file.find")!.Path);`,
    note: 'Passing `files.Register` as the group callback puts Files inside Local. Register the module once per menu tree to keep command IDs unique.'
  }
};

const example = method => ({
  label: 'Program.cs', lang: 'csharp', code: filesRecipes['FileInspector.' + method].code
});

export default [
  {
    slug: 'files',
    title: 'File inspection',
    summary: 'Read local files, search individual lines and compare revisions with seven read-only commands or a small C# API.',
    sections: [
      {
        title: 'Add the Files collection',
        blocks: [
          'Install `Aeris.Files` in a .NET 10 project. It depends on `Aeris.Core`. The inspection methods work with file paths directly, so you can call them from a console app, a Windows window or a test.',
          {
            label: 'Terminal · project directory',
            lang: 'shell',
            code: 'dotnet add package Aeris.Files --version {{version}} --source https://aeris.justloofy.dev/nuget/index.json'
          },
          'If you already have an AERIS host, import `Aeris.Files` and call `app.Menu.Add(new FileTools());` before startup. Here is a complete host for a project that also has [ConsoleKit](#/quickstart) installed.',
          {
            label: 'Program.cs · interactive menu',
            lang: 'csharp',
            code: `using Aeris.ConsoleKit;
using Aeris.Files;

var app = new ConsoleApp("Drafts");
app.Menu.Add(new FileTools());
return await app.RunAsync(args);`
          },
          { table: [
            ['Command', 'Use it for'],
            ['file.info', 'File name, byte size, UTC modification time and attributes'],
            ['file.stats', 'Line, blank line, word and byte counts'],
            ['file.head', 'The first few lines of a draft'],
            ['file.tail', 'The last few lines of a report'],
            ['file.find', 'Literal text with an optional case-insensitive match'],
            ['file.compare', 'The first byte where two files differ'],
            ['file.diff', 'Lines removed from or added to a draft']
          ] },
          'Run `dotnet run -- run file.find` and enter the path when prompted. In the [desktop host](#/desktop), use Browse. Each command reads only the files you select. The module has no upload, edit or delete operation.'
        ]
      },
      {
        title: 'Measure a small draft',
        blocks: [
          'Save these examples beside your project as UTF-8 files. The remaining C# examples each replace `Program.cs` in a normal .NET 10 console project with `Aeris.Files` installed. Run `dotnet run` from the folder containing the drafts.',
          { label: 'draft.txt', lang: 'text', code: 'Draft\nCheck tide.\n\ncheck tide.\nPublish' },
          { label: 'revised.txt', lang: 'text', code: 'Draft\nCheck chart.\n\ncheck tide.\nPublish' },
          example('MeasureAsync'),
          'The first draft has five lines, one blank line and six words. With LF endings, no trailing newline and no byte order mark, it occupies 38 bytes. Converting the file to CRLF adds one byte per line break while keeping the same line and word counts.',
          'A word is a run of non-whitespace characters. A blank line can contain spaces or tabs. A single trailing terminator closes its line. Two consecutive terminators leave a blank line between them. The byte count includes any leading UTF-8 byte order mark.',
          { tip: 'Use `FileInspector.Describe(path)` when you only need file properties. It works for images, PDFs and other binary formats without reading their contents.' }
        ]
      },
      {
        title: 'Read a preview or find a line',
        blocks: [
          'Use `HeadAsync` to stop after the opening lines. To keep the original numbers of the closing lines, `TailAsync` scans the file once and keeps a small queue.',
          example('TailAsync'),
          'The last two lines are line 4, `check tide.`, and line 5, `Publish`. Replace `TailAsync` with `HeadAsync` to see lines 1 and 2.',
          example('FindAsync'),
          'This query returns lines 2 and 4. With `ignoreCase: false`, it returns only line 2. Search treats punctuation literally, so `.*` matches those two characters. A line with several matches appears only once.',
          'Choose a count or limit from 1 to 100. Search defaults to 20 lines and stops once it reaches the limit. A full set of results can mean more matches remain. The interactive commands show short excerpts of long lines. The C# methods return the complete lines they selected.'
        ]
      },
      {
        title: 'Compare bytes or text',
        blocks: [
          'Choose the comparison that answers your question. To check whether two copies are identical, compare raw bytes. A difference in punctuation, line endings or encoding changes the result.',
          example('FirstDifferenceAsync'),
          'The sample files first differ at zero-based offset 12 when both use LF and omit the byte order mark. If one file is an exact prefix of another, the result is the shorter length. Identical files return `null`.',
          'To review changes to a document, compare UTF-8 lines. The algorithm aligns unchanged lines so an insertion near the top does not mark every following line as changed.',
          example('DiffAsync'),
          { label: 'Expected changes', lang: 'text', code: '- 2  Check tide.\n+ 2  Check chart.' },
          'Line numbers start at 1. The minus sign identifies a line from the original draft and the plus sign identifies a line in the revised one. A replacement produces both entries. Matching preserves spaces and letter case, but ignores CR, LF and CRLF differences, a final terminator and an initial UTF-8 byte order mark.',
          'The interactive diff shows up to 100 changes. The API returns every change within the input limits.'
        ]
      },
      {
        title: 'Handle large files and cancellation',
        blocks: [
          { table: [
            ['Operation', 'Boundaries'],
            ['Describe and FirstDifferenceAsync', 'Any file format. Byte comparison uses two 64 KiB buffers.'],
            ['MeasureAsync', 'Strict UTF-8. Scans fixed-size chunks without retaining whole lines.'],
            ['HeadAsync, TailAsync and FindAsync', 'UTF-8, up to 16,384 UTF-16 code units per line read.'],
            ['DiffAsync', 'UTF-8, up to 1 MiB and 1,000 lines per file, with the same per-line limit.']
          ] },
          'The command module displays an error for an unreadable path, invalid UTF-8 or an exceeded limit. When calling the library directly, handle the exceptions that your application can recover from. This example gives a measurement 30 seconds to finish.',
          {
            label: 'Program.cs · bounded scan',
            lang: 'csharp',
            code: `using System.Text;
using Aeris.Files;

using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));
try
{
    var report = await FileInspector.MeasureAsync("draft.txt", timeout.Token);
    Console.WriteLine($"Words   {report.Words}");
}
catch (OperationCanceledException) when (timeout.IsCancellationRequested)
{
    Console.WriteLine("Scan stopped after 30 seconds.");
}
catch (DecoderFallbackException)
{
    Console.WriteLine("Choose a UTF-8 text file.");
}
catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
{
    Console.WriteLine("Check that the file exists and can be read.");
}`
          },
          'The bounded line methods can also raise `InvalidDataException`. Inside an AERIS tool, pass `ctx.CancellationToken` and, for methods accepting progress, `ctx.Progress("Reading")`. The reported fraction estimates bytes read. A value of 1 signals that the operation has finished, even if a search or byte comparison stopped early.'
        ]
      }
    ]
  }
];
