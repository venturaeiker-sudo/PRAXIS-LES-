
import React from 'react';
import { PraxisLogo } from '../components/Logo';

const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-900 text-white font-sans overflow-hidden">
      {/* Left: Holographic Marketing Side */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-16 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-lex-900 via-slate-900 to-black z-0"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-lex-gold/5 rounded-full blur-[100px]"></div>
        
        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            {/* Increased Size for Detail Visibility */}
            <div className="filter drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                <PraxisLogo className="w-16 h-16" />
            </div>
            <span className="text-3xl font-serif font-bold tracking-tight">Praxis Lex</span>
          </div>
          
          <h1 className="text-5xl font-bold leading-tight mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            Tu despacho jurídico,<br />potenciado por IA.
          </h1>
          <p className="text-lg text-slate-400 max-w-md leading-relaxed">
            Gestiona casos, clientes y documentos en un entorno seguro. 
            Redacta contratos y analiza jurisprudencia en segundos con nuestro núcleo de inteligencia artificial.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-8 mt-12">
            <div>
                <h3 className="text-lex-gold font-semibold mb-2">Organización Total</h3>
                <p className="text-sm text-slate-500">Expedientes, plazos y facturación en una sola plataforma segura.</p>
            </div>
            <div>
                <h3 className="text-cyan-400 font-semibold mb-2">IA Generativa</h3>
                <p className="text-sm text-slate-500">Asistente experto para redacción y análisis 24/7.</p>
            </div>
        </div>

        <div className="relative z-10 text-xs text-slate-600 mt-auto">
            © 2025 Praxis Lex AI-OS. Enterprise Security Grade.
        </div>
      </div>

      {/* Right: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white text-slate-900 relative">
         {/* Mobile Logo */}
         <div className="lg:hidden absolute top-8 left-8 flex items-center gap-2">
            <PraxisLogo className="w-10 h-10 text-lex-900" />
            <span className="font-serif font-bold text-lg">Praxis Lex</span>
         </div>

         <div className="w-full max-w-md animate-fadeIn">
            {children}
         </div>
      </div>
    </div>
  );
};

export default AuthLayout;