import { Component, OnInit, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { ChatbotService } from '../../app/services/chatbot.service';

interface Message {
  from: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, HttpClientModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class ChatbotComponent implements OnInit {
  userMessage: string = '';
  messages: Message[] = [];
  loading: boolean = false;
  error: string = '';

  private chatbotService = inject(ChatbotService);
  private router = inject(Router);

  constructor() { }

  ngOnInit() {
    // Message de bienvenue
    this.messages.push({
      from: 'bot',
      text: 'Bonjour! Je suis votre assistant IA SmartLife. Comment puis-je vous aider à atteindre vos objectifs?',
      timestamp: new Date()
    });
  }

  async sendMessage() {
    if (!this.userMessage.trim()) {
      return;
    }

    // Ajouter le message de l'utilisateur
    this.messages.push({
      from: 'user',
      text: this.userMessage,
      timestamp: new Date()
    });

    const userInput = this.userMessage;
    this.userMessage = '';
    this.loading = true;
    this.error = '';

    try {
      // Appeler l'API du chatbot
      const response = await this.chatbotService.sendMessage(userInput).toPromise();
      
      // Extraire la réponse en fonction de l'API utilisée
      let botResponse = '';
      
      if (response?.candidates?.[0]?.content?.parts?.[0]?.text) {
        // Gemini API
        botResponse = response.candidates[0].content.parts[0].text;
      } else if (response?.choices?.[0]?.message?.content) {
        // OpenAI API
        botResponse = response.choices[0].message.content;
      } else {
        botResponse = 'Désolé, je n\'ai pas pu générer une réponse.';
      }

      this.messages.push({
        from: 'bot',
        text: botResponse,
        timestamp: new Date()
      });
    } catch (err: any) {
      console.error('Erreur chatbot:', err);
      this.messages.push({
        from: 'bot',
        text: 'Désolé, une erreur est survenue. Veuillez configurer votre clé API.',
        timestamp: new Date()
      });
    } finally {
      this.loading = false;
    }
  }

  clearChat() {
    this.messages = [{
      from: 'bot',
      text: 'Chat effacé. Comment puis-je vous aider?',
      timestamp: new Date()
    }];
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
