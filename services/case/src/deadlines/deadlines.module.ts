import { Module } from '@nestjs/common';
import { DeadlinesService } from './deadlines.service';
import { DeadlinesScheduler } from './deadlines.scheduler';

@Module({
    providers: [DeadlinesService, DeadlinesScheduler],
    exports: [DeadlinesService],
})
export class DeadlinesModule { }
