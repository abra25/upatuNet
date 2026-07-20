import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  // Public
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./public/home/home').then(m => m.Home),
  },
  { 
    path: 'home',
    loadComponent: () => import('./public/home/home').then(m => m.Home) 
  },
  { 
    path: 'login', 
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login) 
  },
  { 
    path: 'register', 
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register) 
  },
  { 
    path: 'forgot', loadComponent: () => import('./features/auth/fogort-password/fogort-password').then(m => m.FogortPassword) 
  },

  // Protected: groups
  {
    path: 'groups',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/groups/groups-list/groups-list').then(m => m.GroupsList),
  },
  {
    path: 'groups/:groupId',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/groups/groups-details/groups-details').then(m => m.GroupsDetails),
  },

  // ✅ SUPER ADMIN panel (layout + children)
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['SUPER_ADMIN'])],
    loadComponent: () =>
      import('./features/panels/admin/admin-panel/admin-panel').then(m => m.AdminPanel),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/panels/admin/dashboard/dashboard').then(m => m.Dashboard),
      }, {
        path: 'users',
        loadComponent: () =>
          import('./features/panels/admin/users/users').then(m => m.Users),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/panels/admin/payments/payments').then(m => m.Payments),
      }, {
        path: 'groups',
        loadComponent: () =>
          import('./features/panels/admin/groups/groups').then(m => m.Groups),
      },
       {
        path: 'settings',
        loadComponent: () =>
          import('./features/panels/admin/settings/settings').then(m => m.Settings),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // Other role panels (kwa sasa basic)
  {
    path: 'owner',
    canActivate: [authGuard, roleGuard(['GROUP_OWNER'])],
    loadComponent: () =>
      import('./features/panels/owner/owner-panel/owner-panel').then(m => m.OwnerPanel),
      children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/panels/owner/dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('./features/panels/owner/billing/billing').then(m => m.Billing),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('./features/panels/owner/members/members').then(m => m.Members),
      },
      {
        path: 'cycle',
        loadComponent: () =>
          import('./features/panels/owner/cycle/cycle').then(m => m.Cycle),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/panels/owner/settings/settings').then(m => m.Settings),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ]
  },
  {
    path: 'treasurer',
    canActivate: [authGuard, roleGuard(['TREASURER'])],
    loadComponent: () =>
      import('./features/panels/treasurer/treasurer-panel/treasurer-panel').then(m => m.TreasurerPanel),
  },
  {
    path: 'member',
    canActivate: [authGuard, roleGuard(['MEMBER'])],
    loadComponent: () =>
      import('./features/panels/member/member-panel/member-panel').then(m => m.MemberPanel),
  },
  // Fallback
  { path: '**', redirectTo: '' },
];
