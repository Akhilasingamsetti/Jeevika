import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Award, Users, ShoppingBag, Landmark, ArrowRight, CheckCircle, 
  Trash2, Plus, Percent, RefreshCw, Smartphone, Heart, HelpCircle
} from 'lucide-react';
import { User } from '../types';

interface WomenPortalProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function WomenPortal({ currentUser, onRefreshData }: WomenPortalProps) {
  // Business Ideas
  const BUSINESS_IDEAS = [
    {
      id: 'bi-1',
      title: 'Handloom Apparel & Tailoring Hub',
      investment: '₹5,000 - ₹10,000',
      profit: '₹15,000/month',
      difficulty: 'Medium',
      steps: ['Purchase a mechanized sewing machine', 'Claim free fabric training from Livelihood Block Office', 'List completed kurtis directly on the Jeevika Marketplace']
    },
    {
      id: 'bi-2',
      title: 'Local Organic Food Processing (Pickles/Spices)',
      investment: '₹3,000 - ₹5,000',
      profit: '₹12,000/month',
      difficulty: 'Easy',
      steps: ['Procure organic raw materials from local farmer cooperatives', 'Obtain basic FSSAI home registration', 'Organize packaging with nearby SHG members']
    },
    {
      id: 'bi-3',
      title: 'Digital Seva & e-Commerce Kiosk',
      investment: '₹15,000 - ₹20,000',
      profit: '₹22,000/month',
      difficulty: 'Hard',
      steps: ['Set up a micro smartphone/tablet kiosk', 'Become a registered banking correspondent', 'Earn commission helping local workers file schemes and withdraw cash']
    }
  ];

  // Self Help Groups
  const LOCAL_SHGS = [
    { name: 'Kalyani Mahila Bachat Gat', members: 12, weeklySavings: '₹100/member', focus: 'Apparel & Weaving' },
    { name: 'Prerna Self Help Cooperative', members: 15, weeklySavings: '₹150/member', focus: 'Agriculture Processing' },
    { name: 'Ekta Digital Mahila Sangh', members: 10, weeklySavings: '₹200/member', focus: 'Retail & Seva Centres' }
  ];

  // Marketplace states
  const [products, setProducts] = useState([
    { id: 'p-1', name: 'Cotton Handloom Kurti (Indigo Blue)', price: 850, stock: 12, status: 'Active' },
    { id: 'p-2', name: 'Organic Turmeric Powder (Home Ground - 1kg)', price: 280, stock: 4, status: 'Active' }
  ]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Lakhpati Didi Calculator
  const [annualIncome, setAnnualIncome] = useState('80000');
  const [shgYears, setShgYears] = useState('2');
  const [loanRequired, setLoanRequired] = useState('50000');
  const [eligibilityResult, setEligibilityResult] = useState<{ eligible: boolean; maxLoan: number; monthlyEmi: number } | null>(null);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice || !newProdStock) return;
    
    const priceVal = parseFloat(newProdPrice);
    const stockVal = parseInt(newProdStock);

    if (isNaN(priceVal) || priceVal <= 0 || isNaN(stockVal) || stockVal <= 0) return;

    const newP = {
      id: `p-${Date.now()}`,
      name: newProdName,
      price: priceVal,
      stock: stockVal,
      status: 'Active'
    };

    setProducts([...products, newP]);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('');
    setSuccessMsg('Product listed on Jeevika Digital Rural Bazaar!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const calculateLoanEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const inc = parseFloat(annualIncome);
    const yrs = parseInt(shgYears);
    const loanReq = parseFloat(loanRequired);

    if (isNaN(inc) || isNaN(yrs) || isNaN(loanReq)) return;

    // Standard Lakhpati Didi Rules: Must be in SHG for >= 1 year
    const isEligible = yrs >= 1;
    // Max loan up to 1.5x of annual income or max 1.5L
    const maxAllowed = Math.min(150000, inc * 1.5);
    
    // Monthly interest-free EMI over 12 months for the requested loan if within max
    const finalLoan = Math.min(loanReq, maxAllowed);
    const emi = finalLoan / 12; // interest-free micro-lending

    setEligibilityResult({
      eligible: isEligible && finalLoan > 0,
      maxLoan: maxAllowed,
      monthlyEmi: Number(emi.toFixed(2))
    });
  };

