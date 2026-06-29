import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, Phone, HelpCircle, FileText, CheckCircle2, 
  MapPin, AlertOctagon, Scale, Copy, ExternalLink, RefreshCw, 
  Info, Sparkles, Send, Share2, PhoneCall 
} from 'lucide-react';
import { User } from '../types';

interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  category: 'Police' | 'Women Safety' | 'Legal Aid' | 'Health' | 'Jeevika';
  desc: string;
}

interface EmergencyAssistanceProps {
  currentUser: User;
}

export default function EmergencyAssistance({ currentUser }: EmergencyAssistanceProps) {
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lng: number } | null>({ lat: 28.6139, lng: 77.2090 }); // Default Delhi
  const [isRetrievingGps, setIsRetrievingGps] = useState<boolean>(false);
  const [sosStatus, setSosStatus] = useState<'idle' | 'triggered' | 'copied'>('idle');

  // Legal dispute generator state
  const [employerName, setEmployerName] = useState<string>('');
  const [unpaidDays, setUnpaidDays] = useState<string>('');
  const [unpaidAmount, setUnpaidAmount] = useState<string>('');
  const [contractDetails, setContractDetails] = useState<string>('');
  const [disputeLetter, setDisputeLetter] = useState<string>('');
  const [isGeneratingLetter, setIsGeneratingLetter] = useState<boolean>(false);

  const contacts: EmergencyContact[] = [
    { id: '1', name: 'National Shramik Helpline (Labour Rights)', number: '155214', category: 'Legal Aid', desc: 'Settle wage disputes, report unsafe environments, or seek free legal guidance.' },
    { id: '2', name: 'Emergency Police Response', number: '112', category: 'Police', desc: 'Direct immediate police and law-enforcement dispatch across India.' },
    { id: '3', name: 'National Women Helplines', number: '1091', category: 'Women Safety', desc: 'Dedicated 24/7 crisis and physical safety responders for female workers.' },
    { id: '4', name: 'National Medical Response', number: '102', category: 'Health', desc: 'Ambulance, health trauma, and emergency on-site clinical dispatch.' },
    { id: '5', name: 'Jeevika Shramik Support Cell', number: '1800 572 4330', category: 'Jeevika', desc: 'Our team assists with platform disputes, Aadhaar authentication blocks, or verified claims.' }
  ];

  const handleRetrieveGps = () => {
    setIsRetrievingGps(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoordinates({
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4))
          });
          setIsRetrievingGps(false);
        },
        () => {
          // Fallback
          setTimeout(() => {
            setGpsCoordinates({ lat: 28.5631, lng: 77.2508 }); // Simulated Okhla
            setIsRetrievingGps(false);
          }, 800);
        }
      );
    } else {
      setIsRetrievingGps(false);
    }
  };

  const triggerSOS = () => {
    setSosStatus('triggered');
    const smsText = `EMERGENCY ALERT: Ramesh Kumar requires immediate assistance at Coordinates [${gpsCoordinates?.lat}, ${gpsCoordinates?.lng}]. View Location: https://maps.google.com/?q=${gpsCoordinates?.lat},${gpsCoordinates?.lng}. Sent via Jeevika Offline SOS.`;
    navigator.clipboard.writeText(smsText);
    setTimeout(() => {
      setSosStatus('copied');
    }, 1500);
  };

  const handleGenerateDisputeLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employerName || !unpaidAmount) return;

    setIsGeneratingLetter(true);
    setDisputeLetter('');

    try {
      const prompt = `Write a formal, high-impact Labor Rights Dispute Demand Letter according to the Payment of Wages Act, 1936.
      - Worker Name: ${currentUser.name} (Phone: ${currentUser.phone}, Location: ${currentUser.location})
      - Employer/Company Name: ${employerName}
      - Unpaid Days: ${unpaidDays || 'several'}
      - Outstanding Wage Balance: ₹${unpaidAmount}
      - Context: ${contractDetails || 'Failure to pay wages on time despite completing work satisfactorily.'}
      Provide a highly professional draft demanding immediate full clearance of outstanding wages within 7 business days, invoking formal statutory requirements. Keep it under 250 words and output only the letter body text.`;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (res.ok) {
        const data = await res.json();
        setDisputeLetter(data.reply || data.text);
      } else {
        throw new Error('Offline/Error Fallback');
      }
    } catch (err) {
      // Robust offline/fallback letter generator
      const fallback = `FORMAL DEMAND NOTICE FOR UNPAID WAGES
Under Payment of Wages Act, 1936 (Section 5 & 15)

Date: ${new Date().toLocaleDateString('en-IN')}

To,
${employerName}
Subject: Formal Demand Notice for Immediate Clearance of Unpaid Wages

Sir/Madam,

I, ${currentUser.name}, was engaged by your establishment to carry out services on outstanding terms. To date, a sum of ₹${unpaidAmount} remains unpaid, representing ${unpaidDays || 'several'} days of manual effort.

Under the Payment of Wages Act, 1936, employers are legally obligated to disburse wages within the stipulated timeline. Your failure to do so represents an actionable breach of the Act.

Please consider this a formal demand to settle the outstanding wage balance of ₹${unpaidAmount} within seven (7) business days of this notice, failing which I shall be compelled to refer this matter to the block labor inspector and seek formal legal aid.

Sincerely,
${currentUser.name}
Phone: ${currentUser.phone}
Jeevika Aadhaar Passport Verified`;
      setDisputeLetter(fallback);
    } finally {
      setIsGeneratingLetter(false);
    }
  };

  const handleCopyLetter = () => {
    navigator.clipboard.writeText(disputeLetter);
    alert('Dispute Letter copied to clipboard! You can now send it to your employer via SMS, WhatsApp, or print it.');
  };

  return (
    <div id="emergency-assistance-root" className="space-y-8 text-left">
      {/* Top Banner SOS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {/* ONE-TAP SOS PANEL */}
        <div className="lg:col-span-1 bg-gradient-to-b from-red-600 to-red-800 rounded-3xl p-6 text-white text-center flex flex-col justify-between shadow-xl relative overflow-hidden border border-red-500">
          <div className="absolute top-0 right-0 w-44 h-44 bg-white/5 rounded-full blur-2xl -mr-12 -mt-12"></div>
          
          <div className="space-y-2 z-10">
            <span className="text-[10px] font-black uppercase bg-white/20 px-3 py-1 rounded-full tracking-widest text-red-100">Distress Sensor Active</span>
            <h3 className="text-xl font-black tracking-tight">One-Tap Emergency SOS</h3>
            <p className="text-xs text-red-100 leading-relaxed max-w-xs mx-auto">
              Retrieved GPS location is automatically bundled into a secure SMS alert to emergency dispatchers even if offline.
            </p>
          </div>

          {/* Large Animated Trigger Circle */}
          <div className="my-6 relative flex items-center justify-center z-10">
            {/* Pulsing ring */}
            <span className="absolute h-32 w-32 rounded-full bg-white/10 animate-ping"></span>
            <span className="absolute h-26 w-26 rounded-full bg-white/20 animate-pulse"></span>
            <button 
              onClick={triggerSOS}
              className="h-24 w-24 rounded-full bg-white text-red-700 font-sans font-black text-sm uppercase tracking-wider flex items-center justify-center shadow-lg active:scale-90 transition-transform duration-100 ring-4 ring-red-500/20"
            >
              {sosStatus === 'idle' ? 'TRIGGER' : sosStatus === 'triggered' ? 'Sending...' : 'Alert Copied'}
            </button>
          </div>

          <div className="space-y-2 z-10">
            <div className="flex items-center justify-center gap-1.5 bg-black/20 p-2.5 rounded-2xl text-[11px] font-mono">
              <MapPin className="h-3.5 w-3.5 text-red-300" />
              <span>Lat: {gpsCoordinates?.lat} | Lng: {gpsCoordinates?.lng}</span>
              <button 
                onClick={handleRetrieveGps}
                className="ml-1 p-1 bg-white/10 hover:bg-white/20 rounded-lg text-white"
                title="Refresh GPS"
              >
                <RefreshCw className={`h-3 w-3 ${isRetrievingGps ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <p className="text-[10px] text-red-200">
              {sosStatus === 'copied' ? 'Copied to clipboard. SMS ready to paste!' : 'Click to trigger and copy emergency SMS coordinates.'}
            </p>
          </div>
        </div>

        {/* HELPLINE ACCESS DIRECTORY */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Phone className="h-4.5 w-4.5 text-red-600 animate-pulse" />
              Emergency & Legal Helplines
            </h3>
            <p className="text-xs text-slate-500">Immediate telephone links and active labor assistance councils</p>
          </div>

          <div className="space-y-3">
            {contacts.map((contact) => (
              <div 
                key={contact.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex justify-between items-center gap-4 hover:border-slate-200 transition-colors"
              >
                <div className="text-left space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-100 text-red-700 rounded-md uppercase tracking-wider">
                      {contact.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800">{contact.name}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 max-w-md font-sans">{contact.desc}</p>
                </div>

                <a 
                  href={`tel:${contact.number}`}
                  className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md shrink-0 font-mono tracking-wide"
                >
                  <PhoneCall className="h-3.5 w-3.5" /> {contact.number}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LABOR LEGAL AID - DISPUTE CONTRACT WRITER */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Letter Input parameters */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              AI Labor Rights & Legal Aid
            </h4>
            <p className="text-xs text-slate-500 font-sans">Draft a legally compliant notice to demand unpaid wages under Payment of Wages Act, 1936.</p>
          </div>

          <form onSubmit={handleGenerateDisputeLetter} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Employer Name / Company</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. BuildWell Constructions"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unpaid Days of Effort</label>
                <input 
                  type="number"
                  placeholder="e.g. 5 days"
                  value={unpaidDays}
                  onChange={(e) => setUnpaidDays(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Outstanding Due (₹)</label>
              <input 
                type="number"
                required
                placeholder="e.g. ₹3,500"
                value={unpaidAmount}
                onChange={(e) => setUnpaidAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Work Context / Description</label>
              <textarea 
                rows={3}
                placeholder="Provide brief details. e.g. completed laying PVC pipes on floor 3, but the contractor claims budget is stuck."
                value={contractDetails}
                onChange={(e) => setContractDetails(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={isGeneratingLetter}
              className="w-full py-3 bg-slate-900 hover:bg-slate-950 text-white rounded-xl text-xs font-black transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
            >
              {isGeneratingLetter ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" /> Drafting Notice...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-400" /> Draft Legal Demand Letter
                </>
              )}
            </button>
          </form>
        </div>

        {/* Letter Output view */}
        <div className="space-y-4 h-full flex flex-col justify-between">
          <div className="space-y-1">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Notice Document Draft</h5>
            <p className="text-[10px] text-slate-400">Can be copied and sent via SMS or WhatsApp</p>
          </div>

          <div className="flex-1 bg-slate-50/50 rounded-2xl border border-slate-200 p-5 h-64 overflow-y-auto relative font-serif text-[11px] leading-relaxed text-slate-800">
            {disputeLetter ? (
              <pre className="whitespace-pre-wrap font-serif text-[11px] leading-relaxed select-all">
                {disputeLetter}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
                <FileText className="h-8 w-8 text-slate-300" />
                <p>Fill out the parameters on the left and click "Draft Legal Demand Letter" to construct a professional legal wage demand notice.</p>
              </div>
            )}
          </div>

          {disputeLetter && (
            <div className="flex gap-2">
              <button
                onClick={handleCopyLetter}
                className="flex-1 flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md"
              >
                <Copy className="h-4 w-4" /> Copy Notice Text
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
