import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActiveCycleDto, CycleService, RoundSummaryDto } from '../../../../core/services/CycleService';
import { BillingService, ContributionBillingItem } from '../../../../core/services/BillingService';
import Swal from 'sweetalert2';

type TabKey = 'OVERVIEW' | 'START' | 'ROUND' | 'CONFIRM' | 'HISTORY';
@Component({
  selector: 'app-cycle',
  imports: [CommonModule, FormsModule],
  templateUrl: './cycle.html',
  styleUrl: './cycle.css',
})
export class Cycle implements OnInit {
  private cycleApi = inject(CycleService);
  private billing = inject(BillingService);

  loading = false;

  tab: TabKey = 'OVERVIEW';

  groupId = 0;

  active: ActiveCycleDto | null = null;
  round: RoundSummaryDto | null = null;

  // billing round list (best for “paid/unpaid table”)
  roundItems: ContributionBillingItem[] = [];

  // start cycle form (ongeza fields zako ukishajua StartCycleRequest)
  startForm: any = {
    // mfano fields (optional)
    // startDate: '',
    // note: ''
  };

  // contribute (manual) — optional tool (useful for testing)
  contributeAmount: number | null = null;

  // history
  history: any[] = [];
  historyOpen = false;
  selectedCycle: any = null;

  ngOnInit(): void {
    this.groupId = this.getStoredGroupId();
    if (!this.groupId) {
      Swal.fire({
        icon: 'info',
        title: 'No group selected',
        text: 'Rudi Dashboard uchague group kwanza.',
      });
      return;
    }
    this.refresh();
  }

  private getStoredGroupId(): number {
    const raw = localStorage.getItem('owner_group_id');
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  setTab(t: TabKey) {
    this.tab = t;
    if (t === 'HISTORY') this.loadHistory();
  }

  refresh(): void {
    if (!this.groupId) return;

    this.loading = true;
    this.active = null;
    this.round = null;
    this.roundItems = [];

    // active cycle
    this.cycleApi.getActiveCycle(this.groupId).subscribe({
      next: (c) => {
        this.active = c;
        this.loadRound();
      },
      error: () => {
        this.active = null;
        // still try round summary (it might error too)
        this.loadRound();
      },
    });
  }

  private loadRound(): void {
    this.cycleApi.getRoundSummary(this.groupId).subscribe({
      next: (r) => {
        this.round = r;

        // billing list for the round (best to show members + payment status)
        this.billing.round(this.groupId, r.roundNo).subscribe({
          next: (items) => {
            this.roundItems = items || [];
            this.loading = false;
          },
          error: () => {
            this.roundItems = [];
            this.loading = false;
          },
        });
      },
      error: () => {
        this.round = null;
        this.roundItems = [];
        this.loading = false;
      },
    });
  }

  /* ===================== START CYCLE ===================== */
  async startCycle(): Promise<void> {
    const ok = await Swal.fire({
      icon: 'question',
      title: 'Start new cycle?',
      text: 'Hii itaanzisha ACTIVE cycle mpya kwa group.',
      showCancelButton: true,
      confirmButtonText: 'Start',
      cancelButtonText: 'Cancel',
    });
    if (!ok.isConfirmed) return;

    this.loading = true;
    this.cycleApi.startCycle(this.groupId, this.startForm || {}).subscribe({
      next: async () => {
        this.loading = false;
        await Swal.fire({ icon: 'success', title: 'Cycle started', timer: 900, showConfirmButton: false });
        this.tab = 'OVERVIEW';
        this.refresh();
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Server error' });
      },
    });
  }

  /* ===================== CONFIRM PAYOUT ===================== */
  async confirmPayout(): Promise<void> {
    if (!this.round) {
      await Swal.fire({ icon: 'info', title: 'No data', text: 'Hakuna round info kwa sasa.' });
      return;
    }

    if (!this.round.canConfirm) {
      await Swal.fire({
        icon: 'warning',
        title: 'Not ready',
        text: `Bado sio wote wameshalipa. Paid ${this.round.paidCount}/${this.round.members}`,
      });
      return;
    }

    const ok = await Swal.fire({
      icon: 'question',
      title: 'Confirm payout?',
      text: `Round #${this.round.roundNo} — uta-confirm payout ya round hii.`,
      showCancelButton: true,
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
    });
    if (!ok.isConfirmed) return;

    this.loading = true;
    this.cycleApi.confirmPayout(this.groupId).subscribe({
      next: async (res: any) => {
        this.loading = false;
        await Swal.fire({
          icon: 'success',
          title: 'Confirmed',
          text: res?.message || 'Payout confirmed',
          timer: 1100,
          showConfirmButton: false,
        });
        this.refresh();
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Server error' });
      },
    });
  }

  /* ===================== OPTIONAL: MANUAL CONTRIBUTE (testing) ===================== */
  async contribute(): Promise<void> {
    const amt = Number(this.contributeAmount || 0);
    if (!amt) {
      await Swal.fire({ icon: 'warning', title: 'Missing', text: 'Weka amount.' });
      return;
    }

    const ok = await Swal.fire({
      icon: 'question',
      title: 'Record contribution?',
      text: `Amount: ${amt}`,
      showCancelButton: true,
      confirmButtonText: 'Record',
      cancelButtonText: 'Cancel',
    });
    if (!ok.isConfirmed) return;

    this.loading = true;
    this.cycleApi.contribute(this.groupId, { amount: amt }).subscribe({
      next: async () => {
        this.loading = false;
        await Swal.fire({ icon: 'success', title: 'Recorded', timer: 900, showConfirmButton: false });
        this.contributeAmount = null;
        this.refresh();
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Server error' });
      },
    });
  }

  /* ===================== HISTORY ===================== */
  loadHistory(): void {
    if (!this.groupId) return;
    this.loading = true;
    this.cycleApi.history(this.groupId).subscribe({
      next: (list: any) => {
        this.history = Array.isArray(list) ? list : (list?.content || []);
        this.loading = false;
      },
      error: () => {
        this.history = [];
        this.loading = false;
      },
    });
  }

  async openCycle(cycleId: number): Promise<void> {
    this.loading = true;
    this.selectedCycle = null;
    this.cycleApi.details(this.groupId, cycleId).subscribe({
      next: (d) => {
        this.selectedCycle = d;
        this.loading = false;
        this.historyOpen = true;
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Server error' });
      },
    });
  }

  closeHistory(): void {
    this.historyOpen = false;
    this.selectedCycle = null;
  }
}
