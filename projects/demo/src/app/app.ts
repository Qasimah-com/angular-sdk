import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LanguageService } from './services/language';
import { StoreService } from './services/store';

@Component({
  selector: 'demo-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top">
      <div class="container bar">
        <a routerLink="/" class="logo">
          <span class="logo-mark">◆</span>
          {{ i18n.t('متجر التقنية', 'Tech Store') }}
          <span class="logo-sub">{{ i18n.t('عرض حزمة Angular', 'Angular SDK demo') }}</span>
        </a>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">{{ i18n.t('المنتجات', 'Products') }}</a>
          <a routerLink="/integration" routerLinkActive="active">How to integrate</a>
          <a routerLink="/cart" routerLinkActive="active" class="cart">
            🛒 {{ i18n.t('السلة', 'Cart') }}
            @if (store.count()) {
              <span class="count">{{ store.count() }}</span>
            }
          </a>
          <button type="button" class="lang" (click)="i18n.toggle()">{{ i18n.isAr() ? 'English' : 'العربية' }}</button>
        </nav>
      </div>
    </header>
    @if (store.mode(); as mode) {
      <div class="mode" [class.mode-live]="mode === 'live'">
        <div class="container">
          @if (mode === 'live') {
            {{ i18n.t('متصل ببيئة قسّمها التجريبية (Sandbox) — صفحة الدفع حقيقية', 'Connected to the Qasimha sandbox — the hosted checkout is real') }}
          } @else {
            {{ i18n.t('وضع المحاكاة — قسّمها وهمية محلية لعرض التدفق بدون اتصال', 'Mock mode — a local stand-in for Qasimha so the flow runs offline') }}
          }
        </div>
      </div>
    }
    <main class="container page">
      <router-outlet />
    </main>
    <footer class="container foot muted">
      {{ i18n.t('هذا متجر تجريبي يوضح استخدام', 'A demo store showing') }} <code>&#64;qasimha/angular</code>
    </footer>
  `,
  styles: `
    .top { background: #fff; border-bottom: 1px solid var(--line); position: sticky; top: 0; z-index: 10; }
    .bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; flex-wrap: wrap; }
    .logo { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 1.1rem; color: var(--ink); text-decoration: none; }
    .logo-mark { color: var(--brand); }
    .logo-sub { font-weight: 500; font-size: 0.75rem; color: var(--muted); background: #f1f5f4; padding: 2px 8px; border-radius: 999px; }
    nav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    nav a { color: var(--ink); text-decoration: none; padding: 8px 12px; border-radius: 8px; }
    nav a.active { background: #ecf5f2; color: var(--brand); }
    .count { background: var(--brand); color: #fff; border-radius: 999px; padding: 0 7px; font-size: 0.8rem; margin-inline-start: 4px; }
    .lang { border: 1px solid var(--line); background: #fff; border-radius: 8px; padding: 6px 12px; cursor: pointer; }
    .mode { background: #fff7ed; color: #9a3412; font-size: 0.85rem; padding: 6px 0; border-bottom: 1px solid #fed7aa; }
    .mode-live { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }
    .page { padding-top: 24px; padding-bottom: 40px; min-height: 60vh; }
    .foot { padding-bottom: 32px; font-size: 0.85rem; }
  `,
})
export class App {
  protected readonly i18n = inject(LanguageService);
  protected readonly store = inject(StoreService);
}
