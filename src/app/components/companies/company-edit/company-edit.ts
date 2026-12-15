import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Company, Contact } from '../../../models/company';
import { AuthService } from '../../../services/auth-service';
import { CompanyService } from '../../../services/company-service';

@Component({
  selector: 'app-company-edit',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './company-edit.html',
  styleUrl: './company-edit.css',
})
export class CompanyEdit {
  private readonly companyService = inject(CompanyService);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  public editCompanyForm: FormGroup;
  public loading = signal(true);
  public saving = signal(false);
  public notFound = signal(false);
  public submitError = signal<string | null>(null);
  private companyId: string | null = null;

  constructor() {
    this.editCompanyForm = new FormGroup({
      name: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(30),
      ]),
      company_code: new FormControl('', [this.validateCompanyCode]),
      vat_code: new FormControl('', [this.validateVatCode]),
      address: new FormControl(''),
      email: new FormControl('', [Validators.required, Validators.email, this.validateEmail]),
      phone: new FormControl('', [this.validatePhone]),
      contacts: new FormArray([]),
    });

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.companyId = this.route.snapshot.paramMap.get('id');
    if (!this.companyId) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.companyService.getCompany(this.companyId).subscribe({
      next: (company) => {
        this.loading.set(false);
        if (!company) {
          this.notFound.set(true);
          return;
        }
        this.populateForm(company);
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 0) {
          this.submitError.set('Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.');
        } else {
          this.submitError.set('Nepavyko užkrauti įmonės duomenų iš duomenų bazės.');
        }
      },
    });
  }

  get contacts(): FormArray {
    return this.editCompanyForm.get('contacts') as FormArray;
  }

  private createContactGroup(contact?: Contact): FormGroup {
    return new FormGroup({
      first_name: new FormControl(contact?.first_name ?? ''),
      last_name: new FormControl(contact?.last_name ?? ''),
      position: new FormControl(contact?.position ?? ''),
      phone: new FormControl(contact?.phone ?? '', [this.validatePhone]),
    });
  }

  private populateForm(company: Company): void {
    this.editCompanyForm.patchValue({
      name: company.name ?? '',
      company_code: company.company_code ?? '',
      vat_code: company.vat_code ?? '',
      address: company.address ?? '',
      email: company.email ?? '',
      phone: company.phone ?? '',
    });

    this.contacts.clear();
    if (company.contacts && company.contacts.length > 0) {
      for (const contact of company.contacts) {
        this.contacts.push(this.createContactGroup(contact));
      }
    } else {
      this.contacts.push(this.createContactGroup());
    }
  }

  public addContact(): void {
    this.contacts.push(this.createContactGroup());
  }

  public removeContact(index?: number): void {
    if (this.contacts.length === 0) {
      return;
    }
    if (index !== undefined) {
      this.contacts.removeAt(index);
    } else {
      this.contacts.removeAt(this.contacts.length - 1);
    }
  }

  public isInvalid(controlName: string): boolean {
    const control = this.editCompanyForm.get(controlName);
    return !!control && !control.valid && control.touched;
  }

  public isContactFieldInvalid(index: number, fieldName: string): boolean {
    const control = this.contacts.at(index)?.get(fieldName);
    return !!control && !control.valid && control.touched;
  }

  public submitForm(): void {
    this.submitError.set(null);

    if (this.editCompanyForm.invalid) {
      this.editCompanyForm.markAllAsTouched();
      this.submitError.set('Patikrinkite pažymėtus laukus ir ištaisykite klaidas.');
      return;
    }

    if (!this.companyId) {
      return;
    }

    const raw = this.editCompanyForm.value;
    const filteredContacts: Contact[] = (raw.contacts ?? []).filter(
      (c: Contact) =>
        (c.first_name ?? '').trim() !== '' ||
        (c.last_name ?? '').trim() !== '' ||
        (c.position ?? '').trim() !== '' ||
        (c.phone ?? '').trim() !== ''
    );

    const company: Company = {
      name: (raw.name ?? '').trim(),
      company_code: (raw.company_code ?? '').trim(),
      vat_code: (raw.vat_code ?? '').trim(),
      address: (raw.address ?? '').trim(),
      email: (raw.email ?? '').trim(),
      phone: (raw.phone ?? '').trim(),
      contacts: filteredContacts,
    };

    this.saving.set(true);
    this.companyService.updateCompany(this.companyId, company).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/companies'], {
          state: { successMsg: 'Įmonės duomenys sėkmingai atnaujinti!' },
        });
      },
      error: (err) => {
        this.saving.set(false);
        if (err?.status === 0) {
          this.submitError.set('Nepavyko prisijungti prie duomenų bazės. Pakeitimai neišsaugoti.');
        } else {
          this.submitError.set('Nepavyko išsaugoti pakeitimų duomenų bazėje.');
        }
      },
    });
  }

  private validateCompanyCode(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (/^[0-9]+$/.test(value)) {
      return null;
    }
    return { companyCode: 'Įmonės kodas turi būti sudarytas tik iš skaičių' };
  }

  private validateVatCode(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (/^(LT)?[0-9]+$/.test(value)) {
      return null;
    }
    return {
      vatCode: 'PVM registracijos kodas turi būti sudarytas iš skaičių arba LT ir skaičių',
    };
  }

  private validateEmail(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return null;
    }
    return { invalidEmail: 'Neteisingas el. pašto adreso formatas' };
  }

  private validatePhone(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (/^\+[0-9]{9,11}$/.test(value)) {
      return null;
    }
    return {
      phone: 'Telefono numeris turi būti formato +37065312345 (ilgis nuo 10 iki 12 simbolių)',
    };
  }
}
