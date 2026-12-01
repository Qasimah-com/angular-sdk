import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QasimhaAmountComponent } from '@qasimha/angular-sdk';
import { LanguageService } from '../services/language';
import { StoreService } from '../services/store';
import { ProductArt } from './product-art';

@Component({
  selector: 'demo-products',
  imports: [RouterLink, QasimhaAmountComponent, ProductArt],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ i18n.t('اشترِ الآن وقسّمها على دفعات', 'Buy now, split it into instalments') }}</h1>
    <p class="muted">
      {{ i18n.t('سطر التقسيط تحت كل سعر هو ودجت قسّمها', 'The instalment line under each price is the Qasimha widget') }}
      <code dir="ltr">&lt;qasimha-widget type="summary" inline-type="1"&gt;</code>
    </p>
    <div class="grid">
      @for (product of store.products(); track product.id) {
        <article class="card item">
          <a [routerLink]="['/product', product.id]"><demo-product-art [image]="product.image" /></a>
          <a class="name" [routerLink]="['/product', product.id]">{{ product.name[i18n.lang()] }}</a>
          <div class="price"><qasimha-amount [amount]="product.price" /></div>
          <qasimha-widget type="summary" inline-type="1" [attr.amount]="product.price.toFixed(2)"></qasimha-widget>
          <button type="button" class="btn" (click)="store.add(product.id)">{{ i18n.t('أضف إلى السلة', 'Add to cart') }}</button>
        </article>
      }
    </div>
  `,
  styles: `
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; margin-top: 20px; }
    .item { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
    .name { font-weight: 600; color: var(--ink); text-decoration: none; }
    .price { font-size: 1.25rem; font-weight: 700; }
    qasimha-widget { font-size: 0.85rem; min-height: 1.6em; }
    .btn { margin-top: auto; }
  `,
})
export class ProductsPage {
  protected readonly i18n = inject(LanguageService);
  protected readonly store = inject(StoreService);
}
