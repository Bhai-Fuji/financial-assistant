import { Request, Response } from 'express';
import { CategoryModel } from '../models/Category';

export class CategoryController {
  static async create(req: Request & { userId?: number }, res: Response) {
    try {
      const { name, type, monthly_limit } = req.body;
      
      const categoryId = await CategoryModel.create({
        user_id: req.userId!,
        name,
        type,
        monthly_limit: monthly_limit || 0
      });
      
      res.json({ id: categoryId, message: 'Категория создана' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при создании категории' });
    }
  }

  static async getAll(req: Request & { userId?: number }, res: Response) {
    try {
      const categories = await CategoryModel.findAll(req.userId!);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при получении категорий' });
    }
  }

  static async update(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      const { name, monthly_limit } = req.body;
      
      await CategoryModel.update(parseInt(id), req.userId!, { name, monthly_limit });
      
      res.json({ message: 'Категория обновлена' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при обновлении категории' });
    }
  }

  static async delete(req: Request & { userId?: number }, res: Response) {
    try {
      const { id } = req.params;
      
      await CategoryModel.delete(parseInt(id), req.userId!);
      
      res.json({ message: 'Категория удалена' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при удалении категории' });
    }
  }

  static async getWithLimits(req: Request & { userId?: number }, res: Response) {
    try {
      // Измените с 'expense' на ['expense', 'other_expense']
      const categories = await CategoryModel.findByType(req.userId!, 'expense');
      const otherExpenseCategories = await CategoryModel.findByType(req.userId!, 'other_expense');
      
      // Объединяем обе категории
      const allExpenseCategories = [...categories, ...otherExpenseCategories];
      
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      
      const categoriesWithSpent = await Promise.all(
        allExpenseCategories.map(async (category) => {
          const spent = await CategoryModel.getMonthlySpent(req.userId!, category.id!, year, month);
          return {
            ...category,
            spent,
            remaining: (category.monthly_limit || 0) - spent
          };
        })
      );
      
      res.json(categoriesWithSpent);
    } catch (error) {
      console.error('Error in getWithLimits:', error);
      res.status(500).json({ error: 'Ошибка при получении лимитов' });
    }
  }
}