import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const headersInterceptor: HttpInterceptorFn = (req, next) => {
  const isApiUrl = req.url.startsWith(environment.apiUrl) || req.url.startsWith('/api') || req.url.includes('/api/');
  const apiReq = isApiUrl
    ? req.clone({
        setHeaders: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      })
    : req;

  return next(apiReq);
};
