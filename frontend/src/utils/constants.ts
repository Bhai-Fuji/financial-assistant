export const APP_NAME = 'Финансовый помощник';
export const SUPPORT_PHONE = '+7 (916) 800-88-00';

export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
  TRANSFER: 'transfer'
} as const;

export const ACCOUNT_TYPES = {
  CASH: 'cash',
  CARD: 'card'
} as const;

export const CATEGORY_TYPES = {
  EXPENSE: 'expense',
  INCOME: 'income',
  OTHER_EXPENSE: 'other_expense',
  OTHER_INCOME: 'other_income'
} as const;

export const DEFAULT_CATEGORIES = {
  EXPENSE: ['Продукты', 'Транспорт', 'Развлечения', 'Кафе и рестораны'],
  INCOME: ['Зарплата', 'Подарки', 'Инвестиции']
};

export const CHART_COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  gray: '#6B7280'
};