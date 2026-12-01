import { HttpErrorResponse } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  QasimhaAmountComponent,
  QasimhaPayButtonComponent,
  QasimhaPaymentOptionComponent,
  type CheckoutResult,
  type Presentation,
} from '@qasimha/angular-sdk';
import { LanguageService } from '../services/language';
import { SHIPPING, StoreService, type Customer } from '../services/store';

@Component({
  selector: 'demo-checkout',
  imports: [FormsModule, RouterLink, QasimhaAmountComponent, QasimhaPaymentOptionComponent, QasimhaPayButtonComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ i18n.t('إتمام الشراء', 'Checkout') }}</h1>
    @if (store.lines().length === 0) {
      <div class="card">
        <p>{{ i18n.t('السلة فارغة.', 'Your cart is empty.') }}</p>
        <a routerLink="/" class="btn">{{ i18n.t('تسوّق الآن', 'Start shopping') }}</a>
      </div>
    } @else {
      <div class="layout">
        <div class="col">
          <section class="card">
            <h2>{{ i18n.t('بيانات العميل والشحن', 'Customer and shipping') }}</h2>
            <div class="form">
              <label>{{ i18n.t('الاسم الأول', 'First name') }}<input [(ngModel)]="customer.firstName" name="firstName" /></label>
              <label>{{ i18n.t('اسم العائلة', 'Last name') }}<input [(ngModel)]="customer.lastName" name="lastName" /></label>
              <label>{{ i18n.t('رقم الجوال', 'Mobile number') }}<input [(ngModel)]="customer.phoneNumber" name="phone" dir="ltr" /></label>
              <label>{{ i18n.t('البريد الإلكتروني', 'Email') }}<input [(ngModel)]="customer.email" name="email" dir="ltr" /></label>
              <label>{{ i18n.t('المدينة', 'City') }}<input [(ngModel)]="customer.city" name="city" /></label>
              <label>{{ i18n.t('العنوان', 'Address') }}<input [(ngModel)]="customer.line1" name="line1" /></label>
            </div>
          </section>

          <section class="card">
            <h2>{{ i18n.t('طريقة الدفع', 'Payment method') }}</h2>
            <div class="methods">
              <label class="method" [class.selected]="method() === 'card'">
                <input type="radio" name="payment" [checked]="method() === 'card'" (change)="method.set('card')" />
                <span>💳 {{ i18n.t('بطاقة مدى / ائتمانية', 'mada / credit card') }}</span>
                <span class="muted small">{{ i18n.t('(غير مفعّلة في العرض)', '(not wired in this demo)') }}</span>
              </label>
              <qasimha-payment-option
                name="payment"
                [amount]="store.total()"
                [selected]="method() === 'qasimha'"
                (selectedChange)="$event && method.set('qasimha')"
              />
            </div>
          </section>
        </div>

        <aside class="card summary">
          <h2>{{ i18n.t('ملخص الطلب', 'Order summary') }}</h2>
          @for (line of store.lines(); track line.productId) {
            <div class="row">
              <span>{{ line.product.name[i18n.lang()] }} × {{ line.quantity }}</span>
              <qasimha-amount [amount]="line.product.price * line.quantity" />
            </div>
          }
          <div class="row"><span>{{ i18n.t('الشحن', 'Shipping') }}</span><qasimha-amount [amount]="shipping" /></div>
          <div class="row total"><span>{{ i18n.t('الإجمالي', 'Total') }}</span><qasimha-amount [amount]="store.total()" /></div>
          <qasimha-widget type="summary" inline-type="2" [attr.amount]="store.total().toFixed(2)"></qasimha-widget>

          @if (method() === 'qasimha') {
            <fieldset class="mode">
              <legend>{{ i18n.t('طريقة عرض صفحة الدفع (للعرض فقط)', 'Checkout presentation (demo switch)') }}</legend>
              <label><input type="radio" name="presentation" [checked]="presentation() === 'redirect'" (change)="presentation.set('redirect')" /> {{ i18n.t('تحويل الصفحة (افتراضي)', 'Redirect (default)') }}</label>
              <label><input type="radio" name="presentation" [checked]="presentation() === 'popup'" (change)="presentation.set('popup')" /> {{ i18n.t('نافذة منبثقة', 'Popup window') }}</label>
            </fieldset>
            <qasimha-pay-button
              [createSession]="createSession"
              [presentation]="presentation()"
              (result)="onResult($event)"
              (failed)="onFailed($event)"
            />
          } @else {
            <button type="button" class="btn" disabled>{{ i18n.t('ادفع بالبطاقة', 'Pay by card') }}</button>
          }
          @if (error()) {
            <div class="banner banner-err">{{ error() }}</div>
          }
        </aside>
      </div>
    }
  `,
  styles: `
    .layout { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 20px; align-items: start; }
    @media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }
    .col { display: flex; flex-direction: column; gap: 20px; }
    .form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 520px) { .form { grid-template-columns: 1fr; } }
    label { display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; color: var(--muted); }
    input:not([type='radio']) { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; font: inherit; color: var(--ink); }
    .methods { display: flex; flex-direction: column; gap: 10px; }
    .method { flex-direction: row; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px; color: var(--ink); font-size: 1rem; cursor: pointer; }
    .method.selected { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
    .small { font-size: 0.8rem; }
    .summary { display: flex; flex-direction: column; gap: 10px; position: sticky; top: 84px; }
    .row { display: flex; justify-content: space-between; gap: 12px; }
    .total { font-weight: 700; font-size: 1.15rem; border-top: 1px solid var(--line); padding-top: 10px; }
    .mode { border: 1px dashed var(--line); border-radius: 10px; padding: 8px 12px; display: flex; flex-direction: column; gap: 4px; }
    .mode legend { font-size: 0.8rem; color: var(--muted); padding: 0 4px; }
    .mode label { flex-direction: row; align-items: center; gap: 8px; color: var(--ink); font-size: 0.9rem; }
    .btn[disabled] { opacity: 0.5; cursor: not-allowed; }
  `,
})
export class CheckoutPage {
  protected readonly i18n = inject(LanguageService);
  protected readonly store = inject(StoreService);
  private readonly router = inject(Router);
  protected readonly shipping = SHIPPING;
  protected readonly method = signal<'card' | 'qasimha'>('qasimha');
  protected readonly presentation = signal<Presentation>('redirect');
  protected readonly error = signal<string | null>(null);

  protected readonly customer: Customer = {
    firstName: 'سارة',
    lastName: 'أحمد',
    phoneNumber: '+966500000001',
    email: 'sara@example.com',
    city: 'الرياض',
    line1: 'طريق الملك فهد',
  };

  // Handed to <qasimha-pay-button>: calls this store's backend, which creates the session.
  protected readonly createSession = () => {
    this.error.set(null);
    return this.store.createSession(this.customer, this.i18n.lang());
  };

  protected onResult(result: CheckoutResult): void {
    const params: Record<string, string> = { status: result.type === 'success' ? 'confirmed' : result.type === 'cancelled' ? 'cancelled' : result.status };
    if ('orderId' in result && result.orderId) params['orderId'] = result.orderId;
    if (result.orderReferenceId) params['orderReferenceId'] = result.orderReferenceId;
    if (result.type === 'cancelled') {
      this.error.set(this.i18n.t('ألغيت عملية الدفع.', 'The payment was cancelled.'));
      return;
    }
    void this.router.navigate(['/checkout/return'], { queryParams: params });
  }

  protected onFailed(error: unknown): void {
    const message =
      error instanceof HttpErrorResponse ? (error.error?.message ?? error.message) : error instanceof Error ? error.message : String(error);
    this.error.set(message);
  }
}
