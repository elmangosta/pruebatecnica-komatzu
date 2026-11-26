export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export interface UserPayload {
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

/** Filtros de búsqueda enviados en el body de QUERY /api/users. Campos omitidos no filtran. */
export interface UserFilter {
  name?: string;
  email?: string;
  role?: UserRole;
  active?: boolean;
}
