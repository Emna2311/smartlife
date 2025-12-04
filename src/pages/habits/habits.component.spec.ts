import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './habits.component.html',
  styleUrls: ['./habits.component.css']
})
export class HabitsComponent {
  habits: {name: string, done: boolean}[] = [];
  newHabit = '';

  addHabit() {
    if(this.newHabit.trim()){
      this.habits.push({name: this.newHabit, done: false});
      this.newHabit = '';
    }
  }

  toggleDone(habit: any) {
    habit.done = !habit.done;
  }
}

