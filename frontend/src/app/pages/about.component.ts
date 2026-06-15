import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <div class="page-hero">
        <h1>About PulsePoint Wellness</h1>
        <p>Empowering employees to thrive — mind, body, and spirit.</p>
      </div>

      <div class="content-grid">
        <div class="info-card">
          <div class="icon">🌿</div>
          <h3>Our Mission</h3>
          <p>PulsePoint Wellness is your company's all-in-one wellness hub. We provide curated programs, meaningful challenges, and expert-led events to help every employee build lasting healthy habits.</p>
        </div>

        <div class="info-card">
          <div class="icon">🎯</div>
          <h3>What We Offer</h3>
          <ul>
            <li>📚 Curated wellness program library</li>
            <li>🏆 Team challenges with real rewards</li>
            <li>📅 Live webinars and in-person events</li>
            <li>⭐ Personalized recommendations</li>
            <li>👤 Individual progress tracking</li>
          </ul>
        </div>

        <div class="info-card">
          <div class="icon">💡</div>
          <h3>Why Wellness at Work?</h3>
          <p>Healthier employees are happier, more engaged, and more productive. Investing in wellness reduces burnout, improves team culture, and strengthens your organization's resilience.</p>
        </div>

        <div class="info-card">
          <div class="icon">🤝</div>
          <h3>Our Partners</h3>
          <p>We collaborate with certified mental health coaches, nutritionists, fitness trainers, and stress management experts to bring you the best wellness content available.</p>
        </div>
      </div>

      <div class="stats-banner">
        <div class="stat">
          <strong>500+</strong>
          <span>Employees Enrolled</span>
        </div>
        <div class="stat">
          <strong>98%</strong>
          <span>Satisfaction Rate</span>
        </div>
        <div class="stat">
          <strong>24+</strong>
          <span>Programs Available</span>
        </div>
        <div class="stat">
          <strong>50+</strong>
          <span>Events Per Year</span>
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
      border-radius: 1.25rem;
      padding: 2.5rem 3rem;
      color: #fff;
      margin-bottom: 2rem;
      text-align: center;

      h1 { margin: 0 0 0.5rem; font-size: clamp(1.5rem, 3vw, 2.2rem); }
      p  { margin: 0; color: #a5d6a7; font-size: 1rem; }
    }

    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .info-card {
      background: #fff;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07);
      border: 1px solid #e5e7eb;
      transition: transform 0.2s;

      &:hover { transform: translateY(-3px); }

      .icon { font-size: 2rem; margin-bottom: 0.75rem; }
      h3    { margin: 0 0 0.6rem; color: #1f2937; font-size: 1rem; }
      p     { margin: 0; font-size: 0.88rem; color: #6b7280; line-height: 1.6; }
      ul    { margin: 0; padding-left: 0; list-style: none;
              li { font-size: 0.85rem; color: #374151; padding: 0.2rem 0; } }
    }

    .stats-banner {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
      background: linear-gradient(135deg, #1a3a1f 0%, #2d5a35 100%);
      border-radius: 1rem;
      padding: 1.75rem 2rem;

      .stat {
        text-align: center;
        color: #fff;
        strong { display: block; font-size: 2rem; font-weight: 800; color: #a5d6a7; }
        span   { font-size: 0.8rem; color: #c8e6c9; }
      }
    }
  `]
})
export class AboutComponent {}
