# CSV Compare

Compare two CSV exports by one or two key columns. Identify duplicate rows, missing keys and changed records locally.

[Live demo](https://p25-csv-compare.heapedfox32.chatgpt.site/) · [Input format](API.md) · [Agent skill](skills/p25-csvdiff/SKILL.md) · [MIT license](LICENSE)

## Try it locally

From this checkout, use Node.js 20 or later. No package installation or API key is needed.

```sh
node cli.mjs csvdiff < examples/csvdiff.json
node test.mjs
```

The included fictional example returns one added, one removed and one changed record. For your own data, redirect a JSON object on stdin. The [example](examples/csvdiff.json) shows the required fields.

## Browser

Open [demo/index.html](demo/index.html) offline. For a warehouse example, select **Multi-location example**. Run `node demo/build.mjs` after changes to the engine or template.

## Agent integration

Start `node server.mjs` for a local read-only MCP server offering only `csvdiff`. See [setup and limits](API.md). Keep sensitive inputs in your local shell. Remote agent clients can retain arguments.

## Contribute

Use synthetic test cases, describe the expected result and run the tests above. Never include customer exports, access tokens or private links in issues or commits.

Part of [Project 25 Open Tools](https://github.com/kalashpandey/project-25-open-tools). This checkout runs independently. Retain the MIT notice when redistributing.
