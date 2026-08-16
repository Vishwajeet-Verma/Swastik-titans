import React, { useState, useRef } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { parseCsvFile, downloadSampleCsvTemplate } from '../../utils/csvExporter';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';

export const CsvManagerView = () => {
  const { 
    students, 
    importStudentsFromCsv, 
    resetToDefaultData, 
    setCurrentView,
    addToast
  } = useFeeGuard();

  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // { success: true, count: 250, filename: '' }
  const [isLoading, setIsLoading] = useState(false);

  const handleFileProcess = async (file) => {
    if (!file) return;
    setIsLoading(true);
    try {
      const parsedData = await parseCsvFile(file);
      if (!parsedData || parsedData.length === 0) {
        throw new Error('No valid student rows found in the CSV.');
      }
      importStudentsFromCsv(parsedData);
      setUploadStatus({
        success: true,
        count: parsedData.length,
        filename: file.name
      });
    } catch (err) {
      console.error(err);
      addToast('Import Failed', err.message || 'Error parsing CSV file.', 'danger');
      setUploadStatus({
        success: false,
        error: err.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileProcess(file);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            CSV Data Importer & Roster Synchronization
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Import hundreds of student records at once to instantly update institutional stats, risk scoring, and defaulter registers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={downloadSampleCsvTemplate}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample CSV Template</span>
          </button>
        </div>
      </div>

      {/* Upload Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all ${
          isDragging
            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 scale-[1.01]'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-400'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept=".csv"
          onChange={(e) => handleFileProcess(e.target.files[0])}
          className="hidden"
        />

        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto shadow-subtle">
            <UploadCloud className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Drag & Drop your Student Roster CSV here
            </h3>
            <p className="text-xs text-slate-500">
              Supports standard column headers: <code className="text-brand-600 font-mono">Name, Course, Total Fee, Paid, Due Date</code>
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30 inline-flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{isLoading ? 'Processing CSV...' : 'Select CSV File From Computer'}</span>
          </button>
        </div>
      </div>

      {/* Success / Status Banner */}
      {uploadStatus && uploadStatus.success && (
        <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 animate-slide-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500 text-white">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm">
                Dataset Imported Successfully: {uploadStatus.count} Students!
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                File: {uploadStatus.filename} • Automatic AI Risk scoring and defaulter categorizations have been recalculated.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all self-start sm:self-auto"
          >
            <span>View Updated Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sample Format Guide */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
          Sample CSV Specification & Expected Columns
        </h3>

        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Course</th>
                <th className="p-3">Total Fee</th>
                <th className="p-3">Paid</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Previous Late Payments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
              <tr>
                <td className="p-3 font-sans font-semibold">Rahul Sharma</td>
                <td className="p-3">BCA</td>
                <td className="p-3">60000</td>
                <td className="p-3">40000</td>
                <td className="p-3">2026-08-03</td>
                <td className="p-3">3</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-semibold">Priya Singh</td>
                <td className="p-3">B.Tech</td>
                <td className="p-3">80000</td>
                <td className="p-3">70000</td>
                <td className="p-3">2026-08-25</td>
                <td className="p-3">0</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-semibold">Amit Kumar</td>
                <td className="p-3">BBA</td>
                <td className="p-3">50000</td>
                <td className="p-3">50000</td>
                <td className="p-3">2026-08-01</td>
                <td className="p-3">0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset & Demo dataset helpers */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <div>
          <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">
            Active Records in Local Storage Database: {students.length} Students
          </h4>
          <p className="text-[11px] text-slate-500">
            You can restore the default hackathon benchmark dataset at any time.
          </p>
        </div>

        <button
          onClick={resetToDefaultData}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reset to Clean 120+ Benchmark Dataset</span>
        </button>
      </div>

    </div>
  );
};
