'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Send, Building2, Globe2, Phone, Mail, Package, ClipboardList } from 'lucide-react';

const wholesaleSchema = z.object({
    full_name: z.string().min(2, 'Nom complet requis'),
    company_name: z.string().min(1, "Nom de l'entreprise requis"),
    email: z.string().email('Email invalide'),
    phone: z.string().min(6, 'Téléphone requis'),
    country: z.string().min(1, 'Pays requis'),
    address: z.string().min(5, 'Adresse complète requise'),
    product_types: z.string().min(1, 'Type de produits requis'),
    estimated_quantity: z.string().min(1, 'Quantité estimée requise'),
    message: z.string().optional(),
});

type WholesaleFormData = z.infer<typeof wholesaleSchema>;

const WholesalePage = () => {
    const [loading, setLoading] = useState(false);
    const { register, handleSubmit, reset, formState: { errors } } = useForm<WholesaleFormData>({
        resolver: zodResolver(wholesaleSchema),
    });

    const onSubmit = async (data: WholesaleFormData) => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('wholesale_requests')
                .insert([data]);

            if (error) throw error;

            toast.success('Votre demande a été envoyée avec succès ! Notre équipe vous contactera sous 24h.');
            reset();
        } catch (error) {
            console.error('Wholesale request error:', error);
            toast.error("Erreur lors de l'envoi de la demande. Veuillez réessayer.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#fafafa] min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="flex flex-col lg:flex-row gap-20">
                    {/* Info Side */}
                    <div className="lg:w-1/3">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="sticky top-32"
                        >
                            <h1 className="text-5xl font-bold mb-8 tracking-tighter">Partenariat <br /><span className="text-accent italic">Wholesale</span></h1>
                            <p className="text-lg text-muted-foreground mb-12 leading-relaxed">
                                Devenez revendeur officiel MISSA SHOP. Nous offrons des tarifs dégressifs, des exclusivités et un support dédié pour accompagner votre croissance.
                            </p>

                            <div className="space-y-8">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark/10 rounded-2xl">
                                        <Package className="w-6 h-6 text-primary-dark" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Tarifs Compétitifs</h4>
                                        <p className="text-sm text-muted-foreground">Marges optimisées pour les revendeurs.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark/10 rounded-2xl">
                                        <Globe2 className="w-6 h-6 text-primary-dark" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Export Global</h4>
                                        <p className="text-sm text-muted-foreground">Livraison sécurisée HT, RD, US, CA, MX.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark/10 rounded-2xl">
                                        <ClipboardList className="w-6 h-6 text-primary-dark" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Support Dédié</h4>
                                        <p className="text-sm text-muted-foreground">Un conseiller personnel pour vos commandes.</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Form Side */}
                    <div className="lg:w-2/3">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border border-secondary"
                        >
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Nom complet */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Nom complet</label>
                                        <div className="relative">
                                            <input
                                                {...register('full_name')}
                                                className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-accent transition-all"
                                                placeholder="Jean Dupont"
                                            />
                                            {errors.full_name && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.full_name.message}</p>}
                                        </div>
                                    </div>

                                    {/* Nom entreprise */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Nom de l'entreprise</label>
                                        <div className="relative">
                                            <input
                                                {...register('company_name')}
                                                className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-accent transition-all"
                                                placeholder="Missa Boutique SARL"
                                            />
                                            {errors.company_name && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.company_name.message}</p>}
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Email professionnel</label>
                                        <div className="relative">
                                            <input
                                                {...register('email')}
                                                className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-accent transition-all"
                                                placeholder="contact@entreprise.com"
                                            />
                                            {errors.email && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.email.message}</p>}
                                        </div>
                                    </div>

                                    {/* Téléphone */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Téléphone</label>
                                        <div className="relative">
                                            <input
                                                {...register('phone')}
                                                className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-accent transition-all"
                                                placeholder="+509 XXXX XXXX"
                                            />
                                            {errors.phone && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.phone.message}</p>}
                                        </div>
                                    </div>

                                    {/* Pays */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Pays</label>
                                        <select
                                            {...register('country')}
                                            className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-primary transition-all appearance-none"
                                        >
                                            <option value="">Sélectionner un pays</option>
                                            <option value="HT">🇭🇹 Haïti</option>
                                            <option value="DR">🇩🇴 Rép. Dominicaine</option>
                                            <option value="CA">🇨🇦 Canada</option>
                                            <option value="US">🇺🇸 États-Unis</option>
                                            <option value="MX">🇲🇽 Mexique</option>
                                        </select>
                                        {errors.country && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.country.message}</p>}
                                    </div>

                                    {/* Quantité estimée */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1">Quantité mensuelle estimée</label>
                                        <select
                                            {...register('estimated_quantity')}
                                            className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-primary transition-all appearance-none"
                                        >
                                            <option value="">Choisir une option</option>
                                            <option value="12-50">12 - 50 unités</option>
                                            <option value="50-200">50 - 200 unités</option>
                                            <option value="200-500">200 - 500 unités</option>
                                            <option value="500+">500+ unités</option>
                                        </select>
                                        {errors.estimated_quantity && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.estimated_quantity.message}</p>}
                                    </div>
                                </div>

                                {/* Adresse */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest ml-1">Adresse complète</label>
                                    <textarea
                                        {...register('address')}
                                        rows={2}
                                        className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-primary transition-all"
                                        placeholder="Rue, Ville, Province, CP"
                                    />
                                    {errors.address && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.address.message}</p>}
                                </div>

                                {/* Type de produits */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest ml-1">Types de produits souhaités</label>
                                    <input
                                        {...register('product_types')}
                                        className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-primary transition-all"
                                        placeholder="Lingerie Femme, Chaussures, etc."
                                    />
                                    {errors.product_types && <p className="text-[10px] text-destructive mt-1 ml-1">{errors.product_types.message}</p>}
                                </div>

                                {/* Message */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest ml-1">Message optionnel</label>
                                    <textarea
                                        {...register('message')}
                                        rows={4}
                                        className="w-full bg-secondary/50 border-none rounded-2xl px-4 py-4 focus:ring-2 focus:ring-primary transition-all"
                                        placeholder="Dites-nous en plus sur votre projet..."
                                    />
                                </div>

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full btn-primary h-14 text-lg shadow-xl"
                                    >
                                        {loading ? (
                                            <span className="flex items-center gap-2">
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                                />
                                                Traitement...
                                            </span>
                                        ) : (
                                            <>
                                                Envoyer ma demande
                                                <Send className="w-5 h-5 ml-2" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WholesalePage;
