import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

import { environment } from '../../../environments/environment';

export type Language = 'en' | 'ar';

const STORAGE_KEY = 'am.language';

/**
 * English / Arabic switch at runtime (decision: localised UI with RTL).
 * Switching sets <html lang dir>, so:
 *  - the browser flips the layout (our CSS uses logical properties: margin-inline-start, not margin-left),
 *  - PrimeNG components follow dir="rtl" by themselves,
 *  - screen readers read Arabic with an Arabic voice (lang).
 * The choice is remembered in localStorage (it's a preference, not a secret).
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);

  private readonly current = signal<Language>(environment.defaultLanguage);

  readonly language = this.current.asReadonly();
  readonly isRtl = computed(() => this.current() === 'ar');

  init(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    this.use(saved === 'ar' || saved === 'en' ? saved : environment.defaultLanguage);
  }

  use(language: Language): void {
    this.current.set(language);
    this.transloco.setActiveLang(language);
    localStorage.setItem(STORAGE_KEY, language);

    const html = this.document.documentElement;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';
  }

  toggle(): void {
    this.use(this.current() === 'ar' ? 'en' : 'ar');
  }

  /** For lookup data the API sends in both languages (NameEn/NameAr): pick the right one. */
  pick<T extends { nameEn: string; nameAr: string }>(item: T): string {
    return this.current() === 'ar' ? item.nameAr : item.nameEn;
  }
}
