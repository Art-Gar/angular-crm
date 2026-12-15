import { Routes } from '@angular/router';
import { CompanyEdit } from './components/companies/company-edit/company-edit';
import { CompanyList } from './components/companies/company-list/company-list';
import { CompanyNew } from './components/companies/company-new/company-new';
import { CompanySearch } from './components/companies/company-search/company-search';
import { Login } from './components/login/login';

export const routes: Routes = [
  { path: '', redirectTo: 'companies', pathMatch: 'full' },
  { path: 'companies', component: CompanyList },
  { path: 'companies/new', component: CompanyNew },
  { path: 'companies/edit/:id', component: CompanyEdit },
  { path: 'companies/search', component: CompanySearch },
  { path: 'login', component: Login },
];
