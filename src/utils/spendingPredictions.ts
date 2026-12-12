import { Expense, BudgetConfig, SpendingPrediction } from '../types/expense';
import { endOfMonth, differenceInDays, startOfMonth, parseISO, subDays } from 'date-fns';

export class SpendingPredictor {
  /**
   * Predict end-of-month balance based on spending patterns
   */
  static predictEndOfMonth(
    expenses: Expense[],
    budgetConfig: BudgetConfig,
    currentBalance: number
  ): SpendingPrediction {
    const today = new Date();
    const monthEnd = endOfMonth(today);
    const monthStart = startOfMonth(today);
    const daysRemaining = differenceInDays(monthEnd, today) + 1;
    const daysElapsed = differenceInDays(today, monthStart) + 1;

    // Get current month expenses
    const currentMonthExpenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= monthStart && expDate <= today;
    });

    const totalSpent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const dailyAverageSpend = daysElapsed > 0 ? totalSpent / daysElapsed : 0;

    // Calculate projected daily spend (considering spending velocity)
    const recentExpenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      const sevenDaysAgo = subDays(today, 7);
      return expDate >= sevenDaysAgo && expDate <= today;
    });
    
    const recentDailyAverage = recentExpenses.length > 0 
      ? recentExpenses.reduce((sum, exp) => sum + exp.amount, 0) / 7
      : dailyAverageSpend;

    // Weight recent spending more heavily
    const projectedDailySpend = (dailyAverageSpend * 0.3) + (recentDailyAverage * 0.7);
    const projectedAdditionalSpend = projectedDailySpend * Math.max(daysRemaining - 1, 0);
    const projectedTotalSpend = totalSpent + projectedAdditionalSpend;
    const predictedEndOfMonthBalance = budgetConfig.monthlyTotalBudget > 0
      ? budgetConfig.monthlyTotalBudget - projectedTotalSpend
      : currentBalance - projectedAdditionalSpend;

    // Determine confidence based on data availability
    let confidence: 'high' | 'medium' | 'low' = 'low';
    if (daysElapsed >= 20 && currentMonthExpenses.length >= 10) {
      confidence = 'high';
    } else if (daysElapsed >= 10 && currentMonthExpenses.length >= 5) {
      confidence = 'medium';
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      predictedEndOfMonthBalance,
      budgetConfig.monthlyTotalBudget,
      projectedDailySpend,
      daysRemaining,
      confidence
    );

    return {
      predictedEndOfMonthBalance,
      dailyAverageSpend,
      projectedDailySpend,
      daysRemaining,
      confidence,
      recommendations,
    };
  }

  /**
   * Generate personalized recommendations based on predictions
   */
  private static generateRecommendations(
    predictedBalance: number,
    monthlyBudget: number,
    projectedDailySpend: number,
    daysRemaining: number,
    confidence: 'high' | 'medium' | 'low'
  ): string[] {
    const recommendations: string[] = [];

    if (monthlyBudget <= 0) {
      recommendations.push('Set your monthly budget in the Budgets tab to unlock accurate end-of-month surplus/deficit predictions.');
      return recommendations;
    }

    if (predictedBalance < 0) {
      recommendations.push(`Warning: You're projected to overspend by ₹${Math.abs(predictedBalance).toFixed(0)} this month.`);
      recommendations.push(`Reduce daily spending to ₹${(projectedDailySpend * 0.7).toFixed(0)} to stay on budget.`);
    } else if (predictedBalance < monthlyBudget * 0.1) {
      recommendations.push(`You're cutting it close! Only ₹${predictedBalance.toFixed(0)} projected remaining.`);
      recommendations.push(`Consider postponing non-essential purchases until next month.`);
    } else if (predictedBalance > monthlyBudget * 0.3) {
      recommendations.push(`Great job! You're on track to save ₹${predictedBalance.toFixed(0)} this month.`);
      recommendations.push(`Consider moving excess to your savings goals.`);
    }

    if (projectedDailySpend > (monthlyBudget / 30) * 1.5) {
      recommendations.push(`Your daily spending (₹${projectedDailySpend.toFixed(0)}) is 50% above your daily budget.`);
      recommendations.push(`Avoid impulse purchases for the next ${daysRemaining} days.`);
    }

    if (confidence === 'low') {
      recommendations.push(`Prediction confidence is low. Add more expenses for better accuracy.`);
    }

    // Weekend spending warning
    const today = new Date();
    const dayOfWeek = today.getDay();
    if (dayOfWeek === 5 || dayOfWeek === 6) { // Friday or Saturday
      recommendations.push(`Weekend ahead! Set a spending limit for social activities.`);
    }

    return recommendations;
  }

  /**
   * Calculate spending velocity (trend over time)
   */
  static calculateSpendingVelocity(expenses: Expense[]): {
    week1Avg: number;
    week2Avg: number;
    week3Avg: number;
    week4Avg: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  } {
    const today = new Date();
    const week1Start = subDays(today, 28);
    const week2Start = subDays(today, 21);
    const week3Start = subDays(today, 14);
    const week4Start = subDays(today, 7);

    const week1Expenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= week1Start && expDate < week2Start;
    });
    const week2Expenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= week2Start && expDate < week3Start;
    });
    const week3Expenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= week3Start && expDate < week4Start;
    });
    const week4Expenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= week4Start && expDate <= today;
    });

    const week1Avg = week1Expenses.reduce((sum, exp) => sum + exp.amount, 0) / 7;
    const week2Avg = week2Expenses.reduce((sum, exp) => sum + exp.amount, 0) / 7;
    const week3Avg = week3Expenses.reduce((sum, exp) => sum + exp.amount, 0) / 7;
    const week4Avg = week4Expenses.reduce((sum, exp) => sum + exp.amount, 0) / 7;

    // Determine trend safely even when older weeks have zero expenses
    const recentAvg = (week3Avg + week4Avg) / 2;
    const olderAvg = (week1Avg + week2Avg) / 2;
    const percentChange = olderAvg > 0
      ? ((recentAvg - olderAvg) / olderAvg) * 100
      : recentAvg > 0
      ? 100
      : 0;

    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (percentChange > 10) trend = 'increasing';
    else if (percentChange < -10) trend = 'decreasing';

    return {
      week1Avg,
      week2Avg,
      week3Avg,
      week4Avg,
      trend,
    };
  }
}
