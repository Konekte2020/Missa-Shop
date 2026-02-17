'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, Search, User, Sparkles } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [promoText, setPromoText] = useState('🚚 LIVRAISON GRATUITE SUR TOUTE L’ÎLE À PARTIR DE $100');
    const pathname = usePathname();
    const { cartCount } = useCart();

    useEffect(() => {
        const fetchPromo = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value?.promo_banner_text) {
                setPromoText(data.value.promo_banner_text);
            }
        };
        fetchPromo();
    }, []);

    if (pathname?.startsWith('/admin')) return null;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Catalogue', href: '/catalog' },
        { name: 'Nouveautés', href: '/catalog?filter=new' },
        { name: 'Femme', href: '/catalog?category=femme' },
        { name: 'Homme', href: '/catalog?category=homme' },
        { name: 'Enfants', href: '/catalog?category=enfants' },
        { name: 'Chaussures', href: '/catalog?category=chaussures' },
        { name: 'Wholesale', href: '/wholesale' },
    ];

    return (
        <div className="fixed top-0 w-full z-50">
            {/* Promo Banner */}
            <div className="bg-primary text-white py-2 overflow-hidden whitespace-nowrap">
                <motion.div
                    animate={{ x: [0, -1000] }}
                    transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
                    className="flex gap-20 items-center justify-center font-black text-[10px] uppercase tracking-[0.3em]"
                >
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex gap-4 items-center">
                            <Sparkles className="w-3 h-3" />
                            {promoText}
                        </div>
                    ))}
                </motion.div>
            </div>

            <nav
                className={cn(
                    'transition-all duration-300',
                    scrolled ? 'bg-primary-dark/95 text-white backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-5'
                )}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <Link href="/" className="text-2xl font-bold tracking-tighter">
                                MISSA<span className="text-accent font-light">SHOP</span>
                            </Link>
                        </div>

                        <div className="hidden md:flex items-center space-x-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={cn(
                                        'text-sm font-medium transition-colors hover:text-accent',
                                        pathname === link.href ? 'text-accent' : (scrolled ? 'text-white/80' : 'text-foreground/80')
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>

                        <div className="flex items-center space-x-4">
                            <button className="p-2 hover:bg-secondary rounded-full transition-colors">
                                <Search className="w-5 h-5" />
                            </button>
                            <Link href="/cart" className={cn("p-2 rounded-full transition-colors relative", scrolled ? "hover:bg-white/10" : "hover:bg-secondary")}>
                                <ShoppingBag className="w-5 h-5" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                            <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
                                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden bg-white border-b"
                        >
                            <div className="px-4 pt-2 pb-6 space-y-1">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        className="block px-3 py-4 text-base font-medium border-b border-secondary"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
        </div>
    );
};

export default Navbar;
