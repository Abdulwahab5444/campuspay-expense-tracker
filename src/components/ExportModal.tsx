import React, { useState } from 'react';
import { X, Download, Trash2, FileSpreadsheet, FileJson, FileText, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Expense, Category, BudgetConfig } from '../types/expense';
import { PDFReportGenerator } from '../utils/pdfReportGenerator';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
  categories: Category[];
  budgetConfig: BudgetConfig;
  onImportExpenses: (imported: Expense[]) => void;
  onResetData: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  expenses,
  categories,
  budgetConfig,
  onImportExpenses,
  onResetData,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    if (expenses.length === 0) {
      setStatusMessage('No expenses to export yet.');
      return;
    }

    const headers = ['ID', 'Title', 'Amount (INR)', 'Category', 'Date', 'Payment Method', 'Notes', 'Tags'];
    const rows = expenses.map((e) => {
      const catName = categories.find((c) => c.id === e.categoryId)?.name || e.categoryId;
      return [
        e.id,
        `"${e.title.replace(/"/g, '""')}"`,
        e.amount.toFixed(2),
        `"${catName.replace(/"/g, '""')}"`,
        e.date,
        e.paymentMethod,
        `"${(e.notes || '').replace(/"/g, '""')}"`,
        `"${(e.tags || []).join(';')}"`,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campuspay_expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('CSV exported successfully.');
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
    setStatusMessage('JSON backup downloaded.');
  };

  const handleExportPDF = async () => {
    if (expenses.length === 0) {
      setStatusMessage('Add at least one expense before exporting a PDF report.');
      return;
    }

    const sortedDates = expenses.map((e) => e.date).sort();
    await PDFReportGenerator.generateReport(expenses, categories, budgetConfig, {
      startDate: sortedDates[0],
      endDate: sortedDates[sortedDates.length - 1],
      includeCharts: false,
      includeReceipts: false,
      format: 'pdf',
    });
    setStatusMessage('PDF report generated.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (!Array.isArray(parsed)) {
          setStatusMessage('Invalid backup file: expected an array of expenses.');
          return;
        }
        const validExpenses: Expense[] = parsed.filter(
          (item) =>
            item &&
            typeof item.title === 'string' &&
            typeof item.amount === 'number' &&
            typeof item.date === 'string'
        ).map((item, idx) => ({
          id: item.id || `exp-import-${Date.now()}-${idx}`,
          title: item.title,
          amount: Number(item.amount),
          categoryId: item.categoryId || categories[0]?.id || 'misc',
          date: item.date,
          paymentMethod: item.paymentMethod || 'UPI',
          notes: item.notes,
          tags: Array.isArray(item.tags) ? item.tags : undefined,
          isRecurring: Boolean(item.isRecurring),
          currency: item.currency,
          receiptImage: item.receiptImage,
        }));

        if (validExpenses.length === 0) {
          setStatusMessage('No valid expenses found in that JSON file.');
          return;
        }

        onImportExpenses(validExpenses);
        setStatusMessage(`Imported ${validExpenses.length} expense(s) successfully.`);
      } catch {
        setStatusMessage('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmReset = () => {
    if (window.confirm('Are you sure you want to permanently delete all saved data and start fresh?')) {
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
            <span>Data Export & Backup</span>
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
            Export your recorded expenses as CSV, PDF, or JSON, or restore from a JSON backup.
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
              onClick={handleExportPDF}
              className="p-4 rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-800 dark:text-purple-200 flex flex-col items-center text-center space-y-2 transition-colors"
            >
              <FileText className="w-6 h-6 text-purple-600" />
              <span className="font-bold text-xs">Export PDF Report</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 flex flex-col items-center text-center space-y-2 transition-colors"
            >
              <FileJson className="w-6 h-6 text-indigo-600" />
              <span className="font-bold text-xs">Export JSON Backup</span>
            </button>

            <label className="p-4 rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-200 flex flex-col items-center text-center space-y-2 transition-colors cursor-pointer">
              <Upload className="w-6 h-6 text-blue-600" />
              <span className="font-bold text-xs">Import JSON Backup</span>
              <input type="file" accept=".json,application/json" onChange={handleImportJSON} className="hidden" />
            </label>
          </div>

          {statusMessage && (
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-700 space-y-2">
          <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
            <AlertTriangle className="w-4 h-4" />
            <span>Danger Zone</span>
          </div>
          <button
            onClick={handleConfirmReset}
            className="w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-bold flex items-center justify-center space-x-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Saved Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
