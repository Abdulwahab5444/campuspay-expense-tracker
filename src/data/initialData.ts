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

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    title: 'Campus Canteen Lunch & Coffee',
    amount: 140.0,
    categoryId: 'food',
    date: getRelativeDate(0),
    paymentMethod: 'UPI',
    notes: 'Sandwich + Cold Coffee with Alex',
    tags: ['Food', 'Campus'],
  },
  {
    id: 'exp-2',
    title: 'Monthly Student Bus & Metro Pass',
    amount: 350.0,
    categoryId: 'transport',
    date: getRelativeDate(1),
    paymentMethod: 'UPI',
    notes: 'Unlimited metro & city bus pass for the month',
    tags: ['Commute', 'Essential'],
  },
  {
    id: 'exp-3',
    title: 'Data Structures Textbook & Printing',
    amount: 480.0,
    categoryId: 'education',
    date: getRelativeDate(2),
    paymentMethod: 'UPI',
    notes: 'Reference book printout + lab manual binding',
    tags: ['Academics'],
  },
  {
    id: 'exp-4',
    title: 'Spotify Student Premium',
    amount: 59.0,
    categoryId: 'subs',
    date: getRelativeDate(4),
    paymentMethod: 'Card',
    notes: 'Monthly subscription auto-debit',
    tags: ['Music', 'Subscription'],
    isRecurring: true,
  },
  {
    id: 'exp-5',
    title: 'Friday Night Biryani & Movie with Friends',
    amount: 280.0,
    categoryId: 'entertainment',
    date: getRelativeDate(5),
    paymentMethod: 'UPI',
    notes: 'Split payment for Swiggy biryani and cold drinks',
    tags: ['Hangout', 'Weekend'],
  },
  {
    id: 'exp-6',
    title: 'Hostel Wi-Fi Contribution',
    amount: 200.0,
    categoryId: 'housing',
    date: getRelativeDate(7),
    paymentMethod: 'UPI',
    notes: 'Shared fiber internet bill with room 304',
    tags: ['Hostel', 'Bill'],
  },
  {
    id: 'exp-7',
    title: 'Lab Notebook & Stationery Set',
    amount: 160.0,
    categoryId: 'education',
    date: getRelativeDate(8),
    paymentMethod: 'Cash',
    notes: 'Physics lab register, pens, sticky notes',
    tags: ['Stationery'],
  },
  {
    id: 'exp-8',
    title: 'Campus Cafe Evening Snacks',
    amount: 40.0,
    categoryId: 'food',
    date: getRelativeDate(10),
    paymentMethod: 'UPI',
    notes: 'Samosa & Chai after lectures',
    tags: ['Snacks'],
  },
  {
    id: 'exp-9',
    title: 'College Fest Hoodie (Campus Sale)',
    amount: 550.0,
    categoryId: 'shopping',
    date: getRelativeDate(12),
    paymentMethod: 'Card',
    notes: '20% discount student merch sale',
    tags: ['Merch'],
  },
  {
    id: 'exp-10',
    title: 'Late Night Study Nescafe & Maggi',
    amount: 75.0,
    categoryId: 'food',
    date: getRelativeDate(14),
    paymentMethod: 'UPI',
    notes: 'Midterm preparation night study session',
    tags: ['LateNight'],
  },
  {
    id: 'exp-11',
    title: 'Auto to Railway Station',
    amount: 180.0,
    categoryId: 'transport',
    date: getRelativeDate(15),
    paymentMethod: 'UPI',
    notes: 'Weekend trip back home',
    tags: ['Travel'],
  },
  {
    id: 'exp-12',
    title: 'ChatGPT Plus Student Sub Share',
    amount: 199.0,
    categoryId: 'subs',
    date: getRelativeDate(18),
    paymentMethod: 'UPI',
    notes: 'AI research assistant split for coding assignments',
    tags: ['Tech', 'Productivity'],
    isRecurring: true,
  },
];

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

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal-1',
    title: 'Coding Laptop Upgrade',
    targetAmount: 45000,
    currentAmount: 28000,
    targetDate: '2026-12-15',
    category: 'Electronics',
    icon: 'Laptop',
    color: '#6366f1',
  },
  {
    id: 'goal-2',
    title: 'Semester Break Road Trip',
    targetAmount: 6000,
    currentAmount: 3800,
    targetDate: '2026-11-20',
    category: 'Travel',
    icon: 'Compass',
    color: '#10b981',
  },
  {
    id: 'goal-3',
    title: 'Emergency Student Buffer',
    targetAmount: 5000,
    currentAmount: 3500,
    targetDate: '2026-10-30',
    category: 'Safety Net',
    icon: 'ShieldCheck',
    color: '#f59e0b',
  },
];

