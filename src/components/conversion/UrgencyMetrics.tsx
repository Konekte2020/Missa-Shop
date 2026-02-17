'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Flame, ShoppingBag } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface SocialProofProps {
    productId?: string;
}

export const SocialProof = ({ productId }: SocialProofProps) => {
    const [viewers, setViewers] = useState(0);

    useEffect(() => {
        // Generate random realistic number
        setViewers(Math.floor(Math.random() * (45 - 12 + 1) + 12));
    }, []);

    return (
        <div className="flex items-center gap-3 bg-secondary/30 p-4 rounded-2xl mb-6">
            <div className="relative">
                <Eye className="w-5 h-5 text-accent" />
                <motion.span
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="absolute top-0 right-0 w-2 h-2 bg-accent rounded-full"
                />
            </div>
            <p className="text-xs font-bold leading-none">
                <span className="text-accent">{viewers} personnes</span> regardent cet article en ce moment
            </p>
        </div>
    );
};

export const LowStockAlert = ({ stock }: { stock: number }) => {
    if (stock > 10) return null;

    return (
        <div className="flex items-center gap-3 border border-destructive/20 bg-destructive/5 p-4 rounded-2xl mb-6">
            <Flame className="w-5 h-5 text-destructive animate-pulse" />
            <p className="text-xs font-bold text-destructive leading-none uppercase tracking-tighter">
                Dépêchez-vous ! Plus que {stock} articles en stock
            </p>
        </div>
    );
};

export const LiveConversionPulse = () => {
    const pathname = usePathname();
    const [show, setShow] = useState(false);
    const [isEnabled, setIsEnabled] = useState(true);
    const [data, setData] = useState({ name: 'Julie', city: 'Port-au-Prince', time: 'il y a 2 min' });

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value && data.value.enable_social_proof === false) {
                setIsEnabled(false);
            }
        };
        fetchConfig();
    }, []);

    useEffect(() => {
        if (!isEnabled) return;

        const names = ['Marc', 'Sophie', 'Tariq', 'Elena', 'Jean'];
        const cities = ['Santo Domingo', 'Montreal', 'Miami', 'Cap-Haïtien', 'Mexico City'];

        const interval = setInterval(() => {
            setData({
                name: names[Math.floor(Math.random() * names.length)],
                city: cities[Math.floor(Math.random() * cities.length)],
                time: `il y a ${Math.floor(Math.random() * 15) + 1} min`
            });
            setShow(true);
            setTimeout(() => setShow(false), 5000);
        }, 15000);

        return () => clearInterval(interval);
    }, [isEnabled]);

    if (pathname?.startsWith('/admin') || !isEnabled) return null;

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="fixed bottom-8 left-8 z-[150] bg-white border border-secondary shadow-2xl rounded-2xl p-4 flex items-center gap-4 hidden md:flex"
                >
                    <div className="w-10 h-10 bg-primary-dark/10 rounded-full flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-primary-dark" />
                    </div>
                    <div>
                        <p className="text-xs font-bold tracking-tight">
                            {data.name} à {data.city}
                        </p>
                        <p className="text-[10px] text-muted-foreground italic">
                            Vient d'acheter cet article • {data.time}
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
