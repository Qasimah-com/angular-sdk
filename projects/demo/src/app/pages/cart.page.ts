import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QasimhaAmountComponent, QasimhaCheckout } from '@qasimha/angular-sdk';
import { LanguageService } from '../services/language';
import { SHIPPING, StoreService } from '../services/store';
import { ProductArt } from './product-art';

@Component({
  selector: 'demo-cart',
  imports: [RouterLink, QasimhaAmountComponent, ProductArt],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ i18n.t('سلة المشتريات', 'Shopping cart') }}</h1>
    @if (cancelled) {
      <div class="banner banner-warn">
        {{ i18n.t('ألغيت عملية الدفع مع قسّمها وأُعدت إلى السلة. مشترياتك ما زالت محفوظة.', 'You cancelled the Qasimha checkout and came back to the cart. Your items are still here.') }}
      </div>
    }
    @if (store.lines().length === 0) {
      <div class="card empty">
        <p>{{ i18n.t('السلة فارغة.', 'Your cart is empty.') }}</p>
        <a routerLink="/" class="btn">{{ i18n.t('تسوّق الآن', 'Start shopping') }}</a>
      </div>
    } @else {
      <div class="layout">
        <div class="card lines">
          @for (line of store.lines(); track line.productId) {
            <div class="line">
              <demo-product-art [image]="line.product.image" />
              <div class="grow">
                <div class="name">{{ line.product.name[i18n.lang()] }}</div>
                <qasimha-amount [amount]="line.product.price" />
              </div>
              <div class="qty">
                <button type="button" (click)="store.setQuantity(line.productId, line.quantity - 1)">−</button>
                <span>{{ line.quantity }}</span>
                <button type="button" (click)="store.setQuantity(line.productId, line.quantity + 1)">+</button>
              </div>
            </div>
          }
        </div>
        <aside class="side">
          <div class="card summary">
            <div class="row"><span>{{ i18n.t('المجموع الفرعي', 'Subtotal') }}</span><qasimha-amount [amount]="store.subtotal()" /></div>
            <div class="row"><span>{{ i18n.t('الشحن', 'Shipping') }}</span><qasimha-amount [amount]="shipping" /></div>
            <div class="row total"><span>{{ i18n.t('الإجمالي', 'Total') }}</span><qasimha-amount [amount]="store.total()" /></div>
            <a routerLink="/checkout" class="btn">{{ i18n.t('إتمام الشراء', 'Checkout') }}</a>
          </div>
          <section class="card benefits">
            <h2>{{ i18n.t('المزايا والتوفير', 'Savings and benefits') }}</h2>
            <div class="tiles">
              <qasimha-widget type="summary" inline-type="6" [attr.amount]="store.total().toFixed(2)"></qasimha-widget>
            </div>
          </section>
        </aside>
      </div>
    }
  `,
  styles: `
    .empty { text-align: center; }
    .layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 20px; align-items: start; }
    @media (max-width: 800px) { .layout { grid-template-columns: 1fr; } }
    .lines { display: flex; flex-direction: column; gap: 14px; }
    .line { display: flex; align-items: center; gap: 14px; }
    .line demo-product-art { width: 90px; flex: none; }
    .grow { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .name { font-weight: 600; }
    .qty { display: flex; align-items: center; gap: 10px; }
    .qty button { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--line); background: #fff; cursor: pointer; }
    .summary { display: flex; flex-direction: column; gap: 12px; }
    .row { display: flex; justify-content: space-between; }
    .side { display: flex; flex-direction: column; gap: 16px; }
    .benefits { border-radius: 20px; padding: 20px 18px; }
    .benefits:has(qasimha-widget[hidden]) { display: none; }
    .benefits h2 { font-size: 1.2rem; margin: 0 0 14px; }
    .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .total { font-weight: 700; font-size: 1.15rem; border-top: 1px solid var(--line); padding-top: 12px; }
  `,
})
export class CartPage {
  protected readonly i18n = inject(LanguageService);
  protected readonly store = inject(StoreService);
  protected readonly shipping = SHIPPING;
  // The cancel URL is this page; the hosted checkout appends ?status=cancelled.
  protected readonly cancelled = inject(QasimhaCheckout).parseReturn()?.type === 'cancelled';
}
