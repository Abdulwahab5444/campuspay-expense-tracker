import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Bot,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import { AnalyticsSummary } from '../utils/analytics';
import { Expense, Category } from '../types/expense';

interface AiAdvisorProps {
  analytics: AnalyticsSummary;
  expenses: Expense[];
  categories: Category[];
  onNavigateToSavings?: () => void;
  onNavigateToBudgets?: () => void;
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({
  analytics,
  expenses,
  categories,
  onNavigateToSavings,
  onNavigateToBudgets,
}) => {
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  // Compute smart heuristic student insights
  const insights = useMemo(() => {
    const tips: {
      id: string;
      type: 'warning' | 'tip' | 'opportunity' | 'success';
      title: string;
      desc: string;
      metric?: string;
    }[] = [];

    // 1. Daily Safe Allowance check
    if (analytics.dailySafeAllowance < 150) {
      tips.push({
        id: 'low-allowance',
        type: 'warning',
        title: 'Thrifty Campus Mode Activated',
        desc: `Your safe allowance is just ₹${analytics.dailySafeAllowance}/day for the remaining ${analytics.daysRemaining} days. Stick to college mess meals and avoid impulsive food delivery this week.`,
        metric: `₹${analytics.dailySafeAllowance}/day`,
      });
    } else if (analytics.dailySafeAllowance > 400) {
      tips.push({
        id: 'healthy-cushion',
        type: 'opportunity',
        title: 'Healthy Financial Cushion',
        desc: `Great pacing! You have a comfortable ₹${analytics.dailySafeAllowance}/day buffer. Consider transferring ₹500–₹1,000 into one of your Savings Goals.`,
        metric: `+₹${analytics.dailySafeAllowance}/day`,
      });
    }

    // 2. Weekend Spend check
    const weekendSpent = expenses
      .filter((e) => {
        const day = new Date(e.date).getDay();
        return day === 0 || day === 6; // Sunday or Saturday
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const totalSpent = analytics.currentMonthSpent || 1;
    const weekendPercent = Math.round((weekendSpent / totalSpent) * 100);

    if (weekendPercent > 35 && weekendSpent > 500) {
      tips.push({
        id: 'weekend-surge',
        type: 'warning',
        title: 'Weekend Social Surge Alert',
        desc: `${weekendPercent}% of your entire monthly spending occurs on Saturdays and Sundays. Pre-agree on split limits with friends before Friday night outings!`,
        metric: `${weekendPercent}% on weekends`,
      });
    }

    // 3. Canteen & Micro-transactions check
    const foodExpenses = expenses.filter((e) => e.categoryId === 'food');
    const microFoodCount = foodExpenses.filter((e) => e.amount <= 100).length;
    if (microFoodCount >= 4) {
      tips.push({
        id: 'micro-food',
        type: 'tip',
        title: 'Micro-Snack & Chai Audit',
        desc: `You logged ${microFoodCount} small canteen/tea purchases. Micro-spends add up quickly! Buying a batch of hostel snacks in bulk can save ₹300-₹500/month.`,
        metric: `${microFoodCount} small runs`,
      });
    }

    // 4. Burn rate projection
    if (analytics.isProjectedOverBudget) {
      const overBy = analytics.projectedMonthEnd - analytics.totalBudget;
      tips.push({
        id: 'overbudget-forecast',
        type: 'warning',
        title: 'Projected Month-End Deficit',
        desc: `At your current velocity, you are projected to overshoot your budget by ₹${overBy.toFixed(0)} before the month ends. Consider trimming discretionary categories.`,
        metric: `Deficit: ₹${overBy.toFixed(0)}`,
      });
    } else {
      tips.push({
        id: 'good-pacing',
        type: 'success',
        title: 'On Track for Month-End Surplus',
        desc: `Your current burn rate is sustainable. You are estimated to finish the month well within your ₹${analytics.totalBudget.toLocaleString()} limit.`,
        metric: `Health Score: ${analytics.healthScore}/100`,
      });
    }

    return tips;
  }, [analytics, expenses]);

  // Dynamic answers to student queries
  const getAnswerForPrompt = (prompt: string): string => {
    const highestCat = [...analytics.categorySummaries].sort((a, b) => b.spent - a.spent)[0];
    const highestCatName = highestCat ? highestCat.category.name : 'Food & Canteen';
    const highestCatSpent = highestCat ? highestCat.spent.toFixed(2) : '0';

    switch (prompt) {
      case 'save_1500':
        return `💡 To save ₹1,500 before month-end:\n1. Limit food deliveries/swiggy runs to once a week (est. ₹600 saved).\n2. Use student bus/metro concession passes instead of auto rickshaws (est. ₹400 saved).\n3. Share course books or borrow from the university library instead of buying new prints (est. ₹500 saved).`;

      case 'afford_outing':
        if (analytics.dailySafeAllowance < 180) {
          return `⚠️ Risky! Your safe daily buffer is only ₹${analytics.dailySafeAllowance}/day. An outing costing ₹500+ will drop your allowance to under ₹100/day for the next week. We recommend suggesting a campus picnic or coffee hangout instead!`;
        }
        return `✅ Yes, with conditions! You currently have ₹${analytics.remainingBudget.toFixed(2)} remaining and a ₹${analytics.dailySafeAllowance}/day safe budget. An outing under ₹400 won't harm your month-end goal. Just ensure you log your share immediately!`;

      case 'highest_leak':
        return `🔍 Your highest spending category is "${highestCatName}" at ₹${highestCatSpent} (${highestCat?.percentage || 0}% of your total budget). If you need to make quick cuts, optimizing this category will deliver the biggest impact!`;

      case 'exam_prep_budget':
        return `📚 Exam weeks usually cause a 25% spike in coffee, late-night snacks, and stationery. We recommend setting aside a dedicated buffer of ₹600 for study fuel so it doesn't derail your primary hostel/mess budget!`;

      default:
        return 'Review your daily safe allowance and log your expenses regularly to keep your score high!';
    }
  };

  const PROMPTS = [
    { id: 'save_1500', label: 'How can I save ₹1,500 this month?' },
    { id: 'afford_outing', label: 'Can I afford a dinner outing this weekend?' },
    { id: 'highest_leak', label: 'Where is my money leaking the fastest?' },
    { id: 'exam_prep_budget', label: 'How to budget for upcoming exam week?' },
  ];

  return (
    <div className="bg-gradient-to-br from-indigo-900/10 via-purple-900/5 to-slate-900/5 dark:from-indigo-950/40 dark:via-purple-950/20 dark:to-slate-900/60 rounded-3xl p-5 sm:p-6 border border-indigo-200/80 dark:border-indigo-800/60 shadow-lg backdrop-blur-sm relative overflow-hidden transition-all">
      
      {/* Decorative ambient glows */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                Campus AI Financial Coach
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center space-x-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>Active Advice</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalized budgeting intelligence tuned for student cashflow
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/60 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          title={isExpanded ? 'Collapse' : 'Expand'}
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-5 space-y-4 relative z-10">
          
          {/* Smart Insights Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.slice(0, 2).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex items-start space-x-3 transition-all hover:shadow-md"
              >
                <div
                  className={`p-2 rounded-xl mt-0.5 flex-shrink-0 ${
                    item.type === 'warning'
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                      : item.type === 'opportunity'
                      ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400'
                      : item.type === 'success'
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                  }`}
                >
                  {item.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
                  {item.type === 'opportunity' && <Sparkles className="w-4 h-4" />}
                  {item.type === 'success' && <ShieldCheck className="w-4 h-4" />}
                  {item.type === 'tip' && <Lightbulb className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </h4>
                    {item.metric && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 ml-2 whitespace-nowrap">
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive "Ask AI Coach" Query Pills */}
          <div className="pt-2">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 mb-2.5">
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              <span>Ask Your Campus Coach:</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROMPTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPrompt(selectedPrompt === p.id ? null : p.id)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all text-left flex items-center space-x-1.5 ${
                    selectedPrompt === p.id
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-[1.02]'
                      : 'bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                  }`}
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Answer Display Box */}
            {selectedPrompt && (
              <div className="mt-3 p-4 rounded-2xl bg-white/95 dark:bg-slate-800/95 border border-indigo-200 dark:border-indigo-800/80 shadow-md text-xs leading-relaxed text-slate-800 dark:text-slate-200 animate-fade-in whitespace-pre-line">
                {getAnswerForPrompt(selectedPrompt)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
