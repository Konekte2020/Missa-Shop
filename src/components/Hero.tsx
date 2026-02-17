'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const Hero = () => {
    const [content, setContent] = useState({
        hero_title: "L'élégance sans limites.",
        hero_subtitle: "Découvrez notre nouvelle collection de lingerie et prêt-à-porter haute couture. Livraison disponible vers Haïti et l'international.",
        hero_button_text: "Acheter maintenant"
    });

    useEffect(() => {
        const fetchContent = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value) {
                setContent({
                    hero_title: data.value.hero_title || content.hero_title,
                    hero_subtitle: data.value.hero_subtitle || content.hero_subtitle,
                    hero_button_text: data.value.hero_button_text || content.hero_button_text
                });
            }
        };
        fetchContent();
    }, []);

    return (
        <section className="relative h-[85vh] flex items-center overflow-hidden bg-[#fafafa]">
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent z-10" />
                <motion.div
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.5 }}
                    className="h-full w-full"
                >
                    <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
                </motion.div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
                <div className="max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <span className="inline-block px-4 py-1.5 bg-primary-dark/10 text-primary-dark text-xs font-bold rounded-full mb-6 uppercase tracking-widest">
                            COLLECTION 2026
                        </span>
                        <h1 className="text-6xl md:text-8xl font-bold tracking-tighter leading-[0.9] mb-8 whitespace-pre-line">
                            {content.hero_title}
                        </h1>
                        <p className="text-xl text-foreground/80 font-medium mb-10 max-w-xl leading-relaxed">
                            {content.hero_subtitle}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/catalog" className="btn-primary group h-14 px-10 text-lg">
                                {content.hero_button_text}
                                <motion.span
                                    animate={{ x: [0, 5, 0] }}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                >
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </motion.span>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
