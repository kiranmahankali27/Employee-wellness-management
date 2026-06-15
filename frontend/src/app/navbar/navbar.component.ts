import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  menuOpen = false;
  profileOpen = false;

  constructor(public readonly auth: AuthService, private readonly router: Router) {}

  get userName(): string {
    return this.auth.getUser()?.name ?? 'User';
  }

  get userInitial(): string {
    return this.userName.charAt(0).toUpperCase();
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  get roleLabel(): string {
    return this.isAdmin ? 'Admin' : 'Employee';
  }

  toggleProfile(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen = !this.profileOpen;
  }

  toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.menuOpen = !this.menuOpen;
  }

  closeMenus(): void {
    this.menuOpen = false;
    this.profileOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.profileOpen = false;
  }
}
