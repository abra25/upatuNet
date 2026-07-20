import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API } from '../api/api.config';

export type PaymentMethod = 'CASH' | 'MOBILE' | 'BANK';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface MarkPaidPayload {
  method: PaymentMethod;
  reference?: string | null;
  note?: string | null;
}

export interface MarkPaidResponse {
  message: string;
  paymentId: number;
  contributionId: number;
  amount: number;
  method: string;
  status: string;
  paidAt: string;
}

export interface PaymentDto {
  paymentId: number;
  contributionId: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string | null;
  note: string | null;
  paidAt: string | null;
  createdAt: string;
  createdBy: number | null;
  createdByName: string | null;
}

export interface AdminPaymentsPage {
  content: PaymentDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  constructor(private http: HttpClient) {}

  adminListAll(opts: {
    page: number;
    size: number;
    q?: string;
    status?: PaymentStatus | 'ALL';
    method?: PaymentMethod | 'ALL';
  }) {
    let params = new HttpParams()
      .set('page', String(opts.page ?? 0))
      .set('size', String(opts.size ?? 20));

    const q = (opts.q || '').trim();
    if (q) params = params.set('q', q);

    if (opts.status && opts.status !== 'ALL') params = params.set('status', opts.status);
    if (opts.method && opts.method !== 'ALL') params = params.set('method', opts.method);

    return this.http.get<AdminPaymentsPage>(API.payments.adminListAll, { params });
  }

  getByContribution(contributionId: number) {
    return this.http.get<PaymentDto>(API.payments.byContribution(contributionId));
  }

  markPaid(contributionId: number, payload: MarkPaidPayload) {
    return this.http.post<MarkPaidResponse>(API.payments.markPaid(contributionId), payload);
  }

  ping() {
    return this.http.get<{ ok: boolean; userId: number }>(API.payments.ping);
  }
}
