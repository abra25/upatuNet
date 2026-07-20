import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from '../../../core/api/api.config';


export interface TrendPoint {
  date: string;     // YYYY-MM-DD
  count: number;
  amountPaid: number;
}
export interface MethodSplit {
  cash: number;
  mobile: number;
  bank: number;
}
export interface RecentPaymentItem {
  paymentId: number;
  contributionId: number;
  amount: number;
  method: string | null;
  status: string | null;
  reference: string | null;
  createdByName: string | null;
  createdAt: string;
  paidAt: string | null;
}

export interface DashboardSummary {
  totalUsers: number;
  totalGroups: number;
  totalPayments: number;
  totalPaidPayments: number;
  totalPendingPayments: number;
  totalFailedPayments: number;
  revenuePaid: number;
  last7DaysPayments: TrendPoint[];
  methodSplit: MethodSplit;
  recentPayments: RecentPaymentItem[];
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  constructor(private http: HttpClient) {}
  summary() {
    return this.http.get<DashboardSummary>(API.admin.dashboardSummary);
  }
}
