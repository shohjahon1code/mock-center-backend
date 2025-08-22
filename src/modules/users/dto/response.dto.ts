import { Expose, Transform } from 'class-transformer'
import { Types } from 'mongoose'

import { Locale } from 'src/common/enums/locale.enum'
import { transform_object_id } from 'src/common/utils/transform-object-id'

export class UserResponseDTO {
  @Expose()
  @Transform(transform_object_id)
  _id: Types.ObjectId

  @Expose()
  fio: string

  @Expose()
  dob: string

  @Expose()
  candidate_id: string

  @Expose()
  email: string

  @Expose()
  phone_number: string

  @Expose()
  role: string

  @Expose()
  profile_picture: string

  @Expose()
  last_login: Date

  @Expose()
  user_lang: Locale

  @Expose()
  status: string
}
