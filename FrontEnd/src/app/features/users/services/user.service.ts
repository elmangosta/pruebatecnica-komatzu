import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { User, UserFilter, UserPayload } from '../models/user.model';
import { AuditEvent } from '../models/audit.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Busca usuarios aplicando filtros enviados en el body.
   * QUERY /api/users (método seguro e idempotente, como GET, pero con body)
   */
  queryUsers(filter: UserFilter = {}): Observable<User[]> {
    return this.http.request<User[]>('QUERY', `${this.baseUrl}/users`, { body: filter });
  }

  /**
   * Crea un nuevo usuario
   * POST /api/users
   */
  createUser(payload: UserPayload): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/users`, payload);
  }

  /**
   * Actualiza los datos de un usuario existente
   * PUT /api/users/{id}
   */
  updateUser(id: number, payload: UserPayload): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/${id}`, payload);
  }

  /**
   * Elimina un usuario (Soft Delete)
   * DELETE /api/users/{id} -> 204 sin contenido
   */
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${id}`);
  }

  /**
   * Reactiva un usuario inactivo conservando sus datos y estableciendo active = true
   * PUT /api/users/{id}
   */
  reactivateUser(user: User): Observable<User> {
    const payload: UserPayload = {
      name: user.name,
      email: user.email,
      role: user.role,
      active: true,
    };
    return this.updateUser(user.id, payload);
  }

  /**
   * Historial de auditoría de un usuario, desde el más reciente
   * GET /api/users/{id}/audit
   */
  getUserAudit(id: number): Observable<AuditEvent[]> {
    return this.http.get<AuditEvent[]>(`${this.baseUrl}/users/${id}/audit`);
  }
}
