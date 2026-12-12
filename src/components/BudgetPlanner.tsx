import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Save,
  Utensils,
  Bus,
  BookOpen,
  Tv,
  Gamepad2,
  ShoppingBag,
  Home,
  MoreHorizontal,
  Coffee,
  Heart,
  Zap,
  Sparkles,
} from 'lucide-react';
import { BudgetConfig, Category } from '../types/expense';
import { AnalyticsSummary } from '../utils/analytics';

interface BudgetPlannerProps {
  budgetConfig: BudgetConfig;
  categories: Category[];
  analytics: AnalyticsSummary;
  onSaveBudget: (newConfig: BudgetConfig) => void;
  onAddCategory: (newCat: Omit<Category, 'id'>) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Utensils: <Utensils className="w-4 h-4" />,
  Bus: <Bus className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  Tv: <Tv className="w-4 h-4" />,
  Gamepad2: <Gamepad2 className="w-4 h-4" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4" />,
  Home: <Home className="w-4 h-4" />,
  Coffee: <Coffee className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  MoreHorizontal: <MoreHorizontal className="w-4 h-4" />,
};

export const BudgetPlanner: React.FC<BudgetPlannerProps> = ({
  budgetConfig,
  categories,
  analytics,
  onSaveBudget,
  onAddCategory,
}) => {
  const [totalBudgetInput, setTotalBudgetInput] = useState(budgetConfig.monthlyTotalBudget.toString());
  const [categoryBudgetsInput, setCategoryBudgetsInput] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    categories.forEach((cat) => {
      initial[cat.id] = (budgetConfig.categoryBudgets[cat.id] || 0).toString();
    });
    return initial;
  });

  useEffect(() => {
    setTotalBudgetInput(budgetConfig.monthlyTotalBudget.toString());
    setCategoryBudgetsInput((prev) => {
      const next: Record<string, string> = {};
      categories.forEach((cat) => {
        next[cat.id] =
          budgetConfig.categoryBudgets[cat.id] !== undefined
            ? budgetConfig.categoryBudgets[cat.id].toString()
            : prev[cat.id] ?? '0';
      });
      return next;
    });
  }, [budgetConfig, categories]);

  const [isSavedAlert, setIsSavedAlert] = useState(false);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  // New Custom Category state
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366f1');
  const [newCatIcon, setNewCatIcon] = useState('Coffee');

  const handleCategoryBudgetChange = (catId: string, val: string) => {
    setCategoryBudgetsInput({
      ...categoryBudgetsInput,
      [catId]: val,
    });
  };

  const handleSaveAllBudgets = () => {
    const parsedTotal = parseFloat(totalBudgetInput);
    if (isNaN(parsedTotal) || parsedTotal < 0) {
      setBudgetError('Please enter a valid non-negative monthly budget.');
      return;
    }

    setBudgetError(null);
    const parsedCategoryBudgets: Record<string, number> = {};
    Object.keys(categoryBudgetsInput).forEach((id) => {
      const val = parseFloat(categoryBudgetsInput[id]);
      parsedCategoryBudgets[id] = isNaN(val) || val < 0 ? 0 : val;
    });

    onSaveBudget({
      monthlyTotalBudget: Number(parsedTotal.toFixed(0)),
      categoryBudgets: parsedCategoryBudgets,
    });

    setIsSavedAlert(true);
    setTimeout(() => setIsSavedAlert(false), 3000);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    onAddCategory({
      name: newCatName.trim(),
      iconName: newCatIcon,
      color: newCatColor,
      bgColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
      borderColor: 'border-indigo-200 dark:border-indigo-800',
      isCustom: true,
    });

    setNewCatName('');
    setShowAddCatModal(false);
  };

  const allocatedSum = Object.values(categoryBudgetsInput).reduce((sum, val) => {
    const num = parseFloat(val);
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Student Budget Caps & Limits</span>
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Set your overall monthly allowance and fine-tune category caps to prevent end-of-month broke days
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-right">
            <span className="text-xs text-slate-400 uppercase font-semibold">Current Health</span>
            <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">{analytics.healthScore}/100</p>
          </div>
        </div>
      </div>

      {/* Main Budget Settings Card */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">Overall Monthly Budget</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total allowance limit for the current month</p>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <span className="text-base font-black absolute left-3.5 top-2 text-slate-400">₹</span>
              <input
                type="number"
                value={totalBudgetInput}
                onChange={(e) => setTotalBudgetInput(e.target.value)}
                className="w-full sm:w-44 pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-base font-extrabold text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={handleSaveAllBudgets}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>Save Limits</span>
            </button>
          </div>
        </div>

        {budgetError && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{budgetError}</span>
          </div>
        )}

        {isSavedAlert && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Budget caps updated successfully!</span>
          </div>
        )}

        {/* Budget Allocation Summary Bar */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Sum of Category Limits: </span>
            <span className="font-extrabold text-slate-900 dark:text-white">₹{allocatedSum.toFixed(0)}</span>
            <span className="text-slate-400 ml-1">/ ₹{parseFloat(totalBudgetInput || '0').toFixed(0)} Total</span>
          </div>
          {allocatedSum > parseFloat(totalBudgetInput || '0') && (
            <div className="flex items-center text-amber-600 dark:text-amber-400 font-semibold gap-1">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Category sum exceeds total monthly budget!</span>
            </div>
          )}
        </div>

        {/* Category Budget Sliders / Controls */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Category Specific Limits</h4>
            <button
              onClick={() => setShowAddCatModal(true)}
              className="flex items-center space-x-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Custom Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.categorySummaries.map((catSummary) => {
              const cat = catSummary.category;
              const iconNode = ICON_MAP[cat.iconName] || <Utensils className="w-4 h-4" />;
              const currentInputVal = categoryBudgetsInput[cat.id] || '0';

              let statusBadge = (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Safe ({catSummary.percentage}%)
                </span>
              );
              if (catSummary.status === 'exceeded') {
                statusBadge = (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                    Over Budget ({catSummary.percentage}%)
                  </span>
                );
              } else if (catSummary.status === 'critical') {
                statusBadge = (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                    Critical ({catSummary.percentage}%)
                  </span>
                );
              } else if (catSummary.status === 'warning') {
                statusBadge = (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Caution ({catSummary.percentage}%)
                  </span>
                );
              }

              return (
                <div
                  key={cat.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className={`p-2 rounded-lg ${cat.bgColor}`}>{iconNode}</div>
                      <div>
                        <h5 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{cat.name}</h5>
                        <p className="text-[11px] text-slate-400">
                          Spent: ₹{catSummary.spent.toFixed(0)}
                        </p>
                      </div>
                    </div>
                    {statusBadge}
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        catSummary.percentage >= 100
                          ? 'bg-rose-500'
                          : catSummary.percentage >= 80
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(catSummary.percentage, 100)}%` }}
                    />
                  </div>

                  {/* Budget Limit Input */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Category Budget Cap (₹):</span>
                    <input
                      type="number"
                      min="0"
                      value={currentInputVal}
                      onChange={(e) => handleCategoryBudgetChange(cat.id, e.target.value)}
                      className="w-24 px-2 py-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-right font-extrabold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Custom Category Modal */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Create Custom Category</h3>
            
            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Campus Laundry, Gaming"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(ICON_MAP).map((iconKey) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setNewCatIcon(iconKey)}
                      className={`p-2 rounded-xl border transition-all ${
                        newCatIcon === iconKey
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                      title={iconKey}
                    >
                      {ICON_MAP[iconKey]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Color Theme
                </label>
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="w-full h-10 rounded-xl cursor-pointer"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
