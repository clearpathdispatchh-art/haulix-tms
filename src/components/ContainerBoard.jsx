// components/ContainerBoard.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, X, Ship, Edit3, RefreshCw, BarChart3, Copy, CheckCircle, Loader2, Zap, ChevronDown
} from 'lucide-react';
import {
  collection, onSnapshot, query, where, orderBy, getDocs, doc, updateDoc
} from 'firebase/firestore';
import { db } from '../firebase';

// ────────────── DATE HELPERS ──────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const cleanDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const d = new Date(cleanDate + 'T00:00:00');
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });
  } catch (_) {
    return dateStr;
  }
};

// ────────────── CORE COLOR LOGIC ──────────────
const getRowColorClass = (load) => {
  if (load.status === 'Ready for Billing' || load.isBillingComplete || load.status === 'Completed' || load.isTerminated) {
    return 'bg-black text-white hover:bg-gray-800';
  }
  if (load.isReadyForPickup || load.readyForPickup) {
    return 'bg-yellow-500 text-yellow-950 font-black animate-pulse hover:bg-yellow-600';
  }
  if (load.isDroppedAtCustomer) {
    return 'bg-yellow-300 text-yellow-900 hover:bg-yellow-400 animate-pulse'; 
  }
  if (load.isInYard || load.isInYardPrePull || load.isInYardReturn) {
    return 'bg-blue-300 text-blue-900 hover:bg-blue-400';
  }
  if (load.isGrounded) {
    return 'bg-green-400 text-green-950 hover:bg-green-500';
  }
  if (load.etaDate) {
    return 'bg-orange-300 text-orange-900 hover:bg-orange-400';
  }
  return 'bg-pink-300 text-pink-900 hover:bg-pink-400';
};

// ────────────── SORTING PRIORITY ──────────────
const getSortPriority = (load) => {
  if (load.status === 'Ready for Billing' || load.isBillingComplete || load.status === 'Completed' || load.isTerminated) return 1;
  if (load.isReadyForPickup || load.readyForPickup) return 2;
  if (load.isDroppedAtCustomer) return 3;
  if (load.isInYard || load.isInYardPrePull || load.isInYardReturn) return 4;
  if (load.isGrounded) return 5;
  if (load.etaDate) return 6;
  return 7;
};

// ────────────── DERIVE RAIL CARRIER & LOCATION ──────────────
const getRailCarrier = (load) => {
  if (load.returnLocation && load.returnLocation.trim() !== '') {
    return load.returnLocation.split(' - ')[0].trim();
  }
  const terminal = (load.terminal || '').toUpperCase().trim();
  if (terminal && terminal !== 'N/A' && terminal !== 'NONE') {
    const shortTerminal = terminal.split(' - ')[0].trim();
    if (shortTerminal) return shortTerminal;
  }
  if (load.railCarrier && load.railCarrier.trim() !== '') {
    return load.railCarrier;
  }
  return '—';
};

const isTerminatedOrBilling = (load) => {
  return load.isTerminated || load.isBillingComplete || load.status === 'Completed';
};

