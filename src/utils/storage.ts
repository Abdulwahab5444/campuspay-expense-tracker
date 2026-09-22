import { Expense, Category, BudgetConfig, SavingsGoal, BillSplit, Subscription, PeerDue, RecurringExpenseRule, BudgetAlertNotification, CurrencySettings, QuickPreset } from '../types/expense';
import {
  DEFAULT_CATEGORIES,
  INITIAL_EXPENSES,
  INITIAL_BUDGET,
  INITIAL_SAVINGS_GOALS,
  INITIAL_BILL_SPLITS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_PEER_DUES,
} from '../data/initialData';

const KEYS = {
  EXPENSES: 'campuspay_expenses_v1',
  CATEGORIES: 'campuspay_categories_v1',
  BUDGET: 'campuspay_budget_v1',
  SAVINGS: 'campuspay_savings_v1',
  SPLITS: 'campuspay_splits_v1',
  SUBSCRIPTIONS: 'campuspay_subscriptions_v1',
  PEER_DUES: 'campuspay_peer_dues_v1',
  GEMINI_KEY: 'campuspay_gemini_key_v1',
  DARK_MODE: 'campuspay_darkmode_v1',
  RECURRING_EXPENSES: 'campuspay_recurring_v1',
  NOTIFICATIONS: 'campuspay_notifications_v1',
  CURRENCY_SETTINGS: 'campuspay_currency_v1',
  QUICK_PRESETS: 'campuspay_presets_v1',
};

