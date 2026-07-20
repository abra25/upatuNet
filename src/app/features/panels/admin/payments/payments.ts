import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import {
  PaymentsService,
  PaymentMethod,
  PaymentDto,
  PaymentStatus,
} from '../../../../core/payments/payments-service';

type StatusFilter = PaymentStatus | 'ALL';
type MethodFilter = PaymentMethod | 'ALL';


@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule], // ✅ lazima kwa ngModel
  templateUrl: './payments.html',
  styleUrls: ['./payments.css', '../shared/admin-ui.css'],
})
export class Payments {
 private api = inject(PaymentsService);

  loading = false;

  // table data
  payments: PaymentDto[] = [];
  page = 0;
  size = 20;
  totalPages = 1;
  totalElements = 0;

  // filters
  q = '';
  status: StatusFilter = 'ALL';
  method: MethodFilter = 'ALL';

  // mark paid form
  mark = {
    contributionId: '',
    method: 'MOBILE' as PaymentMethod,
    reference: '',
    note: '',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;

    this.api
      .adminListAll({
        page: this.page,
        size: this.size,
        q: this.q,
        status: this.status,
        method: this.method,
      })
      .subscribe({
        next: (res) => {
          this.payments = res.content || [];
          this.page = res.page ?? 0;
          this.size = res.size ?? this.size;
          this.totalElements = res.totalElements ?? 0;
          this.totalPages = Math.max(1, res.totalPages ?? 1);
          this.loading = false;
        },
        error: async (err: any) => {
          this.loading = false;
          await Swal.fire({
            icon: 'error',
            title: 'Failed to load payments',
            text: err?.error?.message || 'Server error',
          });
        },
      });
  }

  search(): void {
    this.page = 0;
    this.load();
  }

  clearFilters(): void {
    this.q = '';
    this.status = 'ALL';
    this.method = 'ALL';
    this.page = 0;
    this.load();
  }

  prev(): void {
    if (this.page <= 0) return;
    this.page--;
    this.load();
  }

  next(): void {
    if (this.page >= this.totalPages - 1) return;
    this.page++;
    this.load();
  }

  onSizeChange(): void {
    this.page = 0;
    this.load();
  }

  private parseId(raw: string): number {
    const n = Number(String(raw ?? '').trim());
    return Number.isFinite(n) ? n : 0;
  }

  async markPaid(): Promise<void> {
    const id = this.parseId(this.mark.contributionId);
    if (!id) {
      await Swal.fire({ icon: 'warning', title: 'Missing', text: 'Weka Contribution ID sahihi.' });
      return;
    }

    const ok = await Swal.fire({
      icon: 'question',
      title: 'Mark as PAID?',
      text: `Contribution #${id} → ${this.mark.method}`,
      showCancelButton: true,
      confirmButtonText: 'Mark PAID',
      cancelButtonText: 'Cancel',
    });

    if (!ok.isConfirmed) return;

    this.loading = true;

    this.api
      .markPaid(id, {
        method: this.mark.method,
        reference: this.mark.reference?.trim() || null,
        note: this.mark.note?.trim() || null,
      })
      .subscribe({
        next: async (res) => {
          this.loading = false;
          await Swal.fire({
            icon: 'success',
            title: 'Done',
            text: `Marked PAID (Payment #${res.paymentId}).`,
            timer: 1000,
            showConfirmButton: false,
          });

          // refresh table
          this.load();
        },
        error: async (err: any) => {
          this.loading = false;
          const msg = err?.status === 409 ? 'Already marked as PAID.' : err?.error?.message || 'Server error';
          await Swal.fire({ icon: 'error', title: 'Failed', text: msg });
        },
      });
  }
}
