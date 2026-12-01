import { ChangeDetectionStrategy, Component } from '@angular/core';

interface Step {
  title: string;
  body: string;
  file: string;
  code: string;
}

const STEPS: Step[] = [
  {
    title: 'Install the package',
    body: 'One browser package. It never holds a secret key.',
    file: 'terminal',
    code: `npm install @qasimha/angular-sdk`,
  },
  {
    title: 'Configure the SDK from your backend',
    body: 'Your backend returns the publishable key (pk_…), the language and the return URLs. The config loads before the app starts.',
    file: 'app.config.ts',
    code: `import { provideQasimha, QasimhaConfig } from '@qasimha/angular-sdk';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideQasimha(() =>
      firstValueFrom(inject(HttpClient).get<QasimhaConfig>('/api/qasimha/config')),
    ),
  ],
};

// GET /api/qasimha/config  →
// { "publicKey": "pk_test_…", "language": "ar",
//   "merchantUrl": { "success": "https://shop.example/checkout/return",
//                    "failure": "https://shop.example/checkout/return",
//                    "cancel":  "https://shop.example/cart" } }`,
  },
  {
    title: 'Show the Qasimha widget on product and cart pages',
    body: 'The SDK loads and configures the widget from the same config. It fetches the plans with the publishable key and renders nothing when the amount is out of range.',
    file: 'product.component.ts (schemas: [CUSTOM_ELEMENTS_SCHEMA])',
    code: `<!-- config from your backend: { ..., widget: { scriptUrl: 'https://…/qasimha-widget.js' } } -->

<qasimha-widget type="summary" [attr.amount]="product.price.toFixed(2)"></qasimha-widget>
<qasimha-widget type="summary" inline-type="6" [attr.amount]="cart.total.toFixed(2)"></qasimha-widget>
<qasimha-widget type="faq"></qasimha-widget>`,
  },
  {
    title: 'Add Qasimha as a payment method and the pay button',
    body: 'On click the SDK calls your createSession, which asks your backend to create the session, then opens the hosted checkout.',
    file: 'checkout.component.ts',
    code: `<qasimha-payment-option [amount]="total" [(selected)]="payWithQasimha" />

<qasimha-pay-button
  [createSession]="createSession"
  presentation="redirect"            <!-- or "popup" -->
  (result)="onResult($event)" />

createSession = () =>
  firstValueFrom(this.http.post<{ paymentUrl: string; orderId: string }>(
    '/api/checkout', { items: this.cart.items }));

// Or without the component:
await inject(QasimhaCheckout).pay({ createSession: this.createSession });`,
  },
  {
    title: 'Create the session on your server with the secret key',
    body: 'Your server prices the basket from its own catalogue (never from the browser) and uses a server SDK.',
    file: 'server (Node.js)',
    code: `import Qasimha from '@qasimha/sdk';
const qasimha = new Qasimha({ apiKey: process.env.QASIMHA_API_KEY });

app.post('/api/checkout', async (req, res) => {
  const basket = priceFromCatalogue(req.body.items);
  const session = await qasimha.checkout.createSession({
    orderReferenceId: newOrderId(),
    totalAmount: basket.total,
    items: basket.items,
    consumer: { firstName, lastName, phoneNumber, email },
    shippingAddress,
    merchantUrl: { success: RETURN_URL, failure: RETURN_URL, cancel: CART_URL },
  });
  res.json({ orderId: session.orderId, paymentUrl: session.paymentUrl });
});`,
  },
  {
    title: 'Read the outcome on the return page, then confirm it on the server',
    body: 'The return URL is a navigation, not a proof. Treat the order as paid only after your server reads it with orders.get.',
    file: 'app.routes.ts',
    code: `{ path: 'checkout/return', component: ReturnPage,
  resolve: { qasimha: qasimhaReturnResolver } }

// ReturnPage: qasimha = input.required<QasimhaReturn>()
//   → { result: { type: 'success', orderId, orderReferenceId }, relayedToOpener }
// then GET /api/orders/:orderId on your server:
const order = await qasimha.orders.get(orderId);
const paid = order.status === 'Confirmed';`,
  },
];

// Developer documentation: always English and left-to-right, whatever the store's language.
@Component({
  selector: 'demo-integration',
  host: { dir: 'ltr', lang: 'en' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Integrating Qasimha in an Angular app</h1>
    <p class="muted">
      Every step below is what this demo store actually runs.
    </p>
    <div class="flow card">
      <span>Browser</span><span class="arrow">→</span>
      <span>Store backend (secret key)</span><span class="arrow">→</span>
      <span>Qasimha API</span><span class="arrow">→</span>
      <span>Hosted checkout</span><span class="arrow">→</span>
      <span>Return page + confirm</span>
    </div>
    @for (step of steps; track $index) {
      <section class="card step">
        <div class="head">
          <span class="num">{{ $index + 1 }}</span>
          <div>
            <h2>{{ step.title }}</h2>
            <p class="muted">{{ step.body }}</p>
          </div>
        </div>
        <div class="file">{{ step.file }}</div>
        <pre class="code">{{ step.code }}</pre>
      </section>
    }
  `,
  styles: `
    :host { display: block; text-align: left; }
    .flow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 16px 0; font-weight: 500; }
    .arrow { color: var(--brand); }
        .step { margin-bottom: 16px; }
    .head { display: flex; gap: 14px; }
    .head h2 { margin: 0; }
    .head p { margin: 4px 0 0; }
    .num { flex: none; width: 30px; height: 30px; border-radius: 999px; background: var(--brand); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
    .file { margin-top: 12px; font-size: 0.8rem; color: var(--muted); direction: ltr; text-align: left; font-family: ui-monospace, monospace; }
  `,
})
export class IntegrationPage {
  protected readonly steps = STEPS;
}