export const Storage = {
  getExpenses: (): Expense[] => {
    try {
      const data = localStorage.getItem(KEYS.EXPENSES);
      return data ? JSON.parse(data) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  },
  saveExpenses: (expenses: Expense[]) => {
    localStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
  },

  getCategories: (): Category[] => {
    try {
      const data = localStorage.getItem(KEYS.CATEGORIES);
      return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },
  saveCategories: (categories: Category[]) => {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  },

  getBudget: (): BudgetConfig => {
    try {
      const data = localStorage.getItem(KEYS.BUDGET);
      return data ? JSON.parse(data) : INITIAL_BUDGET;
    } catch {
      return INITIAL_BUDGET;
    }
  },
  saveBudget: (budget: BudgetConfig) => {
    localStorage.setItem(KEYS.BUDGET, JSON.stringify(budget));
  },

  getSavingsGoals: (): SavingsGoal[] => {
    try {
      const data = localStorage.getItem(KEYS.SAVINGS);
      return data ? JSON.parse(data) : INITIAL_SAVINGS_GOALS;
    } catch {
      return INITIAL_SAVINGS_GOALS;
    }
  },
  saveSavingsGoals: (goals: SavingsGoal[]) => {
    localStorage.setItem(KEYS.SAVINGS, JSON.stringify(goals));
  },

  getBillSplits: (): BillSplit[] => {
    try {
      const data = localStorage.getItem(KEYS.SPLITS);
      return data ? JSON.parse(data) : INITIAL_BILL_SPLITS;
    } catch {
      return INITIAL_BILL_SPLITS;
    }
  },
  saveBillSplits: (splits: BillSplit[]) => {
    localStorage.setItem(KEYS.SPLITS, JSON.stringify(splits));
  },

  getSubscriptions: (): Subscription[] => {
    try {
      const data = localStorage.getItem(KEYS.SUBSCRIPTIONS);
      return data ? JSON.parse(data) : INITIAL_SUBSCRIPTIONS;
    } catch {
      return INITIAL_SUBSCRIPTIONS;
    }
  },
  saveSubscriptions: (subs: Subscription[]) => {
    localStorage.setItem(KEYS.SUBSCRIPTIONS, JSON.stringify(subs));
  },

  getPeerDues: (): PeerDue[] => {
    try {
      const data = localStorage.getItem(KEYS.PEER_DUES);
      return data ? JSON.parse(data) : INITIAL_PEER_DUES;
    } catch {
      return INITIAL_PEER_DUES;
    }
  },
  savePeerDues: (dues: PeerDue[]) => {
    localStorage.setItem(KEYS.PEER_DUES, JSON.stringify(dues));
  },

  getGeminiApiKey: (): string => {
    try {
      return localStorage.getItem(KEYS.GEMINI_KEY) || '';
    } catch {
      return '';
    }
  },
  saveGeminiApiKey: (key: string) => {
    localStorage.setItem(KEYS.GEMINI_KEY, key.trim());
  },

  resetAllData: () => {
    localStorage.removeItem(KEYS.EXPENSES);
    localStorage.removeItem(KEYS.CATEGORIES);
    localStorage.removeItem(KEYS.BUDGET);
    localStorage.removeItem(KEYS.SAVINGS);
    localStorage.removeItem(KEYS.SPLITS);
    localStorage.removeItem(KEYS.SUBSCRIPTIONS);
    localStorage.removeItem(KEYS.PEER_DUES);
    localStorage.removeItem(KEYS.GEMINI_KEY);
    localStorage.removeItem(KEYS.RECURRING_EXPENSES);
    localStorage.removeItem(KEYS.NOTIFICATIONS);
    localStorage.removeItem(KEYS.CURRENCY_SETTINGS);
    localStorage.removeItem(KEYS.QUICK_PRESETS);
  },

  // Recurring Expenses
  getRecurringExpenses: (): RecurringExpenseRule[] => {
    try {
      const data = localStorage.getItem(KEYS.RECURRING_EXPENSES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  saveRecurringExpenses: (rules: RecurringExpenseRule[]) => {
    localStorage.setItem(KEYS.RECURRING_EXPENSES, JSON.stringify(rules));
  },

  // Notifications
  getNotifications: (): BudgetAlertNotification[] => {
    try {
      const data = localStorage.getItem(KEYS.NOTIFICATIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  saveNotifications: (notifications: BudgetAlertNotification[]) => {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  },

  // Currency Settings
  getCurrencySettings: (): CurrencySettings => {
    try {
      const data = localStorage.getItem(KEYS.CURRENCY_SETTINGS);
      if (data) return JSON.parse(data);
      return {
        baseCurrency: 'INR',
        autoConvert: false,
        exchangeRates: {
          INR: 1,
          USD: 0.012,
          EUR: 0.011,
          GBP: 0.0095,
          CAD: 0.016,
          AUD: 0.018,
          SGD: 0.016,
          AED: 0.044,
        },
        lastUpdated: new Date().toISOString(),
      };
    } catch {
      return {
        baseCurrency: 'INR',
        autoConvert: false,
        exchangeRates: {
          INR: 1,
          USD: 0.012,
          EUR: 0.011,
          GBP: 0.0095,
          CAD: 0.016,
          AUD: 0.018,
          SGD: 0.016,
          AED: 0.044,
        },
        lastUpdated: new Date().toISOString(),
      };
    }
  },
  saveCurrencySettings: (settings: CurrencySettings) => {
    localStorage.setItem(KEYS.CURRENCY_SETTINGS, JSON.stringify(settings));
  },

  // Quick Presets
  getQuickPresets: (): QuickPreset[] => {
    try {
      const data = localStorage.getItem(KEYS.QUICK_PRESETS);
      if (data) return JSON.parse(data);
      return [
        { id: 'preset-1', title: 'Campus Canteen', amount: 80, categoryId: 'food', icon: 'utensils', color: '#ef4444', shortcut: '1' },
        { id: 'preset-2', title: 'Metro Pass', amount: 50, categoryId: 'transport', icon: 'train', color: '#3b82f6', shortcut: '2' },
        { id: 'preset-3', title: 'Photocopying', amount: 30, categoryId: 'education', icon: 'copy', color: '#8b5cf6', shortcut: '3' },
        { id: 'preset-4', title: 'Chai & Snacks', amount: 40, categoryId: 'food', icon: 'coffee', color: '#f59e0b', shortcut: '4' },
        { id: 'preset-5', title: 'Stationery', amount: 100, categoryId: 'education', icon: 'pen-tool', color: '#10b981', shortcut: '5' },
        { id: 'preset-6', title: 'Laundry', amount: 60, categoryId: 'utilities', icon: 'shirt', color: '#6366f1', shortcut: '6' },
      ];
    } catch {
      return [];
    }
  },
  saveQuickPresets: (presets: QuickPreset[]) => {
    localStorage.setItem(KEYS.QUICK_PRESETS, JSON.stringify(presets));
  },
};

