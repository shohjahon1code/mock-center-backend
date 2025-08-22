import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator'

import { ReadingSection } from 'src/common/enums/test-type.enum'
import { QuestionAnswers } from 'src/common/types'

export class CreateIeltsReadingDTO {
  @IsString()
  @IsNotEmpty()
  title: string

  @IsString()
  @IsOptional()
  file?: string

  @IsEnum(ReadingSection)
  @IsOptional()
  section?: ReadingSection

  @IsString()
  @IsNotEmpty()
  questions: string

  @IsString()
  @IsNotEmpty()
  passage: string

  @IsOptional()
  answers?: QuestionAnswers

  @IsBoolean()
  @IsOptional()
  status?: boolean
}
