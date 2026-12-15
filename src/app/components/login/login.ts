import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  public isLogin = true;
  public email = '';
  public password = '';
  public loading = signal(false);
  public errorMsg = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  public toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.errorMsg.set(null);
  }

  public onLogin(): void {
    this.errorMsg.set(null);

    const trimmedEmail = (this.email ?? '').trim();
    const trimmedPassword = (this.password ?? '').trim();

    if (!trimmedEmail || !trimmedPassword) {
      this.errorMsg.set('Įveskite el. pašto adresą ir slaptažodį');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      this.errorMsg.set('Įvestas neteisingas el. pašto adresas');
      return;
    }

    if (!this.isLogin && trimmedPassword.length < 6) {
      this.errorMsg.set('Slaptažodis turi būti bent 6 simbolių ilgio');
      return;
    }

    const resp = () => {
      this.loading.set(false);
      this.router.navigate(['/companies']);
    };

    const error = (err: any) => {
      this.loading.set(false);
      if (err?.status === 0) {
        this.errorMsg.set(
          'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.'
        );
        return;
      }

      const msgId: string = err?.error?.error?.message ?? '';
      if (
        msgId === 'INVALID_LOGIN_CREDENTIALS' ||
        msgId === 'EMAIL_NOT_FOUND' ||
        msgId === 'INVALID_PASSWORD'
      ) {
        this.errorMsg.set('Neteisingas el. pašto adresas arba slaptažodis');
      } else if (msgId === 'INVALID_EMAIL' || msgId === 'MISSING_EMAIL') {
        this.errorMsg.set('Įvestas neteisingas el. pašto adresas');
      } else if (msgId === 'MISSING_PASSWORD') {
        this.errorMsg.set('Įveskite slaptažodį');
      } else if (msgId === 'EMAIL_EXISTS') {
        this.errorMsg.set('Paskyra su šiuo el. pašto adresu jau egzistuoja');
      } else if (msgId.startsWith('WEAK_PASSWORD')) {
        this.errorMsg.set('Slaptažodis turi būti bent 6 simbolių ilgio');
      } else if (msgId === 'USER_DISABLED') {
        this.errorMsg.set('Ši vartotojo paskyra yra užblokuota');
      } else if (msgId.startsWith('TOO_MANY_ATTEMPTS_TRY_LATER')) {
        this.errorMsg.set('Per daug nesėkmingų bandymų. Pabandykite vėliau.');
      } else {
        this.errorMsg.set('Įvyko prisijungimo klaida. Bandykite dar kartą.');
      }
    };

    this.loading.set(true);
    if (this.isLogin) {
      this.authService.login(trimmedEmail, trimmedPassword).subscribe({
        next: resp,
        error: error,
      });
    } else {
      this.authService.register(trimmedEmail, trimmedPassword).subscribe({
        next: resp,
        error: error,
      });
    }
  }
}
