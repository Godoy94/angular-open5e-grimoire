import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Open5e Grimoire — Grimório e bestiário de RPG',
    loadComponent: () => import('./pages/grimoire-page/grimoire-page').then((m) => m.GrimoirePageComponent),
  },
  {
    path: 'grimorio',
    title: 'Meu grimório — Open5e Grimoire',
    loadComponent: () => import('./pages/saved-page/saved-page').then((m) => m.SavedPageComponent),
  },
  { path: '**', redirectTo: '' },
];
