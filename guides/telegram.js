import { install } from './start.js';

const register = 'app.Menu.Add(new TelegramTools());';
const links = String.raw`var post = TelegramFormat.PublicPost("@example_news", 42);
var start = TelegramFormat.BotStart("ExampleBot", "guide_1");
Console.WriteLine(post.AbsoluteUri);
Console.WriteLine(start.AbsoluteUri);`;
const format = String.raw`var literal = TelegramFormat.EscapeMarkdownV2("v1.2 (ready)!");
Console.WriteLine(literal);`;
const approval = String.raw`try
{
    var bot = new TelegramBot();
    var chat = ctx.Ask("Chat ID or @channel", validate: input =>
        TelegramBot.IsValidChat(input) ? null : "Choose one destination.");
    var accepted = await bot.ConfirmAndSendAsync(ctx, chat, "Build passed.");
    if (accepted) ctx.Success("Telegram accepted the message.");
    else ctx.Hint("Discarded.");
}
catch (TelegramBotException error)
{
    ctx.Error(error.Message);
}`;

export const telegramRecipes = {
  'TelegramTools.TelegramTools': {
    code: register,
    note: 'Import `Aeris.Telegram` and add the module to your ConsoleApp once. You can run the three offline tools without configuring a bot.'
  },
  'TelegramTools.Register': {
    code: 'var menu = new ToolMenu("Workshop");\nnew TelegramTools().Register(menu);',
    note: 'Import `Aeris.Core` and `Aeris.Telegram`. This adds a Telegram group to a standalone menu.'
  },
  'TelegramFormat.PublicPost': {
    code: 'var link = TelegramFormat.PublicPost("@example_news", 42);\nConsole.WriteLine(link.AbsoluteUri);',
    note: 'This builds `https://t.me/example_news/42` locally. It cannot tell you whether the post exists.'
  },
  'TelegramFormat.BotStart': {
    code: 'var link = TelegramFormat.BotStart("ExampleBot", "guide_1");\nConsole.WriteLine(link.AbsoluteUri);',
    note: 'The optional parameter appears in the public URL. Omit it for a plain link to the bot.'
  },
  'TelegramFormat.EscapeMarkdownV2': {
    code: format,
    note: 'Escape a literal fragment once, outside MarkdownV2 code blocks and link targets. Plain-text notifications use the original text.'
  },
  'TelegramBot.TelegramBot': {
    code: 'var bot = new TelegramBot();',
    note: 'Set `AERIS_TELEGRAM_BOT_TOKEN` through your launch environment. The constructor reads it locally and can throw `TelegramBotException`.'
  },
  'TelegramBot.TokenVariable': {
    code: 'ctx.Hint($"Configure {TelegramBot.TokenVariable} before sending.");',
    note: 'This shows the variable name in the current tool context without reading its value.'
  },
  'TelegramBot.MaxTextLength': {
    code: String.raw`var text = ctx.AskMultiline("Message", validate: value =>
    value.Length <= TelegramBot.MaxTextLength ? null : "Shorten the message.");`,
    note: 'Use the current ToolContext for `ctx`. A C# string counts UTF-16 code units, so some emoji count twice.'
  },
  'TelegramBot.IsValidChat': {
    code: 'Console.WriteLine(TelegramBot.IsValidChat("-1001234567890"));\nConsole.WriteLine(TelegramBot.IsValidChat("@example_news"));',
    note: 'Both examples return `True`. Syntax checks run offline and say nothing about access to the chat.'
  },
  'TelegramBot.ConfirmAndSendAsync': {
    code: approval,
    note: 'Use this in an async tool with a ToolContext named `ctx`. Choosing Yes requests one real message. The default No returns `false`.'
  },
  'TelegramBotException.StatusCode': {
    code: 'if (error.StatusCode is { } status)\n    ctx.Hint($"HTTP {(int)status}");',
    note: 'Catch TelegramBotException as `error` in a tool with context `ctx`. Configuration failures and timeouts can leave the HTTP status empty.'
  },
  'TelegramBotException.ErrorCode': {
    code: 'if (error.ErrorCode is { } code)\n    ctx.Warn($"Telegram reported error {code}.");',
    note: 'Inside a TelegramBotException catch block, use the numeric API code for diagnostics. The HTTP status is a separate value.'
  },
  'TelegramBotException.RetryAfter': {
    code: String.raw`if (error.RetryAfter is { } delay)
    ctx.Warn($"Wait at least {delay.TotalSeconds:0} seconds.");`,
    note: 'Inside a catch block, `error` is a TelegramBotException and `ctx` is the current tool context. Telegram may omit the delay.'
  }
};

