import { Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { UserFilter, UserRole } from '../../models/user.model';

type RoleOption = '' | UserRole;
type StatusOption = '' | 'active' | 'inactive';

@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="bg-white rounded-xl border border-gray-200 shadow-sm p-5" aria-labelledby="filters-title">
      <h2 id="filters-title" class="text-sm font-bold text-gray-900 mb-4">Filtros de búsqueda</h2>

      <form [formGroup]="form" (ngSubmit)="onSearch()" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label for="filter-name" class="block text-xs font-medium text-gray-600 mb-1">Nombre</label>
            <input
              id="filter-name"
              type="text"
              formControlName="name"
              placeholder="Contiene..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label for="filter-email" class="block text-xs font-medium text-gray-600 mb-1">Correo</label>
            <input
              id="filter-email"
              type="text"
              formControlName="email"
              placeholder="Contiene..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label for="filter-role" class="block text-xs font-medium text-gray-600 mb-1">Rol</label>
            <select
              id="filter-role"
              formControlName="role"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="ADMIN">ADMIN</option>
              <option value="USER">USER</option>
            </select>
          </div>

          <div>
            <label for="filter-status" class="block text-xs font-medium text-gray-600 mb-1">Estado</label>
            <select
              id="filter-status"
              formControlName="status"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 mt-4">
          <button
            type="button"
            (click)="onClear()"
            [disabled]="isLoading()"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Limpiar
          </button>
          <button
            type="submit"
            [disabled]="isLoading()"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
          >
            Buscar
          </button>
        </div>
      </form>
    </section>
  `,
})
export class UserFiltersComponent {
  private readonly fb = inject(FormBuilder);

  readonly isLoading = input<boolean>(false);
  readonly search = output<UserFilter>();

  readonly form = this.fb.nonNullable.group({
    name: '',
    email: '',
    role: '' as RoleOption,
    status: '' as StatusOption,
  });

  onSearch(): void {
    this.search.emit(this.buildFilter());
  }

  onClear(): void {
    this.form.reset();
    this.search.emit({});
  }

  /** Convierte el formulario en un filtro, omitiendo los campos vacíos. */
  private buildFilter(): UserFilter {
    const { name, email, role, status } = this.form.getRawValue();
    const filter: UserFilter = {};
    if (name.trim()) filter.name = name.trim();
    if (email.trim()) filter.email = email.trim();
    if (role) filter.role = role;
    if (status) filter.active = status === 'active';
    return filter;
  }
}
