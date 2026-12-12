import React, { useState } from 'react';
import {
  X,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  ScanLine,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Category } from '../types/expense';
import { GeminiService } from '../utils/geminiService';
import { Storage } from '../utils/storage';
import { ReceiptStorageManager } from '../utils/receiptStorage';

export interface ScannedExpenseData {
  title: string;
  amount: number;
  date: string;
  categoryId: string;
  tags: string[];
  notes: string;
  receiptImage?: string;
}

interface ReceiptScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyData: (data: ScannedExpenseData) => void;
  categories: Category[];
}

export const ReceiptScannerModal: React.FC<ReceiptScannerModalProps> = ({
  isOpen,
  onClose,
  onApplyData,
  categories,
}) => {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [usedGeminiVision, setUsedGeminiVision] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editable extracted fields
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'food');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const resetForm = () => {
    setUploadedFileName(null);
    setPreviewImage(null);
    setIsScanning(false);
    setScanStep('');
    setUsedGeminiVision(false);
    setErrorMsg(null);
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setCategoryId(categories[0]?.id || 'food');
    setNotes('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setUploadedFileName(file.name);

    try {
      const processed = await ReceiptStorageManager.processReceiptImage(file);
      setPreviewImage(processed.fullImage);

      const apiKey = Storage.getGeminiApiKey();
      const defaultTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').trim();

      if (apiKey) {
        setIsScanning(true);
        setUsedGeminiVision(true);
        setScanStep('Sending receipt image to Google Gemini Vision...');

        try {
          const base64Data = processed.fullImage.split(',')[1];
          const visionResult = await GeminiService.analyzeReceiptImage(
            apiKey,
            base64Data,
            'image/jpeg',
            categories
          );

          setTitle(visionResult.title || defaultTitle);
          setAmount(visionResult.amount > 0 ? visionResult.amount.toString() : '');
          setDate(visionResult.date || new Date().toISOString().split('T')[0]);
          setCategoryId(
            categories.some((c) => c.id === visionResult.categoryId)
              ? visionResult.categoryId
              : categories[0]?.id || 'food'
          );
          setNotes(visionResult.notes || '');
        } catch (err) {
          console.warn('Gemini vision failed:', err);
          setUsedGeminiVision(false);
          setErrorMsg('Gemini Vision could not auto-read this receipt. Please enter the bill details below.');
          setTitle(defaultTitle);
          setAmount('');
          setDate(new Date().toISOString().split('T')[0]);
        } finally {
          setIsScanning(false);
          setScanStep('');
        }
      } else {
        setUsedGeminiVision(false);
        setTitle(defaultTitle);
        setAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        setNotes(`Receipt attached: ${file.name}`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not process image file. Please use PNG, JPG, or WEBP under 5MB.');
    }
  };

  const handleConfirmAndApply = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    onApplyData({
      title: title.trim(),
      amount: Number(numAmount.toFixed(2)),
      date,
      categoryId,
      tags: usedGeminiVision ? ['GeminiVision', 'Receipt'] : ['Receipt'],
      notes: notes.trim(),
      receiptImage: previewImage || undefined,
    });
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1 mb-5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            <ScanLine className="w-3.5 h-3.5" />
            <span>Receipt Scanner & Attachment</span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Upload Bill or Receipt
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {Storage.getGeminiApiKey()
              ? 'Upload your receipt image to auto-extract details with Gemini Vision and attach it to your expense.'
              : 'Upload your receipt image to attach it to your expense. Add a Gemini API key in AI Copilot to enable automatic OCR.'}
          </p>
        </div>

        {/* File Dropzone */}
        <div className="mb-4">
          <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50/50 dark:bg-slate-900/30 transition-all group">
            <UploadCloud className="w-7 h-7 text-slate-400 group-hover:text-indigo-500 transition-colors" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1.5">
              {uploadedFileName ? uploadedFileName : 'Click to upload bill / receipt photo'}
            </span>
            <span className="text-[10px] text-slate-400">PNG, JPG or WEBP up to 5MB</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Scanning Indicator */}
        {isScanning && (
          <div className="p-4 rounded-2xl bg-indigo-950 text-indigo-100 border border-indigo-800 shadow-inner mb-4">
            <div className="flex items-center space-x-3">
              <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-cyan-300">Analyzing Receipt with Gemini Vision</p>
                <p className="text-[11px] text-indigo-200 mt-0.5">{scanStep}</p>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-300 flex items-start space-x-2 mb-4">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Preview & Editable Fields once uploaded */}
        {previewImage && !isScanning && (
          <form onSubmit={handleConfirmAndApply} className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <span className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{usedGeminiVision ? 'Extracted via Gemini Vision (Review & Edit)' : 'Receipt Attached (Enter Details)'}</span>
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 max-h-40 flex items-center justify-center">
              <img src={previewImage} alt="Uploaded receipt preview" className="max-h-40 object-contain" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Title / Merchant *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Canteen Bill"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter total"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Line items or remarks"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!title.trim() || !amount || parseFloat(amount) <= 0}
                className="flex items-center space-x-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Apply to Expense Form</span>
              </button>
            </div>
          </form>
        )}

        {!previewImage && !isScanning && (
          <div className="flex items-center justify-end pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
