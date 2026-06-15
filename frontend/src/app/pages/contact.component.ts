import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../api.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-wrapper">
      <div class="page-hero">
        <h1>Contact Us</h1>
        <p>Have a question or suggestion? We'd love to hear from you.</p>
      </div>

      <div class="contact-layout">
        <!-- Info panel -->
        <div class="contact-info">
          <h3>Get In Touch</h3>
          <div class="contact-item"><span>📧</span><div><strong>Email</strong><p>pulsepointwellnesscompany&#64;gmail.com</p></div></div>
          <div class="contact-item"><span>📞</span><div><strong>Phone</strong><p>+91 7995512345</p></div></div>
          <div class="contact-item"><span>🕐</span><div><strong>Support Hours</strong><p>Mon–Fri, 8am–6pm</p></div></div>
          <div class="contact-item"><span>📍</span><div><strong>Office</strong><p>Sarjapur, Bangalore, Karnataka, India</p></div></div>
        </div>

        <!-- Form panel -->
        <div class="contact-form-card">
          <div *ngIf="sent" class="success-msg">
            ✅ Your message has been sent! We'll respond within 1–2 business days.
          </div>
          <div *ngIf="errorMessage" class="error-banner">{{ errorMessage }}</div>
          <form *ngIf="!sent" [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label>Full Name</label>
              <input formControlName="name" placeholder="Your full name" [class.err]="touched('name')" />
              <span class="error" *ngIf="touched('name')">Name is required.</span>
            </div>
            <div class="field">
              <label>Email Address</label>
              <input formControlName="email" type="email" placeholder="you&#64;company.com" [class.err]="touched('email')" />
              <span class="error" *ngIf="touched('email')">Valid email is required.</span>
            </div>
            <div class="field">
              <label>Subject</label>
              <select formControlName="subject">
                <option value="">Select a subject…</option>
                <option>Program Enquiry</option>
                <option>Event Registration Help</option>
                <option>Technical Issue</option>
                <option>General Feedback</option>
                <option>Other</option>
              </select>
              <span class="error" *ngIf="touched('subject')">Subject is required.</span>
            </div>
            <div class="field">
              <label>Message</label>
              <textarea formControlName="message" rows="5" placeholder="Write your message…" [class.err]="touched('message')"></textarea>
              <span class="error" *ngIf="touched('message')">Message is required (min 10 characters).</span>
            </div>
            <button type="submit" class="submit-btn" [disabled]="sending">{{ sending ? 'Sending...' : 'Send Message ✉️' }}</button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper {
      min-height: 100vh;
      background: linear-gradient(160deg, #f0f4f0 0%, #e8f0e9 100%);
      padding: 2rem clamp(1rem, 4vw, 3rem) 3rem;
    }
    .page-hero {
      background: linear-gradient(135deg, #1a3a1f 0%, #2d5a35 100%);
      border-radius: 1.25rem; padding: 2.5rem 3rem; color: #fff;
      margin-bottom: 2rem; text-align: center;
      h1 { margin: 0 0 0.5rem; font-size: clamp(1.5rem, 3vw, 2.2rem); }
      p  { margin: 0; color: #a5d6a7; }
    }
    .contact-layout {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 1.5rem;
      @media (max-width: 768px) { grid-template-columns: 1fr; }
    }
    .contact-info {
      background: linear-gradient(135deg, #1a3a1f, #2d5a35);
      border-radius: 1rem; padding: 1.75rem; color: #fff;
      h3 { margin: 0 0 1.25rem; color: #c8e6c9; }
    }
    .contact-item {
      display: flex; align-items: flex-start; gap: 0.75rem; margin-bottom: 1.1rem;
      span { font-size: 1.2rem; flex-shrink: 0; margin-top: 2px; }
      strong { display: block; font-size: 0.85rem; color: #c8e6c9; }
      p { margin: 0; font-size: 0.82rem; color: #a5d6a7; }
    }
    .contact-form-card {
      background: #fff; border-radius: 1rem; padding: 2rem;
      box-shadow: 0 2px 16px rgba(0,0,0,0.07); border: 1px solid #e5e7eb;
    }
    .success-msg {
      background: #d1fae5; color: #065f46; border-radius: 0.75rem;
      padding: 1.25rem; font-weight: 500; text-align: center;
      margin-bottom: 1rem;
    }
    .error-banner {
      background: #fee2e2; color: #991b1b; border-radius: 0.75rem;
      padding: 0.9rem 1rem; margin-bottom: 1rem; font-size: 0.9rem;
    }
    .field { margin-bottom: 1.1rem;
      label { display: block; font-size: 0.85rem; font-weight: 600; color: #374151; margin-bottom: 0.35rem; }
      input, select, textarea {
        width: 100%; padding: 0.65rem 0.9rem; border: 1.5px solid #e5e7eb;
        border-radius: 0.6rem; font-size: 0.9rem; outline: none; box-sizing: border-box;
        transition: border-color 0.2s; font-family: inherit;
        &:focus { border-color: #2d5a35; box-shadow: 0 0 0 3px rgba(45,90,53,0.1); }
        &.err { border-color: #ef4444; }
      }
      textarea { resize: vertical; }
    }
    .error { font-size: 0.78rem; color: #ef4444; margin-top: 0.25rem; display: block; }
    .submit-btn {
      width: 100%; padding: 0.75rem;
      background: linear-gradient(135deg, #1a3a1f, #2d5a35);
      color: #fff; border: none; border-radius: 0.7rem; font-size: 0.95rem;
      font-weight: 600; cursor: pointer; transition: opacity 0.2s;
      &:hover { opacity: 0.9; }
      &:disabled { opacity: 0.7; cursor: wait; }
    }
  `]
})
export class ContactComponent {
  form: any;
  sent = false;
  sending = false;
  errorMessage = '';

  constructor(private readonly fb: FormBuilder, private readonly api: ApiService) {
    this.form = this.fb.group({
      name:    ['', Validators.required],
      email:   ['', [Validators.required, Validators.email]],
      subject: ['', Validators.required],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  touched(field: string): boolean {
    const c = this.form.get(field);
    return c?.invalid && c?.touched;
  }

  submit(): void {
    this.errorMessage = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.sending = true;
    const payload = this.form.getRawValue() as { name: string; email: string; subject: string; message: string };
    this.api.sendContactMessage(payload).subscribe({
      next: (res) => {
        this.sent = res.message_sent;
        this.sending = false;
      },
      error: () => {
        this.sending = false;
        this.errorMessage = 'Your message could not be sent right now. Please try again later.';
      }
    });
  }
}
