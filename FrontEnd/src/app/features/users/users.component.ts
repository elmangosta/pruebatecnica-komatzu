import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { UserService } from './services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User, UserFilter, UserPayload } from './models/user.model';
import { AuditEvent } from './models/audit.model';
import { UserFormComponent } from './components/user-form/user-form.component';
import { UserTableComponent } from './components/user-table/user-table.component';
import { UserFiltersComponent } from './components/user-filters/user-filters.component';
import { UserAuditComponent } from './components/user-audit/user-audit.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { NotificationComponent } from '../../shared/components/notification/notification.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    UserFormComponent,
    UserTableComponent,
    UserFiltersComponent,
    UserAuditComponent,
    ConfirmDialogComponent,
    ModalComponent,
    NotificationComponent,
  ],
  template: `
    <div class="space-y-6">
      <!-- Encabezado con métricas del resultado actual -->
      <header class="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl p-6 text-white shadow-md">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Gestión de Usuarios</h1>
            <p class="text-blue-100 text-sm mt-1">
              Administración de cuentas de usuario, control de estado e historial de operaciones.
            </p>
          </div>

          <div class="flex items-center gap-3">
            <div class="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl text-center">
              <span class="block text-2xl font-bold">{{ totalUsers() }}</span>
              <span class="text-xs text-blue-200">Total</span>
            </div>
            <div class="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl text-center">
              <span class="block text-2xl font-bold text-emerald-300">{{ activeUsers() }}</span>
              <span class="text-xs text-blue-200">Activos</span>
            </div>
            <div class="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl text-center">
              <span class="block text-2xl font-bold text-purple-300">{{ adminUsers() }}</span>
              <span class="text-xs text-blue-200">Admins</span>
            </div>
          </div>
        </div>
      </header>

      <app-user-filters [isLoading]="isLoadingUsers()" (search)="onSearch($event)" />

      <app-user-table
        [users]="users()"
        [isLoading]="isLoadingUsers()"
        (create)="onStartCreate()"
        (edit)="onStartEdit($event)"
        (history)="onShowHistory($event)"
        (delete)="onPromptDelete($event)"
        (reactivate)="onReactivate($event)"
      />
    </div>

    <!-- Modal de creación / edición -->
    @if (isFormOpen()) {
      <app-modal
        [title]="selectedUser() ? 'Editar usuario' : 'Nuevo usuario'"
        [subtitle]="selectedUser() ? 'Modifica los datos del usuario seleccionado' : 'Ingresa los datos para registrar un nuevo usuario'"
        (close)="onCloseForm()"
      >
        <app-user-form
          [user]="selectedUser()"
          [isSubmitting]="isSubmitting()"
          (save)="onSaveUser($event)"
          (cancel)="onCloseForm()"
        />
      </app-modal>
    }

    <!-- Modal de historial de auditoría por usuario -->
    @if (historyUser(); as user) {
      <app-modal [title]="user.name" subtitle="Historial de auditoría" size="lg" (close)="onCloseHistory()">
        <app-user-audit [events]="historyEvents()" [isLoading]="isLoadingHistory()" />
      </app-modal>
    }

    <!-- Diálogo de Confirmación para Eliminación (Soft Delete) -->
    <app-confirm-dialog
      [isOpen]="!!userToDelete()"
      [title]="'Confirmar desactivación de usuario'"
      [message]="deleteDialogMessage()"
      (confirm)="onConfirmDelete()"
      (cancel)="onCancelDelete()"
    />

    <app-notification />
  `,
})
export class UsersComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly notificationService = inject(NotificationService);

  readonly users = signal<User[]>([]);
  readonly filter = signal<UserFilter>({});
  readonly isLoadingUsers = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);

  // Modal de formulario
  readonly isFormOpen = signal<boolean>(false);
  readonly selectedUser = signal<User | null>(null);

  // Modal de historial
  readonly historyUser = signal<User | null>(null);
  readonly historyEvents = signal<AuditEvent[]>([]);
  readonly isLoadingHistory = signal<boolean>(false);

  readonly userToDelete = signal<User | null>(null);

  // Métricas del resultado actual
  readonly totalUsers = computed(() => this.users().length);
  readonly activeUsers = computed(() => this.users().filter((u) => u.active).length);
  readonly adminUsers = computed(() => this.users().filter((u) => u.role === 'ADMIN').length);

  readonly deleteDialogMessage = computed(() => {
    const u = this.userToDelete();
    if (!u) return '';
    return `¿Estás seguro de que deseas desactivar a "${u.name}" (${u.email})? El usuario cambiará a estado Inactivo (Soft Delete).`;
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  /** Recarga el listado aplicando los filtros vigentes. */
  loadUsers(): void {
    this.isLoadingUsers.set(true);
    this.userService.queryUsers(this.filter()).subscribe({
      next: (data) => {
        this.users.set(data ?? []);
        this.isLoadingUsers.set(false);
      },
      error: () => this.isLoadingUsers.set(false),
    });
  }

  onSearch(filter: UserFilter): void {
    this.filter.set(filter);
    this.loadUsers();
  }

  // ─── Creación / edición ───────────────────────────────────────────────────
  onStartCreate(): void {
    this.selectedUser.set(null);
    this.isFormOpen.set(true);
  }

  onStartEdit(user: User): void {
    this.selectedUser.set(user);
    this.isFormOpen.set(true);
  }

  onCloseForm(): void {
    if (this.isSubmitting()) return;
    this.isFormOpen.set(false);
    this.selectedUser.set(null);
  }

  onSaveUser(payload: UserPayload): void {
    const editing = this.selectedUser();
    const request$ = editing
      ? this.userService.updateUser(editing.id, payload)
      : this.userService.createUser(payload);

    this.isSubmitting.set(true);
    request$.subscribe({
      next: (saved) => {
        this.isSubmitting.set(false);
        this.onCloseForm();
        this.notificationService.success(
          editing
            ? `Usuario "${saved.name}" actualizado correctamente.`
            : `Usuario "${saved.name}" creado con éxito.`
        );
        this.loadUsers();
      },
      // El interceptor notifica el error; el modal queda abierto para corregir.
      error: () => this.isSubmitting.set(false),
    });
  }

  // ─── Historial de auditoría ───────────────────────────────────────────────
  onShowHistory(user: User): void {
    this.historyUser.set(user);
    this.historyEvents.set([]);
    this.isLoadingHistory.set(true);
    this.userService.getUserAudit(user.id).subscribe({
      next: (events) => {
        this.historyEvents.set(events ?? []);
        this.isLoadingHistory.set(false);
      },
      error: () => this.isLoadingHistory.set(false),
    });
  }

  onCloseHistory(): void {
    this.historyUser.set(null);
  }

  // ─── Eliminación / reactivación ───────────────────────────────────────────
  onPromptDelete(user: User): void {
    this.userToDelete.set(user);
  }

  onCancelDelete(): void {
    this.userToDelete.set(null);
  }

  onConfirmDelete(): void {
    const user = this.userToDelete();
    if (!user) return;

    this.userToDelete.set(null);
    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.notificationService.success(`Usuario "${user.name}" desactivado con éxito.`);
        this.loadUsers();
      },
    });
  }

  onReactivate(user: User): void {
    this.userService.reactivateUser(user).subscribe({
      next: (reactivated) => {
        this.notificationService.success(`Usuario "${reactivated.name}" reactivado correctamente.`);
        this.loadUsers();
      },
    });
  }
}
