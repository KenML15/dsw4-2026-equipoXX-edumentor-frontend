import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Evaluacion, EvaluacionRequest, RecursoEstudio, RecursoEstudioRequest,
  Sesion, SesionRequest, TutorResumen
} from '../models/sesion.models';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/sesiones';

  listarMias(): Observable<Sesion[]> {
    return this.http.get<Sesion[]>(`${this.apiUrl}/mias`);
  }

  listarTutores(): Observable<TutorResumen[]> {
    return this.http.get<TutorResumen[]>(`${this.apiUrl}/tutores`);
  }

  solicitar(request: SesionRequest): Observable<Sesion> {
    return this.http.post<Sesion>(this.apiUrl, request);
  }

  aceptar(id: number): Observable<Sesion> {
    return this.http.put<Sesion>(`${this.apiUrl}/${id}/aceptar`, {});
  }

  rechazar(id: number): Observable<Sesion> {
    return this.http.put<Sesion>(`${this.apiUrl}/${id}/rechazar`, {});
  }

  cancelar(id: number): Observable<Sesion> {
    return this.http.put<Sesion>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  iniciar(id: number): Observable<Sesion> {
    return this.http.put<Sesion>(`${this.apiUrl}/${id}/iniciar`, {});
  }

  finalizar(id: number): Observable<Sesion> {
    return this.http.put<Sesion>(`${this.apiUrl}/${id}/finalizar`, {});
  }

  listarRecursos(sesionId: number): Observable<RecursoEstudio[]> {
    return this.http.get<RecursoEstudio[]>(`${this.apiUrl}/${sesionId}/recursos`);
  }

  agregarRecurso(sesionId: number, request: RecursoEstudioRequest): Observable<RecursoEstudio> {
    return this.http.post<RecursoEstudio>(`${this.apiUrl}/${sesionId}/recursos`, request);
  }

  evaluar(sesionId: number, request: EvaluacionRequest): Observable<Evaluacion> {
    return this.http.post<Evaluacion>(`${this.apiUrl}/${sesionId}/evaluacion`, request);
  }
}