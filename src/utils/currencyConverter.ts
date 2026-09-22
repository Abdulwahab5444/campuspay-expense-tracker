import Currency from 'currency.js';
import { Currency as CurrencyType, CurrencySettings } from '../types/expense';

export class CurrencyManager {
  private static currencySymbols: Record<CurrencyType, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'C$',
    AUD: 'A$',
    SGD: 'S$',
    AED: 'د.إ',
  };

  private static currencyNames: Record<CurrencyType, string> = {
    INR: 'Indian Rupee',
    USD: 'US Dollar',
    EUR: 'Euro',
    GBP: 'British Pound',
    CAD: 'Canadian Dollar',
    AUD: 'Australian Dollar',
    SGD: 'Singapore Dollar',
    AED: 'UAE Dirham',
  };

  /**
   * Format amount with currency symbol
   */
  static format(amount: number, currency: CurrencyType = 'INR'): string {
    const symbol = this.currencySymbols[currency];
    return Currency(amount, { symbol, precision: 2 }).format();
  }

  /**
   * Convert amount from one currency to another
   */
  static convert(
    amount: number,
    fromCurrency: CurrencyType,
    toCurrency: CurrencyType,
    settings: CurrencySettings
  ): number {
    if (fromCurrency === toCurrency) return amount;

    const fromRate = settings.exchangeRates[fromCurrency] || 1;
    const toRate = settings.exchangeRates[toCurrency] || 1;

    // Convert to base currency first, then to target
    const baseAmount = amount / fromRate;
    return baseAmount * toRate;
  }

  /**
   * Convert expense amount to base currency
   */
  static convertToBase(amount: number, expenseCurrency: CurrencyType, settings: CurrencySettings): number {
    if (!expenseCurrency || expenseCurrency === settings.baseCurrency) return amount;
    return this.convert(amount, expenseCurrency, settings.baseCurrency, settings);
  }

  /**
   * Get currency symbol
   */
  static getSymbol(currency: CurrencyType): string {
    return this.currencySymbols[currency];
  }

  /**
   * Get currency name
   */
  static getName(currency: CurrencyType): string {
    return this.currencyNames[currency];
  }

  /**
   * Get all available currencies
   */
  static getAvailableCurrencies(): Array<{ code: CurrencyType; name: string; symbol: string }> {
    return Object.entries(this.currencyNames).map(([code, name]) => ({
      code: code as CurrencyType,
      name,
      symbol: this.currencySymbols[code as CurrencyType],
    }));
  }

  /**
   * Update exchange rates (would typically fetch from API)
   */
  static async updateExchangeRates(settings: CurrencySettings): Promise<CurrencySettings> {
    // In a real app, this would fetch from an API like exchangerate-api.com
    // For now, we'll return the same rates with an updated timestamp
    // You can integrate with a free API like:
    // https://api.exchangerate-api.com/v4/latest/INR
    
    try {
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${settings.baseCurrency}`);
      const data = await response.json();
      
      const newRates: Record<CurrencyType, number> = {
        INR: 1,
        USD: data.rates.USD || 0.012,
        EUR: data.rates.EUR || 0.011,
        GBP: data.rates.GBP || 0.0095,
        CAD: data.rates.CAD || 0.016,
        AUD: data.rates.AUD || 0.018,
        SGD: data.rates.SGD || 0.016,
        AED: data.rates.AED || 0.044,
      };

      return {
        ...settings,
        exchangeRates: newRates,
        lastUpdated: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Failed to update exchange rates:', error);
      return settings;
    }
  }

  /**
   * Calculate total in base currency from mixed currency expenses
   */
  static calculateTotalInBaseCurrency(
    expenses: Array<{ amount: number; currency?: CurrencyType }>,
    settings: CurrencySettings
  ): number {
    return expenses.reduce((total, exp) => {
      const amountInBase = this.convertToBase(
        exp.amount,
        exp.currency || settings.baseCurrency,
        settings
      );
      return total + amountInBase;
    }, 0);
  }

  /**
   * Format amount with base currency if auto-convert is enabled
   */
  static formatWithAutoConvert(
    amount: number,
    expenseCurrency: CurrencyType | undefined,
    settings: CurrencySettings
  ): string {
    if (settings.autoConvert && expenseCurrency && expenseCurrency !== settings.baseCurrency) {
      const convertedAmount = this.convertToBase(amount, expenseCurrency, settings);
      return `${this.format(amount, expenseCurrency)} (${this.format(convertedAmount, settings.baseCurrency)})`;
    }
    return this.format(amount, expenseCurrency || settings.baseCurrency);
  }
}
