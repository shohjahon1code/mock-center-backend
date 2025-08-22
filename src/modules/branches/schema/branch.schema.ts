import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { COLLECTION_TIMESTAMPS } from 'src/common/constants'
import { ModelStatus } from 'src/common/enums/model-status.enum'
import { Organization } from 'src/modules/organizations/schema/organization.schema'
import { User } from 'src/modules/users/schema/user.schema'

export type BranchDocument = HydratedDocument<Branch>

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'branches',
})
export class Branch {
  @Prop()
  name: string

  @Prop({
    type: Types.ObjectId,
    ref: Organization.name,
    required: true,
  })
  organization: Types.ObjectId

  @Prop()
  address?: string

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
  })
  manager?: Types.ObjectId

  @Prop({ default: ModelStatus.ACTIVE, enum: ModelStatus })
  status: ModelStatus
}

export const BranchSchema = SchemaFactory.createForClass(Branch)
