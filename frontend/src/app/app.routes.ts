import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login.component';
import { AdminLoginComponent } from './auth/admin-login.component';
import { RegisterComponent } from './auth/register.component';
import { ForgotPasswordComponent } from './auth/forgot-password.component';
import { ResetPasswordComponent } from './auth/reset-password.component';
import { WellnessDashboardComponent } from './wellness/wellness-dashboard.component';
import { AboutComponent } from './pages/about.component';
import { ContactComponent } from './pages/contact.component';
import { ProfileComponent } from './pages/profile.component';
import { RequestComponent } from './pages/request.component';
import { RecommendationDetailComponent } from './pages/recommendation-detail.component';
import { AdminDashboardComponent } from './pages/admin-dashboard.component';
import { adminGuard } from './guards/admin.guard';
import { employeeGuard } from './guards/employee.guard';

export const appRoutes: Routes = [
  { path: '',          redirectTo: 'login', pathMatch: 'full' },
  { path: 'login',     component: LoginComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'register',  component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'dashboard', component: WellnessDashboardComponent, canActivate: [employeeGuard] },
  { path: 'about',     component: AboutComponent, canActivate: [employeeGuard] },
  { path: 'contact',   component: ContactComponent, canActivate: [employeeGuard] },
  { path: 'profile',   component: ProfileComponent, canActivate: [employeeGuard] },
  { path: 'request',   component: RequestComponent, canActivate: [employeeGuard] },
  { path: 'admin',     component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: 'recommendation/:slug', component: RecommendationDetailComponent, canActivate: [employeeGuard] },
  { path: '**',        redirectTo: 'login' }
];

