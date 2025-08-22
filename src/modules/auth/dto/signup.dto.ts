import { Type } from 'class-transformer'
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

import { Locale } from 'src/common/enums/locale.enum'

export class UserSignUpDTO {
  @IsString()
  fio: string

  @IsDate()
  @Type(() => Date)
  dob: Date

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

  @IsOptional()
  @IsString()
  profile_picture?: string

  @IsOptional()
  @IsEnum(Locale)
  user_lang?: Locale

  @IsNumber()
  code: number

  @IsString()
  code_hash: string
}

export class OrganizationSignUpDTO {
  @IsString()
  fio: string

  @IsDate()
  @Type(() => Date)
  dob: Date

  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsPhoneNumber()
  phone_number?: string

  @IsString()
  organization_name: string

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string

  @IsNumber()
  code: number

  @IsString()
  code_hash: string
}
