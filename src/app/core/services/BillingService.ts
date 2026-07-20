import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from '../api/api.config';

export interface BillingSummaryResponse {
  groupId: number;
  cycleId: number;
  roundNo: number;
  members: number;
  paidCount: number;
  unpaid: number;
  canConfirm: boolean;
}

export interface ContributionBillingItem {
  contributionId: number;
  groupId: number;
  cycleId: number;
  roundNo: number;

  userId: number;
  userName: string;

  amount: number;
  paidAt: string | null;

  payoutId: number | null;

  isPaid: boolean;
  paymentId: number | null;
  paymentMethod: string | null;
  paymentPaidAt: string | null;
}

export interface UnpaidUserRow {
  userId: number;
  userName: string;
  position: number;
  cycleId: number;
  roundNo: number;
  amountRequired: number;
}

export interface UnpaidResponse {
  groupId: number;
  cycleId: number;
  roundNo: number;
  unpaidCount: number;
  unpaid: UnpaidUserRow[];
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  constructor(private http: HttpClient) {}

  summary(groupId: number) {
    return this.http.get<BillingSummaryResponse>(API.billing.summary(groupId));
  }

  round(groupId: number, roundNo: number) {
    return this.http.get<ContributionBillingItem[]>(API.billing.round(groupId, roundNo));
  }

  unpaid(groupId: number) {
    return this.http.get<UnpaidResponse>(API.billing.unpaid(groupId));
  }
}