import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Expense, Category, BudgetConfig, FinancialReportConfig } from '../types/expense';
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';

export class PDFReportGenerator {
  /**
   * Generate a comprehensive financial report PDF
   */
  static async generateReport(
    expenses: Expense[],
    categories: Category[],
    budgetConfig: BudgetConfig,
    config: FinancialReportConfig
  ): Promise<void> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 20;

    // Title
    doc.setFontSize(24);
    doc.setTextColor(59, 130, 246);
    doc.text('CampusPay Financial Report', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Date range
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    const dateRange = `${format(parseISO(config.startDate), 'MMM dd, yyyy')} - ${format(parseISO(config.endDate), 'MMM dd, yyyy')}`;
    doc.text(dateRange, pageWidth / 2, yPos, { align: 'center' });
    yPos += 20;

    // Summary Section
    this.addSummarySection(doc, expenses, budgetConfig, pageWidth, yPos);
    yPos += 60;

    // Category Breakdown
    this.addCategoryBreakdown(doc, expenses, categories, pageWidth, yPos);
    yPos += 80;

    // Expense List
    this.addExpenseList(doc, expenses, categories, pageWidth, yPos, pageHeight);

    // Save PDF
    doc.save(`CampusPay_Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }

  /**
   * Add summary section to PDF
   */
  private static addSummarySection(
    doc: jsPDF,
    expenses: Expense[],
    budgetConfig: BudgetConfig,
    pageWidth: number,
    yPos: number
  ): void {
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const budgetRemaining = budgetConfig.monthlyTotalBudget - totalSpent;
    const budgetUsed = budgetConfig.monthlyTotalBudget > 0 ? (totalSpent / budgetConfig.monthlyTotalBudget) * 100 : 0;

    // Section title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Summary', 20, yPos);
    yPos += 10;

    // Summary cards
    const cardWidth = (pageWidth - 60) / 3;
    const cardHeight = 40;

    // Total Spent
    this.drawCard(doc, 20, yPos, cardWidth, cardHeight, 'Total Spent', `Rs. ${totalSpent.toFixed(2)}`, '#ef4444');

    // Budget Remaining
    this.drawCard(doc, 20 + cardWidth + 10, yPos, cardWidth, cardHeight, 'Budget Remaining', `Rs. ${budgetRemaining.toFixed(2)}`, budgetRemaining >= 0 ? '#10b981' : '#ef4444');

    // Budget Used
    this.drawCard(doc, 20 + (cardWidth + 10) * 2, yPos, cardWidth, cardHeight, 'Budget Used', `${budgetUsed.toFixed(1)}%`, budgetUsed <= 100 ? '#3b82f6' : '#ef4444');
  }

  /**
   * Draw a summary card
   */
  private static drawCard(
    doc: jsPDF,
    x: number,
    y: number,
    width: number,
    height: number,
    title: string,
    value: string,
    color: string
  ): void {
    // Card background
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(x, y, width, height, 5, 5, 'F');

    // Title
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(title, x + 10, y + 15);

    // Value
    doc.setFontSize(16);
    doc.setTextColor(parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16));
    doc.text(value, x + 10, y + 30);
  }

  /**
   * Add category breakdown section
   */
  private static addCategoryBreakdown(
    doc: jsPDF,
    expenses: Expense[],
    categories: Category[],
    pageWidth: number,
    yPos: number
  ): void {
    // Section title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Category Breakdown', 20, yPos);
    yPos += 10;

    // Calculate category totals
    const categoryTotals: Record<string, number> = {};
    expenses.forEach(exp => {
      categoryTotals[exp.categoryId] = (categoryTotals[exp.categoryId] || 0) + exp.amount;
    });

    // Table header
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Category', 20, yPos);
    doc.text('Amount', 120, yPos);
    doc.text('% of Total', 160, yPos);
    yPos += 8;

    // Separator line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 8;

    // Table rows
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    doc.setTextColor(0, 0, 0);

    categories.forEach(cat => {
      const amount = categoryTotals[cat.id] || 0;
      if (amount > 0 && totalSpent > 0) {
        const percentage = ((amount / totalSpent) * 100).toFixed(1);
        
        doc.text(cat.name, 20, yPos);
        doc.text(`Rs. ${amount.toFixed(2)}`, 120, yPos);
        doc.text(`${percentage}%`, 160, yPos);
        yPos += 7;
      }
    });
  }

  /**
   * Add expense list section
   */
  private static addExpenseList(
    doc: jsPDF,
    expenses: Expense[],
    categories: Category[],
    pageWidth: number,
    yPos: number,
    pageHeight: number
  ): void {
    // Section title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Expense Details', 20, yPos);
    yPos += 10;

    // Table header
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('Date', 20, yPos);
    doc.text('Description', 40, yPos);
    doc.text('Category', 100, yPos);
    doc.text('Amount', 160, yPos);
    yPos += 8;

    // Separator line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 8;

    // Table rows
    doc.setTextColor(0, 0, 0);
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    sortedExpenses.forEach((exp, index) => {
      // Check if we need a new page
      if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 20;
        
        // Re-add header on new page
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text('Date', 20, yPos);
        doc.text('Description', 40, yPos);
        doc.text('Category', 100, yPos);
        doc.text('Amount', 160, yPos);
        yPos += 8;
        doc.line(20, yPos, pageWidth - 20, yPos);
        yPos += 8;
        doc.setTextColor(0, 0, 0);
      }

      const category = categories.find(c => c.id === exp.categoryId);
      const formattedDate = format(parseISO(exp.date), 'MMM dd, yyyy');
      
      doc.setFontSize(8);
      doc.text(formattedDate, 20, yPos);
      doc.text(exp.title.substring(0, 25), 40, yPos);
      doc.text(category?.name || 'Unknown', 100, yPos);
      doc.text(`Rs. ${exp.amount.toFixed(2)}`, 160, yPos);
      yPos += 6;
    });
  }

  /**
   * Export expenses as CSV
   */
  static exportAsCSV(expenses: Expense[], categories: Category[]): void {
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Payment Method', 'Notes'];
    const rows = expenses.map(exp => {
      const category = categories.find(c => c.id === exp.categoryId);
      return [
        exp.date,
        `"${exp.title}"`,
        category?.name || 'Unknown',
        exp.amount.toFixed(2),
        exp.paymentMethod,
        `"${exp.notes || ''}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `CampusPay_Expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Capture a chart as image and add to PDF
   */
  static async captureChartAsImage(chartElementId: string): Promise<string> {
    const element = document.getElementById(chartElementId);
    if (!element) throw new Error('Chart element not found');

    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
    });

    return canvas.toDataURL('image/png');
  }

