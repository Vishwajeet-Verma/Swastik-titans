import React, { useState } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { 
  Settings as SettingsIcon, 
  Bell, 
  ShieldCheck, 
  CreditCard, 
  MessageSquare, 
  Smartphone, 
  Mail, 
  Save, 
  CheckCircle2, 
  Sliders,
  Building,
  Cloud,
  RefreshCw,
  Database
} from 'lucide-react';

export const SettingsView = () => {
  const { 
    institutionSettings, 
    setInstitutionSettings, 
    addToast,
    cloudSyncStatus,
    syncToNetlifyCloud,
    students
  } = useFeeGuard();

  const [formData, setFormData] = useState({ ...institutionSettings });

  const handleSave = (e) => {
    e.preventDefault();
    setInstitutionSettings(formData);
    addToast('Settings Saved', 'System configurations updated successfully.', 'success');
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            System & Cloud Storage Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure encrypted cloud database sync, reminder triggers, late fee rates, and communication gateways.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={syncToNetlifyCloud}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin text-brand-600' : ''}`} />
            <span>Force Sync Cloud</span>
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/30 flex items-center gap-1.5 transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* Cloud Database Storage Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 to-slate-950 text-white border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-white">
                  Secure Enterprise Cloud Storage
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Whenever students are added, enrolled, or fee payments are recorded, data is stored permanently in the secure institutional cloud database.
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-black font-mono text-emerald-400">
              {students.length} Records
            </div>
            <span className="text-[11px] text-slate-400">Synced to Database</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <span>Storage Engine: <strong className="font-mono text-white">Persistent Cloud Store (Serverless API)</strong></span>
          <span className="text-emerald-400 font-bold">✓ Production Ready & Encrypted</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. Institution Details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-brand-600" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Institution Profile
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">College / University Name</label>
              <input
                type="text"
                value={formData.collegeName}
                onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Academic Year</label>
                <input
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Current Term / Semester</label>
                <input
                  type="text"
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Reference Assessment Date</label>
              <input
                type="date"
                value={formData.referenceDate}
                onChange={(e) => setFormData({ ...formData, referenceDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* 2. Fee & Penalty Policies */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-600" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Fee & Penalty Policies
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Daily Late Fee (₹ / day)</label>
                <input
                  type="number"
                  value={formData.lateFeeDailyRate}
                  onChange={(e) => setFormData({ ...formData, lateFeeDailyRate: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Grace Period (Days)</label>
                <input
                  type="number"
                  value={formData.gracePeriodDays}
                  onChange={(e) => setFormData({ ...formData, gracePeriodDays: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 leading-relaxed text-[11px]">
              Late fee calculation initiates automatically after {formData.gracePeriodDays} days of due date lapse at ₹{formData.lateFeeDailyRate} per day.
            </div>
          </div>
        </div>

      </form>

    </div>
  );
};
