import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

import { BaseService } from 'src/common/services/base.service'

import { Branch, BranchDocument } from '../schema/branch.schema'

@Injectable()
export class BranchesService extends BaseService<BranchDocument> {
  constructor(
    @InjectModel(Branch.name)
    private readonly branch_model: Model<BranchDocument>,
  ) {
    super(branch_model)
  }
}
