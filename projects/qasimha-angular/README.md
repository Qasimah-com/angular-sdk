# @qasimha/angular-sdk

New to Qasimha? Start with [Getting started](../../../../docs/getting-started.md) for the overall
integration flow; this page covers the Angular package only.

Qasimha checkout for Angular apps. Your server creates the checkout session with a server SDK
(`@qasimha/sdk`, `qasimha/sdk`, `Qasimha.Sdk`, `com.qasimha:sdk`); this package
presents the hosted checkout, reads the outcome when the shopper comes back, and shows instalment
plans on product, cart and checkout pages.

- Angular 19 or later, standalone components, signals, zoneless-ready
- No secret on the browser: the only credential is the publishable key (`pk_test_…` / `pk_live_…`)
- No runtime dependency besides Angular itself

A reference store built with this package lives in [`../demo`](../demo), with a reference backend
in [`sdks/node/examples/demo-merchant-server`](../../../../sdks/node/examples/demo-merchant-server)
(PHP, .NET and Java versions sit beside each server SDK). The [workspace README](../../README.md)
explains how to run it.

## Minimum setup

Every page uses the same five labels: **Required**, **Conditional**, **Recommended**, **Optional**
and **Do not send**. They are explained in
[Integration requirements](../../../../docs/integration-requirements.md).

| # | What | Required |
|---|---|---|
| 1 | **Your server:** a secret key (`sk_…`) and a server SDK. This package never holds the secret key. | **Required** |
| 2 | **Your server:** a route that creates the checkout session (with `merchantUrl.success` and `merchantUrl.failure`) and returns `paymentUrl` and `orderId`. | **Required** |
| 3 | **Your server:** a route that reads the order with the secret key, for the return page. | **Required** |
| 4 | `provideQasimha(...)` in `app.config.ts`, with a configuration or a loader. | **Required** |
| 5 | A `createSession` function that calls route 2, given to `<qasimha-pay-button>` or `pay()`. | **Required** |
| 6 | A return route that reads the result (`qasimhaReturnResolver`) and asks route 3 before it shows "paid". | **Required** |
| 7 | **Your server:** fulfil the order when you ship. | **Required** |
| 8 | `merchantUrl` in the SDK configuration. | **Recommended** |
| 9 | **Your server:** a route that returns the browser configuration. A static configuration also works. | **Recommended** |
| 10 | **Your server:** a webhook endpoint with signature verification. | **Recommended** |
| 11 | A publishable key (`pk_…`) in the configuration. | **Conditional**: required only when you show instalment plans |

Skip on a first integration: popup mode, `<qasimha-payment-option>`, the plan components
(`<qasimha-promo>`, `QasimhaPlans`), the `<qasimha-widget>` element, `<qasimha-amount>` and styling.

The smallest integration that takes a payment (redirect mode, no plans, no publishable key):

```ts
// app.config.ts
providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideQasimha({})]

// app.routes.ts: the return route
{ path: 'checkout/return', component: ReturnPage, resolve: { qasimha: qasimhaReturnResolver } }

// checkout.page.ts: imports: [QasimhaPayButtonComponent]
createSession = () => firstValueFrom(this.http.post<CheckoutSession>('/api/checkout', {}));
// template: <qasimha-pay-button [createSession]="createSession" />

// return.page.ts: read the result, then ask your server before you show "paid"
readonly qasimha = input.required<QasimhaReturn>();
```

## How it fits together

```
Browser (this package)          Your backend (secret key)            Qasimha
──────────────────────          ─────────────────────────            ───────
provideQasimha() ─ GET /api/qasimha/config ─▶ publishable key, return URLs
<qasimha-promo>  ──────────────────────────────────────────────────▶ GET /widget/plans (pk_…)
<qasimha-pay-button> ─ POST /api/checkout ─▶ checkout.createSession ─▶ POST /pay/session/create
                 ◀──────── paymentUrl ─────┘
redirect / popup ──────────────────────────────────────────────────▶ hosted checkout /pay/{id}
return page ◀──────────── merchantUrl?orderId=…&status=confirmed ─────┘
qasimhaReturnResolver ─ GET /api/orders/:id ─▶ orders.get ──────────▶ GET /merchant/orders/{id}
```

## Install

Version 0.1.0 is **not yet published to npm**. Until it is, build the package from a copy of this
repository and install the resulting file. You need Node.js 20.19 or later (tested with Node.js 22
and npm 10).

