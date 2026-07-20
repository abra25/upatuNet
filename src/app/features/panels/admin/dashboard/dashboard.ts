import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';  
import { Subject, takeUntil } from 'rxjs';
import { AdminDashboardService, DashboardSummary, TrendPoint } from '../admin-dashboard.service';

type StatusKey = 'PAID' | 'PENDING' | 'FAILED';

type LineDot = { cx: number; cy: number };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css', '../shared/admin-ui.css'],
})
export class Dashboard implements OnInit, OnDestroy {
  private api = inject(AdminDashboardService);
  private destroy$ = new Subject<void>();

  loading = false;
  errorMsg = '';

  data: DashboardSummary | null = null;

  // derived
  paidRate = 0; // %
  statusSplit: Record<StatusKey, number> = { PAID: 0, PENDING: 0, FAILED: 0 };

  // chart computed (for template)
  trendMaxCount = 1;
  trendLine = ''; // polyline points
  trendDots: LineDot[] = []; // circles coords
  trendLabels: { x: number; text: string }[] = []; // x labels

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';

    this.api
      .summary()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          this.data = d;

          const total = Math.max(1, d.totalPayments || 0);
          this.paidRate = Math.round(((d.totalPaidPayments || 0) / total) * 100);

          this.statusSplit = {
            PAID: d.totalPaidPayments || 0,
            PENDING: d.totalPendingPayments || 0,
            FAILED: d.totalFailedPayments || 0,
          };

          this.buildTrendChart(d.last7DaysPayments || []);
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.errorMsg = err?.error?.message || 'Failed to load dashboard.';
        },
      });
  }

  private buildTrendChart(list: TrendPoint[]): void {
    // svg box
    const w = 560;
    const h = 160;
    const pad = 18;

    if (!list.length) {
      this.trendMaxCount = 1;
      this.trendLine = '';
      this.trendDots = [];
      this.trendLabels = [];
      return;
    }

    this.trendMaxCount = Math.max(...list.map((x) => x.count || 0), 1);

    const n = list.length;
    const denom = Math.max(1, n - 1);

    const xAt = (i: number) => pad + (i * (w - pad * 2)) / denom;
    const yAt = (count: number) =>
      h - pad - ((count || 0) * (h - pad * 2)) / this.trendMaxCount;

    // polyline points
    this.trendLine = list
      .map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.count).toFixed(1)}`)
      .join(' ');

    // dots
    this.trendDots = list.map((p, i) => ({
      cx: xAt(i),
      cy: yAt(p.count),
    }));

    // labels
    this.trendLabels = list.map((p, i) => ({
      x: xAt(i),
      text: this.shortDate(p.date),
    }));
  }

  methodBars(): { label: string; value: number; pct: number }[] {
    const ms = this.data?.methodSplit;
    const cash = ms?.cash ?? 0;
    const mobile = ms?.mobile ?? 0;
    const bank = ms?.bank ?? 0;
    const total = Math.max(1, cash + mobile + bank);

    return [
      { label: 'CASH', value: cash, pct: Math.round((cash / total) * 100) },
      { label: 'MOBILE', value: mobile, pct: Math.round((mobile / total) * 100) },
      { label: 'BANK', value: bank, pct: Math.round((bank / total) * 100) },
    ];
  }

  donut(): { key: StatusKey; value: number; dash: string; offset: number }[] {
    const paid = this.statusSplit.PAID || 0;
    const pending = this.statusSplit.PENDING || 0;
    const failed = this.statusSplit.FAILED || 0;
    const total = Math.max(1, paid + pending + failed);

    const r = 34;
    const c = 2 * Math.PI * r;

    const parts: { key: StatusKey; value: number }[] = [
      { key: 'PAID', value: paid },
      { key: 'PENDING', value: pending },
      { key: 'FAILED', value: failed },
    ];

    let acc = 0;
    return parts.map((p) => {
      const frac = p.value / total;
      const seg = frac * c;
      const dash = `${seg} ${c - seg}`;
      const offset = -acc;
      acc += seg;
      return { key: p.key, value: p.value, dash, offset };
    });
  }

  shortDate(d: string): string {
    try {
      const dt = new Date(d + 'T00:00:00');
      return dt.toLocaleDateString(undefined, { weekday: 'short', day: '2-digit' });
    } catch {
      return d;
    }
  }

  currency(n: number): string {
    return new Intl.NumberFormat(undefined).format(n || 0);
  }

  badgeForStatus(s: string | null | undefined): 'ok' | 'warn' | 'bad' | 'muted' {
    if (s === 'PAID') return 'ok';
    if (s === 'PENDING') return 'warn';
    if (s === 'FAILED') return 'bad';
    return 'muted';
  }
}
