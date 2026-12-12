import { RecurringExpenseRule, Expense, RecurrenceFrequency } from '../types/expense';
import { addDays, addWeeks, addMonths, addQuarters, addYears, startOfDay, isBefore, isAfter, isSameDay, parseISO, format } from 'date-fns';

export class RecurringExpenseManager {
  /**
   * Generate expenses from recurring rules that are due
   */
  static generateExpenses(
    rules: RecurringExpenseRule[],
    existingExpenses: Expense[],
    asOfDate: Date = new Date()
  ): Expense[] {
    const newExpenses: Expense[] = [];
    const targetDay = startOfDay(asOfDate);

    for (const rule of rules) {
      if (!rule.isActive || rule.amount <= 0 || !rule.startDate) continue;

      const startDay = startOfDay(parseISO(rule.startDate));
      const endDay = rule.endDate ? startOfDay(parseISO(rule.endDate)) : null;

      // Determine the next due date: if never generated, startDate itself is the first due date
      const nextDueDate = rule.lastGeneratedDate
        ? this.calculateNextDueDate(rule.frequency, parseISO(rule.lastGeneratedDate))
        : startDay;

      if (!nextDueDate) continue;
      if (endDay && isAfter(nextDueDate, endDay)) continue;

      // Generate if due today or earlier
      if (!isAfter(nextDueDate, targetDay)) {
        const nextDueStr = format(nextDueDate, 'yyyy-MM-dd');
        const expenseExists = existingExpenses.some(
          exp => exp.recurringRuleId === rule.id && exp.date === nextDueStr
        );

        if (!expenseExists) {
          const newExpense: Expense = {
            id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            title: rule.title,
            amount: rule.amount,
            categoryId: rule.categoryId,
            date: nextDueStr,
            paymentMethod: rule.paymentMethod,
            notes: rule.notes ? `${rule.notes} (Recurring)` : '(Recurring)',
            isRecurring: true,
            recurringRuleId: rule.id,
            currency: rule.currency,
            tags: ['Recurring'],
          };
          newExpenses.push(newExpense);
        }
      }
    }

    return newExpenses;
  }

  /**
   * Calculate the next due date based on frequency
   */
  static calculateNextDueDate(frequency: RecurrenceFrequency, fromDate: Date): Date | null {
    const from = startOfDay(fromDate);
    
    switch (frequency) {
      case 'daily':
        return addDays(from, 1);
      case 'weekly':
        return addWeeks(from, 1);
      case 'biweekly':
        return addWeeks(from, 2);
      case 'monthly':
        return addMonths(from, 1);
      case 'quarterly':
        return addQuarters(from, 1);
      case 'yearly':
        return addYears(from, 1);
      default:
        return null;
    }
  }

  /**
   * Get all upcoming recurring expenses in the next N days
   */
  static getUpcomingExpenses(
    rules: RecurringExpenseRule[],
    daysAhead: number = 30
  ): Array<{ rule: RecurringExpenseRule; nextDate: Date }> {
    const upcoming: Array<{ rule: RecurringExpenseRule; nextDate: Date }> = [];
    const today = startOfDay(new Date());
    const futureDate = addDays(today, daysAhead);

    for (const rule of rules) {
      if (!rule.isActive) continue;

      const lastGenerated = rule.lastGeneratedDate 
        ? parseISO(rule.lastGeneratedDate)
        : parseISO(rule.startDate);
      
      let nextDate = this.calculateNextDueDate(rule.frequency, lastGenerated);
      
      // Find the first occurrence within the date range
      while (nextDate && isBefore(nextDate, today)) {
        nextDate = this.calculateNextDueDate(rule.frequency, nextDate);
      }

      if (nextDate && !isAfter(nextDate, futureDate)) {
        upcoming.push({ rule, nextDate });
      }
    }

    return upcoming.sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime());
  }

  /**
   * Calculate total monthly recurring expenses
   */
  static calculateMonthlyRecurringTotal(rules: RecurringExpenseRule[]): number {
    let total = 0;
    
    for (const rule of rules) {
      if (!rule.isActive) continue;
      
      switch (rule.frequency) {
        case 'daily':
          total += rule.amount * 30;
          break;
        case 'weekly':
          total += rule.amount * 4;
          break;
        case 'biweekly':
          total += rule.amount * 2;
          break;
        case 'monthly':
          total += rule.amount;
          break;
        case 'quarterly':
          total += rule.amount / 3;
          break;
        case 'yearly':
          total += rule.amount / 12;
          break;
      }
    }
    
    return total;
  }

  /**
   * Update the last generated date for a rule
   */
  static updateLastGeneratedDate(rule: RecurringExpenseRule, date: Date): RecurringExpenseRule {
    return {
      ...rule,
      lastGeneratedDate: date.toISOString().split('T')[0],
    };
  }
}
