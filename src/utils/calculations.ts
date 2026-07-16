import { Transaction, LifetimeResult } from '../store/types';

// Working hours per month (8hrs/day * 22 working days)
const WORKING_HOURS_PER_MONTH = 176;
const WORKING_DAYS_PER_MONTH = 22;

export function calculateHourlyRate(monthlySalary: number): number {
  return monthlySalary / WORKING_HOURS_PER_MONTH;
}

export function calculateMinuteRate(monthlySalary: number): number {
  return calculateHourlyRate(monthlySalary) / 60;
}

export function calculateLifetimeCost(
  price: number,
  monthlySalary: number
): { days: number; hours: number; minutes: number; totalHours: number; percentage: number } {
  const hourlyRate = calculateHourlyRate(monthlySalary);
  const totalHours = price / hourlyRate;
  const days = Math.floor(totalHours / 8); // 8-hour work days
  const remainingHours = Math.floor(totalHours % 8);
  const minutes = Math.round((totalHours % 1) * 60);
  const percentage = (price / monthlySalary) * 100;

  return {
    days,
    hours: remainingHours,
    minutes,
    totalHours: Math.round(totalHours * 10) / 10,
    percentage: Math.round(percentage * 10) / 10,
  };
}

export function formatCurrency(amount: number, symbol: string = '$'): string {
  const formatted = Math.abs(amount)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${symbol}${formatted}`;
}

export function formatCurrencyShort(amount: number, symbol: string = '$'): string {
  if (amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(0)}K`;
  }
  return `${symbol}${amount.toFixed(0)}`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 18) return 'Buenas tardes';
  return 'Buenas noches';
}

export function getMonthName(date: Date = new Date()): string {
  return date.toLocaleDateString('es-CO', { month: 'long' });
}

export function getWeekDayName(date: Date): string {
  return date.toLocaleDateString('es-CO', { weekday: 'short' });
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: 'week' | 'month' | 'year'
): Transaction[] {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  return transactions.filter(t => new Date(t.date) >= startDate);
}

export function getTotalByType(
  transactions: Transaction[],
  type: 'income' | 'expense'
): number {
  return transactions
    .filter(t => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getSpendingByCategory(
  transactions: Transaction[]
): { category: string; total: number; color: string }[] {
  const expenses = transactions.filter(t => t.type === 'expense');
  const grouped: Record<string, number> = {};

  expenses.forEach(t => {
    grouped[t.category] = (grouped[t.category] || 0) + t.amount;
  });

  return Object.entries(grouped)
    .map(([category, total]) => ({
      category,
      total,
      color: '', // Will be filled by the component using getCategoryColor
    }))
    .sort((a, b) => b.total - a.total);
}

export function getSpendingByDayOfWeek(
  transactions: Transaction[]
): { day: string; total: number }[] {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const grouped: Record<number, number> = {};

  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      let dayIndex = new Date(t.date).getDay() - 1;
      if (dayIndex === -1) dayIndex = 6; // Sunday
      grouped[dayIndex] = (grouped[dayIndex] || 0) + t.amount;
    });

  return days.map((day, index) => ({
    day,
    total: grouped[index] || 0,
  }));
}

export function getDailySpendingTrend(
  transactions: Transaction[],
  days: number = 30
): { date: string; total: number }[] {
  const now = new Date();
  const result: { date: string; total: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayTotal = transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(dateStr))
      .reduce((sum, t) => sum + t.amount, 0);

    result.push({ date: dateStr, total: dayTotal });
  }

  return result;
}
