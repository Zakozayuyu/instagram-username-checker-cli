# Instagram Username Checker CLI

Hosted version: [igusernamechecker.com](https://igusernamechecker.com/)

Check the spelling of an Instagram handle on your computer, or request a public-profile lookup from [Username Check](https://igusernamechecker.com/). This independent client uses Node.js 22 or later and has no package dependencies.

## Try it offline

```sh
git clone https://github.com/Zakozayuyu/instagram-username-checker-cli.git
cd instagram-username-checker-cli
node checker.mjs format "@Mira.Studio" mira.studio "mira studio"
```

The command returns one `not_checked` row for `mira.studio` and one `invalid` row for the spelling with a space. It accepts 1–25 bare handles or @handles, folds case and removes duplicates. Format review runs locally and costs nothing.

## Check a public profile

Set `IG_USERNAME_API_KEY` in your environment using a key from your Username Check account. Live checks use prepaid API credits. For an individual web lookup, use the [Instagram username checker](https://igusernamechecker.com/).

```sh
node checker.mjs check mira.studio
node checker.mjs status YOUR_REQUEST_ID
```

Copy the request ID printed to stderr before submission. Use `status` with that ID to read the same job after a timeout or while it is running. The commands print JSON to stdout.

## Interpret the results

| Result | What it tells you |
| --- | --- |
| `found` | The live API saw a public profile using the exact handle at check time. Treat that spelling as occupied when building a shortlist. |
| `taken` | The handle appears occupied. The API maps the lookup provider’s `taken` signal to `found`. For a registration decision, check the exact spelling in Instagram’s Username field. |
| `format` | An offline review returns `not_checked` when the basic format passes or `invalid` when it fails. This check covers spelling rules such as supported characters and length. |
| `unknown` | A timeout, rate limit, or incomplete result leaves the public-profile check unresolved. Use the existing request ID to check its status before submitting again. |

A raw `not_found` row records that the service saw no public profile at check time. To see whether you can register or save that username, try the exact spelling in Instagram.

See the [HTTP API reference](API.md) for authentication, response fields, costs, and recovery. The site’s [GitHub checker guide](https://igusernamechecker.com/instagram-username-checker-github/) covers how to review other checkers. Run the offline test suite with `node --test checker.test.mjs`. Licensed under [MIT](LICENSE).
