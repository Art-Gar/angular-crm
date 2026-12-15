import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Company } from '../../../models/company';
import { EmptyValuePipe } from '../../../pipes/empty-value-pipe';
import { AuthService } from '../../../services/auth-service';
import { CompanyService } from '../../../services/company-service';

@Component({
  selector: 'app-company-search',
  imports: [CommonModule, FormsModule, RouterLink, EmptyValuePipe],
  templateUrl: './company-search.html',
  styleUrl: './company-search.css',
})
export class CompanySearch {
  public companies = signal<Company[]>([]);
  public searchQuery = '';
  public loading = signal(false);
  public searched = signal(false);
  public errorMsg = signal<string | null>(null);

  constructor(
    private companyService: CompanyService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    if (!authService.isLoggedIn()) {
      router.navigate(['/login']);
      return;
    }

    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('q');
      if (q !== null) {
        this.searchQuery = q;
        this.search();
      }
    });
  }

  public search(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    this.companyService.searchCompanies(this.searchQuery).subscribe({
      next: (data) => {
        this.companies.set(data);
        this.loading.set(false);
        this.searched.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.searched.set(false);
        if (err?.status === 0) {
          this.errorMsg.set('Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.');
        } else {
          this.errorMsg.set('Nepavyko atlikti paieškos duomenų bazėje.');
        }
      },
    });
  }
}
