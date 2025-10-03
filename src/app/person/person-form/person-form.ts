import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormGroup,
  AbstractControl
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PersonService } from '../person.service';
import { PersonDTO, StudentDTO, ProfessorDTO } from '../person.model';
import { StudentService } from '../student.service';
import { ProfessorService } from '../professor.service';

@Component({
  selector: 'app-person-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './person-form.html',
  styleUrls: ['./person-form.scss'],
})
export class PersonForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PersonService);
  private studentSvc = inject(StudentService);
  private professorSvc = inject(ProfessorService);

  apiErrors: string[] = [];

  id?: number;
  loading = false;

  roles = ['PEND', 'PROF', 'STUD'] as const;

  form = this.fb.group({
    documentId: ['', [Validators.required, Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phoneNumber: ['', [Validators.maxLength(20)]],
    emailAddress: ['', [Validators.email, Validators.maxLength(100)]],
    role: ['', [Validators.required, Validators.pattern(/^(PEND|PROF|STUD)$/)]],
    address: this.fb.group({
      street: ['', [Validators.required, Validators.maxLength(100)]],
      city: ['', [Validators.required, Validators.maxLength(50)]],
      state: ['', [Validators.maxLength(50)]],
      postalCode: ['', [Validators.maxLength(20)]],
      country: ['', [Validators.maxLength(50)]],
    }),

    // Student (solo si role = STUD)
    student: this.fb.group({
      studentNumber: ['', [Validators.maxLength(20)]],
      averageMark: [null as number | null, []], // validamos con custom
    }),

    // Professor (solo si role = PROF)
    professor: this.fb.group({
      professorNumber: ['', [Validators.maxLength(20)]],
      salary: [null as number | null, []],
    }),
  });

  private clearServerErrors(ctrl: AbstractControl | null = this.form): void {
  if (!ctrl) return;
  if (ctrl instanceof FormGroup) {
    Object.values(ctrl.controls).forEach(c => this.clearServerErrors(c));
  } else {
    const errs = ctrl.errors;
    if (errs?.['server']) {
      const { server, ...rest } = errs;
      const newErrs = Object.keys(rest).length ? rest : null;
      ctrl.setErrors(newErrs);
    }
  }
}

private setFieldServerError(path: string, message: string) {
  const c = this.form.get(path);
  if (c) {
    const errs = c.errors ?? {};
    c.setErrors({ ...errs, server: message });
  } else {
    // si no existe el control, lo mostramos como error general
    this.apiErrors.push(`${path}: ${message}`);
  }
}

private handleApiError(err: HttpErrorResponse) {
  this.apiErrors = [];
  // Formatos comunes de Spring:
  const body = err.error;

  // 1) ConstraintViolationProblem (violations)
  if (body?.violations?.length) {
    for (const v of body.violations) {
      const path = (v.propertyPath ?? '').toString();
      const msg = v.message || 'Invalid';
      path ? this.setFieldServerError(path, msg) : this.apiErrors.push(msg);
    }
    return;
  }

  // 2) Array errors: [{field, message}] o similar
  if (Array.isArray(body?.errors)) {
    for (const e of body.errors) {
      const path = e.field || e.path || e.name;
      const msg = e.defaultMessage || e.message || String(e);
      path ? this.setFieldServerError(path, msg) : this.apiErrors.push(msg);
    }
    return;
  }

  // 3) fieldErrors como objeto { field: "mensaje" }
  if (body?.fieldErrors && typeof body.fieldErrors === 'object') {
    for (const [path, msg] of Object.entries(body.fieldErrors)) {
      this.setFieldServerError(path, String(msg));
    }
    return;
  }

  // 4) Mensaje suelto (p. ej. 409 Conflict por unique)
  const msg = body?.message || err.statusText || 'Unexpected error';
  if (err.status === 409 || /unique|duplicate|document/i.test(msg)) {
    this.setFieldServerError('documentId', msg);
  } else {
    this.apiErrors.push(msg);
  }
}

  // ---- Validadores custom ----
  private markRangeValidator = (ctrl: AbstractControl) => {
    const v = Number(ctrl.value);
    if (ctrl.value === null || ctrl.value === '' || Number.isNaN(v)) return { range: true };
    return v >= 0 && v <= 5 ? null : { range: true };
  };

  // Habilita/limpia/deshabilita subformularios según el rol
  private updateSubformsForRole(role: string | null) {
    // Student
    const sGroup = this.form.get('student') as FormGroup;
    const sn = this.form.get('student.studentNumber');
    const am = this.form.get('student.averageMark');

    // Professor
    const pGroup = this.form.get('professor') as FormGroup;
    const pn = this.form.get('professor.professorNumber');
    const sal = this.form.get('professor.salary');

    if (role === 'STUD') {
      // Student ON
      sGroup.enable({ emitEvent: false });
      sn?.setValidators([Validators.required, Validators.maxLength(20)]);
      am?.setValidators([this.markRangeValidator]);
      sn?.updateValueAndValidity({ emitEvent: false });
      am?.updateValueAndValidity({ emitEvent: false });

      // Professor OFF
      pn?.clearValidators();
      sal?.clearValidators();
      pn?.setValue('', { emitEvent: false });
      sal?.setValue(null, { emitEvent: false });
      pGroup.disable({ emitEvent: false });

    } else if (role === 'PROF') {
      // Professor ON
      pGroup.enable({ emitEvent: false });
      pn?.setValidators([Validators.required, Validators.maxLength(20)]);
      sal?.setValidators([Validators.required, Validators.min(0)]);
      pn?.updateValueAndValidity({ emitEvent: false });
      sal?.updateValueAndValidity({ emitEvent: false });

      // Student OFF
      sn?.clearValidators();
      am?.clearValidators();
      sn?.setValue('', { emitEvent: false });
      am?.setValue(null, { emitEvent: false });
      sGroup.disable({ emitEvent: false });

    } else {
      // PEND: ambos OFF
      sn?.clearValidators();
      am?.clearValidators();
      pn?.clearValidators();
      sal?.clearValidators();

      sn?.setValue('', { emitEvent: false });
      am?.setValue(null, { emitEvent: false });
      pn?.setValue('', { emitEvent: false });
      sal?.setValue(null, { emitEvent: false });

      sGroup.disable({ emitEvent: false });
      pGroup.disable({ emitEvent: false });
    }
  }

  ngOnInit(): void {
    // Estado inicial
    this.updateSubformsForRole(this.form.get('role')?.value ?? null);

    // Reaccionar a cambios de rol
    this.form.get('role')?.valueChanges.subscribe(v => this.updateSubformsForRole(v));

    // Edición
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.load(this.id);
    }
  }

  private load(id: number) {
    this.loading = true;
    this.service.get(id).subscribe({
      next: (dto) => {
        this.form.patchValue(dto);
        this.updateSubformsForRole(dto.role ?? null);

        if (dto.role === 'STUD') {
          this.studentSvc.get(id).subscribe({
            next: (s) => {
              this.form.get('student')?.patchValue({
                studentNumber: s.studentNumber,
                averageMark: s.averageMark
              });
            },
            error: (err) => { console.error(err); },
            complete: () => { this.loading = false; }
          });
        } else if (dto.role === 'PROF') {
          this.professorSvc.get(id).subscribe({
            next: (p) => {
              this.form.get('professor')?.patchValue({
                professorNumber: p.professorNumber,
                salary: p.salary
              });
            },
            error: (err) => { console.error(err); },
            complete: () => { this.loading = false; }
          });
        } else {
          this.loading = false;
        }
      },
      error: (err) => { console.error(err); this.loading = false; }
    });
  }

  save() {
    this.clearServerErrors();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.value as any;
    const role = raw.role as 'PEND' | 'PROF' | 'STUD' | '';

    this.loading = true;

    // ---- STUD ----
    if (role === 'STUD') {
      const snCtrl = this.form.get('student.studentNumber');
      const amCtrl = this.form.get('student.averageMark');

      const sn = (raw.student?.studentNumber ?? '').trim();
      const am = Number(raw.student?.averageMark);

      let hasError = false;
      if (!sn) { snCtrl?.setErrors({ required: true }); hasError = true; }
      if (Number.isNaN(am) || am < 0 || am > 5) { amCtrl?.setErrors({ range: true }); hasError = true; }
      if (hasError) { this.loading = false; return; }

      const dto: StudentDTO = {
        id: this.id,
        documentId: raw.documentId,
        name: raw.name,
        phoneNumber: raw.phoneNumber,
        emailAddress: raw.emailAddress,
        role: 'STUD',
        address: raw.address,
        studentNumber: sn,
        averageMark: am
      };

      const obs = this.id
        ? this.studentSvc.update(this.id, dto)
        : this.studentSvc.create(dto);

      obs.subscribe({
        next: () => { this.loading = false; this.router.navigate(['/persons']); },
        error: (err: HttpErrorResponse) => { this.loading = false; this.handleApiError(err); }
      });
      return;
    }

    // ---- PROF ----
    if (role === 'PROF') {
      const pnCtrl = this.form.get('professor.professorNumber');
      const salCtrl = this.form.get('professor.salary');

      const pn = (raw.professor?.professorNumber ?? '').trim();
      const sal = Number(raw.professor?.salary);

      let hasError = false;
      if (!pn) { pnCtrl?.setErrors({ required: true }); hasError = true; }
      if (Number.isNaN(sal) || sal < 0) { salCtrl?.setErrors({ min: true }); hasError = true; }
      if (hasError) { this.loading = false; return; }

      const dto: ProfessorDTO = {
        id: this.id,
        documentId: raw.documentId,
        name: raw.name,
        phoneNumber: raw.phoneNumber,
        emailAddress: raw.emailAddress,
        role: 'PROF',
        address: raw.address,
        professorNumber: pn,
        salary: sal
      };

      const obs = this.id
        ? this.professorSvc.update(this.id, dto)
        : this.professorSvc.create(dto);

      obs.subscribe({
        next: () => { this.loading = false; this.router.navigate(['/persons']); }, 
        error: (err: HttpErrorResponse) => { this.loading = false; this.handleApiError(err); }
      });
      return;
    }

    // ---- PEND (persona común) ----
    const dto = raw as PersonDTO;
    const obs = this.id
      ? this.service.update(this.id, dto)
      : this.service.create(dto);

    obs.subscribe({
      next: () => { this.loading = false; this.router.navigate(['/persons']); },
      error: (err: HttpErrorResponse) => { this.loading = false; this.handleApiError(err); }
    });
  }
}
