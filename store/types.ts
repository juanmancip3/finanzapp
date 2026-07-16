export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO string
  createdAt: string;
}

export interface UserSettings {
  monthlySalary: number;
  currency: string;
  currencySymbol: string;
  geminiApiKey: string;
  userName: string;
  onboardingCompleted: boolean;
}

export interface LifetimeResult {
  product: string;
  price: number;
  days: number;
  hours: number;
  minutes: number;
  totalHours: number;
  percentage: number; // % of monthly salary
  aiInsight: string;
  aiAlternatives: string[];
  aiReflection: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type TimePeriod = 'week' | 'month' | 'year';
