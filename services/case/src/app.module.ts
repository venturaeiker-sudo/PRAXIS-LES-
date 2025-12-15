import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './prisma/prisma.module';
import { CasesModule } from './cases/cases.module';
import { ClientsModule } from './clients/clients.module';
import { ActivitiesModule } from './activities/activities.module';
import { DeadlinesModule } from './deadlines/deadlines.module';
import { CommentsModule } from './comments/comments.module';
import { JwtStrategy } from './common/strategies/jwt.strategy';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    PrismaModule,
    CasesModule,
    ClientsModule,
    ActivitiesModule,
    DeadlinesModule,
    CommentsModule,
  ],
  controllers: [],
  providers: [JwtStrategy],
})
export class AppModule { }
