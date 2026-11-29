# Instagram Username Checker CLI

Check the spelling of an Instagram handle on your computer, or request a public-profile lookup from [Username Check](https://igusernamechecker.com/). This independent client uses Node.js 22 or later and has no package dependencies.

## Try it offline

```sh
git clone https://github.com/Zakozayuyu/instagram-username-checker-cli.git
cd instagram-username-checker-cli
node checker.mjs format @Mira.Studio mira.studio "mira studio"
```

The command returns one `not_checked` row for `mira.studio` and one `invalid` row for the spelling with a space. It accepts 1–25 bare handles or @handles, folds case and removes duplicates. Format review runs locally and costs nothing.

## Check a public profile

Set `IG_USERNAME_API_KEY` in your environment using a key from your Username Check account. Live checks use prepaid API credits. For an individual web lookup, use the [Instagram username checker](https://igusernamechecker.com/).

```sh
node checker.mjs check mira.studio
node checker.mjs status YOUR_REQUEST_ID
```

Copy the request ID printed to stderr before submission. Use `status` with that ID to read the same job after a timeout or while it is running. The commands print JSON to stdout. A `not_found` row means the service found no public profile at lookup time. Instagram decides whether you can register the name.

See the [HTTP API reference](API.md) for authentication, response fields, costs and recovery. Run the offline test suite with `node --test checker.test.mjs`. Licensed under [MIT](LICENSE).
