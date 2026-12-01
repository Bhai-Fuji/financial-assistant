import { getDb } from '../db/database';

export interface Category {
  id?: number;
  user_id: number;
  name: string;
  type: 'expense' | 'income' | 'other_expense' | 'other_income';
  monthly_limit?: number;
  is_system?: boolean;
  created_at?: string;
}

export class CategoryModel {
  static async create(category: Category): Promise<number> {
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO categories (user_id, name, type, monthly_limit, is_system) VALUES (?, ?, ?, ?, ?)',
      [category.user_id, category.name, category.type, category.monthly_limit || 0, category.is_system || 0]
    );
    return result.lastID!;
  }

  static async findAll(userId: number): Promise<Category[]> {
    const db = await getDb();
    const categories = await db.all<Category[]>('SELECT * FROM categories WHERE user_id = ? ORDER BY type, name', [userId]);
    return categories || [];
  }

  static async findByType(userId: number, type: string): Promise<Category[]> {
    const db = await getDb();
    const categories = await db.all<Category[]>('SELECT * FROM categories WHERE user_id = ? AND type = ? ORDER BY name', [userId, type]);
    return categories || [];
  }

  static async findById(id: number, userId: number): Promise<Category | null> {
    const db = await getDb();
    const category = await db.get<Category>('SELECT * FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
    return category || null;
  }

  static async getOtherCategory(userId: number, type: 'expense' | 'income'): Promise<Category | null> {
    const db = await getDb();
    const otherType = type === 'expense' ? 'other_expense' : 'other_income';
    const category = await db.get<Category>('SELECT * FROM categories WHERE user_id = ? AND type = ?', [userId, otherType]);
    return category || null;
  }

  static async update(id: number, userId: number, data: Partial<Category>): Promise<void> {
    const db = await getDb();
    const category = await this.findById(id, userId);
    
    if (!category) return;
    
    const fields: string[] = [];
    const values: any[] = [];
    
    // Для системных категорий разрешаем менять только лимит
    if (!category.is_system && data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    
    // Лимит можно менять для всех категорий расходов
    if ((category.type === 'expense' || category.type === 'other_expense') && 
        data.monthly_limit !== undefined) {
      fields.push('monthly_limit = ?');
      values.push(data.monthly_limit);
    }
    
    if (fields.length > 0) {
      values.push(id, userId);
      await db.run(
        `UPDATE categories SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, 
        values
      );
    }
  }

  static async delete(id: number, userId: number): Promise<void> {
    const db = await getDb();
    const category = await this.findById(id, userId);
    
    if (!category || category.is_system) return;
    
    // Get the appropriate "Other" category
    const otherType = category.type === 'expense' ? 'other_expense' : 'other_income';
    const otherCategory = await db.get<{id: number}>(
      'SELECT id FROM categories WHERE user_id = ? AND type = ?',
      [userId, otherType]
    );
    
    if (otherCategory) {
      // Move all transactions to the "Other" category
      await db.run(
        'UPDATE transactions SET category_id = ? WHERE category_id = ? AND user_id = ?',
        [otherCategory.id, id, userId]
      );
    }
    
    await db.run('DELETE FROM categories WHERE id = ? AND user_id = ? AND is_system = 0', [id, userId]);
  }

  static async getMonthlySpent(userId: number, categoryId: number, year: number, month: number): Promise<number> {
    const db = await getDb();
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
    
    const result = await db.get<{total: number}>(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = ? AND category_id = ? AND type = 'expense' 
       AND date >= ? AND date <= ?`,
      [userId, categoryId, startDate, endDate]
    );
    
    return result?.total || 0;
  }
}