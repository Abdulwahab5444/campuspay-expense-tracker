import React, { useState } from 'react';
import {
  Wallet,
  Calendar,
  Zap,
  TrendingUp,
  AlertCircle,
  Plus,
  ArrowRight,
  Utensils,
  Bus,
  BookOpen,
  Tv,
  Gamepad2,
  ShoppingBag,
  Home,
  MoreHorizontal,
  Coffee,
  Heart,
  HeartPulse,
  Sparkles,
  Mic,
  Repeat,
  HandCoins,
  X,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Expense, Category, NavigationTab, Subscription, PeerDue, QuickPreset } from '../types/expense';
import { AnalyticsSummary } from '../utils/analytics';
import { AiAdvisor } from './AiAdvisor';

interface DashboardProps {
  analytics: AnalyticsSummary;
  expenses: Expense[];
  categories: Category[];
  subscriptions?: Subscription[];
  peerDues?: PeerDue[];
  quickPresets: QuickPreset[];
  setActiveTab: (tab: NavigationTab) => void;
  onOpenAddExpense: () => void;
  onOpenVoiceModal?: () => void;
  onQuickPreset: (preset: { title: string; amount: number; categoryId: string }) => void;
  onAddQuickPreset: (preset: Omit<QuickPreset, 'id'>) => void;
  onDeleteQuickPreset: (id: string) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Utensils: <Utensils className="w-4 h-4" />,
  Bus: <Bus className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  Tv: <Tv className="w-4 h-4" />,
  Gamepad2: <Gamepad2 className="w-4 h-4" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4" />,
  Home: <Home className="w-4 h-4" />,
  Coffee: <Coffee className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  MoreHorizontal: <MoreHorizontal className="w-4 h-4" />,
};

