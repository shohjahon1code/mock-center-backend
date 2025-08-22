import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { BaseService } from 'src/common/services/base.service'

import { Student, StudentDocument } from '../schema/student.schema'

@Injectable()
export class StudentsService extends BaseService<StudentDocument> {
  constructor(
    @InjectModel(Student.name)
    private readonly student_model: Model<StudentDocument>,
  ) {
    super(student_model)
  }
}
