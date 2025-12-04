import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  private router = inject(Router);

  register() {
    if(this.password !== this.confirmPassword){
      alert('Les mots de passe ne correspondent pas !');
      return;
    }
    console.log('Inscription:', this.name, this.email);
    this.router.navigate(['/dashboard']);
  }
}
