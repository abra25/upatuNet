import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GroupAdminRow, GroupsService } from '../../../../core/groups/services/groups-service';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-groups',
 imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './groups.html',
  styleUrls: ['./groups.css','../shared/admin-ui.css'],
})
export class Groups implements OnInit {
  private api = inject(GroupsService);
  private router = inject(Router);

  q = '';
  loading = false;

  // raw data from backend
  allGroups: GroupAdminRow[] = [];

  // current table page
  groups: GroupAdminRow[] = [];

  page = 0;
  size = 10;
  totalPages = 1;
  totalElements = 0;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;

    this.api.adminListAll().subscribe({
      next: (res) => {
        this.allGroups = Array.isArray(res) ? res : [];
        this.applyFilterAndPage();
        this.loading = false;
      },
      error: async (err) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed to load groups',
          text: err?.error?.message || 'Server error',
          confirmButtonText: 'Sawa',
        });
      },
    });
  }

  private applyFilterAndPage() {
    const term = (this.q || '').trim().toLowerCase();

    const filtered = !term
      ? this.allGroups
      : this.allGroups.filter((g) =>
          (g.name || '').toLowerCase().includes(term) ||
          (g.inviteCode || '').toLowerCase().includes(term)
        );

    this.totalElements = filtered.length;
    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.size));

    if (this.page > this.totalPages - 1) this.page = this.totalPages - 1;
    if (this.page < 0) this.page = 0;

    const start = this.page * this.size;
    const end = start + this.size;
    this.groups = filtered.slice(start, end);
  }

  search() {
    this.page = 0;
    this.applyFilterAndPage();
  }

  prev() {
    if (this.page <= 0) return;
    this.page--;
    this.applyFilterAndPage();
  }

  next() {
    if (this.page >= this.totalPages - 1) return;
    this.page++;
    this.applyFilterAndPage();
  }

  onSizeChange() {
    this.page = 0;
    this.applyFilterAndPage();
  }

  async copyCode(g: GroupAdminRow) {
    try {
      await navigator.clipboard.writeText(g.inviteCode);
      await Swal.fire({
        icon: 'success',
        title: 'Copied',
        text: `Invite code: ${g.inviteCode}`,
        timer: 900,
        showConfirmButton: false,
      });
    } catch {
      await Swal.fire({
        icon: 'info',
        title: 'Copy failed',
        text: 'Browser imekataa clipboard. Copy manually.',
        confirmButtonText: 'Sawa',
      });
    }
  }

  async toggleEnabled(g: GroupAdminRow) {
    const action = g.enabled ? 'Disable' : 'Enable';

    const ok = await Swal.fire({
      icon: 'question',
      title: `${action} group?`,
      text: `${g.name} (${g.inviteCode})`,
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: 'Cancel',
    });

    if (!ok.isConfirmed) return;

    this.loading = true;
    this.api.setEnabled(g.id, !g.enabled).subscribe({
      next: async (res) => {
        g.enabled = !!res.enabled;

        // sync also in raw array
        const idx = this.allGroups.findIndex(x => x.id === g.id);
        if (idx >= 0) this.allGroups[idx] = { ...this.allGroups[idx], enabled: g.enabled };

        this.applyFilterAndPage();
        this.loading = false;

        await Swal.fire({
          icon: 'success',
          title: 'Done',
          timer: 800,
          showConfirmButton: false,
        });
      },
      error: async (err) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: err?.error?.message || 'Server error',
          confirmButtonText: 'Sawa',
        });
      },
    });
  }

  async viewDetails(g: GroupAdminRow) {
    // if you have admin group details page later, change route here
    await Swal.fire({
      icon: 'info',
      title: 'Group details',
      html: `
        <div style="text-align:left">
          <div><b>ID:</b> ${g.id}</div>
          <div><b>Name:</b> ${g.name}</div>
          <div><b>Invite:</b> ${g.inviteCode}</div>
          <div><b>Amount:</b> ${g.contributionAmount} ${g.currency}</div>
          <div><b>Members:</b> ${g.membersCount}</div>
          <div><b>Status:</b> ${g.enabled ? 'ACTIVE' : 'DISABLED'}</div>
        </div>
      `,
      confirmButtonText: 'Sawa',
    });

    // Example navigation if later you build:
    // this.router.navigateByUrl(`/admin/groups/${g.id}`);
  }

}
