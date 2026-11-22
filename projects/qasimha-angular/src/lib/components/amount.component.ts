import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RIYAL_PATHS, RIYAL_VIEWBOX, formatAmount } from '../money';

/** The riyal symbol, always to the left of the number, isolated as LTR so RTL pages keep the order. */
@Component({
  selector: 'qasimha-amount',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { dir: 'ltr', class: 'qasimha-amount' },
  template: `<svg
      class="qasimha-riyal"
      [attr.viewBox]="viewBox"
      role="img"
      aria-label="SAR"
      focusable="false"
    >
      @for (d of paths; track $index) {
        <path [attr.d]="d" fill="currentColor" />
      }
    </svg><span class="qasimha-num">{{ text() }}</span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: baseline;
      gap: 0.15em;
      white-space: nowrap;
      direction: ltr;
      unicode-bidi: isolate;
    }
    .qasimha-riyal {
      height: 0.82em;
      width: auto;
      flex: none;
      align-self: center;
    }
  `,
})
export class QasimhaAmountComponent {
  readonly amount = input.required<number>();
  protected readonly viewBox = RIYAL_VIEWBOX;
  protected readonly paths = RIYAL_PATHS;
  protected readonly text = computed(() => formatAmount(this.amount()));
}
