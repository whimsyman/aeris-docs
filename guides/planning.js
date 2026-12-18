export const planningRecipes = {
  'WorkCalendar.WorkCalendar': {
    code: `using Aeris.Planning;

var studio = new WorkCalendar(
    holidays: [new DateOnly(2027, 3, 8)],
    closedDays: [DayOfWeek.Friday, DayOfWeek.Saturday]);

Console.WriteLine(studio.IsWorkday(new DateOnly(2027, 3, 7)));
Console.WriteLine(studio.IsWorkday(new DateOnly(2027, 3, 8)));`,
    note: 'This studio opens on Sunday, March 7 and closes for a one-off break on Monday, March 8. The calendar copies the supplied exclusions.'
  },
  'WorkCalendar.IsWorkday': {
    code: `using Aeris.Planning;

var office = new WorkCalendar(holidays: [new DateOnly(2027, 3, 8)]);
var date = new DateOnly(2027, 3, 8);
Console.WriteLine(office.IsWorkday(date) ? "Open" : "Closed");`,
    note: 'A date must be open under both the recurring weekday rule and the individual holiday rule.'
  },
  'WorkCalendar.Count': {
    code: `using Aeris.Planning;

var office = new WorkCalendar(holidays: [new DateOnly(2027, 3, 8)]);
var start = new DateOnly(2027, 3, 5);
var end = new DateOnly(2027, 3, 12);

Console.WriteLine(office.Count(start, end));
Console.WriteLine(office.Count(end, start));
Console.WriteLine(office.Count(start, start));`,
    note: 'The forward count includes March 5 and excludes March 12. Reversing the range changes the sign. The results are 4, −4 and 0.'
  },
  'WorkCalendar.Shift': {
    code: `using Aeris.Planning;

var office = new WorkCalendar(holidays: [new DateOnly(2027, 3, 8)]);
var filed = new DateOnly(2027, 3, 5);
var due = office.Shift(filed, 2);

Console.WriteLine(FormattableString.Invariant($"{due:yyyy-MM-dd}"));
Console.WriteLine(office.Shift(due, -2) == filed);`,
    note: 'Friday plus two workdays reaches Wednesday, March 10 because Monday is closed. A zero shift always preserves the supplied date.'
  },
  'Schedule.Week': {
    code: `using Aeris.Planning;

Console.WriteLine(Schedule.Week(new DateOnly(2027, 1, 1)));
Console.WriteLine(Schedule.Week(new DateOnly(2027, 1, 4)));`,
    note: 'Use the complete ISO week label when grouping records. January 1 belongs to 2026-W53 and January 4 starts 2027-W01.'
  },
  'Schedule.Slots': {
    code: `using Aeris.Planning;

var starts = Schedule.Slots(
    new TimeOnly(9, 0), new TimeOnly(11, 10),
    minutes: 40, gap: 5);

foreach (var start in starts)
{
    var end = start.AddMinutes(40);
    Console.WriteLine(FormattableString.Invariant($"{start:HH:mm} – {end:HH:mm}"));
}`,
    note: 'Slots returns start times only. The final meeting can finish exactly at closing time. Gaps apply between meetings.'
  },
  'Schedule.InZone': {
    code: `using Aeris.Planning;

var local = new DateTimeOffset(2027, 3, 10, 0, 30, 0, TimeSpan.FromHours(2));
var utc = Schedule.InZone(local, "UTC");

Console.WriteLine(FormattableString.Invariant($"{utc:yyyy-MM-dd HH:mm:ss zzz}"));
Console.WriteLine(local == utc);`,
    note: 'The destination displays the previous calendar date. The comparison still returns true because the two values represent the same instant.'
  },
  'PlanningTools.PlanningTools': {
    code: `using Aeris.Core;
using Aeris.Planning;

var calendar = new WorkCalendar(holidays: [new DateOnly(2027, 3, 8)]);
var menu = new ToolMenu().Add(new PlanningTools(calendar));
Console.WriteLine(menu.Tools.Count());`,
    note: 'Supply your calendar once to share closure rules across the workday count and deadline commands. The module adds five commands.'
  },
  'PlanningTools.Register': {
    code: `using Aeris.Core;
using Aeris.Planning;

var menu = new ToolMenu();
var tools = new PlanningTools();
menu.Group("Office", "Team helpers", tools.Register);
Console.WriteLine(menu.Find("plan.slots")!.Path);`,
    note: 'Register the module inside an existing collection. This places Appointment slots under Office and then Planning.'
  }
};

