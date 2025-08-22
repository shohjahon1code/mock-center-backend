import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { Observable } from 'rxjs'

import { IS_PUBLIC_KEY } from '../decorators/public.decorator'
import { ROLES_KEY } from '../decorators/role.decorator'
import { UserRole } from '../enums/role.enum'
import { AccessContorlService } from '../services/acess-control.service'

export class TokenDTO {
  id: number
  role: UserRole
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private access_control_service: AccessContorlService,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const is_public = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (is_public) {
      return true
    }

    const required_roles =
      this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || []

    if (required_roles.length === 0) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const user = request['user'] as TokenDTO

    for (const role of required_roles) {
      const result = this.access_control_service.is_authorized({
        required_role: role,
        current_role: user.role,
      })

      if (result) {
        return true
      }
    }

    throw new ForbiddenException('you dont have permission to this route')
  }
}
