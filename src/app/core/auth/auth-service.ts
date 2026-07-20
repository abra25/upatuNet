import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenStore } from './token.store';
import { API } from '../api/api.config';
import { tap } from 'rxjs';


export interface LoginRequest { phone: string; password: string; }
export interface LoginResponse { token: string; userId: number; role: string; }
export interface RegisterRequest { fullName: string; phone: string; password: string; }
export interface RegisterResponse { token: string; userId: number; role: string; }


@Injectable({
  providedIn: 'root',
})
export class AuthService {
 constructor(private http: HttpClient, private tokenStore: TokenStore) {}

  login(payload: LoginRequest) {
    return this.http.post<LoginResponse>(API.auth.login, payload).pipe(
      tap(res => this.tokenStore.set(res.token))
    );
  }

  register(payload: RegisterRequest) {
    return this.http.post<RegisterResponse>(API.auth.register, payload).pipe(
      tap(res => this.tokenStore.set(res.token))
    );
  }

  logout() { this.tokenStore.clear(); }
}
