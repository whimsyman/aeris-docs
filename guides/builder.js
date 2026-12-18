export default [{
  slug:'building',title:'Build a project without starting from scratch',
  summary:'Create a small dispatch toolkit with a deadline calculator and a packing slip. Download it, run it in both interfaces and add a C# command of your own.',
  sections:[
    {title:'Choose an interface',blocks:[
      'Open the [project builder](#/starter). Enter `Dispatch` as the project name and `Shipping desk` as its subtitle. The project name becomes the .csproj filename, the title and the location of saved preferences. Start with a letter and use letters and digits.',
      {table:[['Interface','When to choose it','Startup'],['CLI','Terminal menus, pipelines or a cross-platform tool.','`dotnet run`'],['Windows GUI','A native Windows app with no console window.','`dotnet run`'],['CLI + GUI','One Windows executable that opens either interface.','`dotnet run` or `dotnet run -- --gui`']]},
      'For this walkthrough choose CLI + GUI on Windows, or CLI on Linux and macOS. Select Empty. This clears the built-in command selection but keeps your custom forms. Until you add a command, the download button stays disabled.'
    ]},
    {title:'Pick the built-in commands',blocks:[
      'In [Commands](#/starter/commands), search for `plan.shift`. Select Workday deadline. Clear the search, find `file.head` and select that too. Turn on Selected only to check your choices.',
      'By default, the two tools appear in Planning and Files. Turn on Place commands at the top level to move both into Home. Custom forms keep their own groups. Use the preview to inspect a group or command. The preview illustrates menu structure. It does not open local files, execute C# or contact a service.',
      {tip:'A collection selects offline commands only. To add Discord webhooks or a Telegram notification, select the individual online commands. Supply credentials when the app runs. Keep them out of the builder, source files and ZIP.'},
      'The generated project references the packages that supply your selection. A single command still needs its containing package. If you want to mix tools under a new name, edit the registration code as shown in [composing modules](#/composition).'
    ]},
    {title:'Design a packing slip',blocks:[
      'Open [Custom tools](#/starter/custom) and choose Add custom command. Change the display name to `Packing slip`, the ID to `shipping.slip`, the group to `Shipping` and the description to `Label a parcel`. Keep IDs stable so scripts and favorites continue to work.',
      {table:[['Position','Prompt','Type','Options'],['{1}','Order','Text','Required text'],['{2}','Service','Choice','Standard | Express'],['{3}','Boxes','Integer','Add this input with + Add input']]},
      'Set Output format to `Order {1} / {2} / boxes: {3}`. Leave Format result set to Keep. The numbers refer to current field positions. Recheck them when removing inputs. Use the same group name for several custom commands to keep them together.',
      'Try `A17`, `Express` and `3`. The result should read `Order A17 / Express / boxes: 3`. The CLI prompts one field at a time. The desktop shows the form together. A file field supplies a path and a multiline field supplies the complete text.',
      {tip:'Custom forms combine and format answers. For arithmetic, conditional behavior or a network call, implement the handler in CustomTools.cs. Do not collect passwords or access tokens in an output template.'}
    ]},
    {title:'Style the menus',blocks:[
      'In [Appearance](#/starter/appearance), try Paper and List for a light desktop. Use Grid for a small group of visual actions. Maximum grid columns limits how many tiles fit in one row. The window adapts to available width and screen size.',
      'Try the numbered menu in the preview. Click the prompt and type a displayed number. Use `n` and `p` to change pages, `b` to return to the parent menu and `q` to close the preview. Commands show their details without running. See [menu navigation](#/console/navigate-and-review-results).',
      'For large generated letters, select Classic and choose Outline or Extruded. Compact rows and small terminals can trigger a smaller title. See [all appearance controls](#/appearance) for fonts, window icons, colors, frame and spacing.',
      'Save appearance and favorites stores the user’s choices under their local application data directory. A saved theme can override the initial palette on the next run. If two projects should keep separate preferences, give them distinct names.'
    ]},
    {title:'Read and run the generated files',blocks:[
      'Open [Source files](#/starter/source). Inspect each file, then download and extract the ZIP to a new folder. Use the .NET 10 SDK. The two Windows modes also require the .NET 10 Desktop Runtime.',
      {table:[['File','Purpose'],['Program.cs','Sets the palette, registers the selected modules and starts the host.'],['CustomTools.cs','Defines your form fields, output rules and command handlers.'],['Dispatch.csproj','Sets the target framework and lists direct AERIS dependencies.'],['NuGet.Config','Routes Aeris.* dependencies to the project feed and runtime packs to NuGet.org.'],['aeris.json','Restores builder settings through Import settings. The compiled program does not read it.'],['README.md','Describes this project’s launch commands.']]},
      'A CLI or dual-mode project also has [terminal-font.json](#/appearance/terminal-font). It is a font setting for your terminal profile. The executable runs independently of this file.',
      'From the extracted folder, try these commands in a CLI or dual-mode project.',
      {label:'Terminal',lang:'shell',code:'dotnet build\ndotnet run -- --list\ndotnet run -- run shipping.slip'},
      'On Windows, start the same tool in the dual-mode desktop host.',
      {label:'Terminal',lang:'shell',code:'dotnet run -- --gui run shipping.slip'},
      'The ZIP contains the configuration you chose. Your in-browser draft lasts until the page reloads. To resume, import the extracted aeris.json. Importing replaces the current configuration. Include your own changes in version control because importing never merges hand-written C# edits.'
    ]},
    {title:'Turn the form into a calculation',blocks:[
      'In CustomTools.cs, find the packing slip handler. Replace the result assignment and `ctx.Write(result);` with the following statements. The integer field already checks that input is a whole number.',
      {lang:'csharp',label:'CustomTools.cs · after ctx.Form',code:`int boxes = int.Parse(answers["3"], System.Globalization.CultureInfo.InvariantCulture);
if (boxes < 1)
{
    ctx.Error("Enter at least one box.");
    return;
}
long labels = 2L * boxes;
ctx.Success($"Order {answers["1"]} needs {labels} labels.");`},
      'Build again. Entering three boxes now yields six labels. For validation directly in the form, change the generated field to `.Integer("3", "Boxes", min: 1)`. See [prompts and validation](#/prompts) for more controls, [service integrations](#/services) for asynchronous calls and [publishing](#/publishing) for distribution.'
    ]}
  ]
}];
