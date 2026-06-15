import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <form class="auth-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h2>Forgot Password</h2>
        <p class="subtitle">Enter your email and we will send a reset link.</p>

        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" placeholder="you@company.com" />
        <small *ngIf="form.controls.email.touched && form.controls.email.invalid">Valid email is required.</small>

        <button type="submit">Send Reset Link</button>
        <p class="message" *ngIf="message">{{ message }}</p>
        <p class="dev-link" *ngIf="devResetLink">
          Dev reset link: <a [href]="devResetLink">Open reset page</a>
        </p>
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

    .dev-link {
      margin: 0;
      color: #7c2d12;
      font-size: 0.9rem;
      word-break: break-all;

      a {
        color: #9a3412;
        font-weight: 700;
      }
    }

    .switch a { color: #115e59; font-weight: 600; }
  `]
})
export class ForgotPasswordComponent {
  message = '';
  devResetLink = '';
  form: any;

  constructor(private readonly fb: FormBuilder, private readonly api: ApiService) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  submit(): void {
    this.message = '';
    this.devResetLink = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.controls.email.value as string;
    this.api.forgotPassword(email).subscribe({
      next: (res) => {
        this.message = res.email_sent
          ? 'Reset link sent to your email. Please check inbox/spam.'
          : 'Email could not be delivered right now. Contact admin or use dev reset link if provided.';
        this.devResetLink = res.reset_link ?? '';
      },
      error: () => {
        this.message = 'Unable to process request right now.';
      }
    });
  }
}
