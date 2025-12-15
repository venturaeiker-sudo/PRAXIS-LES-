import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import * as Icons from './Icons';
import { PraxisLogo } from './Logo';
import Modal from './Modal';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';
import { clsx } from 'clsx'; // Using clsx for easier class merging if available, or just template literals
import { View } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { currentUser, availableModules, installedModuleIds } = useApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load settings from local storage
  const loadSettings = () => {
    const saved = localStorage.getItem('praxis_notifications');
    return saved ? JSON.parse(saved) : {
      deadlines: true,
      hearings: true,
      invoices: true,
      marketing: false
    };
  };

  const [notifications, setNotifications] = useState(loadSettings);

  const coreItems = [
    { icon: Icons.LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Icons.Brain, label: 'Informe IA 360', path: '/ai-report' },
    { icon: Icons.Briefcase, label: 'Casos', path: '/cases' },
    { icon: Icons.Users, label: 'Clientes', path: '/clients' },
    { icon: Icons.FileText, label: 'Documentos', path: '/documents' },
    { icon: Icons.CalendarDays, label: 'Agenda', path: '/calendar' },
    { icon: Icons.MessageSquareText, label: 'Mensajes', path: '/messages' },
    { icon: Icons.Bot, label: 'Asistente IA', path: '/chat' },
    { icon: Icons.UserCog, label: 'Equipo', path: '/team' },
    { icon: Icons.Globe, label: 'Portal Clientes', path: '/portal' },
  ];

  const enabledModules = availableModules.filter(m => installedModuleIds.includes(m.key));

  const handleSaveSettings = () => {
    localStorage.setItem('praxis_notifications', JSON.stringify(notifications));
    toast.success("Preferencias de notificación guardadas");
    setIsSettingsOpen(false);
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const openSettings = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSettingsOpen(true);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-lex-900 text-slate-100 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col shadow-2xl`}>
        <div className="h-24 flex items-center px-6 border-b border-lex-700 bg-lex-900">
          <PraxisLogo className="w-12 h-12 mr-3 flex-shrink-0" />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-serif">Praxis Lex</h1>
            <p className="text-[10px] text-cyan-400 uppercase tracking-wider font-semibold">AI Legal Core</p>
          </div>
          <button className="md:hidden ml-auto" onClick={() => setIsOpen(false)}>
            <Icons.X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 space-y-1 scrollbar-hide">
          <div className="space-y-1">
            {coreItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => { if (window.innerWidth < 768) setIsOpen(false); }}
                className={({ isActive }) => `
                  w-full flex items-center px-6 py-2.5 text-sm font-medium transition-all duration-200 border-l-4 
                  ${isActive
                    ? 'bg-lex-800 border-lex-gold text-white shadow-inner'
                    : 'border-transparent text-slate-300 hover:bg-lex-800 hover:text-white'}
                `}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="mt-8 mb-2 px-6">
            <h3 className="text-xs uppercase tracking-wider text-lex-gold font-semibold opacity-80">
              Expansiones
            </h3>
          </div>

          <div className="space-y-1">
            <NavLink
              to="/apps"
              onClick={() => { if (window.innerWidth < 768) setIsOpen(false); }}
              className={({ isActive }) => `
                  w-full flex items-center px-6 py-2.5 text-sm font-medium transition-all duration-200 border-l-4 
                  ${isActive
                  ? 'bg-lex-800 border-lex-gold text-white shadow-inner'
                  : 'border-transparent text-cyan-400 hover:bg-lex-800 hover:text-white'}
                `}
            >
              <Icons.Grid className="w-5 h-5 mr-3" />
              App Center
            </NavLink>

            {enabledModules.map((item) => {
              const IconComponent = (Icons as any)[item.icon] || Icons.Grid;
              return (
                <NavLink
                  key={item.routeBase}
                  to={item.routeBase}
                  onClick={() => { if (window.innerWidth < 768) setIsOpen(false); }}
                  className={({ isActive }) => `
                  w-full flex items-center px-6 py-2.5 text-sm font-medium transition-all duration-200 border-l-4 
                  ${isActive
                      ? 'bg-lex-800 border-lex-gold text-white shadow-inner'
                      : 'border-transparent text-slate-400 hover:bg-lex-800 hover:text-white'}
                `}
                >
                  <IconComponent className="w-5 h-5 mr-3" />
                  {item.name}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-lex-700 bg-lex-900">
          <NavLink
            to="/profile"
            className={({ isActive }) => `flex items-center w-full p-2 rounded-lg hover:bg-lex-800 transition-colors group cursor-pointer ${isActive ? 'bg-lex-800' : ''}`}
          >
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="w-8 h-8 rounded-full border border-lex-gold object-cover shadow-sm group-hover:border-white transition-colors"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-lex-700 to-lex-600 flex items-center justify-center text-xs font-bold border border-lex-gold text-white shadow-sm group-hover:border-white transition-colors">
                {currentUser ? getInitials(currentUser.fullName) : 'AL'}
              </div>
            )}

            <div className="ml-3 text-left overflow-hidden flex-1">
              <p className="text-sm font-medium text-white truncate">{currentUser?.fullName || 'Admin Legal'}</p>
              <p className="text-xs text-slate-400 truncate">Mi Perfil</p>
            </div>
            <button onClick={openSettings} className="p-1 rounded-full hover:bg-lex-700 text-slate-400 group-hover:text-white transition-colors" type="button">
              <Icons.Settings className="w-4 h-4" />
            </button>
          </NavLink>
        </div>
      </div>

      {/* Notification Settings Modal */}
      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="Configuración Rápida">
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h4 className="font-semibold text-slate-900 mb-1 flex items-center">
              <Icons.Bell className="w-4 h-4 mr-2 text-lex-gold" />
              Notificaciones
            </h4>
            <p className="text-sm text-slate-500">Personaliza tus alertas.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-800">Vencimientos (Plazos)</p>
                <p className="text-xs text-slate-500">Alertas 48h antes de fechas fatales</p>
              </div>
              <button
                onClick={() => toggleNotification('deadlines')}
                className={`w-11 h-6 flex items-center rounded-full transition-colors duration-200 ease-in-out ${notifications.deadlines ? 'bg-lex-900' : 'bg-slate-200'}`}
              >
                <span className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${notifications.deadlines ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-800">Audiencias</p>
                <p className="text-xs text-slate-500">Recordatorios de agenda diaria</p>
              </div>
              <button
                onClick={() => toggleNotification('hearings')}
                className={`w-11 h-6 flex items-center rounded-full transition-colors duration-200 ease-in-out ${notifications.hearings ? 'bg-lex-900' : 'bg-slate-200'}`}
              >
                <span className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${notifications.hearings ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-800">Correos de Marketing</p>
                <p className="text-xs text-slate-500">Novedades y promociones de Praxis Lex</p>
              </div>
              <button
                onClick={() => toggleNotification('marketing')}
                className={`w-11 h-6 flex items-center rounded-full transition-colors duration-200 ease-in-out ${notifications.marketing ? 'bg-lex-900' : 'bg-slate-200'}`}
              >
                <span className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${notifications.marketing ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-slate-100">
            <button
              onClick={handleSaveSettings}
              className="w-full bg-lex-900 text-white py-2 rounded-lg hover:bg-lex-800 transition-colors font-medium"
            >
              Guardar Preferencias
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Sidebar;
