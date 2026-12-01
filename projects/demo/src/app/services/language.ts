import { DOCUMENT, Injectable, computed, effect, inject } from '@angular/core';
import { QasimhaConfigStore, type Language } from '@qasimha/angular-sdk';

const KEY = 'demo-store-language';

export function savedLanguage(): Language | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'ar' || value === 'en' ? value : null;
  } catch {
    return null;
  }
}

/** The store's language drives the SDK's language too, through QasimhaConfigStore.update. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly qasimha = inject(QasimhaConfigStore);
  private readonly document = inject(DOCUMENT);

  readonly lang = this.qasimha.language;
  readonly isAr = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const lang = this.lang();
      this.document.documentElement.lang = lang;
      this.document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    });
  }

  toggle(): void {
    const next: Language = this.lang() === 'ar' ? 'en' : 'ar';
    this.qasimha.update({ language: next });
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }

  t(ar: string, en: string): string {
    return this.lang() === 'ar' ? ar : en;
  }
}
