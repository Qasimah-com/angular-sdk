import { ChangeDetectionStrategy, Component, inject, input, resource } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { QasimhaAmountComponent, type QasimhaReturn } from '@qasimha/angular-sdk';
import { LanguageService } from '../services/language';
import { StoreService } from '../services/store';

@Component({
  selector: 'demo-return',
  imports: [JsonPipe, RouterLink, QasimhaAmountComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let r = qasimha().result;
    @if (qasimha().relayedToOpener) {
      <div class="card center">
        <p>{{ i18n.t('تم إرسال النتيجة إلى المتجر. يمكنك إغلاق هذه النافذة.', 'The result was sent back to the store. You can close this window.') }}</p>
      </div>
    } @else if (!r) {
      <div class="card center">
        <p>{{ i18n.t('لا توجد نتيجة دفع في هذا الرابط.', 'There is no payment result in this link.') }}</p>
        <a routerLink="/" class="btn">{{ i18n.t('العودة إلى المتجر', 'Back to the store') }}</a>
      </div>
    } @else {
      <div class="card result">
        <h1>{{ i18n.t('نتيجة الدفع', 'Payment result') }}</h1>

        <div class="step">
          <span class="num">1</span>
          <div>
            <strong>{{ i18n.t('ما قرأته الحزمة من رابط العودة', 'What the SDK read from the return URL') }}</strong>
            <pre class="code">{{ r | json }}</pre>
            <p class="muted small">{{ i18n.t('هذا مجرد تنقّل وليس إثباتًا للدفع.', 'This is a navigation, not a proof of payment.') }}</p>
          </div>
        </div>

        <div class="step">
          <span class="num">2</span>
          <div class="grow">
            <strong>{{ i18n.t('تأكيد الخادم عبر orders.get بالمفتاح السري', 'Server confirmation with orders.get (secret key)') }}</strong>
            @if (r.type === 'cancelled') {
              <div class="banner banner-warn">{{ i18n.t('ألغى العميل الدفع.', 'The shopper cancelled the payment.') }}</div>
            } @else if (order.isLoading()) {
              <p class="muted">{{ i18n.t('جارٍ التحقق من الطلب…', 'Checking the order…') }}</p>
            } @else if (order.error()) {
              <div class="banner banner-err">{{ i18n.t('تعذّر التحقق من الطلب.', 'Could not verify the order.') }}</div>
            } @else if (order.value(); as o) {
              @if (o.paid) {
                <div class="banner banner-ok">
                  ✅ {{ i18n.t('تم تأكيد الطلب ودفع الدفعة الأولى.', 'Order confirmed and the first instalment is paid.') }}
                </div>
              } @else {
                <div class="banner banner-err">
                  {{ i18n.t('لم يكتمل الدفع — حالة الطلب:', 'Payment not completed — order status:') }} {{ o.status }}
                </div>
              }
              <dl>
                <dt>{{ i18n.t('رقم طلب قسّمها', 'Qasimha order id') }}</dt><dd dir="ltr">{{ o.id }}</dd>
                <dt>{{ i18n.t('مرجع المتجر', 'Store reference') }}</dt><dd dir="ltr">{{ o.orderReferenceId }}</dd>
                <dt>{{ i18n.t('الحالة', 'Status') }}</dt><dd>{{ o.status }}</dd>
                @if (o.totalAmount !== null) {
                  <dt>{{ i18n.t('المبلغ', 'Amount') }}</dt><dd><qasimha-amount [amount]="o.totalAmount" /></dd>
                }
              </dl>
            }
          </div>
        </div>

        <div class="actions">
          <a routerLink="/" class="btn">{{ i18n.t('متابعة التسوق', 'Continue shopping') }}</a>
          @if (r.type !== 'success') {
            <a routerLink="/checkout" class="btn btn-ghost">{{ i18n.t('حاول مرة أخرى', 'Try again') }}</a>
          }
        </div>
      </div>
    }
  `,
  styles: `
    .center { text-align: center; }
    .result { display: flex; flex-direction: column; gap: 18px; max-width: 720px; margin: 0 auto; }
    .step { display: flex; gap: 14px; align-items: flex-start; }
    .num { flex: none; width: 28px; height: 28px; border-radius: 999px; background: var(--brand); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
    .grow { flex: 1; display: flex; flex-direction: column; gap: 8px; }
    .small { font-size: 0.8rem; margin: 6px 0 0; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0; }
    dt { color: var(--muted); }
    dd { margin: 0; font-weight: 500; overflow-wrap: anywhere; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
  `,
})
export class ReturnPage {
  /** Bound from the route's `resolve: { qasimha: qasimhaReturnResolver }`. */
  readonly qasimha = input.required<QasimhaReturn>();
  protected readonly i18n = inject(LanguageService);
  private readonly store = inject(StoreService);

  protected readonly order = resource({
    params: () => {
      const r = this.qasimha().result;
      return r && r.type !== 'cancelled' && r.orderId && !this.qasimha().relayedToOpener ? r.orderId : undefined;
    },
    loader: async ({ params }) => {
      const order = await this.store.confirm(params);
      if (order.paid) this.store.clear();
      return order;
    },
  });
}
