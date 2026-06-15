import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService, Program } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-wrapper">
      <div class="page-hero">
        <h1>Request & Enroll</h1>
        <p>Browse programs and submit custom wellness requests.</p>
      </div>

      <div class="request-layout">
        <!-- Program enrollment -->
        <section class="section">
          <h2>📚 Available Programs</h2>
          <p class="sub">Click "Request Enrollment" on any program to join.</p>
          <div class="prog-list">
            <div *ngFor="let p of programs" class="prog-row">
              <div class="prog-icon" [style.background]="catBg(p.category)">
                {{ catEmoji(p.category) }}
              </div>
              <div class="prog-info">
                <strong>{{ p.title }}</strong>
                <span>{{ p.category }} • {{ p.level }}</span>
                <p>{{ p.description }}</p>
              </div>
              <div class="prog-action">
                <button class="enroll-btn"
                  [class.enrolled]="enrolled.has(p.id)"
                  (click)="enroll(p)">
                  <span *ngIf="!enrolled.has(p.id)">Request Enrollment</span>
                  <span *ngIf="enrolled.has(p.id)">✅ Requested</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Custom request form -->
        <section class="section">
          <h2>✍️ Submit a Custom Request</h2>
          <p class="sub">Don't see what you need? Request a custom program below.</p>
          <div class="form-card">
            <div *ngIf="submitted" class="success-msg">
              ✅ Your request has been submitted! Our wellness team will review it within 3 business days.
            </div>
            <form *ngIf="!submitted" [formGroup]="form" (ngSubmit)="submit()">
              <div class="field">
                <label>Wellness Category</label>
                <select formControlName="category">
                  <option value="">Select category…</option>
                  <option>Mental Health</option>
                  <option>Fitness</option>
                  <option>Nutrition</option>
                  <option>Stress Management</option>
                  <option>Work-Life Balance</option>
                  <option>Other</option>
                </select>
              </div>
              <div class="field">
                <label>Program Title / Topic</label>
                <input formControlName="title" placeholder="E.g. Evening Yoga Sessions" [class.err]="touched('title')" />
                <span class="error" *ngIf="touched('title')">Please provide a title.</span>
              </div>
              <div class="field">
                <label>Preferred Format</label>
                <div class="radio-group">
                  <label class="radio-opt">
                    <input type="radio" formControlName="format" value="Online" /> Online / Virtual
                  </label>
                  <label class="radio-opt">
                    <input type="radio" formControlName="format" value="In-Person" /> In-Person
                  </label>
                  <label class="radio-opt">
                    <input type="radio" formControlName="format" value="Either" /> Either
                  </label>
                </div>
              </div>
              <div class="field">
                <label>Additional Details</label>
                <textarea formControlName="details" rows="4" placeholder="Describe your wellness needs…"></textarea>
              </div>
              <button type="submit" class="submit-btn">Submit Request 📤</button>
            </form>
          </div>
        </section>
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
      background: linear-gradient(135deg, #1a3a1f, #2d5a35);
      border-radius: 1.25rem; padding: 2.5rem 3rem; color: #fff;
      margin-bottom: 2rem; text-align: center;
      h1 { margin: 0 0 0.5rem; font-size: clamp(1.5rem, 3vw, 2.2rem); }
      p  { margin: 0; color: #a5d6a7; }
    }
    .request-layout { display: flex; flex-direction: column; gap: 2rem; }
    .section { h2 { margin: 0 0 0.35rem; color: #1f2937; font-size: 1.1rem; }
               .sub { margin: 0 0 1rem; font-size: 0.85rem; color: #9ca3af; } }
    .prog-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .prog-row {
      background: #fff; border-radius: 1rem; padding: 1rem 1.25rem;
      display: flex; align-items: center; gap: 1rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06); border: 1px solid #e5e7eb;
      transition: transform 0.2s;
      &:hover { transform: translateX(4px); }
    }
    .prog-icon {
      width: 44px; height: 44px; border-radius: 0.75rem;
      display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0;
    }
    .prog-info {
      flex: 1; min-width: 0;
      strong { display: block; font-size: 0.95rem; color: #111827; font-weight: 700; }
      span   { font-size: 0.78rem; color: #9ca3af; }
      p      { margin: 0.25rem 0 0; font-size: 0.82rem; color: #6b7280;
               white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    }
    .enroll-btn {
      padding: 0.5rem 1rem; border: none; border-radius: 0.6rem;
      font-size: 0.82rem; font-weight: 600; cursor: pointer; flex-shrink: 0;
      background: linear-gradient(135deg, #1a3a1f, #2d5a35); color: #fff;
      transition: all 0.2s;
      &:hover:not(.enrolled) { opacity: 0.85; }
      &.enrolled { background: #d1fae5; color: #065f46; cursor: default; }
    }
    .form-card {
      background: #fff; border-radius: 1rem; padding: 1.75rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07); border: 1px solid #e5e7eb;
    }
    .success-msg {
      background: #d1fae5; color: #065f46; border-radius: 0.75rem;
      padding: 1.25rem; font-weight: 500; text-align: center;
    }
    .field { margin-bottom: 1rem;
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
    .radio-group { display: flex; gap: 1.5rem; flex-wrap: wrap; }
    .radio-opt {
      display: flex; align-items: center; gap: 0.4rem;
      font-size: 0.88rem; cursor: pointer; font-weight: 400 !important;
    }
    .error { font-size: 0.78rem; color: #ef4444; margin-top: 0.25rem; display: block; }
    .submit-btn {
      width: 100%; padding: 0.75rem;
      background: linear-gradient(135deg, #1a3a1f, #2d5a35); color: #fff;
      border: none; border-radius: 0.7rem; font-size: 0.95rem; font-weight: 600;
      cursor: pointer; transition: opacity 0.2s;
      &:hover { opacity: 0.9; }
    }
  `]
})
export class RequestComponent implements OnInit {
  programs: Program[] = [];
  enrolled = new Set<number>();
  form: any;
  submitted = false;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      category: [''],
      title:    ['', Validators.required],
      format:   ['Either'],
      details:  ['']
    });
  }

  ngOnInit(): void {
    this.api.getPrograms().subscribe(res => (this.programs = res));
  }

  enroll(p: Program): void {
    if (!this.enrolled.has(p.id)) this.enrolled.add(p.id);
  }

  touched(f: string): boolean {
    const c = this.form.get(f);
    return c?.invalid && c?.touched;
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitted = true;
  }

  catEmoji(cat: string): string {
    const map: Record<string, string> = {
      'Mental Health': '🧠', 'Fitness': '🏃', 'Nutrition': '🥗', 'Stress Management': '🧘'
    };
    return map[cat] ?? '💡';
  }

  catBg(cat: string): string {
    const map: Record<string, string> = {
      'Mental Health': '#f3e8ff', 'Fitness': '#d1fae5', 'Nutrition': '#fef3c7', 'Stress Management': '#fee2e2'
    };
    return map[cat] ?? '#e0f2fe';
  }
}
