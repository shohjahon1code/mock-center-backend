import { PartialType } from '@nestjs/swagger'

import { CreateBranchDTO } from './create.dto'

export class UpdateBranchDTO extends PartialType(CreateBranchDTO) {}
