import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

import {
  COLLECTION_TIMESTAMPS,
  MongooseDocument,
  QuestionAnswers,
} from '../../../../common/constants'
import { ListeningSection } from '../../../../common/enums/test-type.enum'
import { Organization } from '../../../organizations/schema/organization.schema'

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'ielts-listening-exams',
})
export class IeltsListeningExam extends Document {
  @Prop()
  title: string

  @Prop({ type: Types.ObjectId, ref: Organization.name, required: true })
  organization: Types.ObjectId

  @Prop({ required: false })
  file: string

  @Prop({ type: String, enum: ListeningSection, default: ListeningSection.ONE })
  section: ListeningSection

  @Prop()
  questions: string

  @Prop({ required: false })
  audioFile: string

  @Prop({ required: false })
  transcript: string

  @Prop({ type: Object, default: {} })
  answers: QuestionAnswers

  @Prop({ default: true })
  status: boolean
}

export type IeltsListeningExamDocument = MongooseDocument<IeltsListeningExam>
export const IeltsListeningExamSchema =
  SchemaFactory.createForClass(IeltsListeningExam)
