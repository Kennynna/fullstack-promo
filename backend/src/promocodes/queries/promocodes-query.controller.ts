import { Controller, Get, Param, Query } from '@nestjs/common';
import { PromocodeQueryService } from '../services/promocode-query.service';
import { PromocodeQueryDto } from '../dto/promocode.dto';

/**
 * Query-контроллер: только чтение из ClickHouse.
 * Не обращается к MongoDB.
 */
@Controller('promocodes')
export class PromocodesQueryController {
  constructor(private readonly queryService: PromocodeQueryService) {}

  @Get()
  findAll(@Query() query: PromocodeQueryDto) {
    return this.queryService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.queryService.findOne(id);
  }
}
