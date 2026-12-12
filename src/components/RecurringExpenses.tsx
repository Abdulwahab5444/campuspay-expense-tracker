import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calendar, Clock, Check, X } from 'lucide-react';
import { RecurringExpenseRule, RecurrenceFrequency, Category } from '../types/expense';
import { RecurringExpenseManager } from '../utils/recurringExpenses';

interface RecurringExpensesProps {
  rules: RecurringExpenseRule[];
  categories: Category[];
  onSaveRule: (rule: RecurringExpenseRule) => void;
  onDeleteRule: (id: string) => void;
}

export const RecurringExpenses: React.FC<RecurringExpensesProps> = ({
  rules,
  categories,
  onSaveRule,
  onDeleteRule,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringExpenseRule | null>(null);
  const [upcomingExpenses, setUpcomingExpenses] = useState<Array<{ rule: RecurringExpenseRule; nextDate: Date }>>([]);

  useEffect(() => {
    const upcoming = RecurringExpenseManager.getUpcomingExpenses(rules, 30);
    setUpcomingExpenses(upcoming);
  }, [rules]);

  const handleOpenModal = () => {
    setEditingRule(null);
    setIsModalOpen(true);
  };

  const handleEditRule = (rule: RecurringExpenseRule) => {
    setEditingRule(rule);
    setIsModalOpen(true);
  };

  const handleSave = (ruleData: Omit<RecurringExpenseRule, 'id' | 'lastGeneratedDate'>) => {
    const rule: RecurringExpenseRule = {
      ...ruleData,
      id: editingRule?.id || `recurring-${Date.now()}`,
      lastGeneratedDate: editingRule?.lastGeneratedDate,
    };
    onSaveRule(rule);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this recurring expense rule?')) {
      onDeleteRule(id);
    }
  };

  const monthlyTotal = RecurringExpenseManager.calculateMonthlyRecurringTotal(rules);

  const frequencyOptions: { value: RecurrenceFrequency; label: string }[] = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Recurring Expenses</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Automate regular expenses like rent, subscriptions, etc.</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Add Rule
        </button>
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-medium">Monthly Recurring Total</p>
            <p className="text-3xl font-bold mt-1">₹{monthlyTotal.toFixed(2)}</p>
          </div>
          <Calendar size={48} className="text-blue-200" />
        </div>
      </div>

      {/* Upcoming Expenses */}
      {upcomingExpenses.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Clock size={20} />
            Upcoming (Next 30 Days)
          </h3>
          <div className="space-y-3">
            {upcomingExpenses.map(({ rule, nextDate }) => (
              <div key={rule.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <Calendar size={20} className="text-blue-600 dark:text-blue-300" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{rule.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-100">₹{rule.amount.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rules List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        {rules.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar size={48} className="mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No recurring expense rules yet</p>
            <button
              onClick={handleOpenModal}
              className="mt-4 text-blue-600 dark:text-blue-400 hover:underline"
            >
              Create your first rule
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {rules.map((rule) => {
              const category = categories.find(c => c.id === rule.categoryId);
              return (
                <div key={rule.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold ${category?.bgColor || 'bg-slate-100 text-slate-700'}`}
                      >
                        <span>{category?.name?.[0] || 'E'}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{rule.title}</p>
                          {!rule.isActive && (
                            <span className="px-2 py-0.5 text-xs bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 rounded-full">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {category?.name} • {frequencyOptions.find(f => f.value === rule.frequency)?.label}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                        ₹{rule.amount.toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditRule(rule)}
                          className="p-2 text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="p-2 text-slate-600 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <RecurringExpenseModal
          rule={editingRule}
          categories={categories}
          onSave={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

interface RecurringExpenseModalProps {
  rule: RecurringExpenseRule | null;
  categories: Category[];
  onSave: (rule: Omit<RecurringExpenseRule, 'id' | 'lastGeneratedDate'>) => void;
  onClose: () => void;
}

const RecurringExpenseModal: React.FC<RecurringExpenseModalProps> = ({
  rule,
  categories,
  onSave,
  onClose,
}) => {
  const [formData, setFormData] = useState({
    title: rule?.title || '',
    amount: rule?.amount ? rule.amount.toString() : '',
    categoryId: rule?.categoryId || categories[0]?.id || 'food',
    frequency: rule?.frequency || ('monthly' as RecurrenceFrequency),
    startDate: rule?.startDate || new Date().toISOString().split('T')[0],
    endDate: rule?.endDate || '',
    paymentMethod: rule?.paymentMethod || 'UPI',
    notes: rule?.notes || '',
    isActive: rule?.isActive ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(formData.amount);
    if (!formData.title.trim() || isNaN(numAmount) || numAmount <= 0 || !formData.categoryId) return;

    onSave({
      ...formData,
      title: formData.title.trim(),
      amount: Number(numAmount.toFixed(2)),
      endDate: formData.endDate || undefined,
      notes: formData.notes.trim() || undefined,
    });
  };

  const frequencyOptions: { value: RecurrenceFrequency; label: string }[] = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">
            {rule ? 'Edit Recurring Expense' : 'Add Recurring Expense'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                placeholder="e.g., Monthly Rent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Amount
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Frequency
              </label>
              <select
                required
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as RecurrenceFrequency })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
              >
                {frequencyOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Payment Method
              </label>
              <select
                required
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Online Wallet">Online Wallet</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                rows={2}
                placeholder="Additional notes..."
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="text-sm text-slate-700 dark:text-slate-300">
                Active
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Rule
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
