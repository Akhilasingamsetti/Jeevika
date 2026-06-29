import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sprout, ThermometerSun, TrendingUp, TrendingDown, RefreshCw, 
  MapPin, ShieldAlert, Award, Calendar, HandCoins, ExternalLink, Tractor
} from 'lucide-react';
import { CropData, User } from '../types';

interface FarmerPortalProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function FarmerPortal({ currentUser, onRefreshData }: FarmerPortalProps) {
  const [crops, setCrops] = useState<CropData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<CropData | null>(null);
  
  // Selling flow
  const [sellAmount, setSellAmount] = useState('');
  const [sellSuccess, setSellSuccess] = useState(false);
  const [sellError, setSellError] = useState<string | null>(null);

  // Near Buyers
  const VERIFIED_BUYERS = [
    { name: 'Mother Dairy Mandi Procurement', contact: '+91 99000 11223', distance: '4.2 km', rate: 'Premium standard' },
    { name: 'Anand Organic Cooperative Society', contact: '+91 99000 44556', distance: '6.8 km', rate: 'MSP + 5% Bonus' },
    { name: 'CP Agro Foods Wholesaler', contact: '+91 99000 77889', distance: '11.5 km', rate: 'Bulk loading free' }
  ];

  useEffect(() => {
    fetchCrops();
  }, []);