// ────────────── MAIN COMPONENT ──────────────
const ContainerBoard = ({ companyId, setFeedback, onEdit }) => {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boardView, setBoardView] = useState('import'); 
  const [searchTerm, setSearchTerm] = useState('');

  // Stats States
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [statsFilter, setStatsFilter] = useState('today');
  const [statsData, setStatsData] = useState([]);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsTotal, setStatsTotal] = useState(0);

  // Copy Menu State
  const [isCopyMenuOpen, setIsCopyMenuOpen] = useState(false);

  // ✅ Quick Edit State
  const [quickEditLoad, setQuickEditLoad] = useState(null);
  const [quickEditForm, setQuickEditForm] = useState({
    etaDate: '', etaTime: '', isGrounded: false, isInYard: false, lfdDate: '',
    isDroppedAtCustomer: false, isReadyForPickup: false
  });
  const [isSavingQuickEdit, setIsSavingQuickEdit] = useState(false);

  useEffect(() => {
    if (!companyId) return;
    
    const q = query(
      collection(db, 'companies', companyId, 'loads'),
      where('status', 'in', [
        'Open', 'Dispatched', 'In Transit', 'Delivered', 'Completed'
      ]),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => {
        const data = d.data();
        return { 
          id: d.id, 
          ...data,
          type: data.shipmentType || data.type || 'import' 
        };
      });
      
      const activeLoads = all.filter((l) => 
        !l.isDeleted && 
        l.status !== 'Paid' && 
        l.status !== 'Archived'
      );
      
      setContainers(activeLoads);
      setLoading(false);
    });
    return () => unsub();
  }, [companyId]);

  // Fetch Stats Logic
  useEffect(() => {
    if (!isStatsModalOpen || !companyId) return;

    const fetchAllLoadsForStats = async () => {
      setStatsLoading(true);
      try {
        const custSnap = await getDocs(collection(db, 'companies', companyId, 'customers'));
        const validCustomers = custSnap.docs.map(d => ({
          name: d.data().name,
          cleanName: (d.data().name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
        }));

        const q = query(collection(db, 'companies', companyId, 'loads'));
        const snap = await getDocs(q);
        const allLoads = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

        const filteredByTime = allLoads.filter(load => {
          let loadDate = 0;
          if (load.createdAt) {
            loadDate = load.createdAt.toDate ? load.createdAt.toDate().getTime() : new Date(load.createdAt).getTime();
          } else if (load.dateAdded) {
            loadDate = new Date(load.dateAdded).getTime();
          }

          if (statsFilter === 'today') return loadDate >= startOfDay;
          if (statsFilter === 'week') return loadDate >= startOfWeek.getTime();
          if (statsFilter === 'month') return loadDate >= startOfMonth;
          return true;
        });

        const grouped = {};
        
        filteredByTime.forEach(load => {
          if (!load.customerName) return;
          const rawName = load.customerName.trim();
          const cleanRaw = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');

          const officialCustomer = validCustomers.find(vc => 
            vc.cleanName === cleanRaw || 
            (cleanRaw.length > 3 && vc.cleanName.includes(cleanRaw)) || 
            (vc.cleanName.length > 3 && cleanRaw.includes(vc.cleanName))
          );

          if (!officialCustomer) return;
          const displayName = officialCustomer.name;

          if (!grouped[displayName]) {
            grouped[displayName] = { count: 0, dates: new Set() };
          }
          grouped[displayName].count += 1;

          let dateStr = '';
          if (load.createdAt) {
            const d = load.createdAt.toDate ? load.createdAt.toDate() : new Date(load.createdAt);
            if (!isNaN(d.getTime())) dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          } else if (load.appointmentDate) {
            dateStr = formatDate(load.appointmentDate);
          }
          if (dateStr) grouped[displayName].dates.add(dateStr);
        });

        const result = Object.entries(grouped)
          .map(([customer, data]) => ({ 
            customer, 
            count: data.count, 
            dates: Array.from(data.dates).join(', ') 
          }))
          .sort((a, b) => b.count - a.count);

        setStatsData(result);
        setStatsTotal(result.reduce((sum, item) => sum + item.count, 0));
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchAllLoadsForStats();
  }, [isStatsModalOpen, statsFilter, companyId]);


  const filteredContainers = useMemo(() => {
    let list = containers.filter(c => {
      const isBlack = isTerminatedOrBilling(c);
      
      if (boardView === 'billing-import') return c.type === 'import' && isBlack;
      if (boardView === 'billing-export') return c.type === 'export' && isBlack;
      if (boardView === 'import') return c.type === 'import' && !isBlack;
      if (boardView === 'export') return c.type === 'export' && !isBlack;
      
      return false;
    });
    
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      list = list.filter(
        (c) =>
          c.containerNo?.toLowerCase().includes(t) ||
          c.customerName?.toLowerCase().includes(t) ||
          c.bookingNo?.toLowerCase().includes(t) ||
          c.vesselName?.toLowerCase().includes(t) ||
          getRailCarrier(c)?.toLowerCase().includes(t) ||
          c.railCarrier?.toLowerCase().includes(t)
      );
    }

    list.sort((a, b) => {
      const priorityA = getSortPriority(a);
      const priorityB = getSortPriority(b);
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return list;
  }, [containers, boardView, searchTerm]);

  // ✅ Extract unique terminals from the current filtered list
  const uniqueTerminals = useMemo(() => {
    const terminals = new Set();
    filteredContainers.forEach(c => {
      const carrier = getRailCarrier(c);
      if (carrier && carrier !== '—') terminals.add(carrier);
    });
    return Array.from(terminals).sort();
  }, [filteredContainers]);

  // ✅ Handle Copy for Rail (with Terminal Filtering)
  const handleCopyForRail = (selectedTerminal = 'ALL') => {
    let toCopy = filteredContainers;
    
    if (selectedTerminal !== 'ALL') {
      toCopy = filteredContainers.filter(c => getRailCarrier(c) === selectedTerminal);
    }
    
    if (toCopy.length === 0) {
      setFeedback(`⚠️ No containers found for ${selectedTerminal}`);
      return;
    }
    
    const containerNumbers = toCopy.map(c => c.containerNo).filter(Boolean).join(', ');
    navigator.clipboard.writeText(containerNumbers);
    
    setFeedback(`✅ Copied ${toCopy.length} containers for ${selectedTerminal}`);
    setIsCopyMenuOpen(false);
  };

  // ✅ Open Quick Edit
  const openQuickEdit = (load, e) => {
    e.stopPropagation();
    setQuickEditLoad(load);
    setQuickEditForm({
      etaDate: load.etaDate || '',
      etaTime: load.etaTime || '',
      isGrounded: load.isGrounded || false,
      isInYard: load.isInYard || false,
      lfdDate: load.lfdDate || '',
      isDroppedAtCustomer: load.isDroppedAtCustomer || false,
      isReadyForPickup: load.isReadyForPickup || false
    });
  };

  // ✅ Save Quick Edit
  const handleSaveQuickEdit = async () => {
    if (!quickEditLoad) return;
    setIsSavingQuickEdit(true);
    try {
      const loadRef = doc(db, 'companies', companyId, 'loads', quickEditLoad.id);
      await updateDoc(loadRef, {
        etaDate: quickEditForm.etaDate,
        etaTime: quickEditForm.etaTime,
        isGrounded: quickEditForm.isGrounded,
        isInYard: quickEditForm.isInYard,
        lfdDate: quickEditForm.lfdDate,
        isDroppedAtCustomer: quickEditForm.isDroppedAtCustomer,
        isReadyForPickup: quickEditForm.isReadyForPickup,
        updatedAt: new Date().toISOString()
      });
      setFeedback(`✅ Updated status for ${quickEditLoad.containerNo}`);
      setQuickEditLoad(null);
    } catch (error) {
      console.error("Error updating quick edit:", error);
      setFeedback("❌ Failed to update status");
    } finally {
      setIsSavingQuickEdit(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="text-sm font-bold text-slate-500">Loading Tracking Sheets...</span>
        </div>
      </div>
    );
  }

  const isImportView = boardView === 'import' || boardView === 'billing-import';
  const isExportView = boardView === 'export' || boardView === 'billing-export';

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm relative">
      
      {/* ================= HEADER & TABS ================= */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Ship className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800 tracking-tight">Live Tracking Board</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Auto-synced with Load Form</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setBoardView('import')} className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${boardView === 'import' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}>IMPORTS</button>
          <button onClick={() => setBoardView('export')} className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${boardView === 'export' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}>EXPORTS</button>
          
          <div className="w-px h-6 bg-slate-300 mx-1 hidden sm:block"></div>

          <button onClick={() => setBoardView('billing-import')} className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${boardView === 'billing-import' ? 'bg-black text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}>BILLING IMPORTS</button>
          <button onClick={() => setBoardView('billing-export')} className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${boardView === 'billing-export' ? 'bg-black text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}>BILLING EXPORTS</button>

          <div className="w-px h-6 bg-slate-300 mx-1 hidden sm:block"></div>
          
          {/* ✅ COPY FOR RAIL DROPDOWN */}
          <div className="relative">
            <button 
              onClick={() => setIsCopyMenuOpen(!isCopyMenuOpen)} 
              className="px-4 py-2 rounded-xl font-bold text-sm transition-all bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 flex items-center gap-2 shadow-sm"
            >
              <Copy className="w-4 h-4" /> Copy for Rail <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isCopyMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isCopyMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsCopyMenuOpen(false)}></div>
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 pb-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Terminal</div>
                  
                  <button 
                    onClick={() => handleCopyForRail('ALL')} 
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm font-bold text-slate-700 flex justify-between"
                  >
                    <span>All Containers</span>
                    <span className="text-slate-400">({filteredContainers.length})</span>
                  </button>
                  
                  <div className="h-px bg-slate-100 my-1"></div>
                  
                  {uniqueTerminals.length === 0 ? (
                    <div className="px-4 py-2 text-xs text-slate-400 italic">No terminals found</div>
                  ) : (
                    uniqueTerminals.map(term => {
                      const count = filteredContainers.filter(c => getRailCarrier(c) === term).length;
                      return (
                        <button 
                          key={term} 
                          onClick={() => handleCopyForRail(term)} 
                          className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm font-bold text-slate-700 flex justify-between"
                        >
                          <span className="truncate pr-2">{term}</span>
                          <span className="text-blue-600">({count})</span>
                        </button>
                      )
                    })
                  )}
                </div>
              </>
            )}
          </div>

          <button onClick={() => setIsStatsModalOpen(true)} className="px-4 py-2 rounded-xl font-bold text-sm transition-all bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 flex items-center gap-2 shadow-sm">
            <BarChart3 className="w-4 h-4" /> Stats
          </button>
        </div>
      </div>

      {/* ================= SEARCH BAR ================= */}
      <div className="bg-white border-b px-4 py-3 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 max-w-xl w-full">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${boardView.replace('-', ' ')}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="text-xs font-black text-slate-500 bg-slate-100 px-3 py-2 rounded-lg whitespace-nowrap border border-slate-200">
            Found: <span className="text-blue-600">{filteredContainers.length}</span>
          </div>
        </div>
        
        {/* Color Legend */}
        <div className="hidden lg:flex items-center gap-3 text-[9px] font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-black rounded-sm"></div> Billing</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-yellow-500 animate-pulse rounded-sm"></div> Ready (Pickup)</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-yellow-300 rounded-sm"></div> At Cust</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-green-400 rounded-sm"></div> Grounded</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-blue-300 rounded-sm"></div> In Yard</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-orange-300 rounded-sm"></div> ETA</div>
          <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-pink-300 rounded-sm"></div> Pending</div>
        </div>
      </div>

      {/* ================= SPREADSHEET VIEW ================= */}
      <div className="w-full overflow-x-auto bg-slate-100 p-2">
        <table className="w-full text-left border-collapse bg-white shadow-sm border border-slate-300 table-fixed">
          
          {isImportView && (
            <thead>
              <tr className="sticky top-0 z-20 bg-slate-200 text-[10px] font-black text-slate-700 uppercase tracking-wider border-b-2 border-slate-300 shadow-sm">
                <th className="px-3 py-2 border-r border-slate-300 w-32 bg-slate-200">Customer</th>
                <th className="px-3 py-2 border-r border-slate-300 w-20 bg-slate-200">Rail</th>
                <th className="px-3 py-2 border-r border-slate-300 w-32 bg-slate-200">Container #</th>
                <th className="px-3 py-2 border-r border-slate-300 w-24 bg-slate-200">Pick up</th>
                <th className="px-3 py-2 border-r border-slate-300 w-16 text-center bg-slate-200">Size</th>
                <th className="px-3 py-2 border-r border-slate-300 w-20 bg-slate-200">SSL</th>
                <th className="px-3 py-2 border-r border-slate-300 w-20 bg-slate-200">ETA</th>
                <th className="px-3 py-2 border-r border-slate-300 w-20 bg-slate-200">ETA Time</th>
                <th className="px-3 py-2 border-r border-slate-300 w-24 bg-red-100 text-red-800">LFD</th>
                <th className="px-3 py-2 border-r border-slate-300 w-24 bg-slate-200">Prepull Date</th>
                <th className="px-3 py-2 border-r border-slate-300 w-24 bg-slate-200">Delivery Date</th>
                <th className="px-3 py-2 text-center w-12 bg-slate-200">Edit</th>
              </tr>
            </thead>
          )}

          {isExportView && (
  <thead>
    <tr className="sticky top-0 z-20 bg-slate-200 text-[10px] font-black text-slate-700 uppercase tracking-wider border-b-2 border-slate-300 shadow-sm">
      <th className="px-2 py-2 border-r border-slate-300 w-[120px] bg-slate-200">Customer</th>
      <th className="px-2 py-2 border-r border-slate-300 w-[120px] bg-slate-200">Container #</th>
      <th className="px-2 py-2 border-r border-slate-300 w-[80px] bg-slate-200">Booking #</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[120px] bg-slate-200">Release Location</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[50px] bg-slate-200">SSL</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[60px] text-center bg-slate-200">Size</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[110px] bg-slate-200">Vessel Name</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[90px] bg-slate-200">Return Rail</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[100px] bg-slate-200">Port Name</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[60px] bg-slate-200">ERD</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[60px] bg-red-100 text-red-800">CUT OFF</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[70px] bg-slate-200">Prepull</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[70px] bg-slate-200">Loading</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[70px] bg-slate-200">Return</th>
                <th className="px-2 py-2 border-r border-slate-300 w-[70px] bg-slate-200">Rail Bill</th>
                <th className="px-2 py-2 text-center w-[40px] bg-slate-200">Edit</th>
              </tr>
            </thead>
          )}

          <tbody className="divide-y divide-slate-300">
            {filteredContainers.map((load) => {
              const rowColor = getRowColorClass(load);
              
              const isLfdUrgent = load.lfdDate && 
                !load.isInYard && !load.isInYardPrePull && !load.isInYardReturn && 
                !load.isDroppedAtCustomer && !load.isReadyForPickup && 
                !load.isTerminated && load.status !== 'Completed' && load.status !== 'Ready for Billing';

              const lfdCellClass = isLfdUrgent ? 'bg-red-500 text-white font-black animate-pulse' : '';
              const cutoffCellClass = load.cutoffDate ? 'bg-red-500 text-white font-black' : '';

              return (
                <tr 
                  key={load.id} 
                  className={`${rowColor} transition-all cursor-pointer text-xs font-bold`}
                  onClick={() => onEdit && onEdit(load)}
                >
                  
                  {isImportView && (
                    <>
                      <td className="px-3 py-2 border-r border-black/10 truncate" title={load.customerName}>{load.customerName || '—'}</td>
                      <td className="px-3 py-2 border-r border-black/10">
                        {load.returnLocation ? load.returnLocation : getRailCarrier(load)}
                      </td>
                      <td className="px-3 py-2 border-r border-black/10 font-black">{load.containerNo || '—'}</td>
                      <td className="px-3 py-2 border-r border-black/10">{load.pickupNo || '—'}</td>
                      <td className="px-3 py-2 border-r border-black/10 text-center">{load.size?.split(' ')[0] || '—'}</td>
                      <td className="px-3 py-2 border-r border-black/10 truncate">{load.shippingLine || '—'}</td>
                      <td className="px-3 py-2 border-r border-black/10">{formatDate(load.etaDate)}</td>
                      <td className="px-3 py-2 border-r border-black/10">{load.etaTime || '—'}</td>
                      
                      <td className={`px-3 py-2 border-r border-black/10 ${lfdCellClass}`}>
                        {formatDate(load.lfdDate)}
                      </td>
                      
                      <td className="px-3 py-2 border-r border-black/10">{formatDate(load.prepullDate)}</td>
                      
                      <td className="px-3 py-2 border-r border-black/10">
                        {formatDate(load.deliveryDate || load.appointmentDate)}
                      </td>
                    </>
                  )}

                  {isExportView && (
                      <>
    <td className="px-2 py-2 border-r border-black/10 truncate" title={load.customerName}>{load.customerName || '—'}</td>
    <td className="px-2 py-2 border-r border-black/10 font-black truncate" title={load.containerNo}>{load.containerNo || '—'}</td>
    <td className="px-2 py-2 border-r border-black/10 font-black truncate" title={load.bookingNo}>{load.bookingNo || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10 truncate" title={load.releaseLocation || load.terminal}>{load.releaseLocation || load.terminal || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10 truncate">{load.shippingLine || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10 text-center">{load.size?.split(' ')[0] || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10 truncate" title={load.vesselName}>{load.vesselName || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10 truncate" title={getRailCarrier(load)}>{getRailCarrier(load)}</td>
                      <td className="px-2 py-2 border-r border-black/10 truncate" title={load.portName}>{load.portName || '—'}</td>
                      <td className="px-2 py-2 border-r border-black/10">{formatDate(load.erdDate)}</td>
                      
                      <td className={`px-2 py-2 border-r border-black/10 ${cutoffCellClass}`}>
                        {formatDate(load.cutoffDate)}
                      </td>
                      
                      <td className="px-2 py-2 border-r border-black/10">{formatDate(load.prepullDate)}</td>
                      <td className="px-2 py-2 border-r border-black/10">{formatDate(load.loadingDate)}</td>
                      <td className="px-2 py-2 border-r border-black/10">{formatDate(load.returnDate)}</td>
                      <td className="px-2 py-2 border-r border-black/10 text-center truncate">
                        {load.railBill ? `✅ ${load.railBillNumber || 'Yes'}` : '❌ No'}
                      </td>
                    </>
                  )}

                  {/* ✅ QUICK EDIT BUTTON */}
                  <td className="px-1 py-2 text-center whitespace-nowrap">
                    <button 
                      onClick={(e) => openQuickEdit(load, e)}
                      className="p-1.5 bg-white/50 hover:bg-white rounded-lg transition-colors mx-auto flex items-center justify-center shadow-sm border border-black/10"
                      title="Quick Update Status"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-700" />
                    </button>
                  </td>

                </tr>
              );
            })}
            
            {filteredContainers.length === 0 && (
              <tr>
                <td colSpan={isImportView ? 12 : 16} className="px-4 py-12 text-center text-slate-400 font-bold italic bg-white">
                  No {boardView.replace('-', ' ')} containers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ QUICK EDIT MODAL */}
      {quickEditLoad && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setQuickEditLoad(null)}></div>
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
            
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" /> Quick Update
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{quickEditLoad.containerNo}</p>
              </div>
              <button onClick={() => setQuickEditLoad(null)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase">ETA Date</label>
                  <input type="date" value={quickEditForm.etaDate} onChange={e => setQuickEditForm({...quickEditForm, etaDate: e.target.value})} className="w-full mt-1 p-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase">ETA Time</label>
                  <input type="time" value={quickEditForm.etaTime} onChange={e => setQuickEditForm({...quickEditForm, etaTime: e.target.value})} className="w-full mt-1 p-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-blue-500" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">LFD Date</label>
                <input type="date" value={quickEditForm.lfdDate} onChange={e => setQuickEditForm({...quickEditForm, lfdDate: e.target.value})} className="w-full mt-1 p-2.5 border-2 border-red-200 bg-red-50 rounded-xl text-sm font-bold text-red-800 outline-none focus:border-red-500" />
              </div>

              {/* ✅ 2x2 Grid for Statuses */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                
                <label className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${quickEditForm.isGrounded ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-green-300'}`}>
                  <span className="text-xs font-black text-slate-700">Grounded</span>
                  <input type="checkbox" checked={quickEditForm.isGrounded} onChange={e => setQuickEditForm({...quickEditForm, isGrounded: e.target.checked})} className="w-5 h-5 accent-green-600 rounded" />
                </label>
                
                <label className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${quickEditForm.isInYard ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}>
                  <span className="text-xs font-black text-slate-700">In Yard</span>
                  <input type="checkbox" checked={quickEditForm.isInYard} onChange={e => setQuickEditForm({...quickEditForm, isInYard: e.target.checked})} className="w-5 h-5 accent-blue-600 rounded" />
                </label>

                <label className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${quickEditForm.isDroppedAtCustomer ? 'border-yellow-500 bg-yellow-50' : 'border-slate-200 hover:border-yellow-300'}`}>
                  <span className="text-xs font-black text-slate-700">Dropped At Cust</span>
                  <input type="checkbox" checked={quickEditForm.isDroppedAtCustomer} onChange={e => setQuickEditForm({...quickEditForm, isDroppedAtCustomer: e.target.checked})} className="w-5 h-5 accent-yellow-600 rounded" />
                </label>

                <label className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${quickEditForm.isReadyForPickup ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-red-300'}`}>
                  <span className="text-xs font-black text-slate-700">Ready Pickup</span>
                  <input type="checkbox" checked={quickEditForm.isReadyForPickup} onChange={e => setQuickEditForm({...quickEditForm, isReadyForPickup: e.target.checked})} className="w-5 h-5 accent-red-600 rounded" />
                </label>

              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-3">
                <button onClick={() => setQuickEditLoad(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                <button onClick={handleSaveQuickEdit} disabled={isSavingQuickEdit} className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center justify-center gap-2">
                  {isSavingQuickEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  {isSavingQuickEdit ? 'Saving...' : 'Save Updates'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ✅ STATS MODAL */}
      {isStatsModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsStatsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2 rounded-xl text-white">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-slate-900 text-lg">Container Intake Stats</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Containers added by Customer</p>
                </div>
              </div>
              <button onClick={() => setIsStatsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-white border-b flex gap-2">
              <button onClick={() => setStatsFilter('today')} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${statsFilter === 'today' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Today</button>
              <button onClick={() => setStatsFilter('week')} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${statsFilter === 'week' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>This Week</button>
              <button onClick={() => setStatsFilter('month')} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${statsFilter === 'month' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>This Month</button>
              <button onClick={() => setStatsFilter('all')} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${statsFilter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All Time</button>
            </div>

            <div className="p-4 overflow-y-auto bg-slate-50 flex-1">
              {statsLoading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin mb-2" />
                  <span className="text-xs font-bold text-slate-500">Calculating...</span>
                </div>
              ) : statsData.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-bold italic">
                  No containers found for this timeframe.
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Customer Name</th>
                        <th className="px-4 py-3 text-center">Dates Added</th>
                        <th className="px-4 py-3 text-right">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {statsData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-bold text-slate-700 truncate max-w-[200px]">{row.customer}</td>
                          <td className="px-4 py-3 text-center text-xs text-slate-500 font-medium">{row.dates || '—'}</td>
                          <td className="px-4 py-3 text-right font-black text-indigo-600 text-lg">{row.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-slate-200 bg-white flex justify-between items-center">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Total Containers</span>
              <span className="text-2xl font-black text-indigo-600">{statsTotal}</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ContainerBoard;