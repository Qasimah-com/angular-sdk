import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import { COPY, planPhrase, splitAroundMoney } from '../i18n';
import type { Language } from '../types';
import { QasimhaAmountComponent } from './amount.component';
import { QasimhaPlanDialogComponent } from './plan-dialog.component';
import { plansResource } from './plans-resource';

/**
 * Qasimha row for a checkout's payment-method list. Shows the headline plan for `amount` when the
 * quote is available and stays selectable either way (eligibility is decided on the hosted page).
 * Bind `[(selected)]`.
 */
@Component({
  selector: 'qasimha-payment-option',
  imports: [QasimhaAmountComponent, QasimhaPlanDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="qo" [class.qo-selected]="selected()" [attr.dir]="dir()" [attr.lang]="language()">
      <input type="radio" [name]="name()" [checked]="selected()" (change)="selected.set(true)" />
      <span class="qo-text">
        <span class="qo-title">{{ copy().optionTitle }}</span>
        @if (view(); as v) {
          <span class="qo-sub">
            {{ v.before }}<qasimha-amount [amount]="v.plan.instalmentAmount" />{{ v.after }}
            <button type="button" class="qo-link" (click)="openDialog($event)">{{ copy().learnMore }}</button>
          </span>
        } @else {
          <span class="qo-sub">{{ copy().optionUnavailable }}</span>
        }
      </span>
      <span class="qo-pill">{{ copy().wordmark }}</span>
    </label>
    @if (view(); as v) {
      <qasimha-plan-dialog [plans]="v.plans" [lang]="language()" />
    }
  `,
  styles: `
    :host { display: block; }
    .qo {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid var(--qasimha-border, #d1d5db);
      border-radius: var(--qasimha-radius, 10px);
      cursor: pointer;
      background: var(--qasimha-surface, transparent);
    }
    .qo-selected { border-color: var(--qasimha-primary, #0f6e56); box-shadow: 0 0 0 1px var(--qasimha-primary, #0f6e56); }
    .qo input { accent-color: var(--qasimha-primary, #0f6e56); margin: 0; }
    .qo-text { display: flex; flex-direction: column; gap: 2px; flex: 1; }
    .qo-title { font-weight: 600; }
    .qo-sub { display: inline-flex; flex-wrap: wrap; gap: 0.25em; align-items: baseline; font-size: 0.9em; color: var(--qasimha-muted, #6b7280); }
    .qo-pill {
      background: var(--qasimha-primary, #0f6e56);
      color: var(--qasimha-on-primary, #fff);
      border-radius: 999px;
      padding: 2px 10px;
      font-weight: 700;
      font-size: 0.8em;
    }
    .qo-link { border: none; background: none; padding: 0; font: inherit; color: var(--qasimha-primary, #0f6e56); text-decoration: underline; cursor: pointer; }
  `,
})
export class QasimhaPaymentOptionComponent {
  readonly amount = input.required<number>();
  readonly lang = input<Language | undefined>(undefined);
  readonly name = input('payment-method');
  readonly selected = model(false);

  private readonly plans = plansResource(this.amount, this.lang);
  protected readonly language = this.plans.language;
  private readonly dialog = viewChild(QasimhaPlanDialogComponent);
  protected readonly copy = computed(() => COPY[this.language()]);
  protected readonly dir = computed(() => (this.language() === 'ar' ? 'rtl' : 'ltr'));

  protected readonly view = computed(() => {
    const plans = this.plans.data.hasValue() ? this.plans.data.value() : null;
    const plan = plans?.plans[0];
    if (!plans || !plan) return null;
    const [before, after] = splitAroundMoney(this.copy().optionSub, planPhrase(this.language(), plan.instalments, plan.frequency));
    return { plans, plan, before, after };
  });

  protected openDialog(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.dialog()?.open();
  }
}
