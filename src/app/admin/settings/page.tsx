'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import {
    Save,
    ToggleLeft,
    ToggleRight,
    Gift,
    BarChart2,
    MessageCircle,
    Mail,
    Globe,
    Users,
    ArrowRight,
    Settings,
    Shield,
    Truck,
    Info,
    Layout,
    Camera,
    Instagram,
    Facebook,
    Youtube,
    Twitter,
    DollarSign
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState<'general' | 'conversion' | 'content' | 'legal'>('general');
    const [loading, setLoading] = useState(false);

    const [config, setConfig] = useState({
        // General
        store_name: 'MISSA SHOP',
        contact_email: 'support@missashop.com',
        contact_phone: '+509 3123 4567',
        whatsapp_number: '+509 3123 4567',
        currency: 'USD',

        // Conversion
        enable_upsells: true,
        enable_order_bump: true,
        enable_exit_intent: true,
        enable_social_proof: true,
        enable_recovery_emails: true,
        enable_whatsapp_notifications: false,
        free_shipping_threshold: 100,

        // Content (CMS)
        promo_banner_text: '🚚 LIVRAISON GRATUITE SUR TOUTE L’ÎLE À PARTIR DE $100',
        hero_title: 'L’Élégance sans frontières.',
        hero_subtitle: 'Découvrez notre collection exclusive de lingerie et mode féminine livrée chez vous, où que vous soyez.',
        hero_button_text: 'Explorer la Collection',
        featured_title: 'Les Tendances du Moment',
        wholesale_title: 'Achat en gros & Business',
        wholesale_desc: 'Vous êtes commerçant ou souhaitez distribuer nos produits ? Profitez de nos tarifs wholesale compétitifs.',

        // Social
        instagram_url: '',
        facebook_url: '',
        tiktok_url: '',

        // Legal
        shipping_policy: 'Nous livrons dans plusieurs zones géographiques...',
        terms_conditions: 'Bienvenue sur MISSA SHOP...',
        contact_info_text: 'Une question sur une commande ?'
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data, error } = await supabase
                .from('store_settings')
                .select('*')
                .eq('key', 'config')
                .single();

            if (data) {
                setConfig(prev => ({ ...prev, ...data.value }));
            }
        } catch (e) {
            console.error('Settings fetch error', e);
        }
    };

    const toggleSetting = (key: string) => {
        setConfig(prev => ({ ...prev, [key]: !(prev as any)[key] }));
    };

    const saveSettings = async () => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('store_settings')
                .upsert({ key: 'config', value: config });

            if (error) throw error;
            toast.success('Configuration enregistrée avec succès !');
        } catch (e) {
            toast.error('Erreur lors de l’enregistrement.');
        } finally {
            setLoading(false);
        }
    };

    const SettingRow = ({ icon: Icon, title, desc, active, onClick }: any) => (
        <div className="flex items-center justify-between p-6 bg-white border border-secondary rounded-3xl hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    <Icon className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="font-bold text-sm tracking-tight">{title}</h4>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
            </div>
            <button onClick={onClick} className="transition-transform active:scale-95">
                {active ? (
                    <ToggleRight className="w-12 h-12 text-primary" />
                ) : (
                    <ToggleLeft className="w-12 h-12 text-muted-foreground opacity-30" />
                )}
            </button>
        </div>
    );

    const tabs = [
        { id: 'general', name: 'Général', icon: Settings },
        { id: 'content', name: 'Contenu du site', icon: Layout },
        { id: 'conversion', name: 'Conversion', icon: BarChart2 },
        { id: 'legal', name: 'Légal', icon: Shield },
    ];

    return (
        <AdminLayout>
            <div className="flex flex-col md:row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-foreground">Configuration</h1>
                    <p className="text-muted-foreground italic">Contrôlez chaque détail de votre plateforme.</p>
                </div>
                <button
                    onClick={saveSettings}
                    disabled={loading}
                    className="btn-primary h-14 px-8 shadow-xl shadow-primary/20"
                >
                    <Save className="w-5 h-5 mr-2" />
                    {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
            </div>

            <div className="flex gap-2 mb-10 overflow-x-auto pb-2 no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-sm transition-all border whitespace-nowrap",
                            activeTab === tab.id
                                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                : "bg-white border-secondary text-muted-foreground hover:border-primary/50"
                        )}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.name}
                    </button>
                ))}
            </div>

            <div className="max-w-4xl space-y-10">
                {activeTab === 'general' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <section className="space-y-6">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-4">Identité Corporate</h2>
                            <div className="space-y-4 bg-white p-8 rounded-[3rem] border border-secondary">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Nom du Shop</label>
                                    <input value={config.store_name} onChange={(e) => setConfig({ ...config, store_name: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Email Public</label>
                                    <input value={config.contact_email} onChange={(e) => setConfig({ ...config, contact_email: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary" />
                                </div>
                            </div>
                        </section>
                        <section className="space-y-6">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-4">Réseaux Sociaux</h2>
                            <div className="space-y-4 bg-white p-8 rounded-[3rem] border border-secondary">
                                <div className="space-y-4">
                                    <div className="relative">
                                        <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input value={config.instagram_url} onChange={(e) => setConfig({ ...config, instagram_url: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl pl-12 pr-5 py-4 outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="URL Instagram" />
                                    </div>
                                    <div className="relative">
                                        <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input value={config.facebook_url} onChange={(e) => setConfig({ ...config, facebook_url: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl pl-12 pr-5 py-4 outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="URL Facebook" />
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'content' && (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {/* Hero Section */}
                        <section className="bg-white p-10 rounded-[3rem] border border-secondary space-y-8">
                            <h3 className="font-black text-xl tracking-tighter flex items-center gap-3">
                                <Layout className="w-6 h-6 text-primary" />
                                Page d'Accueil - Hero
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 col-span-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Grand Titre (Hero)</label>
                                    <input value={config.hero_title} onChange={(e) => setConfig({ ...config, hero_title: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary font-bold text-lg" />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Sous-titre descriptif</label>
                                    <textarea rows={2} value={config.hero_subtitle} onChange={(e) => setConfig({ ...config, hero_subtitle: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary text-sm" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Texte du bouton</label>
                                    <input value={config.hero_button_text} onChange={(e) => setConfig({ ...config, hero_button_text: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary font-bold" />
                                </div>
                            </div>
                        </section>

                        {/* Top Banner */}
                        <section className="bg-white p-10 rounded-[3rem] border border-secondary space-y-6">
                            <h3 className="font-black text-xl tracking-tighter flex items-center gap-3">
                                <Info className="w-6 h-6 text-primary" />
                                Barre d'annonce (Haut de page)
                            </h3>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Texte Promotionnel</label>
                                <input value={config.promo_banner_text} onChange={(e) => setConfig({ ...config, promo_banner_text: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                        </section>

                        {/* Wholesale Banner */}
                        <section className="bg-white p-10 rounded-[3rem] border border-secondary space-y-6">
                            <h3 className="font-black text-xl tracking-tighter flex items-center gap-3">
                                <Globe className="w-6 h-6 text-primary" />
                                Section Grossiste / Wholesale
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Titre Wholesale</label>
                                    <input value={config.wholesale_title} onChange={(e) => setConfig({ ...config, wholesale_title: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary font-bold" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Description</label>
                                    <textarea rows={3} value={config.wholesale_desc} onChange={(e) => setConfig({ ...config, wholesale_desc: e.target.value })} className="w-full bg-secondary/30 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-primary text-sm" />
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'conversion' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <section className="space-y-4">
                            <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Fonctionnalités Vente</h2>
                            <SettingRow icon={Gift} title="One-Click Upsells" desc="Offres post-achat immédiates." active={config.enable_upsells} onClick={() => toggleSetting('enable_upsells')} />
                            <SettingRow icon={ArrowRight} title="Retenue Exit-Intent" desc="Popup quand le client veut quitter." active={config.enable_exit_intent} onClick={() => toggleSetting('enable_exit_intent')} />
                            <SettingRow icon={Users} title="Preuve Sociale Live" desc="Ventes en direct détectées." active={config.enable_social_proof} onClick={() => toggleSetting('enable_social_proof')} />
                        </section>
                        <section className="space-y-4">
                            <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Logistique</h2>
                            <div className="p-10 bg-white border border-secondary rounded-[3.5rem] space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Livraison Offerte dès ($)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input type="number" value={config.free_shipping_threshold} onChange={(e) => setConfig({ ...config, free_shipping_threshold: Number(e.target.value) })} className="w-full bg-secondary/30 border-none rounded-2xl pl-12 pr-5 py-4 outline-none focus:ring-2 focus:ring-primary font-bold" />
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'legal' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <section className="bg-white p-10 rounded-[3.5rem] border border-secondary space-y-6">
                            <div className="flex items-center gap-3">
                                <Truck className="w-6 h-6 text-primary" />
                                <h3 className="font-black text-xl tracking-tighter">Conditions de Livraison</h3>
                            </div>
                            <textarea value={config.shipping_policy} onChange={(e) => setConfig({ ...config, shipping_policy: e.target.value })} className="w-full bg-secondary/30 border-none rounded-[2.5rem] px-8 py-8 outline-none focus:ring-2 focus:ring-primary min-h-[250px] text-sm leading-relaxed" />
                        </section>

                        <section className="bg-white p-10 rounded-[3.5rem] border border-secondary space-y-6">
                            <div className="flex items-center gap-3">
                                <Shield className="w-6 h-6 text-primary" />
                                <h3 className="font-black text-xl tracking-tighter">CGV & Juridique</h3>
                            </div>
                            <textarea value={config.terms_conditions} onChange={(e) => setConfig({ ...config, terms_conditions: e.target.value })} className="w-full bg-secondary/30 border-none rounded-[2.5rem] px-8 py-8 outline-none focus:ring-2 focus:ring-primary min-h-[300px] text-sm leading-relaxed" />
                        </section>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default SettingsPage;
