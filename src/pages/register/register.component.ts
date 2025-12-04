import { Component, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FirebaseService } from '../../app/services/firebase.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class RegisterComponent {
  name: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  loading: boolean = false;
  error: string = '';
  passwordMatch: boolean = true;

  private firebaseService = inject(FirebaseService);
  private router = inject(Router);

  checkPasswordMatch() {
    this.passwordMatch = this.password === this.confirmPassword;
  }

  async register() {
    // Validation
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    if (!this.passwordMatch) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      await this.firebaseService.registerWithEmail(this.email, this.password, {
        displayName: this.name
      });
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err.message || 'Erreur lors de l\'inscription';
    } finally {
      this.loading = false;
    }
  }
}
