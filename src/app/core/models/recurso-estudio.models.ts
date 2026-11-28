export interface RecursoEstudio {
  id: number;
  sesionId: number;
  autorId: number;
  autorNombre: string;
  titulo: string;
  url: string;
  descripcion: string | null;
  fechaCreacion: string;
}

export interface RecursoEstudioRequest {
  titulo: string;
  url: string;
  descripcion: string | null;
}
