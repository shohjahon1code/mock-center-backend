import { Controller } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

import { StudentsService } from '../services/students.service'

@ApiBearerAuth()
@ApiTags('Students')
@Controller('/api/students')
export class StudentsController {
  constructor(private readonly student_service: StudentsService) {}
}
