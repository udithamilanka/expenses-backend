import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpenseDto } from './dto/query-expense.dto';
import { IsNumber, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

class MonthlyQueryDto {
  @Type(() => Number)
  @IsNumber()
  year: number;

  @IsOptional()
  @IsUUID()
  userId?: string;
}

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  findAll(@Query() query: QueryExpenseDto) {
    return this.expensesService.findAll(query);
  }

  @Get('monthly')
  findMonthly(@Query() query: MonthlyQueryDto) {
    return this.expensesService.findMonthly(query.year, query.userId);
  }

  @Get('summary')
  findSummary(@Query() query: QueryExpenseDto) {
    return this.expensesService.findSummary(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.expensesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateExpenseDto) {
    return this.expensesService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateExpenseDto) {
    return this.expensesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.expensesService.remove(id);
  }
}
