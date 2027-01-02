import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [

  // Autenticación
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/auth/register/register').then(m => m.Register)
  },

  // Tienda
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/store-layout/store-layout').then(m => m.StoreLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home').then(m => m.Home)
      }
    ]
  },

  // Administración
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] },
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/admin/users/users').then(m => m.Users)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/admin/products/products').then(m => m.Products)
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/admin/categories/categories').then(m => m.Categories)
      },
      {
        path: 'brands',
        loadComponent: () =>
          import('./pages/admin/brands/brands').then(m => m.Brands)
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('./pages/admin/inventory/inventory').then(m => m.Inventory)
      }
    ]
  },

  // Ruta no encontrada
  {
    path: '**',
    redirectTo: ''
  }

];
