import { Component, OnInit, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FirebaseService } from '../../app/services/firebase.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class DashboardComponent implements OnInit {
  userName: string = 'User';
  userEmail: string = '';
  userPhoto: string = '';
  habits: any[] = [];
  todayStats = {
    completedHabits: 0,
    totalHabits: 0,
    percentage: 0
  };

  private firebaseService = inject(FirebaseService);
  private router = inject(Router);

  constructor() { }

  ngOnInit() {
    this.loadUserData();
    this.subscribeToUserData();
  }

  loadUserData() {
    const currentUser = this.firebaseService.getCurrentUser();
    if (currentUser) {
      this.userEmail = currentUser.email || '';
      this.userName = currentUser.displayName || 'User';
      this.userPhoto = currentUser.photoURL || '';
      
      // Charger les habitudes
      this.firebaseService.getHabits(currentUser.uid).then(habits => {
        this.habits = habits;
        this.calculateStats();
      });
    }
  }

  subscribeToUserData() {
    this.firebaseService.userData$.subscribe(userData => {
      if (userData) {
        this.userName = userData.displayName || 'User';
      }
    });
  }

  calculateStats() {
    const completed = this.habits.filter(h => h.completed).length;
    this.todayStats = {
      completedHabits: completed,
      totalHabits: this.habits.length,
      percentage: this.habits.length > 0 ? Math.round((completed / this.habits.length) * 100) : 0
    };
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  async logout() {
    try {
      await this.firebaseService.logout();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  }
}
