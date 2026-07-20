import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from './AuthStore';
import { Role } from './role';

export const roleGuard = (allowed: Role[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthStore);
    const router = inject(Router);

    if (!auth.isLoggedIn()) {
      router.navigateByUrl('/login');
      return false;
    }

    const role = auth.role();
    if (!role || !allowed.includes(role)) {
      // ukitaka: mpe home ya role yake badala ya kukataa tu
      router.navigateByUrl('/login');
      return false;
    }

    return true;
  };
};