  const fetchCrops = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/farmer/crops');
      if (res.ok) {
        const data = await res.json();
        setCrops(data);
        if (data.length > 0) setSelectedCrop(data[0]);
      }
    } catch (e) {
      console.error('Failed to load mandi prices', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSellDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCrop || !sellAmount) return;
    
    const qty = parseFloat(sellAmount);
    if (isNaN(qty) || qty <= 0) {
      setSellError('Please enter a valid weight in Quintals.');
      return;
    }

    const revenue = qty * selectedCrop.marketPrice;
    
    try {
      const res = await fetch('/api/wallet/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'credit',
          amount: revenue,
          title: `Direct Crop Sale: ${qty}Q of ${selectedCrop.name}`,
          category: 'Business'
        })
      });

      if (res.ok) {
        setSellSuccess(true);
        setSellAmount('');
        onRefreshData(); // Updates user's central wallet balance
        setTimeout(() => {
          setSellSuccess(false);
        }, 3000);
      } else {
        throw new Error('Transaction failed');
      }
    } catch (err) {
      setSellError('Error registering direct crop sale. Please try again.');
    }
  };

  return (
    <div id="farmer-portal-root" className="space-y-8">
      {/* Top Block: Agricultural Header */}
      <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-900 rounded-3xl p-6 text-white border border-emerald-800 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2 z-10 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Sprout className="h-6 w-6 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Kisan Samriddhi Portal</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Farmer's Intelligent Livelihood Hub</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Empowering growers across India with guaranteed Minimum Support Prices (MSP), real-time APMC Mandi price trackers, soil-chemical matching, and direct rural market links.
          </p>
        </div>
        <div className="flex gap-4 z-10">
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">
            <ThermometerSun className="h-5 w-5 mx-auto text-amber-400" />
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Today's Weather</p>
            <p className="text-sm font-bold mt-0.5">32°C • Dry Dry</p>
          </div>
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">
            <Tractor className="h-5 w-5 mx-auto text-blue-400" />
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Tractor Hire</p>
            <p className="text-sm font-bold mt-0.5 text-emerald-400">80% Subsidy</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Mandi prices listing */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900">APMC Mandi Price Board</h3>
              <p className="text-[11px] text-slate-500">Government Minimum Support Prices (MSP)</p>
            </div>
            <button onClick={fetchCrops} className="p-2 text-slate-400 hover:text-slate-800">
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-3">
            {crops.map((crop) => (
              <button 
                key={crop.id}
                onClick={() => { setSelectedCrop(crop); setSellError(null); }}
                className={`w-full p-4 rounded-2xl border transition-all text-left flex justify-between items-center ${
                  selectedCrop?.id === crop.id 
                    ? 'bg-emerald-50/50 border-emerald-500 shadow-sm' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100/60'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">{crop.name}</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {crop.cropCalendar}
                  </p>
                </div>
                <div className="text-right space-y-0.5">
                  <p className="text-xs font-black text-slate-900">₹{crop.marketPrice}/Q</p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 justify-end ${
                    crop.priceTrend === 'up' 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : crop.priceTrend === 'down' 
                        ? 'bg-rose-50 text-rose-600' 
                        : 'bg-slate-100 text-slate-500'
                  }`}>
                    {crop.priceTrend === 'up' ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                    {crop.priceTrend.toUpperCase()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center column: Sell Direct and Soil Advisory */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCrop && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left pane: Crop Specs & Direct Sell */}
              <div className="space-y-4 text-left">
                <div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Mandi Contract Verified</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedCrop.name} Details</h3>
                </div>

                <div className="space-y-2.5 text-xs text-slate-600">
                  <p className="flex justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-400">Current Mandi Rate (MSP):</span>
                    <strong className="text-slate-800">₹{selectedCrop.marketPrice} per Quintal</strong>
                  </p>
                  <p className="flex justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-400">Yield Season:</span>
                    <strong className="text-slate-800">{selectedCrop.cropCalendar}</strong>
                  </p>
                </div>

                {/* Sell Form */}
                <form onSubmit={handleSellDirect} className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Register Direct Mandi Sale</p>
                  
                  {sellError && (
                    <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[10px] text-rose-700 font-semibold text-center">
                      {sellError}
                    </div>
                  )}

                  {sellSuccess ? (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 text-center font-bold">
                      🎉 Sale registered! Livelihood earnings credited to your digital wallet successfully.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input 
                          type="number" 
                          step="0.1" 
                          placeholder="Weight in Quintals (e.g. 5.5)" 
                          value={sellAmount}
                          onChange={(e) => setSellAmount(e.target.value)}
                          required
                          className="flex-1 text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-none"
                        />
                        <button 
                          type="submit" 
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 rounded-xl text-xs font-bold transition-all duration-200"
                        >
                          Confirm Sell
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 text-center">
                        Estimated revenue: <strong className="text-slate-700">₹{(parseFloat(sellAmount || '0') * selectedCrop.marketPrice || 0).toLocaleString('en-IN')}</strong> deposited to Jeevika Wallet
                      </p>
                    </div>
                  )}
                </form>
              </div>

              {/* Right pane: Weather Alert, Soil matches, Subsidies */}
              <div className="space-y-4">
                {selectedCrop.weatherAlert && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-4 w-4 text-amber-600 animate-pulse" />
                      <span>Agro-Meteorological Warning</span>
                    </div>
                    <p className="leading-relaxed text-[11px]">{selectedCrop.weatherAlert}</p>
                  </div>
                )}

                <div className="space-y-3 text-xs">
                  <h4 className="font-bold text-slate-800">Available Subsidies Finder</h4>
                  <div className="space-y-2">
                    {selectedCrop.subsidies?.map((sub, i) => (
                      <div key={i} className="flex gap-2 items-start p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <HandCoins className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold text-slate-800">{sub.split(':')[0]}</p>
                          <p className="text-[10px] text-slate-500">{sub.split(':')[1] || 'Claim at local cooperative office'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Near Bulk buyers block */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Verified Mandi Bulk Buyers Near You</h3>
              <p className="text-xs text-slate-500">Connect directly with bulk commercial agencies to secure stable transport and rates</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {VERIFIED_BUYERS.map((buyer, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3 hover:border-emerald-500 transition-all duration-200">
                  <div className="space-y-1 text-left">
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{buyer.name}</p>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Distance: {buyer.distance}</span>
                      <span>Rate: {buyer.rate}</span>
                    </div>
                  </div>
                  <a 
                    href={`tel:${buyer.contact}`}
                    className="w-full flex items-center justify-center gap-1 bg-slate-900 text-white p-2 rounded-xl text-[10px] font-bold hover:bg-slate-800"
                  >
                    Call Representative <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
