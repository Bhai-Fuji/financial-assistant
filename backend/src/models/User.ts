import { getDb } from '../db/database';
import bcrypt from 'bcrypt';

export interface User {
  id?: number;
  phone: string;
  password_hash?: string;
  name: string;
  surname?: string;
  birth_date?: string;
  created_at?: string;
}

export class UserModel {
  static async create(user: User, password: string): Promise<number> {
    const db = await getDb();
    const password_hash = await bcrypt.hash(password, 10);
    
    const result = await db.run(
      'INSERT INTO users (phone, password_hash, name, surname, birth_date) VALUES (?, ?, ?, ?, ?)',
      [user.phone, password_hash, user.name, user.surname || null, user.birth_date || null]
    );
    
    // Create default categories for new user
    await this.createDefaultCategories(result.lastID!);
    
    return result.lastID!;
  }

  static async createDefaultCategories(userId: number) {
    const db = await getDb();
    const defaultExpenseCategories = ['Продукты', 'Транспорт', 'Развлечения', 'Кафе и рестораны'];
    const defaultIncomeCategories = ['Зарплата', 'Подарки', 'Инвестиции'];
    
    // Create "Other" categories (system)
    await db.run(
      'INSERT INTO categories (user_id, name, type, is_system) VALUES (?, ?, ?, 1)',
      [userId, 'Другие траты', 'other_expense']
    );
    await db.run(
      'INSERT INTO categories (user_id, name, type, is_system) VALUES (?, ?, ?, 1)',
      [userId, 'Другие поступления', 'other_income']
    );
    
    // Create default expense categories
    for (const name of defaultExpenseCategories) {
      await db.run(
        'INSERT INTO categories (user_id, name, type, monthly_limit) VALUES (?, ?, ?, 0)',
        [userId, name, 'expense']
      );
    }
    
    // Create default income categories
    for (const name of defaultIncomeCategories) {
      await db.run(
        'INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)',
        [userId, name, 'income']
      );
    }
  }

  static async findByPhone(phone: string): Promise<User | null> {
    const db = await getDb();
    const user = await db.get<User>('SELECT * FROM users WHERE phone = ?', [phone]);
    return user || null;
  }

  static async findById(id: number): Promise<User | null> {
    const db = await getDb();
    const user = await db.get<User>('SELECT id, phone, name, surname, birth_date, created_at FROM users WHERE id = ?', [id]);
    return user || null;
  }

  static async verifyPassword(phone: string, password: string): Promise<boolean> {
    const user = await this.findByPhone(phone);
    if (!user || !user.password_hash) return false;
    return bcrypt.compare(password, user.password_hash);
  }

  static async update(id: number, data: Partial<User>): Promise<void> {
    const db = await getDb();
    const fields: string[] = [];
    const values: any[] = [];
    
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.surname !== undefined) {
      fields.push('surname = ?');
      values.push(data.surname);
    }
    if (data.birth_date !== undefined) {
      fields.push('birth_date = ?');
      values.push(data.birth_date);
    }
    
    if (fields.length > 0) {
      values.push(id);
      await db.run(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    }
  }

  static async delete(id: number, password: string): Promise<boolean> {
    const user = await this.findById(id);
    if (!user) return false;
    
    const isValid = await this.verifyPassword(user.phone, password);
    if (!isValid) return false;
    
    const db = await getDb();
    await db.run('DELETE FROM users WHERE id = ?', [id]);
    return true;
  }
}