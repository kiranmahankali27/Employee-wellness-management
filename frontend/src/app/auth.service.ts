import { Injectable } from '@angular/core';

interface StoredUser {
  name: string;
  email: string;
  token: string;
  role: 'admin' | 'employee';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly key = 'wellness_user';

  setUser(name: string, email: string, token: string, role: 'admin' | 'employee'): void {
    localStorage.setItem(this.key, JSON.stringify({ name, email, token, role }));
  }

  getUser(): StoredUser | null {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? (JSON.parse(raw) as StoredUser) : null;
    } catch {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem(this.key);
  }

  isLoggedIn(): boolean {
    return !!this.getUser();
  }

  isAdmin(): boolean {
    return this.getUser()?.role === 'admin';
  }

  isEmployee(): boolean {
    return this.getUser()?.role === 'employee';
  }
}
