import React, { useState, useEffect } from 'react';
import { Globe, X, Check, MapPin } from 'lucide-react';
import {
  COMMON_TIMEZONES,
  DEFAULT_TIMEZONE,
  getTodayInTZ,
} from '../utils/timezone';

const TimezoneSettingsModal = ({ isOpen, onClose, currentTimezone, onSave }) => {
  const [selected, setSelected] = useState(currentTimezone || DEFAULT_TIMEZONE);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (!isOpen) return;
    setSelected(currentTimezone || DEFAULT_TIMEZONE);
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, [isOpen, currentTimezone]);

  if (!isOpen) return null;

  const grouped = COMMON_TIMEZONES.reduce((acc, tz) => {
    (acc[tz.region] ||= []).push(tz);
    return acc;
  }, {});

  const liveTime = (() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: selected, hour: '2-digit', minute: '2-digit',
        second: '2-digit', hour12: true,
      }).format(now);
    } catch { return now.toLocaleTimeString(); }
  })();

  const liveDate = (() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: selected, weekday: 'long', year: 'numeric',
        month: 'long', day: 'numeric',
      }).format(now);
    } catch { return now.toDateString(); }
  })();

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-lg rounded-[24px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">

        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white"><Globe className="w-5 h-5" /></div>
            <div>
              <h3 className="font-black text-slate-900">World Clock / Timezone</h3>
              <p className="text-xs text-slate-500">Set your company's local timezone</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl p-6 text-center text-white">
            <div className="text-xs font-black text-blue-400 uppercase tracking-widest mb-2">Live Preview</div>
            <div className="text-4xl font-black tabular-nums mb-2">{liveTime}</div>
            <div className="text-sm font-bold text-slate-300">{liveDate}</div>
            <div className="mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Software date string → <span className="text-emerald-400">{getTodayInTZ(selected)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-2 uppercase tracking-wider">
              <MapPin className="w-3 h-3 inline mr-1" /> Company Timezone
            </label>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              {Object.entries(grouped).map(([region, zones]) => (
                <optgroup key={region} label={region}>
                  {zones.map(tz => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="text-xs font-bold text-amber-800 mb-1">💡 Why this matters</div>
            <p className="text-xs text-amber-700 leading-relaxed">
              All dates & times (appointments, invoices, exports, file names, audit logs)
              will use this timezone — even if an employee's computer clock is set wrong.
              No more "date jumping" when working late at night.
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200">
            Cancel
          </button>
          <button
            onClick={() => { onSave(selected); onClose(); }}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 shadow-lg flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" /> Save Timezone
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimezoneSettingsModal;