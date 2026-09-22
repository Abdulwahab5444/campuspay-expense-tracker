import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Calendar, BarChart3, PieChart } from 'lucide-react';
import { SpendingPredictor } from '../utils/spendingPredictions';
import { MonthlyComparisonAnalyzer } from '../utils/monthlyComparison';
import { Expense, Category, BudgetConfig } from '../types/expense';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface EnhancedAnalyticsProps {
  expenses: Expense[];
  categories: Category[];
  budgetConfig: BudgetConfig;
}

export const EnhancedAnalytics: React.FC<EnhancedAnalyticsProps> = ({
  expenses,
  categories,
  budgetConfig,
}) => {
  const [currentBalance, setCurrentBalance] = useState(budgetConfig.monthlyTotalBudget);
  const [prediction, setPrediction] = useState<ReturnType<typeof SpendingPredictor.predictEndOfMonth> | null>(null);
  const [velocity, setVelocity] = useState<ReturnType<typeof SpendingPredictor.calculateSpendingVelocity> | null>(null);
  const [comparisons, setComparisons] = useState<ReturnType<typeof MonthlyComparisonAnalyzer.generateComparisons>>([]);
  const [trends, setTrends] = useState<ReturnType<typeof MonthlyComparisonAnalyzer.identifyTrends>>([]);

  useEffect(() => {
    // Calculate current balance
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentMonthExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate >= monthStart && expDate <= today;
    });
    const spent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    setCurrentBalance(budgetConfig.monthlyTotalBudget - spent);

    // Generate predictions
    const pred = SpendingPredictor.predictEndOfMonth(expenses, budgetConfig, currentBalance);
    setPrediction(pred);

    // Calculate velocity
    const vel = SpendingPredictor.calculateSpendingVelocity(expenses);
    setVelocity(vel);

    // Generate monthly comparisons
    const comp = MonthlyComparisonAnalyzer.generateComparisons(expenses, categories, 6);
    setComparisons(comp);

    // Identify trends
    const trendData = MonthlyComparisonAnalyzer.identifyTrends(comp, categories);
    setTrends(trendData);
  }, [expenses, categories, budgetConfig]);

  const velocityData = velocity ? [
    { name: 'Week 1', amount: velocity.week1Avg },
    { name: 'Week 2', amount: velocity.week2Avg },
    { name: 'Week 3', amount: velocity.week3Avg },
    { name: 'Week 4', amount: velocity.week4Avg },
  ] : [];

  const comparisonData = comparisons.map(comp => ({
    month: new Date(comp.month + '-01').toLocaleDateString('en-US', { month: 'short' }),
    spent: comp.totalSpent,
  }));

  return (
    <div className="space-y-6">
      {/* Spending Prediction */}
      {prediction && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <TrendingUp size={20} />
            End-of-Month Prediction
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Projected Balance</p>
              <p className={`text-2xl font-bold mt-1 ${prediction.predictedEndOfMonthBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ₹{prediction.predictedEndOfMonthBalance.toFixed(0)}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Daily Average</p>
              <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-slate-100">
                ₹{prediction.dailyAverageSpend.toFixed(0)}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Days Remaining</p>
              <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-slate-100">
                {prediction.daysRemaining}
              </p>
            </div>
          </div>

          {prediction.recommendations.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Recommendations:</p>
              {prediction.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="text-blue-500">•</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Spending Velocity */}
      {velocity && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BarChart3 size={20} />
              Spending Velocity (Last 4 Weeks)
            </h3>
            <div className="flex items-center gap-2">
              {velocity.trend === 'increasing' && (
                <span className="flex items-center gap-1 text-red-600 text-sm">
                  <TrendingUp size={16} />
                  Increasing
                </span>
              )}
              {velocity.trend === 'decreasing' && (
                <span className="flex items-center gap-1 text-green-600 text-sm">
                  <TrendingDown size={16} />
                  Decreasing
                </span>
              )}
              {velocity.trend === 'stable' && (
                <span className="flex items-center gap-1 text-slate-600 text-sm">
                  <Minus size={16} />
                  Stable
                </span>
              )}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={velocityData}>
              <defs>
                <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`₹${value.toFixed(0)}`, 'Daily Spend']}
              />
              <Area type="monotone" dataKey="amount" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVelocity)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Monthly Comparison */}
      {comparisons.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Calendar size={20} />
            Monthly Spending Comparison
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`₹${value.toFixed(0)}`, 'Total Spent']}
              />
              <Bar dataKey="spent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Category Trends */}
      {trends.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <PieChart size={20} />
            Category Trends
          </h3>

          <div className="space-y-3">
            {trends.map((trend) => (
              <div key={trend.categoryId} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {trend.categoryName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{trend.categoryName}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Avg: ₹{trend.averageMonthlySpend.toFixed(0)}/month
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {trend.trend === 'increasing' && (
                    <span className="flex items-center gap-1 text-red-600 text-sm">
                      <TrendingUp size={16} />
                      Up
                    </span>
                  )}
                  {trend.trend === 'decreasing' && (
                    <span className="flex items-center gap-1 text-green-600 text-sm">
                      <TrendingDown size={16} />
                      Down
                    </span>
                  )}
                  {trend.trend === 'stable' && (
                    <span className="flex items-center gap-1 text-slate-600 text-sm">
                      <Minus size={16} />
                      Stable
                    </span>
                  )}
                  {trend.trend === 'volatile' && (
                    <span className="flex items-center gap-1 text-yellow-600 text-sm">
                      <Minus size={16} />
                      Volatile
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
