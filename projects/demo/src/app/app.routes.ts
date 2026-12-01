import { Routes } from '@angular/router';
import { qasimhaReturnResolver } from '@qasimha/angular-sdk';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/products.page').then((m) => m.ProductsPage) },
  { path: 'product/:id', loadComponent: () => import('./pages/product.page').then((m) => m.ProductPage) },
  { path: 'cart', loadComponent: () => import('./pages/cart.page').then((m) => m.CartPage) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage) },
  {
    path: 'checkout/return',
    loadComponent: () => import('./pages/return.page').then((m) => m.ReturnPage),
    resolve: { qasimha: qasimhaReturnResolver },
  },
  { path: 'integration', loadComponent: () => import('./pages/integration.page').then((m) => m.IntegrationPage) },
  { path: '**', redirectTo: '' },
];
