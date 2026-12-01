import { getDb } from '../db/database';

export interface Account {
  id?: number;
  user_id: number;
  name: string;
  type: 'cash' | 'card';
  balance: number;
  created_at?: string;
}

export class AccountModel {
  static async create(account: Account): Promise<number> {
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO accounts (user_id, name, type, balance) VALUES (?, ?, ?, ?)',
      [account.user_id, account.name, account.type, account.balance || 0]
    );
    return result.lastID!;
  }

  static async findAll(userId: number): Promise<Account[]> {
    const db = await getDb();
    const accounts = await db.all<Account[]>('SELECT * FROM accounts WHERE user_id = ? ORDER BY name', [userId]);
    return accounts || [];
  }

  static async findById(id: number, userId: number): Promise<Account | null> {
    const db = await getDb();
    const account = await db.get<Account>('SELECT * FROM accounts WHERE id = ? AND user_id = ?', [id, userId]);
    return account || null;
  }

  static async findByName(name: string, userId: number): Promise<Account | null> {
    const db = await getDb();
    const account = await db.get<Account>('SELECT * FROM accounts WHERE name = ? AND user_id = ?', [name, userId]);
    return account || null;
  }

  static async update(id: number, userId: number, data: Partial<Account>): Promise<void> {
    const db = await getDb();
    const fields: string[] = [];
    const values: any[] = [];
    
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.type !== undefined) {
      fields.push('type = ?');
      values.push(data.type);
    }
    if (data.balance !== undefined) {
      fields.push('balance = ?');
      values.push(data.balance);
    }
    
    if (fields.length > 0) {
      values.push(id, userId);
      await db.run(`UPDATE accounts SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, values);
    }
  }

  static async updateBalance(id: number, amount: number): Promise<void> {
    const db = await getDb();
    await db.run('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, id]);
  }

  static async delete(id: number, userId: number): Promise<void> {
    const db = await getDb();
    await db.run('DELETE FROM accounts WHERE id = ? AND user_id = ?', [id, userId]);
  }

  static async getTotalBalance(userId: number): Promise<number> {
    const db = await getDb();
    const result = await db.get<{total: number}>('SELECT SUM(balance) as total FROM accounts WHERE user_id = ?', [userId]);
    return result?.total || 0;
  }
}