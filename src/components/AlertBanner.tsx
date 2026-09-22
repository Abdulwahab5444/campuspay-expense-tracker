import React, { useState } from 'react';
import { AlertTriangle, AlertOctagon, Info, Lightbulb, X, ChevronRight } from 'lucide-react';
import { BudgetAlert } from '../types/expense';

interface AlertBannerProps {
  alerts: BudgetAlert[];
  onManageBudget: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ alerts, onManageBudget }) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const activeAlerts = alerts.filter((a) => !dismissedIds.includes(a.id));

  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {activeAlerts.map((alert) => {
        const isCritical = alert.type === 'critical' || alert.type === 'exceeded';
        const bgClasses = isCritical
          ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200'
          : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-200';

        const icon = isCritical ? (
          <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        );

        return (
          <div
            key={alert.id}
            className={`p-4 rounded-2xl border shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${bgClasses}`}
          >
            <div className="flex items-start space-x-3">
              {icon}
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-bold text-sm">{alert.message}</h4>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-white/60 dark:bg-black/40 border border-current opacity-80">
                    {alert.percentage}% used
                  </span>
                </div>
                <div className="flex items-start space-x-1.5 mt-1 text-xs opacity-90">
                  <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                  <span><strong>Student Tip:</strong> {alert.tip}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0 self-end md:self-auto">
              <button
                onClick={onManageBudget}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <span>Adjust Limit</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDismissedIds([...dismissedIds, alert.id])}
                className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-all"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
