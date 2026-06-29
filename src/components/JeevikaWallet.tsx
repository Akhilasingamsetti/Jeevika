import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, ArrowUpRight, ArrowDownLeft, QrCode, CreditCard, 
  Send, ShieldCheck, WifiOff, RefreshCw, X, Check, Landmark, PhoneCall,
  Sparkles, TrendingUp, Award, Activity
} from 'lucide-react';
import { WalletTransaction, User } from '../types';

interface JeevikaWalletProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function JeevikaWallet({ currentUser, onRefreshData }: JeevikaWalletProps) {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  
  // Modals / Sheets
  const [showPayModal, setShowPayModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  
  // Form fields
  const [upiId, setUpiId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payTitle, setPayTitle] = useState('');
  const [addAmount, setAddAmount] = useState('');
  
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/wallet/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error('Failed to load wallet transactions', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransaction = async (type: 'credit' | 'debit', amount: number, title: string, category: WalletTransaction['category']) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (type === 'debit' && (currentUser.walletBalance || 0) < amount) {
      setErrorMsg('Incomplete: Insufficient balance in your Jeevika Wallet.');
      return false;
    }

    try {
      const res = await fetch('/api/wallet/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, amount, title, category })
      });

      if (!res.ok) {
        throw new Error('Failed to post wallet transaction');
      }

      const newTx = await res.json();
      setTransactions([newTx, ...transactions]);
      onRefreshData(); // Trigger profile balance update in parent App.tsx
      setSuccessMsg(`Success! ₹${amount} has been successfully ${type === 'credit' ? 'added to' : 'debited from'} your wallet.`);
      return true;
    } catch (e) {
      setErrorMsg('Network error while processing wallet payment.');
      return false;
    }
  };

