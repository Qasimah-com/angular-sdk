import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QasimhaAmountComponent } from '@qasimha/angular-sdk';
import { LanguageService } from '../services/language';
import { StoreService } from '../services/store';
import { ProductArt } from './product-art';

@Component({
  selector: 'demo-product',
  imports: [RouterLink, QasimhaAmountComponent, ProductArt],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as p) {
      <a routerLink="/" class="back">{{ i18n.t('→ كل المنتجات', '← All products') }}</a>
      <div class="layout">
        <demo-product-art [image]="p.image" [large]="true" />
        <div class="info">
          <h1>{{ p.name[i18n.lang()] }}</h1>
          <p class="muted">{{ p.description[i18n.lang()] }}</p>
          <div class="price"><qasimha-amount [amount]="p.price" /></div>
          <qasimha-widget type="summary" inline-type="2" [attr.amount]="p.price.toFixed(2)"></qasimha-widget>
          <p class="hint muted" dir="ltr"><code>&lt;qasimha-widget type="summary" amount="{{ p.price.toFixed(2) }}"&gt;</code></p>
          <div class="actions">
            <button type="button" class="btn" (click)="store.add(p.id)">{{ i18n.t('أضف إلى السلة', 'Add to cart') }}</button>
            <button type="button" class="btn btn-ghost" (click)="buyNow(p.id)">{{ i18n.t('اشترِ الآن', 'Buy now') }}</button>
          </div>
        </div>
      </div>
      <section class="faq">
        <qasimha-widget type="faq"></qasimha-widget>
      </section>
    }
  `,
  styles: `
    .back { display: inline-block; margin-bottom: 16px; text-decoration: none; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; }
    @media (max-width: 720px) { .layout { grid-template-columns: 1fr; } }
    .info { display: flex; flex-direction: column; gap: 12px; }
    .price { font-size: 1.8rem; font-weight: 700; }
    .hint { font-size: 0.8rem; margin: 0; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .faq { margin-top: 32px; max-width: 720px; }
  `,
})
export class ProductPage {
  readonly id = input.required<string>();
  protected readonly i18n = inject(LanguageService);
  protected readonly store = inject(StoreService);
  private readonly router = inject(Router);
  protected readonly product = computed(() => this.store.products().find((p) => p.id === this.id()));

  protected buyNow(id: string): void {
    this.store.add(id);
    void this.router.navigate(['/checkout']);
  }
}
