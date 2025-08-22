import { Locale } from '../enums/locale.enum'

export function is_valid_locale(locale: string): boolean {
  const valid_locales = new Set<string>(Object.values(Locale))

  return valid_locales.has(locale)
}
