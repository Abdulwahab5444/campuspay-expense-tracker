import React from 'react';
import { X, Download, RefreshCw, FileSpreadsheet, FileJson, AlertTriangle } from 'lucide-react';
import { Expense } from '../types/expense';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
  onResetData: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  expenses,
  onResetData,
}) => {
  if (!isOpen) return null;

  const handleExportCSV = () => {
    if (expenses.length === 0) return;

    const headers = ['ID', 'Title', 'Amount ($)', 'Category', 'Date', 'Payment Method', 'Notes', 'Tags'];
    const rows = expenses.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      e.categoryId,
      e.date,
      e.paymentMethod,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
      `"${(e.tags || []).join(';')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campuspay_expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const jsonContent = JSON.stringify(expenses, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campuspay_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    if (window.confirm('Are you sure you want to reset all data back to original sample student dataset?')) {
      onResetData();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md overflow-hidden transition-all space-y-4 p-6">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Download className="w-5 h-5 text-indigo-500" />
            <span>Data Export & Management</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export your complete expense log for Excel, Google Sheets, or personal backups.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleExportCSV}
              className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 flex flex-col items-center text-center space-y-2 transition-colors"
            >
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
              <span className="font-bold text-xs">Export CSV (Excel)</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 flex flex-col items-center text-center space-y-2 transition-colors"
            >
              <FileJson className="w-6 h-6 text-indigo-600" />
              <span className="font-bold text-xs">Export JSON Backup</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-700 space-y-2">
          <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
            <AlertTriangle className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </div>
          <button
            onClick={handleConfirmReset}
            className="w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Restore Initial Sample Student Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
