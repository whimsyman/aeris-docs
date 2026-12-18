# AERIS documentation

The guides, searchable public API, and verified .NET package feed live at [aeris.justloofy.dev](https://aeris.justloofy.dev). Documentation edits deploy from the main branch. Package releases add versioned artifacts, reference data, and SHA-256 checksums after the library checks pass.

## Start a project

With a .NET 10 or newer SDK, open an empty working directory and run the following commands.

```shell
dotnet new console -n Orbit --no-restore
cd Orbit
dotnet add package Aeris.ConsoleKit --source https://aeris.justloofy.dev/nuget/index.json
```

Follow the [quickstart](https://aeris.justloofy.dev/#/quickstart) for a complete Program.cs, or [download the Windows starter and libraries](https://aeris.justloofy.dev/#/downloads). To restore on a new machine, include the [NuGet.Config example](https://aeris.justloofy.dev/#/installation/keep-the-feed-with-your-project) in your project. See the [API reference](https://aeris.justloofy.dev/#/api) for types, functions and parameters.

## Edit the guides

The pages use plain HTML, CSS and JavaScript modules. Serve the repository root over HTTP to preview changes locally. Edit the examples in `guides/` and use `{{version}}` to insert the current release number. Release automation manages the contents of `data/`, `downloads/` and `nuget/`.

The implementation is maintained separately. Use the Issues tab for documentation corrections. Never post a webhook URL or any other credential.
