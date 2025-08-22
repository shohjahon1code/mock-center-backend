import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

import {
  COLLECTION_TIMESTAMPS,
  QuestionAnswers,
} from '../../../../common/constants'
import { ReadingSection } from '../../../../common/enums/test-type.enum'
import { Organization } from '../../../organizations/schema/organization.schema'

export type IeltsReadingExamDocument = HydratedDocument<IeltsReadingExam>

@Schema({
  timestamps: COLLECTION_TIMESTAMPS,
  collection: 'ielts-reading-exams',
})
export class IeltsReadingExam {
  @Prop()
  title: string

  @Prop({ type: Types.ObjectId, ref: Organization.name, required: true })
  organization: Types.ObjectId

  @Prop({ required: false })
  file: string

  @Prop({ type: String, enum: ReadingSection, default: ReadingSection.ONE })
  section: ReadingSection

  @Prop()
  questions: string

  @Prop()
  passage: string

  @Prop({ type: Object, default: {} })
  answers: QuestionAnswers

  @Prop({ default: true })
  status: boolean
}

export const IeltsReadingExamSchema =
  SchemaFactory.createForClass(IeltsReadingExam)