export const Dashboard: React.FC<DashboardProps> = ({
  analytics,
  expenses,
  categories,
  subscriptions = [],
  peerDues = [],
  quickPresets,
  setActiveTab,
  onOpenAddExpense,
  onOpenVoiceModal,
  onQuickPreset,
  onAddQuickPreset,
  onDeleteQuickPreset,
}) => {
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [presetTitle, setPresetTitle] = useState('');
  const [presetAmount, setPresetAmount] = useState('');
  const [presetCategoryId, setPresetCategoryId] = useState(categories[0]?.id || 'food');

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(presetAmount);
    if (!presetTitle.trim() || isNaN(num) || num <= 0) return;

    const cat = categories.find((c) => c.id === presetCategoryId);
    onAddQuickPreset({
      title: presetTitle.trim(),
      amount: Number(num.toFixed(2)),
      categoryId: presetCategoryId,
      icon: cat?.iconName || 'Zap',
      color: cat?.color || '#6366f1',
    });

    setPresetTitle('');
    setPresetAmount('');
    setIsPresetModalOpen(false);
  };
  const categoryMap = new Map<string, Category>();
  categories.forEach((c) => categoryMap.set(c.id, c));

  // Prepare data for Pie Chart
  const pieChartData = analytics.categorySummaries
    .filter((c) => c.spent > 0)
    .map((c) => ({
      name: c.category.name,
      value: c.spent,
      color: c.category.color,
    }));

  // Prepare data for Daily Bar Chart (last 7 days)
  const last7Days: { dateStr: string; label: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });

    const dayTotal = expenses
      .filter((e) => e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);

    last7Days.push({
      dateStr,
      label,
      amount: Number(dayTotal.toFixed(0)),
    });
  }

  // Recent 5 expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const activeSubs = subscriptions.filter((s) => s.status === 'active');
  const activeSubsMonthlyCost = activeSubs.reduce((sum, s) => {
    if (s.billingCycle === 'yearly') return sum + s.amount / 12;
    if (s.billingCycle === 'quarterly') return sum + s.amount / 3;
    if (s.billingCycle === 'semester') return sum + s.amount / 6;
    return sum + s.amount;
  }, 0);

  const duesOwedToMe = peerDues
    .filter((d) => d.type === 'lent' && !d.isSettled)
    .reduce((sum, d) => sum + d.amount, 0);

  const duesIOwe = peerDues
    .filter((d) => d.type === 'borrowed' && !d.isSettled)
    .reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="space-y-6">
      
      {/* Quick Student Presets & Voice Bar */}
      <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 dark:from-indigo-900/20 dark:via-purple-900/20 dark:to-pink-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Quick Presets & Voice</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenVoiceModal && (
              <button
                onClick={onOpenVoiceModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all hover:scale-105 active:scale-95"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Voice / Quick Text</span>
              </button>
            )}
            {quickPresets.map((preset) => (
              <div
                key={preset.id}
                className="inline-flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => onQuickPreset(preset)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Plus className="w-3 h-3 text-indigo-500" />
                  <span>{preset.title}</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">₹{preset.amount.toFixed(0)}</span>
                </button>
                <button
                  onClick={() => onDeleteQuickPreset(preset.id)}
                  title="Remove preset"
                  className="px-1.5 py-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                setPresetCategoryId(categories[0]?.id || 'food');
                setIsPresetModalOpen(true);
              }}
              className="flex items-center space-x-1 px-3 py-1.5 bg-white/80 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-slate-700 border border-dashed border-indigo-300 dark:border-indigo-700 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-300 transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>Create Preset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Prompt to set monthly budget when starting fresh */}
      {analytics.totalBudget <= 0 && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
              Set Your Monthly Student Budget
            </h4>
            <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-0.5">
              Configure your monthly pocket allowance and category limits to track daily safe spend and health score.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('budgets')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shrink-0 self-start sm:self-auto"
          >
            Set Budget Now
          </button>
        </div>
      )}

      {/* Campus Smart Hub 3-Card Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Gemini Copilot Card */}
        <div
          onClick={() => setActiveTab('copilot')}
          className="cursor-pointer p-4 rounded-2xl bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-transparent dark:from-purple-950/40 dark:via-slate-800 dark:to-slate-800/60 border border-purple-200/80 dark:border-purple-800/60 hover:border-purple-400 transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-purple-600 text-white shadow-xs group-hover:scale-110 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                AI Copilot
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-purple-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <p className="mt-2 text-sm font-extrabold text-slate-800 dark:text-white">
            Ask Gemini Advisor
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Spending audits, receipt vision & campus budget hacks
          </p>
        </div>

        {/* Subscriptions Card */}
        <div
          onClick={() => setActiveTab('subscriptions')}
          className="cursor-pointer p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-transparent dark:from-indigo-950/40 dark:via-slate-800 dark:to-slate-800/60 border border-indigo-200/80 dark:border-indigo-800/60 hover:border-indigo-400 transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs group-hover:scale-110 transition-transform">
                <Repeat className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Subscriptions ({activeSubs.length})
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-indigo-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <p className="mt-2 text-sm font-extrabold text-slate-800 dark:text-white">
            ₹{activeSubsMonthlyCost.toFixed(0)}/mo Recurring
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Spotify, WiFi, Netflix & student trials manager
          </p>
        </div>

        {/* Khata Ledger Card */}
        <div
          onClick={() => setActiveTab('dues')}
          className="cursor-pointer p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-950/40 dark:via-slate-800 dark:to-slate-800/60 border border-emerald-200/80 dark:border-emerald-800/60 hover:border-emerald-400 transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs group-hover:scale-110 transition-transform">
                <HandCoins className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Friend Ledger (Khata)
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <div className="mt-2 flex items-center space-x-2 text-sm font-extrabold text-slate-800 dark:text-white">
            <span className="text-emerald-600 dark:text-emerald-400">+₹{duesOwedToMe.toFixed(0)}</span>
            <span className="text-slate-400 text-xs font-normal">owed to you</span>
            {duesIOwe > 0 && (
              <>
                <span className="text-slate-300">/</span>
                <span className="text-rose-500 dark:text-rose-400">-₹{duesIOwe.toFixed(0)}</span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            1-click WhatsApp reminders & UPI settlement QR
          </p>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Spent */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Spent This Month</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              ₹{analytics.currentMonthSpent.toFixed(0)}
            </h3>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Budget: ₹{analytics.totalBudget.toFixed(0)}</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">{analytics.percentSpent}%</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  analytics.percentSpent > 100
                    ? 'bg-rose-500'
                    : analytics.percentSpent > 80
                    ? 'bg-amber-500'
                    : 'bg-indigo-600'
                }`}
                style={{ width: `${Math.min(analytics.percentSpent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Remaining Budget */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Remaining Budget</span>
            <div className={`p-2 rounded-xl ${
              analytics.remainingBudget > 500
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
            }`}>
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              ₹{analytics.remainingBudget.toFixed(0)}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span>{analytics.daysRemaining} days left in month</span>
            </p>
          </div>
        </div>

        {/* Card 3: Daily Safe Allowance */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Daily Safe Pace</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">
              ₹{analytics.dailySafeAllowance.toFixed(0)} <span className="text-xs font-medium text-slate-500">/ day</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Safe budget pace for remaining month
            </p>
          </div>
        </div>

        {/* Card 4: Financial Health Score */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Health Score</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <HeartPulse className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {analytics.healthScore} <span className="text-xs font-normal text-slate-400">/ 100</span>
              </h3>
              <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mt-1 ${
                analytics.healthScore >= 80
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : analytics.healthScore >= 60
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              }`}>
                {analytics.healthScore >= 80 ? 'Excellent' : analytics.healthScore >= 60 ? 'Fair' : 'Needs Care'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Student Financial Coach & Predictive Insights */}
      <AiAdvisor
        analytics={analytics}
        expenses={expenses}
        categories={categories}
        onNavigateToSavings={() => setActiveTab('savings')}
        onNavigateToBudgets={() => setActiveTab('budgets')}
      />

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Donut Chart - Category Spending */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Category Distribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Where your money went this month</p>
            </div>
            <button
              onClick={() => setActiveTab('budgets')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              View Budgets <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {pieChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`₹${val.toFixed(0)}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    iconType="circle"
                    formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-300">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
              <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
              <span>No expenses recorded for this month yet.</span>
            </div>
          )}
        </div>

        {/* Chart 2: Bar Chart - Daily Spending Trend */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Last 7 Days Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily student spending pattern</p>
            </div>
            <button
              onClick={() => setActiveTab('expenses')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              All Expenses <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Days} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(val: number) => [`₹${val.toFixed(0)}`, 'Total Spent']}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Expenses List */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Recent Transactions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your latest recorded expenses</p>
          </div>
          <button
            onClick={() => setActiveTab('expenses')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {recentExpenses.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {recentExpenses.map((exp) => {
              const cat = categoryMap.get(exp.categoryId);
              const iconNode = cat && ICON_MAP[cat.iconName] ? ICON_MAP[cat.iconName] : <Utensils className="w-4 h-4" />;
              return (
                <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className={`p-2.5 rounded-xl ${cat?.bgColor || 'bg-slate-100 text-slate-700'} shrink-0`}>
                      {iconNode}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {exp.title}
                      </h4>
                      <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>{exp.date}</span>
                        <span>•</span>
                        <span className="font-medium">{exp.paymentMethod}</span>
                        {exp.notes && (
                          <>
                            <span>•</span>
                            <span className="truncate italic max-w-[150px]">{exp.notes}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      -₹{exp.amount.toFixed(0)}
                    </span>
                    <p className="text-[11px] font-medium text-slate-400">
                      {cat?.name || 'General'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No transactions recorded yet. Log your first expense to see live charts and insights!
            </p>
            <button
              onClick={onOpenAddExpense}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Expense</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Quick Preset Modal */}
      {isPresetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Create Quick Preset</h3>
              <button onClick={() => setIsPresetModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePreset} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Preset Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Canteen Lunch, Bus Fare"
                  value={presetTitle}
                  onChange={(e) => setPresetTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Default Amount (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="50"
                  value={presetAmount}
                  onChange={(e) => setPresetAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Category *
                </label>
                <select
                  value={presetCategoryId}
                  onChange={(e) => setPresetCategoryId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPresetModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                >
                  Save Preset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
