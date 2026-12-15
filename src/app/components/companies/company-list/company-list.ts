import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Company } from '../../../models/company';
import { EmptyValuePipe } from '../../../pipes/empty-value-pipe';
import { AuthService } from '../../../services/auth-service';
import { CompanyService } from '../../../services/company-service';

@Component({
  selector: 'app-company-list',
  imports: [CommonModule, FormsModule, RouterLink, EmptyValuePipe],
  templateUrl: './company-list.html',
  styleUrl: './company-list.css',
})
export class CompanyList {
  public companies = signal<Company[]>([]);
  private companiesList: Company[] = [];
  public filterName = '';
  public filterCode = '';
  public filterEmail = '';

  constructor(
    private companyService: CompanyService,
    private authService: AuthService,
    private router: Router
  ) {
    if (!authService.isLoggedIn()) {
      router.navigate(['/login']);
      return;
    }
    this.loadData();
  }

  private loadData(): void {
    this.companyService.loadCompanies().subscribe((data) => {
      this.companiesList = data;
      this.filter();
    });
  }

  public filter(): void {
    const nameQuery = this.filterName.trim().toLowerCase();
    const codeQuery = this.filterCode.trim().toLowerCase();
    const emailQuery = this.filterEmail.trim().toLowerCase();

    this.companies.set(
      this.companiesList.filter((company) => {
        if (nameQuery !== '' && !company.name.toLowerCase().includes(nameQuery)) {
          return false;
        }
        if (
          codeQuery !== '' &&
          !(company.company_code ?? '').toLowerCase().includes(codeQuery)
        ) {
          return false;
        }
        if (emailQuery !== '' && !company.email.toLowerCase().includes(emailQuery)) {
          return false;
        }
        return true;
      })
    );
  }

  public deleteCompany(id: string | null | undefined): void {
    if (!id) {
      return;
    }
    this.companyService.deleteCompany(id).subscribe(() => {
      this.loadData();
    });
  }
}
