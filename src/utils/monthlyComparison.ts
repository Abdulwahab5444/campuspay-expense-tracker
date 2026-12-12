import { Expense, Category, MonthlyComparison } from '../types/expense';
import { startOfMonth, endOfMonth, subMonths, format, parseISO } from 'date-fns';

export class MonthlyComparisonAnalyzer {
  /**
   * Generate monthly comparison data for the last N months
   */
  static generateComparisons(
    expenses: Expense[],
    categories: Category[],
    monthsToCompare: number = 6,
    monthlyBudget: number = 0
  ): MonthlyComparison[] {
    const comparisons: MonthlyComparison[] = [];
    const today = new Date();

    for (let i = 0; i < monthsToCompare; i++) {
      const monthDate = subMonths(today, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);
      const monthKey = format(monthDate, 'yyyy-MM');

      // Get expenses for this month
      const monthExpenses = expenses.filter(exp => {
        const expDate = parseISO(exp.date);
        return expDate >= monthStart && expDate <= monthEnd;
      });

      const totalSpent = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

      // Calculate category breakdown
      const categoryBreakdown: Record<string, number> = {};
      monthExpenses.forEach(exp => {
        categoryBreakdown[exp.categoryId] = (categoryBreakdown[exp.categoryId] || 0) + exp.amount;
      });

      const budgetCompliance = monthlyBudget > 0
        ? Math.max(0, Math.min(100, Math.round((1 - Math.max(0, totalSpent - monthlyBudget) / monthlyBudget) * 100)))
        : 100;

      const savingsRate = monthlyBudget > 0
        ? Math.round(((monthlyBudget - totalSpent) / monthlyBudget) * 100)
        : 0;

      comparisons.push({
        month: monthKey,
        totalSpent,
        categoryBreakdown,
        budgetCompliance,
        savingsRate,
      });
    }

    return comparisons.reverse(); // Chronological order (oldest to newest)
  }

  /**
   * Compare two months and identify spending changes
   */
  static compareMonths(
    currentMonth: MonthlyComparison,
    previousMonth: MonthlyComparison,
    categories: Category[]
  ): {
    totalChange: number;
    totalChangePercent: number;
    categoryChanges: Array<{
      categoryId: string;
      categoryName: string;
      currentAmount: number;
      previousAmount: number;
      change: number;
      changePercent: number;
    }>;
  } {
    const totalChange = currentMonth.totalSpent - previousMonth.totalSpent;
    const totalChangePercent = previousMonth.totalSpent > 0 
      ? ((totalChange / previousMonth.totalSpent) * 100)
      : 0;

    const categoryChanges = categories.map(cat => {
      const currentAmount = currentMonth.categoryBreakdown[cat.id] || 0;
      const previousAmount = previousMonth.categoryBreakdown[cat.id] || 0;
      const change = currentAmount - previousAmount;
      const changePercent = previousAmount > 0 ? ((change / previousAmount) * 100) : 0;

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        currentAmount,
        previousAmount,
        change,
        changePercent,
      };
    });

    return {
      totalChange,
      totalChangePercent,
      categoryChanges,
    };
  }

  /**
   * Identify spending trends across categories
   */
  static identifyTrends(
    comparisons: MonthlyComparison[],
    categories: Category[]
  ): Array<{
    categoryId: string;
    categoryName: string;
    trend: 'increasing' | 'decreasing' | 'stable' | 'volatile';
    averageMonthlySpend: number;
    highestMonth: string;
    lowestMonth: string;
  }> {
    const trends = categories.map(cat => {
      const monthlyAmounts = comparisons.map(comp => comp.categoryBreakdown[cat.id] || 0);
      const averageMonthlySpend = monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
      
      const maxAmount = Math.max(...monthlyAmounts);
      const minAmount = Math.min(...monthlyAmounts);
      const highestMonthIndex = monthlyAmounts.indexOf(maxAmount);
      const lowestMonthIndex = monthlyAmounts.indexOf(minAmount);

      // Determine trend (comparisons are chronological: oldest -> newest)
      const recentSlice = monthlyAmounts.slice(-2);
      const olderSlice = monthlyAmounts.slice(0, -2);
      const recentAvg = recentSlice.length > 0 ? recentSlice.reduce((a, b) => a + b, 0) / recentSlice.length : 0;
      const olderAvg = olderSlice.length > 0 ? olderSlice.reduce((a, b) => a + b, 0) / olderSlice.length : 0;
      const percentChange = olderAvg > 0
        ? ((recentAvg - olderAvg) / olderAvg) * 100
        : recentAvg > 0
        ? 100
        : 0;

      let trend: 'increasing' | 'decreasing' | 'stable' | 'volatile' = 'stable';
      if (percentChange > 15) trend = 'increasing';
      else if (percentChange < -15) trend = 'decreasing';
      else if (averageMonthlySpend > 0 && (maxAmount - minAmount) / averageMonthlySpend > 0.5) trend = 'volatile';

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        trend,
        averageMonthlySpend,
        highestMonth: comparisons[highestMonthIndex].month,
        lowestMonth: comparisons[lowestMonthIndex].month,
      };
    });

    return trends;
  }

  /**
   * Get category spending insights
   */
  static getCategoryInsights(
    comparisons: MonthlyComparison[],
    categoryId: string,
    categoryName: string
  ): {
    totalSpent: number;
    averageMonthly: number;
    trend: 'up' | 'down' | 'stable';
    peakMonth: string;
    recommendations: string[];
  } {
    const monthlyAmounts = comparisons.map(comp => comp.categoryBreakdown[categoryId] || 0);
    const totalSpent = monthlyAmounts.reduce((a, b) => a + b, 0);
    const averageMonthly = totalSpent / monthlyAmounts.length;

    // Calculate trend (chronological: oldest -> newest)
    const recent = monthlyAmounts.slice(-2);
    const older = monthlyAmounts.slice(0, -2);
    const recentAvg = recent.length > 0 ? recent.reduce((a, b) => a + b, 0) / recent.length : 0;
    const olderAvg = older.length > 0 ? older.reduce((a, b) => a + b, 0) / older.length : 0;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    const percentChange = olderAvg > 0
      ? ((recentAvg - olderAvg) / olderAvg) * 100
      : recentAvg > 0
      ? 100
      : 0;
    if (percentChange > 10) trend = 'up';
    else if (percentChange < -10) trend = 'down';

    const peakMonthIndex = monthlyAmounts.indexOf(Math.max(...monthlyAmounts));
    const peakMonth = comparisons[peakMonthIndex].month;

    // Generate recommendations
    const recommendations: string[] = [];
    if (trend === 'up' && percentChange > 20) {
      recommendations.push(`Spending on ${categoryName} is increasing rapidly. Review recent purchases.`);
    }
    if (averageMonthly > 1000) {
      recommendations.push(`${categoryName} accounts for a significant portion of your budget.`);
    }
    if (trend === 'down') {
      recommendations.push(`Great job! You've reduced spending on ${categoryName}.`);
    }

    return {
      totalSpent,
      averageMonthly,
      trend,
      peakMonth,
      recommendations,
    };
  }
}
