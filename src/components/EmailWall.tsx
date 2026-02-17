'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface EmailWallProps {
    children: React.ReactNode;
    productId?: string;
}

const EmailWall = ({ children, productId }: EmailWallProps) => {
    const [showWall, setShowWall] = useState(false);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedEmail = localStorage.getItem('missa_shop_email');
        if (!savedEmail) {
            setShowWall(true);
            // Disable body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !email.includes('@')) {
            toast.error('Veuillez entrer une adresse email valide.');
            return;
        }

        setLoading(true);
        try {
            // Save to Supabase (if configured)
            const { error } = await supabase
                .from('captured_emails')
                .insert([{ email, product_id: productId }]);

            if (error && error.code !== '23505') {
                console.warn('Supabase capture failed, but allowing access (Demo Mode/Config):', error);
            }

            // Always allow access after submission to avoid blocking the user
            localStorage.setItem('missa_shop_email', email);
            setShowWall(false);
            document.body.style.overflow = 'auto';
            toast.success('Bienvenue chez MISSA SHOP !');
        } catch (error) {
            console.error('Error during email submission:', error);
            // Fallback: allow access anyway if it's not a validation error
            localStorage.setItem('missa_shop_email', email);
            setShowWall(false);
            document.body.style.overflow = 'auto';
            toast.success('Bienvenue chez MISSA SHOP !');
        } finally {
            setLoading(false);
        }
    };

    if (!showWall) return <>{children}</>;

    return (
        <div className="relative">
            <div className="blur-sm pointer-events-none select-none overflow-hidden h-screen">
                {children}
            </div>

            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="bg-white rounded-3xl p-8 md:p-12 max-w-md w-full shadow-2xl text-center relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-2 bg-primary" />

                    <div className="mb-6 flex justify-center">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                            <Lock className="w-8 h-8 text-primary" />
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold mb-2">Exclusivité MISSA SHOP</h2>
                    <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
                        Entrez votre adresse email pour accéder à notre collection exclusive et recevoir nos offres privées.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="votre@email.com"
                                className="w-full pl-12 pr-4 py-4 bg-secondary rounded-2xl border-none focus:ring-2 focus:ring-primary outline-none transition-all"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary disabled:opacity-50"
                        >
                            {loading ? 'Validation...' : 'Découvrir la collection'}
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </button>
                    </form>

                    <p className="mt-8 text-[10px] text-muted-foreground uppercase tracking-widest">
                        Accès instantané • Pas de mot de passe requis
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default EmailWall;
