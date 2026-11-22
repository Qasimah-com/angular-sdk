import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { COPY, dueLabel, planPhrase } from '../i18n';
import type { Language, Plans } from '../types';
import { QasimhaAmountComponent } from './amount.component';

/** Plan breakdown in a native modal `<dialog>` (focus trap, Esc and backdrop handled by the browser). */
@Component({
  selector: 'qasimha-plan-dialog',
  imports: [QasimhaAmountComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog [attr.dir]="dir()" [attr.lang]="lang()" (close)="closed.emit()" (click)="onBackdrop($event)">
      <div class="qd-body">
        <header class="qd-head">
          <span class="qd-pill">{{ copy().wordmark }}</span>
          <button type="button" class="qd-close" (click)="dialog.close()" [attr.aria-label]="copy().close">×</button>
        </header>
        @if (plan(); as p) {
          <h2 class="qd-title">{{ title() }}</h2>
          @if (plans().merchantName) {
            <p class="qd-muted">{{ merchantLine() }}</p>
          }
          @if (plans().plans.length > 1) {
            <div class="qd-tabs" role="tablist">
              @for (option of plans().plans; track option.instalments; let i = $index) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="i === selected()"
                  [class.qd-active]="i === selected()"
                  (click)="selected.set(i)"
                >
                  {{ option.instalments }}
                </button>
              }
            </div>
          }
          <table class="qd-table">
            <thead>
              <tr>
                <th>{{ copy().colNo }}</th>
                <th>{{ copy().colDue }}</th>
                <th>{{ copy().colAmount }}</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.index) {
                <tr>
                  <td>{{ row.index + 1 }}</td>
                  <td>{{ row.due }}</td>
                  <td><qasimha-amount [amount]="row.amount" /></td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">{{ copy().fees }}</td>
                <td><qasimha-amount [amount]="p.feesIncludingVat" /></td>
              </tr>
              <tr>
                <td colspan="2">{{ copy().total }}</td>
                <td><strong><qasimha-amount [amount]="p.totalPayable" /></strong></td>
              </tr>
            </tfoot>
          </table>
          <h3 class="qd-sub">{{ copy().howTitle }}</h3>
          <ol class="qd-steps">
            @for (step of copy().steps; track $index) {
              <li>{{ step }}</li>
            }
          </ol>
          <p class="qd-muted qd-small">{{ copy().compliance }}</p>
        }
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      border: none;
      border-radius: var(--qasimha-radius, 12px);
      padding: 0;
      width: min(440px, calc(100vw - 32px));
      max-height: calc(100vh - 48px);
      color: var(--qasimha-text, #1f2937);
      background: var(--qasimha-bg, #fff);
      box-shadow: 0 20px 50px rgb(0 0 0 / 0.25);
      font: inherit;
    }
    dialog::backdrop { background: rgb(15 23 42 / 0.5); }
    .qd-body { padding: 20px; }
    .qd-head { display: flex; justify-content: space-between; align-items: center; }
    .qd-pill {
      background: var(--qasimha-primary, #0f6e56);
      color: var(--qasimha-on-primary, #fff);
      border-radius: 999px;
      padding: 2px 10px;
      font-weight: 700;
      font-size: 0.85em;
    }
    .qd-close { border: none; background: none; font-size: 1.6em; line-height: 1; cursor: pointer; color: inherit; }
    .qd-title { font-size: 1.2em; margin: 14px 0 4px; }
    .qd-sub { font-size: 1em; margin: 18px 0 6px; }
    .qd-muted { color: var(--qasimha-muted, #6b7280); margin: 0; }
    .qd-small { font-size: 0.8em; margin-top: 12px; }
    .qd-tabs { display: flex; gap: 6px; margin: 12px 0; }
    .qd-tabs button {
      border: 1px solid var(--qasimha-border, #d1d5db);
      background: none;
      border-radius: 8px;
      padding: 4px 12px;
      cursor: pointer;
      font: inherit;
      color: inherit;
    }
    .qd-tabs .qd-active {
      background: var(--qasimha-primary, #0f6e56);
      border-color: var(--qasimha-primary, #0f6e56);
      color: var(--qasimha-on-primary, #fff);
    }
    .qd-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    .qd-table th, .qd-table td { padding: 6px 4px; text-align: start; border-bottom: 1px solid var(--qasimha-border, #e5e7eb); }
    .qd-table th { font-weight: 600; color: var(--qasimha-muted, #6b7280); font-size: 0.85em; }
    .qd-table td:last-child, .qd-table th:last-child { text-align: end; }
    .qd-steps { padding-inline-start: 20px; margin: 0; }
    .qd-steps li { margin: 4px 0; }
  `,
})
export class QasimhaPlanDialogComponent {
  readonly plans = input.required<Plans>();
  readonly lang = input<Language>('ar');
  readonly closed = output<void>();

  protected readonly selected = signal(0);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly copy = computed(() => COPY[this.lang()]);
  protected readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  protected readonly plan = computed(() => this.plans().plans[this.selected()] ?? this.plans().plans[0]);
  protected readonly title = computed(() => {
    const p = this.plan();
    return p ? this.copy().dialogTitle.replace('{plan}', planPhrase(this.lang(), p.instalments, p.frequency)) : '';
  });
  protected readonly merchantLine = computed(() => this.copy().merchantLine.replace('{merchant}', this.plans().merchantName));
  protected readonly rows = computed(() => {
    const p = this.plan();
    if (!p) return [];
    return Array.from({ length: p.instalments }, (_, index) => ({
      index,
      due: dueLabel(this.lang(), p.frequency, index),
      amount:
        index === 0 ? p.firstInstalmentAmount : index === p.instalments - 1 ? p.lastInstalmentAmount : p.instalmentAmount,
    }));
  });

  constructor() {
    effect(() => {
      this.plans();
      this.selected.set(0);
    });
  }

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }
}
