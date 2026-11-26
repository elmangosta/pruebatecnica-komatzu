import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Ha ocurrido un error inesperado.';

      switch (error.status) {
        case 0:
          message = 'Sin conexión con el servidor. Verifica que el backend esté ejecutándose.';
          break;
        case 400:
          message = error.error?.message ?? (typeof error.error === 'string' ? error.error : 'Solicitud inválida. Revisa los datos enviados.');
          break;
        case 401:
          message = 'No autorizado. Por favor inicia sesión.';
          break;
        case 403:
          message = 'Acceso denegado.';
          break;
        case 404:
          message = error.error?.message ?? (typeof error.error === 'string' ? error.error : 'Recurso no encontrado.');
          break;
        case 409:
          message = error.error?.message ?? (typeof error.error === 'string' ? error.error : 'Conflicto: Ya existe un registro con esos datos.');
          break;
        case 422:
          message = error.error?.message ?? 'Datos no procesables.';
          break;
        case 500:
          message = 'Error interno del servidor.';
          break;
        default:
          message = `Error ${error.status}: ${error.statusText || 'Error en la petición'}`;
      }

      notification.error(message);
      return throwError(() => ({ status: error.status, message }));
    })
  );
};
