'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

export default function ContactPage() {
    const [config, setConfig] = useState({
        contact_email: 'support@missashop.com',
        contact_phone: '+509 3123 4567',
        contact_info_text: 'Une question sur une commande ou un produit ? Nous sommes là pour vous aider.'
    });

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value) {
                setConfig(prev => ({ ...prev, ...data.value }));
            }
        };
        fetchConfig();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success('Message envoyé ! Notre équipe vous répondra sous 24h.');
        (e.target as HTMLFormElement).reset();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-32">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div>
                    <h1 className="text-5xl font-bold mb-8 tracking-tighter">Contactez-nous</h1>
                    <p className="text-lg text-muted-foreground mb-12">{config.contact_info_text}</p>

                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-primary-dark/10 rounded-2xl text-primary-dark">
                                <Mail className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email</p>
                                <p className="font-bold">{config.contact_email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-primary-dark/10 rounded-2xl text-primary-dark">
                                <Phone className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">WhatsApp / Tel</p>
                                <p className="font-bold">{config.contact_phone}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[3rem] border border-secondary shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest px-1">Nom complet</label>
                            <input className="w-full bg-secondary/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-accent" placeholder="Jean Dupont" required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest px-1">Email</label>
                            <input type="email" className="w-full bg-secondary/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-accent" placeholder="jean@email.com" required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest px-1">Message</label>
                            <textarea rows={4} className="w-full bg-secondary/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-accent" placeholder="Comment pouvons-nous vous aider ?" required />
                        </div>
                        <button type="submit" className="w-full btn-primary h-14 text-lg">
                            Envoyer le message
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
