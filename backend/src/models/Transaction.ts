import { getDb } from '../db/database';

export interface Transaction {
  id?: number;
  user_id: number;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  category_id?: number;
  from_account_id?: number;
  to_account_id?: number;
  payment_type?: 'cash' | 'card';
  date: string;
  description?: string;
  created_at?: string;
}

export class TransactionModel {
  static async create(transaction: Transaction): Promise<number> {
    const db = await getDb();
    const result = await db.run(
      `INSERT INTO transactions 
       (user_id, type, amount, category_id, from_account_id, to_account_id, payment_type, date, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        transaction.user_id,
        transaction.type,
        transaction.amount,
        transaction.category_id || null,
        transaction.from_account_id || null,
        transaction.to_account_id || null,
        transaction.payment_type || null,
        transaction.date,
        transaction.description || null
      ]
    );
    return result.lastID!;
  }

  static async findAll(userId: number, filters?: any): Promise<any[]> {
    const db = await getDb();
    let query = `
      SELECT t.*, 
            c.name as category_name, c.type as category_type,
            fa.name as from_account_name, fa.type as from_account_type,
            ta.name as to_account_name, ta.type as to_account_type
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts fa ON t.from_account_id = fa.id
      LEFT JOIN accounts ta ON t.to_account_id = ta.id
      WHERE t.user_id = ?
    `;
    const params: any[] = [userId];
    
    console.log('=== TransactionModel.findAll ===');
    console.log('Filters received:', JSON.stringify(filters));
    
    if (filters) {
      // Фильтр по счетам
      if (filters.accountIds && Array.isArray(filters.accountIds) && filters.accountIds.length > 0) {
        const placeholders = filters.accountIds.map(() => '?').join(',');
        query += ` AND (t.from_account_id IN (${placeholders}) OR t.to_account_id IN (${placeholders}))`;
        params.push(...filters.accountIds);
        console.log('Added account filter:', filters.accountIds);
      }
      
      // Фильтр по категориям
      if (filters.categoryIds && Array.isArray(filters.categoryIds) && filters.categoryIds.length > 0) {
        const placeholders = filters.categoryIds.map(() => '?').join(',');
        query += ` AND t.category_id IN (${placeholders})`;
        params.push(...filters.categoryIds);
        console.log('Added category filter:', filters.categoryIds);
      }
      
      // Фильтр по типам операций
      if (filters.types && Array.isArray(filters.types) && filters.types.length > 0) {
        const placeholders = filters.types.map(() => '?').join(',');
        query += ` AND t.type IN (${placeholders})`;
        params.push(...filters.types);
        console.log('Added type filter:', filters.types);
      }
      
      // Фильтр по способу оплаты
      if (filters.paymentTypes && Array.isArray(filters.paymentTypes) && filters.paymentTypes.length > 0) {
        const placeholders = filters.paymentTypes.map(() => '?').join(',');
        query += ` AND (t.payment_type IN (${placeholders}) OR t.type = 'transfer')`;
        params.push(...filters.paymentTypes);
        console.log('Added payment type filter:', filters.paymentTypes);
      }
      
      // Фильтр по дате
      if (filters.startDate) {
        query += ` AND date(t.date) >= date(?)`;
        params.push(filters.startDate);
        console.log('Added start date:', filters.startDate);
      }
      
      if (filters.endDate) {
        query += ` AND date(t.date) <= date(?)`;
        params.push(filters.endDate);
        console.log('Added end date:', filters.endDate);
      }
    }
    
    query += ' ORDER BY t.date DESC, t.id DESC';
    
    console.log('Final query:', query);
    console.log('Params:', params);
    
    const transactions = await db.all(query, params);
    console.log('Query result count:', transactions.length);
    
    return transactions || [];
  }

  static async findById(id: number, userId: number): Promise<any | null> {
    const db = await getDb();
    const transaction = await db.get(
      `SELECT t.*, 
              c.name as category_name,
              fa.name as from_account_name,
              ta.name as to_account_name
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       LEFT JOIN accounts fa ON t.from_account_id = fa.id
       LEFT JOIN accounts ta ON t.to_account_id = ta.id
       WHERE t.id = ? AND t.user_id = ?`,
      [id, userId]
    );
    return transaction || null;
  }

  static async update(id: number, userId: number, data: Partial<Transaction>): Promise<void> {
    const db = await getDb();
    const fields: string[] = [];
    const values: any[] = [];
    
    if (data.type !== undefined) {
      fields.push('type = ?');
      values.push(data.type);
    }
    if (data.amount !== undefined) {
      fields.push('amount = ?');
      values.push(data.amount);
    }
    if (data.category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(data.category_id);
    }
    if (data.from_account_id !== undefined) {
      fields.push('from_account_id = ?');
      values.push(data.from_account_id);
    }
    if (data.to_account_id !== undefined) {
      fields.push('to_account_id = ?');
      values.push(data.to_account_id);
    }
    if (data.date !== undefined) {
      fields.push('date = ?');
      values.push(data.date);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }
    
    if (fields.length > 0) {
      values.push(id, userId);
      await db.run(`UPDATE transactions SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, values);
    }
  }

  static async delete(id: number, userId: number): Promise<void> {
    const db = await getDb();
    await db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
  }

  static async getBalanceChanges(transaction: Transaction): Promise<Array<{accountId: number, change: number}>> {
    const changes: Array<{accountId: number, change: number}> = [];
    
    if (transaction.type === 'income' && transaction.to_account_id) {
      changes.push({ accountId: transaction.to_account_id, change: transaction.amount });
    } else if (transaction.type === 'expense' && transaction.from_account_id) {
      changes.push({ accountId: transaction.from_account_id, change: -transaction.amount });
    } else if (transaction.type === 'transfer' && transaction.from_account_id && transaction.to_account_id) {
      changes.push({ accountId: transaction.from_account_id, change: -transaction.amount });
      changes.push({ accountId: transaction.to_account_id, change: transaction.amount });
    }
    
    return changes;
  }
}