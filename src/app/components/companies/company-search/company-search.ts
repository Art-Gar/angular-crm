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
  public searched = signal(false);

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
    this.searched.set(true);
    this.companyService.searchCompanies(this.searchQuery).subscribe((data) => {
      this.companies.set(data);
    });
  }
}
