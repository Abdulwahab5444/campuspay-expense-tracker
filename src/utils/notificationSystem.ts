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
    const budgetUsed = (totalSpent / budgetConfig.monthlyTotalBudget) * 100;

    // Overall budget alerts
    if (budgetUsed >= 100) {
      notifications.push({
        id: `alert-${Date.now()}-budget-exceeded`,
        type: 'budget_exceeded',
        severity: 'critical',
        title: 'Budget Exceeded',
        message: `You have exceeded your monthly budget by ${totalSpent - budgetConfig.monthlyTotalBudget}.`,
        timestamp: today.toISOString(),
        isRead: false,
        actionUrl: 'budgets',
        metadata: { budgetUsed, totalSpent },
      });
    } else if (budgetUsed >= 90) {
      notifications.push({
        id: `alert-${Date.now()}-budget-warning`,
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
        id: `alert-${Date.now()}-budget-info`,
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

    // Category-specific alerts
    Object.entries(budgetConfig.categoryBudgets).forEach(([categoryId, budget]) => {
      const categoryExpenses = currentMonthExpenses.filter(exp => exp.categoryId === categoryId);
      const categorySpent = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const categoryUsed = budget > 0 ? (categorySpent / budget) * 100 : 0;

      if (categoryUsed >= 100) {
        const category = categories.find(c => c.id === categoryId);
        notifications.push({
          id: `alert-${Date.now()}-cat-${categoryId}-exceeded`,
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
          id: `alert-${Date.now()}-cat-${categoryId}-warning`,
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
          id: `alert-${Date.now()}-sub-${sub.id}`,
          type: 'subscription_due',
          severity: daysUntilRenewal <= 1 ? 'critical' : 'warning',
          title: `Subscription Renewal: ${sub.name}`,
          message: `Your ${sub.name} subscription will renew in ${daysUntilRenewal} day(s) for ${sub.amount}.`,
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
      const progress = (goal.currentAmount / goal.targetAmount) * 100;
      const previousMilestone = Math.floor(progress / 25) * 25;
      const currentMilestone = Math.floor(progress / 25) * 25;

      // Check if just reached a milestone (25%, 50%, 75%, 100%)
      if (progress >= 25 && progress < 26 && previousMilestone !== 25) {
        notifications.push({
          id: `alert-${Date.now()}-goal-${goal.id}-25`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Congratulations! You've reached 25% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 25 },
        });
      } else if (progress >= 50 && progress < 51 && previousMilestone !== 50) {
        notifications.push({
          id: `alert-${Date.now()}-goal-${goal.id}-50`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Halfway there! You've reached 50% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 50 },
        });
      } else if (progress >= 75 && progress < 76 && previousMilestone !== 75) {
        notifications.push({
          id: `alert-${Date.now()}-goal-${goal.id}-75`,
          type: 'savings_goal',
          severity: 'info',
          title: `Savings Milestone: ${goal.title}`,
          message: `Almost there! You've reached 75% of your ${goal.title} goal.`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 75 },
        });
      } else if (progress >= 100 && previousMilestone !== 100) {
        notifications.push({
          id: `alert-${Date.now()}-goal-${goal.id}-100`,
          type: 'savings_goal',
          severity: 'critical',
          title: `Goal Achieved: ${goal.title}`,
          message: `Amazing! You've reached your ${goal.title} goal!`,
          timestamp: today.toISOString(),
          isRead: false,
          actionUrl: 'savings',
          metadata: { goalId: goal.id, progress: 100 },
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
