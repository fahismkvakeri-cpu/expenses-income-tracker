export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  ACCOUNT = 'account'
}

export enum Category {
  // Expense Categories
  FOOD = 'Food',
  TRANSPORT = 'Transport',
  UTILITIES = 'Utilities',
  ENTERTAINMENT = 'Entertainment',
  SHOPPING = 'Shopping',
  HEALTH = 'Health',
  HOUSING = 'Housing',
  EDUCATION = 'Education',
  // Income Categories
  SALARY = 'Salary',
  FREELANCE = 'Freelance',
  INVESTMENT = 'Investment',
  GIFT = 'Gift',
  REFUND = 'Refund',
  // General
  OTHER = 'Other'
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  date: string; // ISO Date string YYYY-MM-DD
  paymentMethod: PaymentMethod;
  createdAt: number;
}
