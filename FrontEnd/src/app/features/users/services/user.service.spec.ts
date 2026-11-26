import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { User, UserPayload } from '../models/user.model';
import { AuditEvent } from '../models/audit.model';

describe('UserService', () => {
  let service: UserService;
  let httpTesting: HttpTestingController;

  const mockUsers: User[] = [
    { id: 1, name: 'Alice Smith', email: 'alice@example.com', role: 'ADMIN', active: true },
    { id: 2, name: 'Bob Jones', email: 'bob@example.com', role: 'USER', active: false },
  ];

  const mockAuditEvents: AuditEvent[] = [
    { date: '2026-11-26T12:00:00Z', action: 'USER_CREATED', userId: 1 },
    { date: '2026-11-26T12:05:00Z', action: 'USER_DELETED', userId: 2 },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UserService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(UserService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('debe instanciarse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('QUERY /api/users - debe enviar los filtros en el body', () => {
    service.queryUsers({ name: 'ali', role: 'ADMIN', active: true }).subscribe((users) => {
      expect(users).toEqual([mockUsers[0]]);
    });

    const req = httpTesting.expectOne('/api/users');
    expect(req.request.method).toBe('QUERY');
    expect(req.request.body).toEqual({ name: 'ali', role: 'ADMIN', active: true });
    req.flush([mockUsers[0]]);
  });

  it('QUERY /api/users - sin filtros envía un body vacío y lista todos', () => {
    service.queryUsers().subscribe((users) => {
      expect(users).toEqual(mockUsers);
    });

    const req = httpTesting.expectOne('/api/users');
    expect(req.request.method).toBe('QUERY');
    expect(req.request.body).toEqual({});
    req.flush(mockUsers);
  });

  it('POST /api/users - debe crear un nuevo usuario y retornar el creado', () => {
    const payload: UserPayload = {
      name: 'Carlos Gomez',
      email: 'carlos@example.com',
      role: 'USER',
      active: true,
    };

    const createdUser: User = { id: 3, ...payload };

    service.createUser(payload).subscribe((res) => {
      expect(res).toEqual(createdUser);
      expect(res.id).toBe(3);
    });

    const req = httpTesting.expectOne('/api/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(createdUser, { status: 201, statusText: 'Created' });
  });

  it('PUT /api/users/{id} - debe actualizar un usuario existente', () => {
    const payload: UserPayload = {
      name: 'Alice Updated',
      email: 'alice@example.com',
      role: 'ADMIN',
      active: true,
    };

    const updatedUser: User = { id: 1, ...payload };

    service.updateUser(1, payload).subscribe((res) => {
      expect(res).toEqual(updatedUser);
      expect(res.name).toBe('Alice Updated');
    });

    const req = httpTesting.expectOne('/api/users/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(updatedUser);
  });

  it('DELETE /api/users/{id} - debe responder 204 sin contenido para Soft Delete', () => {
    let completed = false;

    service.deleteUser(1).subscribe({
      next: () => {
        completed = true;
      },
    });

    const req = httpTesting.expectOne('/api/users/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });

  it('reactivateUser - debe ejecutar PUT conservando los datos y estableciendo active = true', () => {
    const inactiveUser: User = {
      id: 2,
      name: 'Bob Jones',
      email: 'bob@example.com',
      role: 'USER',
      active: false,
    };

    const expectedReactivated: User = {
      ...inactiveUser,
      active: true,
    };

    service.reactivateUser(inactiveUser).subscribe((res) => {
      expect(res.active).toBe(true);
    });

    const req = httpTesting.expectOne('/api/users/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: 'Bob Jones',
      email: 'bob@example.com',
      role: 'USER',
      active: true,
    });
    req.flush(expectedReactivated);
  });

  it('GET /api/users/{id}/audit - debe retornar el historial del usuario', () => {
    service.getUserAudit(1).subscribe((events) => {
      expect(events).toHaveLength(2);
      expect(events[0].action).toBe('USER_CREATED');
    });

    const req = httpTesting.expectOne('/api/users/1/audit');
    expect(req.request.method).toBe('GET');
    req.flush(mockAuditEvents);
  });
});