const example = member => ({
  label: 'Program.cs', lang: 'csharp', code: planningRecipes[member].code
});

export default [
  {
    slug: 'planning',
    title: 'Workdays and scheduling',
    summary: 'Calculate deadlines around closures, divide a morning into appointments and show an instant in another time zone.',
    sections: [
      {
        title: 'Choose a planning tool',
        blocks: [
          'The Planning collection provides five local calculations. You can try them in a [starter project](#/starter), add the whole module to an existing app or call the methods directly. The calculations do not create events, reserve rooms or send invitations.',
          { table: [
            ['Command', 'Inputs', 'Result'],
            ['plan.count', 'Start and end dates', 'Workdays in the interval, excluding the end date'],
            ['plan.shift', 'Starting date and a signed number of workdays', 'A deadline or an earlier working date'],
            ['plan.week', 'A calendar date', 'The ISO week year and week number'],
            ['plan.slots', 'Opening and closing times, duration and break', 'Complete appointments that fit in one day'],
            ['plan.zone', 'A timestamp with an offset or Unix seconds, and a system time zone ID', 'The same instant displayed in the requested zone']
          ] },
          'For the C# examples, start in a .NET 10 console project and install the planning package. Each example can replace `Program.cs` independently. The final menu example also needs ConsoleKit.',
          {
            label: 'Project directory',
            lang: 'shell',
            code: 'dotnet add package Aeris.Planning --version {{version}} --source https://aeris.justloofy.dev/nuget/index.json'
          },
          'The prompts accept dates such as `2027-03-05` and 24-hour times such as `09:30`. A blank date accepts the current local date. Enter the example dates explicitly to reproduce the results below.'
        ]
      },
      {
        title: 'Set the working week',
        blocks: [
          'By default, [WorkCalendar](#/api/WorkCalendar) opens Monday through Friday and has no holidays. Add specific dates for public holidays, observed days off or your own closures. No regional calendar is downloaded.',
          example('WorkCalendar.IsWorkday'),
          'This example prints `Closed`. March 8, 2027 is a Monday, but the office has chosen to close that day. A holiday that falls on a closed weekday has no additional effect. To observe it on a different date, add the observed date explicitly.',
          'A different studio works Sunday through Thursday. Supply the two days it closes each week, then add the same one-off closure.',
          example('WorkCalendar.WorkCalendar'),
          'The studio is open on Sunday, March 7 and closed on Monday, March 8. The constructor copies the weekday and holiday lists. Create a new calendar when those rules change.',
          { tip: 'Use `new WorkCalendar(closedDays: [])` for a seven-day schedule. Omitting `closedDays` keeps Saturday and Sunday closed. At least one weekday must remain open.' }
        ]
      },
      {
        title: 'Count a range or move a deadline',
        blocks: [
          'Suppose a request arrives Friday, March 5. The office closes for the weekend and also on Monday, March 8. To measure capacity before Friday, March 12, count the dates starting with March 5 and stopping just before March 12.',
          example('WorkCalendar.Count'),
          'The three answers are `4`, `-4` and `0`. Friday the 5th, Tuesday the 9th, Wednesday the 10th and Thursday the 11th count. Reversing the boundaries negates the total. Using the same boundary twice gives an empty range.',
          'To promise delivery in two working days, start counting after the request date. Use `Shift` for this question.',
          example('WorkCalendar.Shift'),
          { table: [
            ['Date', 'Reason', 'Workdays since filing'],
            ['Fri 2027-03-05', 'Starting date', '0'],
            ['Sat 6 and Sun 7', 'Closed every week', '0'],
            ['Mon 8', 'One-off closure', '0'],
            ['Tue 9', 'First open date', '1'],
            ['Wed 10', 'Deadline', '2']
          ] },
          'The example prints `2027-03-10` and `True`. A negative shift walks backward. Shifting by zero keeps the supplied date even when it is closed. To move a closed date to the next open date, use `office.IsWorkday(date) ? date : office.Shift(date, 1)`.',
          'The interactive deadline tool accepts −100,000 through 100,000 workdays. The API accepts an integer and throws `ArgumentOutOfRangeException` if the result would fall outside years 0001 through 9999.'
        ]
      },
      {
        title: 'Group dates by ISO week',
        blocks: [
          'Use [Schedule](#/api/Schedule) to label weekly reports. Around New Year, the ISO week year can differ from the year printed on a calendar.',
          example('Schedule.Week'),
          'The output is `2026-W53` followed by `2027-W01`. Keep the full label as your grouping key. Pairing the calendar year with just the week number would put January 1 in the wrong reporting year.'
        ]
      },
      {
        title: 'Fit meetings into an opening window',
        blocks: [
          'A studio has a room from 09:00 to 11:10. Sessions take 40 minutes and the room needs five minutes between sessions. Ask for the start times, then add the duration to display each end time.',
          example('Schedule.Slots'),
          { label: 'Complete appointments', lang: 'text', code: '09:00 – 09:40\n09:45 – 10:25\n10:30 – 11:10' },
          'Closing one minute earlier removes the final appointment. The five-minute break is needed only between sessions. If the first meeting cannot fit, the returned list is empty.',
          'The opening and closing times must fall on the same day with closing later than opening. Duration takes 1 through 1,440 minutes. Breaks take 0 through 1,440 minutes. The API defaults to a zero-minute break. The interactive tool suggests five minutes.',
          { tip: 'A slot is a time of day. To generate appointments for a particular date, check `calendar.IsWorkday(date)` first. For a lunch break or another unavailable period, call Slots separately for each open window.' }
        ]
      },
      {
        title: 'Convert an instant before choosing its date',
        blocks: [
          'A meeting at 00:30 on March 10 in a location two hours ahead of UTC falls on March 9 in UTC. Start with a `DateTimeOffset` so the source instant is unambiguous.',
          example('Schedule.InZone'),
          'The example prints `2027-03-09 22:30:00 +00:00` and `True`. Both timestamps describe the same instant. To choose the date for a destination office, first convert to its zone and then use `DateOnly.FromDateTime(converted.DateTime)`. Apply that office’s work calendar to the resulting date.',
          'In `plan.zone`, enter `2027-03-10T00:30:00+02:00` followed by `UTC` to reproduce the example. The timestamp prompt also accepts Unix seconds, a UTC timestamp ending in `Z`, or `now`. A local timestamp without an offset is ambiguous during some clock changes.',
          'Supported zone IDs come from the machine running the app. List the installed IDs if a name fails, then pass one of those IDs to `Schedule.InZone`.',
          {
            label: 'Program.cs · available destinations',
            lang: 'csharp',
            code: `foreach (var zone in TimeZoneInfo.GetSystemTimeZones())
    Console.WriteLine($"{zone.Id}    {zone.DisplayName}");`
          },
          'Handle `TimeZoneNotFoundException` for an unavailable ID and `InvalidTimeZoneException` for unusable local rules. The built-in converter reports an error for an unknown ID. Reopen it with a supported ID such as `UTC`.'
        ]
      },
      {
        title: 'Share the calendar across a menu',
        blocks: [
          'In a [ConsoleKit project](#/quickstart), pass one calendar to the Planning module so both workday commands use the office closure. An existing desktop host can use the same registration line.',
          {
            label: 'Program.cs · custom office schedule',
            lang: 'csharp',
            code: `using Aeris.ConsoleKit;
using Aeris.Planning;

var office = new WorkCalendar(holidays: [new DateOnly(2027, 3, 8)]);
var app = new ConsoleApp("Studio");
app.Menu.Add(new PlanningTools(office));

return await app.RunAsync(args);`
          },
          'Run `dotnet run -- run plan.shift` and enter `2027-03-05` followed by `2`. Expect `2027-03-10`. With the default calendar, the same inputs produce `2027-03-09`. The one-day difference confirms that your closure rule is active.'
        ]
      }
    ]
  }
];
