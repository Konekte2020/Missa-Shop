'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    BarChart3,
    Package,
    ShoppingBag,
    Users,
    Box,
    Mail,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Search,
    ListChecks,
    Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const sidebarLinks = [
    { name: 'Vue d\'ensemble', href: '/admin', icon: BarChart3 },
    { name: 'Commandes', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Produits', href: '/admin/products', icon: Package },
    { name: 'Inventaire', href: '/admin/inventory', icon: ListChecks },
    { name: 'Wholesale', href: '/admin/wholesale', icon: Box },
    { name: 'Emails Capturés', href: '/admin/emails', icon: Mail },
    { name: 'Gestion Admins', href: '/admin/users', icon: Users },
    { name: 'Configuration', href: '/admin/settings', icon: Settings },
    { name: 'Catalogue Public', href: '/catalog', icon: Globe },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex">
            {/* Sidebar */}
            <aside
                className={cn(
                    "bg-white border-r border-secondary transition-all duration-300 fixed h-full z-50",
                    isSidebarOpen ? "w-64" : "w-20"
                )}
            >
                <div className="p-6 flex items-center justify-between mb-8">
                    {isSidebarOpen ? (
                        <Link href="/" className="text-xl font-bold tracking-tighter">
                            MISSA<span className="text-primary font-light">ADMIN</span>
                        </Link>
                    ) : (
                        <div className="w-8 h-8 bg-primary rounded-lg" />
                    )}
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-secondary rounded-lg">
                        {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                <nav className="px-3 space-y-1">
                    {sidebarLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                                )}
                            >
                                <link.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "" : "group-hover:scale-110 transition-transform")} />
                                {isSidebarOpen && <span className="font-medium">{link.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-6 left-0 right-0 px-3">
                    <button className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-destructive hover:bg-destructive/10 transition-colors">
                        <LogOut className="w-5 h-5" />
                        {isSidebarOpen && <span className="font-medium">Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main
                className={cn(
                    "flex-1 transition-all duration-300",
                    isSidebarOpen ? "ml-64" : "ml-20"
                )}
            >
                {/* Top Header */}
                <header className="h-20 bg-white border-b border-secondary sticky top-0 z-40 px-8 flex items-center justify-between">
                    <div className="relative max-w-md w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher une commande, un produit..."
                            className="w-full pl-10 pr-4 py-2 bg-secondary/50 rounded-xl border-none text-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 bg-secondary/50 hover:bg-secondary rounded-xl transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
                        </button>
                        <div className="flex items-center gap-3 ml-2 border-l pl-6 border-secondary">
                            <div className="text-right">
                                <p className="text-sm font-bold">Admin MISSA</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Super Admin</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                AM
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
