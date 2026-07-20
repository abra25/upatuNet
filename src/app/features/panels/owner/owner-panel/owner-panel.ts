import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthStore } from '../../../../core/auth/AuthStore';

@Component({
  selector: 'app-owner-panel',
  imports: [CommonModule, RouterModule],
  templateUrl: './owner-panel.html',
  styleUrl: './owner-panel.css',
})
export class OwnerPanel {

  private router = inject(Router);
  private store = inject(AuthStore);

  sidebarOpen = true;
  year = new Date().getFullYear();

  // fake notif count for now
  notifCount = 2;

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth <= 900) this.sidebarOpen = false;
    if (window.innerWidth > 900) this.sidebarOpen = true;
  }

  ngOnInit() {
    this.onResize();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth <= 900) this.sidebarOpen = false;
  }

  async openNotifications() {
    await Swal.fire({
      icon: 'info',
      title: 'Notifications',
      html: `
        <div style="text-align:left; line-height:1.7">
          <b>•</b> 3 members unpaid (round current)<br/>
          <b>•</b> Payout ready to confirm soon
        </div>
      `,
      confirmButtonText: 'OK',
    });
    this.notifCount = 0;
  }

  async logout() {
    const ok = await Swal.fire({
      icon: 'question',
      title: 'Logout?',
      text: 'Unataka kutoka kwenye Owner Panel?',
      showCancelButton: true,
      confirmButtonText: 'Ndiyo, toka',
      cancelButtonText: 'Hapana',
    });

    if (!ok.isConfirmed) return;

    try {
      (this.store as any).clear?.();
    } catch {}

    localStorage.removeItem('token');
    localStorage.removeItem('access_token');

    await Swal.fire({
      icon: 'success',
      title: 'Umetoka',
      timer: 800,
      showConfirmButton: false,
    });

    this.router.navigateByUrl('/login');
  }
  

openHelp() {
  alert('Help / Guide (coming soon)');
}

}
