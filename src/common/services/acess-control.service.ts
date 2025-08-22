import { Injectable } from '@nestjs/common'

import { UserRole } from '../enums/role.enum'

interface IsAuthorizedParams {
  current_role: UserRole
  required_role: UserRole
}

@Injectable()
export class AccessContorlService {
  private hierarchies: Array<Map<string, number>> = []
  private priority: number = 1

  constructor() {
    this.build_roles([UserRole.USER, UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN])
    this.build_roles([UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN])
  }

  private build_roles(roles: UserRole[]) {
    const hierarchy: Map<string, number> = new Map()
    roles.forEach((role) => {
      hierarchy.set(role, this.priority)
      this.priority++
    })
    this.hierarchies.push(hierarchy)
  }

  public is_authorized({ current_role, required_role }: IsAuthorizedParams) {
    for (const hierarchy of this.hierarchies) {
      const priority = hierarchy.get(current_role)
      const required_priority = hierarchy.get(required_role)
      if (priority && required_priority && priority >= required_priority) {
        return true
      }
    }
    return false
  }
}
