import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

export class CreateBranchDTO {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.organization))
  @ApiProperty({ example: '689728a55f5ea17b20418168' })
  organization: Types.ObjectId

  @IsString()
  @IsOptional()
  address?: string

  @IsObjectId()
  @IsOptional()
  @Transform(({ obj }) => new Types.ObjectId(obj.manager))
  @ApiProperty({ example: '689728a55f5ea17b20418168' })
  manager: Types.ObjectId
}
