export type EstadoSesion =
  | 'REQUESTED' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED'
  | 'IN_SESSION' | 'COMPLETED' | 'REVIEWED';

export type ModalidadSesion = 'VIRTUAL' | 'PRESENCIAL';

export interface Sesion {
  id: number;
  estudianteId: number;
  estudianteNombre: string;
  tutorId: number;
  tutorNombre: string;
  materiaId: number;
  materiaCodigo: string;
  materiaNombre: string;
  fechaHora: string;
  fechaHoraFin: string;
  duracionMinutos: number;
  modalidad: ModalidadSesion;
  estado: EstadoSesion;
  enlaceOUbicacion: string | null;
  fechaCreacion: string;
  iniciableDesde: string | null;
  finalizableDesde: string | null;
  cancelableHasta: string | null;
}

export interface SesionRequest {
  tutorId: number;
  materiaId: number;
  fechaHora: string;
  duracionMinutos: number;
  modalidad: ModalidadSesion;
  enlaceOUbicacion: string | null;
}

export interface TutorResumen {
  id: number;
  nombreCompleto: string;
  promedioCalificacion: number;
  totalEvaluaciones: number;
}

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

export interface EvaluacionRequest {
  calificacion: number;
  comentario: string | null;
}

export interface Evaluacion {
  id: number;
  sesionId: number;
  calificacion: number;
  comentario: string | null;
  fechaCreacion: string;
}