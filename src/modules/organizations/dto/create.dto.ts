import { OmitType } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

import { OrganizationSignUpDTO } from 'src/modules/auth/dto/signup.dto'

export class CreateOrganizationDTO {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsOptional()
  description?: string

  @IsString()
  @IsOptional()
  logo_url?: string
}

export class CreateOrganizationTowardAdminDTO extends OmitType(
  OrganizationSignUpDTO,
  ['code', 'code_hash'] as const,
) {}
