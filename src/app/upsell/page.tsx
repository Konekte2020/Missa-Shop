'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Timer, ArrowRight, ShieldCheck, ShoppingCart } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

const OneClickUpsell = () => {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [loading, setLoading] = useState(false);

    // Configuration from admin (mock)
    const upsellProduct = {
        id: 'upsell-prime',
        name: 'Pack Cadeau Premium + Carte VIP',
        originalPrice: 45.00,
        offerPrice: 22.50,
        image: 'https://images.unsplash.com/photo-1549463591-1471141aa9e7?q=80&w=600&auto=format',
        description: "Félicitations ! En tant que nouveau client, vous êtes éligible à notre offre VIP. Ajoutez ce pack cadeau (inclus : boîte de luxe, carte de remerciement et accès prioritaire à vie) à -50%."
    };

    useEffect(() => {
        if (timeLeft <= 0) {
            router.push('/order-confirmation?status=success');
            return;
        }
        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, router]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAccept = async () => {
        setLoading(true);
        // In a real app, calls "charge_saved_card" API
        setTimeout(() => {
            toast.success('Offre ajoutée à votre commande !');
            router.push('/order-confirmation?status=upsell-added');
        }, 1500);
    };

    const handleDecline = () => {
        router.push('/order-confirmation?status=success');
    };

    return (
        <div className="min-h-screen bg-white py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 bg-yellow-50 text-yellow-700 px-4 py-2 rounded-full font-bold text-sm border border-yellow-100"
                    >
                        <Timer className="w-4 h-4" />
                        OFFRE EXCLUSIVE : SEULEMENT {formatTime(timeLeft)} RESTANTES
                    </motion.div>
                    <h1 className="text-4xl md:text-5xl font-black mt-6 tracking-tighter">ATTENDEZ ! VOTRE COMMANDE N'EST PAS FINIE...</h1>
                    <p className="text-xl text-muted-foreground mt-4">Nous avons une offre spéciale pour vous car vous venez de commander !</p>
                </div>

                <div className="bg-[#fafafa] rounded-[3rem] p-8 md:p-16 flex flex-col md:row gap-12 border border-secondary shadow-xl relative overflow-hidden">
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary-dark/10 rounded-full blur-3xl" />

                    <div className="md:w-1/2">
                        <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white">
                            <Image src={upsellProduct.image} alt={upsellProduct.name} fill className="object-cover" />
                            <div className="absolute top-4 left-4 bg-accent text-white font-bold px-4 py-2 rounded-xl text-lg">
                                -50%
                            </div>
                        </div>
                    </div>

                    <div className="md:w-1/2 flex flex-col justify-center">
                        <h2 className="text-3xl font-bold mb-4">{upsellProduct.name}</h2>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-muted-foreground line-through text-xl">{formatPrice(upsellProduct.originalPrice)}</span>
                            <span className="text-4xl font-black text-accent">{formatPrice(upsellProduct.offerPrice)}</span>
                        </div>

                        <p className="text-muted-foreground leading-relaxed mb-8">
                            {upsellProduct.description}
                        </p>

                        <div className="space-y-4">
                            <button
                                onClick={handleAccept}
                                disabled={loading}
                                className="w-full btn-primary h-16 text-xl shadow-xl shadow-primary-dark/30 group"
                            >
                                {loading ? 'Traitement...' : 'OUI ! AJOUTER À MA COMMANDE'}
                                {!loading && <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />}
                            </button>

                            <button
                                onClick={handleDecline}
                                className="w-full h-12 text-sm font-bold text-muted-foreground underline hover:text-foreground transition-colors"
                            >
                                Non merci, je laisse passer cette offre exceptionnelle
                            </button>
                        </div>

                        <div className="mt-8 flex items-center gap-4 py-4 border-t border-dashed">
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-white px-3 py-1.5 rounded-full shadow-sm">
                                <ShieldCheck className="w-4 h-4 text-green-500" />
                                Achat Sécurisé 1-Click
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-white px-3 py-1.5 rounded-full shadow-sm">
                                <ShoppingCart className="w-4 h-4 text-accent" />
                                Garantie Satisfait
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OneClickUpsell;
