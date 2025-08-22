import { ExecutionContext, createParamDecorator } from '@nestjs/common'

import { UserDocument } from 'src/modules/users/schema/user.schema'

export const CurrentUser = createParamDecorator(
  (data: string, context: ExecutionContext) => {
    return context.switchToHttp().getRequest().user as UserDocument
  },
)
