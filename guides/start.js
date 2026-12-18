export const feed = 'https://aeris.justloofy.dev/nuget/index.json';
export const install = (id,version) => 'dotnet add package Aeris.'+id+' --version '+version+' --source '+feed;
export const demo = `using Aeris.ConsoleKit;

var app = new ConsoleApp("Orbit") { Subtitle = "My tools" };

app.Menu.Tool("hello", "Greeting", "Say hello by name", ctx =>
{
    var name = ctx.Ask("Name", "friend");
    ctx.Success($"Hello, {name}!");
}, icon: "✦", keywords: ["welcome"]);

return await app.RunAsync(args);`;
export default [
  {
    slug:"quickstart",title:"Quickstart",summary:"Turn an empty project into a working terminal app. You’ll add a command, launch it by name and give it a desktop interface.",
    sections:[
      {title:"Create a console app",blocks:[
        "Install the [.NET 10 SDK or a compatible newer SDK](https://dotnet.microsoft.com/download). The SDK includes the compiler and the dotnet command. Run `dotnet --version` in a new terminal to check your installation.",
        {label:"Terminal",lang:"shell",code:"dotnet new console -n Orbit --no-restore\ncd Orbit\n"+install("ConsoleKit","{{version}}")},
        "This command pulls ConsoleKit and Core from the AERIS package feed. You can run it from a fresh machine without a GitHub account, Git, or a local library checkout.",
        {tip:"On Windows, you can also [download the Orbit starter](#/downloads). It includes both interfaces, a scoped NuGet.Config and three tools. Extract the ZIP, open its folder and run `dotnet run`."}
      ]},
      {title:"Write your first tool",blocks:[
        "Replace the contents of `Program.cs` with this code. The ID `hello` is for scripts and saved favorites. The name and description are what people see in the menu.",
        {label:"Program.cs",lang:"csharp",code:demo},
        "The lambda runs only when someone selects Greeting. Pressing Enter with no input chooses the default value, `friend`. The host uses the active palette to display the result."
      ]},
      {title:"Run and check it",blocks:[
        {label:"Terminal",lang:"shell",code:"dotnet run\ndotnet run -- --list\ndotnet run -- run hello"},
        "In the interactive menu, type `1`. Greeting opens immediately. At the name prompt, type Ada and press Enter. You should see `Hello, Ada!` Type `b` to return to the menu and `q` to quit. In the other two commands, `--` sends the remaining arguments to your program.",
        {table:[["Try","Result"],["`/welcome` then Enter","Find Greeting by its alias. Type `1` to run it."],["`f` then `1`","Add Greeting to Favorites for this session."],["`t` then a number","Choose the corresponding theme."],["`?`","Show the [menu commands](#/console/navigate-and-review-results)."],["`--plain`","Use a line-based menu in a basic terminal."]]}
      ]},
      {title:"Add a desktop window",blocks:[
        "For Windows, follow [Desktop setup](#/desktop) to enable WPF and reference Aeris.Desktop. Then import `Aeris.Desktop` and replace the final line of Program.cs. Leave the tool registration unchanged.",
        {label:"Program.cs · last line",lang:"csharp",code:"return await app.RunWithDesktopAsync(args);"},
        {label:"Terminal",lang:"shell",code:"dotnet run -- --gui\ndotnet run -- --gui run hello"},
        "The first command opens the library. The second opens the greeting tool immediately. Desktop projects target Windows. The console-only example also works on macOS and Linux."
      ]}
    ]
  },
  {
    slug:"installation",title:"Installation",summary:"Choose packages for your project, keep restores reproducible and update at your own pace.",
    sections:[
      {title:"Choose a package",blocks:[
        {table:[["Goal","Add","Dependencies"],["Terminal menus","Aeris.ConsoleKit","Core"],["Windows GUI plus CLI","Aeris.Desktop","ConsoleKit, Core"],["Commands for another UI","Aeris.Core","None"],["Units and integer bases","Aeris.Conversions","Core"],["Text, tables and color","Aeris.Workbench","Core"],["Discord webhooks and IDs","Aeris.Discord","Utilities, Core"],["File, time, JSON and text helpers","Aeris.Utilities","Core"],["Telegram bot notifications and links","Aeris.Telegram","Core"],["CSV analysis and JSON pointers","Aeris.Data","Core"],["Local file inspection and comparison","Aeris.Files","Core"],["Dates, deadlines and appointments","Aeris.Planning","Utilities, Core"]]},
        "Use the [downloads page](#/downloads) for the command for each library. Packages target .NET 10. Desktop requires a Windows target and `UseWPF`. The library feed has no sign-in and is hosted with these docs."
      ]},
      {title:"Keep the feed with your project",blocks:[
        "A one-off `--source` argument applies to that installation. Put a `NuGet.Config` in the folder containing your project or solution so a teammate or a fresh CI runner can restore it too. Merge the entries into an existing configuration if you already have one.",
        {label:"NuGet.Config",lang:"xml",code:`<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="Aeris" value="${feed}" />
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
</configuration>`},
        "The more specific `Aeris.*` pattern sends these packages to the AERIS feed. For details, see [NuGet package source mapping](https://learn.microsoft.com/nuget/consume-packages/package-source-mapping).",
        {lang:'shell',label:'Terminal',code:'dotnet restore\ndotnet list package --include-transitive'}
      ]},
      {title:"Upgrade deliberately",blocks:[
        "The download buttons point to the newest verified release. Existing projects keep the references you chose. Run the command below for each AERIS package you reference directly, using the same version across the set.",
        {lang:'shell',label:'Terminal',code:install('ConsoleKit','{{version}}')+'\ndotnet build'},
        "To require exactly this version, write `Version=\"[{{version}}]\"` on your PackageReference. Test upgrades before distributing your app. To keep working offline, unpack the [library bundle](#/downloads) and pass the absolute path of its folder as `--source`."
      ]},
      {title:"Troubleshoot installation",blocks:[
        {table:[["Symptom","Check"],["NU1101 or NU1102","Verify the package ID, version and the source URL ending in /nuget/index.json. Check source mapping."],["NU1202","Use net10.0 or newer. Select net10.0-windows for Desktop."],["No terminal when using WPF","Keep OutputType set to Exe and DisableWinExeOutputInference set to true."],["The SDK cannot be found","Check dotnet --list-sdks. The runtime alone cannot build a project."],["Unable to load service index","Check network access to the feed or use the downloaded local package folder."]]}
      ]}
    ]
  },
  {
    slug:'conversions',title:'Unit conversions',summary:'Convert measurements and arbitrary-size integers in code, or add a complete collection of converters to a menu.',
    sections:[
      {title:'Convert a measurement',blocks:[
        {label:'Terminal',lang:'shell',code:install('Conversions','{{version}}')},
        {label:'Program.cs',lang:'csharp',code:`using Aeris.Conversions;

double km = UnitConverter.Convert(1, "length", "mi", "km");
double f = UnitConverter.Convert(0, "temperature", "°C", "°F");
Console.WriteLine($"{km} km, {f} °F");`},
        "The result is 1.609344 km and 32 °F. Source and target must be in the same category. Symbols are case-sensitive. A decimal kB is 1,000 bytes and a binary KiB is 1,024 bytes.",
        "The library uses double precision. Unknown symbols, nonfinite inputs and impossible temperatures are rejected. Use a tolerance to compare floating-point results. Unit definitions draw on [NIST conversion tables](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9)."
      ]},
      {title:"Find the supported symbols",blocks:[
        {label:'Program.cs',lang:'csharp',code:`using Aeris.Conversions;
foreach (var category in UnitConverter.Categories)
{
    Console.WriteLine(category.Id);
    foreach (var unit in category.Units)
        Console.WriteLine($"  {unit.Name} → {unit.Symbol}");
}`},
        "There are 3,902 distinct directions between different units in 18 categories. Each category with n units contributes n × (n − 1). The integer base converter adds 1,190 directions, for a total of 5,092."
      ]},
      {title:'Convert an integer base',blocks:[
        {label:'Program.cs',lang:'csharp',code:`using Aeris.Conversions;
Console.WriteLine(IntegerBase.Convert("-FF", 16, 10)); // -255
Console.WriteLine(IntegerBase.Convert("42", 10, 2));   // 101010`},
        "Use bases 2 through 36. Enter digits without prefixes such as `0x`. The result uses uppercase letters and preserves the sign. Invalid digits raise `FormatException`. For long values in a tool, pass `ctx.CancellationToken` as the final argument."
      ]},
      {title:'Create a custom category',blocks:[
        "In a project with ConsoleKit and Conversions, define the scale of each unit relative to a shared reference. Here, one box represents twelve items.",
        {label:'Program.cs',lang:'csharp',code:`using Aeris.ConsoleKit;
using Aeris.Conversions;

var app = new ConsoleApp("Stock");
var packs = new UnitCategory("packs", "Packaging", "Boxes and individual items",
    new Unit("item", "Items", 1),
    new Unit("box", "Boxes", 12));

ConversionTools.RegisterCategory(app.Menu, packs);
return await app.RunAsync(args);`},
        "Select boxes as the source, items as the target and enter 3 to get 36. Use `app.Menu.Add(new ConversionTools())` to register all 19 built-in conversion commands."
      ]}
    ]
  }
];
