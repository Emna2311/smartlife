import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  private router = inject(Router);

  login() {
    console.log('Email:', this.email, 'Password:', this.password);
    this.router.navigate(['/dashboard']);
  }

  loginWithGoogle() {
    console.log('Connexion Google...');
    this.router.navigate(['/dashboard']);
  }
}
