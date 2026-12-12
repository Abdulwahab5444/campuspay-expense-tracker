import React, { useState, useEffect } from 'react';
import { X, ScanLine, Sparkles, UploadCloud, Trash2 } from 'lucide-react';
import { Expense, Category, PaymentMethod, Currency } from '../types/expense';
import { ReceiptScannerModal, ScannedExpenseData } from './ReceiptScannerModal';
import { ReceiptStorageManager } from '../utils/receiptStorage';
import { CurrencyManager } from '../utils/currencyConverter';
import { Storage } from '../utils/storage';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id'>, id?: string) => void;
  categories: Category[];
  initialData?: Expense | null;
  presetData?: { title: string; amount: number; categoryId: string } | null;
  onOpenVoiceModal?: () => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  initialData,
  presetData,
  onOpenVoiceModal,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleApplyScannedData = (scanned: ScannedExpenseData) => {
    setTitle(scanned.title);
    setAmount(scanned.amount.toString());
    setCategoryId(scanned.categoryId);
    setDate(scanned.date);
    if (scanned.tags && scanned.tags.length > 0) {
      setTagsInput(scanned.tags.join(', '));
    }
    if (scanned.notes) {
      setNotes(scanned.notes);
    }
    if (scanned.receiptImage) {
      setReceiptImage(scanned.receiptImage);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    setReceiptError(null);
    if (initialData) {
      setTitle(initialData.title);
      setAmount(initialData.amount.toString());
      setCurrency(initialData.currency || 'INR');
      setCategoryId(initialData.categoryId);
      setDate(initialData.date);
      setPaymentMethod(initialData.paymentMethod);
      setNotes(initialData.notes || '');
      setTagsInput(initialData.tags ? initialData.tags.join(', ') : '');
      setIsRecurring(initialData.isRecurring || false);
      setReceiptImage(initialData.receiptImage);
    } else if (presetData) {
      setTitle(presetData.title);
      setAmount(presetData.amount.toString());
      setCurrency('INR');
      setCategoryId(presetData.categoryId);
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('UPI');
      setNotes('');
      setTagsInput('');
      setIsRecurring(false);
      setReceiptImage(undefined);
    } else {
      setTitle('');
      setAmount('');
      setCurrency('INR');
      setCategoryId(categories[0]?.id || 'food');
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('UPI');
      setNotes('');
      setTagsInput('');
      setIsRecurring(false);
      setReceiptImage(undefined);
    }
  }, [initialData, presetData, isOpen]);

  if (!isOpen) return null;

  const handleReceiptAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptError(null);
    try {
      const processed = await ReceiptStorageManager.processReceiptImage(file);
      setReceiptImage(processed.fullImage);
    } catch (err: any) {
      setReceiptError(err?.message || 'Failed to attach receipt image.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    const currencySettings = Storage.getCurrencySettings();
    const amountInBase =
      currency !== 'INR'
        ? CurrencyManager.convert(numAmount, currency, 'INR', currencySettings)
        : numAmount;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const extraCurrencyNote =
      currency !== 'INR' ? `Original: ${CurrencyManager.format(numAmount, currency)}` : '';
    const combinedNotes = [notes.trim(), extraCurrencyNote].filter(Boolean).join(' • ');

    onSave(
      {
        title: title.trim(),
        amount: Number(amountInBase.toFixed(2)),
        currency,
        categoryId,
        date,
        paymentMethod,
        notes: combinedNotes || undefined,
        tags: tags.length > 0 ? tags : undefined,
        isRecurring,
        receiptImage,
      },
      initialData?.id
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {initialData ? 'Edit Expense' : 'Log New Expense'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Record campus expenses manually, via voice, or attach a receipt
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Assist Bar */}
        <div className="px-5 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2.5 p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80 hover:border-indigo-400 transition-all text-left group"
          >
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs shrink-0">
              <ScanLine className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 block truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-300">
                Scan / Upload Receipt
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                AI OCR or attach slip
              </span>
            </div>
          </button>

          {onOpenVoiceModal ? (
            <button
              type="button"
              onClick={onOpenVoiceModal}
              className="flex items-center space-x-2.5 p-2.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/80 hover:border-purple-400 transition-all text-left group"
            >
              <div className="p-2 rounded-xl bg-purple-600 text-white shadow-xs shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-purple-900 dark:text-purple-200 block truncate group-hover:text-purple-600 dark:group-hover:text-purple-300">
                  Voice / Quick Text
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                  Speak or type naturally
                </span>
              </div>
            </button>
          ) : null}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Title Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Expense Description *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Canteen Lunch, Bus Ticket, Textbooks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Amount, Currency & Category Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Amount *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              >
                {CurrencyManager.getAvailableCurrencies().map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Payment Method Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Payment Method *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              >
                <option value="UPI">UPI / Digital App</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Online Wallet">Online Wallet</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Shared with roommates, library printout"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              placeholder="Food, Hostel, Academics"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Receipt Attachment */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Receipt Attachment (Optional)
            </label>
            {receiptImage ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-3">
                  <img src={receiptImage} alt="Receipt" className="w-10 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700" />
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Receipt attached</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptImage(undefined)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                  title="Remove receipt"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-500 hover:border-indigo-500 cursor-pointer transition-colors">
                <UploadCloud className="w-4 h-4" />
                <span>Attach receipt photo</span>
                <input type="file" accept="image/*" onChange={handleReceiptAttach} className="hidden" />
              </label>
            )}
            {receiptError && <p className="text-[11px] text-rose-500 mt-1">{receiptError}</p>}
          </div>

          {/* Checkbox Recurring */}
          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="recurring"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <label htmlFor="recurring" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Recurring monthly expense
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
            >
              {initialData ? 'Save Changes' : 'Record Expense'}
            </button>
          </div>
        </form>
      </div>

      {/* Receipt Scanner Modal */}
      <ReceiptScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onApplyData={handleApplyScannedData}
        categories={categories}
      />
    </div>
  );
};
