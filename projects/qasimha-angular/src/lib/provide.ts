import { DOCUMENT, EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { QasimhaCheckout } from './checkout.service';
import { QasimhaConfigStore } from './config';
import { QasimhaWidgetLoader } from './widget.service';
import type { QasimhaConfig } from './types';

export type QasimhaConfigLoader = () => QasimhaConfig | Promise<QasimhaConfig>;

/**
 * Registers the SDK. Pass the configuration directly, or a loader that runs in the injection context
 * during bootstrap — typically a call to your own backend, which owns the keys and the return URLs:
 *
 *   provideQasimha(() => firstValueFrom(inject(HttpClient).get<QasimhaConfig>('/api/qasimha/config')))
 *
 * With a `widget` entry the on-site messaging widget is loaded and kept configured, so
 * `<qasimha-widget>` elements work in any template (declare `CUSTOM_ELEMENTS_SCHEMA`).
 *
 * When the app starts on one of the configured `merchantUrl` pages inside the checkout popup, the
 * outcome is handed to the opening tab and the popup closes, whichever route that URL maps to.
 */
export function provideQasimha(config: QasimhaConfig | QasimhaConfigLoader): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const store = inject(QasimhaConfigStore);
      const checkout = inject(QasimhaCheckout);
      const widget = inject(QasimhaWidgetLoader);
      const href = inject(DOCUMENT).defaultView?.location.href;
      const relayReturn = () => {
        if (store.config()?.widget) widget.start();
        if (href && store.config()?.merchantUrl && checkout.parseReturn(href)) void checkout.handleReturn(href);
      };
      if (typeof config !== 'function') {
        store.set(config);
        relayReturn();
        return;
      }
      const loaded = config();
      if (loaded instanceof Promise) {
        return loaded.then((value) => {
          store.set(value);
          relayReturn();
        });
      }
      store.set(loaded);
      relayReturn();
      return;
    }),
  ]);
}
