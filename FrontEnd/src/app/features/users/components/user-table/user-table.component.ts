import { Component, input, output } from '@angular/core';
import { User } from '../../models/user.model';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [LoadingComponent],
  template: `
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <!-- Header de la tabla -->
      <div class="p-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-gray-900">Listado de Usuarios</h2>
          <p class="text-xs text-gray-500 mt-0.5">
            Resultados: <span class="font-medium text-gray-800">{{ users().length }}</span>
          </p>
        </div>
        <button
          type="button"
          (click)="create.emit()"
          class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-1.5"
        >
          <span aria-hidden="true">＋</span>
          <span>Nuevo usuario</span>
        </button>
      </div>

      <!-- Estado de carga -->
      @if (isLoading()) {
        <div class="p-8">
          <app-loading variant="spinner" size="2.5rem" />
          <p class="text-center text-xs text-gray-500 mt-2">Cargando usuarios...</p>
        </div>
      } @else if (users().length === 0) {
        <!-- Estado vacío -->
        <div class="p-12 text-center">
          <div class="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-3 text-xl">
            👥
          </div>
          <h3 class="text-sm font-semibold text-gray-900">No se encontraron usuarios</h3>
          <p class="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Ajusta los filtros de búsqueda o crea un nuevo usuario.
          </p>
        </div>
      } @else {
        <!-- Tabla responsiva -->
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-gray-50/75 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th scope="col" class="py-3 px-4">Usuario</th>
                <th scope="col" class="py-3 px-4">Correo</th>
                <th scope="col" class="py-3 px-4">Rol</th>
                <th scope="col" class="py-3 px-4">Estado</th>
                <th scope="col" class="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (user of users(); track user.id) {
                <tr class="hover:bg-gray-50/50 transition-colors">
                  <!-- Nombre y avatar básico -->
                  <td class="py-3 px-4 whitespace-nowrap">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs uppercase select-none">
                        {{ user.name.slice(0, 2) }}
                      </div>
                      <span class="font-medium text-gray-900">{{ user.name }}</span>
                    </div>
                  </td>

                  <!-- Correo -->
                  <td class="py-3 px-4 whitespace-nowrap text-gray-600">
                    {{ user.email }}
                  </td>

                  <!-- Rol con badges -->
                  <td class="py-3 px-4 whitespace-nowrap">
                    @switch (user.role) {
                      @case ('ADMIN') {
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                          👑 ADMIN
                        </span>
                      }
                      @default {
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                          👤 USER
                        </span>
                      }
                    }
                  </td>

                  <!-- Estado Activo / Inactivo -->
                  <td class="py-3 px-4 whitespace-nowrap">
                    @if (user.active) {
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Activo
                      </span>
                    } @else {
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        Inactivo
                      </span>
                    }
                  </td>

                  <!-- Acciones condicionales -->
                  <td class="py-3 px-4 whitespace-nowrap text-right space-x-2">
                    <button
                      type="button"
                      (click)="history.emit(user)"
                      class="px-2.5 py-1 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 transition-colors"
                      title="Ver historial de auditoría"
                    >
                      Historial
                    </button>
                    <button
                      type="button"
                      (click)="edit.emit(user)"
                      class="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition-colors"
                      title="Editar usuario"
                    >
                      Editar
                    </button>

                    @if (user.active) {
                      <button
                        type="button"
                        (click)="delete.emit(user)"
                        class="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition-colors"
                        title="Desactivar usuario (Soft Delete)"
                      >
                        Eliminar
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="reactivate.emit(user)"
                        class="px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition-colors"
                        title="Reactivar usuario"
                      >
                        Reactivar
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class UserTableComponent {
  readonly users = input<User[]>([]);
  readonly isLoading = input<boolean>(false);

  readonly create = output<void>();
  readonly history = output<User>();
  readonly edit = output<User>();
  readonly delete = output<User>();
  readonly reactivate = output<User>();
}
