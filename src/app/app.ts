import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UsersService } from './core/user/users-service';
import { I18nService, Lang } from './core/i18n/i18n.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private users = inject(UsersService);
  private i18n = inject(I18nService);

  ngOnInit(): void {
    this.users.getLanguage().subscribe({
      next: (res) => {
        const lang = (String(res?.language || 'EN').toUpperCase() as Lang);
        this.i18n.setLang(lang === 'SW' ? 'SW' : 'EN');
      },
      error: () => {
        // ignore ikiwa hajalogin
      },
    });
  }
  protected readonly title = signal('upatuhub-app');
}
