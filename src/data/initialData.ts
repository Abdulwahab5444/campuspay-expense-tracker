import { Category, Expense, BudgetConfig, SavingsGoal, BillSplit, Subscription, PeerDue } from '../types/expense';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'food',
    name: 'Food & Canteen',
    iconName: 'Utensils',
    color: '#f59e0b', // Amber
    bgColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    borderColor: 'border-amber-200 dark:border-amber-800',
  },
  {
    id: 'transport',
    name: 'Commute & Travel',
    iconName: 'Bus',
    color: '#3b82f6', // Blue
    bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    borderColor: 'border-blue-200 dark:border-blue-800',
  },
  {
    id: 'education',
    name: 'Education & Books',
    iconName: 'BookOpen',
    color: '#8b5cf6', // Purple
    bgColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    borderColor: 'border-purple-200 dark:border-purple-800',
  },
  {
    id: 'subs',
    name: 'Subscriptions & Tech',
    iconName: 'Tv',
    color: '#ec4899', // Pink
    bgColor: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
    borderColor: 'border-pink-200 dark:border-pink-800',
  },
  {
    id: 'entertainment',
    name: 'Social & Outings',
    iconName: 'Gamepad2',
    color: '#10b981', // Emerald
    bgColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
  },
  {
    id: 'shopping',
    name: 'Shopping & Personal',
    iconName: 'ShoppingBag',
    color: '#06b6d4', // Cyan
    bgColor: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
  },
  {
    id: 'housing',
    name: 'Hostel & Bills',
    iconName: 'Home',
    color: '#f97316', // Orange
    bgColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    borderColor: 'border-orange-200 dark:border-orange-800',
  },
  {
    id: 'health',
    name: 'Health & Wellness',
    iconName: 'Heart',
    color: '#ef4444', // Red
    bgColor: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    borderColor: 'border-red-200 dark:border-red-800',
  },
  {
    id: 'utilities',
    name: 'Utilities & Services',
    iconName: 'Zap',
    color: '#6366f1', // Indigo
    bgColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
    borderColor: 'border-indigo-200 dark:border-indigo-800',
  },
  {
    id: 'misc',
    name: 'Miscellaneous',
    iconName: 'MoreHorizontal',
    color: '#64748b', // Slate
    bgColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
    borderColor: 'border-slate-200 dark:border-slate-700',
  },
];

// Helper to generate dates relative to today
const getRelativeDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_EXPENSES: Expense[] = [];

export const INITIAL_BUDGET: BudgetConfig = {
  monthlyTotalBudget: 8000, // ₹8,000/month realistic student pocket allowance
  categoryBudgets: {
    food: 2800,
    transport: 1000,
    education: 1200,
    subs: 700,
    entertainment: 1000,
    shopping: 600,
    housing: 500,
    health: 300,
    utilities: 400,
    misc: 200,
  },
};

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [];

export const INITIAL_BILL_SPLITS: BillSplit[] = [];

export const QUICK_PRESETS = [
  { title: 'Chai & Samosa', amount: 30.0, categoryId: 'food', icon: 'Coffee' },
  { title: 'Canteen Thali', amount: 80.0, categoryId: 'food', icon: 'Utensils' },
  { title: 'Auto / Metro Fare', amount: 50.0, categoryId: 'transport', icon: 'Bus' },
  { title: 'Xerox & Printout', amount: 25.0, categoryId: 'education', icon: 'BookOpen' },
  { title: 'Hostel Night Maggi', amount: 45.0, categoryId: 'food', icon: 'Utensils' },
  { title: 'Campus Coffee', amount: 40.0, categoryId: 'food', icon: 'Coffee' },
  { title: 'Stationery', amount: 100.0, categoryId: 'education', icon: 'PenTool' },
  { title: 'Laundry', amount: 60.0, categoryId: 'utilities', icon: 'Shirt' },
  { title: 'Medical Store', amount: 150.0, categoryId: 'health', icon: 'Heart' },
  { title: 'Library Fine', amount: 20.0, categoryId: 'education', icon: 'BookOpen' },
];

// Helper to generate future dates relative to today
const getFutureDate = (daysAhead: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [];

export const INITIAL_PEER_DUES: PeerDue[] = [];
