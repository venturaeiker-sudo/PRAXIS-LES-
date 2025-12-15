import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { CaseStatus } from '@prisma/client';
import { addDays, isBefore, differenceInDays } from 'date-fns';

@Injectable()
export class DeadlinesScheduler {
  private readonly logger = new Logger(DeadlinesScheduler.name);

  constructor(private prisma: PrismaService) { }

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async checkUpcomingDeadlines() {
    this.logger.log('Checking upcoming deadlines...');

    const now = new Date();
    const threeDaysFromNow = addDays(now, 3);
    const sevenDaysFromNow = addDays(now, 7);

    // Buscar casos con plazos próximos
    const cases = await this.prisma.case.findMany({
      where: {
        deletedAt: null,
        status: { notIn: [CaseStatus.CLOSED_WON, CaseStatus.CLOSED_LOST, CaseStatus.ARCHIVED] },
        deadlineDate: {
          gte: now,
          lte: sevenDaysFromNow,
        },
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    for (const caseData of cases) {
      if (caseData.deadlineDate) {
        const daysUntilDeadline = differenceInDays(caseData.deadlineDate, now);

        // Crear notificación
        await this.prisma.notification.create({
          data: {
            type: 'DEADLINE',
            title: `Plazo próximo: ${caseData.title}`,
            message: `El caso ${caseData.caseNumber} tiene un plazo en ${daysUntilDeadline} día(s)`,
            userId: caseData.assignedToId,
            metadata: {
              caseId: caseData.id,
              caseNumber: caseData.caseNumber,
              deadlineDate: caseData.deadlineDate,
              daysUntilDeadline,
            },
          },
        });

        this.logger.log(
          `Notification created for case ${caseData.caseNumber} - ${daysUntilDeadline} days until deadline`,
        );
      }
    }

    this.logger.log(`Checked ${cases.length} cases with upcoming deadlines`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async checkOverdueDeadlines() {
    this.logger.log('Checking overdue deadlines...');

    const now = new Date();

    // Buscar casos con plazos vencidos
    const cases = await this.prisma.case.findMany({
      where: {
        deletedAt: null,
        status: { notIn: [CaseStatus.CLOSED_WON, CaseStatus.CLOSED_LOST, CaseStatus.ARCHIVED] },
        deadlineDate: {
          lt: now,
        },
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    for (const caseData of cases) {
      if (caseData.deadlineDate) {
        const daysOverdue = differenceInDays(now, caseData.deadlineDate);

        // Crear notificación urgente
        await this.prisma.notification.create({
          data: {
            type: 'DEADLINE',
            title: `⚠️ PLAZO VENCIDO: ${caseData.title}`,
            message: `El caso ${caseData.caseNumber} tiene un plazo vencido hace ${daysOverdue} día(s)`,
            userId: caseData.assignedToId,
            metadata: {
              caseId: caseData.id,
              caseNumber: caseData.caseNumber,
              deadlineDate: caseData.deadlineDate,
              daysOverdue,
              urgent: true,
            },
          },
        });

        this.logger.warn(
          `Overdue notification created for case ${caseData.caseNumber} - ${daysOverdue} days overdue`,
        );
      }
    }

    this.logger.log(`Checked ${cases.length} cases with overdue deadlines`);
  }
}
