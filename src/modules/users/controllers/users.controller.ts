import { Body, Controller, Delete, Get, Param, Put } from '@nestjs/common'
import { ParseObjectIdPipe } from '@nestjs/mongoose'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

import { Context, GetContext } from 'src/common/decorators/context.decorator'
import { ResponseDTO } from 'src/common/decorators/respons.decorator'
import { Roles } from 'src/common/decorators/role.decorator'
import { CurrentUser } from 'src/common/decorators/user.decorator'
import { UserRole } from 'src/common/enums/role.enum'
import { NotFoundError } from 'src/common/errors/not-found.error'

import { UserResponseDTO } from '../dto/response.dto'
import { UpdateUserDTO } from '../dto/update.dto'
import { UserDocument } from '../schema/user.schema'
import { UsersService } from '../services/users.service'

@ApiTags('Users')
@ApiBearerAuth()
@Controller('api/users')
export class UsersController {
  constructor(private readonly user_service: UsersService) {}

  @Get('/me')
  @ResponseDTO(UserResponseDTO)
  async get_me(
    @CurrentUser() current_user: UserDocument,
    @GetContext() ctx: Context,
  ) {
    const user = await this.user_service.retrieve(current_user._id, {
      populate: ['organization'],
      ...ctx,
    })

    if (!user) {
      throw new NotFoundError(UsersController.name, { id: current_user._id })
    }

    return { data: user }
  }

  @Get('/')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(UserResponseDTO)
  async getAll(@GetContext() ctx: Context) {
    const users = await this.user_service.list({}, ctx)

    return { data: users }
  }

  @Get('/:id')
  @ResponseDTO(UserResponseDTO)
  async get(
    @Param('id', ParseObjectIdPipe) id: string,
    @GetContext() ctx: Context,
  ) {
    const user = await this.user_service.retrieve(id, ctx)

    if (!user) {
      throw new NotFoundError(UsersController.name, { id: id })
    }

    return { data: user }
  }

  @Put('/:id')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(UserResponseDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateUserDTO,
    @GetContext() ctx: Context,
  ) {
    const update_user = await this.user_service.update(id, body, ctx)

    if (!update_user) {
      throw new NotFoundError(UsersController.name, { id: id })
    }

    return { data: update_user }
  }

  @Delete('/:id')
  @Roles(UserRole.SUPER_ADMIN)
  async delete(@Param('id') id: string) {
    const user = await this.user_service.retrieve(id)

    if (!user) {
      throw new NotFoundError(UsersController.name, { id: id })
    }

    await this.user_service.delete(id)

    return { data: null }
  }
}
