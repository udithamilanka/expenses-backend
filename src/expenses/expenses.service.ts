import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpenseDto } from './dto/query-expense.dto';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
  ) {}

  async findAll(query: QueryExpenseDto): Promise<Expense[]> {
    const qb = this.expensesRepository
      .createQueryBuilder('expense')
      .leftJoinAndSelect('expense.user', 'user')
      .orderBy('expense.date', 'DESC');

    if (query.userId) {
      qb.andWhere('expense.userId = :userId', { userId: query.userId });
    }
    if (query.category) {
      qb.andWhere('expense.category = :category', {
        category: query.category,
      });
    }
    if (query.year) {
      qb.andWhere('EXTRACT(YEAR FROM expense.date) = :year', {
        year: query.year,
      });
    }
    if (query.month) {
      qb.andWhere('EXTRACT(MONTH FROM expense.date) = :month', {
        month: query.month,
      });
    }

    return qb.getMany();
  }

  async findOne(id: string): Promise<Expense> {
    const expense = await this.expensesRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!expense) {
      throw new NotFoundException(`Expense ${id} not found`);
    }
    return expense;
  }

  async findMonthly(
    year: number,
    userId?: string,
  ): Promise<{ month: number; total: string; count: string }[]> {
    const qb = this.expensesRepository
      .createQueryBuilder('expense')
      .select('EXTRACT(MONTH FROM expense.date)::int', 'month')
      .addSelect('SUM(expense.amount)', 'total')
      .addSelect('COUNT(expense.id)', 'count')
      .where('EXTRACT(YEAR FROM expense.date) = :year', { year });

    if (userId) {
      qb.andWhere('expense.userId = :userId', { userId });
    }

    return qb
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();
  }

  async findSummary(
    query: QueryExpenseDto,
  ): Promise<{ category: string; total: string; count: string }[]> {
    const qb = this.expensesRepository
      .createQueryBuilder('expense')
      .select('expense.category', 'category')
      .addSelect('SUM(expense.amount)', 'total')
      .addSelect('COUNT(expense.id)', 'count');

    if (query.userId) {
      qb.andWhere('expense.userId = :userId', { userId: query.userId });
    }
    if (query.year) {
      qb.andWhere('EXTRACT(YEAR FROM expense.date) = :year', {
        year: query.year,
      });
    }
    if (query.month) {
      qb.andWhere('EXTRACT(MONTH FROM expense.date) = :month', {
        month: query.month,
      });
    }

    return qb
      .groupBy('expense.category')
      .orderBy('total', 'DESC')
      .getRawMany();
  }

  async create(data: CreateExpenseDto): Promise<Expense> {
    const expense = this.expensesRepository.create(data);
    return this.expensesRepository.save(expense);
  }

  async update(id: string, data: UpdateExpenseDto): Promise<Expense> {
    await this.findOne(id);
    await this.expensesRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.expensesRepository.delete(id);
  }
}
