import { Request, Response } from 'express';
import { TransactionModel } from '../models/Transaction';
import { AccountModel } from '../models/Account';
import { CategoryModel } from '../models/Category';
import { getDb } from '../db/database';

export class TransactionController {
  static async create(req: Request & { userId?: number }, res: Response) {
    try {
      const { type, amount, category_id, from_account_id, to_account_id, date, description } = req.body;
      
      let payment_type: 'cash' | 'card' | undefined = undefined;
      let final_category_id = category_id;
      
      // Для переводов между счетами
      if (type === 'transfer') {
        payment_type = undefined;
        final_category_id = null;
      } else if (type === 'expense' && from_account_id) {
        const account = await AccountModel.findById(from_account_id, req.userId!);
        payment_type = account?.type;
      } else if (type === 'income' && to_account_id) {
        const account = await AccountModel.findById(to_account_id, req.userId!);
        payment_type = account?.type;
      }
      
      const transactionId = await TransactionModel.create({
        user_id: req.userId!,
        type,
        amount: parseFloat(amount),
        category_id: final_category_id ? parseInt(final_category_id) : undefined,
        from_account_id: from_account_id ? parseInt(from_account_id) : undefined,
        to_account_id: to_account_id ? parseInt(to_account_id) : undefined,
        payment_type,
        date: date || new Date().toISOString(),
        description
      });
      
      // Update account balances
      const createdTransaction = await TransactionModel.findById(transactionId, req.userId!);
      if (createdTransaction) {
        const changes = await TransactionModel.getBalanceChanges(createdTransaction);
        for (const change of changes) {
          await AccountModel.updateBalance(change.accountId, change.change);
        }
      }
      
      res.json({ id: transactionId, message: 'Операция создана' });
    } catch (error) {
      console.error('Create transaction error:', error);
      res.status(500).json({ error: 'Ошибка при создании операции' });
    }
  }

  static async getAll(req: Request & { userId?: number }, res: Response) {
    try {
      console.log('=== GET TRANSACTIONS ===');
      console.log('Raw query params:', req.query);
      
      // Правильно парсим параметры
      const filters: any = {};
      
      if (req.query.accountIds) {
        try {
          filters.accountIds = JSON.parse(req.query.accountIds as string);
        } catch (e) {
          console.error('Error parsing accountIds:', e);
        }
      }
      
      if (req.query.categoryIds) {
        try {
          filters.categoryIds = JSON.parse(req.query.categoryIds as string);
        } catch (e) {
          console.error('Error parsing categoryIds:', e);
        }
      }
      
      if (req.query.types) {
        try {
          filters.types = JSON.parse(req.query.types as string);
        } catch (e) {
          console.error('Error parsing types:', e);
        }
      }
      
      if (req.query.paymentTypes) {
        try {
          filters.paymentTypes = JSON.parse(req.query.paymentTypes as string);
        } catch (e) {
          console.error('Error parsing paymentTypes:', e);
        }
      }
      
      if (req.query.startDate) {
        filters.startDate = req.query.startDate as string;
      }
      
      if (req.query.endDate) {
        filters.endDate = req.query.endDate as string;
      }
      
      console.log('Parsed filters:', JSON.stringify(filters));
      
      const transactions = await TransactionModel.findAll(req.userId!, filters);
      console.log('Found transactions:', transactions.length);
      
      res.json(transactions);
    } catch (error) {
      console.error('Get transactions error:', error);
      res.status(500).json({ error: 'Ошибка при получении операций' });
    }
  }

  static async update(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      const transactionId = parseInt(id);
      
      // Get old transaction to reverse balance changes
      const oldTransaction = await TransactionModel.findById(transactionId, req.userId!);
      if (oldTransaction) {
        const oldChanges = await TransactionModel.getBalanceChanges(oldTransaction);
        for (const change of oldChanges) {
          await AccountModel.updateBalance(change.accountId, -change.change);
        }
      }
      
      // Update transaction
      await TransactionModel.update(transactionId, req.userId!, req.body);
      
      // Apply new balance changes
      const newTransaction = await TransactionModel.findById(transactionId, req.userId!);
      if (newTransaction) {
        const newChanges = await TransactionModel.getBalanceChanges(newTransaction);
        for (const change of newChanges) {
          await AccountModel.updateBalance(change.accountId, change.change);
        }
      }
      
      res.json({ message: 'Операция обновлена' });
    } catch (error) {
      console.error('Update transaction error:', error);
      res.status(500).json({ error: 'Ошибка при обновлении операции' });
    }
  }

  static async delete(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      const transactionId = parseInt(id);
      
      const transaction = await TransactionModel.findById(transactionId, req.userId!);
      if (!transaction) {
        return res.status(404).json({ error: 'Операция не найдена' });
      }
      
      // Reverse balance changes
      const changes = await TransactionModel.getBalanceChanges(transaction);
      for (const change of changes) {
        await AccountModel.updateBalance(change.accountId, -change.change);
      }
      
      await TransactionModel.delete(transactionId, req.userId!);
      
      res.json({ message: 'Операция удалена' });
    } catch (error) {
      console.error('Delete transaction error:', error);
      res.status(500).json({ error: 'Ошибка при удалении операции' });
    }
  }

  static async getIncomeStats(req: Request & { userId?: number }, res: Response) {
    try {
      const db = await getDb();
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      
      const stats = await db.all(
        `SELECT c.name, c.id, SUM(t.amount) as total
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE t.user_id = ? AND t.type = 'income' AND t.date >= ?
         GROUP BY c.id, c.name
         ORDER BY total DESC`,
        [req.userId!, startOfMonth]
      );
      
      res.json(stats || []);
    } catch (error) {
      console.error('Get income stats error:', error);
      res.status(500).json({ error: 'Ошибка при получении статистики поступлений' });
    }
  }
}