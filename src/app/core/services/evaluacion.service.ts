import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { EvaluacionRequest, EvaluacionResponse } from '../models/evaluacion.models';

@Injectable({
  providedIn: 'root'
})
export class EvaluacionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/sesiones';

  evaluar(sesionId: number, request: EvaluacionRequest): Observable<EvaluacionResponse> {
    return this.http.post<EvaluacionResponse>(`${this.apiUrl}/${sesionId}/evaluacion`, request);
  }
}
