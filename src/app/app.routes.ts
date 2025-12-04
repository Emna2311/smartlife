import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('../pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('../pages/register/register.component').then(m => m.RegisterComponent) },
  { path: 'dashboard', loadComponent: () => import('../pages/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'habits', loadComponent: () => import('../pages/habits/habits.component').then(m => m.HabitsComponent), canActivate: [authGuard] },
  { path: 'chatbot', loadComponent: () => import('../pages/chatbot/chatbot.component').then(m => m.ChatbotComponent), canActivate: [authGuard] },
];

