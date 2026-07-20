import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Lang = 'EN' | 'SW';

type Dict = Record<string, Record<string, string>>;

const DICT: Dict = {
  EN: {
    // COMMON
    'common.search': 'Search',
    'common.clear': 'Clear',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.actions': 'Actions',

    // ADMIN MENU / TITLES
    'admin.dashboard': 'Dashboard',
    'admin.users': 'Users',
    'admin.groups': 'Groups',
    'admin.payments': 'Payments',
    'admin.settings': 'Settings',

    // SETTINGS
    'settings.title': 'Settings',
    'settings.subtitle': 'Manage your profile, language, and basic security options.',
    'settings.language': 'Language',
    'settings.choose_language': 'Choose language',
    'settings.saved': 'Language updated',
  },

  SW: {
    // COMMON
    'common.search': 'Tafuta',
    'common.clear': 'Futa',
    'common.save': 'Hifadhi',
    'common.cancel': 'Ghairi',
    'common.loading': 'Inapakia...',
    'common.actions': 'Vitendo',

    // ADMIN MENU / TITLES
    'admin.dashboard': 'Dashibodi',
    'admin.users': 'Watumiaji',
    'admin.groups': 'Vikundi',
    'admin.payments': 'Malipo',
    'admin.settings': 'Mipangilio',

    // SETTINGS
    'settings.title': 'Mipangilio',
    'settings.subtitle': 'Dhibiti profile, lugha, na chaguo za usalama.',
    'settings.language': 'Lugha',
    'settings.choose_language': 'Chagua lugha',
    'settings.saved': 'Lugha imebadilishwa',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly KEY = 'app_lang';

  private lang$ = new BehaviorSubject<Lang>(this.getInitialLang());
  readonly language$ = this.lang$.asObservable();

  get lang(): Lang {
    return this.lang$.value;
  }

  setLang(lang: Lang): void {
    const safe: Lang = (lang === 'SW' ? 'SW' : 'EN');
    localStorage.setItem(this.KEY, safe);
    this.lang$.next(safe);
  }

  t(key: string, params?: Record<string, string | number>): string {
    const pack = DICT[this.lang] || DICT['EN'];
    let text = pack[key] ?? DICT['EN'][key] ?? key;


    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  }

  private getInitialLang(): Lang {
    const saved = (localStorage.getItem(this.KEY) || '').toUpperCase();
    return saved === 'SW' ? 'SW' : 'EN';
  }
}
