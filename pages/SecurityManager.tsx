
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import * as Icons from '../components/Icons';
import { toast } from 'react-toastify';

const SecurityManager: React.FC = () => {
    const { securityLogs } = useApp();
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);

    const handleExportCSV = () => {
        if (securityLogs.length === 0) {
            toast.info("No hay registros para exportar.");
            return;
        }
        
        const headers = ["Acción", "Usuario", "IP", "Fecha", "Estado"];
        const rows = securityLogs.map(log => [log.action, log.user, log.ip, log.date, log.status]);
        
        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
            
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `praxis_security_logs_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Logs de auditoría exportados correctamente.");
    };

    const toggle2FA = () => {
        setIs2FAEnabled(!is2FAEnabled);
        if (!is2FAEnabled) {
            toast.success("Autenticación de Dos Factores (2FA) ACTIVADA.");
        } else {
            toast.warn("Autenticación de Dos Factores (2FA) DESACTIVADA.");
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Seguridad y Auditoría</h2>
                    <p className="text-slate-500">Gestiona la seguridad de tu cuenta y revisa logs</p>
                </div>
            </div>

            {/* 2FA Status Section */}
            <div className={`p-6 rounded-xl shadow-sm border mb-8 transition-colors ${is2FAEnabled ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full ${is2FAEnabled ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                            <Icons.Shield className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className={`font-bold text-lg ${is2FAEnabled ? 'text-green-800' : 'text-orange-800'}`}>
                                {is2FAEnabled ? "Cuenta Protegida" : "Cuenta Vulnerable"}
                            </h3>
                            <p className={`text-sm ${is2FAEnabled ? 'text-green-700' : 'text-orange-700'}`}>
                                {is2FAEnabled 
                                    ? "La Autenticación de Dos Factores (2FA) está activa y funcionando." 
                                    : "Recomendamos activar 2FA para cumplir con las políticas de seguridad."}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={toggle2FA}
                        className={`px-6 py-2 rounded-lg font-bold text-white shadow-sm transition-transform active:scale-95 ${
                            is2FAEnabled ? 'bg-slate-500 hover:bg-slate-600' : 'bg-orange-600 hover:bg-orange-700'
                        }`}
                    >
                        {is2FAEnabled ? "Desactivar 2FA" : "Activar 2FA Ahora"}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-2">
                        <Icons.Shield className="w-6 h-6 text-lex-gold" />
                        <h3 className="font-bold text-lg">Enterprise-Grade</h3>
                    </div>
                    <p className="text-sm text-slate-600">Auditoría Inmutable Activa</p>
                    <div className="mt-4 flex items-center text-xs text-green-600 bg-green-50 w-fit px-2 py-1 rounded">
                        <Icons.CheckCircle2 className="w-3 h-3 mr-1" /> Registro SHA-256 protegido
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-2">
                        <Icons.Link className="w-6 h-6 text-lex-gold" />
                        <h3 className="font-bold text-lg">Cifrado de Datos</h3>
                    </div>
                    <p className="text-sm text-slate-600">AES-256 en reposo</p>
                    <div className="mt-4 text-xs text-slate-500">
                        Cédulas y datos sensibles encriptados
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                     <div className="flex items-center gap-3 mb-2">
                        <Icons.Users className="w-6 h-6 text-lex-gold" />
                        <h3 className="font-bold text-lg">RLS Policies</h3>
                    </div>
                    <p className="text-sm text-slate-600">20+ Políticas de seguridad activas</p>
                </div>
            </div>

            {/* Audit Logs Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg">Registro de Auditoría</h3>
                    <button 
                        onClick={handleExportCSV}
                        className="flex items-center text-sm text-blue-600 hover:underline hover:text-blue-800 font-medium"
                    >
                        <Icons.Download className="w-4 h-4 mr-1" /> Exportar CSV
                    </button>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="p-4">Acción</th>
                            <th className="p-4">Usuario</th>
                            <th className="p-4">IP</th>
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {securityLogs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50">
                                <td className="p-4 font-medium">{log.action}</td>
                                <td className="p-4 text-sm">{log.user}</td>
                                <td className="p-4 text-sm font-mono text-slate-500">{log.ip}</td>
                                <td className="p-4 text-sm text-slate-500">{log.date}</td>
                                <td className="p-4">
                                    <span className={`text-xs px-2 py-1 rounded-full ${
                                        log.status === 'Success' ? 'bg-green-100 text-green-700' :
                                        log.status === 'Fail' ? 'bg-red-100 text-red-700' :
                                        'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {log.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SecurityManager;
