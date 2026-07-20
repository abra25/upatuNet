import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from '../../api/api.config';

export interface GroupAdminRow {
  id: number;
  name: string;
  description: string | null;
  contributionAmount: number;
  currency: string;
  inviteCode: string;
  enabled: boolean;
  createdAt: string;
  membersCount: number;
}
export interface GroupAdminRow {
  id: number;
  name: string;
  description: string | null;
  contributionAmount: number;
  currency: string;
  inviteCode: string;
  enabled: boolean;
  createdAt: string;
  membersCount: number;
}

export interface GroupMemberRow {
  userId: number;
  fullName: string;
  phone: string;
  role: 'OWNER' | 'TREASURER' | 'MEMBER';
  status: 'ACTIVE' | 'LEFT' | 'REMOVED';
}

export interface GroupInfo {
  id: number;
  name: string;
  description: string | null;
  currency: string;
  contributionAmount: number;
  inviteCode?: string; // details endpoint yako inaweza isirudishe inviteCode
  myRole?: string;
}

@Injectable({ providedIn: 'root' })
export class GroupsService {
  constructor(private http: HttpClient) {}

   myGroups() {
    return this.http.get<any[]>(API.groups.listMine);
 }

  // SUPER_ADMIN only
  adminListAll() {
    return this.http.get<GroupAdminRow[]>(API.groups.adminListAll);
  }

  setEnabled(groupId: number, enabled: boolean) {
    return this.http.patch<{ id: number; enabled: boolean }>(API.groups.setEnabled(groupId), { enabled });
  }

  remove(groupId: number) {
    return this.http.delete<{ message: string; groupId: number }>(API.groups.delete(groupId));
  }

   // ✅ group details
  getGroup(groupId: number) {
    return this.http.get<GroupInfo>(API.groups.details(groupId));
  }

  // ✅ members list (need backend GET /groups/{groupId}/members)
  getMembers(groupId: number) {
    return this.http.get<GroupMemberRow[]>(API.groups.members(groupId));
  }

  // ✅ remove member (you already have DELETE endpoint)
  removeMember(groupId: number, memberUserId: number) {
    return this.http.delete(API.groups.removeMember(groupId, memberUserId));
  }
}
