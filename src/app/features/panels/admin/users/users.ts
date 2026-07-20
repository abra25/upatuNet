import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { UsersService, AppUser, Role } from '../../../../core/user/users-service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrls: ['./users.css', '../shared/admin-ui.css'],
})
export class Users implements OnInit {
  private api = inject(UsersService);

  q = '';
  loading = false;

  // backend data (raw)
  allUsers: AppUser[] = [];

  // table current page
  users: AppUser[] = [];

  page = 0;
  size = 10;
  totalPages = 1;
  totalElements = 0;

  roles: Role[] = ['SUPER_ADMIN', 'GROUP_OWNER', 'TREASURER', 'MEMBER'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;

    this.api.listAll().subscribe({
      next: (res) => {
        this.allUsers = Array.isArray(res) ? res : [];
        this.applyFilterAndPage();
        this.loading = false;
      },
      error: async (err) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed to load users',
          text: err?.error?.message || 'Server error',
        });
      },
    });
  }

  private applyFilterAndPage() {
    const term = (this.q || '').trim().toLowerCase();

    const filtered = !term
      ? this.allUsers
      : this.allUsers.filter(u =>
          (u.fullName || '').toLowerCase().includes(term) ||
          (u.phone || '').toLowerCase().includes(term)
        );

    this.totalElements = filtered.length;
    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.size));

    // keep page in range
    if (this.page > this.totalPages - 1) this.page = this.totalPages - 1;
    if (this.page < 0) this.page = 0;

    const start = this.page * this.size;
    const end = start + this.size;
    this.users = filtered.slice(start, end);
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

  

  async toggleActive(u: AppUser) {
    const action = u.enabled ? 'Disable' : 'Enable';
    const ok = await Swal.fire({
      icon: 'question',
      title: `${action} user?`,
      text: `${u.fullName} (${u.phone})`,
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: 'Cancel',
    });

    if (!ok.isConfirmed) return;

    await Swal.fire({
      icon: 'info',
      title: 'Backend endpoint missing',
      text: 'Kwa sasa backend haina API ya enable/disable user. Ukiongeza endpoint, nita-connect hapa.',
      confirmButtonText: 'Sawa',
    });
  }

  
  async changeRole(u: AppUser) {
  if (u.role === 'SUPER_ADMIN') {
    await Swal.fire({ icon:'info', title:'Not allowed', text:'SUPER_ADMIN role cannot be changed.' });
    return;
  }

  const { value } = await Swal.fire({
    title: 'Change role',
    input: 'select',
    inputOptions: {
      GROUP_OWNER: 'GROUP_OWNER',
      TREASURER: 'TREASURER',
      MEMBER: 'MEMBER',
    },
    inputValue: u.role,
    showCancelButton: true,
    confirmButtonText: 'Save',
  });

  if (!value || value === u.role) return;

  this.api.changeRole(u.id, value as any).subscribe({
    next: async (res) => {
      u.role = res.role;
      await Swal.fire({ icon: 'success', title: 'Role updated', timer: 900, showConfirmButton: false });
    },
    error: async (err) => {
      await Swal.fire({ icon:'error', title:'Failed', text: err?.error?.message || 'Error' });
    }
  });
}

async toggleEnabled(u: AppUser) {
  if (u.role === 'SUPER_ADMIN') {
    await Swal.fire({ icon:'info', title:'Not allowed', text:'SUPER_ADMIN cannot be disabled.' });
    return;
  }

  const action = u.enabled ? 'Disable' : 'Activate';
  const ok = await Swal.fire({
    icon: 'question',
    title: `${action} user?`,
    text: `${u.fullName} (${u.phone})`,
    showCancelButton: true,
    confirmButtonText: action,
  });

  if (!ok.isConfirmed) return;

  this.api.setEnabled(u.id, !u.enabled).subscribe({
    next: async (res) => {
      u.enabled = res.enabled;
      await Swal.fire({ icon:'success', title:'Done', timer: 800, showConfirmButton: false });
    },
    error: async (err) => {
      await Swal.fire({ icon:'error', title:'Failed', text: err?.error?.message || 'Error' });
    }
  });
}

async remove(u: AppUser) {
  if (u.role === 'SUPER_ADMIN') {
    await Swal.fire({ icon:'info', title:'Not allowed', text:'SUPER_ADMIN cannot be deleted.' });
    return;
  }

  const ok = await Swal.fire({
    icon: 'warning',
    title: 'Delete user?',
    text: 'This action cannot be undone.',
    showCancelButton: true,
    confirmButtonText: 'Delete',
  });

  if (!ok.isConfirmed) return;

  this.api.remove(u.id).subscribe({
    next: async () => {
      this.users = this.users.filter(x => x.id !== u.id);
      await Swal.fire({ icon:'success', title:'Deleted', timer: 800, showConfirmButton: false });
    },
    error: async (err) => {
      await Swal.fire({ icon:'error', title:'Failed', text: err?.error?.message || 'Error' });
    }
  });
}

}
