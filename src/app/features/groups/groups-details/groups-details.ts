import { Component, inject, OnInit } from '@angular/core';
import { GroupInfo, GroupMemberRow, GroupsService } from '../../../core/groups/services/groups-service';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-groups-details',
  imports: [CommonModule],
  templateUrl: './groups-details.html',
  styleUrls: ['./groups-details.css',],
})
export class GroupsDetails implements OnInit {
  private api = inject(GroupsService);
  private route = inject(ActivatedRoute);

  groupId = 0;
  loading = false;

  group: GroupInfo | null = null;
  members: GroupMemberRow[] = [];

  ngOnInit(): void {
    this.groupId = Number(this.route.snapshot.paramMap.get('groupId') || 0);
    this.load();
  }

  load(): void {
    this.loading = true;

    this.api.getGroup(this.groupId).subscribe({
      next: (g: GroupInfo) => (this.group = g),
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed to load group',
          text: err?.error?.message || 'Server error',
        });
      },
    });

    this.api.getMembers(this.groupId).subscribe({
      next: (list: GroupMemberRow[]) => {
        this.members = list || [];
        this.loading = false;
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed to load members',
          text: err?.error?.message || 'Server error',
        });
      },
    });
  }

  async removeMember(m: GroupMemberRow): Promise<void> {
    if (m.role === 'OWNER') {
      await Swal.fire({
        icon: 'info',
        title: 'Not allowed',
        text: 'Owner cannot be removed.',
      });
      return;
    }

    const ok = await Swal.fire({
      icon: 'warning',
      title: 'Remove member?',
      text: `${m.fullName} (${m.phone})`,
      showCancelButton: true,
      confirmButtonText: 'Remove',
      cancelButtonText: 'Cancel',
    });

    if (!ok.isConfirmed) return;

    this.api.removeMember(this.groupId, m.userId).subscribe({
      next: async () => {
        this.members = this.members.filter(x => x.userId !== m.userId);
        await Swal.fire({
          icon: 'success',
          title: 'Removed',
          timer: 800,
          showConfirmButton: false,
        });
      },
      error: async (err: any) => {
        await Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: err?.error?.message || 'Error removing member',
        });
      },
    });
  }
}
