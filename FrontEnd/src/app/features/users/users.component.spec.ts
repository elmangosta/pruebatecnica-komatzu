import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { UsersComponent } from './users.component';
import { UserService } from './services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from './models/user.model';
import { AuditEvent } from './models/audit.model';

describe('UsersComponent', () => {
  let component: UsersComponent;
  let fixture: ComponentFixture<UsersComponent>;
  let userServiceMock: Record<string, ReturnType<typeof vi.fn>>;
  let notificationServiceMock: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn>; notifications: () => []; hasNotifications: () => boolean };

  const mockUsers: User[] = [
    { id: 1, name: 'Juan Perez', email: 'juan@test.com', role: 'ADMIN', active: true },
    { id: 2, name: 'Maria Gomez', email: 'maria@test.com', role: 'USER', active: false },
  ];

  const mockHistory: AuditEvent[] = [
    { date: '2026-11-26T11:00:00Z', action: 'USER_UPDATED', userId: 1 },
    { date: '2026-11-26T10:00:00Z', action: 'USER_CREATED', userId: 1 },
  ];

  beforeEach(async () => {
    userServiceMock = {
      queryUsers: vi.fn().mockReturnValue(of(mockUsers)),
      getUserAudit: vi.fn().mockReturnValue(of(mockHistory)),
      createUser: vi.fn().mockReturnValue(of({ id: 3, name: 'Nuevo', email: 'n@t.com', role: 'USER', active: true })),
      updateUser: vi.fn().mockReturnValue(of({ id: 1, name: 'Juan Editado', email: 'juan@test.com', role: 'ADMIN', active: true })),
      deleteUser: vi.fn().mockReturnValue(of(null)),
      reactivateUser: vi.fn().mockReturnValue(of({ id: 2, name: 'Maria Gomez', email: 'maria@test.com', role: 'USER', active: true })),
    };

    notificationServiceMock = {
      success: vi.fn(),
      error: vi.fn(),
      notifications: () => [],
      hasNotifications: () => false,
    };

    await TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: NotificationService, useValue: notificationServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse y cargar el listado sin filtros ni auditoría global', () => {
    expect(component).toBeTruthy();
    expect(userServiceMock['queryUsers']).toHaveBeenCalledWith({});
    expect(userServiceMock['getUserAudit']).not.toHaveBeenCalled();

    expect(component.users()).toEqual(mockUsers);
    expect(component.totalUsers()).toBe(2);
    expect(component.activeUsers()).toBe(1);
    expect(component.adminUsers()).toBe(1);
  });

  it('debe buscar con los filtros recibidos y conservarlos para recargas', () => {
    component.onSearch({ name: 'juan', active: true });

    expect(userServiceMock['queryUsers']).toHaveBeenLastCalledWith({ name: 'juan', active: true });

    component.onReactivate(mockUsers[1]);
    expect(userServiceMock['queryUsers']).toHaveBeenLastCalledWith({ name: 'juan', active: true });
  });

  it('debe abrir el modal de creación y crear el usuario', () => {
    component.onStartCreate();
    fixture.detectChanges();

    expect(component.isFormOpen()).toBe(true);
    expect(component.selectedUser()).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Nuevo usuario');

    component.onSaveUser({ name: 'Nuevo', email: 'n@t.com', role: 'USER', active: true });

    expect(userServiceMock['createUser']).toHaveBeenCalled();
    expect(component.isFormOpen()).toBe(false);
    expect(notificationServiceMock.success).toHaveBeenCalledWith(expect.stringContaining('creado con éxito'));
  });

  it('debe abrir el modal de edición con el usuario y actualizarlo', () => {
    component.onStartEdit(mockUsers[0]);
    fixture.detectChanges();

    expect(component.isFormOpen()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Editar usuario');

    component.onSaveUser({ name: 'Juan Editado', email: 'juan@test.com', role: 'ADMIN', active: true });

    expect(userServiceMock['updateUser']).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'Juan Editado' }));
    expect(component.isFormOpen()).toBe(false);
    expect(component.selectedUser()).toBeNull();
  });

  it('debe mantener el modal abierto si guardar falla', () => {
    userServiceMock['createUser'].mockReturnValue(throwError(() => ({ status: 409, message: 'Duplicado' })));
    component.onStartCreate();

    component.onSaveUser({ name: 'Nuevo', email: 'n@t.com', role: 'USER', active: true });

    expect(component.isFormOpen()).toBe(true);
    expect(component.isSubmitting()).toBe(false);
  });

  it('debe mostrar el historial del usuario en un modal titulado con su nombre', () => {
    component.onShowHistory(mockUsers[0]);
    fixture.detectChanges();

    expect(userServiceMock['getUserAudit']).toHaveBeenCalledWith(1);
    expect(component.historyEvents()).toEqual(mockHistory);

    const dialog: HTMLElement = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog.querySelector('h2')?.textContent).toContain('Juan Perez');
    expect(dialog.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(dialog.textContent).toContain('Usuario actualizado');

    component.onCloseHistory();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('debe manejar la confirmación y ejecución de eliminación (Soft Delete)', () => {
    const user = mockUsers[0];
    component.onPromptDelete(user);

    expect(component.userToDelete()).toEqual(user);
    expect(component.deleteDialogMessage()).toContain('Juan Perez');

    component.onConfirmDelete();

    expect(userServiceMock['deleteUser']).toHaveBeenCalledWith(1);
    expect(notificationServiceMock.success).toHaveBeenCalledWith(expect.stringContaining('desactivado con éxito'));
    expect(component.userToDelete()).toBeNull();
  });

  it('debe reactivar un usuario inactivo correctamente', () => {
    const inactiveUser = mockUsers[1];
    component.onReactivate(inactiveUser);

    expect(userServiceMock['reactivateUser']).toHaveBeenCalledWith(inactiveUser);
    expect(notificationServiceMock.success).toHaveBeenCalledWith(expect.stringContaining('reactivado correctamente'));
  });
});
