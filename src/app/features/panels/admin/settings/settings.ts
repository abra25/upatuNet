import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { UsersService, AppLanguage } from '../../../../core/user/users-service';
import { I18nService } from '../../../../core/i18n/i18n.service';

// kama una AuthService / TokenService unaweza ku-replace hizi helpers
function getToken(): string {
  return localStorage.getItem('token') || localStorage.getItem('access_token') || '';
}
function clearToken(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('access_token');
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrls: ['./settings.css', '../shared/admin-ui.css'],
})
export class Settings implements OnInit {
  private users = inject(UsersService);
  private i18n = inject(I18nService);

  loading = false;

  profile = {
    fullName: '',
    email: '' as string | null,
  };

  language: AppLanguage = 'EN';

  // display-only
  tokenPreview = '';
  showToken = false;

  ngOnInit(): void {
    this.tokenPreview = getToken();
    this.loadLanguage();
  }

  private normalizeLang(raw: any): AppLanguage {
    const v = String(raw || 'EN').toUpperCase();
    return v === 'SW' ? 'SW' : 'EN';
  }

  private applyUILang(lang: AppLanguage): void {
    // update i18n service (global)
    this.i18n.setLang(lang);

    // optional: store locally for faster boot even kabla backend call
    localStorage.setItem('lang', lang);
  }

  private loadLanguage(): void {
    this.loading = true;

    this.users.getLanguage().subscribe({
      next: (res) => {
        const lang = this.normalizeLang(res?.language);
        this.language = lang;

        // ✅ apply to whole UI immediately
        this.applyUILang(lang);

        this.loading = false;
      },
      error: () => {
        this.loading = false;

        // fallback: try localStorage if backend fails
        const cached = this.normalizeLang(localStorage.getItem('lang'));
        this.language = cached;
        this.applyUILang(cached);
      },
    });
  }

  async saveProfile(): Promise<void> {
    const fullName = (this.profile.fullName || '').trim();
    const email = (this.profile.email || '').trim();

    if (!fullName) {
      await Swal.fire({ icon: 'warning', title: 'Missing', text: 'Weka full name.' });
      return;
    }

    this.loading = true;

    this.users
      .updateMe({
        fullName,
        email: email ? email : null,
      })
      .subscribe({
        next: async () => {
          this.loading = false;
          await Swal.fire({
            icon: 'success',
            title: 'Saved',
            timer: 900,
            showConfirmButton: false,
          });
        },
        error: async (err: any) => {
          this.loading = false;
          await Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: err?.error?.message || 'Server error',
          });
        },
      });
  }

  async saveLanguage(): Promise<void> {
    const lang = this.normalizeLang(this.language);

    this.loading = true;

    this.users.changeLanguage({ language: lang }).subscribe({
      next: async (res) => {
        this.loading = false;

        // backend inaweza kurudisha "language"
        const saved = this.normalizeLang(res?.language || lang);

        // ✅ apply to whole UI instantly
        this.language = saved;
        this.applyUILang(saved);

        await Swal.fire({
          icon: 'success',
          title: 'Language updated',
          timer: 900,
          showConfirmButton: false,
        });
      },
      error: async (err: any) => {
        this.loading = false;
        await Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: err?.error?.message || 'Server error',
        });
      },
    });
  }

  toggleToken(): void {
    this.showToken = !this.showToken;
  }

  async copyToken(): Promise<void> {
    const t = getToken();
    if (!t) {
      await Swal.fire({ icon: 'info', title: 'No token', text: 'Hakuna token kwenye localStorage.' });
      return;
    }

    await navigator.clipboard.writeText(t);

    await Swal.fire({
      icon: 'success',
      title: 'Copied',
      timer: 800,
      showConfirmButton: false,
    });
  }

  async logout(): Promise<void> {
    const ok = await Swal.fire({
      icon: 'question',
      title: 'Logout?',
      text: 'Utatoka kwenye mfumo.',
      showCancelButton: true,
      confirmButtonText: 'Logout',
      cancelButtonText: 'Cancel',
    });

    if (!ok.isConfirmed) return;

    clearToken();
    window.location.href = '/login';
  }
}
