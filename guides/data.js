const tickets = `ticket,team,minutes
001,North,12
002,South,7
003,North,21
004,North,
005,South,8`;

const parseTickets = `var table = CsvTable.Parse("""
${tickets.split('\n').map(line => '    ' + line).join('\n')}
    """);`;
const measure = `${parseTickets}
var stats = table.Summarize("minutes");`;
const sampleJson = `{"jobs":[{"name":"Compile","seconds":13},{"name":"Test","seconds":26}],"a/b":{"~id":7}}`;
const example = (code, note) => ({code, note});
const tableExample = (code, note) => example(parseTickets + '\n' + code, note);
const numberExample = (field, note) => example(measure + '\nConsole.WriteLine(stats.' + field + ');', note);

export const dataRecipes = {
  'DataTools.DataTools': example(
    'var menu = new Aeris.Core.ToolMenu().Add(new DataTools());\nConsole.WriteLine(menu.Tools.Count());',
    'Import `Aeris.Data`. One module adds the seven commands in Data analysis.'),
  'DataTools.Register': example(
    'var menu = new Aeris.Core.ToolMenu();\nnew DataTools().Register(menu);\nConsole.WriteLine(menu.Find("data.stats")?.Path);',
    'Register the module once. In an existing console or desktop app, pass `app.Menu` in place of the new menu.'),
  'CsvTable.Parse': tableExample(
    'Console.WriteLine(table.RowCount);',
    'The first record names the columns. Each cell keeps its original spelling, including leading zeros.'),
  'CsvTable.Columns': tableExample(
    'Console.WriteLine(string.Join(" | ", table.Columns));',
    'The headers remain in input order. Use these exact names to build a column picker.'),
  'CsvTable.RowCount': tableExample(
    'var open = table.Filter("minutes", string.IsNullOrWhiteSpace);\nConsole.WriteLine(open.RowCount);',
    'One ticket has no recorded duration. The header is excluded from both row counts.'),
  'CsvTable.Values': tableExample(
    'foreach (string id in table.Values("ticket")) Console.WriteLine(id);',
    'Values are strings. The first code appears as `001` and repeated values remain in order.'),
  'CsvTable.Select': tableExample(
    'var report = table.Select("team", "ticket");\nConsole.WriteLine(report.ToCsv());',
    'Choose the output order by listing distinct column names. A header with a comma is still one argument.'),
  'CsvTable.Filter': tableExample(
    'var north = table.Filter("team", value => value == "North");\nConsole.WriteLine(north.RowCount);',
    'Three rows match. For case-insensitive matching use `value.Equals("North", StringComparison.OrdinalIgnoreCase)`.'),
  'CsvTable.FilterNumber': tableExample(
    'var longJobs = table.FilterNumber("minutes", n => n >= 10);\nConsole.WriteLine(longJobs.ToCsv());',
    'Tickets 001 and 003 remain. Empty cells are omitted and invalid nonblank numbers raise FormatException.'),
  'CsvTable.Sort': tableExample(
    'var ranked = table.Sort("minutes", numeric: true, descending: true);\nConsole.WriteLine(ranked.ToCsv());',
    'Ticket 003 comes first at 21 minutes. Ticket 004 stays last because it has no duration.'),
  'CsvTable.CountBy': tableExample(
    'var counts = table.CountBy("team");\nConsole.WriteLine(counts.ToCsv());',
    'The Value and Count columns show North with 3 and South with 2. Ties keep first-seen order.'),
  'CsvTable.Profile': tableExample(
    'Console.WriteLine(table.Profile().ToCsv());',
    'The minutes row shows four present numbers and one blank. The numeric count describes readability as decimal values.'),
  'CsvTable.Summarize': tableExample(
    'var stats = table.Summarize("minutes");\nConsole.WriteLine($"{stats.Count} readings, mean {stats.Mean}");',
    'The four recorded durations average 12 minutes. A column with only blank cells has no summary.'),
  'CsvTable.ToCsv': tableExample(
    'var text = table.Select("ticket").ToCsv();\nConsole.WriteLine(CsvTable.Parse(text).RowCount);',
    'The result includes the header. Reopening the output produces five data rows.'),
  'NumericSummary.From': example(
    'var readings = NumericSummary.From([4m, 8m, 12m]);\nConsole.WriteLine(readings.Mean);',
    'Pass any nonempty decimal sequence. Direct input contains no missing cells and the average here is 8.'),
  'NumericSummary.Count': numberExample('Count', 'Four rows have recorded durations. Blank rows in this column contribute to Missing.'),
  'NumericSummary.Missing': numberExample('Missing', 'The single blank cell adds one to Missing. A recorded zero would count as a measurement.'),
  'NumericSummary.Sum': numberExample('Sum', 'The four recorded durations total 48 minutes. The decimal total must fit within the decimal range.'),
  'NumericSummary.Minimum': numberExample('Minimum', 'The shortest recorded time is 7 minutes.'),
  'NumericSummary.Maximum': numberExample('Maximum', 'The longest recorded time is 21 minutes.'),
  'NumericSummary.Mean': numberExample('Mean', 'Divide 48 by the four recorded times to get 12.'),
  'NumericSummary.Median': numberExample('Median', 'Sorted values are 7, 8, 12 and 21. The midpoint of 8 and 12 is 10.'),
  'NumericSummary.Percentile': numberExample('Percentile(90)', 'Pass 90 for the 90th percentile. The interpolated rank is 2.7, giving 18.3 minutes.'),
  'JsonPointer.Escape': example(
    'var key = JsonPointer.Escape("a/b");\nvar json = """{"a/b":42}""";\nConsole.WriteLine(JsonPointer.Resolve(json, "/" + key).GetInt32());',
    'Escape each key before joining steps. The pointer `/a~1b` addresses one literal key containing a slash.'),
  'JsonPointer.Resolve': example(
    `var json = """${sampleJson}""";
var result = JsonPointer.Resolve(json, "/jobs/1/seconds");
Console.WriteLine(result.GetInt32());`,
    'Array indexes begin at zero. This reads 26 from the second job. Use GetRawText() for the JSON representation.')
};

