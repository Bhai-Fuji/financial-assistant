import { Request, Response } from 'express';
import { TransactionModel } from '../models/Transaction';
import { AccountModel } from '../models/Account';
import { CategoryModel } from '../models/Category';
import { format } from 'date-fns';

export class ExportController {
  static async generateReport(req: Request & { userId?: number }, res: Response) {
    try {
      const { startDate, endDate, accountIds } = req.body;
      
      const accounts = await AccountModel.findAll(req.userId!);
      const filteredAccounts = accountIds && accountIds.length > 0 
        ? accounts.filter(a => accountIds.includes(a.id))
        : accounts;
      
      const categories = await CategoryModel.findAll(req.userId!);
      const expenseCategories = categories.filter(c => c.type === 'expense');
      
      // Get monthly spent for each category
      const now = new Date();
      const categoriesWithLimits = await Promise.all(
        expenseCategories.map(async (category) => {
          const spent = await CategoryModel.getMonthlySpent(
            req.userId!, 
            category.id!, 
            now.getFullYear(), 
            now.getMonth() + 1
          );
          return {
            ...category,
            spent,
            remaining: (category.monthly_limit || 0) - spent
          };
        })
      );
      
      // Get transactions
      const transactions = await TransactionModel.findAll(req.userId!, {
        accountIds: accountIds,
        startDate,
        endDate
      });
      
      // Generate CSV content
      let csv = 'Финансовый отчет\n\n';
      
      csv += 'БАЛАНС СЧЕТОВ\n';
      csv += 'Название;Тип;Баланс\n';
      filteredAccounts.forEach(account => {
        csv += `${account.name};${account.type === 'cash' ? 'Наличные' : 'Карта'};${account.balance.toFixed(2)}\n`;
      });
      
      csv += '\nЛИМИТЫ ПО КАТЕГОРИЯМ\n';
      csv += 'Категория;Лимит;Потрачено;Осталось\n';
      categoriesWithLimits.forEach(cat => {
        csv += `${cat.name};${cat.monthly_limit?.toFixed(2) || '0.00'};${cat.spent.toFixed(2)};${cat.remaining.toFixed(2)}\n`;
      });
      
      csv += '\nИСТОРИЯ ОПЕРАЦИЙ\n';
      csv += 'Дата;Тип;Категория;Счет;Сумма\n';
      transactions.forEach(t => {
        const typeText = t.type === 'income' ? 'Поступление' : 
                        t.type === 'expense' ? 'Расход' : 'Перевод';
        const accountName = t.type === 'income' ? t.to_account_name :
                           t.type === 'expense' ? t.from_account_name :
                           `${t.from_account_name} → ${t.to_account_name}`;
        const amount = t.type === 'expense' ? -t.amount : t.amount;
        
        csv += `${format(new Date(t.date), 'dd.MM.yyyy HH:mm')};${typeText};${t.category_name || ''};${accountName};${amount.toFixed(2)}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=report_${startDate}_${endDate}.csv`);
      res.send('\uFEFF' + csv); // Add BOM for UTF-8
      
    } catch (error) {
      console.error('Export error:', error);
      res.status(500).json({ error: 'Ошибка при генерации отчета' });
    }
  }
}