export const INITIAL_BILL_SPLITS: BillSplit[] = [
  {
    id: 'split-1',
    title: 'Hostel Room Birthday Dinner',
    totalAmount: 960.0,
    date: getRelativeDate(2),
    notes: 'Split equally among 4 roomies',
    participants: [
      { id: 'p1', name: 'You', amount: 240.0, isPaid: true },
      { id: 'p2', name: 'Alex', amount: 240.0, isPaid: true },
      { id: 'p3', name: 'Rahul', amount: 240.0, isPaid: false },
      { id: 'p4', name: 'Sam', amount: 240.0, isPaid: true },
    ],
  },
];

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

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1',
    name: 'Spotify Premium Student',
    amount: 59.0,
    billingCycle: 'monthly',
    nextRenewalDate: getFutureDate(3),
    categoryId: 'subs',
    paymentMethod: 'UPI',
    status: 'active',
    remindDaysBefore: 2,
    notes: '50% off college student plan',
    serviceUrl: 'https://spotify.com/student',
  },
  {
    id: 'sub-2',
    name: 'Hostel Wi-Fi High Speed',
    amount: 399.0,
    billingCycle: 'monthly',
    nextRenewalDate: getFutureDate(6),
    categoryId: 'housing',
    paymentMethod: 'UPI',
    status: 'active',
    remindDaysBefore: 3,
    notes: '100 Mbps fiber split with wingmates',
  },
  {
    id: 'sub-3',
    name: 'Netflix 4-Way Shared Plan',
    amount: 149.0,
    billingCycle: 'monthly',
    nextRenewalDate: getFutureDate(14),
    categoryId: 'subs',
    paymentMethod: 'UPI',
    status: 'active',
    remindDaysBefore: 3,
    notes: 'Transferred to Priya via UPI',
  },
  {
    id: 'sub-4',
    name: 'College Campus Gym',
    amount: 600.0,
    billingCycle: 'semester',
    nextRenewalDate: getFutureDate(28),
    categoryId: 'entertainment',
    paymentMethod: 'UPI',
    status: 'active',
    remindDaysBefore: 5,
    notes: 'Student sports complex membership',
  },
  {
    id: 'sub-5',
    name: 'Notion Plus & AI (Free Student Pack)',
    amount: 0.0,
    billingCycle: 'yearly',
    nextRenewalDate: getFutureDate(180),
    categoryId: 'subs',
    paymentMethod: 'Online Wallet',
    status: 'active',
    remindDaysBefore: 7,
    notes: 'Activated with .edu student email',
  },
];

export const INITIAL_PEER_DUES: PeerDue[] = [
  {
    id: 'due-1',
    type: 'lent',
    personName: 'Rahul Sharma',
    upiId: 'rahul.s@oksbi',
    phoneNumber: '9876543210',
    amount: 180.0,
    reason: 'Canteen Special Thali & Cold Drinks',
    date: getRelativeDate(2),
    dueDate: getFutureDate(2),
    isSettled: false,
    notes: 'Promised to return after pocket money arrives',
  },
  {
    id: 'due-2',
    type: 'lent',
    personName: 'Alex Chen',
    upiId: 'alexchen@icici',
    phoneNumber: '9812345678',
    amount: 350.0,
    reason: 'Lab Record Book & Drawing Sheets',
    date: getRelativeDate(5),
    dueDate: getFutureDate(1),
    isSettled: false,
    notes: 'Stationery shop bill',
  },
  {
    id: 'due-3',
    type: 'borrowed',
    personName: 'Priya Patel',
    upiId: 'priyapatel@paytm',
    phoneNumber: '9823456789',
    amount: 120.0,
    reason: 'Late Night Swiggy Biryani Share',
    date: getRelativeDate(1),
    dueDate: getFutureDate(4),
    isSettled: false,
    notes: 'Need to pay Priya back by Friday',
  },
  {
    id: 'due-4',
    type: 'lent',
    personName: 'Kunal Verma',
    upiId: 'kunalv@ybl',
    phoneNumber: '9834567890',
    amount: 250.0,
    reason: 'Movie Ticket (Interstellar Re-release)',
    date: getRelativeDate(10),
    isSettled: true,
    settledDate: getRelativeDate(3),
    notes: 'Paid via GPay QR scan',
  },
];
