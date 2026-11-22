import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import { COPY, planPhrase, splitAroundMoney } from '../i18n';
import type { Language } from '../types';
import { QasimhaAmountComponent } from './amount.component';
import { QasimhaPlanDialogComponent } from './plan-dialog.component';
import { plansResource } from './plans-resource';

export type PromoVariant = 'badge' | 'compact' | 'text';

/**
 * Instalment summary for product, cart and checkout pages, fed by the plan quote for `amount`.
 * Renders nothing — never a computed fallback — when the key is missing, the amount is out of
 * range or the quote fails.
 */
@Component({
  selector: 'qasimha-promo',
  imports: [QasimhaAmountComponent, QasimhaPlanDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.hidden]': 'view() ? null : ""' },
  template: `
    @if (view(); as v) {
      <div class="qp" [class]="'qp qp-' + variant()" [attr.dir]="dir()" [attr.lang]="language()">
        @if (variant() !== 'text') {
          <span class="qp-pill">{{ copy().wordmark }}</span>
        }
        <span class="qp-line">
          @if (variant() === 'compact') {
            {{ v.plan.instalments }} × <qasimha-amount [amount]="v.plan.instalmentAmount" />
          } @else {
            {{ v.before }}<qasimha-amount [amount]="v.plan.instalmentAmount" />{{ v.after }}
          }
        </span>
        @if (variant() === 'badge' && v.plan.shariaCompliant) {
          <span class="qp-sub">{{ copy().interestFree }} · {{ copy().sharia }}</span>
        }
        <button type="button" class="qp-link" (click)="dialog()?.open()">{{ copy().learnMore }}</button>
      </div>
      <qasimha-plan-dialog [plans]="v.plans" [lang]="language()" />
    }
  `,
  styles: `
    :host { display: block; font-size: var(--qasimha-font-size, inherit); }
    :host([hidden]) { display: none; }
    .qp { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; color: var(--qasimha-text, inherit); }
    .qp-badge {
      border: 1px solid var(--qasimha-border, #d1d5db);
      border-radius: var(--qasimha-radius, 10px);
      padding: 10px 12px;
      background: var(--qasimha-surface, transparent);
    }
    .qp-pill {
      background: var(--qasimha-primary, #0f6e56);
      color: var(--qasimha-on-primary, #fff);
      border-radius: 999px;
      padding: 1px 10px;
      font-weight: 700;
      font-size: 0.85em;
    }
    .qp-line { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 0.25em; }
    .qp-sub { flex-basis: 100%; font-size: 0.85em; color: var(--qasimha-muted, #6b7280); }
    .qp-badge .qp-sub { order: 3; }
    .qp-link {
      border: none;
      background: none;
      padding: 0;
      font: inherit;
      color: var(--qasimha-primary, #0f6e56);
      text-decoration: underline;
      cursor: pointer;
    }
  `,
})
export class QasimhaPromoComponent {
  readonly amount = input.required<number>();
  readonly lang = input<Language | undefined>(undefined);
  readonly variant = input<PromoVariant>('badge');

  private readonly plans = plansResource(this.amount, this.lang);
  protected readonly language = this.plans.language;
  protected readonly dialog = viewChild(QasimhaPlanDialogComponent);
  protected readonly copy = computed(() => COPY[this.language()]);
  protected readonly dir = computed(() => (this.language() === 'ar' ? 'rtl' : 'ltr'));

  protected readonly view = computed(() => {
    const plans = this.plans.data.hasValue() ? this.plans.data.value() : null;
    const plan = plans?.plans[0];
    if (!plans || !plan) return null;
    const [before, after] = splitAroundMoney(
      this.copy().summary,
      planPhrase(this.language(), plan.instalments, plan.frequency),
    );
    return { plans, plan, before, after };
  });
}
