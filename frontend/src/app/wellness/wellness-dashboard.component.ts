import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Challenge, Program, WellnessEvent } from '../api.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Component({
  selector: 'app-wellness-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wellness-dashboard.component.html',
  styleUrl: './wellness-dashboard.component.scss'
})
export class WellnessDashboardComponent implements OnInit, OnDestroy {
  programs: Program[] = [];
  recommendations: Program[] = [];
  challenges: Challenge[] = [];
  events: WellnessEvent[] = [];

  userName = '';
  userEmail = '';
  greeting = '';
  currentTime = '';
  toasts: Toast[] = [];
  registeringId: number | null = null;
  activeTab: 'overview' | 'programs' | 'events' | 'challenges' = 'overview';

  private toastSeq = 0;
  private clockTimer: ReturnType<typeof setInterval> | null = null;

  readonly quotes = [
    'Small steps every day lead to big changes.',
    'Your wellbeing is your greatest asset.',
    'Invest in yourself — it pays the best interest.',
    'A healthy body fuels a productive mind.',
    'Wellness is not a destination, it\'s a daily practice.'
  ];
  quoteIndex = 0;
  private quoteTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const user = this.auth.getUser();
    this.userName = user?.name ?? 'User';
    this.userEmail = user?.email ?? '';

    this.updateTime();
    this.clockTimer = setInterval(() => this.updateTime(), 60_000);
    this.quoteTimer = setInterval(() => {
      this.quoteIndex = (this.quoteIndex + 1) % this.quotes.length;
    }, 5_000);

    this.loadAll();
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (this.quoteTimer) clearInterval(this.quoteTimer);
  }

  private updateTime(): void {
    const now = new Date();
    const h = now.getHours();
    this.greeting = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
    this.currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private loadAll(): void {
    this.api.getPrograms().subscribe(res => (this.programs = res));
    this.api.getRecommendations(this.userEmail).subscribe(res => (this.recommendations = res));
    this.api.getChallenges().subscribe(res => (this.challenges = res));
    this.api.getEvents(this.userEmail).subscribe(res => (this.events = res));
  }

  openRecommendation(title: string): void {
    const slug = title.toLowerCase().replace(/\s+/g, '-');
    this.router.navigate(['/recommendation', slug]);
  }

  get registeredCount(): number {
    return this.events.filter(e => e.is_registered).length;
  }

  registerForEvent(event: WellnessEvent): void {
    if (event.is_registered || this.registeringId === event.id) return;
    this.registeringId = event.id;
    this.api.registerForEvent(event.id, this.userEmail).subscribe({
      next: () => {
        event.is_registered = true;
        event.registered_count = (event.registered_count ?? 0) + 1;
        this.registeringId = null;
        this.toast(`Registered for "${event.title}"! ✅`, 'success');
      },
      error: () => {
        this.registeringId = null;
        this.toast('Registration failed. Please try again.', 'error');
      }
    });
  }

  toast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const id = ++this.toastSeq;
    this.toasts.push({ id, message, type });
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t.id !== id);
    }, 4000);
  }

  categoryColor(cat: string): string {
    const map: Record<string, string> = {
      'Mental Health': '#7c3aed',
      'Fitness': '#059669',
      'Nutrition': '#d97706',
      'Stress Management': '#dc2626'
    };
    return map[cat] ?? '#3b82f6';
  }

  levelIcon(level: string): string {
    return level === 'Beginner' ? '🟢' : level === 'Intermediate' ? '🟡' : '🔴';
  }

  today(): string {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }
}

