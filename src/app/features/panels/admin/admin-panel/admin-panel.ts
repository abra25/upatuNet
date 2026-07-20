import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthStore } from '../../../../core/auth/AuthStore';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-panel.html',
  styleUrls: ['./admin-panel.css'],
})
export class AdminPanel {
  private router = inject(Router);
  private store = inject(AuthStore);

  sidebarOpen = true;

  // simple responsive behavior
  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth <= 900) this.sidebarOpen = false;
    if (window.innerWidth > 900) this.sidebarOpen = true;
  }

  ngOnInit() {
    this.onResize();
  }

  year = new Date().getFullYear();

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth <= 900) this.sidebarOpen = false;
  }

  async logout() {
    const ok = await Swal.fire({
      icon: 'question',
      title: 'Logout?',
      text: 'Unataka kutoka kwenye Admin Panel?',
      showCancelButton: true,
      confirmButtonText: 'Ndiyo, toka',
      cancelButtonText: 'Hapana',
    });

    if (!ok.isConfirmed) return;

    // clear auth
    try {
      // kama store yako ina clear()
      (this.store as any).clear?.();
    } catch {}

    // fallback
    localStorage.removeItem('token');

    await Swal.fire({
      icon: 'success',
      title: 'Umetoka',
      timer: 800,
      showConfirmButton: false,
    });

    this.router.navigateByUrl('/login');
  }
    notifCount = 3;

  async openNotifications() {
    // for now: simple preview
    await Swal.fire({
      icon: 'info',
      title: 'Notifications',
      html: `
        <div style="text-align:left; line-height:1.7">
          <b>•</b> New payment marked as PAID<br/>
          <b>•</b> New user registered<br/>
          <b>•</b> Group disabled by admin
        </div>
      `,
      confirmButtonText: 'OK',
    });

    // mfano: ukifungua, unaweza clear badge
    this.notifCount = 0;
  }

  async openHelp() {
    await Swal.fire({
      icon: 'question',
      title: 'Admin Quick Help',
      html: `
        <div style="text-align:left; line-height:1.7">
          <b>Users:</b> manage roles & enable/disable<br/>
          <b>Groups:</b> enable/disable & delete (careful)<br/>
          <b>Payments:</b> view all + mark paid<br/>
          <b>Settings:</b> profile + language + session tools
        </div>
      `,
      confirmButtonText: 'Got it',
    });
  }

}
