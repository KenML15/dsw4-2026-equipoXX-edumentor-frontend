import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TutorResumen } from '../models/sesion.models';

@Injectable({
  providedIn: 'root'
})
export class TutorPerfilService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/tutores';

  obtenerPerfil(tutorId: number): Observable<TutorResumen> {
    return this.http.get<TutorResumen>(`${this.apiUrl}/${tutorId}`);
  }
}
