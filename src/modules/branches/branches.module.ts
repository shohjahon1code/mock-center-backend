import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'

import { BranchesController } from './controllers/branches.controller'
import { Branch, BranchSchema } from './schema/branch.schema'
import { BranchesService } from './services/branches.service'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Branch.name, schema: BranchSchema }]),
  ],
  providers: [BranchesService],
  controllers: [BranchesController],
})
export class BranchesModule {}
