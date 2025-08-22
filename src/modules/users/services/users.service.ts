import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { BaseService } from 'src/common/services/base.service'

import { User, UserDocument } from '../schema/user.schema'

@Injectable()
export class UsersService extends BaseService<UserDocument> {
  constructor(
    @InjectModel(User.name)
    private user_model: Model<UserDocument>,
  ) {
    super(user_model)
  }

  async chec_user_and_get(phone_number?: string, email?: string) {
    const filter: Record<string, string> = {}

    if (phone_number) {
      filter['phone_number'] = phone_number
    } else if (email) {
      filter['email'] = email
    }

    const user = await this.user_model.findOne(filter)

    if (!user) {
      return null
    }

    return user
  }
}