```bash
# 1. In your copy of this repository: build and pack the library
cd web/angular
npm ci
npm run pack      # writes dist/qasimha-angular/qasimha-angular-0.1.0.tgz

# 2. In your Angular app: keep the file in the project and install it
mkdir -p vendor
cp <path-to-repository>/web/angular/dist/qasimha-angular/qasimha-angular-0.1.0.tgz vendor/
npm install ./vendor/qasimha-angular-0.1.0.tgz
```

Your `package.json` then lists `"@qasimha/angular-sdk": "file:vendor/qasimha-angular-0.1.0.tgz"`.
Commit `vendor/` so your CI installs the same file. Imports are the same as for the npm package.

Once the package is published:

```bash
npm install @qasimha/angular-sdk
```

Peer dependencies: `@angular/core`, `@angular/common` and `@angular/router` 19 or later.

## Register the SDK

Register the SDK once, in `app.config.ts`. The recommended setup loads the configuration from your
own backend (see [Configuration](#configuration)):

```ts
// app.config.ts
import { ApplicationConfig, inject } from '@angular/core';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideQasimha, QasimhaConfig } from '@qasimha/angular-sdk';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideQasimha(() => firstValueFrom(inject(HttpClient).get<QasimhaConfig>('/api/qasimha/config'))),
  ],
};
```

The loader runs during bootstrap (`provideAppInitializer`), so the configuration is ready before
the first component renders. `provideQasimha` also accepts a configuration object directly (see
[Static configuration](#static-configuration)). Its one argument is **Required**;
`provideQasimha({})` is valid for checkout only.

The components are standalone; import the ones you use:

```ts
import { QasimhaPromoComponent, QasimhaPaymentOptionComponent, QasimhaPayButtonComponent, QasimhaAmountComponent } from '@qasimha/angular-sdk';

@Component({ imports: [QasimhaPromoComponent, QasimhaPayButtonComponent], … })
```

## Configuration

The full guide for every platform is [docs/configuration.md](../../../../docs/configuration.md).
What follows is the Angular part.

### Options

No option is required to take a payment: an empty configuration (`{}`) works for a redirect checkout.

| Option | Required | Default | Notes |
|---|---|---|---|
| `publicKey` | **Conditional**: required when you show plans (`<qasimha-promo>`, the plan line of `<qasimha-payment-option>`, `QasimhaPlans`, the widget) | — | `pk_test_…` / `pk_live_…`. Not needed to take a payment. A secret key (`sk_…`) is refused. |
| `merchantUrl` | **Recommended**. **Conditional**: required in popup mode when the return URL can open a route that has no `qasimhaReturnResolver` | — | `{ success, failure, cancel }`: the same return URLs your server sends to `createSession`. If you set it, `success` and `failure` are required; `cancel` defaults to `failure` (the TypeScript type lists it as required). See [Return URLs](#return-urls). |
| `widget` | **Conditional**: required when you use `<qasimha-widget>` | — | `{ scriptUrl, integrity? }`: loads the Qasimha widget from where you host it and keeps it configured (key, language, API host). `scriptUrl` is required inside it; `integrity` is **Recommended**. See [the widget README](../../../../widget/README.md). |
| `language` | **Optional** (default `'ar'`) | `'ar'` | `'ar'` or `'en'`. Change it at runtime with `inject(QasimhaConfigStore).update({ language })`. |
| `presentation` | **Optional** (default `'redirect'`) | `'redirect'` | Default for `pay()`: `'redirect'` or `'popup'`. |
| `environment` | **Optional**. Leave it out | from the key | `'sandbox'` or `'production'`. If given, it must agree with the key prefix. |
| `apiBaseUrl` | **Optional**. Leave it out in sandbox and production | from the environment | Overrides the Qasimha API host. For testing against a local mock only. `https` only (`http` for `localhost` / `127.0.0.1`). |

### Sandbox and production

The environment follows the publishable key. There is no separate switch to set.

| Environment | Publishable key | API host used by the SDK |
|---|---|---|
| Sandbox (testing) | `pk_test_…` | `https://api-uat.qasimha.com` |
| Production | `pk_live_…` | `https://api.qasimha.com` |

Your server uses the matching secret key (`sk_test_…` or `sk_live_…`) with its server SDK. Never
mix a test key on one side with a live key on the other.

The browser only ever receives the publishable key. The secret key stays on your server.

### Recommended: configuration served by your backend

Serve the configuration from an endpoint on your own backend, and read its values from that
backend's environment variables. Switching between sandbox and production is then a server setting;
the Angular build is the same for both.

```js
// Your backend (Node/Express shown; any language works)
app.get('/api/qasimha/config', (req, res) => {
  const origin = process.env.STORE_ORIGIN;              // e.g. https://shop.example.com
  res.json({
    publicKey: process.env.QASIMHA_PUBLISHABLE_KEY,     // pk_test_… or pk_live_…
    language: 'ar',
    merchantUrl: {
      success: `${origin}/checkout/return`,
      failure: `${origin}/checkout/return`,
      cancel: `${origin}/cart`,
    },
  });
});
```

| Variable | Required | Sandbox | Production |
|---|---|---|---|
| `QASIMHA_API_KEY` (server SDK only, never sent to the browser) | **Required** | `sk_test_…` | `sk_live_…` |
| `STORE_ORIGIN` (base of the return URLs) | **Required** | your test site, e.g. `https://staging.shop.example.com` or `http://localhost:4200` | `https://shop.example.com` |
| `QASIMHA_PUBLISHABLE_KEY` | **Conditional**: required when you show plans | `pk_test_…` | `pk_live_…` |

Build `merchantUrl` from the same values your server passes to `checkout.createSession`, so the two
never differ. The reference backends use these variable names.

### Static configuration

If you cannot add an endpoint, pass the configuration at build time with Angular's environment
files. You then build once per environment.

```ts
// src/environments/environment.ts (sandbox)
import type { QasimhaConfig } from '@qasimha/angular-sdk';

export const environment = {
  qasimha: {
    publicKey: 'pk_test_…',
    language: 'ar',
    merchantUrl: {
      success: 'https://staging.shop.example.com/checkout/return',
      failure: 'https://staging.shop.example.com/checkout/return',
      cancel: 'https://staging.shop.example.com/cart',
    },
  } satisfies QasimhaConfig,
};
```

```ts
// src/environments/environment.prod.ts: same shape, pk_live_… and https://shop.example.com
// angular.json → configurations.production.fileReplacements swaps the two files.

// app.config.ts
provideQasimha(environment.qasimha);
```

### Return URLs

`merchantUrl` holds three addresses on your site. The hosted checkout sends the shopper to one of
them when the checkout ends:

| URL | When | `status` appended |
|---|---|---|
| `success` | The order was approved and paid. | `confirmed` |
| `failure` | The application was declined, expired or failed. | `declined`, `expired`, `failed` |
| `cancel` | The shopper chose "Cancel and return to store". Defaults to `failure` when left out. | `cancelled` |

Qasimha appends `orderId`, `orderReferenceId` and `status` to the URL (an existing query string is
kept). Rules:

- Absolute URLs, at most 1024 characters, no `#` fragment.
- `https` only; `http` is accepted for `localhost` and `127.0.0.1` during development.
- Use per-environment values: your test site in sandbox, your live site in production.
- Keep them on the same origin as the pages that start the checkout, so a popup checkout can hand
  the result back to the original tab.
- Your server sends the same URLs in `createSession`; the copy in the browser only lets the SDK
  recognise the return.

A return URL is not a proof of payment; confirm it on your server (see
[Confirm on your server](#confirm-on-your-server)). Full details:
[docs/return-url-contract.md](../../../../docs/return-url-contract.md).

### Switching to production

Unmarked steps are **Required**.

1. Get your live secret key (`sk_live_…`) from the production Merchant Portal (Settings → API Keys).
   (Conditional: only if you show plans) also get `pk_live_…`. (Conditional: only if you receive
   webhooks) also get the live webhook secret from Settings → Webhooks.
2. On your production server set the server SDK's secret key to `sk_live_…` and `STORE_ORIGIN` to
   your live `https` origin, and `QASIMHA_PUBLISHABLE_KEY=pk_live_…` if you show plans. With static
   configuration, update `environment.prod.ts` and rebuild.
3. Remove any `apiBaseUrl` or `environment` override.
4. Check that the return URLs are `https` on your live domain and match what the server sends to
   `createSession`.
5. (Conditional: only if you send a Content Security Policy and show plans or the widget) Allow
   `https://api.qasimha.com` in `connect-src`.
6. (Recommended) Place one real order end to end and confirm it with `orders.get` and the webhook.

## Pay with Qasimha

### The button

```html
<qasimha-payment-option [amount]="total()" [(selected)]="payWithQasimha" />

<qasimha-pay-button
  [createSession]="createSession"
  presentation="redirect"
  (result)="onResult($event)"
  (failed)="onError($event)" />
```

```ts
createSession = () =>
  firstValueFrom(this.http.post<{ paymentUrl: string; orderId: string }>('/api/checkout', { items: this.cart() }));
```

`createSession` calls **your** backend. It prices the basket from your own catalogue and calls the
server SDK with the secret key; the browser never sends prices and never sees the key. It must
resolve with `{ paymentUrl, orderId }`: `paymentUrl` is **Required**, `orderId` is **Recommended**.

| `<qasimha-pay-button>` input / output | Required | Notes |
|---|---|---|
| `[createSession]` | **Required** | Calls your backend. |
| `(result)` | **Conditional**: required in popup mode | The only place the outcome arrives in popup mode. Not emitted in redirect mode. |
| `(failed)` | **Recommended** | `createSession` rejected, or the session was unusable. |
| `presentation` | **Optional** (default: config `presentation`) | `'redirect'` or `'popup'`. |
| `lang` | **Optional** (default: config `language`) | |
| `label` | **Optional** | Button text. |
| `[disabled]` | **Optional** (default `false`) | |

`<qasimha-payment-option>` is an **Optional** component:

| `<qasimha-payment-option>` input | Required | Notes |
|---|---|---|
| `[amount]` | **Required** | Basket total, at most two decimals. |
| `[(selected)]` | **Optional** (default `false`) | Two-way selection. |
| `name` | **Optional** (default `'payment-method'`) | Radio group name shared with your other payment methods. |
| `lang` | **Optional** (default: config `language`) | |

### Without the component

```ts
const checkout = inject(QasimhaCheckout);

async onPay() {                     // call from a click handler
  const result = await checkout.pay({ createSession: this.createSession, presentation: 'popup' });
  // redirect: the page has navigated away (result is null)
  // popup:    result is { type: 'success' | 'failure' | 'cancelled', … }
}
```

`pay()` options: `createSession` is **Required**; `presentation` and `merchantUrl` are **Optional**
(default: the configuration).

### Redirect or popup

| | `redirect` (default) | `popup` |
|---|---|---|
| What happens | The page navigates to the hosted checkout; the shopper returns to your `merchantUrl`. | The checkout opens in a window above your page; your page stays. |
| Where the result arrives | Your return page (`qasimhaReturnResolver`). | `pay()` resolves / `(result)` emits in the original tab. |
| Popup blockers | n/a | The window is opened before `createSession` runs, inside the click. If the browser still blocks it, the SDK falls back to redirect. |

The hosted checkout refuses to be framed (`frame-ancestors 'self'`), so there is no iframe mode.
Its `Cross-Origin-Opener-Policy` also cuts the link between the popup and your page. The SDK does
not rely on that link: when the popup reaches your return URL, your app (started by
`provideQasimha`) hands the result to the original tab over a same-origin `BroadcastChannel` and
closes the popup. While the popup is open, `<qasimha-pay-button>` shows an overlay with
"Open it again" and "Cancel"; `checkout.reopen()` and `checkout.cancel()` do the same in code.

## Handle the return

```ts
// app.routes.ts
import { qasimhaReturnResolver } from '@qasimha/angular-sdk';

{ path: 'checkout/return', component: ReturnPage, resolve: { qasimha: qasimhaReturnResolver } }
```

```ts
// return.page.ts (withComponentInputBinding)
readonly qasimha = input.required<QasimhaReturn>();
// { result: { type: 'success', orderId, orderReferenceId } | { type: 'failure', status, … } | { type: 'cancelled' } | null,
//   relayedToOpener: boolean }   ← true inside the popup: show "you can close this window"
```

The hosted page appends `orderId`, `orderReferenceId` and `status` (`confirmed`, `declined`,
`expired`, `failed`, `cancelled`) to your URL. `inject(QasimhaCheckout).parseReturn()` reads them
on any page without side effects (the reference store uses it on the cart page for the cancel URL).

### Confirm on your server

A return URL is a navigation, not a proof — anyone can type `?status=confirmed`. Before showing
"paid", ask your backend to read the order with the secret key and act on its status:

```ts
const order = await qasimha.orders.get(orderId);       // @qasimha/sdk on your server
const paid = order.status === 'Confirmed';
```

Your server also receives the signed webhook, which is the durable record.

## The Qasimha widget in Angular templates

With `widget` in the configuration, `provideQasimha` loads the widget script once from
`widget.scriptUrl` and keeps `window.qasimhaWidgetConfig` in step with the SDK (a language switch
re-renders every widget). You host the script yourself; the [widget README](../../../../widget/README.md)
explains how. Use the elements in any template that declares `CUSTOM_ELEMENTS_SCHEMA`:

```ts
@Component({ schemas: [CUSTOM_ELEMENTS_SCHEMA], template: `
  <qasimha-widget type="summary" [attr.amount]="price.toFixed(2)"></qasimha-widget>       <!-- product page badge -->
  <qasimha-widget type="summary" inline-type="6" [attr.amount]="total.toFixed(2)"></qasimha-widget>  <!-- cart tile -->
  <qasimha-widget type="faq"></qasimha-widget>
` })
```

The element is **Optional**. It needs `widget.scriptUrl` and `publicKey` in the configuration.
`amount` is **Conditional**: required for `type="summary"`; every other attribute is **Optional**.

The widget carries the Qasimha identity (logo, colours, fonts); see the widget README for every
layout and option. The components below are the Angular-native alternative.

## Instalment plans

**Optional**. Needs `publicKey` in the configuration and nothing on your server. On
`<qasimha-promo>`, `[amount]` is **Required**; `variant` (default `badge`) and `lang` are **Optional**.

```html
<qasimha-promo [amount]="product.price" />                    <!-- bordered badge -->
<qasimha-promo [amount]="product.price" variant="compact" />  <!-- 4 × [symbol] 300 · Learn more -->
<qasimha-promo [amount]="cart.total" variant="text" />
```

"Learn more" opens a modal with the full schedule for every plan offered. The component renders
**nothing** — never a computed number — when there is no publishable key, the amount is outside the
account's range, or the quote fails.

`QasimhaPlans.getPlans(amount, lang?)` returns the same data (`Plans | null`) for your own layout.
It uses `fetch` with `credentials: 'omit'` instead of `HttpClient`, so your interceptors (auth
headers, cookies) never reach the Qasimha host; results are cached for the page lifetime and
concurrent calls for one amount share a request.

`<qasimha-amount [amount]="1200" />` renders the riyal symbol to the left of the number, in an
LTR-isolated span, on Arabic and English pages alike.

## Styling

CSS custom properties, set on any ancestor: `--qasimha-primary`, `--qasimha-on-primary`,
`--qasimha-text`, `--qasimha-muted`, `--qasimha-border`, `--qasimha-surface`, `--qasimha-bg`,
`--qasimha-radius`, `--qasimha-font-size`. The components inherit the page font.

## Errors

`QasimhaCheckoutError` with `code`:

| code | When |
|---|---|
| `INVALID_CONFIG` | `provideQasimha` received a bad key, environment, language, presentation, base URL or widget entry (`field` names it). |
| `INVALID_OPTIONS` | A return URL (in the configuration or in `pay()`) breaks the rules, `pay()` got no `createSession`, or the returned `paymentUrl` is not https. |
| `NOT_CONFIGURED` | `QasimhaConfigStore.update()` before the configuration loaded. |
| `CHECKOUT_IN_PROGRESS` | `pay()` in popup mode while a popup checkout is already open. |

Errors thrown by your `createSession` are passed through unchanged (`(failed)` on the button).

## Security notes

- Never put a secret key (`sk_…`) in the browser; `provideQasimha` refuses one.
- Compute amounts on the server from your own prices.
- Confirm every outcome with `orders.get` (or the webhook) before fulfilling.
- `paymentUrl` must be `https` (`http` only on localhost); return URLs follow the same rule.
- The SDK stores nothing (no cookies, no storage) and sends nothing besides the plan quote.

## Development

From the workspace root (`web/angular`):

```bash
npm ci
npm run build     # ng-packagr → dist/qasimha-angular
npm test          # unit tests (vitest)
npm run e2e       # reference store end to end against the mock Qasimha (Playwright)
```
