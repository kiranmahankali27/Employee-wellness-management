import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { ApiService, WellnessEvent } from '../api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="page-hero">
        <div class="profile-avatar">{{ initial }}</div>
        <div>
          <h1>{{ user?.name }}</h1>
          <p>{{ user?.email }}</p>
          <span class="role-badge">Employee</span>
        </div>
      </div>

      <div class="profile-grid">
        <!-- Account info -->
        <div class="profile-card">
          <h3>👤 Account Details</h3>
          <div class="detail-row"><span>Full Name</span><strong>{{ user?.name }}</strong></div>
          <div class="detail-row"><span>Email</span><strong>{{ user?.email }}</strong></div>
          <div class="detail-row"><span>Account Type</span><strong>Employee</strong></div>
          <div class="detail-row"><span>Status</span><strong class="active-badge">● Active</strong></div>
        </div>

        <!-- Stats -->
        <div class="profile-card">
          <h3>📊 My Activity</h3>
          <div class="mini-stat">
            <div class="mini-stat-val">{{ myEvents.length }}</div>
            <div class="mini-stat-label">Events Registered</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-val">3</div>
            <div class="mini-stat-label">Day Wellness Streak</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-val">2</div>
            <div class="mini-stat-label">Programs In Progress</div>
          </div>
        </div>

        <!-- My registered events -->
        <div class="profile-card wide">
          <h3>🗓️ My Registered Events</h3>
          <div *ngIf="myEvents.length === 0" class="empty-state">
            <span>📭</span>
            <p>You haven't registered for any events yet.</p>
            <a routerLink="/dashboard" class="cta-link">Browse Events →</a>
          </div>
          <div *ngFor="let ev of myEvents" class="registered-event">
            <div class="reg-event-icon"
              [class.online]="ev.mode==='Online'"
              [class.inperson]="ev.mode==='In-Person'">
              {{ ev.mode === 'Online' ? '💻' : '📍' }}
            </div>
            <div class="reg-event-info">
              <strong>{{ ev.title }}</strong>
              <span>{{ ev.mode }} • {{ ev.date }}</span>
            </div>
            <span class="confirmed-badge">✅ Confirmed</span>
          </div>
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
      background: linear-gradient(135deg, #1a3a1f, #2d5a35);
      border-radius: 1.25rem; padding: 2rem 2.5rem;
      display: flex; align-items: center; gap: 1.5rem; color: #fff; margin-bottom: 2rem;
      h1 { margin: 0 0 0.2rem; font-size: 1.6rem; }
      p  { margin: 0 0 0.5rem; color: #a5d6a7; font-size: 0.9rem; }
    }
    .profile-avatar {
      width: 72px; height: 72px; border-radius: 50%;
      background: linear-gradient(135deg, #4caf50, #1b5e20);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.8rem; font-weight: 700; color: #fff; flex-shrink: 0;
      border: 3px solid rgba(255,255,255,0.3);
    }
    .role-badge {
      background: rgba(255,255,255,0.15); color: #c8e6c9;
      padding: 0.2rem 0.7rem; border-radius: 2rem; font-size: 0.75rem; font-weight: 600;
    }
    .profile-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
    .profile-card {
      background: #fff; border-radius: 1rem; padding: 1.5rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07); border: 1px solid #e5e7eb;
      &.wide { grid-column: 1 / -1; }
      h3 { margin: 0 0 1.1rem; font-size: 0.95rem; color: #374151; font-weight: 700; }
    }
    .detail-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.55rem 0; border-bottom: 1px solid #f3f4f6; font-size: 0.85rem;
      span { color: #9ca3af; }
      strong { color: #111827; }
    }
    .active-badge { color: #059669; }
    .mini-stat { text-align: center; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6;
      &:last-child { border-bottom: none; }
      .mini-stat-val   { font-size: 1.8rem; font-weight: 700; color: #111827; }
      .mini-stat-label { font-size: 0.78rem; color: #9ca3af; }
    }
    .empty-state { text-align: center; padding: 1.5rem 0; color: #9ca3af;
      span { font-size: 2rem; display: block; margin-bottom: 0.5rem; }
      p { margin: 0 0 0.75rem; font-size: 0.88rem; }
    }
    .cta-link {
      color: #059669; font-weight: 600; font-size: 0.88rem; text-decoration: none;
      &:hover { text-decoration: underline; }
    }
    .registered-event {
      display: flex; align-items: center; gap: 1rem; padding: 0.75rem 0;
      border-bottom: 1px solid #f3f4f6;
      &:last-child { border-bottom: none; }
    }
    .reg-event-icon {
      width: 38px; height: 38px; border-radius: 0.6rem;
      display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0;
      &.online   { background: #eff6ff; }
      &.inperson { background: #fff7ed; }
    }
    .reg-event-info {
      flex: 1;
      strong { display: block; font-size: 0.9rem; color: #111827; }
      span   { font-size: 0.78rem; color: #9ca3af; }
    }
    .confirmed-badge {
      font-size: 0.78rem; background: #d1fae5; color: #065f46;
      padding: 0.2rem 0.6rem; border-radius: 2rem; font-weight: 600; flex-shrink: 0;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: { name: string; email: string } | null = null;
  myEvents: WellnessEvent[] = [];

  constructor(private readonly auth: AuthService, private readonly api: ApiService) {}

  get initial(): string {
    return this.user?.name?.charAt(0).toUpperCase() ?? 'U';
  }

  ngOnInit(): void {
    const u = this.auth.getUser();
    if (u) {
      this.user = { name: u.name, email: u.email };
      this.api.getMyRegistrations(u.email).subscribe(res => (this.myEvents = res));
    }
  }
}
