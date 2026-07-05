import { Controller, Get, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { UsageQueryDto } from '../promocodes/dto/promocode.dto';

  /** Query-контроллер аналитики: только чтение из ClickHouse. */
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  getSummary() {
    return this.analyticsService.getSummary();
  }

  @Get('usages')
  getUsages(@Query() query: UsageQueryDto) {
    return this.analyticsService.getUsages(query);
  }
}
