import { BudgetAlertNotification, Expense, BudgetConfig, Category, Subscription, SavingsGoal } from '../types/expense';
import { differenceInDays, addDays, parseISO, isToday, isBefore } from 'date-fns';

export class NotificationManager {
  /**
   * Check for budget alerts and generate notifications
   */
  static checkBudgetAlerts(
    expenses: Expense[],
    budgetConfig: BudgetConfig,
    categories: Category[]
  ): BudgetAlertNotification[] {
    const notifications: BudgetAlertNotification[] = [];
    const today = new Date();

    // Get current month expenses
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentMonthExpenses = expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return expDate >= currentMonthStart && expDate <= today;
    });

    const totalSpent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    // Overall budget alerts (only when user has configured a monthly budget)
    if (budgetConfig.monthlyTotalBudget > 0) {
      const budgetUsed = (totalSpent / budgetConfig.monthlyTotalBudget) * 100;

      if (budgetUsed >= 100) {
        notifications.push({
          id: `alert-${monthKey}-budget-exceeded`,
          type: 'budget_exceeded',
          severity: 'critical',
          title: 'Budget Exceeded',
          message: `You have exceeded your monthly budget by ₹${(totalSpent - budgetConfig.monthlyTotalBudget).toFixed(0)}.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'budgets',
          metadata: { budgetUsed, totalSpent },
        });
      } else if (budgetUsed >= 90) {
        notifications.push({
          id: `alert-${monthKey}-budget-warning`,
          type: 'budget_warning',
          severity: 'warning',
          title: 'Budget Warning',
          message: `You have used ${budgetUsed.toFixed(0)}% of your monthly budget.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'budgets',
          metadata: { budgetUsed, remaining: budgetConfig.monthlyTotalBudget - totalSpent },
        });
      } else if (budgetUsed >= 75) {
        notifications.push({
          id: `alert-${monthKey}-budget-info`,
          type: 'budget_warning',
          severity: 'info',
          title: 'Budget Update',
          message: `You have used ${budgetUsed.toFixed(0)}% of your monthly budget.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'budgets',
          metadata: { budgetUsed },
        });
      }
    }

    // Category-specific alerts
    Object.entries(budgetConfig.categoryBudgets).forEach(([categoryId, budget]) => {
      if (budget <= 0) return;
      const categoryExpenses = currentMonthExpenses.filter(exp => exp.categoryId === categoryId);
      const categorySpent = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const categoryUsed = (categorySpent / budget) * 100;

      if (categoryUsed >= 100) {
        const category = categories.find(c => c.id === categoryId);
        notifications.push({
          id: `alert-${monthKey}-cat-${categoryId}-exceeded`,
          type: 'budget_exceeded',
          severity: 'critical',
          title: `${category?.name || 'Category'} Budget Exceeded`,
          message: `You have exceeded your ${category?.name || 'category'} budget.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'budgets',
          metadata: { categoryId, categoryUsed, categorySpent },
        });
      } else if (categoryUsed >= 80) {
        const category = categories.find(c => c.id === categoryId);
        notifications.push({
          id: `alert-${monthKey}-cat-${categoryId}-warning`,
          type: 'budget_warning',
          severity: 'warning',
          title: `${category?.name || 'Category'} Budget Warning`,
          message: `You have used ${categoryUsed.toFixed(0)}% of your ${category?.name || 'category'} budget.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'budgets',
          metadata: { categoryId, categoryUsed },
        });
      }
    });

    return notifications;
  }

  /**
   * Check for subscription renewal reminders
   */
  static checkSubscriptionReminders(subscriptions: Subscription[]): BudgetAlertNotification[] {
    const notifications: BudgetAlertNotification[] = [];
    const today = new Date();

    subscriptions.forEach(sub => {
      if (sub.status !== 'active') return;

      const renewalDate = parseISO(sub.nextRenewalDate);
      const daysUntilRenewal = differenceInDays(renewalDate, today);

      if (sub.remindDaysBefore && daysUntilRenewal <= sub.remindDaysBefore && daysUntilRenewal >= 0) {
        notifications.push({
          id: `alert-sub-${sub.id}-${sub.nextRenewalDate}`,
          type: 'subscription_due',
          severity: daysUntilRenewal <= 1 ? 'critical' : 'warning',
          title: `Subscription Renewal: ${sub.name}`,
          message: `Your ${sub.name} subscription will renew in ${daysUntilRenewal} day(s) for ₹${sub.amount}.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'subscriptions',
          metadata: { subscriptionId: sub.id, amount: sub.amount, renewalDate: sub.nextRenewalDate },
        });
      }
    });

    return notifications;
  }

  /**
   * Check for savings goal milestones
   */
  static checkSavingsGoals(goals: SavingsGoal[]): BudgetAlertNotification[] {
    const notifications: BudgetAlertNotification[] = [];
    const today = new Date();

    goals.forEach(goal => {
      if (goal.targetAmount <= 0) return;
      const progress = (goal.currentAmount / goal.targetAmount) * 100;

      if (progress >= 100) {
        notifications.push({
          id: `alert-goal-${goal.id}-100`,
          type: 'savings_goal',
          severity: 'info',
          title: `Goal Achieved: ${goal.title}`,
          message: `Amazing! You've reached your ${goal.title} goal!`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 100 },
        });
      } else if (progress >= 75) {
        notifications.push({
          id: `alert-goal-${goal.id}-75`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Almost there! You've reached ${Math.floor(progress)}% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 75 },
        });
      } else if (progress >= 50) {
        notifications.push({
          id: `alert-goal-${goal.id}-50`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Halfway there! You've reached ${Math.floor(progress)}% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 50 },
        });
      } else if (progress >= 25) {
        notifications.push({
          id: `alert-goal-${goal.id}-25`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Great start! You've reached ${Math.floor(progress)}% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 25 },
        });
      }
    });

    return notifications;
  }

  /**
   * Mark notification as read
   */
  static markAsRead(notifications: BudgetAlertNotification[], notificationId: string): BudgetAlertNotification[] {
    return notifications.map(notif =>
      notif.id === notificationId ? { ...notif, isRead: true } : notif
    );
  }

  /**
   * Mark all notifications as read
   */
  static markAllAsRead(notifications: BudgetAlertNotification[]): BudgetAlertNotification[] {
    return notifications.map(notif => ({ ...notif, isRead: true }));
  }

  /**
   * Delete notification
   */
  static deleteNotification(notifications: BudgetAlertNotification[], notificationId: string): BudgetAlertNotification[] {
    return notifications.filter(notif => notif.id !== notificationId);
  }

  /**
   * Get unread notifications count
   */
  static getUnreadCount(notifications: BudgetAlertNotification[]): number {
    return notifications.filter(notif => !notif.isRead).length;
  }

  /**
   * Get notifications by severity
   */
  static getBySeverity(notifications: BudgetAlertNotification[], severity: 'info' | 'warning' | 'critical'): BudgetAlertNotification[] {
    return notifications.filter(notif => notif.severity === severity);
  }
}
