import { Expose, Transform } from 'class-transformer'
import { Types } from 'mongoose'

import { ReadingSection } from 'src/common/enums/test-type.enum'
import { QuestionAnswers } from 'src/common/types'
import { transform_object_id } from 'src/common/utils/transform-object-id'

export class IeltsReadingResponseDTO {
  @Expose()
  @Transform(transform_object_id)
  _id: Types.ObjectId

  @Expose()
  title: string

  @Expose()
  file: string

  @Expose()
  section: ReadingSection

  @Expose()
  questions: string

  @Expose()
  passage: string

  @Expose()
  answers: QuestionAnswers

  @Expose()
  status: string
}
