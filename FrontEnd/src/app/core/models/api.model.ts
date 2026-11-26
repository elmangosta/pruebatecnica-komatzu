/** Respuesta genérica paginada de la API */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Error normalizado */
export interface ApiError {
  status: number;
  message: string;
}

/** Parámetros de paginación */
export interface PaginationParams {
  page: number;
  pageSize: number;
}
