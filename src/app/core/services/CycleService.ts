import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API } from '../api/api.config';

export type CycleStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface ActiveCycleDto {
  cycleId: number;
  groupId: number;
  status: CycleStatus;
  contributionAmount: number;
  currency: string;
  startedAt?: string;
  // backend yako inaweza kuwa na fields nyingine — tunabaki flexible
  [k: string]: any;
}

export interface RoundSummaryDto {
  groupId: number;
  cycleId: number;
  roundNo: number;
  members: number;
  paidCount: number;
  unpaid: number;
  canConfirm: boolean;
  [k: string]: any;
}

export interface RoundContributionRow {
  contributionId?: number;
  userId?: number;
  userName?: string;
  amount?: number;
  paidAt?: string | null;
  paymentRef?: string | null;
  payoutId?: number | null;
  // backend yako ya cycleService.getRoundContributions inaweza kurudisha different shape
  [k: string]: any;
}

export interface StartCyclePayload {
  // startCycleRequest yako backend ina nini? (positionStrategy, startDate etc)
  // tumeweka flexible — utaongeza fields zako hapa
  [k: string]: any;
}

@Injectable({ providedIn: 'root' })
export class CycleService {
  constructor(private http: HttpClient) {}

  getActiveCycle(groupId: number) {
    return this.http.get<ActiveCycleDto>(API.cycle.active(groupId));
  }

  getRoundSummary(groupId: number) {
    return this.http.get<RoundSummaryDto>(API.cycle.roundSummary(groupId));
  }

  getRoundContributions(groupId: number, roundNo: number) {
    return this.http.get<any>(API.cycle.roundContributions(groupId, roundNo));
  }

  startCycle(groupId: number, payload: StartCyclePayload) {
    return this.http.post<any>(API.cycle.start(groupId), payload);
  }

  contribute(groupId: number, payload: { amount: number }) {
    return this.http.post<any>(API.cycle.contribute(groupId), payload);
  }

  confirmPayout(groupId: number) {
    return this.http.post<any>(API.cycle.confirmPayout(groupId), {});
  }

  history(groupId: number) {
    return this.http.get<any>(API.cycle.history(groupId));
  }

  details(groupId: number, cycleId: number) {
    return this.http.get<any>(API.cycle.details(groupId, cycleId));
  }
}