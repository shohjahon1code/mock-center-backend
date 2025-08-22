import { PartialType } from '@nestjs/swagger'

import { CreateIeltsReadingDTO } from './create.dto'

export class UpdateIeltsReadingDTO extends PartialType(CreateIeltsReadingDTO) {}
