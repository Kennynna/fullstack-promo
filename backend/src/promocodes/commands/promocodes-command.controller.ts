import { Body, Controller, Delete, Param, Patch, Post } from '@nestjs/common';
import { PromocodeCommandService } from '../services/promocode-command.service';
import {
  ApplyPromocodeDto,
  CreatePromocodeDto,
  UpdatePromocodeDto,
} from '../dto/promocode.dto';

/**
 * Command-контроллер: только мутации через MongoDB.
 * Не выполняет чтение из ClickHouse.
 */
@Controller('promocodes')
export class PromocodesCommandController {
  constructor(private readonly commandService: PromocodeCommandService) {}

  @Post()
  create(@Body() dto: CreatePromocodeDto) {
    return this.commandService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePromocodeDto) {
    return this.commandService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.commandService.remove(id);
  }

  @Post(':id/apply')
  apply(@Param('id') id: string, @Body() dto: ApplyPromocodeDto) {
    return this.commandService.apply(id, dto);
  }
}
