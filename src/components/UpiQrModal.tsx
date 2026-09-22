import React, { useState } from 'react';
import { X, QrCode, Copy, Check, Share2, Smartphone, CheckCircle2 } from 'lucide-react';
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
    return localStorage.getItem('campuspay_upi_id') || 'student@okhdfcbank';
  });
  const [isCopied, setIsCopied] = useState(false);
  const [savedUpiMsg, setSavedUpiMsg] = useState(false);

  if (!isOpen) return null;

  // Standard UPI URI specification
  // upi://pay?pa=VPA&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
  const note = `CampusPay Split: ${billTitle}`;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent('CampusPay Host')}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(upiUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSaveUpiId = (newId: string) => {
    setUpiId(newId);
    localStorage.setItem('campuspay_upi_id', newId);
    setSavedUpiMsg(true);
    setTimeout(() => setSavedUpiMsg(false), 1500);
  };

  const handleShareWhatsApp = () => {
    const message = `Hey ${participantName}! 👋 Here is your split share for *${billTitle}* on CampusPay.\n\n💰 *Amount:* ₹${amount.toFixed(2)}\n📲 *Pay via UPI ID:* ${upiId}\n🔗 *Direct UPI Link:* ${upiUrl}\n\nPlease settle whenever you can! Thanks!`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
        
        {/* Close Button */}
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

        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center p-5 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900/80 dark:to-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 mb-4 shadow-inner">
          <div className="p-3.5 bg-white rounded-2xl shadow-md border border-slate-100 dark:border-slate-700">
            <QRCodeSVG
              value={upiUrl}
              size={180}
              level="M"
              includeMargin={false}
            />
          </div>

          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-3 flex items-center space-x-1">
            <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
            <span>Scan using Google Pay, PhonePe, Paytm or BHIM</span>
          </p>
        </div>

        {/* Receiver UPI ID Config */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Your Receiving UPI ID:</span>
            {savedUpiMsg && <span className="text-emerald-500 font-bold">Saved!</span>}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={upiId}
              onChange={(e) => handleSaveUpiId(e.target.value)}
              placeholder="e.g. yourname@oksbi"
              className="flex-1 px-3 py-2 text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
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
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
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
