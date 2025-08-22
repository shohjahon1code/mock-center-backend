import { Controller, Get, Param } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Context, GetContext } from 'src/common/decorators/context.decorator'
import { ResponseDTO } from 'src/common/decorators/respons.decorator'
import { Roles } from 'src/common/decorators/role.decorator'
import { UserRole } from 'src/common/enums/role.enum'
import { NotFoundError } from 'src/common/errors/not-found.error'

import { IeltsReadingResponseDTO } from '../dto/ielts-reading-dto/response.dto'
import { IeltsReadingExamService } from '../services/ielts-reading.service'

@ApiBearerAuth()
@ApiTags('Ielts-reading')
@Controller('api/ilets/reading')
export class IeltsReadingExamController {
  constructor(
    private readonly ielts_reading_service: IeltsReadingExamService,
  ) {}

  @Get('/')
  @Roles(UserRole.ORG_ADMIN)
  @ResponseDTO(IeltsReadingResponseDTO)
  async getAll(@GetContext() ctx: Context) {
    const readings = await this.ielts_reading_service.list({}, ctx)

    return { data: readings }
  }

  @Get('/:id')
  @ResponseDTO(IeltsReadingResponseDTO)
  async get(
    @Param('id', ParseObjectIdPipe) id: string,
    @GetContext() ctx: Context,
  ) {
    const reading = await this.ielts_reading_service.retrieve(id, ctx)

    if (!reading) {
      throw new NotFoundError(IeltsReadingExamController.name, { id: id })
    }

    return { data: reading }
  }
}
