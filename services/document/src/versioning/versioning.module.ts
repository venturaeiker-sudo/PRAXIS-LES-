import { Module } from '@nestjs/common';
import { VersioningService } from './versioning.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    providers: [VersioningService],
    exports: [VersioningService],
})
export class VersioningModule { }
