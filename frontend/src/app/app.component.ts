import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './navbar/navbar.component';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent, RouterLink],
  template: `
    <app-navbar *ngIf="showNav"></app-navbar>
    <div [style.paddingTop]="showNav ? '68px' : '0'">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent implements OnInit {
  showNav = false;

  constructor(
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
    private readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    // Check current URL immediately (handles direct URL load / page refresh)
    this.updateNav(this.router.url);
    // Subscribe to future navigations
    this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd) {
        this.updateNav(e.urlAfterRedirects ?? e.url);
      }
    });
  }

  private updateNav(url: string): void {
    const publicRoute = !!url && !url.includes('/login') && !url.includes('/register');
    this.showNav = publicRoute && this.auth.isEmployee();
    this.cdr.detectChanges();
  }
}

