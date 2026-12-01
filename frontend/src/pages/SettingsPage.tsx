import { useState, useEffect } from 'react';
import BottomNav from '../components/layout/BottomNav';
import CollapsibleSection from '../components/layout/CollapsibleSection';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { accountsApi, categoriesApi, transactionsApi, exportApi, authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { Account, Category, Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import { ChevronRightIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Modal states
  const [addAccountModal, setAddAccountModal] = useState(false);
  const [editAccountsModal, setEditAccountsModal] = useState(false);
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  
  const [addCategoryModal, setAddCategoryModal] = useState<{open: boolean, type: 'expense' | 'income'}>({open: false, type: 'expense'});
  const [editCategoriesModal, setEditCategoriesModal] = useState(false);
  const [deleteCategoryModal, setDeleteCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  
  const [addTransactionModal, setAddTransactionModal] = useState(false);
  const [editTransactionModal, setEditTransactionModal] = useState(false);
  const [deleteTransactionModal, setDeleteTransactionModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  
  const [exportModal, setExportModal] = useState(false);
  const [editProfileModal, setEditProfileModal] = useState(false);
  const [deleteProfileModal, setDeleteProfileModal] = useState(false);
  const [supportModal, setSupportModal] = useState(false);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsRes, categoriesRes, transactionsRes] = await Promise.all([
        accountsApi.getAll(),
        categoriesApi.getAll(),
        transactionsApi.getAll()
      ]);
      setAccounts(accountsRes.data);
      setCategories(categoriesRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      toast.error('Ошибка при загрузке данных');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async (data: any) => {
    try {
      await accountsApi.create(data);
      toast.success('Счет добавлен');
      loadData();
      setAddAccountModal(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Ошибка при добавлении счета');
    }
  };

  const handleUpdateAccounts = async (updatedAccounts: Account[]) => {
    try {
      await Promise.all(
        updatedAccounts.map(acc => accountsApi.update(acc.id, acc))
      );
      toast.success('Счета обновлены');
      loadData();
      setEditAccountsModal(false);
    } catch (error) {
      toast.error('Ошибка при обновлении счетов');
    }
  };

  const handleDeleteAccount = async (accountId: number) => {
    try {
      await accountsApi.delete(accountId);
      toast.success('Счет удален');
      loadData();
      setDeleteAccountModal(false);
      setSelectedAccount(null);
    } catch (error) {
      toast.error('Ошибка при удалении счета');
    }
  };

  const handleAddCategory = async (data: any) => {
    try {
      await categoriesApi.create(data);
      toast.success('Категория добавлена');
      loadData();
      setAddCategoryModal({open: false, type: 'expense'});
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Ошибка при добавлении категории');
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    try {
      await categoriesApi.delete(categoryId);
      toast.success('Категория удалена');
      loadData();
      setDeleteCategoryModal(false);
      setSelectedCategory(null);
    } catch (error) {
      toast.error('Ошибка при удалении категории');
    }
  };

  const handleAddTransaction = async (data: any) => {
    try {
      await transactionsApi.create(data);
      toast.success('Операция добавлена');
      loadData();
      setAddTransactionModal(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Ошибка при добавлении операции');
    }
  };

  const handleExportReport = async (data: any) => {
    try {
      const response = await exportApi.generateReport(data);
      const blob = new Blob([response.data], { type: 'text/csv; charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${data.startDate}_${data.endDate}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Отчет сгенерирован');
      setExportModal(false);
    } catch (error) {
      toast.error('Ошибка при генерации отчета');
    }
  };

  return (
    <div className="pb-20">
      <div className="bg-white shadow-sm p-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Параметры</h1>
      </div>

      <div className="px-4">
        {/* Счета */}
        <CollapsibleSection title="Счета" defaultOpen={true}>
          <div className="space-y-2">
            <button
              onClick={() => setAddAccountModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              <span className="text-blue-600">+ Добавить счет</span>
            </button>
            <button
              onClick={() => setEditAccountsModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              Изменить счет
            </button>
            <button
              onClick={() => setDeleteAccountModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 text-red-600"
            >
              Удалить счет
            </button>
          </div>
        </CollapsibleSection>

        {/* Категории */}
        <CollapsibleSection title="Категории">
          <div className="space-y-2">
            <button
              onClick={() => setAddCategoryModal({open: true, type: 'expense'})}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              <span className="text-blue-600">+ Добавить категорию трат</span>
            </button>
            <button
              onClick={() => setAddCategoryModal({open: true, type: 'income'})}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              <span className="text-blue-600">+ Добавить категорию поступления</span>
            </button>
            <button
              onClick={() => setEditCategoriesModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              Изменить категорию
            </button>
            <button
              onClick={() => setDeleteCategoryModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 text-red-600"
            >
              Удалить категорию
            </button>
          </div>
        </CollapsibleSection>

        {/* Операции */}
        <CollapsibleSection title="Операции">
          <div className="space-y-2">
            <button
              onClick={() => setAddTransactionModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              <span className="text-blue-600">+ Добавить операцию</span>
            </button>
            <button
              onClick={() => setEditTransactionModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              Изменить операцию
            </button>
            <button
              onClick={() => setDeleteTransactionModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 text-red-600"
            >
              Удалить операцию
            </button>
          </div>
        </CollapsibleSection>

        {/* Экспорт */}
        <CollapsibleSection title="Экспорт">
          <button
            onClick={() => setExportModal(true)}
            className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
          >
            Экспорт отчета
          </button>
        </CollapsibleSection>

        {/* Профиль */}
        <CollapsibleSection title="Профиль">
          <div className="space-y-2">
            <button
              onClick={() => setEditProfileModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              Редактировать профиль
            </button>
            <button
              onClick={() => setDeleteProfileModal(true)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 text-red-600"
            >
              Удалить профиль
            </button>
            <button
              onClick={logout}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
              Выйти
            </button>
          </div>
        </CollapsibleSection>

        {/* Поддержка */}
        <CollapsibleSection title="Поддержка">
          <button
            onClick={() => setSupportModal(true)}
            className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
          >
            <div className="flex items-center justify-between">
              <span>Связаться с поддержкой</span>
              <ChevronRightIcon className="w-5 h-5 text-gray-400" />
            </div>
          </button>
        </CollapsibleSection>
      </div>

      {/* Add Account Modal */}
      <AddAccountModal
        isOpen={addAccountModal}
        onClose={() => setAddAccountModal(false)}
        onSubmit={handleAddAccount}
      />

      {/* Edit Accounts Modal */}
      <EditAccountsModal
        isOpen={editAccountsModal}
        onClose={() => setEditAccountsModal(false)}
        accounts={accounts}
        onSubmit={handleUpdateAccounts}
      />

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={deleteAccountModal}
        onClose={() => {
          setDeleteAccountModal(false);
          setSelectedAccount(null);
        }}
        accounts={accounts}
        selectedAccount={selectedAccount}
        onSelectAccount={setSelectedAccount}
        onDelete={handleDeleteAccount}
      />

      {/* Add Category Modal */}
      <AddCategoryModal
        isOpen={addCategoryModal.open}
        type={addCategoryModal.type}
        onClose={() => setAddCategoryModal({open: false, type: 'expense'})}
        onSubmit={handleAddCategory}
      />

      {/* Delete Category Modal */}
      <DeleteCategoryModal
        isOpen={deleteCategoryModal}
        onClose={() => {
          setDeleteCategoryModal(false);
          setSelectedCategory(null);
        }}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onDelete={handleDeleteCategory}
      />

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={addTransactionModal}
        onClose={() => setAddTransactionModal(false)}
        accounts={accounts}
        categories={categories}
        onSubmit={handleAddTransaction}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        isOpen={editTransactionModal}
        onClose={() => setEditTransactionModal(false)}
        transactions={transactions}
        accounts={accounts}
        categories={categories}
        onUpdate={loadData}
      />

      {/* Delete Transaction Modal */}
      <DeleteTransactionModal
        isOpen={deleteTransactionModal}
        onClose={() => {
          setDeleteTransactionModal(false);
          setSelectedTransaction(null);
        }}
        transactions={transactions}
        selectedTransaction={selectedTransaction}
        onSelectTransaction={setSelectedTransaction}
        onDelete={loadData}
      />

      {/* Export Modal */}
      <ExportModal
        isOpen={exportModal}
        onClose={() => setExportModal(false)}
        accounts={accounts}
        onSubmit={handleExportReport}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={editProfileModal}
        onClose={() => setEditProfileModal(false)}
        user={user}
        onSubmit={async (data) => {
          await updateUser(data);
          setEditProfileModal(false);
          toast.success('Профиль обновлен');
        }}
      />

      {/* Delete Profile Modal */}
      <DeleteProfileModal
        isOpen={deleteProfileModal}
        onClose={() => setDeleteProfileModal(false)}
        onDelete={async (password) => {
          try {
            await authApi.deleteProfile(password);
            toast.success('Профиль удален');
            logout();
          } catch (error) {
            toast.error('Неверный пароль');
          }
        }}
      />

      {/* Support Modal */}
      <SupportModal
        isOpen={supportModal}
        onClose={() => setSupportModal(false)}
      />

      {/* Edit Categories Modal */}
      <EditCategoriesModal
        isOpen={editCategoriesModal}
        onClose={() => setEditCategoriesModal(false)}
        categories={categories}
        onUpdate={loadData}
      />

      <BottomNav />
    </div>
  );
}

// Modal Components
function AddAccountModal({ isOpen, onClose, onSubmit }: any) {
  const [formData, setFormData] = useState({ name: '', type: 'card', balance: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, balance: parseFloat(formData.balance) || 0 });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Добавить счет">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Название счета"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Тип счета
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="input-field"
          >
            <option value="card">Безналичный</option>
            <option value="cash">Наличный</option>
          </select>
        </div>
        <Input
          label="Начальный баланс"
          type="number"
          step="0.01"
          value={formData.balance}
          onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
        />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Отменить
          </Button>
          <Button type="submit">
            Добавить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function EditAccountsModal({ isOpen, onClose, accounts, onSubmit }: any) {
  const [editedAccounts, setEditedAccounts] = useState(accounts);

  useEffect(() => {
    setEditedAccounts(accounts);
  }, [accounts]);

  const updateAccount = (id: number, field: string, value: any) => {
    setEditedAccounts(editedAccounts.map((acc: Account) =>
      acc.id === id ? { ...acc, [field]: value } : acc
    ));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Изменить счета" maxWidth="lg">
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {editedAccounts.map((account: Account) => (
          <div key={account.id} className="border rounded-lg p-3">
            <Input
              value={account.name}
              onChange={(e) => updateAccount(account.id, 'name', e.target.value)}
              className="mb-2"
            />
            <div className="flex gap-2">
              <select
                value={account.type}
                onChange={(e) => updateAccount(account.id, 'type', e.target.value)}
                className="input-field flex-1"
              >
                <option value="cash">Наличные</option>
                <option value="card">Карта</option>
              </select>
              <Input
                type="number"
                step="0.01"
                value={account.balance}
                onChange={(e) => updateAccount(account.id, 'balance', parseFloat(e.target.value))}
                className="flex-1"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onClose}>
          Отменить
        </Button>
        <Button onClick={() => onSubmit(editedAccounts)}>
          Сохранить изменения
        </Button>
      </div>
    </Modal>
  );
}

function DeleteAccountModal({ isOpen, onClose, accounts, selectedAccount, onSelectAccount, onDelete }: any) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete && selectedAccount) {
      onDelete(selectedAccount.id);
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Удалить счет">
      {!selectedAccount ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {accounts.map((account: Account) => (
            <button
              key={account.id}
              onClick={() => onSelectAccount(account)}
              className="w-full text-left p-3 hover:bg-gray-50 rounded flex justify-between items-center"
            >
              <div>
                <div className="font-medium">{account.name}</div>
                <div className="text-sm text-gray-500">{formatCurrency(account.balance)}</div>
              </div>
              <ChevronRightIcon className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      ) : confirmDelete ? (
        <div>
          <p className="text-gray-700 mb-4">
            Вы точно хотите удалить счет "{selectedAccount.name}"?
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-gray-700 mb-4">
            Выбран счет: <strong>{selectedAccount.name}</strong>
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </div>
        </div>
      )}
      {!selectedAccount && (
        <Button variant="secondary" onClick={onClose} className="mt-4" fullWidth>
          Отменить
        </Button>
      )}
    </Modal>
  );
}

function AddCategoryModal({ isOpen, type, onClose, onSubmit }: any) {
  const [formData, setFormData] = useState({ name: '', monthly_limit: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      type: type === 'expense' ? 'expense' : 'income',
      monthly_limit: type === 'expense' ? parseFloat(formData.monthly_limit) || 0 : undefined
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Добавить категорию ${type === 'expense' ? 'трат' : 'поступлений'}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Название категории"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        {type === 'expense' && (
          <Input
            label="Начальный лимит"
            type="number"
            step="0.01"
            value={formData.monthly_limit}
            onChange={(e) => setFormData({ ...formData, monthly_limit: e.target.value })}
          />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Отменить
          </Button>
          <Button type="submit">
            Сохранить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Добавьте этот компонент в конец файла SettingsPage.tsx
function EditCategoriesModal({ isOpen, onClose, categories, onUpdate }: any) {
  const [editedCategories, setEditedCategories] = useState<Category[]>([]);

  useEffect(() => {
    // Включаем все категории расходов, включая системные
    const editableCategories = categories.filter((c: Category) => 
      c.type === 'expense' || c.type === 'other_expense' || c.type === 'income' || c.type === 'other_income'
    );
    setEditedCategories(editableCategories);
  }, [categories]);

  const updateCategory = (id: number, field: string, value: any) => {
    setEditedCategories(editedCategories.map((cat: Category) =>
      cat.id === id ? { ...cat, [field]: value } : cat
    ));
  };

  const handleSubmit = async () => {
    try {
      for (const category of editedCategories) {
        // Разрешаем обновлять даже системные категории (только лимит)
        const updateData: any = {};
        
        if (!category.is_system) {
          updateData.name = category.name;
        }
        
        if (category.type === 'expense' || category.type === 'other_expense') {
          updateData.monthly_limit = category.monthly_limit;
        }
        
        if (Object.keys(updateData).length > 0) {
          await categoriesApi.update(category.id!, updateData);
        }
      }
      toast.success('Категории обновлены');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Ошибка при обновлении категорий');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Изменить категории" maxWidth="lg">
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {editedCategories.map((category: Category) => (
          <div key={category.id} className="border rounded-lg p-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">
                {category.type === 'expense' && 'Траты'}
                {category.type === 'other_expense' && 'Другие траты (системная)'}
                {category.type === 'income' && 'Поступления'}
                {category.type === 'other_income' && 'Другие поступления (системная)'}
              </span>
              {category.is_system && (
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                  Системная
                </span>
              )}
            </div>
            
            {!category.is_system && (
              <Input
                label="Название"
                value={category.name}
                onChange={(e) => updateCategory(category.id!, 'name', e.target.value)}
                className="mb-2"
              />
            )}
            
            {category.is_system && (
              <div className="mb-2 p-2 bg-gray-50 rounded">
                <span className="font-medium">{category.name}</span>
                <span className="text-xs text-gray-500 ml-2">(нельзя переименовать)</span>
              </div>
            )}
            
            {(category.type === 'expense' || category.type === 'other_expense') && (
              <Input
                label="Месячный лимит"
                type="number"
                step="0.01"
                min="0"
                value={category.monthly_limit || 0}
                onChange={(e) => updateCategory(category.id!, 'monthly_limit', parseFloat(e.target.value) || 0)}
              />
            )}
            
            {(category.type === 'income' || category.type === 'other_income') && (
              <p className="text-sm text-gray-500 italic">Для поступлений лимит не задается</p>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onClose}>
          Отменить
        </Button>
        <Button onClick={handleSubmit}>
          Сохранить изменения
        </Button>
      </div>
    </Modal>
  );
}

function DeleteCategoryModal({ isOpen, onClose, categories, selectedCategory, onSelectCategory, onDelete }: any) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete && selectedCategory) {
      onDelete(selectedCategory.id);
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
    }
  };

  const regularCategories = categories.filter((c: Category) => !c.is_system);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Удалить категорию">
      {!selectedCategory ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {regularCategories.map((category: Category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category)}
              className="w-full text-left p-3 hover:bg-gray-50 rounded flex justify-between items-center"
            >
              <div>
                <div className="font-medium">{category.name}</div>
                <div className="text-sm text-gray-500">
                  {category.type === 'expense' ? 'Траты' : 'Поступления'}
                </div>
              </div>
              <ChevronRightIcon className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      ) : confirmDelete ? (
        <div>
          <p className="text-gray-700 mb-4">
            Вы точно хотите удалить категорию "{selectedCategory.name}"?
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-gray-700 mb-4">
            Выбрана категория: <strong>{selectedCategory.name}</strong>
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </div>
        </div>
      )}
      {!selectedCategory && (
        <Button variant="secondary" onClick={onClose} className="mt-4" fullWidth>
          Отменить
        </Button>
      )}
    </Modal>
  );
}

function AddTransactionModal({ isOpen, onClose, accounts, categories, onSubmit }: any) {
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category_id: '',
    from_account_id: '',
    to_account_id: '',
    date: new Date().toISOString().slice(0, 16),
    description: ''
  });

  const expenseCategories = categories.filter((c: Category) => 
    c.type === 'expense' || c.type === 'other_expense'
  );
  const incomeCategories = categories.filter((c: Category) => 
    c.type === 'income' || c.type === 'other_income'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      ...formData,
      amount: parseFloat(formData.amount),
      category_id: formData.category_id ? parseInt(formData.category_id) : null,
      from_account_id: formData.from_account_id ? parseInt(formData.from_account_id) : null,
      to_account_id: formData.to_account_id ? parseInt(formData.to_account_id) : null,
    };
    onSubmit(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Добавить операцию" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Тип операции
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="input-field"
          >
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
            <option value="transfer">Перевод между счетами</option>
          </select>
        </div>

        <Input
          label="Дата и время"
          type="datetime-local"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />

        {formData.type === 'transfer' ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Со счета
              </label>
              <select
                value={formData.from_account_id}
                onChange={(e) => setFormData({ ...formData, from_account_id: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Выберите счет</option>
                {accounts.map((acc: Account) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                На счет
              </label>
              <select
                value={formData.to_account_id}
                onChange={(e) => setFormData({ ...formData, to_account_id: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Выберите счет</option>
                {accounts.map((acc: Account) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {formData.type === 'expense' ? 'Со счета' : 'На счет'}
              </label>
              <select
                value={formData.type === 'expense' ? formData.from_account_id : formData.to_account_id}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  [formData.type === 'expense' ? 'from_account_id' : 'to_account_id']: e.target.value 
                })}
                className="input-field"
                required
              >
                <option value="">Выберите счет</option>
                {accounts.map((acc: Account) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Категория
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="input-field"
                required={formData.type !== 'transfer'}
              >
                <option value="">Выберите категорию</option>
                {(formData.type === 'expense' ? expenseCategories : incomeCategories).map((cat: Category) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <Input
          label="Сумма"
          type="number"
          step="0.01"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
        />

        <Input
          label="Описание (необязательно)"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />

        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Отменить
          </Button>
          <Button type="submit">
            Добавить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function EditTransactionModal({ isOpen, onClose, transactions, accounts, categories, onUpdate }: any) {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState<any>(null);

  const handleSelect = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setFormData({
      type: transaction.type,
      amount: transaction.amount,
      category_id: transaction.category_id?.toString() || '',
      from_account_id: transaction.from_account_id?.toString() || '',
      to_account_id: transaction.to_account_id?.toString() || '',
      date: new Date(transaction.date).toISOString().slice(0, 16),
      description: transaction.description || ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransaction) return;
    
    try {
      await transactionsApi.update(selectedTransaction.id, {
        ...formData,
        amount: parseFloat(formData.amount),
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        from_account_id: formData.from_account_id ? parseInt(formData.from_account_id) : null,
        to_account_id: formData.to_account_id ? parseInt(formData.to_account_id) : null,
      });
      toast.success('Операция обновлена');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Ошибка при обновлении операции');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Изменить операцию" maxWidth="lg">
      {!selectedTransaction ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((t: Transaction) => (
            <button
              key={t.id}
              onClick={() => handleSelect(t)}
              className="w-full text-left p-3 hover:bg-gray-50 rounded"
            >
              <div className="flex justify-between">
                <span>{formatDate(new Date(t.date))}</span>
                <span className={t.type === 'expense' ? 'text-red-600' : 'text-green-600'}>
                  {formatCurrency(t.amount)}
                </span>
              </div>
              <div className="text-sm text-gray-500">{t.category_name}</div>
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Дата и время"
            type="datetime-local"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          
          <Input
            label="Сумма"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />

          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => setSelectedTransaction(null)}>
              Назад
            </Button>
            <Button type="submit">
              Сохранить
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function DeleteTransactionModal({ isOpen, onClose, transactions, selectedTransaction, onSelectTransaction, onDelete }: any) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = async () => {
    if (!selectedTransaction) return;
    
    try {
      await transactionsApi.delete(selectedTransaction.id);
      toast.success('Операция удалена');
      onDelete();
      onClose();
    } catch (error) {
      toast.error('Ошибка при удалении операции');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Удалить операцию">
      {!selectedTransaction ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((t: Transaction) => (
            <button
              key={t.id}
              onClick={() => onSelectTransaction(t)}
              className="w-full text-left p-3 hover:bg-gray-50 rounded"
            >
              <div className="flex justify-between">
                <span>{formatDate(new Date(t.date))}</span>
                <span className={t.type === 'expense' ? 'text-red-600' : 'text-green-600'}>
                  {formatCurrency(t.amount)}
                </span>
              </div>
              <div className="text-sm text-gray-500">{t.category_name}</div>
            </button>
          ))}
        </div>
      ) : confirmDelete ? (
        <div>
          <p className="text-gray-700 mb-4">
            Вы точно хотите удалить эту операцию?
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-4 p-3 bg-gray-50 rounded">
            <div className="flex justify-between mb-2">
              <span className="font-medium">{formatDate(new Date(selectedTransaction.date))}</span>
              <span className={selectedTransaction.type === 'expense' ? 'text-red-600' : 'text-green-600'}>
                {formatCurrency(selectedTransaction.amount)}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <div>Категория: {selectedTransaction.category_name}</div>
              <div>Счет: {selectedTransaction.from_account_name || selectedTransaction.to_account_name}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Удалить
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ExportModal({ isOpen, onClose, accounts, onSubmit }: any) {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    accountIds: [] as number[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Преобразуем месяц в полную дату для API
    const dataToSubmit = {
      startDate: formData.startDate ? `${formData.startDate}-01` : '',
      endDate: formData.endDate ? `${formData.endDate}-01` : '',
      accountIds: formData.accountIds
    };
    
    onSubmit(dataToSubmit);
  };

  // Получить текущий месяц в формате YYYY-MM
  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  // Установить период по умолчанию при открытии
  useEffect(() => {
    if (isOpen) {
      const currentMonth = getCurrentMonth();
      setFormData({
        startDate: currentMonth,
        endDate: currentMonth,
        accountIds: accounts.map((a: Account) => a.id)
      });
    }
  }, [isOpen, accounts]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Экспорт отчета">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Начало периода
          </label>
          <input
            type="month"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="input-field"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Конец периода
          </label>
          <input
            type="month"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            className="input-field"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Выберите счета
          </label>
          <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-2">
            {accounts.map((account: Account) => (
              <label key={account.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.accountIds.includes(account.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        accountIds: [...prev.accountIds, account.id]
                      }));
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        accountIds: prev.accountIds.filter(id => id !== account.id)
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
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setFormData(prev => ({
                ...prev,
                accountIds: accounts.map((a: Account) => a.id)
              }))}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Выбрать все
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, accountIds: [] }))}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Снять все
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Отменить
          </Button>
          <Button type="submit" disabled={formData.accountIds.length === 0}>
            Скачать отчет
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function EditProfileModal({ isOpen, onClose, user, onSubmit }: any) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    surname: user?.surname || '',
    birth_date: user?.birth_date || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Редактировать профиль">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Имя"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input
          label="Фамилия"
          value={formData.surname}
          onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
        />
        <Input
          label="Дата рождения"
          type="date"
          value={formData.birth_date}
          onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
        />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Отменить
          </Button>
          <Button type="submit">
            Сохранить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteProfileModal({ isOpen, onClose, onDelete }: any) {
  const [password, setPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete(password);
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Удалить профиль">
      {!confirmDelete ? (
        <div>
          <p className="text-gray-700 mb-4">
            Вы точно хотите удалить профиль? Все данные будут безвозвратно удалены.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Удалить
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-gray-700">
            Введите пароль для подтверждения удаления:
          </p>
          <Input
            type="password"
            placeholder="Введите пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить профиль
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function SupportModal({ isOpen, onClose }: any) {
  const supportPhone = '+7 (916) 800-88-00';

  const copyPhone = () => {
    navigator.clipboard?.writeText(supportPhone);
    toast.success('Номер скопирован');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Поддержка">
      <div className="text-center">
        <p className="text-gray-600 mb-4">
          По всем вопросам обращайтесь по телефону:
        </p>
        <button
          onClick={copyPhone}
          className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
        >
          {supportPhone}
        </button>
        <p className="text-sm text-gray-500 mt-2">
          Нажмите на номер, чтобы скопировать
        </p>
      </div>
      <Button onClick={onClose} className="mt-4" fullWidth>
        Закрыть
      </Button>
    </Modal>
  );
}