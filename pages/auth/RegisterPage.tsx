
import React, { useState } from 'react';
import { View } from '../../types';
import * as Icons from '../../components/Icons';
import { toast } from 'react-toastify';

interface Props {
    onNavigate: (view: View) => void;
}

const RegisterPage: React.FC<Props> = ({ onNavigate }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (pwd: string) => {
        // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 symbol
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return regex.test(pwd);
    };

    const validateEmail = (email: string) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateEmail(email)) {
            toast.error("Formato de correo inválido");
            return;
        }

        if (!validatePassword(password)) {
            toast.error("La contraseña es débil. Debe tener 8 caracteres, mayúscula, número y símbolo.");
            return;
        }

        setIsLoading(true);
        setTimeout(() => {
            toast.success("Cuenta creada exitosamente. Por favor inicia sesión.");
            onNavigate(View.LOGIN);
            setIsLoading(false);
        }, 1500);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Crear Cuenta</h2>
                <p className="text-slate-500">Únete a la plataforma legal más avanzada.</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                        <input className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" placeholder="Carlos" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Apellido</label>
                        <input className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" placeholder="Ventura" required />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correo Profesional</label>
                    <input 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" 
                        placeholder="abogado@firma.com" 
                        type="email" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                    <input 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" 
                        placeholder="••••••••" 
                        type="password" 
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                    <p className="text-xs text-slate-400 mt-1">Mínimo 8 caracteres, 1 mayúscula, 1 símbolo.</p>
                </div>

                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-lex-900 text-white py-3 rounded-xl font-medium hover:bg-lex-800 transition-all shadow-lg shadow-slate-200 flex justify-center items-center disabled:opacity-70"
                >
                    {isLoading ? <Icons.RotateCw className="w-5 h-5 animate-spin" /> : <>Registrarse <Icons.ArrowRight className="w-4 h-4 ml-2" /></>}
                </button>
            </form>

            <p className="text-center text-sm text-slate-600">
                ¿Ya tienes cuenta? <button onClick={() => onNavigate(View.LOGIN)} className="text-lex-gold font-bold hover:underline">Inicia Sesión</button>
            </p>
        </div>
    );
};

export default RegisterPage;
