import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { PassportModule } from '@nestjs/passport'

import { ResendService } from 'src/common/services/resend.service'
import { SmsService } from 'src/common/services/sms.service'

import { OrganizationsModule } from '../organizations/organizations.module'
import { User, UserSchema } from '../users/schema/user.schema'
import { AuthController } from './controllers/auth.controller'
import { OTP, OTPSchema } from './schema/otp.schema'
import { AuthService } from './services/auth.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: OTP.name, schema: OTPSchema },
    ]),
    PassportModule.register({ defaultStrategy: 'google' }),
    OrganizationsModule,
  ],
  providers: [AuthService, SmsService, ResendService],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
