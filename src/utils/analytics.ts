import { Expense, Category, BudgetConfig, BudgetAlert } from '../types/expense';

export interface AnalyticsSummary {
  currentMonthSpent: number;
  totalBudget: number;
  remainingBudget: number;
  percentSpent: number;
  daysInMonth: number;
  daysElapsed: number;
  daysRemaining: number;
  dailySafeAllowance: number;
  projectedMonthEnd: number;
  isProjectedOverBudget: boolean;
  healthScore: number;
  categorySummaries: {
    category: Category;
    spent: number;
    budget: number;
    percentage: number;
    status: 'safe' | 'warning' | 'critical' | 'exceeded';
  }[];
  alerts: BudgetAlert[];
}

export function getCurrentMonthDateRange() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const daysInMonth = lastDay.getDate();
  const daysElapsed = Math.min(now.getDate(), daysInMonth);
  const daysRemaining = Math.max(daysInMonth - daysElapsed + 1, 1);

  return {
    year,
    month,
    monthName: now.toLocaleString('default', { month: 'long' }),
    firstDayStr: firstDay.toISOString().split('T')[0],
    lastDayStr: lastDay.toISOString().split('T')[0],
    daysInMonth,
    daysElapsed,
    daysRemaining,
  };
}

export function calculateAnalytics(
  expenses: Expense[],
  categories: Category[],
  budgetConfig: BudgetConfig
): AnalyticsSummary {
  const dateInfo = getCurrentMonthDateRange();

  // Filter expenses for current month
  const currentMonthExpenses = expenses.filter((e) => {
    const expDate = new Date(e.date);
    return (
      expDate.getFullYear() === dateInfo.year &&
      expDate.getMonth() === dateInfo.month
    );
  });

  const currentMonthSpent = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalBudget = budgetConfig.monthlyTotalBudget;
  const remainingBudget = totalBudget > 0 ? Math.max(totalBudget - currentMonthSpent, 0) : 0;
  const percentSpent = totalBudget > 0 ? Math.round((currentMonthSpent / totalBudget) * 100) : 0;

  // Daily Safe Allowance calculation
  const dailySafeAllowance = totalBudget > 0 ? Number((remainingBudget / dateInfo.daysRemaining).toFixed(2)) : 0;

  // Burn Rate Projection
  const avgDailySpent = dateInfo.daysElapsed > 0 ? currentMonthSpent / dateInfo.daysElapsed : 0;
  const projectedMonthEnd = Math.round(avgDailySpent * dateInfo.daysInMonth);
  const isProjectedOverBudget = totalBudget > 0 && projectedMonthEnd > totalBudget;

  // Category Breakdown & Alerts
  const categoryMap = new Map<string, Category>();
  categories.forEach((c) => categoryMap.set(c.id, c));

  const categorySpentMap: Record<string, number> = {};
  categories.forEach((c) => {
    categorySpentMap[c.id] = 0;
  });

  currentMonthExpenses.forEach((e) => {
    if (categorySpentMap[e.categoryId] !== undefined) {
      categorySpentMap[e.categoryId] += e.amount;
    } else {
      categorySpentMap[e.categoryId] = e.amount;
    }
  });

  const categorySummaries = categories.map((cat) => {
    const spent = categorySpentMap[cat.id] || 0;
    const catBudget = budgetConfig.categoryBudgets[cat.id] || 0;
    const percentage = catBudget > 0 ? Math.round((spent / catBudget) * 100) : 0;

    let status: 'safe' | 'warning' | 'critical' | 'exceeded' = 'safe';
    if (percentage >= 100) status = 'exceeded';
    else if (percentage >= 90) status = 'critical';
    else if (percentage >= 75) status = 'warning';

    return {
      category: cat,
      spent: Number(spent.toFixed(2)),
      budget: catBudget,
      percentage,
      status,
    };
  });

  // Generate Smart Alerts & Tips
  const alerts: BudgetAlert[] = [];

  // 1. Overall Budget Alerts
  if (totalBudget > 0) {
    if (percentSpent >= 100) {
      alerts.push({
        id: 'alert-overall-exceeded',
        type: 'exceeded',
        percentage: percentSpent,
        message: `Overall Monthly Budget Exceeded (${percentSpent}%)!`,
        tip: 'You have spent more than your monthly total budget cap. Consider pausing non-essential entertainment and shopping until next month.',
      });
    } else if (percentSpent >= 90) {
      alerts.push({
        id: 'alert-overall-critical',
        type: 'critical',
        percentage: percentSpent,
        message: `Critical: You've used ${percentSpent}% of your total budget!`,
        tip: `Only ₹${remainingBudget.toFixed(0)} remaining for the next ${dateInfo.daysRemaining} days. Safe daily limit is ₹${dailySafeAllowance.toFixed(0)}.`,
      });
    } else if (percentSpent >= 75) {
      alerts.push({
        id: 'alert-overall-warning',
        type: 'warning',
        percentage: percentSpent,
        message: `Caution: ${percentSpent}% of total monthly budget used.`,
        tip: `Keep an eye on expenses. Your recommended daily pace is ₹${dailySafeAllowance.toFixed(0)}/day.`,
      });
    }
  }

  // 2. Category specific alerts
  categorySummaries.forEach((summary) => {
    if (summary.budget > 0) {
      if (summary.percentage >= 100) {
        alerts.push({
          id: `alert-cat-${summary.category.id}-exceeded`,
          type: 'exceeded',
          categoryId: summary.category.id,
          categoryName: summary.category.name,
          percentage: summary.percentage,
          message: `Limit Reached: "${summary.category.name}" is over budget (${summary.percentage}%)`,
          tip: getStudentTipForCategory(summary.category.id, 'exceeded'),
        });
      } else if (summary.percentage >= 80) {
        alerts.push({
          id: `alert-cat-${summary.category.id}-warning`,
          type: 'warning',
          categoryId: summary.category.id,
          categoryName: summary.category.name,
          percentage: summary.percentage,
          message: `Warning: "${summary.category.name}" is at ${summary.percentage}% of limit`,
          tip: getStudentTipForCategory(summary.category.id, 'warning'),
        });
      }
    }
  });

  // 3. Financial Health Score (0 to 100)
  let healthScore = 100;
  if (percentSpent > 100) healthScore -= 40;
  else if (percentSpent > 90) healthScore -= 25;
  else if (percentSpent > 75) healthScore -= 10;

  if (isProjectedOverBudget) healthScore -= 15;

  const exceededCategories = categorySummaries.filter((c) => c.status === 'exceeded').length;
  healthScore -= exceededCategories * 10;

  healthScore = Math.max(Math.min(healthScore, 100), 10);

  return {
    currentMonthSpent: Number(currentMonthSpent.toFixed(2)),
    totalBudget,
    remainingBudget: Number(remainingBudget.toFixed(2)),
    percentSpent,
    daysInMonth: dateInfo.daysInMonth,
    daysElapsed: dateInfo.daysElapsed,
    daysRemaining: dateInfo.daysRemaining,
    dailySafeAllowance,
    projectedMonthEnd,
    isProjectedOverBudget,
    healthScore,
    categorySummaries,
    alerts,
  };
}

