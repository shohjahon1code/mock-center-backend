import { Expose, Transform } from 'class-transformer'

import { transform_object_id } from 'src/common/utils/transform-object-id'

export class OrganizationResponseDTO {
  @Expose()
  @Transform(transform_object_id)
  _id: string

  @Expose()
  name: string

  @Expose()
  description: string

  @Expose()
  logo_url: string

  @Expose()
  slug: string

  @Expose()
  admin_url: string

  @Expose()
  client_url: string

  @Expose()
  status: string
}
