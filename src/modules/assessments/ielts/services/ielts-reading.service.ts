import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { BaseService } from 'src/common/services/base.service'

import {
  IeltsReadingExam,
  IeltsReadingExamDocument,
} from '../schemas/ielts-reading.schema'

@Injectable()
export class IeltsReadingExamService extends BaseService<IeltsReadingExamDocument> {
  constructor(
    @InjectModel(IeltsReadingExam.name)
    private readonly ielts_reading_service: Model<IeltsReadingExamDocument>,
  ) {
    super(ielts_reading_service)
  }
}
