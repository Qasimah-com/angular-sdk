import { Signal, computed, inject, resource } from '@angular/core';
import { QasimhaConfigStore } from '../config';
import { QasimhaPlans } from '../plans.service';
import type { Language } from '../types';

/** Loads plans for a reactive amount/language; reloads when either changes. */
export function plansResource(amount: Signal<number>, lang: Signal<Language | undefined>) {
  const plans = inject(QasimhaPlans);
  const store = inject(QasimhaConfigStore);
  const language = computed<Language>(() => lang() ?? store.language());
  const data = resource({
    params: () => ({ amount: amount(), lang: language(), config: store.config() }),
    loader: ({ params }) => plans.getPlans(params.amount, params.lang),
  });
  return { data, language };
}
