import { Component, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-navigation',
  imports: [RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation implements OnDestroy {
  public isLoggedIn = signal(false);
  public userEmail = signal('');
  public quickSearch = '';
  private loginSub: Subscription;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {
    this.syncAuthState();
    this.loginSub = auth.onLoginEvent.subscribe(() => {
      this.syncAuthState();
    });
  }

  private syncAuthState(): void {
    this.isLoggedIn.set(this.auth.isLoggedIn());
    this.userEmail.set(this.auth.userEmail);
  }

  public onSearch(): void {
    this.router.navigate(['/companies/search'], {
      queryParams: { q: this.quickSearch },
    });
  }

  public onLogout(): void {
    this.auth.logOut();
  }

  ngOnDestroy(): void {
    this.loginSub.unsubscribe();
  }
}
