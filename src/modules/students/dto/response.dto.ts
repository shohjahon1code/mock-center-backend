import { Expose, Transform } from 'class-transformer'
import { Types } from 'mongoose'

import { transform_object_id } from 'src/common/utils/transform-object-id'

export class StudentTesponseDTO {
  @Expose()
  @Transform(transform_object_id)
  _id: Types.ObjectId

  @Expose()
  full_name: string

  @Expose()
  indentifier: string

  @Expose()
  organization: string

  @Expose()
  branch: string
}
