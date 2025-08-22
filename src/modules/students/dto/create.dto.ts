import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsString } from 'class-validator'
import { Types } from 'mongoose'
import { IsObjectId } from 'nestjs-object-id'

export class CreateStudentDTO {
  @IsString()
  @IsNotEmpty()
  full_name: string

  @IsString()
  @IsNotEmpty()
  identifier: string

  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.organization))
  @ApiProperty({ example: '689728a55f5ea17b20418168' })
  organization: Types.ObjectId

  @IsObjectId()
  @Transform(({ obj }) => new Types.ObjectId(obj.branch))
  @ApiProperty({ example: '689728a55f5ea17b20418168' })
  branch: Types.ObjectId
}
