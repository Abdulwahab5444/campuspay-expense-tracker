export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Online Wallet' | 'Bank Transfer';

export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'SGD' | 'AED';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  date: string; // ISO format YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  tags?: string[];
  isRecurring?: boolean;
  currency?: Currency;
  receiptImage?: string; // Base64 encoded image
  recurringRuleId?: string; // Link to recurring expense rule
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  color: string; // HEX or Tailwind color
  bgColor: string; // light background badge color
  borderColor: string;
  isCustom?: boolean;
}

export interface CategoryBudget {
  categoryId: string;
  amount: number;
}

export interface BudgetConfig {
  monthlyTotalBudget: number;
  categoryBudgets: Record<string, number>; // categoryId -> allocated amount
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  icon: string;
  color: string;
}

export interface BillParticipant {
  id: string;
  name: string;
  amount: number;
  isPaid: boolean;
}

export interface BillSplit {
  id: string;
  title: string;
  totalAmount: number;
  date: string;
  participants: BillParticipant[];
  notes?: string;
}

export interface BudgetAlert {
  id: string;
  type: 'safe' | 'warning' | 'critical' | 'exceeded';
  categoryId?: string;
  categoryName?: string;
  percentage: number;
  message: string;
  tip: string;
}

export type NavigationTab =
  | 'dashboard'
  | 'expenses'
  | 'budgets'
  | 'billsplitter'
  | 'savings'
  | 'subscriptions'
  | 'dues'
  | 'copilot'
  | 'recurring'
  | 'notifications'
  | 'analytics';

export type BillingCycle = 'monthly' | 'yearly' | 'semester' | 'quarterly';
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: BillingCycle;
  nextRenewalDate: string; // YYYY-MM-DD
  categoryId: string;
  paymentMethod: PaymentMethod;
  status: SubscriptionStatus;
  remindDaysBefore?: number;
  notes?: string;
  serviceUrl?: string;
}

export type PeerDueType = 'lent' | 'borrowed';

export interface PeerDue {
  id: string;
  type: PeerDueType; // 'lent' means they owe you; 'borrowed' means you owe them
  personName: string;
  upiId?: string;
  phoneNumber?: string;
  amount: number;
  reason: string;
  date: string;
  dueDate?: string;
  isSettled: boolean;
  settledDate?: string;
  notes?: string;
}

export interface GeminiSettings {
  apiKey: string;
  model: string;
}

export interface VoiceParsedExpense {
  title: string;
  amount: number;
  categoryId: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  confidence: number;
}

export interface RecurringExpenseRule {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  frequency: RecurrenceFrequency;
  startDate: string;
  endDate?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  currency?: Currency;
  isActive: boolean;
  lastGeneratedDate?: string;
}

export interface SpendingPrediction {
  predictedEndOfMonthBalance: number;
  dailyAverageSpend: number;
  projectedDailySpend: number;
  daysRemaining: number;
  confidence: 'high' | 'medium' | 'low';
  recommendations: string[];
}

export interface BudgetAlertNotification {
  id: string;
  type: 'budget_warning' | 'budget_exceeded' | 'subscription_due' | 'savings_goal' | 'recurring_expense';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export interface CurrencySettings {
  baseCurrency: Currency;
  autoConvert: boolean;
  exchangeRates: Record<Currency, number>; // Base currency to target
  lastUpdated: string;
}

export interface MonthlyComparison {
  month: string; // YYYY-MM
  totalSpent: number;
  categoryBreakdown: Record<string, number>;
  budgetCompliance: number; // percentage
  savingsRate: number;
}

export interface FinancialReportConfig {
  startDate: string;
  endDate: string;
  includeCharts: boolean;
  includeReceipts: boolean;
  format: 'pdf' | 'csv' | 'json';
}

export interface QuickPreset {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  icon: string;
  color: string;
  shortcut?: string; // Keyboard shortcut
}
