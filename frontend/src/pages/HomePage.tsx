import { useState, useEffect } from 'react';
import BottomNav from '../components/layout/BottomNav';
import CollapsibleSection from '../components/layout/CollapsibleSection';
import { accountsApi, categoriesApi, transactionsApi } from '../services/api';
import { Account, Category } from '../types';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [limits, setLimits] = useState<Category[]>([]);
  const [incomes, setIncomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsRes, limitsRes, incomesRes] = await Promise.all([
        accountsApi.getAll(),
        categoriesApi.getWithLimits(),
        transactionsApi.getIncomeStats()
      ]);
      
      setAccounts(accountsRes.data);
      // Показываем все категории расходов, включая other_expense
      setLimits(limitsRes.data.filter((c: Category) => 
        c.type === 'expense' || c.type === 'other_expense'
      ));
      setIncomes(incomesRes.data);
    } catch (error) {
      toast.error('Ошибка при загрузке данных');
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="bg-white shadow-sm p-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Главная</h1>
        <p className="text-3xl font-bold text-blue-600 mt-2">
          {formatCurrency(totalBalance)}
        </p>
        <p className="text-sm text-gray-500">Общий баланс</p>
      </div>

      <div className="px-4">
        <CollapsibleSection title="Счета" defaultOpen={true}>
          <div className="space-y-2">
            {accounts.map(account => (
              <div key={account.id} className="card">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-800">{account.name}</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(account.balance)}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {account.type === 'cash' ? 'Наличные' : 'Банковская карта'}
                </p>
              </div>
            ))}
            {accounts.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Нет счетов. Добавьте счет в настройках.
              </p>
            )}
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Лимиты" defaultOpen={true}>
          <div className="space-y-3">
            {limits.map(category => {
              const spent = category.spent || 0;
              const limit = category.monthly_limit || 0;
              const percentage = limit > 0 ? (spent / limit) * 100 : 0;
              
              return (
                <div key={category.id} className="card">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-800">{category.name}</span>
                    <span className="text-sm text-gray-600">
                      {formatCurrency(spent)} из {formatCurrency(limit)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        percentage > 90 ? 'bg-red-500' :
                        percentage > 70 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Осталось: {formatCurrency(category.remaining || 0)}
                  </p>
                </div>
              );
            })}
            {limits.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Нет категорий расходов. Добавьте в настройках.
              </p>
            )}
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Поступления" defaultOpen={true}>
          <div className="space-y-2">
            {incomes.map((income, index) => (
              <div key={index} className="card">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-800">{income.name}</span>
                  <span className="font-semibold text-green-600">
                    +{formatCurrency(income.total)}
                  </span>
                </div>
              </div>
            ))}
            {incomes.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Нет поступлений в этом месяце
              </p>
            )}
          </div>
        </CollapsibleSection>
      </div>

      <BottomNav />
    </div>
  );
}