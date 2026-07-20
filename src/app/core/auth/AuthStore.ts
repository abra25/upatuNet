import { Injectable } from '@angular/core';
import { Role } from './role';

type AuthState = { token: string | null; role: Role | null; userId: number | null };

@Injectable({ providedIn: 'root' })
export class AuthStore {
  [x: string]: any;
  private state: AuthState = {
    token: localStorage.getItem('token'),
    role: (localStorage.getItem('role') as Role) || null,
    userId: localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null,
  };

  token() { return this.state.token; }
  role() { return this.state.role; }
  userId() { return this.state.userId; }
  isLoggedIn() { return !!this.state.token; }

  setAuth(token: string, role: Role, userId: number) {
    this.state = { token, role, userId };
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('userId', String(userId));
  }

  clear() {
    this.state = { token: null, role: null, userId: null };
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
  }
}
