import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AuthLayout from '@/layouts/AuthLayout';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import Dashboard from '@/pages/Dashboard';
import ChatAssistant from '@/pages/ChatAssistant';
import AiDocumentEditor from '@/pages/AiDocumentEditor';
import CaseManager from '@/pages/CaseManager';
import ClientManager from '@/pages/ClientManager';
import CalendarManager from '@/pages/CalendarManager';
import DocumentManager from '@/pages/DocumentManager';
import TeamManager from '@/pages/TeamManager';
import Jurisprudence from '@/pages/Jurisprudence';
import VirtualRoom from '@/pages/VirtualRoom';
import SecurityManager from '@/pages/SecurityManager';
import AnalyticsManager from '@/pages/AnalyticsManager';
import AccountingManager from '@/pages/AccountingManager';
import ClientPortal from '@/pages/ClientPortal';
import ModelManager from '@/pages/ModelManager';
import GeneratedActsManager from '@/pages/GeneratedActsManager';
import ClientMessages from '@/pages/ClientMessages';
import UserProfile from '@/pages/UserProfile';
import Settings from '@/pages/Settings';
import AppCenter from '@/src/pages/AppCenter';
import CRM from '@/src/pages/CRM';
import HRAppCenter from '@/src/pages/HRAppCenter';
import WebsiteBuilder from '@/src/pages/WebsiteBuilder';
import VirtualSecretary from '@/src/pages/VirtualSecretary';
import AiReport360 from '@/src/pages/AiReport360';
import DashboardLayout from '@/layouts/DashboardLayout';
import LandingPage from '@/src/pages/LandingPage';
import AdminDashboard from '@/src/pages/admin/AdminDashboard';
import { View } from '@/types';

// Protected Route Wrapper (to be implemented more robustly later)
import { useApp } from '@/context/AppContext';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { currentUser, isAuthLoading } = useApp();
    const location = window.location.pathname;

    if (isAuthLoading) {
        console.log("ProtectedRoute: Loading...", location);
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
            </div>
        );
    }

    if (!currentUser) {
        console.log("ProtectedRoute: access denied, redirecting to login from", location);
        return <Navigate to="/login" replace />;
    }
    console.log("ProtectedRoute: Access granted to", location);
    return <>{children}</>;
};



// Super Admin Route Wrapper
const SuperAdminRoute = ({ children }: { children: React.ReactNode }) => {
    // TODO: Implement actual role check logic here. For now, we reuse ProtectedRoute logic or assume if they access /admin they are admin for demo purposes.
    // Ideally: const { currentUser } = useApp(); if (currentUser?.role !== 'SUPERADMIN') return <Navigate to="/dashboard" />;
    return <ProtectedRoute>{children}</ProtectedRoute>;
};

export const router = createBrowserRouter([
    {
        path: '/',
        element: <LandingPage />, // Landing page at root
    },
    {
        path: '/login',
        element: <AuthLayout><LoginPage onNavigate={() => { }} /></AuthLayout>,
    },
    {
        path: '/register',
        element: <AuthLayout><RegisterPage onNavigate={() => { }} /></AuthLayout>,
    },
    // Admin Route
    {
        path: '/admin',
        element: <SuperAdminRoute><AdminDashboard /></SuperAdminRoute>,
    },
    {
        element: <DashboardLayout />,
        children: [
            {
                path: '/dashboard',
                element: <ProtectedRoute><Dashboard onChangeView={() => { }} /></ProtectedRoute>,
            },
            {
                path: '/chat',
                element: <ProtectedRoute><ChatAssistant /></ProtectedRoute>,
            },
            {
                path: '/editor',
                element: <ProtectedRoute><AiDocumentEditor /></ProtectedRoute>,
            },
            {
                path: '/cases',
                element: <ProtectedRoute><CaseManager /></ProtectedRoute>,
            },
            {
                path: '/clients',
                element: <ProtectedRoute><ClientManager /></ProtectedRoute>,
            },
            {
                path: '/calendar',
                element: <ProtectedRoute><CalendarManager onNavigate={() => { }} /></ProtectedRoute>,
            },
            {
                path: '/documents',
                element: <ProtectedRoute><DocumentManager onNavigate={() => { }} /></ProtectedRoute>,
            },
            {
                path: '/team',
                element: <ProtectedRoute><TeamManager /></ProtectedRoute>,
            },
            {
                path: '/jurisprudence',
                element: <ProtectedRoute><Jurisprudence /></ProtectedRoute>,
            },
            {
                path: '/virtual-room',
                element: <ProtectedRoute><VirtualRoom /></ProtectedRoute>,
            },
            {
                path: '/security',
                element: <ProtectedRoute><SecurityManager /></ProtectedRoute>,
            },
            {
                path: '/analytics',
                element: <ProtectedRoute><AnalyticsManager /></ProtectedRoute>,
            },
            {
                path: '/accounting',
                element: <ProtectedRoute><AccountingManager /></ProtectedRoute>,
            },
            {
                path: '/portal',
                element: <ProtectedRoute><ClientPortal /></ProtectedRoute>,
            },
            {
                path: '/models',
                element: <ProtectedRoute><ModelManager /></ProtectedRoute>,
            },
            {
                path: '/generated-acts',
                element: <ProtectedRoute><GeneratedActsManager /></ProtectedRoute>,
            },
            {
                path: '/messages',
                element: <ProtectedRoute><ClientMessages /></ProtectedRoute>,
            },
            {
                path: '/profile',
                element: <ProtectedRoute><UserProfile /></ProtectedRoute>,
            },
            {
                path: '/settings',
                element: <ProtectedRoute><Settings /></ProtectedRoute>,
            },
            {
                path: '/apps',
                element: <ProtectedRoute><AppCenter /></ProtectedRoute>,
            },
            {
                path: '/crm',
                element: <ProtectedRoute><CRM /></ProtectedRoute>,
            },
            {
                path: '/recursos-humanos/app-center',
                element: <ProtectedRoute><HRAppCenter /></ProtectedRoute>,
            },
            {
                path: '/website-builder',
                element: <ProtectedRoute><WebsiteBuilder /></ProtectedRoute>,
            },
            {
                path: '/virtual-secretary',
                element: <ProtectedRoute><VirtualSecretary /></ProtectedRoute>,
            },
            {
                path: '/ai-report',
                element: <ProtectedRoute><AiReport360 /></ProtectedRoute>,
            },
        ]
    }
]);
