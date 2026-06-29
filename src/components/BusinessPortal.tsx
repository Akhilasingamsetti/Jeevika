import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, Receipt, Users, Boxes, TrendingUp, Sparkles, Plus, 
  Trash2, FileText, Check, ShieldCheck, QrCode, ClipboardCheck, ArrowUpRight
} from 'lucide-react';
import { BusinessInvoice, InventoryItem, User } from '../types';

interface BusinessPortalProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function BusinessPortal({ currentUser, onRefreshData }: BusinessPortalProps) {
  const [invoices, setInvoices] = useState<BusinessInvoice[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Forms
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invItems, setInvItems] = useState('');
  const [invDueDate, setInvDueDate] = useState('');

  const [itemName, setItemName] = useState('');
  const [itemStock, setItemStock] = useState('');
  const [itemPrice, setItemPrice] = useState('');

  // UI state
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchBusinessData();
  }, []);

  const fetchBusinessData = async () => {
    setIsLoading(true);
    try {
      const invRes = await fetch('/api/business/invoices');
      const itemRes = await fetch('/api/business/inventory');
      
      if (invRes.ok) {
        const invData = await invRes.json();
        setInvoices(invData);
      }
      if (itemRes.ok) {
        const itemData = await itemRes.json();
        setInventory(itemData);
      }
    } catch (e) {
      console.error('Failed to load business data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !invAmount || !invItems || !invDueDate) return;

    try {
      const res = await fetch('/api/business/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: custName,
          customerPhone: custPhone,
          amount: Number(invAmount),
          items: invItems,
          dueDate: invDueDate
        })
      });

      if (res.ok) {
        const newInv = await res.json();
        setInvoices([newInv, ...invoices]);
        setCustName('');
        setCustPhone('');
        setInvAmount('');
        setInvItems('');
        setInvDueDate('');
        setShowInvoiceForm(false);
        setSuccessMsg('Invoice generated! Digital share link is active.');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !itemStock || !itemPrice) return;

    try {
      const res = await fetch('/api/business/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: itemName,
          stock: Number(itemStock),
          price: Number(itemPrice)
        })
      });

      if (res.ok) {
        const newItem = await res.json();
        setInventory([...inventory, newItem]);
        setItemName('');
        setItemStock('');
        setItemPrice('');
        setShowInventoryForm(false);
        setSuccessMsg('Inventory SKU added successfully.');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStock = async (id: string, currentStock: number, delta: number) => {
    const newStock = Math.max(0, currentStock + delta);
    try {
      const res = await fetch(`/api/business/inventory/${id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock })
      });

      if (res.ok) {
        setInventory(inventory.map(item => item.id === id ? { ...item, stock: newStock } : item));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      const res = await fetch(`/api/business/invoices/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Paid' })
      });

      if (res.ok) {
        setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'Paid' } : inv));
        setSuccessMsg('Invoice marked paid! Settlement added to your digital wallet.');
        onRefreshData(); // triggers top-level wallet balance re-fetch
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Aggregated Sales Metrics
  const totalSales = invoices.reduce((sum, inv) => inv.status === 'Paid' ? sum + inv.amount : sum, 0);
  const outstandingReceivable = invoices.reduce((sum, inv) => inv.status === 'Unpaid' ? sum + inv.amount : sum, 0);
  const lowStockSKUs = inventory.filter(i => i.stock <= 5).length;

  return (
    <div id="business-portal-root" className="space-y-8">
      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 text-white flex justify-between items-center shadow-lg md:col-span-2">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Jeevika Business Ledger</span>
            <h2 className="text-xl font-black">{currentUser.company || `${currentUser.name} Enterprise`}</h2>
            <p className="text-xs text-blue-400 flex items-center gap-1">
              <ClipboardCheck className="h-3.5 w-3.5" /> Micro-GST Compliance Mode
            </p>
          </div>
          <Building2 className="h-10 w-10 text-blue-400" />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-left">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Total Revenue</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">₹{totalSales.toLocaleString('en-IN')}</p>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">Settle complete</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-left">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">Outstanding Bills</span>
            <Receipt className="h-4 w-4 text-orange-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">₹{outstandingReceivable.toLocaleString('en-IN')}</p>
          <p className="text-[10px] text-orange-600 font-semibold mt-1">Awaiting payments</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold text-center">
          {successMsg}
        </div>
      )}

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left pane: Invoices List */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-left">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Digital Invoices & Ledger</h3>
              <p className="text-xs text-slate-500">Record sales, collect client payments, and track dues</p>
            </div>
            <button 
              onClick={() => setShowInvoiceForm(!showInvoiceForm)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Create Invoice
            </button>
          </div>

          <AnimatePresence>
            {showInvoiceForm && (
              <motion.form 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleCreateInvoice}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Customer Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Anand Dairy Union" 
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Customer Mobile (Optional)</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 99887 76655" 
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Billing Amount (₹)</label>
                      <input 
                        type="number" 
                        placeholder="₹" 
                        value={invAmount}
                        onChange={(e) => setInvAmount(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Due Date</label>
                      <input 
                        type="date" 
                        value={invDueDate}
                        onChange={(e) => setInvDueDate(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Items Summary</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 5 Bags of High-Yield Wheat Seeds" 
                      value={invItems}
                      onChange={(e) => setInvItems(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => setShowInvoiceForm(false)}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-700"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
                  >
                    Generate Invoice
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {invoices.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                <Receipt className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p>No business invoices generated yet.</p>
              </div>
            ) : (
              invoices.map((inv) => (
                <div key={inv.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs hover:border-blue-300 transition-colors duration-200">
                  <div className="text-left space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">{inv.customerName}</p>
                      {inv.customerPhone && <span className="text-[10px] text-slate-400 font-mono">{inv.customerPhone}</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{inv.items}</p>
                    <p className="text-[10px] text-slate-400">Due: {new Date(inv.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>

                  <div className="text-right space-y-2">
                    <div>
                      <p className="font-black text-slate-950">₹{inv.amount.toLocaleString('en-IN')}</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        inv.status === 'Paid' 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : 'bg-orange-50 text-orange-600'
                      }`}>
                        {inv.status.toUpperCase()}
                      </span>
                    </div>

                    {inv.status === 'Unpaid' && (
                      <button 
                        onClick={() => handleMarkPaid(inv.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Check className="h-3 w-3" /> Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Columns: Inventory & QR payments card */}
        <div className="space-y-6">
          {/* Inventory Board */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-left">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Inventory & Stock</h3>
                <p className="text-xs text-slate-500">Track raw materials and finished items</p>
              </div>
              <button 
                onClick={() => setShowInventoryForm(!showInventoryForm)}
                className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-600"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <AnimatePresence>
              {showInventoryForm && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleAddInventory}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-3"
                >
                  <div>
                    <input 
                      type="text" 
                      placeholder="Item Name (SKU)" 
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      required
                      className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="number" 
                      placeholder="Stock Qty" 
                      value={itemStock}
                      onChange={(e) => setItemStock(e.target.value)}
                      required
                      className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                    <input 
                      type="number" 
                      placeholder="Unit Price" 
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      required
                      className="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full bg-slate-900 text-white p-2 rounded-xl text-xs font-bold hover:bg-slate-800">
                    Add Inventory Item
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {inventory.map((item) => (
                <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs flex justify-between items-center">
                  <div className="text-left space-y-0.5">
                    <p className="font-bold text-slate-800 line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-slate-400">Rate: ₹{item.price} • Stock: <strong className={item.stock <= 5 ? 'text-rose-600 font-bold' : 'text-slate-700'}>{item.stock}</strong></p>
                  </div>
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
                    <button 
                      onClick={() => handleUpdateStock(item.id, item.stock, -1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-slate-500 hover:bg-slate-100 rounded"
                    >
                      -
                    </button>
                    <button 
                      onClick={() => handleUpdateStock(item.id, item.stock, 1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-slate-500 hover:bg-slate-100 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Local QR Code Settle Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 border border-slate-800 flex flex-col justify-between items-center text-center space-y-4 shadow-xl">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Jeevika Business QR</p>
              <h4 className="text-sm font-bold text-slate-200 mt-1">Accept Local Payments Instantly</h4>
            </div>

            <div className="bg-white p-4 rounded-3xl inline-block border-4 border-slate-800 shadow-md">
              <QrCode className="h-32 w-32 text-slate-900" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-mono text-slate-300">UPI ID: {currentUser.phone.replace(/[^0-9]/g, '') || '9876543210'}@jeevika</p>
              <p className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Settles instantly to digital wallet
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
