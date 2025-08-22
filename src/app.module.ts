import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { JwtModule } from '@nestjs/jwt'
import { MongooseModule } from '@nestjs/mongoose'

import { AuthGuard } from './common/guards/auth.guard'
import { RolesGuard } from './common/guards/role.guard'
import { AccessContorlService } from './common/services/acess-control.service'
import { configuration } from './config/config'
import { AssessmentsModule } from './modules/assessments/assessments.module'
import { AuthModule } from './modules/auth/auth.module'
import { BranchesModule } from './modules/branches/branches.module'
import { OrganizationsModule } from './modules/organizations/organizations.module'
import { StudentsModule } from './modules/students/students.module'
import { UsersModule } from './modules/users/users.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config_service: ConfigService) => ({
        uri: config_service.get('database.uri'),
        user: config_service.get('database.user'),
        pass: config_service.get('database.password'),
        dbName: config_service.get('database.name'),
      }),
      inject: [ConfigService],
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        global: true,
        secret: configService.get<string>('jwt_secret'),
      }),
      inject: [ConfigService],
      global: true,
    }),
    AuthModule,
    UsersModule,
    OrganizationsModule,
    StudentsModule,
    BranchesModule,
    AssessmentsModule,
  ],

  controllers: [],
  providers: [
    AccessContorlService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
