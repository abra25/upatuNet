import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/auth/auth-service';
import { AuthStore } from '../../../core/auth/AuthStore';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private store = inject(AuthStore);

  loading = false;

  form = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^\d{9,15}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  private routeByRole(role?: string | null) {
    switch (role) {
      case 'SUPER_ADMIN':
        return '/admin';
      case 'GROUP_OWNER':
        return '/owner';
      case 'TREASURER':
        return '/treasurer';
      case 'MEMBER':
        return '/member';
      default:
        return '/home';
    }
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await Swal.fire({
        icon: 'warning',
        title: 'Missing info',
        text: 'Weka phone na password sahihi.',
        confirmButtonText: 'Sawa',
      });
      return;
    }

    this.loading = true;

    const payload = {
      phone: String(this.form.value.phone ?? '').trim(),
      password: String(this.form.value.password ?? ''),
    };

    this.auth.login(payload).subscribe({
      next: async (res: any) => {
        this.loading = false;

        // expected: { token, userId, role }
        if (res?.token) {
          const role = res?.role ?? null;
          const userId = res?.userId != null ? Number(res.userId) : null;

          // ✅ persist in one place (avoid contamination)
          if (role && userId != null) {
            this.store.setAuth(res.token, role, userId);
          } else {
            // fallback
            localStorage.setItem('token', res.token);
          }
        }

        await Swal.fire({
          icon: 'success',
          title: 'Login successful',
          text: 'Karibu UpatuNet ✅',
          timer: 1000,
          showConfirmButton: false,
        });

        const roleNow = (res?.role ?? this.store.role?.() ?? null) as string | null;
        this.router.navigateByUrl(this.routeByRole(roleNow));
      },

      error: async (err) => {
        this.loading = false;

        const msg =
          err?.error?.message ||
          err?.error?.error ||
          'Login failed. Hakikisha phone/password.';

        await Swal.fire({
          icon: 'error',
          title: 'Login failed',
          text: msg,
          confirmButtonText: 'Sawa',
        });
      },
    });
  }

  get phone() {
    return this.form.get('phone');
  }
  get password() {
    return this.form.get('password');
  }
}
