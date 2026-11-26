import { Component, OnChanges, computed, input, output, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { User, UserPayload, UserRole } from '../../models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
      <!-- Nombre -->
      <div>
        <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
          Nombre completo <span class="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          formControlName="name"
          placeholder="Ej. Juan Pérez"
          class="w-full px-3 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          [class.border-red-400]="nameInvalid()"
          [class.bg-red-50]="nameInvalid()"
          [class.border-gray-300]="!nameInvalid()"
        />
        @if (nameInvalid()) {
          <p class="mt-1 text-xs text-red-600">
            @if (form.get('name')?.hasError('required')) {
              El nombre es obligatorio.
            } @else if (form.get('name')?.hasError('minlength')) {
              El nombre debe tener al menos 2 caracteres.
            } @else if (form.get('name')?.hasError('maxlength')) {
              El nombre no puede exceder 80 caracteres.
            }
          </p>
        }
      </div>

      <!-- Correo -->
      <div>
        <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
          Correo electrónico <span class="text-red-500">*</span>
        </label>
        <input
          id="email"
          type="email"
          formControlName="email"
          placeholder="ejemplo@correo.com"
          class="w-full px-3 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          [class.border-red-400]="emailInvalid()"
          [class.bg-red-50]="emailInvalid()"
          [class.border-gray-300]="!emailInvalid()"
        />
        @if (emailInvalid()) {
          <p class="mt-1 text-xs text-red-600">
            @if (form.get('email')?.hasError('required')) {
              El correo es obligatorio.
            } @else if (form.get('email')?.hasError('email')) {
              Ingresa un correo electrónico válido.
            }
          </p>
        }
      </div>

      <!-- Rol y Estado en 2 columnas -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Rol -->
        <div>
          <label for="role" class="block text-sm font-medium text-gray-700 mb-1">
            Rol del usuario <span class="text-red-500">*</span>
          </label>
          <select
            id="role"
            formControlName="role"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="USER">USER (Estándar)</option>
            <option value="ADMIN">ADMIN (Administrador)</option>
          </select>
          @if (roleInvalid()) {
            <p class="mt-1 text-xs text-red-600">Selecciona un rol válido.</p>
          }
        </div>

        <!-- Estado Activo/Inactivo -->
        <div class="flex flex-col justify-center">
          <span class="block text-sm font-medium text-gray-700 mb-2">Estado</span>
          <label class="inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              formControlName="active"
              class="sr-only peer"
            />
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            <span class="ml-3 text-sm font-medium" [class.text-emerald-700]="form.get('active')?.value" [class.text-gray-500]="!form.get('active')?.value">
              @if (form.get('active')?.value) {
                Activo
              } @else {
                Inactivo
              }
            </span>
          </label>
        </div>
      </div>

      <!-- Botones de Acción -->
      <div class="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
        <button
          type="button"
          (click)="onCancel()"
          [disabled]="isSubmitting()"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          [disabled]="isSubmitting() || form.invalid"
          class="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          @if (isSubmitting()) {
            <span class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          }
          @if (isEdit()) {
            Actualizar Usuario
          } @else {
            Crear Usuario
          }
        </button>
      </div>
    </form>
  `,
})
export class UserFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  readonly user = input<User | null>(null);
  readonly isSubmitting = input<boolean>(false);

  readonly save = output<UserPayload>();
  readonly cancel = output<void>();

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['USER' as UserRole, [Validators.required]],
    active: [true],
  });

  readonly isEdit = computed(() => !!this.user());

  /** Carga los datos del usuario (modo edición) o los valores por defecto (modo creación). */
  ngOnChanges(): void {
    const currentUser = this.user();
    if (currentUser) {
      this.form.reset({
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
        active: currentUser.active,
      });
    } else {
      this.form.reset({ name: '', email: '', role: 'USER', active: true });
    }
  }

  nameInvalid(): boolean {
    const ctrl = this.form.get('name');
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  emailInvalid(): boolean {
    const ctrl = this.form.get('email');
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  roleInvalid(): boolean {
    const ctrl = this.form.get('role');
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.value;
    const payload: UserPayload = {
      name: (val.name ?? '').trim(),
      email: (val.email ?? '').trim(),
      role: (val.role as UserRole) ?? 'USER',
      active: val.active ?? true,
    };

    this.save.emit(payload);
  }

  onCancel(): void {
    this.form.reset({
      name: '',
      email: '',
      role: 'USER',
      active: true,
    });
    this.cancel.emit();
  }
}
