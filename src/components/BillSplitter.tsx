import React, { useState } from 'react';
import {
  Users,
  Plus,
  Trash2,
  CheckCircle,
  Copy,
  Check,
  Share2,
  Calendar,
  CreditCard,
  PlusCircle,
  QrCode,
} from 'lucide-react';
import { BillSplit, BillParticipant, Expense } from '../types/expense';
import { UpiQrModal } from './UpiQrModal';

interface BillSplitterProps {
  billSplits: BillSplit[];
  onSaveBillSplit: (split: BillSplit) => void;
  onDeleteBillSplit: (id: string) => void;
  onLogAsExpense: (title: string, amount: number, notes: string) => void;
}

export const BillSplitter: React.FC<BillSplitterProps> = ({
  billSplits,
  onSaveBillSplit,
  onDeleteBillSplit,
  onLogAsExpense,
}) => {
  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [tipPercentage, setTipPercentage] = useState('0');
  const [participants, setParticipants] = useState<{ name: string; isPaid: boolean }[]>([
    { name: 'You', isPaid: true },
  ]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedUpiTarget, setSelectedUpiTarget] = useState<{
    splitId: string;
    participantId: string;
    name: string;
    amount: number;
    billTitle: string;
  } | null>(null);

  const handleToggleParticipantStatus = (splitId: string, participantId: string) => {
    const split = billSplits.find((s) => s.id === splitId);
    if (!split) return;
    const updated: BillSplit = {
      ...split,
      participants: split.participants.map((p) =>
        p.id === participantId ? { ...p, isPaid: !p.isPaid } : p
      ),
    };
    onSaveBillSplit(updated);
  };

  const handleAddParticipant = () => {
    setParticipants([...participants, { name: '', isPaid: false }]);
  };

  const handleRemoveParticipant = (index: number) => {
    if (participants.length <= 1) return;
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const handleParticipantNameChange = (index: number, val: string) => {
    const updated = [...participants];
    updated[index].name = val;
    setParticipants(updated);
  };

  const handleToggleNewParticipantPaid = (index: number) => {
    const updated = [...participants];
    updated[index].isPaid = !updated[index].isPaid;
    setParticipants(updated);
  };

  const calculateSplit = () => {
    const amount = parseFloat(totalAmount) || 0;
    const tip = parseFloat(tipPercentage) || 0;
    const grandTotal = amount + (amount * tip) / 100;
    const perPerson = participants.length > 0 ? grandTotal / participants.length : 0;
    return { grandTotal, perPerson };
  };

  const { grandTotal, perPerson } = calculateSplit();

  const handleCreateSplit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || grandTotal <= 0 || participants.length === 0) return;

    const newSplit: BillSplit = {
      id: `split-${Date.now()}`,
      title: title.trim(),
      totalAmount: Number(grandTotal.toFixed(2)),
      date: new Date().toISOString().split('T')[0],
      participants: participants.map((p, idx) => ({
        id: `p-${idx}-${Date.now()}`,
        name: p.name.trim() || `Person ${idx + 1}`,
        amount: Number(perPerson.toFixed(2)),
        isPaid: p.isPaid,
      })),
      notes: tipPercentage !== '0' ? `Includes ${tipPercentage}% extra charge` : undefined,
    };

    onSaveBillSplit(newSplit);
    setTitle('');
    setTotalAmount('');
    setTipPercentage('0');
    setParticipants([{ name: 'You', isPaid: true }]);
  };

  const copyBreakdown = (split: BillSplit) => {
    const lines = [
      `💸 *CampusPay Split: ${split.title}*`,
      `💰 Total: ₹${split.totalAmount.toFixed(0)} (${split.participants.length} people)`,
      `👤 Per person: ₹${(split.totalAmount / split.participants.length).toFixed(0)}`,
      ``,
      `📋 Status:`,
      ...split.participants.map(
        (p) => `${p.isPaid ? '✅' : '⏳'} ${p.name}: ₹${p.amount.toFixed(0)} (${p.isPaid ? 'Paid' : 'Pending'})`
      ),
    ];
    const text = lines.join('\n');
    navigator.clipboard.writeText(text);

    setCopiedId(split.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider mb-3">
            <Users className="w-3.5 h-3.5 text-emerald-200" />
            <span>Student Roommate & Group Splitter</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Fair & Easy Bill Splitting for Campus Life
          </h2>
          <p className="mt-2 text-emerald-100 text-xs sm:text-sm">
            Split hostel rent, wifi bills, group dinners, and study snacks without awkward math. Share text directly on WhatsApp with UPI QR codes!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bill Split Calculator Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-indigo-500" />
            <span>New Bill Split</span>
          </h3>

          <form onSubmit={handleCreateSplit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Bill Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Domino's Pizza, Hostel Wifi"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="600"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Extra / Tax %
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={tipPercentage}
                  onChange={(e) => setTipPercentage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Participants */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Participants ({participants.length})
                </label>
                <button
                  type="button"
                  onClick={handleAddParticipant}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  + Add Friend
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {participants.map((p, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleToggleNewParticipantPaid(idx)}
                      title={p.isPaid ? 'Paid' : 'Pending'}
                      className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-all ${
                        p.isPaid
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {p.isPaid && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                    <input
                      type="text"
                      required
                      placeholder={idx === 0 ? 'Your name' : `Friend ${idx + 1} name`}
                      value={p.name}
                      onChange={(e) => handleParticipantNameChange(idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveParticipant(idx)}
                      disabled={participants.length <= 1}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Calculation Output */}
            {grandTotal > 0 && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Grand Total:</span>
                  <span>₹{grandTotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-emerald-700 dark:text-emerald-300">
                  <span>Per Person Share:</span>
                  <span>₹{perPerson.toFixed(0)}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
            >
              Save Bill Split
            </button>
          </form>
        </div>

        {/* Existing Bill Splits List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Active Group Splits</h3>

          {billSplits.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {billSplits.map((split) => {
                const perPersonShare = split.totalAmount / split.participants.length;
                const paidCount = split.participants.filter((p) => p.isPaid).length;

                return (
                  <div
                    key={split.id}
                    className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-base">{split.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{split.date}</p>
                        </div>
                        <button
                          onClick={() => onDeleteBillSplit(split.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                          title="Delete Split"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-baseline justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
                        <div>
                          <span className="text-xs text-slate-500">Total Bill:</span>
                          <p className="font-extrabold text-slate-900 dark:text-white text-lg">
                            ₹{split.totalAmount.toFixed(0)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-500">Per Person:</span>
                          <p className="font-extrabold text-emerald-600 dark:text-emerald-400 text-lg">
                            ₹{perPersonShare.toFixed(0)}
                          </p>
                        </div>
                      </div>

                      {/* Participant Status */}
                      <div className="mt-3 space-y-1.5">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Settlement Status ({paidCount}/{split.participants.length} Paid)
                        </span>
                        <div className="space-y-1.5">
                          {split.participants.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/60"
                            >
                              <div className="flex items-center space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleParticipantStatus(split.id, p.id)}
                                  className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                                    p.isPaid
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
                                  }`}
                                  title="Toggle Paid status"
                                >
                                  {p.isPaid && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </button>
                                <span className="font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <span className={`font-bold ${p.isPaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                                  ₹{p.amount.toFixed(0)}
                                </span>

                                {!p.isPaid && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedUpiTarget({
                                        splitId: split.id,
                                        participantId: p.id,
                                        name: p.name,
                                        amount: p.amount,
                                        billTitle: split.title,
                                      })
                                    }
                                    className="flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-[11px] font-bold transition-all shadow-xs"
                                    title="Collect via UPI QR"
                                  >
                                    <QrCode className="w-3 h-3" />
                                    <span>UPI QR</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
                      <button
                        onClick={() => copyBreakdown(split)}
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                      >
                        {copiedId === split.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Copied Text!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Share Text</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() =>
                          onLogAsExpense(
                            split.title,
                            perPersonShare,
                            `My split share for ${split.title}`
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-xs font-bold transition-colors"
                      >
                        + Log My Share
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center text-slate-400 text-sm">
              No bill splits recorded yet. Create your first group split on the left!
            </div>
          )}
        </div>
      </div>

      {/* UPI QR Collection Modal */}
      {selectedUpiTarget && (
        <UpiQrModal
          isOpen={true}
          onClose={() => setSelectedUpiTarget(null)}
          participantName={selectedUpiTarget.name}
          amount={selectedUpiTarget.amount}
          billTitle={selectedUpiTarget.billTitle}
          onMarkPaid={() => {
            handleToggleParticipantStatus(selectedUpiTarget.splitId, selectedUpiTarget.participantId);
          }}
        />
      )}
    </div>
  );
};
