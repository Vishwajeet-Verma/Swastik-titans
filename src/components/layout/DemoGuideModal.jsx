import React from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle, 
  X, 
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Send,
  BrainCircuit,
  GraduationCap
} from 'lucide-react';

export const DemoGuideModal = () => {
  const { demoTourStep, nextDemoStep, prevDemoStep, closeDemoTour } = useFeeGuard();

  if (!demoTourStep) return null;

  const stepsData = [
    {
      step: 1,
      title: 'Step 1 — Executive Overview (Dashboard)',
      script: `"This is the administrator's real-time fee overview."`,
      details: 'Point out the headline KPIs: ₹75.00 Lakhs Total Fees, ₹67.80 Lakhs Collected (90.4%), ₹7.20 Lakhs Pending, 86 Active Defaulters, and 34 High-Risk Students.',
      actionLabel: 'Proceed to Step 2: Open Defaulters Tracker',
      icon: TrendingUp,
      accent: 'emerald'
    },
    {
      step: 2,
      title: 'Step 2 — Defaulter Tracker',
      script: `"The system automatically identifies students whose payment has crossed the due date."`,
      details: 'Show the 86 defaulters table with days overdue aging, pending amounts, and severity badges. Notice Rahul Sharma at the top (12 days overdue, ₹20,000 pending).',
      actionLabel: "Proceed to Step 3: Open Rahul's Profile",
      icon: AlertTriangle,
      accent: 'rose'
    },
    {
      step: 3,
      title: 'Step 3 — Deep Student Profile (Rahul Sharma)',
      script: `"Here we see Rahul's complete financial profile: ₹20,000 pending, 12 days overdue, and 3 previous late payments."`,
      details: 'Demonstrate the payment ledger, prior transactions (Jan/Apr ₹20K), and the intelligent risk breakdown explaining why Rahul is flagged.',
      actionLabel: 'Proceed to Step 4: Explore Smart Risk Analysis',
      icon: GraduationCap,
      accent: 'indigo'
    },
    {
      step: 4,
      title: 'Step 4 — Flagship Smart Risk Analysis',
      script: `"Swastik Titans differentiates itself by predicting defaulters before they fail. Rahul has a Risk Score of 87/100 (Critical Risk)."`,
      details: 'Explain the 5-factor scoring model (3 late payments, ₹20K pending balance, 12 days overdue, 2 reminders ignored). Test the What-If Risk Simulator!',
      actionLabel: 'Proceed to Step 5: Send Automated Reminder',
      icon: BrainCircuit,
      accent: 'amber'
    },
    {
      step: 5,
      title: 'Step 5 — Automated Reminder Center',
      script: `"Click Send Reminder. The system prepares a tailored multi-channel WhatsApp/SMS notice with dynamic payment links."`,
      details: 'Demonstrate simulated WhatsApp message preview, one-click dispatch, real-time toast confirmation, and updated communication logs.',
      actionLabel: 'Proceed to Step 6: Analytics & Student Portal',
      icon: Send,
      accent: 'blue'
    },
    {
      step: 6,
      title: 'Step 6 — Analytics & Student Self-Service',
      script: `"Swastik Titans transforms fee management from a reactive process into a proactive system: Analyze → Predict → Remind → Monitor → Escalate."`,
      details: 'Show collection velocity trends, departmental recovery, and switch to the Student Portal to test the instant simulated UPI QR Payment & receipt generation!',
      actionLabel: 'Complete Tour & Explore Freely',
      icon: Sparkles,
      accent: 'emerald'
    }
  ];

  const current = stepsData[demoTourStep - 1] || stepsData[0];
  const Icon = current.icon;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 pointer-events-none animate-slide-up">
      <div className="pointer-events-auto bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 p-5 backdrop-blur-xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 font-bold text-xs border border-amber-500/30">
              {demoTourStep}/6
            </span>
            <div>
              <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Hackathon Presentation Stepper
              </h4>
              <p className="text-[11px] text-slate-400">
                {current.title}
              </p>
            </div>
          </div>

          <button
            onClick={closeDemoTour}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pitch Script Box */}
        <div className="mt-3.5 bg-brand-950/60 border border-brand-800/50 rounded-xl p-3">
          <div className="text-[10px] uppercase font-bold tracking-wider text-brand-400 mb-1">
            🎤 Presenter Script (Say This):
          </div>
          <p className="text-sm font-medium text-emerald-100 italic leading-relaxed">
            {current.script}
          </p>
        </div>

        {/* Action Details */}
        <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
          💡 <strong className="text-white">What to show:</strong> {current.details}
        </p>

        {/* Progress Bar & Footer Controls */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {stepsData.map((s) => (
              <div
                key={s.step}
                className={`h-1.5 rounded-full transition-all ${
                  s.step === demoTourStep
                    ? 'w-6 bg-amber-400'
                    : s.step < demoTourStep
                    ? 'w-3 bg-emerald-500'
                    : 'w-2 bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {demoTourStep > 1 && (
              <button
                onClick={prevDemoStep}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}

            <button
              onClick={nextDemoStep}
              className="px-4 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold text-xs shadow-lg shadow-brand-500/20 transition-all flex items-center gap-1.5 hover:scale-105"
            >
              <span>{current.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