  const submitUPIPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId || !payAmount || !payTitle) return;
    
    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) {
      setErrorMsg('Please enter a valid amount.');
      return;
    }

    const completed = await handleTransaction('debit', amt, `UPI to ${upiId} (${payTitle})`, 'Transfer');
    if (completed) {
      setUpiId('');
      setPayAmount('');
      setPayTitle('');
      setTimeout(() => {
        setShowPayModal(false);
        setSuccessMsg(null);
      }, 2000);
    }
  };

  const submitAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addAmount) return;

    const amt = parseFloat(addAmount);
    if (isNaN(amt) || amt <= 0) {
      setErrorMsg('Please enter a valid amount.');
      return;
    }

    const completed = await handleTransaction('credit', amt, 'Added via Bank Account', 'Transfer');
    if (completed) {
      setAddAmount('');
      setTimeout(() => {
        setShowAddModal(false);
        setSuccessMsg(null);
      }, 2000);
    }
  };

  const simulateQRScanPay = async (merchantName: string, amount: number) => {
    const completed = await handleTransaction('debit', amount, `Scan QR: ${merchantName}`, 'Expense');
    if (completed) {
      setTimeout(() => {
        setShowQRModal(false);
        setSuccessMsg(null);
      }, 2500);
    }
  };

  return (
    <div id="wallet-portal-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Wallet Balance & Actions */}
      <div className="lg:col-span-1 space-y-6">
        {/* Virtual Card (Premium CRED/Groww Style Glassmorphism) */}
        <div id="virtual-wallet-card" className="relative h-56 rounded-3xl bg-slate-900 text-white p-6 shadow-xl overflow-hidden flex flex-col justify-between border border-slate-800">
          {/* Accent circles */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-blue-600/30 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-emerald-500/20 rounded-full blur-2xl -ml-16 -mb-16"></div>

          <div className="flex justify-between items-start z-10">
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium tracking-widest uppercase">JEEVIKA FINTECH PASSPORT</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold font-sans">₹{(currentUser.walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                {offlineMode && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/80 text-white flex items-center gap-1">
                    <WifiOff className="h-3 w-3" /> Offline
                  </span>
                )}
              </div>
            </div>
            <Wallet className="h-8 w-8 text-blue-400" />
          </div>

          <div className="space-y-4 z-10">
            {/* Card Chip Simulation */}
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-slate-400 tracking-widest uppercase">UPI ADDRESS</p>
                <p className="text-xs font-mono tracking-wide text-slate-200 mt-0.5">
                  {currentUser.phone.replace(/[^0-9]/g, '') || '9876543210'}@jeevika
                </p>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-[10px] font-bold text-slate-200">Aadhaar Secured</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-800/60">
              <div className="text-left">
                <p className="text-[9px] text-slate-500 tracking-widest uppercase">CARD HOLDER</p>
                <p className="text-sm font-semibold tracking-wide text-slate-100">{currentUser.name}</p>
              </div>
              <div className="flex items-center gap-1 text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono">
                <span>VIRTUAL CARD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            id="btn-pay-upi"
            onClick={() => { setErrorMsg(null); setSuccessMsg(null); setShowPayModal(true); }}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md group text-center"
          >
            <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform duration-200">
              <Send className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2.5">Send UPI Pay</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Instant Transfer</span>
          </button>

          <button 
            id="btn-scan-qr"
            onClick={() => { setErrorMsg(null); setSuccessMsg(null); setShowQRModal(true); }}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md group text-center"
          >
            <div className="h-12 w-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform duration-200">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2.5">Scan Shop QR</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Merchant Payments</span>
          </button>

          <button 
            id="btn-add-money"
            onClick={() => { setErrorMsg(null); setSuccessMsg(null); setShowAddModal(true); }}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md group text-center"
          >
            <div className="h-12 w-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform duration-200">
              <ArrowDownLeft className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2.5">Add Money</span>
            <span className="text-[10px] text-slate-400 mt-0.5">From Bank Account</span>
          </button>

          <button 
            id="btn-offline-mode"
            onClick={() => setOfflineMode(!offlineMode)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md text-center ${
              offlineMode 
                ? 'bg-orange-50 border-orange-300' 
                : 'bg-white border-slate-200 hover:border-orange-500'
            }`}
          >
            <div className={`h-12 w-12 rounded-full flex items-center justify-center transition-transform duration-200 ${
              offlineMode ? 'bg-orange-500 text-white animate-pulse' : 'bg-orange-50 text-orange-600'
            }`}>
              <WifiOff className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-700 mt-2.5">Offline-Ready</span>
            <span className="text-[10px] text-slate-400 mt-0.5">{offlineMode ? "USSD Simulation On" : "No-Internet Pay"}</span>
          </button>
        </div>

        {/* Offline USSD Advisory Panel */}
        {offlineMode && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 text-xs text-orange-800 space-y-2.5"
          >
            <div className="flex items-center gap-1.5 font-bold">
              <PhoneCall className="h-4 w-4" />
              <span>USSD Offline Pay (*99# Active)</span>
            </div>
            <p className="leading-relaxed">
              When network coverage is weak, you can pay locally by dialing <strong className="font-mono bg-orange-100 px-1 py-0.5 rounded">*99#</strong>. Payments will queue in secure SMS packets and settle automatically.
            </p>
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px] bg-white/70 p-2 rounded-xl">
              <div>Send: <strong className="text-orange-900">*99*1#</strong></div>
              <div>Check Bal: <strong className="text-orange-900">*99*3#</strong></div>
            </div>
          </motion.div>
        )}

        {/* AI Financial Health Score (Highly polished, CIBIL/Credit Score styled widget) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4 text-left">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-emerald-600" />
              AI Financial Health Score
            </h4>
            <span className="text-[9px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded border border-emerald-200 uppercase tracking-wider font-mono">Verified</span>
          </div>

          <div className="flex items-center gap-5 bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 rounded-2xl border border-slate-100">
            {/* Round Gauge simulation */}
            <div className="relative h-18 w-18 flex items-center justify-center shrink-0">
              <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-200" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-emerald-500" strokeDasharray="85, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="text-center leading-none">
                <span className="text-base font-black font-mono text-slate-800">735</span>
                <p className="text-[7px] text-slate-400 font-bold tracking-widest uppercase mt-0.5">out of 850</p>
              </div>
            </div>

            <div className="text-left leading-tight space-y-1">
              <p className="text-xs font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                Excellent Rating <TrendingUp className="h-3 w-3" />
              </p>
              <p className="text-[10px] text-slate-500">Based on prompt UPI wage collections and 3 completed NSDC certifications.</p>
            </div>
          </div>

          {/* Savings & Microcredit Metrics */}
          <div className="grid grid-cols-2 gap-2 text-[10px] text-left">
            <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-medium">Monthly Savings:</span>
              <p className="font-bold text-slate-800 text-xs mt-0.5">₹1,850 <span className="text-emerald-600 font-bold">(18%)</span></p>
            </div>
            <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-medium">Credit Limit unlocked:</span>
              <p className="font-bold text-slate-800 text-xs mt-0.5">₹15,000 <span className="text-blue-600 font-bold">@ 0%</span></p>
            </div>
          </div>

          {/* AI Advisory text */}
          <div className="p-3 bg-gradient-to-br from-blue-50/40 to-slate-50/50 border border-blue-100 rounded-2xl text-[11px] leading-relaxed text-slate-600 flex gap-2.5 items-start">
            <Sparkles className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5 animate-pulse" />
            <div className="text-left">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[9px] block mb-0.5 font-sans">AI Livelihood Adviser</span>
              Save ₹200 directly from your next plumbing payout into the <strong className="text-slate-800 font-bold">Lakhpati Didi Seed Fund</strong>. This simple action will boost your credit rating to 760 and unlock ₹20,000 in zero-interest micro-credit.
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Transaction History */}
      <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Transaction History</h3>
              <p className="text-xs text-slate-500">Secure record of all wages, benefits, and local payments</p>
            </div>
            <button 
              onClick={fetchTransactions} 
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors duration-200 text-slate-500 hover:text-slate-800"
              title="Refresh ledger"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-2">
                <RefreshCw className="h-6 w-6 text-blue-500 animate-spin" />
                <span className="text-xs text-slate-400">Loading ledger logs...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-xs space-y-2">
                <CreditCard className="h-10 w-10 mx-auto text-slate-300" />
                <p>No transactions made yet in this ledger.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {transactions.map((tx) => (
                  <motion.div 
                    key={tx.id}
                    layoutId={tx.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100/60 transition-colors duration-150"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        tx.type === 'credit' 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : 'bg-rose-50 text-rose-600'
                      }`}>
                        {tx.type === 'credit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                      </div>
                      <div className="text-left space-y-0.5">
                        <p className="text-xs font-bold text-slate-800 line-clamp-1">{tx.title}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                          <span>{new Date(tx.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-200/60 text-slate-500 font-semibold">{tx.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${tx.type === 'credit' ? 'text-emerald-600' : 'text-slate-800'}`}>
                        {tx.type === 'credit' ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                      </p>
                      <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">Settle Complete</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-slate-400 text-center sm:text-left">
          <div className="flex items-center gap-1 text-slate-500 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Encrypted with National Payments Gateway (NPCI) & UPI specifications</span>
          </div>
          <span>Ref No: JV-{(Math.random() * 100000).toFixed(0)}</span>
        </div>
      </div>

      {/* UPI Payment Modal */}
      <AnimatePresence>
        {showPayModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100"
            >
              <button 
                onClick={() => setShowPayModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center space-y-1 mb-6">
                <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                  <Send className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Direct UPI Transfer</h4>
                <p className="text-xs text-slate-500">Pay any mobile number, shop UPI ID, or bank account</p>
              </div>

              {errorMsg && (
                <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium text-center">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium text-center">
                  {successMsg}
                </div>
              )}

              <form onSubmit={submitUPIPayment} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Enter UPI ID or Mobile Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 9876543210@upi or ramesh@jeevika" 
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    required
                    className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Amount (₹)</label>
                    <input 
                      type="number" 
                      placeholder="Amount" 
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      required
                      className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Payment For</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Kirana Shop" 
                      value={payTitle}
                      onChange={(e) => setPayTitle(e.target.value)}
                      required
                      className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-3 rounded-xl text-xs font-bold hover:bg-slate-800 active:scale-95 transition-all mt-4"
                >
                  Pay Now securely
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Money Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-100"
            >
              <button 
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center space-y-1 mb-6">
                <div className="h-12 w-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Landmark className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Add Money to Wallet</h4>
                <p className="text-xs text-slate-500">Secure link with your verified bank account</p>
              </div>

              {errorMsg && (
                <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium text-center">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium text-center">
                  {successMsg}
                </div>
              )}

              <form onSubmit={submitAddMoney} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Enter Amount (₹)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. ₹500" 
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    required
                    className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-center font-bold text-lg text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[200, 500, 1000].map(val => (
                    <button 
                      key={val}
                      type="button" 
                      onClick={() => setAddAmount(val.toString())}
                      className="p-2 text-xs border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold"
                    >
                      +₹{val}
                    </button>
                  ))}
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-3 rounded-xl text-xs font-bold hover:bg-slate-800 active:scale-95 transition-all mt-4"
                >
                  Confirm Addition
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Code Scanner Simulation Modal */}
      <AnimatePresence>
        {showQRModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 text-center"
            >
              <button 
                onClick={() => setShowQRModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <h4 className="text-base font-bold text-slate-900 mb-1">Scan Merchant QR</h4>
              <p className="text-xs text-slate-500 mb-6">Camera scanner is active. Simulated codes available below.</p>

              {successMsg ? (
                <div className="p-8 space-y-3 flex flex-col items-center">
                  <div className="h-16 w-16 bg-emerald-500 text-white rounded-full flex items-center justify-center animate-bounce">
                    <Check className="h-8 w-8" />
                  </div>
                  <p className="text-xs font-bold text-emerald-800">{successMsg}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Mock Camera View */}
                  <div className="mx-auto w-48 h-48 border-4 border-dashed border-blue-500 rounded-3xl flex flex-col items-center justify-center bg-slate-100 relative overflow-hidden group">
                    <QrCode className="h-24 w-24 text-slate-300 animate-pulse" />
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-500 animate-[bounce_2s_infinite]"></div>
                    <span className="text-[10px] text-slate-400 mt-2">Align QR Code here</span>
                  </div>

                  <div className="space-y-2 text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Select local merchant to test:</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => simulateQRScanPay('Shyam Sunder Tea Kirana', 15)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-[11px] font-bold text-slate-700"
                      >
                        ☕ Tea Vendor (₹15)
                      </button>
                      <button 
                        onClick={() => simulateQRScanPay('Gupta Seeds & Fertilizers', 450)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-[11px] font-bold text-slate-700"
                      >
                        🌱 Seed Store (₹450)
                      </button>
                      <button 
                        onClick={() => simulateQRScanPay('Das Clothing & Boutique', 850)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-[11px] font-bold text-slate-700"
                      >
                        👗 Cloth Boutique (₹850)
                      </button>
                      <button 
                        onClick={() => simulateQRScanPay('Saini Electrical Repairs', 120)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-[11px] font-bold text-slate-700"
                      >
                        ⚡ Repair Shop (₹120)
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
