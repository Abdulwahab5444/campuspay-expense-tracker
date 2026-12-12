import React, { useState } from 'react';
import { X, QrCode, Copy, Check, Share2, Smartphone, CheckCircle2, AlertCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface UpiQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  participantName: string;
  amount: number;
  billTitle: string;
  onMarkPaid?: () => void;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  isOpen,
  onClose,
  participantName,
  amount,
  billTitle,
  onMarkPaid,
}) => {
  const [upiId, setUpiId] = useState<string>(() => {
    return localStorage.getItem('campuspay_upi_id') || '';
  });
  const [isCopied, setIsCopied] = useState(false);
  const [savedUpiMsg, setSavedUpiMsg] = useState(false);

  if (!isOpen) return null;

  const trimmedUpi = upiId.trim();
  const isValidUpi = trimmedUpi.includes('@') && trimmedUpi.length >= 5;
  const note = `CampusPay Split: ${billTitle}`;
  const upiUrl = isValidUpi
    ? `upi://pay?pa=${encodeURIComponent(trimmedUpi)}&pn=${encodeURIComponent('CampusPay')}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`
    : '';

  const handleCopyLink = () => {
    if (!isValidUpi) return;
    navigator.clipboard.writeText(upiUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSaveUpiId = (newId: string) => {
    setUpiId(newId);
    if (newId.trim()) {
      localStorage.setItem('campuspay_upi_id', newId.trim());
    } else {
      localStorage.removeItem('campuspay_upi_id');
    }
    setSavedUpiMsg(true);
    setTimeout(() => setSavedUpiMsg(false), 1500);
  };

  const handleShareWhatsApp = () => {
    if (!isValidUpi) return;
    const message = `Hey ${participantName}! Here is your split share for *${billTitle}* on CampusPay.\n\nAmount: ₹${amount.toFixed(2)}\nPay via UPI ID: ${trimmedUpi}\nDirect UPI Link: ${upiUrl}\n\nPlease settle whenever you can!`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1 mb-5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <QrCode className="w-3.5 h-3.5" />
            <span>Instant UPI Settlement</span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Collect ₹{amount.toFixed(2)} from {participantName}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            For: <span className="font-semibold text-slate-700 dark:text-slate-300">{billTitle}</span>
          </p>
        </div>

        {/* Receiver UPI ID Config */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Your Receiving UPI ID:</span>
            {savedUpiMsg && <span className="text-emerald-500 font-bold">Saved!</span>}
          </div>
          <input
            type="text"
            value={upiId}
            onChange={(e) => handleSaveUpiId(e.target.value)}
            placeholder="Enter your UPI ID (e.g. name@oksbi)"
            className="w-full px-3 py-2 text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
          />
        </div>

        {/* QR Code Container */}
        {isValidUpi ? (
          <div className="flex flex-col items-center justify-center p-5 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900/80 dark:to-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 mb-4 shadow-inner">
            <div className="p-3.5 bg-white rounded-2xl shadow-md border border-slate-100 dark:border-slate-700">
              <QRCodeSVG value={upiUrl} size={180} level="M" includeMargin={false} />
            </div>

            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-3 flex items-center space-x-1">
              <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
              <span>Scan using Google Pay, PhonePe, Paytm or BHIM</span>
            </p>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center space-y-1.5 mb-4">
            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 mx-auto" />
            <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
              Enter your UPI ID above to generate a payment QR
            </p>
            <p className="text-[11px] text-amber-700 dark:text-amber-300">
              Your UPI ID is saved locally in your browser for future bill splits.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <button
            onClick={handleCopyLink}
            disabled={!isValidUpi}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
          >
            {isCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Copied URI!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy UPI URI</span>
              </>
            )}
          </button>

          <button
            onClick={handleShareWhatsApp}
            disabled={!isValidUpi}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </button>
        </div>

        {/* Mark as Settled shortcut */}
        {onMarkPaid && (
          <button
            onClick={() => {
              onMarkPaid();
              onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark {participantName} as Settled / Paid</span>
          </button>
        )}
      </div>
    </div>
  );
};
