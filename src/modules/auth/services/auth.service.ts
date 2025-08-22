import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { InjectModel } from '@nestjs/mongoose'
import * as bcrypt from 'bcryptjs'
import { Model, Types } from 'mongoose'
import * as crypto from 'node:crypto'

import { UserStatus } from 'src/common/enums/user-status.enum'
import { User, UserDocument } from 'src/modules/users/schema/user.schema'

import { UserSignInDTO } from '../dto/signin.dto'
import { UserSignUpDTO } from '../dto/signup.dto'
import { AuthMethod, OTP, OTPDocument } from '../schema/otp.schema'

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly user_model: Model<UserDocument>,
    @InjectModel(OTP.name) readonly otp_model: Model<OTPDocument>,
    private readonly jwt_service: JwtService,
    private config_service: ConfigService,
  ) {}

  generate_otp() {
    const code = Math.floor(100000 + Math.random() * 900000)

    const code_token = crypto.randomBytes(32).toString('hex')
    const code_hash = crypto
      .createHash('sha256')
      .update(code_token)
      .digest('hex')

    return { code, code_hash }
  }

  async get_otp({ code, code_hash }: { code: number; code_hash: string }) {
    const otp = await this.otp_model.findOne({
      code,
      code_hash,
      created_at: { $gte: new Date(Date.now() - 60000) },
    })

    return otp
  }

  async create_otp(data: {
    code: number
    code_hash: string
    contact: string
    auth_method: AuthMethod
  }) {
    const new_data = {
      code: data.code,
      code_hash: data.code_hash,
      auth_method: data.auth_method,
      ...(data.auth_method === 'phone-number'
        ? { phone_number: data.contact }
        : { email: data.contact }),
    }

    const otp = await this.otp_model.create(new_data)

    return otp
  }

  delete_otp(id: Types.ObjectId) {
    return this.otp_model.findByIdAndDelete(id)
  }

  async get_user_by_phone(phone_number: string) {
    const user = await this.user_model.findOneAndUpdate(
      {
        phone_number,
        is_deleted: false,
      },
      { auth_method: 'phone-number' },
    )

    return user
  }

  async get_user_by_email(email: string) {
    const user = await this.user_model
      .findOne({
        email,
        is_deleted: false,
      })
      .select('+password')

    return user
  }

  async get_user(id: Types.ObjectId) {
    const user = await this.user_model.findOne({
      _id: id,
      status: UserStatus.ACTIVE,
    })

    return user
  }

  async signup(data: Partial<UserSignUpDTO>) {
    const new_password = await this.hash_password(data.password)
    const candidate_id = await this.generate_unique_candidate_id()

    const new_user = await this.user_model.create({
      ...data,
      password: new_password,
      candidate_id,
      last_login: new Date(),
    })

    const access_token = this.jwt_service.signAsync({
      user: new_user._id,
      role: new_user.role,
    })

    return { access_token, user: new_user }
  }

  async sign_up_google(data: any) {
    const candidate_id = await this.generate_unique_candidate_id()

    const new_user = await this.user_model.create({
      ...data,
      candidate_id,
      last_login: new Date(),
    })

    return this.jwt_service.signAsync({ user: new_user._id })
  }

  async signin(data: UserSignInDTO) {
    const filter: Record<string, string> = {}

    if (data.email) {
      filter['email'] = data.email
    } else if (data.phone_number) {
      filter['phone_number'] = data.phone_number
    }

    const user = await this.user_model.findOne(filter)

    if (!user) {
      return null
    }

    const is_correct_password = await this.check_password(
      user.password,
      data.password,
    )

    if (!is_correct_password) {
      return null
    }
    return this.jwt_service.signAsync({ user: user._id })
  }

  async hash_password(password: string) {
    const hash = await bcrypt.hash(password, 12)

    return hash
  }

  async check_password(old_passowrd: string, new_password: string) {
    const is_match = await bcrypt.compare(new_password, old_passowrd)

    return is_match
  }

  async generate_unique_candidate_id(): Promise<string> {
    let candidate_id: string
    let is_unique = false
    let attempts = 0
    const max_attempts = 20

    while (!is_unique && attempts < max_attempts) {
      candidate_id = this.generate_unique_candidate_number()

      const existing_user = await this.user_model
        .findOne({ candidate_id: candidate_id })
        .exec()

      is_unique = !existing_user
      attempts++
    }

    return candidate_id
  }

  private generate_unique_candidate_number(): string {
    const random_num = Math.floor(100000 + Math.random() * 900000).toString()

    return random_num
  }
}
