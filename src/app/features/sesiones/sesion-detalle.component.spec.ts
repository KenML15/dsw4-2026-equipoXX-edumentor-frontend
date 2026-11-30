import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { Sesion } from '../../core/models/sesion.models';
import { SesionDetalleComponent } from './sesion-detalle.component';

const SESION: Sesion = {
  id: 1,
  estudianteId: 1,
  estudianteNombre: 'Ana Estudiante',
  tutorId: 2,
  tutorNombre: 'Luis Tutor',
  materiaId: 1,
  materiaCodigo: 'IF0009',
  materiaNombre: 'Desarrollo de Software IV',
  fechaHora: '2026-11-30T08:00:00',
  fechaHoraFin: '2026-11-30T09:00:00',
  duracionMinutos: 60,
  modalidad: 'PRESENCIAL',
  estado: 'COMPLETED',
  enlaceOUbicacion: 'Aula 201',
  fechaCreacion: '2026-11-28T08:00:00',
  iniciableDesde: '2026-11-30T07:45:00',
  finalizableDesde: '2026-11-30T08:45:00',
  cancelableHasta: null
};

const RECURSOS = [{
  id: 10,
  sesionId: 1,
  autorId: 2,
  autorNombre: 'Luis Tutor',
  titulo: 'Guía de estudio',
  url: 'https://example.com/guia',
  descripcion: 'Repaso',
  fechaCreacion: '2026-11-28T09:00:00'
}];

const PERFIL_TUTOR = {
  id: 2,
  nombreCompleto: 'Luis Tutor',
  promedioCalificacion: 4.5,
  totalEvaluaciones: 2
};

const usuarioActual = signal({ id: 1 });

describe('SesionDetalleComponent', () => {
  let fixture: ComponentFixture<SesionDetalleComponent>;
  let component: SesionDetalleComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    usuarioActual.set({ id: 1 });
    await TestBed.configureTestingModule({
      imports: [SesionDetalleComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '1' })) }
        },
        {
          provide: AuthService,
          useValue: { currentUser: usuarioActual }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SesionDetalleComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne('http://localhost:8080/api/sesiones/1').flush(SESION);
    http.expectOne('http://localhost:8080/api/sesiones/1/recursos').flush(RECURSOS);
    http.expectOne('http://localhost:8080/api/tutores/2').flush(PERFIL_TUTOR);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('muestra la sesión y sus recursos a un participante', () => {
    expect(fixture.nativeElement.textContent).toContain('Desarrollo de Software IV');
    expect(fixture.nativeElement.querySelector('.resource-item h3')?.textContent).toContain('Guía de estudio');
    expect(fixture.nativeElement.querySelector('.resource-item a')?.getAttribute('href'))
      .toBe('https://example.com/guia');
  });

  it('muestra el promedio y el total de evaluaciones del tutor', () => {
    expect(fixture.nativeElement.textContent).toContain('Luis Tutor');
    expect(fixture.nativeElement.textContent).toContain('4.5 / 5');
    expect(fixture.nativeElement.textContent).toContain('2 evaluaciones');
  });

  it('expone cinco estrellas con nombre accesible y controles de radio', () => {
    const radios = Array.from(fixture.nativeElement.querySelectorAll('.rating-stars input[type="radio"]')) as HTMLInputElement[];

    expect(radios).toHaveLength(5);
    expect(radios.map(radio => radio.getAttribute('aria-label'))).toEqual([
      '1 de 5 estrellas',
      '2 de 5 estrellas',
      '3 de 5 estrellas',
      '4 de 5 estrellas',
      '5 de 5 estrellas'
    ]);
  });

  it('envía la evaluación, actualiza el estado y refresca el promedio del tutor', () => {
    component.evaluacionForm.setValue({ calificacion: 5, comentario: 'Muy útil' });

    component.enviarEvaluacion();
    const request = http.expectOne('http://localhost:8080/api/sesiones/1/evaluacion');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ calificacion: 5, comentario: 'Muy útil' });
    request.flush({
      id: 20,
      sesionId: 1,
      calificacion: 5,
      comentario: 'Muy útil',
      fechaCreacion: '2026-11-28T10:00:00'
    });

    const profileRequest = http.expectOne('http://localhost:8080/api/tutores/2');
    profileRequest.flush({ ...PERFIL_TUTOR, promedioCalificacion: 4.7, totalEvaluaciones: 3 });
    fixture.detectChanges();

    expect(component.sesion()?.estado).toBe('REVIEWED');
    expect(component.tutorPerfil()?.totalEvaluaciones).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Evaluación enviada correctamente.');
    expect(fixture.nativeElement.querySelector('#evaluacion-form-heading')).toBeNull();
  });

  it('requiere seleccionar una estrella antes de enviar', () => {
    component.evaluacionForm.controls.comentario.setValue('Comentario sin calificación');

    component.enviarEvaluacion();
    fixture.detectChanges();

    expect(component.evaluacionForm.controls.calificacion.invalid).toBe(true);
    expect(fixture.nativeElement.querySelector('#evaluacion-calificacion-error')?.textContent)
      .toContain('Selecciona una calificación');
    http.expectNone('http://localhost:8080/api/sesiones/1/evaluacion');
  });

  it('no permite que el tutor envíe una evaluación', () => {
    usuarioActual.set({ id: 2 });
    fixture.detectChanges();

    expect(component.puedeEvaluar()).toBe(false);
    expect(fixture.nativeElement.querySelector('#evaluacion-form-heading')).toBeNull();
  });

  it('envía el formulario y agrega el recurso a la lista', () => {
    component.recursoForm.setValue({
      titulo: 'Apuntes',
      url: 'https://example.com/apuntes',
      descripcion: ''
    });

    component.agregarRecurso();
    const request = http.expectOne('http://localhost:8080/api/sesiones/1/recursos');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      titulo: 'Apuntes',
      url: 'https://example.com/apuntes',
      descripcion: null
    });
    request.flush({
      id: 11,
      sesionId: 1,
      autorId: 1,
      autorNombre: 'Ana Estudiante',
      titulo: 'Apuntes',
      url: 'https://example.com/apuntes',
      descripcion: null,
      fechaCreacion: '2026-11-28T10:00:00'
    });
    fixture.detectChanges();

    expect(component.recursos().map(recurso => recurso.titulo)).toEqual(['Guía de estudio', 'Apuntes']);
    expect(fixture.nativeElement.textContent).toContain('Recurso agregado correctamente.');
  });

  it('rechaza una URL inválida antes de llamar a la API', () => {
    component.recursoForm.setValue({
      titulo: 'Apuntes',
      url: 'not-a-url',
      descripcion: ''
    });

    component.agregarRecurso();
    fixture.detectChanges();

    expect(component.recursoForm.controls.url.invalid).toBe(true);
    expect(fixture.nativeElement.querySelector('#recurso-url-error')?.textContent)
      .toContain('http:// o https://');
    http.expectNone('http://localhost:8080/api/sesiones/1/recursos');
  });
});
