import { PartialType } from '@nestjs/swagger'

import { CreateOrganizationDTO } from './create.dto'

export class UpdateOrganizationDTO extends PartialType(CreateOrganizationDTO) {}
