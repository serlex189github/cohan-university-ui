import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'persons',
    loadComponent: () =>
      import('./person/person-list/person-list')
        .then(c => c.PersonListComponent)
  },
  {
    path: 'persons/new',
    loadComponent: () =>
      import('./person/person-form/person-form')
        .then(c => c.PersonForm)
  },
  {
    path: 'persons/:id/edit',
    loadComponent: () =>
      import('./person/person-form/person-form')
        .then(c => c.PersonForm)
  },
  { path: '', redirectTo: 'persons', pathMatch: 'full' }
];
