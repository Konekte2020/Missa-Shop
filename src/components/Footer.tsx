'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Facebook, Instagram, Music2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const Footer = () => {
    const pathname = usePathname();
    const [socials, setSocials] = useState({
        instagram_url: '#',
        facebook_url: '#',
        tiktok_url: '#'
    });

    useEffect(() => {
        const fetchSocials = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value) {
                setSocials({
                    instagram_url: data.value.instagram_url || '#',
                    facebook_url: data.value.facebook_url || '#',
                    tiktok_url: data.value.tiktok_url || '#'
                });
            }
        };
        fetchSocials();
    }, []);

    if (pathname?.startsWith('/admin')) return null;

    return (
        <footer className="bg-primary-dark text-white pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="text-2xl font-bold tracking-tighter mb-6 block">
                            MISSA<span className="text-accent font-light">SHOP</span>
                        </Link>
                        <p className="text-white/70 text-sm leading-relaxed">
                            Votre destination mode premium. Qualité, élégance et tendances réunies pour vous offrir le meilleur de la mode internationale.
                        </p>
                        <div className="flex space-x-4 mt-6">
                            <a href={socials.instagram_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/10 backdrop-blur-sm rounded-2xl hover:bg-accent hover:text-white transition-all shadow-sm">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href={socials.facebook_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/10 backdrop-blur-sm rounded-2xl hover:bg-accent hover:text-white transition-all shadow-sm">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href={socials.tiktok_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/10 backdrop-blur-sm rounded-2xl hover:bg-accent hover:text-white transition-all shadow-sm">
                                <Music2 className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-bold text-sm uppercase tracking-wider mb-6">Boutique</h3>
                        <ul className="space-y-4 text-sm text-white/70">
                            <li><Link href="/catalog?category=femme" className="hover:text-accent transition-colors">Femme</Link></li>
                            <li><Link href="/catalog?category=homme" className="hover:text-accent transition-colors">Homme</Link></li>
                            <li><Link href="/catalog?category=enfants" className="hover:text-accent transition-colors">Enfants</Link></li>
                            <li><Link href="/catalog?category=chaussures" className="hover:text-accent transition-colors">Chaussures</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-sm uppercase tracking-wider mb-6">Aide & Infos</h3>
                        <ul className="space-y-4 text-sm text-white/70">
                            <li><Link href="/wholesale" className="hover:text-accent transition-colors">Vente en gros</Link></li>
                            <li><Link href="/shipping" className="hover:text-accent transition-colors">Livraison & Retours</Link></li>
                            <li><Link href="/terms" className="hover:text-accent transition-colors">Conditions Générales</Link></li>
                            <li><Link href="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-sm uppercase tracking-wider mb-6">Zones de Livraison</h3>
                        <ul className="space-y-4 text-sm text-white/70">
                            <li>🇭🇹 Haïti</li>
                            <li>🇩🇴 Rép. Dominicaine</li>
                            <li>🇨🇦 Canada</li>
                            <li>🇺🇸 États-Unis</li>
                            <li>🇲🇽 Mexique</li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-white/50 uppercase font-bold tracking-widest">
                    <p>© 2026 MISSA SHOP. Tous droits réservés.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <span>Sécurisé par MonCash, PayPal, Stripe</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
