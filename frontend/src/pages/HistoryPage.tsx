import { useState, useEffect } from 'react';
import BottomNav from '../components/layout/BottomNav';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { accountsApi, categoriesApi, transactionsApi } from '../services/api';
import { Account, Category, Transaction } from '../types';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';
import { groupBy } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FunnelIcon } from '@heroicons/react/24/outline';

interface FilterState {
  accounts: number[];
  categories: number[];
  types: string[];
  paymentTypes: string[];
  startDate: string;
  endDate: string;
}

export default function HistoryPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterModal, setFilterModal] = useState<'accounts' | 'categories' | 'types' | 'period' | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    accounts: [],
    categories: [],
    types: ['income', 'expense', 'transfer'],
    paymentTypes: ['cash', 'card'],
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [filters]);

  const loadData = async () => {
    try {
      const [accountsRes, categoriesRes] = await Promise.all([
        accountsApi.getAll(),
        categoriesApi.getAll()
      ]);
      setAccounts(accountsRes.data);
      setCategories(categoriesRes.data);
      setFilters(prev => ({
        ...prev,
        accounts: accountsRes.data.map((a: Account) => a.id),
        categories: categoriesRes.data.map((c: Category) => c.id),
        types: ['income', 'expense', 'transfer'], // добавьте эту строку
      }));
    } catch (error) {
      toast.error('Ошибка при загрузке данных');
    }
  };

  const loadTransactions = async () => {
    try {
      setLoading(true);
      
      // Формируем параметры запроса
      const params: any = {};
      
      // Счета - передаем только если выбраны не все
      if (filters.accounts.length > 0 && filters.accounts.length < accounts.length) {
        params.accountIds = JSON.stringify(filters.accounts);
      }
      
      // Категории - передаем только если выбраны не все
      if (filters.categories.length > 0 && filters.categories.length < categories.length) {
        params.categoryIds = JSON.stringify(filters.categories);
      }
      
      // Типы операций
      if (filters.types.length > 0 && filters.types.length < 3) {
        params.types = JSON.stringify(filters.types);
      }
      
      // Способы оплаты
      if (filters.paymentTypes.length > 0 && filters.paymentTypes.length < 2) {
        params.paymentTypes = JSON.stringify(filters.paymentTypes);
      }
      
      // Период
      if (filters.startDate) {
        params.startDate = filters.startDate;
      }
      if (filters.endDate) {
        params.endDate = filters.endDate;
      }
      
      console.log('Loading transactions with filters:', params); // Для отладки
      
      const response = await transactionsApi.getAll(params);
      console.log('Received transactions:', response.data.length); // Для отладки
      
      setTransactions(response.data);
    } catch (error) {
      console.error('Error loading transactions:', error);
      toast.error('Ошибка при загрузке операций');
    } finally {
      setLoading(false);
    }
  };

  const toggleFilter = (type: 'accounts' | 'categories' | 'types' | 'period') => {
    setFilterModal(type);
  };

  const groupedTransactions = groupBy(transactions, (t: Transaction) => 
    new Date(t.date).toLocaleDateString('ru-RU')
  );

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.accounts.length < accounts.length) count++;
    if (filters.categories.length < categories.length) count++;
    if (filters.types.length < 3) count++;
    if (filters.paymentTypes.length < 2) count++;
    if (filters.startDate || filters.endDate) count++;
    return count;
  };

  return (
    <div className="pb-20">
      <div className="bg-white shadow-sm p-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">История</h1>
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => toggleFilter('accounts')}
            className="text-sm py-2"
          >
            Счета
          </Button>
          <Button
            variant="secondary"
            onClick={() => toggleFilter('categories')}
            className="text-sm py-2"
          >
            Категории
          </Button>
          <Button
            variant="secondary"
            onClick={() => toggleFilter('types')}
            className="text-sm py-2"
          >
            Тип операции
          </Button>
          <Button
            variant="secondary"
            onClick={() => toggleFilter('period')}
            className="text-sm py-2"
          >
            Период
          </Button>
          {getActiveFiltersCount() > 0 && (
            <div className="flex items-center ml-auto">
              <FunnelIcon className="w-5 h-5 text-blue-500" />
              <span className="ml-1 text-sm text-blue-600">
                {getActiveFiltersCount()}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="px-4">
        {loading ? (
          <div className="text-center py-8 text-gray-500">Загрузка...</div>
        ) : Object.keys(groupedTransactions).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Нет операций за выбранный период
          </div>
        ) : (
          Object.entries(groupedTransactions).map(([date, dayTransactions]) => (
            <div key={date} className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-3">{date}</h3>
              <div className="space-y-2">
                {dayTransactions.map((transaction: Transaction) => (
                  <div key={transaction.id} className="card">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex-1">
                        <span className="font-medium text-gray-800">
                          {transaction.type === 'transfer' 
                            ? 'Перевод между счетами'
                            : (transaction.category_name || 'Без категории')}
                        </span>
                      </div>
                      <span className={`font-semibold ml-2 ${
                        transaction.type === 'income' ? 'text-green-600' :
                        transaction.type === 'expense' ? 'text-red-600' :
                        'text-blue-600'
                      }`}>
                        {transaction.type === 'expense' ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        {transaction.type === 'income' && transaction.to_account_name}
                        {transaction.type === 'expense' && transaction.from_account_name}
                        {transaction.type === 'transfer' && 
                          `${transaction.from_account_name || 'Неизвестно'} → ${transaction.to_account_name || 'Неизвестно'}`}
                      </span>
                      <span className="text-xs text-gray-400">
                        {transaction.type === 'transfer' 
                          ? 'Перевод'
                          : (transaction.payment_type === 'cash' ? 'Наличные' : 'Карта')}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {formatTime(new Date(transaction.date))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Filter Modals */}
      <Modal
        isOpen={filterModal === 'accounts'}
        onClose={() => setFilterModal(null)}
        title="Выберите счета"
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {accounts.map(account => (
            <label key={account.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
              <input
                type="checkbox"
                checked={filters.accounts.includes(account.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFilters(prev => ({
                      ...prev,
                      accounts: [...prev.accounts, account.id]
                    }));
                  } else {
                    setFilters(prev => ({
                      ...prev,
                      accounts: prev.accounts.filter(id => id !== account.id)
                    }));
                  }
                }}
                className="w-5 h-5 text-blue-600 rounded"
              />
              <span className="ml-3">{account.name}</span>
              <span className="ml-auto text-sm text-gray-500">
                {account.balance.toFixed(2)} ₽
              </span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 mt-4">
          <Button
            variant="secondary"
            onClick={() => setFilters(prev => ({
              ...prev,
              accounts: accounts.map(a => a.id)
            }))}
          >
            Выбрать все
          </Button>
          <Button
            variant="secondary"
            onClick={() => setFilters(prev => ({ ...prev, accounts: [] }))}
          >
            Снять все
          </Button>
          <Button onClick={() => setFilterModal(null)}>
            Применить
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={filterModal === 'categories'}
        onClose={() => setFilterModal(null)}
        title="Выберите категории"
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {/* Группировка по типам */}
          <div className="mb-2">
            <h4 className="font-medium text-sm text-gray-700 mb-1">Расходы</h4>
            {categories
              .filter(c => c.type === 'expense' || c.type === 'other_expense')
              .map(category => (
                <label key={category.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(category.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFilters(prev => ({
                          ...prev,
                          categories: [...prev.categories, category.id]
                        }));
                      } else {
                        setFilters(prev => ({
                          ...prev,
                          categories: prev.categories.filter(id => id !== category.id)
                        }));
                      }
                    }}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <span className="ml-3">{category.name}</span>
                </label>
              ))}
          </div>
          
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-1">Доходы</h4>
            {categories
              .filter(c => c.type === 'income' || c.type === 'other_income')
              .map(category => (
                <label key={category.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(category.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFilters(prev => ({
                          ...prev,
                          categories: [...prev.categories, category.id]
                        }));
                      } else {
                        setFilters(prev => ({
                          ...prev,
                          categories: prev.categories.filter(id => id !== category.id)
                        }));
                      }
                    }}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <span className="ml-3">{category.name}</span>
                </label>
              ))}
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button
            variant="secondary"
            onClick={() => setFilters(prev => ({
              ...prev,
              categories: categories.map(c => c.id)
            }))}
          >
            Выбрать все
          </Button>
          <Button
            variant="secondary"
            onClick={() => setFilters(prev => ({ ...prev, categories: [] }))}
          >
            Снять все
          </Button>
          <Button onClick={() => setFilterModal(null)}>
            Применить
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={filterModal === 'types'}
        onClose={() => setFilterModal(null)}
        title="Тип операции"
      >
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Типы операций</h4>
            <div className="space-y-2">
              {/* Доходы */}
              <label className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={filters.types.includes('income')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        types: [...prev.types, 'income']
                      }));
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        types: prev.types.filter(t => t !== 'income')
                      }));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="ml-3">Поступления (+)</span>
              </label>

              {/* Расходы */}
              <label className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={filters.types.includes('expense')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        types: [...prev.types, 'expense']
                      }));
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        types: prev.types.filter(t => t !== 'expense')
                      }));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="ml-3">Траты (-)</span>
              </label>

              {/* Переводы - добавьте этот блок */}
              <label className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={filters.types.includes('transfer')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        types: [...prev.types, 'transfer']
                      }));
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        types: prev.types.filter(t => t !== 'transfer')
                      }));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="ml-3">Между счетами (&lt;-&gt;)</span>
              </label>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Способ оплаты</h4>
            <div className="space-y-2">
              <label className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={filters.paymentTypes.includes('cash')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        paymentTypes: [...prev.paymentTypes, 'cash']
                      }));
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        paymentTypes: prev.paymentTypes.filter(t => t !== 'cash')
                      }));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="ml-3">Наличные</span>
              </label>

              <label className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={filters.paymentTypes.includes('card')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        paymentTypes: [...prev.paymentTypes, 'card']
                      }));
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        paymentTypes: prev.paymentTypes.filter(t => t !== 'card')
                      }));
                    }
                  }}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="ml-3">Карта</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button 
            variant="secondary" 
            onClick={() => {
              setFilters(prev => ({
                ...prev,
                types: ['income', 'expense', 'transfer'],
                paymentTypes: ['cash', 'card']
              }));
            }}
          >
            Выбрать всё
          </Button>
          <Button onClick={() => setFilterModal(null)} className="flex-1">
            Применить
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={filterModal === 'period'}
        onClose={() => setFilterModal(null)}
        title="Выберите период"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Начало периода
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Конец периода
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
              className="input-field"
            />
          </div>
          
          {/* Быстрые периоды */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setMonth(start.getMonth() - 1);
                setFilters(prev => ({
                  ...prev,
                  startDate: start.toISOString().split('T')[0],
                  endDate: end.toISOString().split('T')[0]
                }));
              }}
              className="px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
            >
              1 месяц
            </button>
            <button
              type="button"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setMonth(start.getMonth() - 3);
                setFilters(prev => ({
                  ...prev,
                  startDate: start.toISOString().split('T')[0],
                  endDate: end.toISOString().split('T')[0]
                }));
              }}
              className="px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
            >
              3 месяца
            </button>
            <button
              type="button"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setFullYear(start.getFullYear() - 1);
                setFilters(prev => ({
                  ...prev,
                  startDate: start.toISOString().split('T')[0],
                  endDate: end.toISOString().split('T')[0]
                }));
              }}
              className="px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
            >
              1 год
            </button>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button
            variant="secondary"
            onClick={() => setFilters(prev => ({ ...prev, startDate: '', endDate: '' }))}
          >
            Сбросить
          </Button>
          <Button onClick={() => setFilterModal(null)}>
            Применить
          </Button>
        </div>
      </Modal>

      <BottomNav />
    </div>
  );
}