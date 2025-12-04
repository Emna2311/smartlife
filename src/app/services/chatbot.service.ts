import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private http = inject(HttpClient);
  // Remplacer avec votre clé API Gemini
  private apiKey = 'YOUR_GEMINI_API_KEY';
  private apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  sendMessage(userMessage: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const body = {
      contents: [{
        parts: [{
          text: userMessage
        }]
      }]
    };

    return this.http.post(
      `${this.apiUrl}?key=${this.apiKey}`,
      body,
      { headers }
    );
  }

  // Alternative: Utiliser une API OpenAI
  sendMessageWithOpenAI(userMessage: string): Observable<any> {
    const apiKey = 'YOUR_OPENAI_API_KEY';
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    });

    const body = {
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: userMessage }],
      max_tokens: 500
    };

    return this.http.post(
      'https://api.openai.com/v1/chat/completions',
      body,
      { headers }
    );
  }
}
