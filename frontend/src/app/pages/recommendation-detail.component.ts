import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface RecommendationDetail {
  title: string;
  category: string;
  level: string;
  description: string;
  guidance: string;
  steps: string[];
  videoUrl: string;
}

@Component({
  selector: 'app-recommendation-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper" *ngIf="detail as d; else notFound">
      <a routerLink="/dashboard" class="back-link">← Back to Dashboard</a>

      <section class="hero">
        <span class="chip">{{ d.category }}</span>
        <h1>{{ d.title }}</h1>
        <p>{{ d.description }}</p>
        <div class="meta">{{ d.level }}</div>
      </section>

      <section class="content-grid">
        <article class="card">
          <h2>Why This Matters</h2>
          <p>{{ d.guidance }}</p>

          <h3>How to Start</h3>
          <ul>
            <li *ngFor="let step of d.steps">{{ step }}</li>
          </ul>
        </article>

        <article class="card video-card">
          <h2>Guided Video</h2>
          <div class="video-frame">
            <iframe
              [src]="safeVideoUrl"
              [title]="d.title + ' video'"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen>
            </iframe>
          </div>
        </article>
      </section>
    </div>

    <ng-template #notFound>
      <div class="page-wrapper">
        <article class="card">
          <h2>Section Not Found</h2>
          <p>The selected recommendation page does not exist.</p>
          <a routerLink="/dashboard" class="back-link">Go back to Dashboard</a>
        </article>
      </div>
    </ng-template>
  `,
  styles: [`
    .page-wrapper {
      min-height: 100vh;
      background: linear-gradient(160deg, #f0f4f0 0%, #e8f0e9 50%, #f5f0eb 100%);
      padding: 1.25rem clamp(1rem, 4vw, 3rem) 2.5rem;
      color: #1f2937;
    }

    .back-link {
      display: inline-block;
      margin-bottom: 1rem;
      color: #166534;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .hero {
      background: linear-gradient(135deg, #1a3a1f 0%, #2d5a35 100%);
      border-radius: 1rem;
      padding: 1.4rem;
      color: #fff;
      margin-bottom: 1rem;

      h1 {
        margin: 0.4rem 0;
        font-size: clamp(1.4rem, 3vw, 2rem);
      }

      p {
        margin: 0 0 0.5rem;
        color: #d1fae5;
      }

      .chip {
        display: inline-block;
        background: rgba(255, 255, 255, 0.2);
        padding: 0.2rem 0.6rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
      }

      .meta {
        font-size: 0.82rem;
        color: #a7f3d0;
        font-weight: 600;
      }
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 1rem;
    }

    .card {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 1rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
      padding: 1rem;

      h2 {
        margin: 0 0 0.6rem;
        font-size: 1.05rem;
      }

      h3 {
        margin: 1rem 0 0.5rem;
        font-size: 0.92rem;
      }

      p, li {
        color: #4b5563;
        line-height: 1.5;
        font-size: 0.9rem;
      }

      ul {
        margin: 0;
        padding-left: 1rem;
      }
    }

    .video-frame {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 0.7rem;
      overflow: hidden;
      background: #111827;

      iframe {
        width: 100%;
        height: 100%;
        border: 0;
      }
    }

    @media (max-width: 900px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class RecommendationDetailComponent implements OnInit {
  detail: RecommendationDetail | null = null;
  safeVideoUrl: SafeResourceUrl | null = null;

  private readonly detailsMap: Record<string, RecommendationDetail> = {
    'mindful-mornings': {
      title: 'Mindful Mornings',
      category: 'Mental Health',
      level: 'Beginner',
      description: '15-minute guided meditation sessions before work.',
      guidance: 'Mindful Mornings help reduce stress and increase focus before your workday starts.',
      steps: [
        'Start with 5 to 10 minutes of breathing awareness.',
        'Keep your posture relaxed and your shoulders open.',
        'Repeat daily at the same time for consistency.'
      ],
      videoUrl: 'https://www.youtube-nocookie.com/embed/inpok4MKVLM'
    },
    'desk-athlete-circuit': {
      title: 'Desk Athlete Circuit',
      category: 'Fitness',
      level: 'Intermediate',
      description: 'Low-impact office workouts designed for all teams.',
      guidance: 'Desk Athlete Circuit improves movement, mobility, and posture during long desk hours.',
      steps: [
        'Perform neck, shoulder, and hip mobility drills.',
        'Do 2 to 3 short rounds between work blocks.',
        'Track consistency over at least 3 days per week.'
      ],
      videoUrl: 'https://www.youtube-nocookie.com/embed/tAUf7aajBWE'
    },
    'nutrition-reset-lab': {
      title: 'Nutrition Reset Lab',
      category: 'Nutrition',
      level: 'Beginner',
      description: 'Weekly meal planning and healthy cooking guide.',
      guidance: 'Nutrition Reset Lab builds sustainable food habits with practical weekly planning.',
      steps: [
        'Plan 3 to 4 balanced meals for the week.',
        'Use whole foods and prioritize protein + fiber.',
        'Review progress every weekend and adjust portions.'
      ],
      videoUrl: 'https://www.youtube-nocookie.com/embed/xyQY8a-ng6g'
    }
  };

  constructor(private readonly route: ActivatedRoute, private readonly sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug') ?? '';
      this.detail = this.detailsMap[slug] ?? null;
      this.safeVideoUrl = this.detail
        ? this.sanitizer.bypassSecurityTrustResourceUrl(this.detail.videoUrl)
        : null;
    });
  }
}
