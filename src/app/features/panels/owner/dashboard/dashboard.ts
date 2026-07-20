
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { HttpClient } from '@angular/common/http';
import { API } from '../../../../core/api/api.config';
import { GroupsService } from '../../../../core/groups/services/groups-service';
import { BillingService, BillingSummaryResponse, ContributionBillingItem, UnpaidResponse } from '../../../../core/services/BillingService';

type TrendPoint = { label: string; count: number; amount: number };


@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private groupsApi = inject(GroupsService);
  private billing = inject(BillingService);
  private http = inject(HttpClient);

  loading = false;

  // groups selector
  groups: Array<{ id: number; name: string; currency?: string; contributionAmount?: number; myRole?: string }> = [];
  groupId: number = 0;

  // active cycle info (shape unknown - we pick what we need)
  activeCycle: any = null;
  currencyHint = 'TZS';
  contributionAmount = 0;

  // billing
  summary: BillingSummaryResponse | null = null;
  roundItems: ContributionBillingItem[] = [];
  unpaid: UnpaidResponse | null = null;

  // KPIs
  kpis: Array<{ label: string; value: string; sub?: string; icon: string }> = [];

  // charts (precomputed, NO Math in template)
  donut = { paidPct: 0, unpaidPct: 0, paidDash: '0 999', unpaidDash: '0 999' };
  trend7: TrendPoint[] = [];
  bars: Array<{ x: number; y: number; w: number; h: number; label: string; value: number }> = [];
  linePath = '';
  lineDots: Array<{ cx: number; cy: number; label: string; value: number }> = [];

  // recent list
  recentPayments: Array<{ title: string; meta: string; time: string; badge: string }> = [];

  ngOnInit(): void {
    this.loadGroups();
  }

  private getStoredGroupId(): number {
    const raw = localStorage.getItem('owner_group_id');
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  private storeGroupId(id: number): void {
    localStorage.setItem('owner_group_id', String(id));
  }

  async loadGroups(): Promise<void> {
    this.loading = true;
    this.groupsApi.myGroups().subscribe({
      next: (list: any[]) => {
        this.groups = (list || []).map(x => ({
          id: x.groupId ?? x.id,
          name: x.groupName ?? x.name,
          currency: x.currency,
          contributionAmount: x.contributionAmount,
          myRole: x.myRole,
        }));

        const saved = this.getStoredGroupId();
        const first = this.groups[0]?.id ?? 0;
        this.groupId = this.groups.some(g => g.id === saved) ? saved : first;

        this.loading = false;

        if (this.groupId) {
          this.storeGroupId(this.groupId);
          this.refresh();
        }
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Failed to load groups' });
      },
    });
  }

  onGroupChange(): void {
    if (!this.groupId) return;
    this.storeGroupId(this.groupId);
    this.refresh();
  }

  refresh(): void {
    if (!this.groupId) return;
    this.loading = true;

    // 1) active cycle
    this.http.get<any>(API.cycle.active(this.groupId)).subscribe({
      next: (cycle) => {
        this.activeCycle = cycle;

        // best-effort fields
        this.currencyHint = cycle?.currency || this.groups.find(g => g.id === this.groupId)?.currency || 'TZS';
        this.contributionAmount = Number(cycle?.contributionAmount || this.groups.find(g => g.id === this.groupId)?.contributionAmount || 0);

        // 2) billing summary
        this.loadSummary();
      },
      error: () => {
        // inaweza kuwa hakuna active cycle; bado tu-load summary itatoa NOT_FOUND
        this.activeCycle = null;
        this.currencyHint = this.groups.find(g => g.id === this.groupId)?.currency || 'TZS';
        this.contributionAmount = Number(this.groups.find(g => g.id === this.groupId)?.contributionAmount || 0);
        this.loadSummary();
      },
    });
  }

  private loadSummary(): void {
    this.billing.summary(this.groupId).subscribe({
      next: (s) => {
        this.summary = s;

        // 3) round list
        this.billing.round(this.groupId, s.roundNo).subscribe({
          next: (items) => {
            this.roundItems = items || [];

            // 4) unpaid list
            this.billing.unpaid(this.groupId).subscribe({
              next: (u) => {
                this.unpaid = u;
                this.rebuildUI();
                this.loading = false;
              },
              error: () => {
                this.unpaid = null;
                this.rebuildUI();
                this.loading = false;
              },
            });
          },
          error: () => {
            this.roundItems = [];
            this.billing.unpaid(this.groupId).subscribe({
              next: (u) => {
                this.unpaid = u;
                this.rebuildUI();
                this.loading = false;
              },
              error: () => {
                this.unpaid = null;
                this.rebuildUI();
                this.loading = false;
              },
            });
          },
        });
      },
      error: () => {
        // No active cycle or not member; show empty dashboard state
        this.summary = null;
        this.roundItems = [];
        this.unpaid = null;
        this.rebuildUI();
        this.loading = false;
      },
    });
  }

  private rebuildUI(): void {
    this.buildKpis();
    this.buildDonut();
    this.buildRecent();
    this.buildTrend7();
    this.buildBarChart();
    this.buildLineChart();
  }

  private buildKpis(): void {
    const members = this.summary?.members ?? 0;
    const paid = this.summary?.paidCount ?? 0;
    const unpaid = this.summary?.unpaid ?? 0;
    const roundNo = this.summary?.roundNo ?? 0;

    const revenue = paid * (this.contributionAmount || 0);

    this.kpis = [
      { label: 'Members', value: String(members), sub: 'Cycle members', icon: 'users' },
      { label: 'Round', value: roundNo ? `#${roundNo}` : '—', sub: 'Current round', icon: 'repeat' },
      { label: 'Paid', value: String(paid), sub: `Unpaid ${unpaid}`, icon: 'check' },
      { label: 'Collected', value: revenue ? revenue.toLocaleString() : '0', sub: this.currencyHint, icon: 'wallet' },
    ];
  }

  private buildDonut(): void {
    const paid = this.summary?.paidCount ?? 0;
    const unpaid = this.summary?.unpaid ?? 0;
    const total = Math.max(paid + unpaid, 1);

    const paidPct = Math.round((paid / total) * 100);
    const unpaidPct = 100 - paidPct;

    // stroke-dasharray for circle (circumference ~ 2πr ; r=36 => 226.19)
    const C = 226.2;
    const paidLen = (paidPct / 100) * C;
    const unpaidLen = C - paidLen;

    this.donut = {
      paidPct,
      unpaidPct,
      paidDash: `${paidLen} ${C}`,
      unpaidDash: `${unpaidLen} ${C}`,
    };
  }

  private buildRecent(): void {
    // show last 6 paid contributions as “recent payments”
    const paid = (this.roundItems || [])
      .filter(x => x.isPaid)
      .slice()
      .sort((a, b) => String(b.paymentPaidAt || b.paidAt || '').localeCompare(String(a.paymentPaidAt || a.paidAt || '')))
      .slice(0, 6);

    this.recentPayments = paid.map(p => ({
      title: `${p.userName} paid contribution`,
      meta: `Contribution #${p.contributionId} • ${p.amount?.toLocaleString?.() || p.amount} ${this.currencyHint} • ${p.paymentMethod || '-'}`,
      time: p.paymentPaidAt || p.paidAt || '',
      badge: 'PAID',
    }));
  }

  private buildTrend7(): void {
    // compute last 7 days paid counts + amounts from roundItems (paidAt)
    const now = new Date();
    const days: TrendPoint[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });

      const items = (this.roundItems || []).filter(x => {
        const t = x.paymentPaidAt || x.paidAt;
        if (!t) return false;
        return String(t).slice(0, 10) === key && x.isPaid;
      });

      const count = items.length;
      const amount = items.reduce((s, x) => s + (Number(x.amount) || 0), 0);

      days.push({ label, count, amount });
    }

    this.trend7 = days;
  }

  private buildBarChart(): void {
    // SVG 320x140
    const W = 320, H = 140, pad = 18;
    const max = Math.max(...this.trend7.map(x => x.count), 1);

    const n = this.trend7.length || 7;
    const gap = 8;
    const barW = Math.floor((W - pad * 2 - gap * (n - 1)) / n);

    this.bars = this.trend7.map((p, i) => {
      const x = pad + i * (barW + gap);
      const h = Math.round(((H - pad * 2) * p.count) / max);
      const y = H - pad - h;
      return { x, y, w: barW, h, label: p.label, value: p.count };
    });
  }

  private buildLineChart(): void {
    // SVG 320x140
    const W = 320, H = 140, pad = 18;
    const max = Math.max(...this.trend7.map(x => x.amount), 1);

    const n = this.trend7.length || 7;
    const step = (W - pad * 2) / (n - 1);

    const pts = this.trend7.map((p, i) => {
      const cx = pad + i * step;
      const cy = H - pad - ((H - pad * 2) * (p.amount || 0)) / max;
      return { cx, cy, label: p.label, value: p.amount };
    });

    this.lineDots = pts;

    // path
    this.linePath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`)
      .join(' ');
  }

  async confirmPayoutHint(): Promise<void> {
    if (!this.summary?.canConfirm) {
      await Swal.fire({ icon: 'info', title: 'Not ready', text: 'Bado sio wote wameshalipa (paid != members).' });
      return;
    }
    await Swal.fire({
      icon: 'success',
      title: 'Ready',
      text: 'All members paid. Sasa unaweza kwenda Cycle → Confirm payout.',
    });
  }
}