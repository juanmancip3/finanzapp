import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, UserSettings } from './types';

interface FinanceState {
  transactions: Transaction[];
  settings: UserSettings;
  
  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  deleteTransaction: (id: string) => void;
  clearTransactions: () => void;
  
  // Settings actions
  updateSettings: (settings: Partial<UserSettings>) => void;
  
  // Computed
  getBalance: () => number;
  getMonthlyIncome: () => number;
  getMonthlyExpenses: () => number;
}

const DEFAULT_SETTINGS: UserSettings = {
  monthlySalary: 2000000,
  currency: 'COP',
  currencySymbol: '$',
  geminiApiKey: '',
  userName: '',
  onboardingCompleted: false,
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      transactions: [],
      settings: DEFAULT_SETTINGS,

      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
      },

      clearTransactions: () => set({ transactions: [] }),

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      getBalance: () => {
        const { transactions } = get();
        return transactions.reduce((acc, t) => {
          return t.type === 'income' ? acc + t.amount : acc - t.amount;
        }, 0);
      },

      getMonthlyIncome: () => {
        const { transactions } = get();
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return transactions
          .filter(t => t.type === 'income' && new Date(t.date) >= startOfMonth)
          .reduce((sum, t) => sum + t.amount, 0);
      },

      getMonthlyExpenses: () => {
        const { transactions } = get();
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return transactions
          .filter(t => t.type === 'expense' && new Date(t.date) >= startOfMonth)
          .reduce((sum, t) => sum + t.amount, 0);
      },
    }),
    {
      name: 'finanzapp-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
