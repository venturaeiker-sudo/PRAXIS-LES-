import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import InterfaceAiAssistant from '../components/ai/InterfaceAiAssistant';
import * as Icons from '../components/Icons';
import { useApp } from '../context/AppContext';

const DashboardLayout: React.FC = () => {
    const { currentUser } = useApp();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    // Listener for Agent Navigation
    useEffect(() => {
        const handleNavigation = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            if (detail) {
                navigate(`/${detail}`);
            }
        };

        window.addEventListener('agent-navigate', handleNavigation);
        return () => window.removeEventListener('agent-navigate', handleNavigation);
    }, [navigate]);

    // Redirect if not logged in (Double check, though ProtectedRoute handles this too)
    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // Helper to get title based on path (optional, can be improved)
    const getPageTitle = (pathname: string) => {
        const path = pathname.split('/')[1];
        if (!path) return 'Dashboard';
        return path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');
    };

    return (
        <div className="flex h-screen w-screen bg-slate-50 overflow-hidden text-slate-900 font-sans transition-all">
            <style>{`
              body.compact-mode .p-6, body.compact-mode .md\\:p-8 { padding: 1rem !important; }
              body.compact-mode .gap-6, body.compact-mode .gap-8 { gap: 0.75rem !important; }
              body.compact-mode .h-96 { height: 20rem !important; }
              body.compact-mode .text-2xl { font-size: 1.25rem !important; }
              body.compact-mode .py-3 { py: 0.5rem !important; }
            `}</style>

            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
            />

            <main className="flex-1 flex flex-col relative h-full overflow-hidden">
                {/* Mobile Header */}
                <div className="md:hidden h-14 bg-lex-900 text-white flex items-center px-4 flex-shrink-0 shadow-md z-10">
                    <button onClick={() => setIsSidebarOpen(true)}>
                        <Icons.Menu className="w-6 h-6" />
                    </button>
                    <span className="ml-3 font-semibold text-lg tracking-tight font-serif">Praxis Lex</span>
                </div>

                {/* Breadcrumb / Header (Optional, copied from App.tsx logic) */}
                {location.pathname !== '/dashboard' && location.pathname !== '/chat' && location.pathname !== '/editor' && (
                    <div className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm z-20 flex-shrink-0">
                        <h2 className="font-bold text-slate-800 text-lg flex items-center">
                            <span className="text-lex-gold mr-2 font-serif">/</span> {getPageTitle(location.pathname)}
                        </h2>
                        {/* Back button could be useNavigate logic */}
                    </div>
                )}

                <div className="flex-1 overflow-auto bg-slate-50 scrollbar-hide relative">
                    <Outlet />
                </div>

                <InterfaceAiAssistant />
            </main>
        </div>
    );
};

export default DashboardLayout;
