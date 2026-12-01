# Changelog

All notable changes to `@qasimha/angular-sdk` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this package
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `provideQasimha(config | loader)` — static configuration or a loader that fetches it from the
  merchant's backend during bootstrap; relays popup returns automatically.
- `QasimhaCheckout` — `pay()` (redirect or popup), `redirect()`, `parseReturn()`, `handleReturn()`,
  `reopen()`, `cancel()`, `popupState` signal.
- `qasimhaReturnResolver` for the return route.
- `QasimhaPlans.getPlans()` — plan quote with the publishable key.
- Components: `<qasimha-promo>`, `<qasimha-payment-option>`, `<qasimha-pay-button>`,
  `<qasimha-amount>`, `<qasimha-plan-dialog>`.

### Fixed

- `QasimhaConfigStore.update()` re-resolves the configuration as it was given, so a new
  `pk_live_…` key or `environment` moves plan quotes and the widget to the matching API host
  instead of keeping the sandbox one; a patch that contradicts an explicit `environment` is refused.
- Popup `pay()` with a `createSession` that throws or returns synchronously now behaves as in
  redirect mode instead of leaving the window open and the next `pay()` refused.
