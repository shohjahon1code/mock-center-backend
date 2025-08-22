import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { COLLECTION_TIMESTAMPS } from 'src/common/constants'
import {
  OrganizationRole,
  OrganizationStatus,
} from 'src/common/enums/organization-status.enum'
import { User } from 'src/modules/users/schema/user.schema'

export type OrganizationDocument = HydratedDocument<Organization>

@Schema({ _id: false })
export class OrganizationMember {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  user: Types.ObjectId

  @Prop({
    type: String,
    default: OrganizationRole.MEMBER,
    enum: Object.values(OrganizationRole),
  })
  role: OrganizationRole

  @Prop({ default: Date.now })
  joined_at: Date
}

export const OrganizationMemberSchema =
  SchemaFactory.createForClass(OrganizationMember)

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'organizations',
})
export class Organization {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  owner: Types.ObjectId

  @Prop({ required: true })
  name: string

  @Prop()
  description?: string

  @Prop()
  logo_url?: string

  @Prop({ unique: true, required: true })
  slug: string

  @Prop([OrganizationMemberSchema])
  members?: OrganizationMember[]

  @Prop()
  admin_url?: string

  @Prop()
  client_url?: string

  @Prop({
    type: String,
    default: OrganizationStatus.DRAFT,
    enum: OrganizationStatus,
  })
  status: OrganizationStatus
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization)
