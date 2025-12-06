
import React, { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import Sidebar from './components/Sidebar';
import AuthLayout from './layouts/AuthLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import InterfaceAiAssistant from './components/ai/InterfaceAiAssistant';

// App Pages
import Dashboard from './pages/Dashboard';
import ChatAssistant from './pages/ChatAssistant';
import AiDocumentEditor from './pages/AiDocumentEditor'; // New Import
import CaseManager from './pages/CaseManager';
import ClientManager from './pages/ClientManager';
import CalendarManager from './pages/CalendarManager';
import DocumentManager from './pages/DocumentManager';
import TeamManager from './pages/TeamManager';
import Jurisprudence from './pages/Jurisprudence';
import VirtualRoom from './pages/VirtualRoom';
import SecurityManager from './pages/SecurityManager';
import AnalyticsManager from './pages/AnalyticsManager';
import AccountingManager from './pages/AccountingManager';
import ClientPortal from './pages/ClientPortal';
import ModelManager from './pages/ModelManager';
import GeneratedActsManager from './pages/GeneratedActsManager';
import ClientMessages from './pages/ClientMessages';
import UserProfile from './pages/UserProfile';

import { View } from './types';
import * as Icons from './components/Icons';
import { AppProvider, useApp } from './context/AppContext';

const AppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [currentView, setCurrentView] = useState<View>(View.LOGIN);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Redirect to dashboard on login
  useEffect(() => {
    if (currentUser && (currentView === View.LOGIN || currentView === View.REGISTER)) {
        setCurrentView(View.DASHBOARD);
    }
  }, [currentUser, currentView]);

  // Render Auth Pages
  if (!currentUser) {
      if (currentView === View.REGISTER) {
          return <AuthLayout><RegisterPage onNavigate={setCurrentView} /></AuthLayout>;
      }
      return <AuthLayout><LoginPage onNavigate={setCurrentView} /></AuthLayout>;
  }

  // Render Main App
  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD: return <Dashboard onChangeView={setCurrentView} />;
      case View.CHAT: return <ChatAssistant />;
      case View.AI_EDITOR: return <AiDocumentEditor />; // New Route
      case View.CASES: return <CaseManager />;
      case View.CLIENTS: return <ClientManager />;
      case View.CALENDAR: return <CalendarManager onNavigate={setCurrentView} />;
      case View.DOCUMENTS: return <DocumentManager onNavigate={setCurrentView} />; // Passed Prop
      // View.BILLING removed
      case View.PROFESSIONALS: return <TeamManager />; 
      case View.JURISPRUDENCE: return <Jurisprudence />;
      case View.VIRTUAL_ROOM: return <VirtualRoom />;
      case View.SECURITY: return <SecurityManager />;
      case View.ANALYTICS: return <AnalyticsManager />;
      case View.ACCOUNTING: return <AccountingManager />;
      case View.CLIENT_PORTAL: return <ClientPortal />;
      case View.MODELS: return <ModelManager />;
      case View.GENERATED_ACTS: return <GeneratedActsManager />;
      case View.MESSAGES: return <ClientMessages />;
      case View.USER_PROFILE: return <UserProfile />;
      default: return <Dashboard onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden text-slate-900 font-sans transition-all">
        {/* Style injection for Compact Mode handled in UserProfile via body class */}
        <style>{`
          body.compact-mode .p-6, body.compact-mode .md\\:p-8 { padding: 1rem !important; }
          body.compact-mode .gap-6, body.compact-mode .gap-8 { gap: 0.75rem !important; }
          body.compact-mode .h-96 { height: 20rem !important; }
          body.compact-mode .text-2xl { font-size: 1.25rem !important; }
          body.compact-mode .py-3 { py: 0.5rem !important; }
        `}</style>

        <Sidebar 
            currentView={currentView} 
            setCurrentView={setCurrentView} 
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
        />
        
        <main className="flex-1 flex flex-col relative h-full overflow-hidden">
            <div className="md:hidden h-14 bg-lex-900 text-white flex items-center px-4 flex-shrink-0 shadow-md z-10">
                <button onClick={() => setIsSidebarOpen(true)}>
                    <Icons.Menu className="w-6 h-6" />
                </button>
                <span className="ml-3 font-semibold text-lg tracking-tight font-serif">Praxis Lex</span>
            </div>

            {currentView !== View.DASHBOARD && currentView !== View.CHAT && currentView !== View.AI_EDITOR && (
                <div className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm z-20 flex-shrink-0">
                    <h2 className="font-bold text-slate-800 text-lg flex items-center">
                        <span className="text-lex-gold mr-2 font-serif">/</span> {currentView}
                    </h2>
                    <button 
                        onClick={() => setCurrentView(View.DASHBOARD)}
                        className="flex items-center text-sm font-medium text-slate-600 hover:text-lex-900 transition-colors bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200"
                    >
                        <Icons.ArrowLeft className="w-4 h-4 mr-1.5" />
                        Volver
                    </button>
                </div>
            )}

            <div className="flex-1 overflow-auto bg-slate-50 scrollbar-hide relative">
                {renderContent()}
            </div>
            
            <InterfaceAiAssistant onNavigate={setCurrentView} />
        </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
        <AppContent />
        <ToastContainer position="bottom-right" theme="colored" autoClose={3000} hideProgressBar />
    </AppProvider>
  );
};

export default App;
