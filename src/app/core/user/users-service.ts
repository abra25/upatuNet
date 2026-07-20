import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from '../api/api.config';

export type Role = 'SUPER_ADMIN' | 'GROUP_OWNER' | 'TREASURER' | 'MEMBER';
export type AppLanguage = 'EN' | 'SW';

export interface AppUser {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  role: Role;
  enabled: boolean;
  createdAt?: string;
  language?: AppLanguage | string | null;
}

export interface MeResponse { id: number; }

export interface UpdateMePayload { fullName: string; email: string | null; }
export interface UpdateMeResponse {
  message: string;
  userId: number;
  fullName: string;
  email: string | null;
}

export interface LanguageResponse { userId: number; language: string; }
export interface ChangeLanguagePayload { language: AppLanguage | string; }

// responses for admin actions
export interface ChangeRoleResponse { id: number; role: Role; }
export interface EnabledResponse { id: number; enabled: boolean; }

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(private http: HttpClient) {}

  /* ===================== SUPER_ADMIN ===================== */

  listAll() {
    return this.http.get<AppUser[]>(API.admin.listAll);
  }

  changeRole(id: number, role: Role) {
    return this.http.patch<ChangeRoleResponse>(API.users.updateRole(id), { role });
  }

  setEnabled(id: number, enabled: boolean) {
    return this.http.patch<EnabledResponse>(API.users.updateEnabled(id), { enabled });
  }

  remove(id: number) {
    return this.http.delete<{ message: string; id: number }>(API.users.delete(id));
  }

  /* ===================== LOGGED-IN USER ===================== */

  me() {
    return this.http.get<MeResponse>(API.users.me);
  }

  myGroups() {
    return this.http.get<any[]>(API.users.myGroups);
  }

  updateMe(payload: UpdateMePayload) {
    return this.http.put<UpdateMeResponse>(API.users.updateMe, payload);
  }

  /* ===================== LANGUAGE ===================== */

  getLanguage() {
    return this.http.get<LanguageResponse>(API.users.getLanguage);
  }

  changeLanguage(payload: ChangeLanguagePayload) {
    return this.http.put<LanguageResponse>(API.users.changeLanguage, payload);
  }
}
