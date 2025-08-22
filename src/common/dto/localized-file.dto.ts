import { HydratedDocument } from 'mongoose'

import { Locale } from '../enums/locale.enum'

export const LOCALES = [Locale.UZ, Locale.EN, Locale.RU]

export type LocalizedDocument<T> = HydratedDocument<T> & {
  setLanguage: (locale: Locale) => void
}
