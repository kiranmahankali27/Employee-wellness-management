import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Program {
  id: number;
  title: string;
  category: string;
  description: string;
  level: string;
}

export interface Challenge {
  id: number;
  title: string;
  reward: string;
  progress: number;
}

export interface WellnessEvent {
  id: number;
  title: string;
  mode: string;
  date: string;
  registered_count?: number;
  is_registered?: boolean;
  registered_at?: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  preferred_category: string;
  event_registrations: number;
}

export interface AdminRegistration {
  registration_id: number;
  user_name: string;
  user_email: string;
  event_id: number;
  event_title: string;
  event_mode: string;
  event_date: string;
  registered_at: string;
}

export interface LoginResponse {
  token: string;
  name: string;
  role: 'admin' | 'employee';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://127.0.0.1:5001/api';

  constructor(private readonly http: HttpClient) {}

  register(payload: { name: string; email: string; password: string; preferredCategory?: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/auth/register`, payload);
  }

  login(payload: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, payload);
  }

  sendContactMessage(payload: { name: string; email: string; subject: string; message: string }): Observable<{ message: string; message_sent: boolean }> {
    return this.http.post<{ message: string; message_sent: boolean }>(`${this.baseUrl}/contact`, payload);
  }

  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(`${this.baseUrl}/programs`);
  }

  getRecommendations(email?: string): Observable<Program[]> {
    const params = email ? `?email=${encodeURIComponent(email)}` : '';
    return this.http.get<Program[]>(`${this.baseUrl}/recommendations${params}`);
  }

  forgotPassword(email: string): Observable<{ message: string; email_sent: boolean; reset_link?: string }> {
    return this.http.post<{ message: string; email_sent: boolean; reset_link?: string }>(`${this.baseUrl}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, password: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/auth/reset-password`, { token, password });
  }

  getChallenges(): Observable<Challenge[]> {
    return this.http.get<Challenge[]>(`${this.baseUrl}/challenges`);
  }

  getEvents(email?: string): Observable<WellnessEvent[]> {
    const params = email ? `?email=${encodeURIComponent(email)}` : '';
    return this.http.get<WellnessEvent[]>(`${this.baseUrl}/events${params}`);
  }

  registerForEvent(eventId: number, email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/events/${eventId}/register`,
      { email }
    );
  }

  getMyRegistrations(email: string): Observable<WellnessEvent[]> {
    return this.http.get<WellnessEvent[]>(
      `${this.baseUrl}/events/my-registrations?email=${encodeURIComponent(email)}`
    );
  }

  getAdminRegistrations(email: string): Observable<AdminRegistration[]> {
    return this.http.get<AdminRegistration[]>(
      `${this.baseUrl}/admin/registrations?email=${encodeURIComponent(email)}`
    );
  }

  getAdminUsers(email: string): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(
      `${this.baseUrl}/admin/users?email=${encodeURIComponent(email)}`
    );
  }
}