  /**
   * Generate report with charts
   */
  static async generateReportWithCharts(
    expenses: Expense[],
    categories: Category[],
    budgetConfig: BudgetConfig,
    config: FinancialReportConfig,
    chartElements: { [key: string]: string }
  ): Promise<void> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Title
    doc.setFontSize(24);
    doc.setTextColor(59, 130, 246);
    doc.text('CampusPay Financial Report', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Date range
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    const dateRange = `${format(parseISO(config.startDate), 'MMM dd, yyyy')} - ${format(parseISO(config.endDate), 'MMM dd, yyyy')}`;
    doc.text(dateRange, pageWidth / 2, yPos, { align: 'center' });
    yPos += 20;

    // Add charts if requested
    if (config.includeCharts) {
      for (const [chartName, elementId] of Object.entries(chartElements)) {
        try {
          const chartImage = await this.captureChartAsImage(elementId);
          const imgWidth = pageWidth - 40;
          const imgHeight = 100;
          
          doc.addImage(chartImage, 'PNG', 20, yPos, imgWidth, imgHeight);
          yPos += imgHeight + 15;
        } catch (error) {
          console.error(`Failed to capture chart ${chartName}:`, error);
        }
      }
    }

    // Add summary
    this.addSummarySection(doc, expenses, budgetConfig, pageWidth, yPos);
    yPos += 60;

    // Add expense list
    this.addExpenseList(doc, expenses, categories, pageWidth, yPos, doc.internal.pageSize.getHeight());

    // Save PDF
    doc.save(`CampusPay_Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }
}
