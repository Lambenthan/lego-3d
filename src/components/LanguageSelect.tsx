'use client';

import { Globe } from 'lucide-react';
import { languages, useLanguage, type Locale } from '@/lib/i18n';

export default function LanguageSelect() {
  const { locale, setLocale, t } = useLanguage();
  return <label className="language-select">
    <Globe size={17} aria-hidden="true" />
    <select value={locale} aria-label={t('界面语言')} onChange={event => setLocale(event.target.value as Locale)}>
      {Object.entries(languages).map(([code, name]) => <option key={code} lang={code} value={code}>{name}</option>)}
    </select>
  </label>;
}
