import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Company } from '../models/company';

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
  private readonly http = inject(HttpClient);
  private readonly apiURL = `${environment.firebaseDbUrl}/companies`;

  public loadCompanies(): Observable<Company[]> {
    return this.http.get<{ [id: string]: Company } | null>(this.apiURL + '.json').pipe(
      map((data) => {
        const result: Company[] = [];
        if (!data) {
          return result;
        }
        for (const id in data) {
          result.push({
            id,
            name: data[id].name,
            company_code: data[id].company_code ?? '',
            vat_code: data[id].vat_code ?? '',
            address: data[id].address ?? '',
            email: data[id].email,
            phone: data[id].phone ?? '',
            contacts: data[id].contacts ?? [],
          });
        }
        return result;
      })
    );
  }

  public getCompany(id: string): Observable<Company | null> {
    return this.http.get<Company | null>(`${this.apiURL}/${id}.json`).pipe(
      map((data) => {
        if (!data) {
          return null;
        }
        return {
          id,
          name: data.name,
          company_code: data.company_code ?? '',
          vat_code: data.vat_code ?? '',
          address: data.address ?? '',
          email: data.email,
          phone: data.phone ?? '',
          contacts: data.contacts ?? [],
        };
      })
    );
  }

  public addCompany(company: Company) {
    return this.http.post(this.apiURL + '.json', company);
  }

  public updateCompany(id: string, company: Company) {
    return this.http.put(`${this.apiURL}/${id}.json`, company);
  }

  public deleteCompany(id: string) {
    return this.http.delete(`${this.apiURL}/${id}.json`);
  }

  public getErrorMessage(err: any, fallback: string): string {
    if (err?.status === 0) {
      return 'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.';
    }
    if (err?.status === 401) {
      return 'Trūksta teisių arba baigėsi prisijungimo sesija. Prisijunkite iš naujo.';
    }
    if (err?.status === 403) {
      return 'Trūksta teisių atlikti šį veiksmą duomenų bazėje.';
    }
    return fallback;
  }

  public searchCompanies(query: string): Observable<Company[]> {
    const normalized = query.trim().toLowerCase();
    return this.loadCompanies().pipe(
      map((companies) => {
        if (!normalized) {
          return companies;
        }
        return companies.filter((company) => {
          const matchesCompany =
            company.name.toLowerCase().includes(normalized) ||
            (company.company_code ?? '').toLowerCase().includes(normalized) ||
            (company.vat_code ?? '').toLowerCase().includes(normalized) ||
            (company.address ?? '').toLowerCase().includes(normalized) ||
            company.email.toLowerCase().includes(normalized) ||
            (company.phone ?? '').toLowerCase().includes(normalized);

          const matchesContact = (company.contacts ?? []).some(
            (contact) =>
              (contact.first_name ?? '').toLowerCase().includes(normalized) ||
              (contact.last_name ?? '').toLowerCase().includes(normalized) ||
              (contact.position ?? '').toLowerCase().includes(normalized) ||
              (contact.phone ?? '').toLowerCase().includes(normalized)
          );

          return matchesCompany || matchesContact;
        });
      })
    );
  }
}