const snippet = (label, code, lang = 'csharp') => ({label, code, lang});
const query = `${parseTickets}

var report = table
    .Filter("team", team => team == "North")
    .FilterNumber("minutes", time => time >= 10)
    .Sort("minutes", numeric: true, descending: true)
    .Select("ticket", "minutes");

Console.WriteLine(report.ToCsv());`;

export default [{
  slug: 'data',
  title: 'Explore CSV and JSON',
  summary: 'Check a table for missing measurements, filter and rank rows, calculate percentiles and look up a nested JSON value. All seven commands run locally.',
  sections: [
    {
      title: 'Add the data tools',
      blocks: [
        'To use the built-in commands, open Data analysis in either host. To put them in your own .NET 10 app, install `Aeris.Data` alongside your console or desktop host. The library itself depends only on `Aeris.Core`.',
        snippet('Project directory', 'dotnet add package Aeris.Data --version {{version}} --source https://aeris.justloofy.dev/nuget/index.json', 'shell'),
        'In a project that already references `Aeris.ConsoleKit`, use this complete entry point. In a [desktop app](#/gui), add the same module before starting the window.',
        snippet('Program.cs', `using Aeris.ConsoleKit;
using Aeris.Data;

var app = new ConsoleApp("Reports");
app.Menu.Add(new DataTools());
return await app.RunAsync(args);`),
        {table: [
          ['ID', 'What to try'],
          ['`data.profile`', 'Find columns containing gaps or mixed types.'],
          ['`data.filter`', 'Keep rows by matching text, blanks or an inclusive numeric threshold.'],
          ['`data.select`', 'Enter `3,1` to keep columns three and one in that order.'],
          ['`data.sort`', 'Sort as text or as decimal measurements in either direction.'],
          ['`data.count`', 'Count each distinct value in a column.'],
          ['`data.stats`', 'Get a total, average, median, quartiles and range.'],
          ['`data.json`', 'Read one JSON value by its pointer.']
        ]}
      ]
    },
    {
      title: 'Check a ticket export',
      blocks: [
        'Run `dotnet run -- run data.profile` in the sample project and paste the following CSV. Finish console input with a period on its own line. In the desktop editor, submit the table directly.',
        snippet('Five tickets', tickets, 'text'),
        snippet('Profile result', `Column,Present,Blank,Distinct,Numeric
ticket,5,0,5,5
team,5,0,2,0
minutes,4,1,4,4`, 'text'),
        'Ticket 004 has no duration. The trailing comma supplies its empty third field. Removing the comma would give that record too few fields. A measurement of zero would be a valid number and affect the average.',
        'The ticket column has five cells that could be parsed as numbers. They remain identifiers such as `001` throughout the table. Use text matching to distinguish `001` from `1`.',
        {tip: 'Each command starts with fresh input. To combine several operations without pasting again, use the C# chain below.'}
      ]
    },
    {
      title: 'Build a filtered report',
      blocks: [
        'Import `Aeris.Data` and run the following in a console program. Keep North tickets lasting at least ten minutes, put the longest first and export just two columns.',
        snippet('Query the table', query),
        snippet('Result', 'ticket,minutes\n003,21\n001,12', 'text'),
        'Each transformation returns a new table. Reuse the original `table` to compute a second report. `table.CountBy("team").ToCsv()` produces North with 3 and South with 2, including the ticket without a duration.',
        'Headers are case-sensitive. Text sorting compares without case and preserves the order of ties. Group counts compare exact text, including spaces and capitalization. The profile treats whitespace-only cells as blank and excludes them from the distinct count.',
        'The parser accepts doubled quotes, commas and line breaks inside double-quoted fields. Serialized output uses CRLF between records. It preserves cell content, including formula characters. Import untrusted spreadsheet exports as text if you open them in a spreadsheet app.'
      ]
    },
    {
      title: 'Understand the statistics',
      blocks: [
        'Run `data.stats` and choose `minutes`. The four measurements are 7, 8, 12 and 21. They total 48 minutes. The arithmetic mean is 12, while the median is halfway between the two middle readings, giving 10.',
        snippet('Reuse the original table', `var stats = table.Summarize("minutes");
Console.WriteLine($"Measured {stats.Count}, missing {stats.Missing}");
Console.WriteLine($"Median {stats.Median}, P90 {stats.Percentile(90)}");`),
        'Percentiles use a scale from 0 to 100. For P90 the zero-based position is `(4 - 1) × 0.90 = 2.7`. Start at 12 and move 70 percent of the way to 21. The result is 18.3 minutes. For measurements already in code, call `NumericSummary.From([12m, 7m, 21m, 8m])`.',
        'Numeric operations use decimal arithmetic with a period for the decimal point. Signs and scientific notation are accepted. Leave out grouping separators and currency symbols. Numeric filters skip blanks, numeric sorting puts them last and summaries count them as missing.',
        {table: [
          ['Message', 'How to resolve it'],
          ['A record has the wrong field count', 'Count the header as record one. Quote a cell that contains a comma.'],
          ['A data row needs a decimal number', 'Count from the first data row. Correct placeholders such as N/A or filter them out before calculating.'],
          ['Choose a column with at least one number', 'Inspect the profile. The table may contain only headers or the column may be entirely blank.'],
          ['Total exceeds the decimal range', 'Use smaller numeric magnitudes or summarize a narrower set of rows.']
        ]}
      ]
    },
    {
      title: 'Read a nested JSON value',
      blocks: [
        'Open `data.json` and paste the document below. Enter `/jobs/1/seconds` to read the duration of the second job.',
        snippet('Job report', sampleJson, 'text'),
        {table: [
          ['Pointer', 'Result'],
          ['Empty input', 'The entire document'],
          ['`/jobs/0/name`', '`"Compile"`'],
          ['`/jobs/1/seconds`', '`26`'],
          ['`/a~1b/~0id`', '`7` from the keys `a/b` and `~id`']
        ]},
        'The command displays JSON, including the quotes on strings. In your own command, `JsonPointer.Resolve` returns a detached `JsonElement`. Use `GetString()` for plain text or `GetInt32()` for an integer.',
        snippet('Build a pointer from keys', `var json = """${sampleJson}""";
string path = "/" + JsonPointer.Escape("a/b") + "/" + JsonPointer.Escape("~id");
Console.WriteLine(JsonPointer.Resolve(json, path).GetInt32());`),
        'This is the string form of [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901.html). Array indexes start at zero and cannot have leading zeros. Object keys match exactly. A missing key, an invalid index or duplicate property names cause a `FormatException`. A present value of `null` is a successful lookup.'
      ]
    },
    {
      title: 'Read a local CSV file from a tool',
      blocks: [
        'Register this handler before starting your host. The desktop supplies a file picker, and the CLI reads a path. Both run the same query. Reading and parsing observe the tool’s cancellation token.',
        snippet('Before app.RunAsync', `app.Menu.Tool("report.teams", "Team totals", "Count tickets by team", async ctx =>
{
    string path = ctx.AskFile("Ticket export");
    try
    {
        var csv = await System.IO.File.ReadAllTextAsync(path, ctx.CancellationToken);
        var table = CsvTable.Parse(csv, ctx.CancellationToken);
        if (!table.Columns.Contains("team"))
        {
            ctx.Error("Choose a file with a team column.");
            return;
        }
        ctx.Write(table.CountBy("team").ToCsv());
    }
    catch (FormatException error) { ctx.Error(error.Message); }
    catch (Exception error) when (error is IOException or UnauthorizedAccessException)
    {
        ctx.Error("Check the file path and read permissions.");
    }
});`),
        'The table lives in memory. Use this approach for everyday exports that comfortably fit in memory. For format conversion, see [Text pipelines](#/pipelines).'
      ]
    }
  ]
}];
