import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { useApp } from '@/context/AppContext';

const ClientPortalLayout: React.FC = () => {
    const { currentUser } = useApp();

    const menu = [
        { label: 'Inicio', path: '/portal', icon: Icons.LayoutDashboard, end: true },
        { label: 'Mis Casos', path: '/portal/cases', icon: Icons.Briefcase },
        { label: 'Documentos', path: '/portal/documents', icon: Icons.FileText },
        { label: 'Facturación', path: '/portal/billing', icon: Icons.CreditCard },
        { label: 'Mensajes', path: '/portal/messages', icon: Icons.MessageSquare },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex">
            {/* Sidebar Simple */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed inset-y-0 z-50">
                <div className="p-6">
                    <div className="flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 bg-lex-gold rounded-lg flex items-center justify-center">
                            <Icons.Scale className="text-white w-5 h-5" />
                        </div>
                        <span className="font-serif text-xl font-bold tracking-tight text-white">
                            Praxis<span className="text-lex-gold">Lex</span>
                        </span>
                    </div>

                    <div className="space-y-1">
                        {menu.map(item => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => `
                                    flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                                    ${isActive
                                        ? 'bg-lex-gold text-lex-900 shadow-md'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'}
                                `}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div className="mt-auto p-6 border-t border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
                            {currentUser?.fullName?.substring(0, 2) || 'CL'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-white truncate">{currentUser?.fullName}</p>
                            <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1 mt-1">
                                <Icons.LogOut className="w-3 h-3" /> Cerrar Sesión
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8">
                <div className="max-w-5xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ClientPortalLayout;
