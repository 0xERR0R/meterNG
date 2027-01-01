import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'readings', pathMatch: 'full' },
  { path: 'meters', loadComponent: () => import('./pages/meters/meters.page').then(m => m.MetersPage) },
  { path: 'readings', loadComponent: () => import('./pages/readings/readings.page').then(m => m.ReadingsPage) },
  { path: 'record', loadComponent: () => import('./pages/record/record.page').then(m => m.RecordPage) },
  { path: 'chart', loadComponent: () => import('./pages/chart/chart.page').then(m => m.ChartPage) },
  { path: 'admin', loadComponent: () => import('./pages/admin/admin.page').then(m => m.AdminPage) },
];
