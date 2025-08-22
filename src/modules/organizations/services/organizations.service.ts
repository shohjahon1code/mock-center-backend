import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { randomBytes } from 'crypto'
import { Model } from 'mongoose'
import slugify from 'slugify'

import { OrganizationRole } from 'src/common/enums/organization-status.enum'
import { AlreadyExistsError } from 'src/common/errors/already-exists.error'
import { BaseService } from 'src/common/services/base.service'
import { UserDocument } from 'src/modules/users/schema/user.schema'
import { UsersService } from 'src/modules/users/services/users.service'

import { CreateOrganizationDTO } from '../dto/create.dto'
import { UpdateOrganizationDTO } from '../dto/update.dto'
import {
  Organization,
  OrganizationDocument,
} from '../schema/organization.schema'

@Injectable()
export class OrganizationsService extends BaseService<OrganizationDocument> {
  constructor(
    @InjectModel(Organization.name)
    private organization_model: Model<OrganizationDocument>,
    private readonly user_service: UsersService,
  ) {
    super(organization_model)
  }

  async create_organization(data: CreateOrganizationDTO) {
    const existing_organization = await this.organization_model.findOne({
      name: data.name,
    })

    if (!existing_organization) {
      throw new BadRequestException('Already exists')
    }
    const slug = this.generate_slug(data.name)

    return this.create({
      ...data,
      slug,
    })
  }

  async create_user_organization(
    user: UserDocument,
    data: CreateOrganizationDTO,
  ) {
    if (!user.organization) {
      throw new AlreadyExistsError('User already has an organization')
    }

    const slug = this.generate_slug(data.name)

    const organization = await this.create({
      ...data,
      slug,
      members: [
        {
          user: user._id,
          role: OrganizationRole.ADMIN,
          joined_at: new Date(),
        },
      ],
    })

    await this.user_service.update(user._id, { organization: organization._id })

    return organization
  }

  async update_user_organization(
    user: UserDocument,
    data: UpdateOrganizationDTO,
  ) {
    if (!user.organization) {
      throw new AlreadyExistsError('User does not have an organization')
    }

    const organization = await this.update(user.organization, data)

    return organization
  }

  async add_member() {}

  async remove_member() {}

  generate_slug(name: string): string {
    const slug = slugify(name, { lower: true, strict: true, replacement: '-' })
    const random_string = randomBytes(3).toString('hex')

    return `${slug}-${random_string}`
  }
}
