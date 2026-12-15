export interface Contact {
  first_name: string;
  last_name: string;
  position: string;
  phone: string;
}

export interface Company {
  id?: string | null;
  name: string;
  company_code?: string;
  vat_code?: string;
  address?: string;
  email: string;
  phone?: string;
  contacts: Contact[];
}
