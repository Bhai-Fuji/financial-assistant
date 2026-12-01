import { Request, Response } from 'express';
import { AccountModel } from '../models/Account';

export class AccountController {
  static async create(req: Request & { userId?: number }, res: Response) {
    try {
      const { name, type, balance } = req.body;
      
      const existingAccount = await AccountModel.findByName(name, req.userId!);
      if (existingAccount) {
        return res.status(400).json({ error: 'Счет с таким названием уже существует' });
      }
      
      const accountId = await AccountModel.create({
        user_id: req.userId!,
        name,
        type,
        balance: balance || 0
      });
      
      res.json({ id: accountId, message: 'Счет создан' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при создании счета' });
    }
  }

  static async getAll(req: Request & { userId?: number }, res: Response) {
    try {
      const accounts = await AccountModel.findAll(req.userId!);
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при получении счетов' });
    }
  }

  static async update(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      const { name, type, balance } = req.body;
      
      await AccountModel.update(parseInt(id), req.userId!, { name, type, balance });
      
      res.json({ message: 'Счет обновлен' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при обновлении счета' });
    }
  }

  static async delete(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      
      await AccountModel.delete(parseInt(id), req.userId!);
      
      res.json({ message: 'Счет удален' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при удалении счета' });
    }
  }
}