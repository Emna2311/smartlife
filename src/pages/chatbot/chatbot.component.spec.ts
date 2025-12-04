import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent {
  messages: {text: string, from: string}[] = [];
  userMessage = '';

  sendMessage() {
    if(this.userMessage.trim()){
      this.messages.push({text: this.userMessage, from: 'user'});
      // Réponse simple IA
      this.messages.push({text: 'IA: Je suis ton assistant SmartLife !', from: 'bot'});
      this.userMessage = '';
    }
  }
}
