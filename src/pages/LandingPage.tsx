import React from 'react';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { PraxisLogo } from '@/components/Logo';

const LandingPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900">
            {/* Navbar */}
            <nav className="fixed w-full bg-white/80 backdrop-blur-md z-50 border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center space-x-3">
                            <PraxisLogo className="h-8 w-8 text-lex-900" />
                            <span className="text-xl font-bold font-serif tracking-tight text-lex-900">Praxis Lex</span>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-lex-gold transition-colors">Funcionalidades</a>
                            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-lex-gold transition-colors">Precios</a>
                            <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-lex-gold transition-colors">Testimonios</a>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Link to="/login" className="text-sm font-medium text-slate-900 hover:text-lex-gold">Iniciar Sesión</Link>
                            <Link to="/register" className="px-5 py-2.5 bg-lex-900 text-white text-sm font-medium rounded-full hover:bg-lex-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                                Prueba Gratis
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-lex-50 border border-lex-100 mb-8">
                            <span className="text-xs font-semibold uppercase tracking-wider text-lex-700">Nuevo</span>
                            <span className="w-1 h-1 rounded-full bg-lex-300 mx-3"></span>
                            <span className="text-sm text-slate-600">Módulo de IA Generativa para Contratos</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold font-serif text-slate-900 tracking-tight mb-8 leading-tight">
                            El Sistema Operativo para <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-lex-gold to-amber-600">Abogados Modernos</span>
                        </h1>
                        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                            Gestiona casos, clientes y documentos en una sola plataforma inteligente.
                            Diseñado para automatizar tu bufete y desbloquear tu crecimiento.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                            <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-lex-900 text-white text-base font-medium rounded-full hover:bg-lex-800 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center">
                                Comenzar Ahora <Icons.ArrowRight className="ml-2 w-5 h-5" />
                            </Link>
                            <a href="#demo" className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 text-base font-medium rounded-full hover:bg-slate-50 transition-all flex items-center justify-center">
                                <Icons.Play className="mr-2 w-5 h-5 text-lex-gold" /> Ver Demo
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Value Proposition Grid */}
            <section id="features" className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl font-bold font-serif text-slate-900 mb-4">Todo lo que necesitas, nada que no</h2>
                        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                            Una suite modular que crece contigo. Empieza con lo esencial y añade superpoderes desde el App Center.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Core */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
                                <Icons.Layers className="w-6 h-6 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Gestión Integral</h3>
                            <p className="text-slate-600 leading-relaxed">
                                Centraliza expedientes, contactos y agenda en un solo lugar seguro. Nunca más pierdas un plazo o un documento.
                            </p>
                        </div>

                        {/* AI */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-6">
                                <Icons.Sparkles className="w-6 h-6 text-amber-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Inteligencia Artificial</h3>
                            <p className="text-slate-600 leading-relaxed">
                                Asistentes que redactan borradores, analizan jurisprudencia y responden a tus clientes 24/7.
                            </p>
                        </div>

                        {/* Growth */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-6">
                                <Icons.TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Crecimiento Scalable</h3>
                            <p className="text-slate-600 leading-relaxed">
                                Herramientas de CRM, facturación y marketing para transformar tu práctica legal en un negocio rentable.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold font-serif text-slate-900 mb-4">Planes diseñados para cada etapa</h2>
                        <p className="text-lg text-slate-600">Elige la potencia que tu firma necesita hoy.</p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Solo */}
                        <div className="border border-slate-200 rounded-2xl p-8 hover:border-lex-gold transition-colors">
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">Solo</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-bold text-slate-900">$29</span>
                                <span className="text-slate-500 ml-2">/mes</span>
                            </div>
                            <p className="text-sm text-slate-600 mb-8">Para abogados independientes que buscan orden y eficiencia.</p>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> 1 Usuario
                                </li>
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> Gestión de Casos Ilimitada
                                </li>
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> 10GB Almacenamiento
                                </li>
                            </ul>
                            <Link to="/register?plan=solo" className="block w-full py-3 px-4 bg-slate-50 text-slate-900 font-medium rounded-lg hover:bg-slate-100 text-center transition-colors">
                                Elegir Solo
                            </Link>
                        </div>

                        {/* Boutique */}
                        <div className="border border-lex-gold bg-slate-900 rounded-2xl p-8 relative transform scale-105 shadow-2xl">
                            <div className="absolute top-0 right-0 bg-lex-gold text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                                MÁS POPULAR
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Boutique</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-bold text-white">$79</span>
                                <span className="text-slate-400 ml-2">/mes</span>
                            </div>
                            <p className="text-sm text-slate-300 mb-8">Para pequeñas firmas en crecimiento que necesitan control total.</p>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-sm text-white">
                                    <Icons.Check className="w-4 h-4 text-lex-gold mr-3" /> Hasta 5 Usuarios
                                </li>
                                <li className="flex items-center text-sm text-white">
                                    <Icons.Check className="w-4 h-4 text-lex-gold mr-3" /> Todo lo de Solo
                                </li>
                                <li className="flex items-center text-sm text-white">
                                    <Icons.Check className="w-4 h-4 text-lex-gold mr-3" /> <strong>Accounting</strong> Incluido
                                </li>
                                <li className="flex items-center text-sm text-white">
                                    <Icons.Check className="w-4 h-4 text-lex-gold mr-3" /> <strong>Secretaria Virtual</strong> Lite
                                </li>
                            </ul>
                            <Link to="/register?plan=boutique" className="block w-full py-3 px-4 bg-lex-gold text-lex-900 font-bold rounded-lg hover:bg-amber-400 text-center transition-colors shadow-lg">
                                Empezar Prueba Gratis
                            </Link>
                        </div>

                        {/* Elite */}
                        <div className="border border-slate-200 rounded-2xl p-8 hover:border-lex-gold transition-colors">
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">Elite</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-bold text-slate-900">$199</span>
                                <span className="text-slate-500 ml-2">/mes</span>
                            </div>
                            <p className="text-sm text-slate-600 mb-8">Para firmas consolidadas que requieren potencia y escala.</p>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> Usuarios Ilimitados
                                </li>
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> Todo lo de Boutique
                                </li>
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> <strong>Web IA + CRM + RRHH</strong>
                                </li>
                                <li className="flex items-center text-sm text-slate-700">
                                    <Icons.Check className="w-4 h-4 text-green-500 mr-3" /> Soporte Dedicado 24/7
                                </li>
                            </ul>
                            <Link to="/register?plan=elite" className="block w-full py-3 px-4 bg-slate-50 text-slate-900 font-medium rounded-lg hover:bg-slate-100 text-center transition-colors">
                                Contactar Ventas
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 py-12 border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="flex items-center space-x-3 mb-4 md:mb-0">
                        <PraxisLogo className="h-6 w-6 text-white" />
                        <span className="text-lg font-bold font-serif text-white">Praxis Lex</span>
                    </div>
                    <p className="text-slate-500 text-sm">© 2024 Praxis Lex. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
