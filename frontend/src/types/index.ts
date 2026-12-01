export interface User {
  id: number;
  phone: string;
  name: string;
  surname?: string;
  birth_date?: string;
}

export interface Account {
  id: number;
  user_id: number;
  name: string;
  type: 'cash' | 'card';
  balance: number;
}

export interface Category {
  id: number;
  user_id: number;
  name: string;
  type: 'expense' | 'income' | 'other_expense' | 'other_income';
  monthly_limit?: number;
  is_system?: boolean;
  spent?: number;
  remaining?: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  category_id?: number;
  from_account_id?: number;
  to_account_id?: number;
  payment_type?: 'cash' | 'card';
  date: string;
  description?: string;
  category_name?: string;
  from_account_name?: string;
  to_account_name?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  name?: string;
}

export interface ApiError {
  error: string;
  supportPhone?: string;
}