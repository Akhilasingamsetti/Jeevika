import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PiggyBank, ArrowDownRight, ArrowUpRight, ArrowDownLeft, TrendingUp, TrendingDown, Plus, 
  Trash2, FileDown, ShieldCheck, RefreshCw, Calendar, Sparkles
} from 'lucide-react';
import { User, WalletTransaction } from '../types';

interface IncomeTrackerProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function IncomeTracker({ currentUser, onRefreshData }: IncomeTrackerProps) {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Forms
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'credit' | 'debit'>('credit');
  const [category, setCategory] = useState<WalletTransaction['category']>('Wage');

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchLedger();
  }, []);

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/wallet/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !title) return;

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;

    try {
      const res = await fetch('/api/wallet/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          amount: amt,
          title,
          category
        })
      });

      if (res.ok) {
        const newTx = await res.json();
        setTransactions([newTx, ...transactions]);
        setAmount('');
        setTitle('');
        setSuccessMsg(`Ledger entry recorded! ₹${amt} ${type === 'credit' ? 'Earnings' : 'Expense'}`);
        onRefreshData(); // refreshes header wallet balance
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Aggregated analytics
  const totalEarnings = transactions.reduce((sum, tx) => tx.type === 'credit' ? sum + tx.amount : sum, 0);
  const totalExpenses = transactions.reduce((sum, tx) => tx.type === 'debit' ? sum + tx.amount : sum, 0);
  const totalSavings = Math.max(0, totalEarnings - totalExpenses);

  // Custom SVG line coordinates calculator for weekly cashflows (last 5 transactions)
  const chartTxs = [...transactions].reverse().slice(-5);
  let svgPoints = "20,80 80,60 140,75 200,40 260,20"; // fallback
  
  if (chartTxs.length >= 2) {
    const minVal = Math.min(...chartTxs.map(t => t.amount));
    const maxVal = Math.max(...chartTxs.map(t => t.amount)) || 1;
    const valDiff = (maxVal - minVal) || 1;
    
    const width = 300;
    const height = 100;
    const padding = 20;

    const points = chartTxs.map((tx, idx) => {
      const x = padding + (idx * (width - (padding * 2)) / (chartTxs.length - 1));
      // Invert Y coordinate since SVG (0,0) is top-left
      const y = (height - padding) - (((tx.amount - minVal) / valDiff) * (height - (padding * 2)));
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    
    svgPoints = points.join(" ");
  }

  const exportCSVReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Transaction ID,Title,Type,Amount (INR),Category,Timestamp,Status\n";
    transactions.forEach(t => {
      csvContent += `${t.id},"${t.title.replace(/"/g, '""')}",${t.type},${t.amount},${t.category},${t.timestamp},${t.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Jeevika_Financial_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="tracker-portal-root" className="space-y-8">
      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-left flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Earned</span>
            <p className="text-2xl font-black text-slate-900">₹{totalEarnings.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Direct matched wages
            </p>
          </div>
          <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-left flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Spent</span>
            <p className="text-2xl font-black text-slate-900">₹{totalExpenses.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-rose-600 font-semibold flex items-center gap-1">
              <TrendingDown className="h-3.5 w-3.5" /> Material/Household cost
            </p>
          </div>
          <div className="h-10 w-10 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-left flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Net Savings</span>
            <p className="text-2xl font-black text-emerald-600">₹{totalSavings.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-slate-400">Kept in Jeevika Wallet</p>
          </div>
          <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <PiggyBank className="h-5 w-5" />
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold text-center">
          {successMsg}
        </div>
      )}

      {/* Main ledger and visual chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Ledger Form and listings */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 text-left">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Interactive Livelihood Ledger</h3>
              <p className="text-xs text-slate-500">Log payments, manage tool repairs, or record family transfers</p>
            </div>
            <button 
              onClick={exportCSVReport}
              className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
            >
              <FileDown className="h-4 w-4" /> Download Report
            </button>
          </div>

          <form onSubmit={handleSubmitEntry} className="p-4 bg-slate-50 border border-slate-100 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3 pb-2 border-b border-slate-200/50 flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Add Ledger Transaction</span>
              <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200">
                <button 
                  type="button" 
                  onClick={() => setType('credit')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    type === 'credit' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Income
                </button>
                <button 
                  type="button" 
                  onClick={() => setType('debit')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    type === 'debit' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Expense
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Transaction Title</label>
              <input 
                type="text" 
                placeholder="e.g. Faucet Fittings - Society 6" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Amount (₹)</label>
              <input 
                type="number" 
                placeholder="₹" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as WalletTransaction['category'])}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none text-slate-700"
              >
                <option value="Wage">Matched Wage</option>
                <option value="Business">Business revenue</option>
                <option value="Expense">Local Expense</option>
                <option value="Transfer">Bank Transfer</option>
                <option value="Scheme">Govt Benefit</option>
              </select>
            </div>

            <div className="md:col-span-3 flex justify-end">
              <button 
                type="submit" 
                className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
              >
                Post Entry
              </button>
            </div>
          </form>

          {/* List ledger */}
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center text-xs">
                <div className="text-left space-y-0.5">
                  <p className="font-bold text-slate-800">{tx.title}</p>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <span>{new Date(tx.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    <span>•</span>
                    <span className="px-1.5 py-0.5 bg-slate-200/60 rounded text-[9px] text-slate-500 font-semibold">{tx.category}</span>
                  </div>
                </div>

                <div className="text-right">
                  <p className={`font-black ${tx.type === 'credit' ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {tx.type === 'credit' ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                  <span className="text-[9px] text-slate-400">Settled Wallet</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Visual SVG Chart (Inspired by Groww / Zerodha Glassmorphism Graph) */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-1 text-left">
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Trend Forecasts</span>
            <h3 className="text-base font-bold text-slate-200">Interactive Weekly Cashflow</h3>
            <p className="text-xs text-slate-400">SVG visual representation of your last 5 income/expense events</p>
          </div>

          {/* SVG Line Graph Container */}
          <div className="relative p-2 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
            {chartTxs.length < 2 ? (
              <div className="h-32 flex items-center justify-center text-xs text-slate-500 text-center py-6">
                Not enough ledger history.<br />Post at least 2 entries to plot graph.
              </div>
            ) : (
              <div className="space-y-4">
                <svg viewBox="0 0 300 100" className="w-full h-32 overflow-visible">
                  {/* Grid Lines */}
                  <line x1="20" y1="20" x2="280" y2="20" stroke="#334155" strokeWidth="0.5" strokeDasharray="2" />
                  <line x1="20" y1="50" x2="280" y2="50" stroke="#334155" strokeWidth="0.5" strokeDasharray="2" />
                  <line x1="20" y1="80" x2="280" y2="80" stroke="#334155" strokeWidth="0.5" strokeDasharray="2" />

                  {/* Gradient Area under the curve */}
                  <defs>
                    <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Render the glow path */}
                  <path 
                    d={`M ${svgPoints.split(" ")[0]} L ${svgPoints} L ${svgPoints.split(" ").slice(-1)[0].split(",")[0]},80 L ${svgPoints.split(" ")[0].split(",")[0]},80 Z`} 
                    fill="url(#chart-grad)" 
                  />

                  {/* Primary trend line */}
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2.5"
                    points={svgPoints}
                    className="drop-shadow-[0_2px_8px_rgba(59,130,246,0.5)]"
                  />

                  {/* Render coordinate plots */}
                  {svgPoints.split(" ").map((pt, idx) => {
                    const [x, y] = pt.split(",");
                    return (
                      <g key={idx}>
                        <circle cx={x} cy={y} r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                        <text 
                          x={x} 
                          y={Number(y) - 8} 
                          fill="#94a3b8" 
                          fontSize="6.5" 
                          fontFamily="monospace" 
                          textAnchor="middle"
                        >
                          ₹{chartTxs[idx]?.amount >= 1000 ? `${(chartTxs[idx].amount/1000).toFixed(1)}k` : chartTxs[idx]?.amount}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="flex justify-between text-[8px] text-slate-500 font-mono px-2">
                  <span>Start Entry</span>
                  <span>Previous Cashflow logs</span>
                  <span>Latest ledger point</span>
                </div>
              </div>
            )}
          </div>

          {/* Secure vault advisory */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-left text-slate-400 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Smart Tax Shield</span>
            </div>
            <p className="leading-relaxed text-[11px]">
              Earnings recorded on the unorganized Jeevika ledger are exempt from standard commercial GST up to a turnover threshold of <strong>₹40 Lakhs/year</strong>. Keep logs up to date.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
