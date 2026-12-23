import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(Auth);
  const router = inject(Router);

  const token = authService.obtenerToken();

  if (token) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
