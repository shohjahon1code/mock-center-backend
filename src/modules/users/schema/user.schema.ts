import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import { COLLECTION_TIMESTAMPS } from 'src/common/constants'
import { Locale } from 'src/common/enums/locale.enum'
import { UserRole } from 'src/common/enums/role.enum'
import { UserStatus } from 'src/common/enums/user-status.enum'

export type UserDocument = HydratedDocument<User>

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'users',
})
export class User {
  @Prop({ required: true })
  fio: string

  @Prop()
  dob?: Date

  @Prop({ unique: true, sparse: true })
  candidate_id?: string

  @Prop({ unique: true, sparse: true })
  email?: string

  @Prop()
  phone_number?: string

  @Prop()
  password?: string

  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole

  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
  })
  organization?: Types.ObjectId

  @Prop()
  profile_picture?: string

  @Prop()
  last_login?: Date

  @Prop({
    type: String,
    default: Locale.UZ,
    enum: Locale,
  })
  user_lang: Locale

  @Prop({
    type: String,
    default: UserStatus.ACTIVE,
    enum: UserStatus,
  })
  status: UserStatus
}

export const UserSchema = SchemaFactory.createForClass(User)
