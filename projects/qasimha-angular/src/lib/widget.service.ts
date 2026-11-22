import { DOCUMENT, Injectable, effect, inject } from '@angular/core';
import { QasimhaConfigStore } from './config';

declare global {
  interface Window {
    qasimhaWidgetConfig?: unknown;
    QasimhaWidget?: { refresh(): Promise<void>; version: string };
  }
}

const SCRIPT_ID = 'qasimha-widget-script';

/**
 * Loads the on-site messaging widget (`<qasimha-widget>`) once and keeps
 * `window.qasimhaWidgetConfig` in step with the SDK configuration: publishable key, language and API
 * host. A language switch re-renders every widget on the page. Started by `provideQasimha` when the
 * configuration has a `widget` entry.
 */
@Injectable({ providedIn: 'root' })
export class QasimhaWidgetLoader {
  private readonly store = inject(QasimhaConfigStore);
  private readonly document = inject(DOCUMENT);
  private started = false;

  constructor() {
    effect(() => {
      this.store.config();
      if (this.started) this.sync();
    });
  }

  start(): void {
    this.started = true;
    this.sync();
  }

  private sync(): void {
    const config = this.store.config();
    const view = this.document.defaultView;
    if (!config?.widget || !config.publicKey || !view) return;
    view.qasimhaWidgetConfig = {
      publicKey: config.publicKey,
      lang: config.language,
      country: 'SA',
      apiBaseUrl: config.apiBaseUrl,
    };
    if (this.document.getElementById(SCRIPT_ID)) {
      void view.QasimhaWidget?.refresh();
      return;
    }
    const script = this.document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = config.widget.scriptUrl;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    if (config.widget.integrity) script.integrity = config.widget.integrity;
    this.document.head.appendChild(script);
  }
}
