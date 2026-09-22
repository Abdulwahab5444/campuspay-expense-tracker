import React, { useState, useMemo } from 'react';
import {
  Tv,
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Clock,
  Zap,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  X,
  CreditCard,
  DollarSign,
} from 'lucide-react';
import { Subscription, Category, PaymentMethod, BillingCycle, SubscriptionStatus } from '../types/expense';

interface SubscriptionsTrackerProps {
  subscriptions: Subscription[];
  categories: Category[];
  onSaveSubscription: (sub: Subscription) => void;
  onDeleteSubscription: (id: string) => void;
  onLogAsExpense: (title: string, amount: number, categoryId: string, paymentMethod: PaymentMethod) => void;
}

export const SubscriptionsTracker: React.FC<SubscriptionsTrackerProps> = ({
  subscriptions,
  categories,
  onSaveSubscription,
  onDeleteSubscription,
  onLogAsExpense,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'cancelled'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [justLoggedId, setJustLoggedId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [nextRenewalDate, setNextRenewalDate] = useState('');
  const [categoryId, setCategoryId] = useState('subs');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [remindDaysBefore, setRemindDaysBefore] = useState(3);
  const [notes, setNotes] = useState('');
  const [serviceUrl, setServiceUrl] = useState('');

  // Category map
  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  // Days remaining helper
  const getDaysRemaining = (dateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const renewal = new Date(dateStr);
    renewal.setHours(0, 0, 0, 0);
    const diffTime = renewal.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Monthly drain calculations
  const { monthlyDrain, activeCount, upcomingCount, urgentRenewals } = useMemo(() => {
    let drain = 0;
    let active = 0;
    let upcoming = 0;
    const urgent: Subscription[] = [];

    subscriptions.forEach((sub) => {
      if (sub.status === 'active') {
        active++;
        let monthlyEquiv = sub.amount;
        if (sub.billingCycle === 'yearly') monthlyEquiv = sub.amount / 12;
        if (sub.billingCycle === 'semester') monthlyEquiv = sub.amount / 6;
        if (sub.billingCycle === 'quarterly') monthlyEquiv = sub.amount / 3;
        drain += monthlyEquiv;

        const days = getDaysRemaining(sub.nextRenewalDate);
        if (days >= 0 && days <= (sub.remindDaysBefore || 3)) {
          upcoming++;
          urgent.push(sub);
        }
      }
    });

    return {
      monthlyDrain: Math.round(drain),
      activeCount: active,
      upcomingCount: upcoming,
      urgentRenewals: urgent,
    };
  }, [subscriptions]);

  const filteredSubscriptions = subscriptions.filter((sub) => {
    if (filter === 'all') return true;
    return sub.status === filter;
  });

  const handleOpenAddModal = () => {
    setEditingSub(null);
    setName('');
    setAmount('');
    setBillingCycle('monthly');
    setNextRenewalDate(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
    setCategoryId(categories.find((c) => c.id === 'subs')?.id || categories[0]?.id || 'misc');
    setPaymentMethod('UPI');
    setStatus('active');
    setRemindDaysBefore(3);
    setNotes('');
    setServiceUrl('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (sub: Subscription) => {
    setEditingSub(sub);
    setName(sub.name);
    setAmount(sub.amount.toString());
    setBillingCycle(sub.billingCycle);
    setNextRenewalDate(sub.nextRenewalDate);
    setCategoryId(sub.categoryId);
    setPaymentMethod(sub.paymentMethod);
    setStatus(sub.status);
    setRemindDaysBefore(sub.remindDaysBefore || 3);
    setNotes(sub.notes || '');
    setServiceUrl(sub.serviceUrl || '');
    setIsModalOpen(true);
  };

  const handleToggleStatus = (sub: Subscription) => {
    const nextStatus: SubscriptionStatus = sub.status === 'active' ? 'paused' : 'active';
    onSaveSubscription({ ...sub, status: nextStatus });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!name.trim() || isNaN(numAmount) || numAmount < 0) return;

    const newSub: Subscription = {
      id: editingSub ? editingSub.id : `sub-${Date.now()}`,
      name: name.trim(),
      amount: numAmount,
      billingCycle,
      nextRenewalDate,
      categoryId,
      paymentMethod,
      status,
      remindDaysBefore,
      notes: notes.trim() || undefined,
      serviceUrl: serviceUrl.trim() || undefined,
    };

    onSaveSubscription(newSub);
    setIsModalOpen(false);
  };

  const handleLogExpenseClick = (sub: Subscription) => {
    onLogAsExpense(
      `Subscription: ${sub.name}`,
      sub.amount,
      sub.categoryId,
      sub.paymentMethod
    );
    setJustLoggedId(sub.id);
    setTimeout(() => setJustLoggedId(null), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-pink-100 dark:bg-pink-950/70 text-pink-700 dark:text-pink-300 text-xs font-bold mb-2">
            <Tv className="w-3.5 h-3.5" />
            <span>Recurring Bill Intelligence</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Student Subscriptions & Dues
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track streaming, Wi-Fi, gym, and recurring student fees before they quietly drain your allowance.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-pink-500/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Subscription</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Monthly Commit */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Monthly Fixed Drain
            </span>
            <div className="p-2 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400">
              <Tv className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              ₹{monthlyDrain.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400 ml-1">/ month</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Normalized recurring commitment across all cycles
            </p>
          </div>
        </div>

        {/* Active Plans */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Subscriptions
            </span>
            <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {activeCount}
              <span className="text-xs font-normal text-slate-400 ml-1">
                of {subscriptions.length} total
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {subscriptions.length - activeCount} paused or cancelled
            </p>
          </div>
        </div>

        {/* Urgent Renewals */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Renewals Due Soon
            </span>
            <div
              className={`p-2 rounded-xl ${
                upcomingCount > 0
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 animate-pulse'
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {upcomingCount}
              <span className="text-xs font-normal text-slate-400 ml-1">within 3–7 days</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {upcomingCount > 0 ? 'Review or pause unwanted renewals' : 'All renewals clear for this week'}
            </p>
          </div>
        </div>
      </div>

      {/* Urgent Renewals Alert Banner */}
      {urgentRenewals.length > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300 dark:border-amber-800/80 flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1 text-xs">
            <span className="font-bold text-amber-900 dark:text-amber-200">
              Action Needed: {urgentRenewals.length} subscription{urgentRenewals.length > 1 ? 's' : ''} renewing soon!
            </span>
            <p className="text-amber-700 dark:text-amber-300/90 mt-0.5">
              {urgentRenewals.map((u) => `${u.name} (₹${u.amount})`).join(', ')} will renew in the next few days. Log them now or cancel if no longer used.
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(['all', 'active', 'paused', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
              filter === tab
                ? 'bg-pink-600 text-white shadow-sm shadow-pink-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab} {tab === 'all' ? `(${subscriptions.length})` : ''}
          </button>
        ))}
      </div>

      {/* Subscriptions Grid */}
      {filteredSubscriptions.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
          <Tv className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Subscriptions Found</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {filter !== 'all'
              ? `You have no subscriptions marked as ${filter}.`
              : 'Add your college subscriptions like Spotify Student, Hostel Wi-Fi, Gym or Netflix to stay ahead of renewals.'}
          </p>
          {filter === 'all' && (
            <button
              onClick={handleOpenAddModal}
              className="mt-4 px-4 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold hover:bg-pink-700 transition-colors"
            >
              Add First Subscription
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubscriptions.map((sub) => {
            const days = getDaysRemaining(sub.nextRenewalDate);
            const isUrgent = days >= 0 && days <= (sub.remindDaysBefore || 3) && sub.status === 'active';
            const isOverdue = days < 0 && sub.status === 'active';
            const cat = categoryMap.get(sub.categoryId);

            return (
              <div
                key={sub.id}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-800 border transition-all duration-200 flex flex-col justify-between ${
                  isUrgent
                    ? 'border-amber-400 dark:border-amber-600/80 shadow-md shadow-amber-500/10'
                    : isOverdue
                    ? 'border-rose-400 dark:border-rose-600/80 shadow-md shadow-rose-500/10'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 shadow-xs'
                }`}
              >
                <div>
                  {/* Top Bar: Category & Status */}
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        cat ? `${cat.bgColor} ${cat.borderColor}` : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {cat?.name || 'Subscription'}
                    </span>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleToggleStatus(sub)}
                        title={sub.status === 'active' ? 'Click to Pause' : 'Click to Activate'}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors flex items-center space-x-1 ${
                          sub.status === 'active'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                            : sub.status === 'paused'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                        }`}
                      >
                        {sub.status === 'active' ? (
                          <>
                            <PlayCircle className="w-2.5 h-2.5" />
                            <span>Active</span>
                          </>
                        ) : sub.status === 'paused' ? (
                          <>
                            <PauseCircle className="w-2.5 h-2.5" />
                            <span>Paused</span>
                          </>
                        ) : (
                          <span>Cancelled</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Title & Amount */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                        {sub.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 capitalize mt-0.5">
                        Billed {sub.billingCycle} • via {sub.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-slate-900 dark:text-white">
                        {sub.amount === 0 ? 'Free' : `₹${sub.amount.toFixed(0)}`}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        /{sub.billingCycle === 'monthly' ? 'mo' : sub.billingCycle}
                      </span>
                    </div>
                  </div>

                  {/* Renewal countdown badge */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Next Renewal:</span>
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {new Date(sub.nextRenewalDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Status:</span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                          isOverdue
                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                            : isUrgent
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isOverdue
                          ? `Overdue by ${Math.abs(days)}d`
                          : days === 0
                          ? 'Due Today!'
                          : days === 1
                          ? 'Due Tomorrow!'
                          : `In ${days} days`}
                      </span>
                    </div>

                    {sub.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl italic">
                        "{sub.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEditModal(sub)}
                      title="Edit Subscription"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete subscription "${sub.name}"?`)) {
                          onDeleteSubscription(sub.id);
                        }
                      }}
                      title="Delete Subscription"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {sub.serviceUrl && (
                      <a
                        href={sub.serviceUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Service Portal"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => handleLogExpenseClick(sub)}
                    disabled={sub.amount === 0 || justLoggedId === sub.id}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      justLoggedId === sub.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-pink-50 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 hover:bg-pink-100 dark:hover:bg-pink-900/60'
                    }`}
                  >
                    {justLoggedId === sub.id ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Logged!</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        <span>Log to Expenses</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Subscription Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md overflow-hidden animate-scaleUp">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {editingSub ? 'Edit Subscription' : 'Add Recurring Subscription'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track recurring software, hostel, or streaming dues
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Spotify Student, Hostel Wi-Fi, Gym"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              {/* Amount & Cycle */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    placeholder="59"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Billing Cycle *
                  </label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="semester">Semester (6 Mos)</option>
                    <option value="quarterly">Quarterly (3 Mos)</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              {/* Next Renewal Date & Remind Days */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Next Renewal *
                  </label>
                  <input
                    type="date"
                    required
                    value={nextRenewalDate}
                    onChange={(e) => setNextRenewalDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Alert Before (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="14"
                    value={remindDaysBefore}
                    onChange={(e) => setRemindDaysBefore(parseInt(e.target.value) || 3)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Category & Payment Method */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Online Wallet">Online Wallet</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['active', 'paused', 'cancelled'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`py-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                        status === s
                          ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Split with Priya & Alex, use student discount"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              {/* Portal URL */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Manage Link / URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://spotify.com/account"
                  value={serviceUrl}
                  onChange={(e) => setServiceUrl(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-pink-500/20 active:scale-95 transition-all"
                >
                  {editingSub ? 'Save Changes' : 'Add Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
