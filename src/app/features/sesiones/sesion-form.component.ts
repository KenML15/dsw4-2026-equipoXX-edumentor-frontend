import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import {
  AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Materia } from '../../core/models/materia.models';
import { ModalidadSesion, SesionRequest, TutorResumen } from '../../core/models/sesion.models';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { I18nService } from '../../core/services/i18n.service';
import { MateriaService } from '../../core/services/materia.service';
import { SesionService } from '../../core/services/sesion.service';

function fechaFutura(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;
  return new Date(value).getTime() > Date.now() ? null : { pasada: true };
}

@Component({
  selector: 'app-sesion-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './sesion-form.component.html',
  styleUrl: './sesiones.css'
})
export class SesionFormComponent implements OnInit {
  private readonly sesionService = inject(SesionService);
  private readonly materiaService = inject(MateriaService);
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly tutores = signal<TutorResumen[]>([]);
  readonly materias = signal<Materia[]>([]);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.group({
    tutorId: this.fb.control<number | null>(null, Validators.required),
    materiaId: this.fb.control<number | null>(null, Validators.required),
    fechaHora: ['', [Validators.required, fechaFutura]],
    duracionMinutos: [60, [Validators.required, Validators.min(30), Validators.max(240)]],
    modalidad: this.fb.control<ModalidadSesion>('VIRTUAL', Validators.required),
    enlaceOUbicacion: ['', [Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.isLoading.set(true);
    this.sesionService.listarTutores().subscribe({
      next: data => this.tutores.set(data),
      error: err => this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'))
    });
    this.materiaService.listar(true).subscribe({
      next: data => { this.materias.set(data); this.isLoading.set(false); },
      error: err => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'));
      }
    });
  }

  isInvalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: SesionRequest = {
      tutorId: Number(raw.tutorId),
      materiaId: Number(raw.materiaId),
      fechaHora: raw.fechaHora.length === 16 ? `${raw.fechaHora}:00` : raw.fechaHora,
      duracionMinutos: Number(raw.duracionMinutos),
      modalidad: raw.modalidad,
      enlaceOUbicacion: raw.enlaceOUbicacion.trim() ? raw.enlaceOUbicacion.trim() : null
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.sesionService.solicitar(payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/sesiones']);
      },
      error: err => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'));
      }
    });
  }
}