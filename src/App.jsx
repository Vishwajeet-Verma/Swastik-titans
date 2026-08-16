import React, { useState } from 'react';
import { FeeGuardProvider, useFeeGuard } from './context/FeeGuardContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/common/Toast';
import { StudentProfileModal } from './components/views/StudentProfileModal';

// Views
import { LandingPage } from './components/views/LandingPage';
import { DashboardView } from './components/views/DashboardView';
import { StudentsView } from './components/views/StudentsView';
import { DefaultersView } from './components/views/DefaultersView';
import { SmartRiskView } from './components/views/SmartRiskView';
import { ReminderCenterView } from './components/views/ReminderCenterView';
import { PaymentsLedgerView } from './components/views/PaymentsLedgerView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { CsvManagerView } from './components/views/CsvManagerView';
import { StudentPortalView } from './components/views/StudentPortalView';
import { SettingsView } from './components/views/SettingsView';
import { AdminLoginView } from './components/views/AdminLoginView';

const MainContent = () => {
  const { currentView, userRole, isAdminAuthenticated } = useFeeGuard();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderCurrentView = () => {
    // 1. Landing page always accessible
    if (currentView === 'landing') {
      return <LandingPage />;
    }

    // 2. Student Portal view
    if (userRole === 'student' || currentView === 'student-portal') {
      return <StudentPortalView />;
    }

    // 3. Protected Admin Views: Check if Admin is authenticated (ID: Vashu, Pass: 123@123)
    if (!isAdminAuthenticated) {
      return <AdminLoginView />;
    }

    // 4. Authenticated Admin Views
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'students':
        return <StudentsView />;
      case 'defaulters':
        return <DefaultersView />;
      case 'smart-risk':
        return <SmartRiskView />;
      case 'reminders':
        return <ReminderCenterView />;
      case 'payments':
        return <PaymentsLedgerView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'csv-manager':
        return <CsvManagerView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      
      {/* Top Navigation */}
      <Navbar toggleSidebar={() => setIsSidebarOpen(prev => !prev)} />

      {/* Main Layout Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />

        {/* View Main Content Area */}
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 transition-all w-full ${currentView === 'landing' ? 'lg:pl-72' : 'lg:pl-72'}`}>
          {renderCurrentView()}
        </main>
      </div>

      {/* Global Modals & Notifications */}
      <StudentProfileModal />
      <ToastContainer />

    </div>
  );
};

export function App() {
  return (
    <FeeGuardProvider>
      <MainContent />
    </FeeGuardProvider>
  );
}

export default App;