export default [
  {
    slug: 'telegram',
    title: 'Telegram',
    summary: 'Create public links, prepare literal MarkdownV2 text and review a single bot notification before sending it.',
    sections: [
      {
        title: 'Add Telegram to your menu',
        blocks: [
          'If you already have the AERIS app, open Telegram and choose Public post link. To make your own .NET 10 app, install ConsoleKit and Telegram in a fresh project.',
          {
            label: 'Terminal', lang: 'shell',
            code: ['dotnet new console -n NewsDesk --no-restore', 'cd NewsDesk',
              install('ConsoleKit', '{{version}}'), install('Telegram', '{{version}}')].join('\n')
          },
          {
            label: 'Program.cs', lang: 'csharp',
            code: 'using Aeris.ConsoleKit;\nusing Aeris.Telegram;\n\nvar app = new ConsoleApp("NewsDesk");\n' + register + '\nreturn await app.RunAsync(args);'
          },
          'Run `dotnet run -- run telegram.post`. Enter `@example_news` and then `42`. You should see `https://t.me/example_news/42`. The tool builds the link locally, without opening it. Run `dotnet run` to explore the whole group.',
          { table: [
            ['Tool ID', 'Input', 'What happens'],
            ['telegram.post', 'Public username and positive message ID', 'Build a public message link offline'],
            ['telegram.start', 'Bot username and optional start parameter', 'Build a bot chat link offline'],
            ['telegram.markdown', 'Unformatted text', 'Escape literal punctuation offline'],
            ['telegram.notify', 'One destination and a message', 'Preview the message and ask for approval before sending']
          ] },
          'The same module works in a [desktop app](#/desktop). Register it once on the shared menu.'
        ]
      },
      {
        title: 'Build links and escape literal text',
        blocks: [
          'Try this standalone `Program.cs` if you only need [TelegramFormat](#/api/TelegramFormat). The link helpers accept a public username with or without `@`. Use 5–32 ASCII letters, digits or underscores, starting with a letter.',
          { label: 'Program.cs · offline', lang: 'csharp', code: 'using Aeris.Telegram;\n\n' + links + '\n\n' + format },
          { label: 'Expected output', lang: 'text', code: String.raw`https://t.me/example_news/42
https://t.me/ExampleBot?start=guide_1
v1\.2 \(ready\)\!` },
          'A [public message link](https://core.telegram.org/api/links#message-links) uses the message number within the channel or group. A [bot start link](https://core.telegram.org/bots/features#deep-linking) can carry a public label such as `guide_1`. For this helper, the bot name must end in `bot`. Limit the label to 64 ASCII letters, digits, underscores or hyphens. Anyone with the link can see it.',
          'Use [MarkdownV2 escaping](https://core.telegram.org/bots/api#markdownv2-style) when inserting a literal fragment into formatted text elsewhere. The notification tool sends plain text, so give it the original sentence. Otherwise recipients will see the extra backslashes.'
        ]
      },
      {
        title: 'Preview one notification',
        blocks: [
          'Use the menu program from the first section. Follow [Telegram’s bot setup instructions](https://core.telegram.org/bots/features#creating-a-new-bot) to create a bot you control. Choose a chat where you have permission to send a test and give the bot permission to post there.',
          'Supply the bot credential as `AERIS_TELEGRAM_BOT_TOKEN` through a secret manager or the private launch environment for your app. Restart the app after changing the variable. Only Bot notification reads it. Keep the value out of command lines, source files, messages and screenshots.',
          'Run `dotnet run -- run telegram.notify`. Enter one signed numeric chat ID or a public `@channel` name. Write a short nonblank message. In the console, finish with a single dot on its own line. Review both the destination and the message, then choose No to practice without sending.',
          { tip: 'Choosing Yes makes one real [sendMessage request](https://core.telegram.org/bots/api#sendmessage) with link previews disabled. AERIS limits the message to 4,096 UTF-16 code units. Some emoji use two or more units.' },
          'Telegram’s [request format](https://core.telegram.org/bots/api#making-requests) includes the bot credential in the URL path. Keep full HTTP URL tracing disabled and avoid recording the preview if the message is private.'
        ]
      },
      {
        title: 'Add approval to your own command',
        blocks: [
          'This separate program offers a fixed build update. [TelegramBot](#/api/TelegramBot) checks the destination format locally. The person running the tool sees the exact text and chat before they decide. The call returns `false` on decline and `true` when Telegram accepts the message.',
          {
            label: 'Program.cs · sends only after Yes', lang: 'csharp',
            code: 'using Aeris.ConsoleKit;\nusing Aeris.Telegram;\n\nvar app = new ConsoleApp("BuildDesk");\n' +
              'app.Menu.Tool("build.notify", "Build passed", "Send one build update", async ctx =>\n{\n' +
              approval.split('\n').map(line => '    ' + line).join('\n') + '\n});\nreturn await app.RunAsync(args);'
          },
          'If you take the message from a prompt, validate it against `TelegramBot.MaxTextLength`. Let [cancellation](#/execution) propagate to the host. For offline tests, use a scripted `IToolUI` that always declines when asked for approval.'
        ]
      },
      {
        title: 'Resolve a failed send',
        blocks: [
          'The client uses a 20-second timeout, rejects redirects and never retries on its own. [TelegramBotException](#/api/TelegramBotException) provides a safe display message, an optional HTTP status and an optional Bot API error code.',
          { table: [
            ['What you see', 'What to check'],
            ['Configuration error', 'Confirm the app inherited the bot environment variable. Avoid printing its value.'],
            ['400 or 403', 'Check the destination and whether the bot can post in this chat. A valid-looking ID can still be inaccessible.'],
            ['401 or 404', 'Check the bot configuration through BotFather and restart the app.'],
            ['429', 'Wait for the indicated delay before considering another attempt.'],
            ['Timeout, cancellation during a send or unreadable reply', 'Check the destination first. The message may have arrived even if confirmation never did.']
          ] },
          'When Telegram supplies a [retry_after delay](https://core.telegram.org/bots/api#responseparameters), `RetryAfter` exposes it as a `TimeSpan`. Keep the next attempt under the operator’s control to avoid duplicate posts.'
        ]
      }
    ]
  }
];
