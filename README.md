# AERIS documentation

The guides, searchable public API, and verified .NET package feed live at [aeris.justloofy.dev](https://aeris.justloofy.dev). Documentation edits deploy from the main branch. Package releases add versioned artifacts, reference data, and SHA-256 checksums after the library checks pass.

## Pick a walkthrough

In the [numbered terminal menu](https://aeris.justloofy.dev/#/console/navigate-and-review-results), type the displayed digits to open an item. Use `n` and `p` for pages, `b` to return to the parent menu and `q` to quit.

The [appearance guide](https://aeris.justloofy.dev/#/appearance) collects the Windows and CLI options in one place. [Edit appearance](https://aeris.justloofy.dev/#/starter/appearance) to try the settings on a project.

| Guide | What you build | Download |
| --- | --- | --- |
| [CLI multi-tools](https://aeris.justloofy.dev/#/cli) | Print calculator, responsive menus and shell tests | [PrintDesk](https://aeris.justloofy.dev/#/examples/cli) |
| [GUI multi-tools](https://aeris.justloofy.dev/#/gui) | Writing tools with a custom WPF editor and background tasks | [CopyDesk](https://aeris.justloofy.dev/#/examples/gui) |
| [Shared tools](https://aeris.justloofy.dev/#/shared) | One command library with separate console and desktop applications | [Cue](https://aeris.justloofy.dev/#/examples/shared) |

Use the [project builder](https://aeris.justloofy.dev/#/starter) for a small project with your choice of interface, themes and modules. The browser creates each ZIP from the files in the preview. The [builder walkthrough](https://aeris.justloofy.dev/#/building) covers selecting commands, authoring a custom form, and restoring a draft from aeris.json. See [module composition](https://aeris.justloofy.dev/#/composition) for mixing commands and [connecting a service](https://aeris.justloofy.dev/#/services) for an HTTP example.

## Start a project

With a .NET 10 or newer SDK, open an empty working directory and run the following commands.

```shell
dotnet new console -n Orbit --no-restore
cd Orbit
dotnet add package Aeris.ConsoleKit --source https://aeris.justloofy.dev/nuget/index.json
```

Follow the [quickstart](https://aeris.justloofy.dev/#/quickstart) for a complete Program.cs, or [download the Windows starter and libraries](https://aeris.justloofy.dev/#/downloads). To restore on a new machine, include the [NuGet.Config example](https://aeris.justloofy.dev/#/installation/keep-the-feed-with-your-project) in your project. See the [API reference](https://aeris.justloofy.dev/#/api) for types, functions and parameters.

## Edit the guides

Run `node tests/builder.mjs` with Node 24 from this repository to check project generation, imports, theme choices and validation.

The pages use plain HTML, CSS and JavaScript modules. Serve the repository root over HTTP to preview changes locally. Edit the examples in `guides/` and use `{{version}}` to insert the current release number. Release automation manages the contents of `data/`, `downloads/` and `nuget/`.

The walkthroughs in `guides/cli.js`, `guides/gui.js` and `guides/projects.js` export their complete example files. Keep the examples and snippets together when editing. The API reference looks up C# usage examples in `recipes.js` by public type and member name.

The implementation is maintained separately. Use the Issues tab for documentation corrections. Never post a webhook URL or any other credential.
