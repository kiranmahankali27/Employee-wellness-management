import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <div class="brand-panel">
        <span class="brand-leaf">🛡️</span>
        <h1>PulsePoint Wellness</h1>
        <p>Admin Portal — Manage employees and wellness events.</p>
      </div>

      <form class="auth-card" [formGroup]="form" (ngSubmit)="login()" novalidate>
        <h2>Admin Login</h2>
        <p class="subtitle">Sign in with your administrator credentials.</p>

        <label for="email">Admin Email</label>
        <input id="email" type="email" formControlName="email" placeholder="admin@company.com" />
        <small *ngIf="form.controls.email.touched && form.controls.email.invalid">Valid email is required.</small>

        <label for="password">Password</label>
        <input id="password" type="password" formControlName="password" placeholder="Enter admin password" />
        <small *ngIf="form.controls.password.touched && form.controls.password.invalid">Password must be at least 8 characters.</small>

        <button type="submit">Sign In as Admin</button>

        <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
        <p class="switch">Employee? <a routerLink="/login">Go to Employee Login</a></p>
      </form>
    </section>
  `,
  styles: [`
    :host {
      --sand: #f3efe6;
      --ink: #1f2937;
      display: block;
    }

    .auth-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: linear-gradient(135deg, rgba(26, 58, 31, 0.92), rgba(45, 90, 53, 0.85)),
        radial-gradient(circle at 20% 20%, #ffffff44 0%, transparent 50%),
        #1a3a1f;
    }

    .brand-panel {
      color: #fff;
      display: grid;
      place-content: center;
      padding: 3rem;
    }

    .brand-leaf {
      display: inline-grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      border-radius: 999px;
      background: #ffffff22;
      font-size: 1.6rem;
      margin-bottom: 0.8rem;
    }

    .brand-panel h1 {
      font: 800 3rem/1.1 'Trebuchet MS', 'Segoe UI', sans-serif;
      margin: 0;
    }

    .brand-panel p {
      margin-top: 0.6rem;
      color: #a7f3d0;
    }

    .auth-card {
      align-self: center;
      justify-self: center;
      width: min(90%, 28rem);
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      padding: 2rem;
      border-radius: 1rem;
      background: var(--sand);
      box-shadow: 0 20px 55px #00000033;
    }

    h2 { margin: 0; color: var(--ink); }

    .subtitle {
      margin: 0 0 0.8rem;
      color: #425466;
    }

    label {
      color: var(--ink);
      font-weight: 600;
    }

    input {
      border: 1px solid #ced4da;
      border-radius: 0.65rem;
      padding: 0.75rem;
      transition: border-color 0.2s;
    }

    input:focus {
      outline: none;
      border-color: #1a3a1f;
      box-shadow: 0 0 0 3px #1a3a1f22;
    }

    button[type="submit"] {
      margin-top: 0.4rem;
      padding: 0.8rem;
      border: none;
      border-radius: 0.65rem;
      background: linear-gradient(135deg, #1a3a1f, #2d5a35);
      color: #fff;
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
      transition: opacity 0.2s;
    }

    button[type="submit"]:hover { opacity: 0.88; }

    .error {
      color: #b91c1c;
      font-size: 0.85rem;
      margin: 0;
    }

    small {
      color: #b91c1c;
      font-size: 0.78rem;
    }

    .switch {
      text-align: center;
      font-size: 0.85rem;
      color: #6b7280;
      margin: 0.25rem 0 0;
    }

    .switch a {
      color: #1a3a1f;
      font-weight: 600;
      text-decoration: none;
    }

    @media (max-width: 640px) {
      .auth-shell { grid-template-columns: 1fr; }
      .brand-panel { display: none; }
    }
  `]
})
export class AdminLoginComponent {
  errorMessage = '';
  form: any;

  constructor(
    private readonly fb: FormBuilder,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  login(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue() as { email: string; password: string };
    this.api.login({ email, password }).subscribe({
      next: (res) => {
        if (res.role !== 'admin') {
          this.errorMessage = 'Access denied. This portal is for admins only.';
          return;
        }
        this.auth.setUser(res.name, email, res.token, res.role);
        this.router.navigate(['/admin']);
      },
      error: () => {
        this.errorMessage = 'Invalid admin credentials. Please try again.';
      }
    });
  }
}
