import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { QasimhaCheckout } from '../checkout.service';
import { QasimhaConfigStore } from '../config';
import { COPY } from '../i18n';
import type { CheckoutResult, CheckoutSession, Language, Presentation } from '../types';

/**
 * "Pay with Qasimha" button. On click it calls `createSession` (your backend) and presents the
 * hosted checkout. Popup mode emits `result`; redirect mode leaves the page.
 */
@Component({
  selector: 'qasimha-pay-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="qb" [disabled]="busy() || disabled()" (click)="pay()" [attr.lang]="language()">
      <span class="qb-pill">{{ copy().wordmark }}</span>
      <span>{{ busy() && presentation() !== 'popup' ? copy().paying : (label() ?? copy().payButton) }}</span>
    </button>
    @if (popupState() !== 'idle') {
      <div class="qb-overlay" [attr.dir]="dir()" [attr.lang]="language()" role="dialog" aria-modal="true">
        <div class="qb-card">
          <span class="qb-pill qb-pill-lg">{{ copy().wordmark }}</span>
          <p>{{ copy().popupOpen }}</p>
          @if (popupState() === 'lost' || popupState() === 'open') {
            <p class="qb-muted">{{ copy().popupLost }}</p>
            <button type="button" class="qb-secondary" (click)="checkout.reopen()">{{ copy().popupReopen }}</button>
          }
          <button type="button" class="qb-text" (click)="checkout.cancel()">{{ copy().popupCancel }}</button>
        </div>
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .qb {
      width: 100%;
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      padding: 12px 18px;
      border: none;
      border-radius: var(--qasimha-radius, 10px);
      background: var(--qasimha-primary, #0f6e56);
      color: var(--qasimha-on-primary, #fff);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .qb:disabled { opacity: 0.6; cursor: progress; }
    .qb-pill { background: var(--qasimha-on-primary, #fff); color: var(--qasimha-primary, #0f6e56); border-radius: 999px; padding: 1px 9px; font-weight: 700; font-size: 0.85em; }
    .qb-overlay { position: fixed; inset: 0; background: rgb(15 23 42 / 0.6); display: flex; align-items: center; justify-content: center; z-index: 2147483000; }
    .qb-card { background: var(--qasimha-bg, #fff); color: var(--qasimha-text, #1f2937); border-radius: 14px; padding: 24px; width: min(360px, calc(100vw - 32px)); text-align: center; display: flex; flex-direction: column; gap: 10px; align-items: center; }
    .qb-pill-lg { background: var(--qasimha-primary, #0f6e56); color: var(--qasimha-on-primary, #fff); font-size: 1em; padding: 4px 14px; }
    .qb-muted { color: var(--qasimha-muted, #6b7280); font-size: 0.9em; margin: 0; }
    .qb-secondary { border: 1px solid var(--qasimha-primary, #0f6e56); color: var(--qasimha-primary, #0f6e56); background: none; border-radius: 8px; padding: 8px 14px; font: inherit; cursor: pointer; }
    .qb-text { border: none; background: none; color: var(--qasimha-muted, #6b7280); text-decoration: underline; font: inherit; cursor: pointer; }
  `,
})
export class QasimhaPayButtonComponent {
  readonly createSession = input.required<() => Promise<CheckoutSession>>();
  readonly presentation = input<Presentation | undefined>(undefined);
  readonly lang = input<Language | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly disabled = input(false);
  readonly result = output<CheckoutResult>();
  readonly failed = output<unknown>();

  protected readonly checkout = inject(QasimhaCheckout);
  private readonly store = inject(QasimhaConfigStore);
  protected readonly busy = signal(false);
  protected readonly popupState = this.checkout.popupState;
  protected readonly language = computed<Language>(() => this.lang() ?? this.store.language());
  protected readonly copy = computed(() => COPY[this.language()]);
  protected readonly dir = computed(() => (this.language() === 'ar' ? 'rtl' : 'ltr'));

  protected async pay(): Promise<void> {
    this.busy.set(true);
    try {
      const result = await this.checkout.pay({ createSession: this.createSession(), presentation: this.presentation() });
      if (result) this.result.emit(result);
      this.busy.set(false);
    } catch (error) {
      this.busy.set(false);
      this.failed.emit(error);
    }
  }
}
