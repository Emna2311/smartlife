import { Component, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FirebaseService } from '../../app/services/firebase.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  loading: boolean = false;
  error: string = '';

  private firebaseService = inject(FirebaseService);
  private router = inject(Router);

  async login() {
    // Trim whitespace
    const trimmedEmail = this.email.trim();
    const trimmedPassword = this.password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    // Basic email validation
    if (!this.isValidEmail(trimmedEmail)) {
      this.error = 'Veuillez entrer une adresse email valide';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      await this.firebaseService.loginWithEmail(trimmedEmail, trimmedPassword);
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err.message || 'Erreur de connexion. Vérifiez vos identifiants.';
    } finally {
      this.loading = false;
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async loginWithGoogle() {
    this.loading = true;
    this.error = '';

    try {
      await this.firebaseService.loginWithGoogle();
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err.message || 'Erreur de connexion avec Google';
    } finally {
      this.loading = false;
    }
  }

}
