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
      this.router.navigate(['/']);
    };

    const error = (err: any) => {
      const msgId: string = err?.error?.error?.message ?? '';
      if (msgId === 'INVALID_LOGIN_CREDENTIALS') {
        this.errorMsg.set('Neteisingas el. pašto adresas arba slaptažodis');
      } else if (msgId === 'INVALID_EMAIL' || msgId === 'MISSING_EMAIL') {
        this.errorMsg.set('Įvestas neteisingas el. pašto adresas');
      } else if (msgId === 'MISSING_PASSWORD') {
        this.errorMsg.set('Įveskite slaptažodį');
      } else if (msgId === 'EMAIL_EXISTS') {
        this.errorMsg.set('Paskyra su šiuo el. pašto adresu jau egzistuoja');
      } else if (msgId.startsWith('WEAK_PASSWORD')) {
        this.errorMsg.set('Slaptažodis turi būti bent 6 simbolių ilgio');
      } else {
        this.errorMsg.set('Įvyko klaida. Bandykite dar kartą.');
      }
    };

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