function getStudentTipForCategory(catId: string, level: 'warning' | 'exceeded'): string {
  switch (catId) {
    case 'food':
      return level === 'exceeded'
        ? 'Try using hostel meal plans, canteen discounts, or meal prep with roomies instead of takeaway food.'
        : 'Cook shared meals or stick to campus dining halls for the rest of the week.';
    case 'transport':
      return level === 'exceeded'
        ? 'Consider getting a student monthly transit pass or carpooling/biking with classmates.'
        : 'Walk for short campus trips to save daily auto or ride-share fares.';
    case 'education':
      return level === 'exceeded'
        ? 'Check your campus library, digital PDFs, or senior student book pass-downs for class reading.'
        : 'Borrow reference books from library reserves instead of buying new hardcovers.';
    case 'subs':
      return level === 'exceeded'
        ? 'Audit active digital subscriptions. Bundle student Spotify/Apple Music or share family plans.'
        : 'Cancel subscriptions you haven\'t used in the past 14 days.';
    case 'entertainment':
      return level === 'exceeded'
        ? 'Host movie nights in dorms or attend free campus club activities instead of paid venues.'
        : 'Look for student discount days at local theaters or sports halls.';
    case 'housing':
      return level === 'exceeded'
        ? 'Review hostel utility shares and split fixed room expenses evenly with roommates.'
        : 'Track electricity and shared room charges early to avoid month-end surprises.';
    case 'health':
      return level === 'exceeded'
        ? 'Check if your campus health center or student insurance covers basic medicines and checkups.'
        : 'Keep a small buffer for pharmacy essentials and checkups.';
    case 'utilities':
      return level === 'exceeded'
        ? 'Batch laundry runs and compare recharge plans with student discounts.'
        : 'Monitor mobile data and utility top-ups to avoid unexpected renewals.';
    default:
      return 'Review recent purchases in this category and prioritize essential needs.';
  }
}
