import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  Check,
  X,
  Volume2,
  RefreshCw,
  Tag,
  CreditCard,
  DollarSign,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Category, Expense, PaymentMethod, VoiceParsedExpense } from '../types/expense';
import { parseVoiceExpense } from '../utils/voiceParser';

interface VoiceExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSaveExpense: (expense: Omit<Expense, 'id'>) => void;
}

const SAMPLE_VOICE_COMMANDS = [
  'Spent 60 rupees on Canteen Samosa and Chai via UPI',
  'Paid 140 for Lab Manual photocopy and Xerox by cash',
  '35 rupees on student Metro Bus Pass using Card',
  'Bought Cold Brew Coffee for 120 rupees via UPI',
  'Hostel Wi-Fi split bill 200 rupees',
];

export const VoiceExpenseModal: React.FC<VoiceExpenseModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSaveExpense,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedData, setParsedData] = useState<VoiceParsedExpense | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  // Editable parsed fields
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editMethod, setEditMethod] = useState<PaymentMethod>('UPI');

  // Speech Recognition reference
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Indian English works great for rupees, canteen, UPI etc.

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const text = event.results[current][0].transcript;
        setTranscript(text);

        // Parse immediately
        const parsed = parseVoiceExpense(text);
        setParsedData(parsed);
        setEditTitle(parsed.title);
        setEditAmount(parsed.amount.toString());
        setEditCategory(parsed.categoryId);
        setEditMethod(parsed.paymentMethod);
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission was denied. You can click any sample below to test!');
        } else {
          setSpeechError(`Speech recognition: ${event.error}. You can also type or use samples below.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch {
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Reset modal state upon open
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setParsedData(null);
      setSpeechError(null);
      setEditTitle('');
      setEditAmount('');
      setEditCategory(categories[0]?.id || 'food');
      setEditMethod('UPI');
    }
  }, [isOpen, categories]);

  if (!isOpen) return null;

  const startListening = () => {
    if (!recognitionRef.current) {
      setSpeechError('Speech recognition is not supported in this browser. Try the one-click demo samples below!');
      return;
    }
    setTranscript('');
    setParsedData(null);
    setSpeechError(null);
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.warn('Recognition already started', e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleApplySample = (sample: string) => {
    setTranscript(sample);
    setSpeechError(null);
    const parsed = parseVoiceExpense(sample);
    setParsedData(parsed);
    setEditTitle(parsed.title);
    setEditAmount(parsed.amount.toString());
    setEditCategory(parsed.categoryId);
    setEditMethod(parsed.paymentMethod);
  };

  const handleConfirmSave = () => {
    const numAmount = parseFloat(editAmount);
    if (!editTitle.trim() || isNaN(numAmount) || numAmount <= 0) return;

    onSaveExpense({
      title: editTitle.trim(),
      amount: Number(numAmount.toFixed(2)),
      categoryId: editCategory,
      paymentMethod: editMethod,
      date: new Date().toISOString().split('T')[0],
      notes: transcript ? `Voice: "${transcript}"` : undefined,
      tags: ['VoiceLogged'],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg overflow-hidden animate-scaleUp">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>Voice Expense Input</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  AI NLP
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Speak your expense naturally — amount & category auto-detected
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5">
          
          {/* Microphone Interactive Hero */}
          <div className="flex flex-col items-center justify-center py-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="relative">
              {/* Pulsing rings when listening */}
              {isListening && (
                <>
                  <div className="absolute -inset-3 rounded-full bg-indigo-500/20 animate-ping pointer-events-none" />
                  <div className="absolute -inset-6 rounded-full bg-indigo-500/10 animate-pulse pointer-events-none" />
                </>
              )}

              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center text-white transition-all shadow-xl ${
                  isListening
                    ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30 scale-105'
                    : 'bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-indigo-500/30 active:scale-95'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-7 h-7 animate-bounce" />
                ) : (
                  <Mic className="w-7 h-7" />
                )}
              </button>
            </div>

            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-3">
              {isListening ? (
                <span className="text-rose-600 dark:text-rose-400 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                  <span>Listening... Speak now!</span>
                </span>
              ) : (
                'Tap microphone and speak'
              )}
            </span>

            <p className="text-[11px] text-slate-400 text-center max-w-xs mt-1 px-4">
              e.g. "Spent 50 rupees on canteen chai and samosa via UPI"
            </p>
          </div>

          {/* Error notice if any */}
          {speechError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-300 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-600" />
              <span>{speechError}</span>
            </div>
          )}

          {/* Transcript Display Box */}
          {transcript && (
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 text-xs">
              <span className="text-[10px] uppercase font-bold text-indigo-500 block mb-1">
                Detected Voice Transcript:
              </span>
              <p className="font-semibold text-indigo-950 dark:text-indigo-200 italic">
                "{transcript}"
              </p>
            </div>
          )}

          {/* One-Click Demo Samples (For Judges and No-Mic Testing) */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Try Instant Demo Prompts (1-Click Test):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_VOICE_COMMANDS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplySample(sample)}
                  className="text-[11px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-700/60 border border-slate-200 dark:border-slate-750 text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors text-left"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>

          {/* Extracted / Editable Data Card */}
          {parsedData && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Parsed Details (Review & Edit):</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/70 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                  {Math.round(parsedData.confidence * 100)}% Confidence
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Title / Item
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Payment Method
                  </label>
                  <select
                    value={editMethod}
                    onChange={(e) => setEditMethod(e.target.value as PaymentMethod)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                  >
                    <option value="UPI">UPI / Digital</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Online Wallet">Online Wallet</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-2.5 p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirmSave}
            disabled={!parsedData || !editTitle.trim() || !editAmount}
            className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>
    </div>
  );
};
