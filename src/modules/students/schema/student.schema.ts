import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { COLLECTION_TIMESTAMPS } from 'src/common/constants'
import { ModelStatus } from 'src/common/enums/model-status.enum'
import { Branch } from 'src/modules/branches/schema/branch.schema'
import { Organization } from 'src/modules/organizations/schema/organization.schema'

export type StudentDocument = HydratedDocument<Student>

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'students',
})
export class Student {
  @Prop()
  full_name: string

  @Prop({ unique: true })
  identifier: string

  @Prop({ type: Types.ObjectId, ref: Branch.name })
  branch: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: Organization.name })
  organization: Types.ObjectId

  @Prop({ default: ModelStatus.ACTIVE, enum: ModelStatus })
  status: ModelStatus
}

export const StudentSchema = SchemaFactory.createForClass(Student)