  // Simulate selling a product and getting cash instantly
  const simulateBuyerOrder = async (pName: string, pPrice: number) => {
    try {
      const res = await fetch('/api/wallet/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'credit',
          amount: pPrice,
          title: `Bazaar Order Paid: ${pName}`,
          category: 'Business'
        })
      });

      if (res.ok) {
        setSuccessMsg(`Congratulations! Retail order received for ${pName}. ₹${pPrice} has been credited to your digital wallet!`);
        onRefreshData();
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="women-portal-root" className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-pink-900 via-rose-950 to-slate-900 rounded-3xl p-6 text-white border border-pink-800 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden text-center md:text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Heart className="h-5 w-5 text-pink-400 fill-pink-400" />
            <span className="text-xs font-bold text-pink-400 uppercase tracking-widest">Lakhpati Didi Initiative</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Women Entrepreneurship & SHG Guild</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Empowering female unorganized workers and rural makers to launch micro-enterprises, secure interest-free seed capital, collaborate in Self-Help Groups, and reach urban retail buyers.
          </p>
        </div>
        <div className="flex gap-4 z-10 font-bold">
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">
            <Users className="h-5 w-5 mx-auto text-pink-400" />
            <p className="text-[10px] text-slate-400 mt-1 uppercase">SHG Networks</p>
            <p className="text-sm mt-0.5">8 Million+ Sisters</p>
          </div>
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">
            <Landmark className="h-5 w-5 mx-auto text-amber-400" />
            <p className="text-[10px] text-slate-400 mt-1 uppercase">Mudra Loans</p>
            <p className="text-sm mt-0.5 text-pink-400">0% Collateral</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Micro Business Ideas */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recommended Micro-Business Plans</h3>
              <p className="text-xs text-slate-500">Low investment, high margin, vetted for immediate start</p>
            </div>

            <div className="space-y-4">
              {BUSINESS_IDEAS.map((idea) => (
                <div key={idea.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-slate-800 leading-tight">{idea.title}</h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-pink-50 text-pink-600 rounded">Difficulty: {idea.difficulty}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                    <span>Investment: <strong className="text-slate-700">{idea.investment}</strong></span>
                    <span>Profits: <strong className="text-emerald-600">{idea.profit}</strong></span>
                  </div>
                  <div className="pt-2 border-t border-slate-200/50 space-y-1">
                    <p className="text-[9px] text-slate-400 uppercase font-bold">Recommended Steps:</p>
                    <ul className="list-decimal list-inside text-[10px] text-slate-600 space-y-1">
                      {idea.steps.map((st, i) => (
                        <li key={i} className="line-clamp-1">{st}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Local SHGs list */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Your Local Self-Help Groups</h3>
              <p className="text-xs text-slate-500">Form collectives to pool micro-savings and get group credit</p>
            </div>

            <div className="space-y-3">
              {LOCAL_SHGS.map((shg, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="text-left space-y-0.5">
                    <p className="font-bold text-slate-800">{shg.name}</p>
                    <p className="text-[10px] text-slate-400">Focus: {shg.focus}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-950">{shg.members} Sisters</p>
                    <p className="text-[10px] text-emerald-600">{shg.weeklySavings} savings</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Columns: Loan Calculator & Bazaar Marketplace */}
        <div className="lg:col-span-2 space-y-6">
          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold text-center">
              {successMsg}
            </div>
          )}

          {/* Seed capital mudra calculator */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 text-left">
              <div>
                <span className="text-[10px] font-bold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Lakhpati Didi Credit</span>
                <h3 className="text-base font-bold text-slate-900 mt-2">Interest-Free Seed Capital Calculator</h3>
                <p className="text-xs text-slate-500">Calculate mudra/welfare loan eligibility instantly with zero processing fees</p>
              </div>

              <form onSubmit={calculateLoanEligibility} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Annual Household Income</label>
                    <input 
                      type="number" 
                      value={annualIncome}
                      onChange={(e) => setAnnualIncome(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">SHG Active Membership (Yrs)</label>
                    <input 
                      type="number" 
                      value={shgYears}
                      onChange={(e) => setShgYears(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Requested Loan Amount (₹)</label>
                  <input 
                    type="number" 
                    value={loanRequired}
                    onChange={(e) => setLoanRequired(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  Verify Scheme Eligibility
                </button>
              </form>
            </div>

            <div className="flex flex-col justify-center bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center relative overflow-hidden">
              {eligibilityResult ? (
                <div className="space-y-4">
                  {eligibilityResult.eligible ? (
                    <div className="space-y-3">
                      <div className="h-10 w-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="h-6 w-6" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-950">Congratulations! Eligible for lakhpati Didi Loan</h4>
                      <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1.5 text-xs">
                        <p className="flex justify-between text-slate-500">
                          Max Eligible Loan: <strong className="text-slate-800">₹{eligibilityResult.maxLoan.toLocaleString('en-IN')}</strong>
                        </p>
                        <p className="flex justify-between text-slate-500">
                          Monthly Interest-Free EMI: <strong className="text-emerald-600">₹{eligibilityResult.monthlyEmi.toLocaleString('en-IN')}/m</strong>
                        </p>
                        <p className="text-[10px] text-slate-400 text-left pt-1.5 border-t border-slate-100">
                          *Repay period: 12 months with 0% interest for group SHG members.
                        </p>
                      </div>
                      <button 
                        onClick={() => {
                          simulateBuyerOrder('Lakhpati Didi Approved Micro Capital Disbursement', Number(loanRequired));
                          setEligibilityResult(null);
                        }}
                        className="w-full bg-emerald-600 text-white p-2.5 rounded-xl text-xs font-bold hover:bg-emerald-700 mt-2"
                      >
                        Disburse Directly to Wallet
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 text-rose-800">
                      <HelpCircle className="h-10 w-10 text-rose-500 mx-auto" />
                      <p className="text-xs font-bold">SHG Membership Required</p>
                      <p className="text-[11px] text-slate-500">
                        To unlock Lakhpati Didi collateral-free funding, you must have been an active registered member of a Local Self Help Group for at least 1 year. Join a local group on the left panel!
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 text-slate-400 text-xs">
                  <Landmark className="h-10 w-10 mx-auto text-slate-300" />
                  <p>Input income and SHG years to compute eligibility score instantly.</p>
                </div>
              )}
            </div>
          </div>

          {/* Bazaar Marketplace */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">Jeevika Digital Rural Bazaar</h3>
                <p className="text-xs text-slate-500">List and sell your apparel, processed foods, or handicrafts directly to retailers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product lister */}
              <form onSubmit={handleAddProduct} className="p-4 bg-slate-50 border border-slate-100 rounded-3xl space-y-3 text-left">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">List New Product</p>
                
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Product Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Handmade Mango Pickle (1kg jar)" 
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    required
                    className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Retail Price (₹)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 250" 
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      required
                      className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Available Stock</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 10" 
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value)}
                      required
                      className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" /> List Product
                </button>
              </form>

              {/* Product Catalog list with sale triggers */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">Your Live Catalog:</p>
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {products.map((p) => (
                    <div key={p.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center text-xs">
                      <div className="text-left space-y-0.5">
                        <p className="font-bold text-slate-800 line-clamp-1">{p.name}</p>
                        <p className="text-[10px] text-slate-400">Stock: {p.stock} units • ₹{p.price}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => simulateBuyerOrder(p.name, p.price)}
                          className="px-2.5 py-1.5 bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-700 rounded-xl font-bold text-[10px]"
                          title="Simulate buyer purchase"
                        >
                          Simulate Order
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 hover:bg-rose-100 hover:text-rose-600 rounded-lg text-slate-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
