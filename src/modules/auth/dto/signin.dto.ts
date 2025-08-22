import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

export class UserSignInDTO {
  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsPhoneNumber()
  phone_number?: string

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string
}

export class SendEmailOTP {
  @IsEmail()
  @IsNotEmpty()
  email: string
}

export class SendPhoneNumberOTP {
  @IsPhoneNumber()
  @IsNotEmpty()
  phone_number: string
}
