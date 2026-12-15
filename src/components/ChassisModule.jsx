// components/ChassisModule.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus, Search, Trash2, Edit3, X, Anchor, Calendar, Hash, FileText,
  CheckCircle, AlertCircle, RefreshCw, Truck, Wrench, Clock,
  Users, ChevronDown, ChevronUp, History
} from 'lucide-react';
import {
  collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, getDocs, where
} from 'firebase/firestore';
import { db } from '../firebase.js';

// Active load statuses that block a dedicated chassis from being reused
const ACTIVE_LOAD_STATUSES = ['Open', 'Dispatched', 'In Transit', 'Delivered', 'Ready for Billing'];

const normalizeKey = (v) => String(v || '').trim().toLowerCase();

const ChassisModule = ({ companyId, setFeedback, isAdmin, isDispatcher }) => {
  const [chassisList, setChassisList] = useState([]);
  const [loadsList, setLoadsList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingChassis, setEditingChassis] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    type: '40ft',
    vin: '',
    year: '',
    licensePlate: '',
    tareWeight: '',
    tareWeightType: 'lbs',
    status: 'Active',
    location: 'Inside',
    moves: '',
    lifeCycle: 'Active',
    lastPreventiveMaintenance: '',
    nextPreventiveMaintenance: '',
    lastPreventiveMaintenance2: '',
    nextPreventiveMaintenance2: '',
    lastPreventiveMaintenance3: '',
    nextPreventiveMaintenance3: '',
    lastAnnualInspection: '',
    nextAnnualInspection: '',
    alignmentDate: '',
    notes: '',
    manufacturer: '',
    model: '',
    capacity: '',
    tireSize: '',
    axleCount: '',
    lastServiceDate: '',
    nextServiceDate: '',
    isTerminalChassis: false
  });

  // ===== CHASSIS LISTENER =====
  useEffect(() => {
    if (!companyId) return;
    const q = query(collection(db, 'companies', companyId, 'chassis'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChassisList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [companyId]);

  // ===== LOADS LISTENER (for live occupancy + history) =====
  useEffect(() => {
    if (!companyId) return;
    const q = query(collection(db, 'companies', companyId, 'loads'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLoadsList(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [companyId]);

  // ===== COMPUTE USAGE FOR A CHASSIS =====
  const getChassisUsage = useCallback((chassisName) => {
    const key = normalizeKey(chassisName);
    if (!key) return { activeLoads: [], currentLoad: null, history: [], isOccupied: false };

    const chassisLoads = loadsList.filter(l =>
  normalizeKey(l.chassisNumber) === key &&
  (l.chassisSource || 'Company') !== 'Terminal'
);

    const sorted = [...chassisLoads].sort((a, b) => {
      const ta = new Date(a.updatedAt || a.createdAt || a.appointmentDate || 0).getTime();
      const tb = new Date(b.updatedAt || b.createdAt || b.appointmentDate || 0).getTime();
      return tb - ta;
    });

    const activeLoads = chassisLoads.filter(l => ACTIVE_LOAD_STATUSES.includes(l.status));

    const history = sorted.slice(0, 10).map(load => {
      const legs = load.legs || [];
      const drivers = [...new Set(legs.map(leg => leg.driverName).filter(Boolean))].join(', ') || 'N/A';
      const trucks = [...new Set(legs.map(leg => leg.truckNo).filter(Boolean))].join(', ') || 'N/A';
      return {
        id: load.id,
        containerNo: load.containerNo || 'N/A',
        workOrderNo: load.workOrderNo || 'N/A',
        customerName: load.customerName || 'N/A',
        driverName: drivers,
        truckNo: trucks,
        status: load.status || 'Open',
        date: load.appointmentDate || (load.updatedAt ? String(load.updatedAt).split('T')[0] : ''),
      };
    });

    const currentLoad = activeLoads[0] || null;
    const currentDriver = currentLoad
      ? ([...new Set((currentLoad.legs || []).map(l => l.driverName).filter(Boolean))].join(', ') || 'N/A')
      : 'N/A';

    return {
      activeLoads,
      currentLoad,
      currentDriver,
      history,
      isOccupied: activeLoads.length > 0
    };
  }, [loadsList]);

  // Usage map for all chassis
  const usageByChassis = useMemo(() => {
    const map = {};
    chassisList.forEach(ch => {
      map[ch.id] = getChassisUsage(ch.name);
    });
    return map;
  }, [chassisList, getChassisUsage]);

  // ===== FILTER CHASSIS =====
  const filteredChassis = chassisList.filter(ch => {
    const search = searchTerm.toLowerCase();
    const matchesSearch = ch.name?.toLowerCase().includes(search) ||
                          ch.vin?.toLowerCase().includes(search) ||
                          ch.licensePlate?.toLowerCase().includes(search) ||
                          ch.type?.toLowerCase().includes(search);

    const usage = usageByChassis[ch.id];
    if (viewMode === 'inactive') return matchesSearch && ch.status === 'Inactive';
    if (viewMode === 'outside') return matchesSearch && (usage?.isOccupied || ch.location === 'Outside');
    if (viewMode === 'occupied') return matchesSearch && usage?.isOccupied;
    return matchesSearch;
  });

  // ===== SAVE / UPDATE / DELETE / EDIT =====
  const handleSaveChassis = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFeedback("❌ Chassis number is required");
      return;
    }
    try {
      await addDoc(collection(db, 'companies', companyId, 'chassis'), {
        ...formData,
        companyId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setFeedback(`✅ Chassis ${formData.name} added successfully`);
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      console.error('Error adding chassis:', error);
      setFeedback("❌ Failed to save chassis");
    }
  };

  const handleUpdateChassis = async (e) => {
    e.preventDefault();
    if (!editingChassis?.id) return;
    try {
      await updateDoc(doc(db, 'companies', companyId, 'chassis', editingChassis.id), {
        ...formData,
        updatedAt: new Date().toISOString()
      });
      setFeedback(`✅ Chassis ${formData.name} updated successfully`);
      setShowEditModal(false);
      setEditingChassis(null);
      resetForm();
    } catch (error) {
      console.error('Error updating chassis:', error);
      setFeedback("❌ Failed to update chassis");
    }
  };

  const handleDeleteChassis = async (id) => {
    if (!window.confirm('Delete this chassis? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'companies', companyId, 'chassis', id));
      setFeedback("✅ Chassis deleted");
    } catch (error) {
      console.error('Error deleting chassis:', error);
      setFeedback("❌ Failed to delete chassis");
    }
  };

  const openEditModal = (chassis) => {
    setEditingChassis(chassis);
    setFormData({
      name: chassis.name || '',
      type: chassis.type || '40ft',
      vin: chassis.vin || '',
      year: chassis.year || '',
      licensePlate: chassis.licensePlate || '',
      tareWeight: chassis.tareWeight || '',
      tareWeightType: chassis.tareWeightType || 'lbs',
      status: chassis.status || 'Active',
      location: chassis.location || 'Inside',
      moves: chassis.moves || '',
      lifeCycle: chassis.lifeCycle || 'Active',
      lastPreventiveMaintenance: chassis.lastPreventiveMaintenance || '',
      nextPreventiveMaintenance: chassis.nextPreventiveMaintenance || '',
      lastPreventiveMaintenance2: chassis.lastPreventiveMaintenance2 || '',
      nextPreventiveMaintenance2: chassis.nextPreventiveMaintenance2 || '',
      lastPreventiveMaintenance3: chassis.lastPreventiveMaintenance3 || '',
      nextPreventiveMaintenance3: chassis.nextPreventiveMaintenance3 || '',
      lastAnnualInspection: chassis.lastAnnualInspection || '',
      nextAnnualInspection: chassis.nextAnnualInspection || '',
      alignmentDate: chassis.alignmentDate || '',
      notes: chassis.notes || '',
      manufacturer: chassis.manufacturer || '',
      model: chassis.model || '',
      capacity: chassis.capacity || '',
      tireSize: chassis.tireSize || '',
      axleCount: chassis.axleCount || '',
      lastServiceDate: chassis.lastServiceDate || '',
      nextServiceDate: chassis.nextServiceDate || '',
      isTerminalChassis: chassis.isTerminalChassis || false
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '', type: '40ft', vin: '', year: '', licensePlate: '',
      tareWeight: '', tareWeightType: 'lbs', status: 'Active', location: 'Inside',
      moves: '', lifeCycle: 'Active',
      lastPreventiveMaintenance: '', nextPreventiveMaintenance: '',
      lastPreventiveMaintenance2: '', nextPreventiveMaintenance2: '',
      lastPreventiveMaintenance3: '', nextPreventiveMaintenance3: '',
      lastAnnualInspection: '', nextAnnualInspection: '', alignmentDate: '',
      notes: '', manufacturer: '', model: '', capacity: '', tireSize: '',
      axleCount: '', lastServiceDate: '', nextServiceDate: '',
      isTerminalChassis: false
    });
  };

  // ===== STATS (derived) =====
  const stats = useMemo(() => {
    let occupied = 0;
    let inYard = 0;
    chassisList.forEach(ch => {
      const u = usageByChassis[ch.id];
      if (u?.isOccupied) occupied++;
      else if (ch.status === 'Active') inYard++;
    });
    return {
      total: chassisList.length,
      active: chassisList.filter(c => c.status === 'Active').length,
      inactive: chassisList.filter(c => c.status === 'Inactive').length,
      occupied,
      inYard,
      terminal: chassisList.filter(c => c.isTerminalChassis === true).length
    };
  }, [chassisList, usageByChassis]);

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[10px] font-black text-slate-400 uppercase">Total Chassis</div>
          <div className="text-2xl font-black text-slate-900">{stats.total}</div>
        </div>
        <div className="bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm">
          <div className="text-[10px] font-black text-green-600 uppercase">Active</div>
          <div className="text-2xl font-black text-green-700">{stats.active}</div>
        </div>
        <div className="bg-red-50 p-4 rounded-xl border border-red-200 shadow-sm">
          <div className="text-[10px] font-black text-red-600 uppercase">Inactive</div>
          <div className="text-2xl font-black text-red-700">{stats.inactive}</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 shadow-sm">
          <div className="text-[10px] font-black text-blue-600 uppercase">In Yard</div>
          <div className="text-2xl font-black text-blue-700">{stats.inYard}</div>
        </div>
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 shadow-sm">
          <div className="text-[10px] font-black text-amber-600 uppercase">Occupied</div>
          <div className="text-2xl font-black text-amber-700">{stats.occupied}</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 shadow-sm">
          <div className="text-[10px] font-black text-purple-600 uppercase">Terminal Chassis</div>
          <div className="text-2xl font-black text-purple-700">{stats.terminal}</div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search chassis by number, VIN, or plate..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500 transition-all"
          />
        </div>

        <div className="flex gap-2">
          {[
            { key: 'all', label: 'All', activeClass: 'bg-purple-600 text-white' },
            { key: 'occupied', label: 'Occupied', activeClass: 'bg-amber-600 text-white' },
            { key: 'outside', label: 'Outside', activeClass: 'bg-amber-600 text-white' },
            { key: 'inactive', label: 'Inactive', activeClass: 'bg-red-600 text-white' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setViewMode(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === tab.key ? tab.activeClass : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => { resetForm(); setShowAddModal(true); }}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
        >
          <Plus className="w-4 h-4" />
          Add Chassis
        </button>
      </div>

      {/* CHASSIS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredChassis.map(chassis => (
          <ChassisCard
            key={chassis.id}
            chassis={chassis}
            usage={usageByChassis[chassis.id]}
            onEdit={() => openEditModal(chassis)}
            onDelete={() => handleDeleteChassis(chassis.id)}
            isAdmin={isAdmin}
          />
        ))}
        {filteredChassis.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400 font-bold italic bg-white rounded-2xl border border-slate-200">
            No chassis found. Add your first chassis!
          </div>
        )}
      </div>

      {showAddModal && (
        <ChassisFormModal
          title="Add Chassis"
          formData={formData}
          setFormData={setFormData}
          onSave={handleSaveChassis}
          onCancel={() => { setShowAddModal(false); resetForm(); }}
        />
      )}

      {showEditModal && (
        <ChassisFormModal
          title="Edit Chassis"
          formData={formData}
          setFormData={setFormData}
          onSave={handleUpdateChassis}
          onCancel={() => { setShowEditModal(false); setEditingChassis(null); resetForm(); }}
          isEdit
        />
      )}
    </div>
  );
};

// ===== CHASSIS CARD =====
const ChassisCard = ({ chassis, usage, onEdit, onDelete, isAdmin }) => {
  const [showHistory, setShowHistory] = useState(false);
  const activeLoads = usage?.activeLoads || [];
  const currentLoad = usage?.currentLoad;
  const history = usage?.history || [];
  const isOccupied = usage?.isOccupied;

  const currentDriver = currentLoad
    ? ([...new Set((currentLoad.legs || []).map(l => l.driverName).filter(Boolean))].join(', ') || 'N/A')
    : 'N/A';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 group">
      <div className="flex justify-between items-start mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Anchor className="w-5 h-5 text-purple-600 flex-shrink-0" />
            <span className="font-black text-lg text-slate-900">{chassis.name || 'N/A'}</span>
            {chassis.isTerminalChassis && (
              <span className="text-[9px] font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1">
                <Users className="w-3 h-3" />
                Shared
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
              chassis.status === 'Active'
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
              {chassis.status || 'Active'}
            </span>

            {/* ✅ DERIVED LIVE STATUS */}
            {chassis.isTerminalChassis ? (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                ♻️ Terminal Shared {activeLoads.length > 0 ? `(${activeLoads.length} in use)` : ''}
              </span>
            ) : isOccupied ? (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                🚛 Occupied
              </span>
            ) : (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                🏠 In Yard / Available
              </span>
            )}

            <span className="text-[10px] font-bold text-slate-400">{chassis.type || '40ft'}</span>
          </div>
        </div>

        {isAdmin && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
            <button onClick={onEdit} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
            <button onClick={onDelete} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* CURRENT OCCUPANCY */}
      {!chassis.isTerminalChassis && currentLoad && (
        <div className="mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200">
          <div className="flex items-center gap-2 text-xs font-black text-amber-900">
            <Truck className="w-4 h-4" />
            <span>On Container: {currentLoad.containerNo || 'N/A'}</span>
          </div>
          <div className="text-[11px] font-bold text-amber-800 mt-1">
            Driver: {currentDriver}
          </div>
          <div className="text-[10px] text-amber-700 mt-0.5">
            WO: {currentLoad.workOrderNo || 'N/A'} • Status: {currentLoad.status || 'Open'}
          </div>
        </div>
      )}

      {chassis.isTerminalChassis && activeLoads.length > 0 && (
        <div className="mb-3 p-2.5 rounded-xl bg-purple-50 border border-purple-200">
          <div className="text-[10px] font-black text-purple-800 uppercase mb-1">Currently in use by:</div>
          {activeLoads.map(l => {
            const drv = [...new Set((l.legs || []).map(x => x.driverName).filter(Boolean))].join(', ') || 'N/A';
            return (
              <div key={l.id} className="text-[11px] font-bold text-purple-900">
                • {l.containerNo || 'N/A'} — {drv}
              </div>
            );
          })}
        </div>
      )}

      {/* BASIC INFO */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        {chassis.vin && (
          <div className="flex items-center gap-1 text-slate-600">
            <Hash className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono text-xs">{chassis.vin}</span>
          </div>
        )}
        {chassis.licensePlate && (
          <div className="flex items-center gap-1 text-slate-600">
            <span className="font-bold text-xs">{chassis.licensePlate}</span>
          </div>
        )}
        {chassis.year && (
          <div className="flex items-center gap-1 text-slate-600">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold">{chassis.year}</span>
          </div>
        )}
        {chassis.tareWeight && (
          <div className="flex items-center gap-1 text-slate-600">
            <span className="text-xs font-bold">{chassis.tareWeight} {chassis.tareWeightType || 'lbs'}</span>
          </div>
        )}
      </div>

      {/* MAINTENANCE SUMMARY */}
      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="flex gap-3 text-[10px] font-bold text-slate-400 flex-wrap">
          {chassis.lastPreventiveMaintenance && (
            <div className="flex items-center gap-1">
              <Wrench className="w-3 h-3" />
              <span>PM: {new Date(chassis.lastPreventiveMaintenance).toLocaleDateString()}</span>
            </div>
          )}
          {chassis.nextPreventiveMaintenance && (
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Next PM: {new Date(chassis.nextPreventiveMaintenance).toLocaleDateString()}</span>
            </div>
          )}
        </div>
        {chassis.notes && (
          <div className="text-[10px] text-slate-400 mt-1 truncate">{chassis.notes}</div>
        )}
      </div>

      {/* LAST 10 CONTAINERS HISTORY */}
      <div className="mt-3 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowHistory(v => !v)}
          className="w-full flex items-center justify-between text-[11px] font-black text-slate-600 hover:text-purple-700"
        >
          <span className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            Last 10 Containers ({history.length})
          </span>
          {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showHistory && (
          <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
            {history.length === 0 ? (
              <div className="text-[10px] text-slate-400 italic py-2">No container history yet.</div>
            ) : (
              history.map((h, idx) => (
                <div key={h.id || idx} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[11px] font-black text-slate-800">{h.containerNo}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {h.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    WO: {h.workOrderNo} • Driver: {h.driverName}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {h.date || 'No date'} {h.customerName && h.customerName !== 'N/A' ? `• ${h.customerName}` : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ===== CHASSIS FORM MODAL (mostly unchanged + helper text) =====
const ChassisFormModal = ({ title, formData, setFormData, onSave, onCancel, isEdit }) => {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onCancel}></div>
      <div className="bg-white w-full max-w-4xl rounded-[32px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="bg-purple-600 p-2 rounded-xl text-white"><Anchor className="w-5 h-5" /></div>
            <h2 className="font-black text-slate-900 text-lg">{title}</h2>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={onSave} className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase">Chassis Number *</label>
              <input name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                placeholder="e.g., CH-12345" required />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase">Type</label>
              <select name="type" value={formData.type} onChange={handleChange}
                className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white">
                <option value="20ft">20ft</option>
                <option value="40ft">40ft</option>
                <option value="45ft">45ft</option>
                <option value="53ft">53ft</option>
                <option value="Tri-Axle">Tri-Axle</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase">Status</label>
              <select name="status" value={formData.status} onChange={handleChange}
                className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase">Yard Location</label>
              <select name="location" value={formData.location} onChange={handleChange}
                className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white">
                <option value="Inside">Inside (in your yard)</option>
                <option value="Outside">Outside (terminal / customer / on road)</option>
              </select>
              <p className="text-[9px] text-slate-400 mt-1">
                Live “In Yard / Occupied” status is automatic based on active loads; this is a manual fallback.
              </p>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase">Life Cycle</label>
              <select name="lifeCycle" value={formData.lifeCycle} onChange={handleChange}
                className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white">
                <option value="Active">Active</option>
                <option value="Retired">Retired</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>
            </div>
          </div>

          {/* Terminal chassis toggle */}
          <div className="bg-purple-50 p-4 rounded-xl border-2 border-purple-200">
            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" name="isTerminalChassis" checked={formData.isTerminalChassis} onChange={handleChange} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-slate-700">Terminal Chassis</span>
                  <span className="text-[10px] font-bold text-purple-600 bg-white px-2 py-0.5 rounded-full border border-purple-200">
                    {formData.isTerminalChassis ? '✅ Shared' : '🔒 Dedicated'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {formData.isTerminalChassis
                    ? 'Can be assigned to multiple containers at the same time.'
                    : 'Dedicated to one container at a time.'}
                </p>
              </div>
            </div>
          </div>

          {/* VIN etc unchanged... */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-600 mb-4">Vehicle Identification</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">VIN</label>
                <input name="vin" value={formData.vin} onChange={handleChange} maxLength={17}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-purple-200"
                  placeholder="17-CHARACTER VIN" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">Year</label>
                <input name="year" value={formData.year} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                  placeholder="e.g., 2005" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">License Plate</label>
                <input name="licensePlate" value={formData.licensePlate} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                  placeholder="Plate number" />
              </div>
            </div>
          </div>

          {/* Weight & Moves */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-600 mb-4">Weight & Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">Tare Weight</label>
                <div className="flex gap-2">
                  <input name="tareWeight" type="number" value={formData.tareWeight} onChange={handleChange}
                    className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                    placeholder="Weight" />
                  <div className="flex rounded-xl border border-slate-200 overflow-hidden bg-white">
                    <button type="button"
                      className={`px-3 py-2 text-xs font-bold ${formData.tareWeightType === 'lbs' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600'}`}
                      onClick={() => setFormData(prev => ({ ...prev, tareWeightType: 'lbs' }))}>lbs</button>
                    <button type="button"
                      className={`px-3 py-2 text-xs font-bold ${formData.tareWeightType === 'kg' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600'}`}
                      onClick={() => setFormData(prev => ({ ...prev, tareWeightType: 'kg' }))}>kg</button>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">Moves</label>
                <input name="moves" type="number" value={formData.moves} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                  placeholder="Number of moves" />
              </div>
            </div>
          </div>

          {/* Preventive Maintenance section with helper text */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-xs uppercase tracking-widest text-slate-600">Preventive Maintenance (PM)</h3>
            </div>
            <p className="text-[10px] text-slate-400 mb-3">
              PM = scheduled safety/service inspections. Use PM #1/#2/#3 for different cycles (e.g., 6-month, annual, etc.). Leave blank if not used.
            </p>
            <div className="space-y-3">
              {[
                { number: '1', last: 'lastPreventiveMaintenance', next: 'nextPreventiveMaintenance' },
                { number: '2', last: 'lastPreventiveMaintenance2', next: 'nextPreventiveMaintenance2' },
                { number: '3', last: 'lastPreventiveMaintenance3', next: 'nextPreventiveMaintenance3' }
              ].map(pm => {
                const lastDate = formData[pm.last] || '';
                const nextDate = formData[pm.next] || '';
                const isOverdue = nextDate && new Date(nextDate) < new Date();
                const isUpcoming = nextDate && !isOverdue && (new Date(nextDate) - new Date()) < (30 * 24 * 60 * 60 * 1000);
                return (
                  <div key={pm.number} className={`p-4 rounded-xl border ${
                    isOverdue ? 'bg-red-50 border-red-200' : isUpcoming ? 'bg-yellow-50 border-yellow-200' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-black text-sm text-slate-700">PM #{pm.number}</span>
                      {nextDate && (
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full ${
                          isOverdue ? 'bg-red-100 text-red-700' : isUpcoming ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {isOverdue ? '⚠️ Overdue' : isUpcoming ? '⏰ Due Soon' : '✅ On Track'}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase">Last PM</label>
                        <input type="date" name={pm.last} value={lastDate} onChange={handleChange}
                          className="w-full px-3 py-2 border rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white mt-1" />
                      </div>
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase">Next PM</label>
                        <input type="date" name={pm.next} value={nextDate} onChange={handleChange}
                          className="w-full px-3 py-2 border rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white mt-1" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Annual inspection & alignment unchanged */}
          <div className="border-t border-slate-200 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">Last Annual Inspection</label>
                <input type="date" name="lastAnnualInspection" value={formData.lastAnnualInspection || ''} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">Next Annual Inspection</label>
                <input type="date" name="nextAnnualInspection" value={formData.nextAnnualInspection || ''} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase">Alignment Date</label>
                <input type="date" name="alignmentDate" value={formData.alignmentDate || ''} onChange={handleChange}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200 bg-white" />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="border-t border-slate-200 pt-4">
            <label className="text-[10px] font-black text-slate-500 uppercase">Notes</label>
            <textarea name="notes" value={formData.notes || ''} onChange={handleChange} maxLength={500}
              className="w-full px-4 py-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-200 min-h-[60px] resize-none"
              placeholder="Additional notes about this chassis..." />
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onCancel}
              className="flex-1 py-3 border-2 border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="flex-[2] py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200">
              {isEdit ? 'Update Chassis' : 'Save Chassis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChassisModule;