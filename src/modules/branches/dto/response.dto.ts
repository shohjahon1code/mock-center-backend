import { Expose, Transform } from 'class-transformer'
import { Types } from 'mongoose'

import { transform_object_id } from 'src/common/utils/transform-object-id'

export class BranchResponseDTO {
  @Expose()
  @Transform(transform_object_id)
  _id: Types.ObjectId

  @Expose()
  name: string

  @Expose()
  organization: string

  @Expose()
  address: string

  @Expose()
  manager: string

  @Expose()
  status: string
}
