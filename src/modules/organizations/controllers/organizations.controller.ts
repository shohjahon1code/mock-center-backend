import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ParseObjectIdPipe } from '@nestjs/mongoose'
import { ApiTags } from '@nestjs/swagger'

import { Context, GetContext } from 'src/common/decorators/context.decorator'
import { ResponseDTO } from 'src/common/decorators/respons.decorator'
import { Roles } from 'src/common/decorators/role.decorator'
import { CurrentUser } from 'src/common/decorators/user.decorator'
import { UserRole } from 'src/common/enums/role.enum'
import { BadRequestError } from 'src/common/errors/badrequest.error'
import { NotFoundError } from 'src/common/errors/not-found.error'
import { AuthService } from 'src/modules/auth/services/auth.service'
import { UserDocument } from 'src/modules/users/schema/user.schema'
import { UsersService } from 'src/modules/users/services/users.service'

import { CreateOrganizationTowardAdminDTO } from '../dto/create.dto'
import { OrganizationResponseDTO } from '../dto/response.dto'
import { UpdateOrganizationDTO } from '../dto/update.dto'
import { OrganizationsService } from '../services/organizations.service'

@ApiTags('Organizations')
@Controller('/api/organizations')
export class OrganizationsController {
  constructor(
    private readonly organization_service: OrganizationsService,
    private readonly user_service: UsersService,
    private readonly auth_service: AuthService,
  ) {}

  @Get('/me')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(OrganizationResponseDTO)
  async get_my_organization(
    @CurrentUser() current_user: UserDocument,
    @GetContext() ctx: Context,
  ) {
    const organization = await this.organization_service.retrieve(
      current_user._id,
      ctx,
    )

    if (!organization) {
      throw new NotFoundError(OrganizationsController.name, {
        id: organization._id,
      })
    }

    return { data: organization }
  }

  @Get('/')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(OrganizationResponseDTO)
  async getAll(@GetContext() ctx: Context) {
    const organizations = await this.organization_service.list({}, ctx)

    return { data: organizations }
  }

  @Get('/:id')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(OrganizationResponseDTO)
  async get(
    @Param('id', ParseObjectIdPipe) id: string,
    @GetContext() ctx: Context,
  ) {
    const organization = await this.organization_service.retrieve(id, ctx)

    if (!organization) {
      throw new NotFoundError(OrganizationsController.name, { id: id })
    }

    return { data: organization }
  }

  @Post('/')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(OrganizationResponseDTO)
  async create(
    @Body()
    {
      fio,
      dob,
      organization_name,
      password,
      email,
      phone_number,
    }: CreateOrganizationTowardAdminDTO,
  ) {
    const user = await this.user_service.chec_user_and_get(phone_number, email)

    if (user) {
      throw new BadRequestError('User with this credintials exists')
    }

    const { user: new_user } = await this.auth_service.signup({
      fio,
      dob,
      password,
      phone_number,
      email,
    })

    const organization =
      await this.organization_service.create_user_organization(new_user, {
        name: organization_name,
      })

    await this.user_service.update(new_user._id, {
      organization: organization._id,
    })

    return { data: new_user, organization }
  }

  @Put('/:id')
  @Roles(UserRole.SUPER_ADMIN)
  @ResponseDTO(OrganizationResponseDTO)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateOrganizationDTO,
    @GetContext() ctx: Context,
  ) {
    const update_organization = await this.organization_service.update(
      id,
      body,
      ctx,
    )

    if (!update_organization) {
      throw new NotFoundError(OrganizationsController.name, { id: id })
    }

    return { data: update_organization }
  }

  @Delete('/:id')
  @Roles(UserRole.SUPER_ADMIN)
  async delete(@Param('id', ParseObjectIdPipe) id: string) {
    const org = await this.organization_service.retrieve(id)

    if (!org) {
      throw new NotFoundError(OrganizationsController.name, { id: id })
    }

    await this.organization_service.delete(id)

    return { data: null }
  }
}
