import React, { useState, useMemo } from 'react';
import {
  HandCoins,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Edit2,
  QrCode,
  Share2,
  X,
  AlertCircle,
  Users,
  Search,
  Check,
  Smartphone,
} from 'lucide-react';
import { PeerDue, PeerDueType, PaymentMethod } from '../types/expense';
import { UpiQrModal } from './UpiQrModal';

interface DuesLedgerProps {
  dues: PeerDue[];
  onSaveDue: (due: PeerDue) => void;
  onDeleteDue: (id: string) => void;
  onLogAsExpense: (title: string, amount: number, notes: string) => void;
}

export const DuesLedger: React.FC<DuesLedgerProps> = ({
  dues,
  onSaveDue,
  onDeleteDue,
  onLogAsExpense,
}) => {
  const [filter, setFilter] = useState<'all' | 'lent' | 'borrowed' | 'settled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDue, setEditingDue] = useState<PeerDue | null>(null);

  // Active UPI QR Modal
  const [activeQrDue, setActiveQrDue] = useState<PeerDue | null>(null);

  // Form states
  const [type, setType] = useState<PeerDueType>('lent');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [upiId, setUpiId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  // Financial Calculations
  const { totalLent, totalBorrowed, netBalance, unsettledCount } = useMemo(() => {
    let lent = 0;
    let borrowed = 0;
    let count = 0;

    dues.forEach((d) => {
      if (!d.isSettled) {
        count++;
        if (d.type === 'lent') lent += d.amount;
        if (d.type === 'borrowed') borrowed += d.amount;
      }
    });

    return {
      totalLent: Math.round(lent),
      totalBorrowed: Math.round(borrowed),
      netBalance: Math.round(lent - borrowed),
      unsettledCount: count,
    };
  }, [dues]);

  // Filtered List
  const filteredDues = dues.filter((due) => {
    const matchesSearch =
      due.personName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      due.reason.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'all') return true;
    if (filter === 'settled') return due.isSettled;
    if (filter === 'lent') return !due.isSettled && due.type === 'lent';
    if (filter === 'borrowed') return !due.isSettled && due.type === 'borrowed';
    return true;
  });

  const handleOpenAddModal = (initialType: PeerDueType = 'lent') => {
    setEditingDue(null);
    setType(initialType);
    setPersonName('');
    setAmount('');
    setReason('');
    setUpiId('');
    setPhoneNumber('');
    setDate(new Date().toISOString().split('T')[0]);
    const d = new Date();
    d.setDate(d.getDate() + 3);
    setDueDate(d.toISOString().split('T')[0]);
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (due: PeerDue) => {
    setEditingDue(due);
    setType(due.type);
    setPersonName(due.personName);
    setAmount(due.amount.toString());
    setReason(due.reason);
    setUpiId(due.upiId || '');
    setPhoneNumber(due.phoneNumber || '');
    setDate(due.date);
    setDueDate(due.dueDate || '');
    setNotes(due.notes || '');
    setIsModalOpen(true);
  };

  const handleToggleSettle = (due: PeerDue) => {
    const updated: PeerDue = {
      ...due,
      isSettled: !due.isSettled,
      settledDate: !due.isSettled ? new Date().toISOString().split('T')[0] : undefined,
    };
    onSaveDue(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!personName.trim() || !reason.trim() || isNaN(numAmount) || numAmount <= 0) return;

    const dueToSave: PeerDue = {
      id: editingDue ? editingDue.id : `due-${Date.now()}`,
      type,
      personName: personName.trim(),
      amount: Number(numAmount.toFixed(2)),
      reason: reason.trim(),
      upiId: upiId.trim() || undefined,
      phoneNumber: phoneNumber.trim() || undefined,
      date,
      dueDate: dueDate || undefined,
      isSettled: editingDue ? editingDue.isSettled : false,
      settledDate: editingDue ? editingDue.settledDate : undefined,
      notes: notes.trim() || undefined,
    };

    onSaveDue(dueToSave);
    setIsModalOpen(false);
  };

  const handleSendWhatsAppReminder = (due: PeerDue) => {
    const defaultUpi = localStorage.getItem('campuspay_upi_id') || 'student@okhdfcbank';
    const cleanPhone = due.phoneNumber ? due.phoneNumber.replace(/\D/g, '') : '';
    const phonePrefix = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    let message = '';
    if (due.type === 'lent') {
      message = `Hey ${due.personName}! 👋 Just a quick friendly reminder from CampusPay regarding *₹${due.amount}* for *${due.reason}*.\n\n📲 You can UPI me here: ${defaultUpi}\n\nThanks!`;
    } else {
      message = `Hey ${due.personName}! 👋 Reminder to myself that I owe you *₹${due.amount}* for *${due.reason}*. Please send your UPI ID so I can settle it!`;
    }

    const waUrl = phonePrefix
      ? `https://wa.me/${phonePrefix}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-2">
            <HandCoins className="w-3.5 h-3.5" />
            <span>Campus Khata & Dues Ledger</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            "Who Owes Me" Friend Ledger
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track canteen snacks, printouts, and hostel loans without awkward follow-ups.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenAddModal('lent')}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>I Lent Money</span>
          </button>
          <button
            onClick={() => handleOpenAddModal('borrowed')}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-500/20 active:scale-95 transition-all"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>I Borrowed</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* You'll Get (Lent) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              You Will Receive (Lent)
            </span>
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              +₹{totalLent.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Money friends owe you for shared snacks & bills
            </p>
          </div>
        </div>

        {/* You Owe (Borrowed) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              You Owe Others
            </span>
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
              -₹{totalBorrowed.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Pending dues you need to settle with friends
            </p>
          </div>
        </div>

        {/* Net Standing */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Net Friend Balance
            </span>
            <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <HandCoins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div
              className={`text-2xl font-black ${
                netBalance >= 0
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {netBalance >= 0 ? `+₹${netBalance.toLocaleString()}` : `-₹${Math.abs(netBalance).toLocaleString()}`}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {netBalance >= 0 ? 'You are net positive with peers' : 'You currently owe more than you are owed'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          {(['all', 'lent', 'borrowed', 'settled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                filter === tab
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab === 'all'
                ? `All (${dues.length})`
                : tab === 'lent'
                ? 'Who Owes Me'
                : tab === 'borrowed'
                ? 'I Owe'
                : 'Settled'}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search friend or reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Dues Cards Grid */}
      {filteredDues.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
          <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Friend Dues Found</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {filter === 'settled'
              ? 'No settled peer debts yet.'
              : 'Add informal friend loans or borrowed amounts to keep peer accounts clean and clear.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDues.map((due) => {
            const isLent = due.type === 'lent';

            return (
              <div
                key={due.id}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-800 border transition-all duration-200 flex flex-col justify-between ${
                  due.isSettled
                    ? 'opacity-65 border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-850/40'
                    : isLent
                    ? 'border-emerald-200 dark:border-emerald-800/80 shadow-xs'
                    : 'border-rose-200 dark:border-rose-800/80 shadow-xs'
                }`}
              >
                <div>
                  {/* Top Bar: Type Pill & Settle Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
                        isLent
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {isLent ? (
                        <>
                          <ArrowUpRight className="w-3 h-3" />
                          <span>They Owe You</span>
                        </>
                      ) : (
                        <>
                          <ArrowDownLeft className="w-3 h-3" />
                          <span>You Owe Them</span>
                        </>
                      )}
                    </span>

                    <button
                      onClick={() => handleToggleSettle(due)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all flex items-center space-x-1 ${
                        due.isSettled
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 text-slate-500 hover:border-emerald-500 hover:text-emerald-600'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5" />
                      <span>{due.isSettled ? 'Settled' : 'Mark Settle'}</span>
                    </button>
                  </div>

                  {/* Friend Name & Amount */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm text-white shadow-xs ${
                          isLent
                            ? 'bg-gradient-to-tr from-emerald-500 to-teal-500'
                            : 'bg-gradient-to-tr from-rose-500 to-orange-500'
                        }`}
                      >
                        {due.personName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                          {due.personName}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {due.reason}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className={`text-lg font-black ${
                          due.isSettled
                            ? 'text-slate-400 line-through'
                            : isLent
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        ₹{due.amount.toFixed(0)}
                      </div>
                      <span className="text-[10px] text-slate-400 block">
                        {due.date}
                      </span>
                    </div>
                  </div>

                  {/* Meta details (UPI / Due date / notes) */}
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/80 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {due.upiId && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span>UPI ID:</span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {due.upiId}
                        </span>
                      </div>
                    )}

                    {due.dueDate && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span>Target Settlement:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {new Date(due.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    )}

                    {due.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl italic">
                        "{due.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEditModal(due)}
                      title="Edit Due"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete due record with ${due.personName}?`)) {
                          onDeleteDue(due.id);
                        }
                      }}
                      title="Delete Due"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {/* UPI QR trigger (especially useful when they owe you) */}
                    {isLent && !due.isSettled && (
                      <button
                        onClick={() => setActiveQrDue(due)}
                        title="Show UPI Payment QR"
                        className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR</span>
                      </button>
                    )}

                    {/* WhatsApp Reminder */}
                    {!due.isSettled && (
                      <button
                        onClick={() => handleSendWhatsAppReminder(due)}
                        title="Send WhatsApp Reminder"
                        className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    )}

                    {/* Log to Expenses */}
                    <button
                      onClick={() => {
                        onLogAsExpense(
                          `${due.type === 'lent' ? 'Friend Due' : 'Paid Back'}: ${due.personName} (${due.reason})`,
                          due.amount,
                          `Settled debt with ${due.personName}`
                        );
                        handleToggleSettle(due);
                      }}
                      title="Log this amount as an expense entry"
                      className="text-[11px] px-2 py-1 rounded-lg text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      Log Exp
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Due Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md overflow-hidden animate-scaleUp">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {editingDue ? 'Edit Friend Due' : 'Log Friend Debt / Loan'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track who paid for what and avoid uncollected money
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
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Transaction Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('lent')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all border ${
                      type === 'lent'
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>I Lent (They Owe Me)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setType('borrowed')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all border ${
                      type === 'borrowed'
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>I Borrowed (I Owe)</span>
                  </button>
                </div>
              </div>

              {/* Friend Name & Amount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Friend's Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="150"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Reason / Item *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Canteen Biryani, Lab Manual Print, Swiggy share"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              {/* UPI ID & Phone for WhatsApp */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Friend UPI ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="rahul@oksbi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Phone (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Date & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Date Recorded *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Due By
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Promised to return when monthly stipend is credited"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  {editingDue ? 'Save Changes' : 'Log Due'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPI QR Modal for Collecting Lent Money */}
      {activeQrDue && (
        <UpiQrModal
          isOpen={!!activeQrDue}
          onClose={() => setActiveQrDue(null)}
          participantName={activeQrDue.personName}
          amount={activeQrDue.amount}
          billTitle={activeQrDue.reason}
          onMarkPaid={() => {
            handleToggleSettle(activeQrDue);
            setActiveQrDue(null);
          }}
        />
      )}
    </div>
  );
};
