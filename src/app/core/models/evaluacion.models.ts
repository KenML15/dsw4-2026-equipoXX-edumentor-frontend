export interface EvaluacionRequest {
  calificacion: number;
  comentario: string | null;
}

export interface EvaluacionResponse {
  id: number;
  sesionId: number;
  calificacion: number;
  comentario: string | null;
  fechaCreacion: string;
}
