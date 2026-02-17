'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
    BarChart3,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    DollarSign,
    Package,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    RefreshCcw,
    PieChart,
    Layers,
    ShoppingCart
} from 'lucide-react';
import { formatPrice, cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const MOCK_PRODUCTS = [
    { id: '1', name: 'Sneaker Air Max Pro', price: 120, cost_price: 65, stock_quantity: 45, categories: { name: 'Chaussures' } },
    { id: '2', name: 'Veste Cuir Bomber', price: 180, cost_price: 90, stock_quantity: 8, categories: { name: 'Homme' } },
    { id: '3', name: 'Robe d\'Eté Floral', price: 55, cost_price: 22, stock_quantity: 0, categories: { name: 'Femme' } },
    { id: '4', name: 'Montre Luxe Gold', price: 299, cost_price: 140, stock_quantity: 12, categories: { name: 'Accessoires' } },
    { id: '5', name: 'Sac à Main Designer', price: 350, cost_price: 180, stock_quantity: 3, categories: { name: 'Femme' } },
];

const InventoryHub = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalInventoryValue: 0,
        totalEstimatedProfit: 0,
        inStockCount: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        totalSales: 0,
    });
    const [products, setProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchInventoryData();
    }, []);

    const fetchInventoryData = async () => {
        setLoading(true);
        try {
            let productData: any[] = [];
            let totalSales = 0;

            if (isSupabaseConfigured) {
                const { data, error } = await supabase
                    .from('products')
                    .select('*, categories(name)');
                if (!error) productData = data || [];

                const { data: orderData } = await supabase.from('orders').select('total_amount');
                totalSales = orderData?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0;
            } else {
                // FALLBACK TO MOCK DATA IF SUPABASE NOT CONFIGURED
                productData = MOCK_PRODUCTS;
                totalSales = 12450.50;
            }

            let invValue = 0;
            let estProfit = 0;
            let inStock = 0;
            let lowStock = 0;
            let outOfStock = 0;

            const mappedProducts = productData?.map(p => {
                const stock = p.stock_quantity || 0;
                const cost = Number(p.cost_price) || 0;
                const price = Number(p.price) || 0;

                invValue += (stock * cost);
                estProfit += (stock * (price - cost));

                if (stock <= 0) outOfStock++;
                else if (stock < 10) lowStock++;
                else inStock++;

                return {
                    ...p,
                    category_name: p.categories?.name || 'N/A',
                    profit_margin: price > 0 ? (((price - cost) / price) * 100).toFixed(1) : 0
                };
            });

            setProducts(mappedProducts || []);
            setStats({
                totalInventoryValue: invValue,
                totalEstimatedProfit: estProfit,
                inStockCount: inStock,
                lowStockCount: lowStock,
                outOfStockCount: outOfStock,
                totalSales: totalSales,
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const StatusCard = ({ title, value, icon: Icon, color, prefix = "" }: any) => (
        <div className="bg-white p-8 rounded-[3rem] border border-secondary shadow-sm">
            <div className="flex justify-between items-start mb-6">
                <div className={cn("p-4 rounded-2xl", color)}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
            <h3 className="text-3xl font-black tracking-tighter mb-1">
                {prefix}{typeof value === 'number' && !prefix ? value : value}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
        </div>
    );

    return (
        <AdminLayout>
            <div className="flex flex-col md:row justify-between items-center mb-10 gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter">Hub d'Inventaire & Finance</h1>
                    <p className="text-muted-foreground italic">Contrôle complet de vos stocks, ventes et marges bénéficiaires.</p>
                    {!isSupabaseConfigured && (
                        <div className="mt-2 text-[10px] font-black uppercase tracking-widest bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full w-fit">
                            Mode Démo (Configurez .env.local pour vos données)
                        </div>
                    )}
                </div>
                <button
                    onClick={fetchInventoryData}
                    className="p-4 bg-secondary/50 hover:bg-secondary rounded-2xl transition-colors"
                >
                    <RefreshCcw className={cn("w-5 h-5", loading && "animate-spin")} />
                </button>
            </div>

            {/* Financial Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                <StatusCard
                    title="Ventes Totales"
                    value={formatPrice(stats.totalSales)}
                    icon={ShoppingCart}
                    color="bg-primary/10 text-primary"
                />
                <StatusCard
                    title="Valeur du Stock (Achat)"
                    value={formatPrice(stats.totalInventoryValue)}
                    icon={DollarSign}
                    color="bg-blue-50 text-blue-600"
                />
                <StatusCard
                    title="Profit Potentiel"
                    value={formatPrice(stats.totalEstimatedProfit)}
                    icon={TrendingUp}
                    color="bg-green-50 text-green-600"
                />
                <StatusCard
                    title="Articles en Rupture"
                    value={stats.outOfStockCount}
                    icon={AlertTriangle}
                    color={stats.outOfStockCount > 0 ? "bg-red-50 text-red-600" : "bg-gray-50 text-gray-400"}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Product Performance Table */}
                <div className="lg:col-span-2 bg-white rounded-[3rem] border border-secondary shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-secondary flex justify-between items-center">
                        <h2 className="font-black tracking-tighter text-xl">Analyse par Produit</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Filtrer..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-secondary/30 rounded-xl border-none outline-none text-xs"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-secondary/10 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                                    <th className="px-8 py-4">Nom</th>
                                    <th className="px-8 py-4">Vente/Achat</th>
                                    <th className="px-8 py-4">Marge</th>
                                    <th className="px-8 py-4 text-center">En Stock</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary">
                                {products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map((p) => (
                                    <tr key={p.id} className="hover:bg-secondary/5 transition-colors">
                                        <td className="px-8 py-4">
                                            <p className="font-bold text-sm tracking-tight">{p.name}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase">{p.category_name}</p>
                                        </td>
                                        <td className="px-8 py-4 font-mono text-[11px]">
                                            <span className="text-green-600">{formatPrice(p.price)}</span>
                                            <span className="mx-2 opacity-20">/</span>
                                            <span className="text-muted-foreground">{formatPrice(p.cost_price || 0)}</span>
                                        </td>
                                        <td className="px-8 py-4">
                                            <span className={cn(
                                                "px-2 py-1 rounded-lg text-[10px] font-black",
                                                Number(p.profit_margin) > 30 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                                            )}>
                                                {p.profit_margin}%
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className={cn(
                                                    "text-sm font-bold",
                                                    p.stock_quantity <= 0 ? "text-red-600" : p.stock_quantity < 10 ? "text-yellow-600" : "text-foreground"
                                                )}>
                                                    {p.stock_quantity}
                                                </span>
                                                <div className="w-12 h-1 bg-secondary rounded-full overflow-hidden">
                                                    <div
                                                        className={cn(
                                                            "h-full transition-all",
                                                            p.stock_quantity <= 0 ? "w-0" : p.stock_quantity < 10 ? "bg-yellow-400 w-1/3" : "bg-primary w-full"
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Logistics & Alerts */}
                <div className="space-y-8">
                    <div className="bg-white p-8 rounded-[3rem] border border-secondary shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <Layers className="w-6 h-6 text-primary" />
                            <h3 className="font-black tracking-tighter">Répartition Stock</h3>
                        </div>
                        <div className="space-y-6">
                            {[
                                { label: 'En Stock', count: stats.inStockCount, color: 'bg-primary' },
                                { label: 'Stock Bas', count: stats.lowStockCount, color: 'bg-yellow-400' },
                                { label: 'Rupture', count: stats.outOfStockCount, color: 'bg-red-500' }
                            ].map((item) => (
                                <div key={item.label} className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                        <span>{item.label}</span>
                                        <span>{item.count}</span>
                                    </div>
                                    <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(item.count / (products.length || 1)) * 100}%` }}
                                            className={cn("h-full", item.color)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-primary p-8 rounded-[3rem] text-white shadow-xl shadow-primary/20">
                        <PieChart className="w-10 h-10 mb-6 opacity-50" />
                        <h3 className="text-2xl font-black tracking-tighter mb-2">Valeur Estimée</h3>
                        <p className="text-primary-foreground/80 text-sm leading-relaxed mb-6">
                            La valeur totale de votre inventaire actuel (au prix de vente) est de
                            <span className="font-bold text-white ml-1">
                                {formatPrice(stats.totalInventoryValue + stats.totalEstimatedProfit)}
                            </span>.
                        </p>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-white/20 p-4 rounded-2xl">
                            <ArrowUpRight className="w-4 h-4" />
                            Potentiel Croissance
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default InventoryHub;
