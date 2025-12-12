import React, { useState, useEffect } from 'react';
import { Transaction, Category, TransactionType, PaymentMethod } from './types';
import { parseTransactionWithGemini } from './services/geminiService';

// Icons
const PlusIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
const TrashIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const SparklesIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>;
const WalletIcon = () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>; // Card
const CashIcon = () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>; // Cash
const BankIcon = () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>; // Account

// Helper to get method icon
const MethodIcon = ({ method }: { method: PaymentMethod }) => {
  switch (method) {
    case PaymentMethod.CASH: return <CashIcon />;
    case PaymentMethod.CARD: return <WalletIcon />;
    case PaymentMethod.ACCOUNT: return <BankIcon />;
    default: return <WalletIcon />;
  }
};

// Category Colors for the Glass UI
const categoryColorMap: Record<string, string> = {
  // Expenses
  [Category.FOOD]: 'bg-orange-500/20 text-orange-200 border-orange-500/30',
  [Category.TRANSPORT]: 'bg-blue-500/20 text-blue-200 border-blue-500/30',
  [Category.UTILITIES]: 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30',
  [Category.ENTERTAINMENT]: 'bg-purple-500/20 text-purple-200 border-purple-500/30',
  [Category.SHOPPING]: 'bg-pink-500/20 text-pink-200 border-pink-500/30',
  [Category.HEALTH]: 'bg-red-500/20 text-red-200 border-red-500/30',
  [Category.HOUSING]: 'bg-teal-500/20 text-teal-200 border-teal-500/30',
  [Category.EDUCATION]: 'bg-indigo-500/20 text-indigo-200 border-indigo-500/30',
  // Income
  [Category.SALARY]: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30',
  [Category.FREELANCE]: 'bg-lime-500/20 text-lime-200 border-lime-500/30',
  [Category.INVESTMENT]: 'bg-green-500/20 text-green-200 border-green-500/30',
  [Category.GIFT]: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/30',
  [Category.REFUND]: 'bg-teal-500/20 text-teal-200 border-teal-500/30',
  // Default
  [Category.OTHER]: 'bg-gray-500/20 text-gray-200 border-gray-500/30',
};

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('expenses'); // Keeping key 'expenses' for backward compatibility, or migrate
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration logic for old data format
        const migrated = parsed.map((item: any) => ({
          ...item,
          type: item.type || TransactionType.EXPENSE,
          paymentMethod: item.paymentMethod || PaymentMethod.CARD
        }));
        setTransactions(migrated);
      } catch (e) {
        console.error("Failed to parse transactions", e);
      }
    }
  }, []);

  // Save to local storage whenever transactions change
  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(transactions));
  }, [transactions]);

  const handleAddTransaction = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await parseTransactionWithGemini(input);
      
      if (result) {
        const newTransaction: Transaction = {
          id: crypto.randomUUID(),
          ...result,
          createdAt: Date.now()
        };
        setTransactions(prev => [newTransaction, ...prev]);
        setInput('');
      } else {
        setError("Couldn't understand that. Try 'Lunch $15 cash' or 'Salary $2000'.");
      }
    } catch (err) {
      setError("AI Service unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(e => e.id !== id));
  };

  // Calculate Totals
  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalBalance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-gray-100 overflow-x-hidden relative">
      
      {/* Background Ambient Glows */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-md mx-auto min-h-screen flex flex-col p-4 sm:p-6">
        
        {/* Header Summary Card */}
        <header className="mb-8 mt-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-cyan-200">
                SmartSpend
              </h1>
              <p className="text-sm text-gray-400">Track Wealth & Spending</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
             <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="text-xs text-emerald-400 font-medium uppercase tracking-wider mb-1">Income</div>
                <div className="text-lg font-mono font-bold text-emerald-300">+${totalIncome.toFixed(2)}</div>
             </div>
             <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="text-xs text-red-400 font-medium uppercase tracking-wider mb-1">Expense</div>
                <div className="text-lg font-mono font-bold text-red-300">-${totalExpense.toFixed(2)}</div>
             </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl p-4 border border-white/10 backdrop-blur-md">
            <div className="text-xs text-gray-300 uppercase tracking-widest mb-1">Total Balance</div>
            <div className={`text-3xl font-mono font-bold ${totalBalance >= 0 ? 'text-white' : 'text-red-300'}`}>
               {totalBalance < 0 ? '-' : ''}${Math.abs(totalBalance).toFixed(2)}
            </div>
          </div>
        </header>

        {/* Input Section - Glassmorphism */}
        <section className="mb-8">
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl opacity-30 blur group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
              <label className="block text-xs font-medium text-cyan-300 mb-2 flex items-center gap-1">
                <SparklesIcon />
                AI ENTRY
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. Salary $3000 to account, Lunch $25 card..."
                className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 resize-none h-24 text-lg"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddTransaction();
                  }
                }}
              />
              <div className="flex justify-between items-center mt-3">
                <span className="text-xs text-gray-500">
                  {loading ? 'Thinking...' : 'Press Enter to save'}
                </span>
                <button
                  onClick={handleAddTransaction}
                  disabled={loading || !input.trim()}
                  className={`
                    px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2
                    ${loading || !input.trim() 
                      ? 'bg-white/5 text-gray-500 cursor-not-allowed' 
                      : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.2)]'}
                  `}
                >
                  {loading ? (
                    <span className="animate-pulse">Analyzing...</span>
                  ) : (
                    <>Add Transaction <PlusIcon /></>
                  )}
                </button>
              </div>
            </div>
          </div>
          {error && (
            <div className="mt-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-2 rounded-lg text-center">
              {error}
            </div>
          )}
        </section>

        {/* Transaction List */}
        <section className="flex-1 overflow-y-auto pb-10">
          <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">History</h2>
          
          {transactions.length === 0 ? (
            <div className="text-center py-10 text-gray-600 italic">
              No transactions yet. <br/> Try typing "Groceries $50 card" or "Salary $2000".
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((t) => (
                <div 
                  key={t.id}
                  className="group relative bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/5 rounded-xl p-4 transition-all duration-300 hover:border-white/20 hover:shadow-lg"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoryColorMap[t.category] || categoryColorMap[Category.OTHER]}`}>
                          {t.category.toUpperCase()}
                        </span>
                        
                        {/* Payment Method Badge */}
                        <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400 px-2 py-0.5 rounded-full border border-gray-700 bg-gray-800/50">
                          <MethodIcon method={t.paymentMethod} />
                          {t.paymentMethod.toUpperCase()}
                        </span>

                        <span className="text-xs text-gray-500 ml-auto mr-2 sm:ml-2">{t.date}</span>
                      </div>
                      <p className="text-gray-200 font-medium">{t.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`text-lg font-mono font-semibold ${t.type === TransactionType.INCOME ? 'text-emerald-400' : 'text-white'}`}>
                        {t.type === TransactionType.INCOME ? '+' : '-'}${t.amount.toFixed(2)}
                      </span>
                      <button 
                        onClick={() => deleteTransaction(t.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:bg-red-500/20 rounded-md transition-all"
                        title="Delete"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="py-4 text-center text-xs text-gray-600">
          <p>Data stored locally in your browser.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;