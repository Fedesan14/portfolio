import { createInstance } from 'i18next';
import { es, en } from './copy';
import type { Locale } from '../lib/routing';

export function createI18n(locale: Locale) {
  const instance = createInstance();
  void instance.init({
    lng: locale,
    fallbackLng: 'es',
    resources: { es: { translation: es }, en: { translation: en } },
    initImmediate: false,
    interpolation: { escapeValue: false },
  });
  return instance;
}
