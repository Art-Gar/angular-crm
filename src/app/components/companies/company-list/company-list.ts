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
  public loading = signal(false);
  public loaded = signal(false);
  public errorMsg = signal<string | null>(null);
  public successMsg = signal<string | null>(null);

  private companiesList: Company[] = [];
  public filterName = '';
  public filterCode = '';
  public filterEmail = '';

  constructor(
    private companyService: CompanyService,
    private authService: AuthService,
    private router: Router
  ) {
    const navState = history.state as { successMsg?: string } | null;
    if (navState?.successMsg) {
      this.successMsg.set(navState.successMsg);
    }

    if (!authService.isLoggedIn()) {
      router.navigate(['/login']);
      return;
    }
    this.loadData();
  }

  public loadData(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    this.companyService.loadCompanies().subscribe({
      next: (data) => {
        this.companiesList = data;
        this.filter();
        this.loading.set(false);
        this.loaded.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.loaded.set(false);
        if (err?.status === 0) {
          this.errorMsg.set('Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.');
        } else {
          this.errorMsg.set('Nepavyko užkrauti įmonių duomenų iš duomenų bazės.');
        }
      },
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
    this.errorMsg.set(null);
    this.successMsg.set(null);

    this.companyService.deleteCompany(id).subscribe({
      next: () => {
        this.successMsg.set('Įmonė sėkmingai ištrinta iš duomenų bazės.');
        this.loadData();
      },
      error: (err) => {
        if (err?.status === 0) {
          this.errorMsg.set('Nepavyko prisijungti prie duomenų bazės. Įrašas nebuvo ištrintas.');
        } else {
          this.errorMsg.set('Nepavyko ištrinti įmonės iš duomenų bazės.');
        }
      },
    });
  }
}
