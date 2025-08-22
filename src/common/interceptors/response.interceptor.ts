import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common'
import { plainToInstance } from 'class-transformer'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

import { extract_locale_from_request } from '../decorators/context.decorator'
import { RESPONSE_DTO_KEY } from '../decorators/respons.decorator'

@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest()
    const locale = extract_locale_from_request(request)

    const metadata = Reflect.getMetadata(RESPONSE_DTO_KEY, context.getHandler())

    if (!metadata || !metadata.dto) {
      return next.handle()
    }

    return next.handle().pipe(
      map((data) => {
        const serialized_data = plainToInstance(metadata.dto, data.data, {
          excludeExtraneousValues: true,

          // @ts-expect-error custom option
          locale,
        })
        return { ...data, data: serialized_data }
      }),
    )
  }
}
