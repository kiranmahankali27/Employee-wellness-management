import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../api.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <form class="auth-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h2>Reset Password</h2>
        <p class="subtitle">Create a new password for your account.</p>

        <label for="password">New Password</label>
        <input id="password" type="password" formControlName="password" placeholder="New password" />
        <small *ngIf="form.controls.password.touched && form.controls.password.invalid">Password must be at least 8 characters.</small>

        <label for="confirmPassword">Confirm Password</label>
        <input id="confirmPassword" type="password" formControlName="confirmPassword" placeholder="Confirm password" />
        <small *ngIf="passwordsMismatch">Passwords do not match.</small>

        <button type="submit">Update Password</button>
        <p class="message" *ngIf="message">{{ message }}</p>
        <p class="switch"><a routerLink="/login">Back to Login</a></p>
      </form>
    </section>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: linear-gradient(145deg, #0f766ecc, #1a2d3acc), #ddebe7;
    }

    .auth-card {
      width: min(100%, 30rem);
      display: grid;
      gap: 0.55rem;
      padding: 2rem;
      border-radius: 1rem;
      background: #f8f7f4;
      box-shadow: 0 18px 44px #0f172a25;
    }

    h2 { margin: 0; }

    .subtitle { margin: 0 0 0.5rem; color: #334155; }

    label { margin-top: 0.4rem; font-weight: 600; color: #213547; }

    input {
      border: 1px solid #cbd5e1;
      border-radius: 0.6rem;
      padding: 0.75rem;
    }

    input:focus {
      outline: none;
      border-color: #0f766e;
      box-shadow: 0 0 0 3px #14b8a633;
    }

    button {
      margin-top: 0.8rem;
      border: none;
      border-radius: 0.7rem;
      padding: 0.85rem;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(90deg, #0f766e, #1d4ed8);
      cursor: pointer;
    }

    small { min-height: 1rem; color: #be123c; }

    .message { color: #0f5132; min-height: 1rem; margin: 0.4rem 0 0; }

    .switch a { color: #115e59; font-weight: 600; }
  `]
})
export class ResetPasswordComponent implements OnInit {
  message = '';
  token = '';
  form: any;

  constructor(
    private readonly fb: FormBuilder,
    private readonly api: ApiService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  get passwordsMismatch(): boolean {
    const { password, confirmPassword } = this.form.getRawValue();
    return !!confirmPassword && password !== confirmPassword;
  }

  submit(): void {
    this.message = '';
    if (!this.token) {
      this.message = 'Reset token is missing.';
      return;
    }

    if (this.form.invalid || this.passwordsMismatch) {
      this.form.markAllAsTouched();
      return;
    }

    const password = this.form.controls.password.value as string;
    this.api.resetPassword(this.token, password).subscribe({
      next: (res) => {
        this.message = res.message + ' Redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.message = err?.error?.message ?? 'Unable to reset password.';
      }
    });
  }
}
