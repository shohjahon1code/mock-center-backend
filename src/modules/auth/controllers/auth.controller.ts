import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import validator from 'validator'

import { Public } from 'src/common/decorators/public.decorator'
import { ResponseDTO } from 'src/common/decorators/respons.decorator'
import { BadRequestError } from 'src/common/errors/badrequest.error'
import { NotFoundError } from 'src/common/errors/not-found.error'
import { ResendService } from 'src/common/services/resend.service'
import { SmsService } from 'src/common/services/sms.service'
import { OrganizationsService } from 'src/modules/organizations/services/organizations.service'
import { UserDocument } from 'src/modules/users/schema/user.schema'

import { OTPResponseDTO, SignInResponseDTO } from '../dto/response.dto'
import {
  SendEmailOTP,
  SendPhoneNumberOTP,
  UserSignInDTO,
} from '../dto/signin.dto'
import { OrganizationSignUpDTO, UserSignUpDTO } from '../dto/signup.dto'
import { ForGoogleRequest } from '../interface/google-request.interface'
import { AuthService } from '../services/auth.service'

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly auth_service: AuthService,
    private readonly sms_service: SmsService,
    private readonly resend_service: ResendService,
    private readonly config_service: ConfigService,
    private readonly organization_service: OrganizationsService,
    private readonly jwt_service: JwtService,
  ) {}

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

  @Public()
  @Get('google/redirect')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: ForGoogleRequest, @Res() res: Response) {
    try {
      const redirect_url = this.config_service.get<string>('front_url')

      const token = await this.auth_service.sign_up_google({
        fio: `${req.user.firstName} ${req.user.lastName}`,
        email: req.user.email,
        profile_picture: req.user.picture,
      })

      res.redirect(`${redirect_url}?access_token=${token}`)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  @Public()
  @Post('/otp/phone-number')
  @ResponseDTO(OTPResponseDTO)
  async send_phone_number_otp(@Body() body: SendPhoneNumberOTP) {
    const test_users = {
      '+998123456789': 123456,
    }

    const otp_code = this.auth_service.generate_otp()
    const code_hash = otp_code.code_hash
    let code = otp_code.code

    // TEST USER
    if (body.phone_number in test_users) {
      code = test_users[body.phone_number]
    }

    const otp = await this.auth_service.create_otp({
      code,
      code_hash,
      contact: body.phone_number,
      auth_method: 'phone-number',
    })

    try {
      // TEST USER
      if (body.phone_number !== '+998123456789') {
        // await this.sms_service.sendMessage(
        //   `Mcdan ro'yxatdan o'tish uchun tasdiqlash kod: ${otp.code}.`,
        //   body.phone_number,
        // )
      }

      return { data: otp }
    } catch (error) {
      console.log(error)
      throw new InternalServerErrorException('Try again')
    }
  }

  @Public()
  @Post('/otp/email')
  @ResponseDTO(OTPResponseDTO)
  async sendEmailOTP(@Body() body: SendEmailOTP) {
    const normalized_email = validator.normalizeEmail(body.email, {
      all_lowercase: true,
      gmail_lowercase: true,
      gmail_remove_dots: true,
      gmail_remove_subaddress: true,
      gmail_convert_googlemaildotcom: true,
      outlookdotcom_remove_subaddress: true,
      yahoo_remove_subaddress: true,
      icloud_remove_subaddress: true,
    })

    if (!normalized_email) throw new BadRequestException('Invalid email')

    const otp_code = this.auth_service.generate_otp()
    const code_hash = otp_code.code_hash
    let code = otp_code.code

    // TEST USER
    if (normalized_email == 'test@mc.uz') {
      code = 123456
    }

    const otp = await this.auth_service.create_otp({
      code,
      code_hash,
      contact: normalized_email,
      auth_method: 'email',
    })

    try {
      // TEST USER
      if (normalized_email !== 'test@mc.uz') {
        // SEND OTP TO EMAIL
        await this.resend_service.sendEmail(normalized_email, `${code}`)
      }

      return { data: otp }
    } catch (error) {
      console.log(error)
      throw new InternalServerErrorException('Try again')
    }
  }

  @Public()
  @Post('/signup')
  @ResponseDTO(SignInResponseDTO)
  async signup(@Body() body: UserSignUpDTO) {
    let existing_user: UserDocument
    const otp = await this.auth_service.get_otp({
      code: body.code,
      code_hash: body.code_hash,
    })
    const normalized_email = null

    if (body.email) {
      const normalized_email = validator.normalizeEmail(body.email, {
        all_lowercase: true,
        gmail_lowercase: true,
        gmail_remove_dots: true,
        gmail_remove_subaddress: true,
        gmail_convert_googlemaildotcom: true,
        outlookdotcom_remove_subaddress: true,
        yahoo_remove_subaddress: true,
        icloud_remove_subaddress: true,
      })

      if (!normalized_email) throw new BadRequestException('Invalid email')
    }

    if (body.email) {
      existing_user = await this.auth_service.get_user_by_email(body.email)
    }

    if (body.phone_number) {
      existing_user = await this.auth_service.get_user_by_phone(
        body.phone_number,
      )
    }

    if (existing_user) {
      throw new BadRequestException(
        'User with this email or phone number exists',
      )
    }

    if (!otp) {
      throw new NotFoundException('Invalid otp code')
    }

    if (otp.auth_method == 'email' && normalized_email !== otp.email) {
      throw new BadRequestException(['incorrect email'])
    } else if (
      otp.auth_method == 'phone-number' &&
      otp.phone_number != body.phone_number
    ) {
      throw new BadRequestException('incorrect phone number')
    }

    const { access_token } = await this.auth_service.signup(body)

    await this.auth_service.delete_otp(otp._id)

    return { data: { access_token } }
  }

  @Public()
  @Post('/signin')
  @ResponseDTO(SignInResponseDTO)
  async signin(@Body() body: UserSignInDTO) {
    const access_token = await this.auth_service.signin(body)

    if (!access_token) {
      throw new UnauthorizedException('Invalid credintials')
    }

    return { data: { access_token } }
  }

  @Public()
  @Post('/organization/signup')
  @ResponseDTO(SignInResponseDTO)
  async signup_organization(@Body() body: OrganizationSignUpDTO) {
    let existing_user: UserDocument
    const otp = await this.auth_service.get_otp({
      code: body.code,
      code_hash: body.code_hash,
    })

    if (!otp) {
      throw new BadRequestError(AuthController.name)
    }

    if (body.email) {
      existing_user = await this.auth_service.get_user_by_email(body.email)
    }

    if (body.phone_number) {
      existing_user = await this.auth_service.get_user_by_phone(
        body.phone_number,
      )
    }

    if (existing_user) {
      throw new BadRequestException(
        'User with this email or phone number exists',
      )
    }

    // create user
    const { access_token, user } = await this.auth_service.signup({
      fio: body.fio,
      phone_number: body.phone_number,
      email: body.email,
      password: body.password,
    })

    await this.organization_service.create_user_organization(user, {
      name: body.organization_name,
    })

    await this.auth_service.delete_otp(otp._id)

    return { data: { user, access_token } }
  }

  @Public()
  @Post('/organization/signin')
  @ResponseDTO(SignInResponseDTO)
  async signin_organization(@Body() body: UserSignInDTO) {
    let user: UserDocument

    if (body.email) {
      user = await this.auth_service.get_user_by_email(body.email)
    }

    if (body.phone_number) {
      user = await this.auth_service.get_user_by_phone(body.phone_number)
    }

    if (!user) {
      throw new NotFoundError('User not found')
    }

    const is_match_password = this.auth_service.check_password(
      user.password,
      body.password,
    )

    if (!is_match_password) {
      throw new BadRequestException('invalid phone number or password')
    }

    const organization = await this.organization_service.retrieve(
      user.organization,
    )

    if (!organization) {
      throw new HttpException('Organization not found', 402)
    }

    const access_token = await this.jwt_service.signAsync({
      user: user._id,
      role: user.role,
    })

    return { data: { user, access_token, organization } }
  }
}
