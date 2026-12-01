import { HttpClient, provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideQasimha, type QasimhaConfig } from '@qasimha/angular-sdk';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';
import { savedLanguage } from './services/language';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch()),

    // The SDK configuration comes from the store's own backend, which owns the keys and the
    // return URLs. Only the publishable key ever reaches the browser.
    provideQasimha(async () => {
      const config = await firstValueFrom(inject(HttpClient).get<QasimhaConfig>('/api/qasimha/config'));
      return { ...config, language: savedLanguage() ?? config.language };
    }),
  ],
};
