import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type { CheckoutSession } from '@qasimha/angular-sdk';
import { firstValueFrom, map } from 'rxjs';

export interface Product {
  id: string;
  sku: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  image: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Customer {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  city: string;
  line1: string;
}

export interface ConfirmedOrder {
  id: string;
  orderReferenceId: string | null;
  status: string;
  paid: boolean;
  totalAmount: number | null;
  instalments: number | null;
}

export const SHIPPING = 25;
const CART_KEY = 'demo-store-cart';

function loadCart(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((l) => typeof l?.productId === 'string' && Number.isInteger(l?.quantity)) : [];
  } catch {
    return [];
  }
}

/** Demo store state. The cart survives the redirect to the hosted checkout through localStorage. */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly http = inject(HttpClient);

  readonly products = toSignal(this.http.get<{ products: Product[] }>('/api/products').pipe(map((r) => r.products)), {
    initialValue: [] as Product[],
  });
  readonly mode = toSignal(this.http.get<{ mode: 'mock' | 'live' }>('/api/demo/info').pipe(map((r) => r.mode)));

  readonly cart = signal<CartLine[]>(loadCart());
  readonly count = computed(() => this.cart().reduce((sum, line) => sum + line.quantity, 0));
  readonly lines = computed(() =>
    this.cart()
      .map((line) => ({ ...line, product: this.products().find((p) => p.id === line.productId) }))
      .filter((line): line is CartLine & { product: Product } => !!line.product),
  );
  readonly subtotal = computed(() => this.lines().reduce((sum, l) => sum + Math.round(l.product.price * 100) * l.quantity, 0) / 100);
  readonly total = computed(() => (this.lines().length ? (Math.round(this.subtotal() * 100) + SHIPPING * 100) / 100 : 0));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(this.cart()));
      } catch {
        // Private mode: the cart lasts for this page only.
      }
    });
  }

  add(productId: string): void {
    this.cart.update((lines) => {
      const existing = lines.find((l) => l.productId === productId);
      return existing
        ? lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, l.quantity + 1) } : l))
        : [...lines, { productId, quantity: 1 }];
    });
  }

  setQuantity(productId: string, quantity: number): void {
    this.cart.update((lines) =>
      quantity <= 0 ? lines.filter((l) => l.productId !== productId) : lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, quantity) } : l)),
    );
  }

  clear(): void {
    this.cart.set([]);
  }

  /** Asks the store backend to create the Qasimha session. The browser sends ids, never prices. */
  createSession(customer: Customer, language: string): Promise<CheckoutSession & { orderReferenceId: string }> {
    return firstValueFrom(
      this.http.post<CheckoutSession & { orderReferenceId: string }>('/api/checkout', {
        items: this.cart(),
        customer,
        language,
      }),
    );
  }

  /** The store backend reads the order with the secret key (orders.get) — the only proof of payment. */
  confirm(orderId: string): Promise<ConfirmedOrder> {
    return firstValueFrom(this.http.get<ConfirmedOrder>(`/api/orders/${encodeURIComponent(orderId)}`));
  }
}
