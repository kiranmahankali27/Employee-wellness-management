import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AdminRegistration, AdminUser, ApiService } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <div class="hero">
        <div>
          <h1>🛡️ Admin Dashboard</h1>
          <p>Manage registered users and wellness event registrations.</p>
        </div>
        <button type="button" class="logout-btn" (click)="logout()">Sign Out</button>
      </div>

      <!-- Tab Bar -->
      <div class="tab-bar">
        <button [class.active]="activeTab === 'users'" (click)="activeTab = 'users'">
          👥 Registered Users <span class="badge" *ngIf="usersLoaded">{{ users.length }}</span>
        </button>
        <button [class.active]="activeTab === 'events'" (click)="activeTab = 'events'">
          📅 Event Registrations <span class="badge" *ngIf="regsLoaded">{{ registrations.length }}</span>
        </button>
      </div>

      <!-- Users Tab -->
      <section class="table-section" *ngIf="activeTab === 'users'">
        <div class="section-head">
          <h2>All Registered Users</h2>
          <span *ngIf="usersLoaded">{{ users.length }} users</span>
        </div>

        <div *ngIf="!usersLoaded" class="empty">Loading users...</div>

        <div *ngIf="usersLoaded && users.length === 0" class="empty">
          No users registered yet.
        </div>

        <div *ngIf="usersLoaded && users.length > 0" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Preferred Category</th>
                <th>Events Registered</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let u of users; let i = index">
                <td>{{ i + 1 }}</td>
                <td>{{ u.name }}</td>
                <td>{{ u.email }}</td>
                <td>
                  <span class="category-badge">{{ u.preferred_category }}</span>
                </td>
                <td>
                  <span class="count-badge">{{ u.event_registrations }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Event Registrations Tab -->
      <section class="table-section" *ngIf="activeTab === 'events'">
        <div class="section-head">
          <h2>Event Registration Records</h2>
          <span *ngIf="regsLoaded">{{ registrations.length }} records</span>
        </div>

        <div *ngIf="!regsLoaded" class="empty">Loading registration data...</div>

        <div *ngIf="regsLoaded && registrations.length === 0" class="empty">
          No event registrations found yet.
        </div>

        <div *ngIf="regsLoaded && registrations.length > 0" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Email</th>
                <th>Registered For</th>
                <th>Mode</th>
                <th>Event Date</th>
                <th>Registered On</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of registrations; let i = index">
                <td>{{ i + 1 }}</td>
                <td>{{ r.user_name }}</td>
                <td>{{ r.user_email }}</td>
                <td>{{ r.event_title }}</td>
                <td>
                  <span class="mode" [class.online]="r.event_mode === 'Online'" [class.inperson]="r.event_mode === 'In-Person'">
                    {{ r.event_mode }}
                  </span>
                </td>
                <td>{{ r.event_date }}</td>
                <td>{{ r.registered_at }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .page-wrapper {
      min-height: 100vh;
      background: linear-gradient(160deg, #f0f4f0 0%, #e8f0e9 50%, #f5f0eb 100%);
      padding: 1.25rem clamp(1rem, 4vw, 3rem) 2.5rem;
      color: #1f2937;
    }

    .hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      background: linear-gradient(135deg, #1a3a1f 0%, #2d5a35 100%);
      border-radius: 1rem;
      padding: 1.2rem 1.4rem;
      color: #fff;
      margin-bottom: 1rem;

      h1 {
        margin: 0 0 0.3rem;
        font-size: clamp(1.3rem, 2.6vw, 1.9rem);
      }

      p {
        margin: 0;
        color: #d1fae5;
        font-size: 0.9rem;
      }
    }

    .logout-btn {
      border: 0;
      cursor: pointer;
      background: #ecfdf5;
      color: #065f46;
      border-radius: 0.6rem;
      padding: 0.5rem 0.75rem;
      font-size: 0.8rem;
      font-weight: 700;
      white-space: nowrap;
    }

    .tab-bar {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;

      button {
        padding: 0.55rem 1.1rem;
        border: 2px solid #e5e7eb;
        border-radius: 0.65rem;
        background: #fff;
        color: #6b7280;
        font-size: 0.88rem;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        transition: all 0.15s;

        &.active {
          border-color: #2d5a35;
          background: #2d5a35;
          color: #fff;
        }

        &:not(.active):hover {
          border-color: #2d5a35;
          color: #2d5a35;
        }
      }
    }

    .badge {
      background: #fff;
      color: #2d5a35;
      border-radius: 999px;
      padding: 0.05rem 0.45rem;
      font-size: 0.72rem;
      font-weight: 700;
    }

    .active .badge {
      background: #d1fae5;
      color: #065f46;
    }

    .table-section {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 1rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
      padding: 0.9rem;
    }

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.65rem;

      h2 {
        margin: 0;
        font-size: 1rem;
      }

      span {
        font-size: 0.8rem;
        color: #6b7280;
      }
    }

    .table-wrap {
      overflow: auto;
      border-radius: 0.7rem;
      border: 1px solid #eef2f7;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 680px;

      th, td {
        text-align: left;
        padding: 0.6rem 0.65rem;
        border-bottom: 1px solid #f3f4f6;
        font-size: 0.84rem;
      }

      th {
        background: #f9fafb;
        color: #374151;
        font-weight: 700;
      }

      tbody tr:hover {
        background: #fafaf9;
      }
    }

    .mode {
      display: inline-block;
      padding: 0.15rem 0.45rem;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
    }

    .mode.online {
      background: #eff6ff;
      color: #1d4ed8;
    }

    .mode.inperson {
      background: #fff7ed;
      color: #c2410c;
    }

    .category-badge {
      background: #f0fdf4;
      color: #166534;
      border-radius: 999px;
      padding: 0.15rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .count-badge {
      display: inline-block;
      background: #f3f4f6;
      color: #374151;
      border-radius: 999px;
      padding: 0.1rem 0.55rem;
      font-size: 0.78rem;
      font-weight: 700;
    }

    .empty {
      color: #6b7280;
      font-size: 0.9rem;
      padding: 1rem 0.25rem;
    }

    @media (max-width: 700px) {
      .hero {
        flex-direction: column;
        align-items: flex-start;
      }

      .logout-btn {
        align-self: flex-start;
      }

      .tab-bar {
        flex-wrap: wrap;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  registrations: AdminRegistration[] = [];
  users: AdminUser[] = [];
  regsLoaded = false;
  usersLoaded = false;
  activeTab: 'users' | 'events' = 'users';

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const email = this.auth.getUser()?.email ?? '';

    this.api.getAdminUsers(email).subscribe({
      next: (res) => { this.users = res; this.usersLoaded = true; },
      error: () => { this.usersLoaded = true; }
    });

    this.api.getAdminRegistrations(email).subscribe({
      next: (res) => { this.registrations = res; this.regsLoaded = true; },
      error: () => { this.regsLoaded = true; }
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/admin-login']);
  }
}

