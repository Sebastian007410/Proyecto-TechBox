import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {

  const authService = inject(Auth);
  const router = inject(Router);

  const usuario = authService.obtenerUsuario();

  const rolesPermitidos = route.data['roles'] as number[];

  if (!usuario) {
    return router.createUrlTree(['/login']);
  }

  if (rolesPermitidos.includes(usuario.id_rol)) {
    return true;
  }

  return router.createUrlTree(['/']);
};
