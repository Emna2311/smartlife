import { Component, OnInit, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FirebaseService } from '../../app/services/firebase.service';

interface Habit {
  id?: string;
  name: string;
  description?: string;
  category?: string;
  done: boolean;
  completed?: boolean;
  streak?: number;
  createdAt?: Date;
}

@Component({
  selector: 'app-habits',
  templateUrl: './habits.component.html',
  styleUrls: ['./habits.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class HabitsComponent implements OnInit {
  newHabit: string = '';
  habits: Habit[] = [];
  loading: boolean = false;
  error: string = '';
  selectedCategory: string = 'autre';

  private firebaseService = inject(FirebaseService);
  private router = inject(Router);

  constructor() { }

  ngOnInit() {
    this.loadHabits();
  }

  loadHabits() {
    const currentUser = this.firebaseService.getCurrentUser();
    if (currentUser) {
      this.firebaseService.getHabits(currentUser.uid).then(habits => {
        this.habits = habits.map(h => ({
          ...h,
          done: h.completed || false
        }));
      });
    }
  }

  async addHabit() {
    if (!this.newHabit.trim()) {
      this.error = 'Veuillez entrer une habitude';
      return;
    }

    const currentUser = this.firebaseService.getCurrentUser();
    if (!currentUser) return;

    this.loading = true;
    this.error = '';

    try {
      const habit = await this.firebaseService.addHabit(currentUser.uid, {
        name: this.newHabit,
        category: this.selectedCategory
      });
      
      this.habits.push({
        ...habit,
        done: false
      });
      
      this.newHabit = '';
      this.selectedCategory = 'autre';
    } catch (err: any) {
      this.error = err.message || 'Erreur lors de l\'ajout de l\'habitude';
    } finally {
      this.loading = false;
    }
  }

  async toggleHabit(habit: Habit) {
    const currentUser = this.firebaseService.getCurrentUser();
    if (!currentUser || !habit.id) return;

    try {
      await this.firebaseService.completeHabitToday(currentUser.uid, habit.id);
      habit.completed = !habit.completed;
      habit.done = habit.completed;
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour:', err);
    }
  }

  async deleteHabit(habit: Habit) {
    const currentUser = this.firebaseService.getCurrentUser();
    if (!currentUser || !habit.id) return;

    try {
      await this.firebaseService.deleteHabit(currentUser.uid, habit.id);
      this.habits = this.habits.filter(h => h.id !== habit.id);
    } catch (err: any) {
      console.error('Erreur lors de la suppression:', err);
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
