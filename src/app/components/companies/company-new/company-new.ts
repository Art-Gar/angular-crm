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
import { RouterLink } from '@angular/router';
import { Company, Contact } from '../../../models/company';
import { CompanyService } from '../../../services/company-service';

@Component({
  selector: 'app-company-new',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './company-new.html',
  styleUrl: './company-new.css',
})
export class CompanyNew {
  private readonly companyService = inject(CompanyService);

  public newCompanyForm: FormGroup;
  public saving = signal(false);
  public submitError = signal<string | null>(null);
  public submitSuccess = signal<string | null>(null);

  constructor() {
    this.newCompanyForm = new FormGroup({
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
      contacts: new FormArray([this.createContactGroup()]),
    });
  }

  get contacts(): FormArray {
    return this.newCompanyForm.get('contacts') as FormArray;
  }

  private createContactGroup(): FormGroup {
    return new FormGroup({
      first_name: new FormControl(''),
      last_name: new FormControl(''),
      position: new FormControl(''),
      phone: new FormControl('', [this.validatePhone]),
    });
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
    const control = this.newCompanyForm.get(controlName);
    return !!control && !control.valid && control.touched;
  }

  public isContactFieldInvalid(index: number, fieldName: string): boolean {
    const control = this.contacts.at(index)?.get(fieldName);
    return !!control && !control.valid && control.touched;
  }

  public submitForm(): void {
    this.submitError.set(null);
    this.submitSuccess.set(null);

    if (this.newCompanyForm.invalid) {
      this.newCompanyForm.markAllAsTouched();
      this.submitError.set('Patikrinkite pažymėtus laukus ir ištaisykite klaidas.');
      return;
    }

    const raw = this.newCompanyForm.value;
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

    console.log(company);

    this.saving.set(true);
    this.companyService.addCompany(company).subscribe({
      next: () => {
        this.saving.set(false);
        this.submitSuccess.set('Įmonės duomenys sėkmingai išsaugoti duomenų bazėje!');
        this.newCompanyForm.reset();
        this.contacts.clear();
        this.contacts.push(this.createContactGroup());
      },
      error: (err) => {
        this.saving.set(false);
        this.submitSuccess.set('Duomenys atvaizduoti konsolėje.');
        if (err?.status === 0) {
          this.submitError.set(
            'Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį.'
          );
        } else {
          this.submitError.set(
            'Nepavyko išsaugoti duomenų serveryje (patikrinkite, ar esate prisijungę).'
          );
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
