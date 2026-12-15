import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { routes } from '../../../app.routes';
import { CompanyService } from '../../../services/company-service';
import { CompanyNew } from './company-new';

describe('CompanyNew', () => {
  let component: CompanyNew;
  let fixture: ComponentFixture<CompanyNew>;
  let addCompanySpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    addCompanySpy = vi.fn().mockReturnValue(of({ name: '-abc123' }));

    await TestBed.configureTestingModule({
      imports: [CompanyNew],
      providers: [
        provideHttpClient(),
        provideRouter(routes),
        {
          provide: CompanyService,
          useValue: { addCompany: addCompanySpy },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyNew);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('validates company name (required, 2..30 chars)', () => {
    const nameCtrl = component.newCompanyForm.get('name')!;

    nameCtrl.setValue('');
    expect(nameCtrl.valid).toBe(false);

    nameCtrl.setValue('A');
    expect(nameCtrl.valid).toBe(false);

    nameCtrl.setValue('AB');
    expect(nameCtrl.valid).toBe(true);

    nameCtrl.setValue('A'.repeat(30));
    expect(nameCtrl.valid).toBe(true);

    nameCtrl.setValue('A'.repeat(31));
    expect(nameCtrl.valid).toBe(false);
  });

  it('validates company code (optional, digits only)', () => {
    const ctrl = component.newCompanyForm.get('company_code')!;

    ctrl.setValue('');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('302548912');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('30254A912');
    expect(ctrl.valid).toBe(false);
  });

  it('validates VAT code (optional, digits or LT[digits])', () => {
    const ctrl = component.newCompanyForm.get('vat_code')!;

    ctrl.setValue('');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('100001234512');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('LT100001234512');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('LT');
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('LV100001234512');
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('LT123abc');
    expect(ctrl.valid).toBe(false);
  });

  it('validates email (required, valid email)', () => {
    const ctrl = component.newCompanyForm.get('email')!;

    ctrl.setValue('');
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('invalid-email');
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('test@test');
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('info@imone.lt');
    expect(ctrl.valid).toBe(true);
  });

  it('validates phone (optional, +digits format, length 10..12)', () => {
    const ctrl = component.newCompanyForm.get('phone')!;

    ctrl.setValue('');
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('+37065312345'); // 12 chars
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('+370653123'); // 10 chars
    expect(ctrl.valid).toBe(true);

    ctrl.setValue('+37065312'); // 9 chars
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('+370653123456'); // 13 chars
    expect(ctrl.valid).toBe(false);

    ctrl.setValue('8653123456'); // missing +
    expect(ctrl.valid).toBe(false);
  });

  it('logs company data to console and submits when valid', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    component.newCompanyForm.patchValue({
      name: 'UAB Pavyzdys',
      company_code: '123456789',
      vat_code: 'LT100001234512',
      address: 'Gedimino pr. 1, Vilnius',
      email: 'info@pavyzdys.lt',
      phone: '+37065312345',
    });

    component.contacts.at(0).patchValue({
      first_name: 'Jonas',
      last_name: 'Jonaitis',
      position: 'Direktorius',
      phone: '+37065312345',
    });

    expect(component.newCompanyForm.valid).toBe(true);

    component.submitForm();

    expect(logSpy).toHaveBeenCalledWith({
      name: 'UAB Pavyzdys',
      company_code: '123456789',
      vat_code: 'LT100001234512',
      address: 'Gedimino pr. 1, Vilnius',
      email: 'info@pavyzdys.lt',
      phone: '+37065312345',
      contacts: [
        {
          first_name: 'Jonas',
          last_name: 'Jonaitis',
          position: 'Direktorius',
          phone: '+37065312345',
        },
      ],
    });
    expect(addCompanySpy).toHaveBeenCalledTimes(1);

    logSpy.mockRestore();
  });
});
