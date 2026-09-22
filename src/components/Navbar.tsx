import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  PieChart,
  Users,
  Target,
  PlusCircle,
  Bell,
  Sun,
  Moon,
  Download,
  GraduationCap,
  Repeat,
  HandCoins,
  Sparkles,
  Mic,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import { NavigationTab, BudgetAlert } from '../types/expense';

interface NavbarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onOpenAddExpense: () => void;
  onOpenVoiceModal: () => void;
  onOpenExportModal: () => void;
  alerts: BudgetAlert[];
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  unreadNotificationCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddExpense,
  onOpenVoiceModal,
  onOpenExportModal,
  alerts,
  darkMode,
  setDarkMode,
  unreadNotificationCount = 0,
}) => {
  const criticalAlertCount = alerts.filter((a) => a.type === 'critical' || a.type === 'exceeded').length;

  const navItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'expenses', label: 'Expenses', icon: <Receipt className="w-4 h-4" /> },
    { id: 'budgets', label: 'Budgets', icon: <PieChart className="w-4 h-4" /> },
    { id: 'subscriptions', label: 'Subscriptions', icon: <Repeat className="w-4 h-4" /> },
    { id: 'recurring', label: 'Recurring', icon: <Calendar className="w-4 h-4" /> },
    { id: 'dues', label: 'Friend Ledger', icon: <HandCoins className="w-4 h-4" /> },
    { id: 'billsplitter', label: 'Split Bill', icon: <Users className="w-4 h-4" /> },
    { id: 'savings', label: 'Savings', icon: <Target className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'copilot', label: 'AI Copilot', icon: <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Student Tag */}
          <div className="flex items-center space-x-3 cursor-pointer shrink-0" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  CampusPay
                </span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hidden sm:inline">
                  Student Edition
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden xl:block">Smart Daily Expense & Budget Tracker</p>
            </div>
          </div>

          {/* Nav Tabs - Desktop */}
          <nav className="hidden md:flex items-center space-x-1 overflow-x-auto py-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all shrink-0 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 shadow-sm border border-indigo-100 dark:border-indigo-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            
            {/* Quick Voice Log Button */}
            <button
              onClick={onOpenVoiceModal}
              title="Voice Expense Logging (Hinglish/English)"
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-semibold text-xs sm:text-sm border border-purple-200/70 dark:border-purple-800/80 transition-all active:scale-95 shadow-xs"
            >
              <Mic className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span className="hidden lg:inline">Voice Log</span>
            </button>

            {/* Quick Add Expense Button */}
            <button
              onClick={onOpenAddExpense}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Add Expense</span>
            </button>

            {/* Alert Indicator Bell */}
            <button
              onClick={() => setActiveTab('notifications')}
              title={unreadNotificationCount > 0 ? `${unreadNotificationCount} unread notifications` : 'Notifications'}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
              )}
            </button>

            {/* Export / Reset Modal Button */}
            <button
              onClick={onOpenExportModal}
              title="Export or Manage Data"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-5 h-5" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle Theme"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar - Smooth Horizontal Scroll */}
      <div className="md:hidden flex items-center space-x-1.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 overflow-x-auto scrollbar-none">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-1.5 shrink-0 py-1.5 px-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

