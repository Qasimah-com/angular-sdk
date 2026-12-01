# Angular workspace — `@qasimha/angular-sdk` and its reference store

New to Qasimha? Start with [Getting started](../../docs/getting-started.md) for the overall
integration flow. Installation and configuration for every platform:
[docs/installation.md](../../docs/installation.md), [docs/configuration.md](../../docs/configuration.md).

| Path | What it is |
|---|---|
| `projects/qasimha-angular/` | The SDK, `@qasimha/angular-sdk`. Read its [README](projects/qasimha-angular/README.md) for install and configuration. |
| `projects/demo/` | A reference store (Arabic/English) that uses the SDK the way a merchant integration would. Copy from it freely. |
| `../../sdks/<lang>/examples/` | Reference merchant backends — Node, PHP, .NET or Java, all exposing the same API on port 4300. `npm run server` starts the Node one. |
| `e2e/` | Playwright tests that drive the reference store end to end. |

## Minimum setup

To integrate the package in your own app, follow **Minimum setup** in the
[package README](projects/qasimha-angular/README.md#minimum-setup): it lists what is **Required** (a server
integration with the secret key, `provideQasimha()`, a `createSession` function, a return route that confirms
on your server) and what is optional. The labels are explained in
[Integration requirements](../../docs/integration-requirements.md).

To run the reference store in this folder, nothing needs configuring: every variable below is
**Optional**, and without keys the store runs against a mock.

## Build the package

`@qasimha/angular-sdk` 0.1.0 is not yet on npm. Build an installable file from this folder:

```bash
npm ci
npm run pack        # dist/qasimha-angular/qasimha-angular-0.1.0.tgz
```

Then install it in your app as described in the
[package README](projects/qasimha-angular/README.md#install).

## Run the reference store

The Node backend builds the Node server SDK and the widget before it starts, so install their
dependencies once:

```bash
npm --prefix ../../sdks/node ci
npm --prefix ../../widget ci
```

Then two terminals, from this folder:

```bash
npm ci
npm run server      # reference backend on http://localhost:4300
```

```bash
npm run demo        # store on http://localhost:4200 (proxies /api to :4300)
```

### Mock mode (default)

With no key set, the backend starts a **mock Qasimha** on `http://localhost:4301`: session create,
order read, plan quotes and a hosted checkout page with "Approve", "Simulate decline" and "Cancel"
buttons. It is a different origin from the store, like the real checkout, so the redirect and popup
flows behave the same as with Qasimha. Use it to try the whole journey without sandbox keys.

### Sandbox mode

```bash
QASIMHA_API_KEY=sk_test_… \
QASIMHA_PUBLISHABLE_KEY=pk_test_… \
npm run server
```

With `pk_test_…` / `sk_test_…` keys the backend talks to the sandbox,
`https://api-uat.qasimha.com`. The store then quotes real plans and sends the shopper to
the sandbox hosted checkout (phone OTP, Nafath, card); the return comes back to `localhost:4200`.

| Variable | Required | Notes |
|---|---|---|
| `QASIMHA_API_KEY` | **Conditional**: required for sandbox mode | Unset, the backend uses the mock. |
| `QASIMHA_PUBLISHABLE_KEY` | **Conditional**: required for the store to quote real plans | Handed to the browser. |
| `QASIMHA_WEBHOOK_SECRET` | **Conditional**: required to verify `POST /api/webhooks/qasimha` | |
| `STORE_ORIGIN` | **Optional** (default `http://localhost:4200`) | Base of the return URLs. |
| `PORT`, `MOCK_QASIMHA_PORT` | **Optional** (defaults `4300`, `4301`) | |
| `QASIMHA_BASE_URL` | **Optional**. Leave it out | API host override, for testing only. |

The backend serves the browser
configuration from `GET /api/qasimha/config`, the pattern recommended in the
[package README](projects/qasimha-angular/README.md#configuration).

### What to look at

1. **Products** — every price carries the Qasimha widget (`inline-type="1"`); the backpack (64) is
   below the account minimum, so no instalment line appears (fail closed).
2. **Product page** — the widget badge, "Learn more" (the branded popup) and the FAQ.
   **Cart** — the "Savings and benefits" tile (`inline-type="6"`).
3. **Checkout** — `<qasimha-payment-option>` in the payment list and `<qasimha-pay-button>`;
   switch *Redirect* / *Popup*.
4. **Hosted checkout** — approve, decline or cancel.
5. **Return page** — what the SDK read from the URL, then the server's `orders.get` confirmation.
6. **How to integrate** — the code for each step, as used by this store.
7. Toggle **English** in the header: the store and the SDK switch language and direction together.

The widget's brand fonts are served from `widget/dist/fonts/` when present. They are not in this
repository; if you have the Outreque / Zanjabeel `.woff2` files, copy them into `widget/fonts/`.
Otherwise the widget uses the system font.

## Tests

```bash
npm test            # SDK unit tests
npm run e2e         # end-to-end flows against the mock (starts both servers if needed)
```

`.npmrc` sets `legacy-peer-deps` because npm 10 crashes resolving `jsdom`'s optional `canvas`
peer through `vitest`.
