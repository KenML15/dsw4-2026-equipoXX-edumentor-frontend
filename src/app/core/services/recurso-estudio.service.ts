import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RecursoEstudio, RecursoEstudioRequest } from '../models/recurso-estudio.models';

@Injectable({
  providedIn: 'root'
})
export class RecursoEstudioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/sesiones';

  listarPorSesion(sesionId: number): Observable<RecursoEstudio[]> {
    return this.http.get<RecursoEstudio[]>(`${this.apiUrl}/${sesionId}/recursos`);
  }

  agregar(sesionId: number, request: RecursoEstudioRequest): Observable<RecursoEstudio> {
    return this.http.post<RecursoEstudio>(`${this.apiUrl}/${sesionId}/recursos`, request);
  }
}
