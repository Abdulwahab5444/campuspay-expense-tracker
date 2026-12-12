import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { AlertBanner } from './components/AlertBanner';
import { Dashboard } from './components/Dashboard';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseModal } from './components/ExpenseModal';
import { BudgetPlanner } from './components/BudgetPlanner';
import { BillSplitter } from './components/BillSplitter';
import { SavingsGoals } from './components/SavingsGoals';
import { ExportModal } from './components/ExportModal';
import { SubscriptionsTracker } from './components/SubscriptionsTracker';
import { VoiceExpenseModal } from './components/VoiceExpenseModal';
import { DuesLedger } from './components/DuesLedger';
import { GeminiCopilot } from './components/GeminiCopilot';
import { RecurringExpenses } from './components/RecurringExpenses';
import { NotificationCenter } from './components/NotificationCenter';
import { EnhancedAnalytics } from './components/EnhancedAnalytics';

import {
  Expense,
  Category,
  BudgetConfig,
  SavingsGoal,
  BillSplit,
  NavigationTab,
  Subscription,
  PeerDue,
  PaymentMethod,
  RecurringExpenseRule,
  BudgetAlertNotification,
  CurrencySettings,
  QuickPreset,
} from './types/expense';
import { Storage } from './utils/storage';
import { calculateAnalytics } from './utils/analytics';
import { NotificationManager } from './utils/notificationSystem';
import { RecurringExpenseManager } from './utils/recurringExpenses';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = Storage.getDarkMode();
    if (saved !== null) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // State
  const [expenses, setExpenses] = useState<Expense[]>(() => Storage.getExpenses());
  const [categories, setCategories] = useState<Category[]>(() => Storage.getCategories());
  const [budgetConfig, setBudgetConfig] = useState<BudgetConfig>(() => Storage.getBudget());
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => Storage.getSavingsGoals());
  const [billSplits, setBillSplits] = useState<BillSplit[]>(() => Storage.getBillSplits());
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => Storage.getSubscriptions());
  const [peerDues, setPeerDues] = useState<PeerDue[]>(() => Storage.getPeerDues());
  const [recurringRules, setRecurringRules] = useState<RecurringExpenseRule[]>(() => Storage.getRecurringExpenses());
  const [notifications, setNotifications] = useState<BudgetAlertNotification[]>(() => Storage.getNotifications());
  const [currencySettings, setCurrencySettings] = useState<CurrencySettings>(() => Storage.getCurrencySettings());
  const [quickPresets, setQuickPresets] = useState<QuickPreset[]>(() => Storage.getQuickPresets());

  // Modal Visibility
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [presetExpense, setPresetExpense] = useState<{ title: string; amount: number; categoryId: string } | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  // Sync dark mode class with DOM html element and persist preference
  useEffect(() => {
    Storage.saveDarkMode(darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Save changes to localStorage
  useEffect(() => {
    Storage.saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    Storage.saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    Storage.saveBudget(budgetConfig);
  }, [budgetConfig]);

  useEffect(() => {
    Storage.saveSavingsGoals(savingsGoals);
  }, [savingsGoals]);

  useEffect(() => {
    Storage.saveBillSplits(billSplits);
  }, [billSplits]);

  useEffect(() => {
    Storage.saveSubscriptions(subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    Storage.savePeerDues(peerDues);
  }, [peerDues]);

  useEffect(() => {
    Storage.saveRecurringExpenses(recurringRules);
  }, [recurringRules]);

  useEffect(() => {
    Storage.saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    Storage.saveCurrencySettings(currencySettings);
  }, [currencySettings]);

  useEffect(() => {
    Storage.saveQuickPresets(quickPresets);
  }, [quickPresets]);

  // Auto-generate recurring expenses
  useEffect(() => {
    const newExpenses = RecurringExpenseManager.generateExpenses(recurringRules, expenses);
    if (newExpenses.length > 0) {
      setExpenses(prev => [...newExpenses, ...prev]);
      const generatedByRule = new Map(newExpenses.map(exp => [exp.recurringRuleId, exp.date]));
      setRecurringRules(prevRules =>
        prevRules.map(rule => {
          const genDate = generatedByRule.get(rule.id);
          return genDate ? RecurringExpenseManager.updateLastGeneratedDate(rule, new Date(genDate)) : rule;
        })
      );
    }
  }, [recurringRules]);

  // Auto-generate notifications
  useEffect(() => {
    const budgetAlerts = NotificationManager.checkBudgetAlerts(expenses, budgetConfig, categories);
    const subReminders = NotificationManager.checkSubscriptionReminders(subscriptions);
    const goalAlerts = NotificationManager.checkSavingsGoals(savingsGoals);
    
    const allNotifications = [...budgetAlerts, ...subReminders, ...goalAlerts];
    if (allNotifications.length > 0) {
      setNotifications(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const newNotifications = allNotifications.filter(n => !existingIds.has(n.id));
        return [...newNotifications, ...prev].slice(0, 50); // Keep only last 50
      });
    }
  }, [expenses, budgetConfig, categories, subscriptions, savingsGoals]);

  // Analytics Computation
  const analytics = useMemo(() => {
    return calculateAnalytics(expenses, categories, budgetConfig);
  }, [expenses, categories, budgetConfig]);

  // Handlers
  const handleSaveExpense = (data: Omit<Expense, 'id'>, existingId?: string) => {
    if (existingId) {
      setExpenses(expenses.map((e) => (e.id === existingId ? { ...data, id: existingId } : e)));
    } else {
      const newExp: Expense = {
        ...data,
        id: `exp-${Date.now()}`,
      };
      setExpenses([newExp, ...expenses]);
    }
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm('Delete this expense entry?')) {
      setExpenses(expenses.filter((e) => e.id !== id));
    }
  };

  const handleQuickPreset = (preset: { title: string; amount: number; categoryId: string }) => {
    setPresetExpense(preset);
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    setPresetExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleEditExpense = (exp: Expense) => {
    setEditingExpense(exp);
    setPresetExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleSaveBudget = (newConfig: BudgetConfig) => {
    setBudgetConfig(newConfig);
  };

  const handleAddCategory = (newCat: Omit<Category, 'id'>) => {
    const cat: Category = {
      ...newCat,
      id: `cat-${Date.now()}`,
    };
    setCategories([...categories, cat]);
  };

  const handleSaveBillSplit = (split: BillSplit) => {
    setBillSplits((prev) =>
      prev.some((s) => s.id === split.id)
        ? prev.map((s) => (s.id === split.id ? split : s))
        : [split, ...prev]
    );
  };

  const handleDeleteBillSplit = (id: string) => {
    setBillSplits(billSplits.filter((s) => s.id !== id));
  };

  const handleLogSplitAsExpense = (title: string, amount: number, notes: string) => {
    const newExp: Expense = {
      id: `exp-${Date.now()}`,
      title,
      amount,
      categoryId: 'entertainment',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      notes,
      tags: ['BillSplit'],
    };
    setExpenses([newExp, ...expenses]);
    setActiveTab('expenses');
  };

  const handleAddSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
    };
    setSavingsGoals([...savingsGoals, newGoal]);
  };

  const handleDepositSavings = (goalId: string, amount: number) => {
    setSavingsGoals(
      savingsGoals.map((g) => (g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g))
    );
  };

  const handleDeleteSavingsGoal = (goalId: string) => {
    setSavingsGoals(savingsGoals.filter((g) => g.id !== goalId));
  };

  // Subscription Handlers
  const handleSaveSubscription = (sub: Subscription) => {
    setSubscriptions((prev) =>
      prev.some((s) => s.id === sub.id)
        ? prev.map((s) => (s.id === sub.id ? sub : s))
        : [sub, ...prev]
    );
  };

  const handleDeleteSubscription = (id: string) => {
    if (window.confirm('Delete this subscription?')) {
      setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleLogSubscriptionAsExpense = (
    title: string,
    amount: number,
    categoryId: string,
    paymentMethod: PaymentMethod
  ) => {
    const newExp: Expense = {
      id: `exp-${Date.now()}`,
      title: `${title} (Subscription)`,
      amount,
      categoryId: categoryId || 'subs',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: paymentMethod || 'UPI',
      notes: 'Auto-logged from Subscriptions Tracker',
      tags: ['Subscription'],
      isRecurring: true,
    };
    setExpenses((prev) => [newExp, ...prev]);
    setActiveTab('expenses');
  };

  // Friend Ledger / Dues Handlers
  const handleSavePeerDue = (due: PeerDue) => {
    setPeerDues((prev) =>
      prev.some((d) => d.id === due.id)
        ? prev.map((d) => (d.id === due.id ? due : d))
        : [due, ...prev]
    );
  };

  const handleDeletePeerDue = (id: string) => {
    if (window.confirm('Delete this peer ledger record?')) {
      setPeerDues((prev) => prev.filter((d) => d.id !== id));
    }
  };

  const handleLogDueAsExpense = (title: string, amount: number, notes: string) => {
    const newExp: Expense = {
      id: `exp-${Date.now()}`,
      title,
      amount,
      categoryId: 'food',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      notes,
      tags: ['Khata', 'Settled'],
    };
    setExpenses((prev) => [newExp, ...prev]);
    setActiveTab('expenses');
  };

  // Recurring Expense Handlers
  const handleSaveRecurringRule = (rule: RecurringExpenseRule) => {
    setRecurringRules((prev) =>
      prev.some((r) => r.id === rule.id)
        ? prev.map((r) => (r.id === rule.id ? rule : r))
        : [rule, ...prev]
    );
  };

  const handleDeleteRecurringRule = (id: string) => {
    setRecurringRules((prev) => prev.filter((r) => r.id !== id));
  };

  // Notification Handlers
  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) => NotificationManager.markAsRead(prev, id));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => NotificationManager.markAllAsRead(prev));
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => NotificationManager.deleteNotification(prev, id));
  };

  // Currency Settings Handlers
  const handleUpdateCurrencySettings = (settings: CurrencySettings) => {
    setCurrencySettings(settings);
  };

  const handleAddQuickPreset = (preset: Omit<QuickPreset, 'id'>) => {
    const newPreset: QuickPreset = {
      ...preset,
      id: `preset-${Date.now()}`,
    };
    setQuickPresets((prev) => [...prev, newPreset]);
  };

  const handleDeleteQuickPreset = (id: string) => {
    setQuickPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportExpenses = (imported: Expense[]) => {
    setExpenses((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const newOnes = imported.filter((e) => !existingIds.has(e.id));
      return [...newOnes, ...prev];
    });
  };

  const handleResetAllData = () => {
    Storage.resetAllData();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      
      {/* Sticky Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddExpense={handleOpenAddExpense}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        alerts={analytics.alerts}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        unreadNotificationCount={notifications.filter(n => !n.isRead).length}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Dynamic Budget Alert Banner */}
        <AlertBanner
          alerts={analytics.alerts}
          onManageBudget={() => setActiveTab('budgets')}
        />

        {/* Tab Views */}
        {activeTab === 'dashboard' && (
          <Dashboard
            analytics={analytics}
            expenses={expenses}
            categories={categories}
            subscriptions={subscriptions}
            peerDues={peerDues}
            quickPresets={quickPresets}
            setActiveTab={setActiveTab}
            onOpenAddExpense={handleOpenAddExpense}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onQuickPreset={handleQuickPreset}
            onAddQuickPreset={handleAddQuickPreset}
            onDeleteQuickPreset={handleDeleteQuickPreset}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpenseList
            expenses={expenses}
            categories={categories}
            onOpenAddModal={handleOpenAddExpense}
            onEditExpense={handleEditExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetPlanner
            budgetConfig={budgetConfig}
            categories={categories}
            analytics={analytics}
            onSaveBudget={handleSaveBudget}
            onAddCategory={handleAddCategory}
          />
        )}

        {activeTab === 'subscriptions' && (
          <SubscriptionsTracker
            subscriptions={subscriptions}
            categories={categories}
            onSaveSubscription={handleSaveSubscription}
            onDeleteSubscription={handleDeleteSubscription}
            onLogAsExpense={handleLogSubscriptionAsExpense}
          />
        )}

        {activeTab === 'dues' && (
          <DuesLedger
            dues={peerDues}
            onSaveDue={handleSavePeerDue}
            onDeleteDue={handleDeletePeerDue}
            onLogAsExpense={handleLogDueAsExpense}
          />
        )}

        {activeTab === 'billsplitter' && (
          <BillSplitter
            billSplits={billSplits}
            onSaveBillSplit={handleSaveBillSplit}
            onDeleteBillSplit={handleDeleteBillSplit}
            onLogAsExpense={handleLogSplitAsExpense}
          />
        )}

        {activeTab === 'savings' && (
          <SavingsGoals
            goals={savingsGoals}
            onAddGoal={handleAddSavingsGoal}
            onDeposit={handleDepositSavings}
            onDeleteGoal={handleDeleteSavingsGoal}
          />
        )}

        {activeTab === 'copilot' && (
          <GeminiCopilot
            analytics={analytics}
            expenses={expenses}
            categories={categories}
            dues={peerDues}
            subscriptions={subscriptions}
          />
        )}

        {activeTab === 'recurring' && (
          <RecurringExpenses
            rules={recurringRules}
            categories={categories}
            onSaveRule={handleSaveRecurringRule}
            onDeleteRule={handleDeleteRecurringRule}
          />
        )}

        {activeTab === 'notifications' && (
          <NotificationCenter
            notifications={notifications}
            onMarkAsRead={handleMarkNotificationAsRead}
            onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            onDelete={handleDeleteNotification}
            onNavigate={(url) => setActiveTab(url as NavigationTab)}
          />
        )}

        {activeTab === 'analytics' && (
          <EnhancedAnalytics
            expenses={expenses}
            categories={categories}
            budgetConfig={budgetConfig}
          />
        )}
      </main>

      {/* Expense Modal (Add / Edit) */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSave={handleSaveExpense}
        categories={categories}
        initialData={editingExpense}
        presetData={presetExpense}
        onOpenVoiceModal={() => {
          setIsExpenseModalOpen(false);
          setIsVoiceModalOpen(true);
        }}
      />

      {/* Voice Expense Modal */}
      <VoiceExpenseModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSaveExpense={handleSaveExpense}
        categories={categories}
      />

      {/* Export & Data Management Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        expenses={expenses}
        categories={categories}
        budgetConfig={budgetConfig}
        onImportExpenses={handleImportExpenses}
        onResetData={handleResetAllData}
      />
    </div>
  );
};

export default App;
