// src/LandingPage.jsx
import React, { useState } from 'react';
import { 
  Truck, ArrowRight, ShieldCheck, Box, DollarSign, BarChart3, 
  X, Mail, Building, Send, CheckCircle, Globe, Zap
} from 'lucide-react';
import { db } from './firebase'; // Make sure this path is correct
import { collection, addDoc } from 'firebase/firestore';

const LandingPage = () => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', company: '', containers: '500+' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Save lead to Firebase
      await addDoc(collection(db, 'leads'), {
        ...formData,
        source: 'Website Landing Page',
        createdAt: new Date().toISOString()
      });
      setIsSuccess(true);
      setTimeout(() => {
        setIsDemoModalOpen(false);
        setIsSuccess(false);
        setFormData({ name: '', email: '', company: '', containers: '500+' });
      }, 3000);
    } catch (error) {
      console.error("Error submitting lead: ", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginClick = () => {
    // This will redirect them to your existing app logic
    // Assuming your app is at the root path, you might need to adjust this based on your routing
    window.location.href = '/app'; 
  };

  return (
    <div className="min-h-screen bg-[#050814] text-slate-200 selection:bg-purple-500/30 overflow-hidden font-sans">
      
      {/* ================= NAVBAR ================= */}
      <nav className="fixed top-0 w-full z-50 bg-[#050814]/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/nexdray-logo.png" alt="NexDray" className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(124,58,237,0.5)]" />
            <span className="text-xl font-black tracking-[0.15em] text-white">NEXDRAY</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#solutions" className="hover:text-white transition-colors">Solutions</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleLoginClick} className="text-sm font-bold text-slate-300 hover:text-white transition-colors">
              Log In
            </button>
            <button 
              onClick={() => setIsDemoModalOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all"
            >
              Book a Demo
            </button>
          </div>
        </div>
      </nav>

      {/* ================= HERO SECTION ================= */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Ambient Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700 text-xs font-bold text-purple-400 mb-8">
            <Zap className="w-4 h-4" /> The #1 Drayage TMS for Modern Fleets
          </div>
          <h1 className="text-5xl lg:text-7xl font-black tracking-tight text-white mb-8 leading-[1.1]">
            Move Freight.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
              Master Operations.
            </span>
          </h1>
          <p className="text-lg lg:text-xl text-slate-400 font-medium max-w-2xl mx-auto mb-12 leading-relaxed">
            One intelligent platform to manage dispatch, drayage, deliveries, and billing — all in one place. Built for logistics companies processing 500+ containers a month.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => setIsDemoModalOpen(true)}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl font-bold text-lg shadow-[0_0_30px_rgba(124,58,237,0.4)] transition-all flex items-center justify-center gap-2"
            >
              Get a Demo <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={handleLoginClick}
              className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center"
            >
              Client Login
            </button>
          </div>

          {/* Dashboard Mockup */}
          <div className="mt-20 relative mx-auto max-w-5xl">
            <div className="absolute inset-0 bg-gradient-to-t from-[#050814] via-transparent to-transparent z-10"></div>
            <div className="rounded-2xl border border-slate-700/50 bg-[#0D1117] p-2 shadow-2xl relative">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              {/* Replace with a real screenshot of your Container Board or Dashboard */}
              <div className="bg-slate-900 w-full h-[400px] rounded-b-xl flex items-center justify-center text-slate-600 font-bold border border-slate-800 border-t-0">
                [ Insert Screenshot of Your Beautiful Dashboard Here ]
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= FEATURES SECTION ================= */}
      <div id="features" className="py-24 bg-[#0D1117] border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">Everything you need to scale</h2>
            <p className="text-slate-400 text-lg">Built by dispatchers, for dispatchers. No fluff, just tools that work.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Box, title: 'Live Container Board', desc: 'Track every container from port to yard to customer with real-time status updates.' },
              { icon: Truck, title: 'Driver Mobile App', desc: 'Drivers receive loads, update statuses, and upload PODs directly from their phones.' },
              { icon: DollarSign, title: 'Automated Invoicing', desc: 'Generate invoices, track profit margins, and export perfectly formatted data to QuickBooks.' },
              { icon: BarChart3, title: 'Profit Analytics', desc: 'See your margins by customer, truck, or lane. Know exactly where you make money.' }
            ].map((feature, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#050814] border border-slate-800 hover:border-purple-500/50 transition-colors group">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <footer className="py-12 bg-[#050814] border-t border-slate-800 text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <img src="/nexdray-logo.png" alt="NexDray" className="w-8 h-8 opacity-50 grayscale" />
          <span className="text-lg font-black tracking-[0.15em] text-slate-500">NEXDRAY</span>
        </div>
        <p className="text-slate-600 text-sm font-medium mb-4">
          © {new Date().getFullYear()} NexDray Logistics. All rights reserved.
        </p>
        <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="mailto:support@nexdray.com" className="hover:text-white transition-colors">support@nexdray.com</a>
        </div>
      </footer>

      {/* ================= BOOK A DEMO MODAL ================= */}
      {isDemoModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#050814]/90 backdrop-blur-sm" onClick={() => !isSubmitting && setIsDemoModalOpen(false)}></div>
          <div className="bg-[#0D1117] border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <div>
                <h3 className="text-xl font-bold text-white">Book a Demo</h3>
                <p className="text-sm text-slate-400 mt-1">See how NexDray can scale your operations.</p>
              </div>
              <button onClick={() => setIsDemoModalOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {isSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Request Received!</h4>
                  <p className="text-slate-400 text-sm">Our team will contact you within 24 hours to schedule your demo.</p>
                </div>
              ) : (
                <form onSubmit={handleDemoSubmit} className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Full Name *</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:border-purple-500 outline-none" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Work Email *</label>
                    <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:border-purple-500 outline-none" placeholder="john@company.com" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Company Name *</label>
                    <input required type="text" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:border-purple-500 outline-none" placeholder="Your Logistics Co." />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Monthly Containers</label>
                    <select value={formData.containers} onChange={e => setFormData({...formData, containers: e.target.value})} className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white focus:border-purple-500 outline-none">
                      <option value="Less than 500">Less than 500</option>
                      <option value="500+">500+</option>
                      <option value="1000+">1000+</option>
                      <option value="5000+">5000+</option>
                    </select>
                  </div>
                  <button disabled={isSubmitting} type="submit" className="w-full py-3.5 mt-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                    {isSubmitting ? 'Submitting...' : <><Send className="w-4 h-4" /> Request Demo</>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;