
import React, { useState } from 'react';
import { View } from '@/types';
import * as Icons from '@/components/Icons';
import { toast } from 'react-toastify';
import { supabase } from '@/services/supabase';

import { useNavigate } from 'react-router-dom';

interface Props {
    onNavigate: (view: View) => void;
}

const RegisterPage: React.FC<Props> = ({ onNavigate }) => {
    const navigate = useNavigate();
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

    const handleRegister = async (e: React.FormEvent) => {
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
        try {
            // Combine names (simple approximation for now)
            const firstName = (document.querySelector('input[placeholder="Carlos"]') as HTMLInputElement)?.value || '';
            const lastName = (document.querySelector('input[placeholder="Ventura"]') as HTMLInputElement)?.value || '';
            const fullName = `${firstName} ${lastName}`.trim();

            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (authError) throw authError;

            if (authData.user) {
                // Manual profile creation fallback
                const { error: profileError } = await supabase.from('profiles').insert({
                    id: authData.user.id,
                    email: email,
                    full_name: fullName,
                    role: 'ABOGADO', // Default role
                    onboarding_completed: false,
                    biometrics_enabled: false
                });

                // Ignore duplicate key error if trigger exists
                if (profileError && profileError.code !== '23505') {
                    console.error("Profile creation error:", profileError);
                }
            }

            toast.success("Cuenta creada exitosamente. Por favor verifica tu correo o inicia sesión.");
            navigate('/login');
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Error al registrarse");
        } finally {
            setIsLoading(false);
        }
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
                        <input className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" placeholder="Carlos" name="firstName" autoComplete="given-name" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Apellido</label>
                        <input className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none" placeholder="Ventura" name="lastName" autoComplete="family-name" required />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correo Profesional</label>
                    <input
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-lex-gold/50 outline-none"
                        placeholder="abogado@firma.com"
                        type="email"
                        name="email"
                        autoComplete="username"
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
                        name="password"
                        autoComplete="new-password"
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
                ¿Ya tienes cuenta? <button onClick={() => navigate('/login')} className="text-lex-gold font-bold hover:underline">Inicia Sesión</button>
            </p>
        </div>
    );
};

export default RegisterPage;
