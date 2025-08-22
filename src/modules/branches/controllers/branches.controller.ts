import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { ParseObjectIdPipe } from 'nestjs-object-id'

import { Context, GetContext } from 'src/common/decorators/context.decorator'
import { ResponseDTO } from 'src/common/decorators/respons.decorator'
import { Roles } from 'src/common/decorators/role.decorator'
import { CurrentUser } from 'src/common/decorators/user.decorator'
import { UserRole } from 'src/common/enums/role.enum'
import { NotFoundError } from 'src/common/errors/not-found.error'
import { UserDocument } from 'src/modules/users/schema/user.schema'

import { CreateBranchDTO } from '../dto/create.dto'
import { BranchResponseDTO } from '../dto/response.dto'
import { UpdateBranchDTO } from '../dto/update.dto'
import { BranchesService } from '../services/branches.service'

@ApiBearerAuth()
@ApiTags('Branches')
@Controller('api/branches')
export class BranchesController {
  constructor(private readonly branch_service: BranchesService) {}

  @Get('/')
  @Roles(UserRole.ORG_ADMIN)
  @ResponseDTO(BranchResponseDTO)
  async getAll(@GetContext() ctx: Context) {
    const branches = await this.branch_service.list({}, ctx)

    return { data: branches }
  }

  @Get('/:id')
  @Roles(UserRole.ORG_ADMIN)
  @ResponseDTO(BranchResponseDTO)
  async get(
    @Param('id', ParseObjectIdPipe) id: string,
    @GetContext() ctx: Context,
  ) {
    const branch = await this.branch_service.retrieve(id, ctx)

    if (!branch) {
      throw new NotFoundError(BranchesController.name, { id: id })
    }
  }

  @Post('/')
  @Roles(UserRole.ORG_ADMIN)
  @ResponseDTO(BranchResponseDTO)
  async create(@Body() body: CreateBranchDTO) {
    const branch = await this.branch_service.create(body)

    return { data: branch }
  }

  @Put('/:id')
  @Roles(UserRole.ORG_ADMIN)
  @ResponseDTO(BranchResponseDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateBranchDTO,
    @GetContext() ctx: Context,
  ) {
    const update_branch = await this.branch_service.update(id, body, ctx)

    if (!update_branch) {
      throw new NotFoundError(BranchesController.name, { id: id })
    }

    return { data: update_branch }
  }

  @Delete('/:id')
  @Roles(UserRole.ORG_ADMIN)
  async delete(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: UserDocument,
  ) {
    const branch = await this.branch_service.retrieve(id)

    if (!branch) {
      throw new NotFoundError(BranchesController.name, { id: id })
    }

    if (branch.organization.toString() !== user.organization?.toString()) {
      throw new ForbiddenException(
        'You can only delete branches from your own organization',
      )
    }

    await this.branch_service.delete(id)

    return { data: null }
  }
}
