'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, ArrowRight } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const ExitIntentPopup = () => {
    const pathname = usePathname();
    const [isVisible, setIsVisible] = useState(false);
    const [hasShown, setHasShown] = useState(false);
    const [isEnabled, setIsEnabled] = useState(true);

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value && data.value.enable_exit_intent === false) {
                setIsEnabled(false);
            }
        };
        fetchConfig();
    }, []);

    useEffect(() => {
        if (!isEnabled) return;

        const handleMouseOut = (e: MouseEvent) => {
            if (e.clientY <= 0 && !hasShown) {
                setIsVisible(true);
                setHasShown(true);
            }
        };

        document.addEventListener('mouseleave', handleMouseOut);
        return () => document.removeEventListener('mouseleave', handleMouseOut);
    }, [hasShown, isEnabled]);

    if (pathname?.startsWith('/admin') || !isEnabled) return null;
    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl relative text-center overflow-hidden"
                >
                    <button
                        onClick={() => setIsVisible(false)}
                        className="absolute top-6 right-6 p-2 hover:bg-secondary rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="mb-8 flex justify-center">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center relative">
                            <Gift className="w-10 h-10 text-primary" />
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="absolute inset-0 bg-primary/5 rounded-full"
                            />
                        </div>
                    </div>

                    <h2 className="text-4xl font-black mb-4 tracking-tighter">ATTENDS ! 😱</h2>
                    <p className="text-lg text-muted-foreground mb-8">
                        Ne pars pas les mains vides. Voici <span className="text-primary font-bold">10% DE RÉDUCTION</span> sur ta première commande.
                    </p>

                    <div className="bg-secondary/50 p-6 rounded-3xl mb-8 border-2 border-dashed border-primary/20">
                        <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-2">Ton code promo :</p>
                        <p className="text-3xl font-black tracking-[0.2em] text-foreground">WELCOME10</p>
                    </div>

                    <button
                        onClick={() => setIsVisible(false)}
                        className="w-full btn-primary h-14 text-lg"
                    >
                        Utiliser mon coupon
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </button>

                    <p className="mt-6 text-xs text-muted-foreground">
                        Valable sur toute la boutique pendant les prochaines 24h.
                    </p>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ExitIntentPopup;
