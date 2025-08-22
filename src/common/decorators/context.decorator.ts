import { ExecutionContext, createParamDecorator } from '@nestjs/common'
import { Request } from 'express'

import { Locale } from '../enums/locale.enum'
import { is_valid_locale } from '../utils/validate-local'

export interface Context {
  locale?: Locale
  skip?: number
  limit?: number
  populate?: string | string[]
  select?:
    | string
    | string[]
    | Record<string, number | boolean | string | object>
}

export const DEFAULT_CONTEXT = { locale: Locale.UZ }

export const extract_locale_from_request = (request: Request) => {
  let locale = (request.query.locale ||
    request.headers['accept-language']?.split(',')[0]) as Locale

  if (!is_valid_locale(locale)) {
    locale = Locale.UZ
  }

  return locale
}

export const GetContext = createParamDecorator(
  (data: string, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>()

    const locale = extract_locale_from_request(request)

    const ctx: Context = {
      locale,
    }

    return ctx
  },
)
