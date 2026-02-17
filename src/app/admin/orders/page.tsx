'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/utils';
import {
    Download,
    Printer,
    Filter,
    Search,
    ChevronRight,
    MoreHorizontal,
    Box,
    ShoppingBag,
    CheckCircle2,
    Clock,
    QrCode
} from 'lucide-react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    shipping_country: string;
    total_amount: number;
    status: string;
    created_at: string;
}

// Mock data for demo mode
const MOCK_ORDERS: Order[] = [
    { id: '1', order_number: 'MS-5820', customer_name: 'Alice Johnson', customer_email: 'alice@example.com', customer_phone: '+1 555-0199', shipping_address: '123 Maple St, Springfiled', shipping_country: 'Canada', total_amount: 145.50, status: 'paid', created_at: new Date().toISOString() },
    { id: '2', order_number: 'MS-5821', customer_name: 'Bob Smith', customer_email: 'bob@example.com', customer_phone: '+1 555-0200', shipping_address: '456 Oak Ave, Toronto', shipping_country: 'Canada', total_amount: 89.00, status: 'shipped', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: '3', order_number: 'MS-5822', customer_name: 'Claire Dubois', customer_email: 'claire@example.fr', customer_phone: '+33 6 12 34 56 00', shipping_address: '78 Rue de Rivoli, Paris', shipping_country: 'France', total_amount: 210.00, status: 'pending', created_at: new Date(Date.now() - 172800000).toISOString() },
];

const OrdersPage = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.warn('Supabase fetch orders failed, using mock data:', error);
                setOrders(MOCK_ORDERS);
            } else if (!data || data.length === 0) {
                setOrders(MOCK_ORDERS);
            } else {
                setOrders(data);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders(MOCK_ORDERS);
        } finally {
            setLoading(false);
        }
    };

    const generateLabel = async (order: Order) => {
        try {
            const doc = new jsPDF({
                orientation: 'landscape',
                unit: 'in',
                format: [4, 6]
            });

            // Design setup
            doc.setDrawColor(0);
            doc.setLineWidth(0.01);

            // Header Section
            doc.setFillColor(255, 173, 173); // Pink primary
            doc.rect(0, 0, 6, 0.8, 'F');
            doc.setTextColor(30);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(22);
            doc.text('MISSA SHOP', 0.5, 0.5);

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`NUMÉRO DE COMMANDE: ${order.order_number}`, 3.5, 0.5);

            // Left Column: Customer Details
            doc.setTextColor(0);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('DESTINATAIRE', 0.5, 1.5);

            doc.setFontSize(18);
            doc.text(order.customer_name.toUpperCase(), 0.5, 2.0);

            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.text(order.customer_phone, 0.5, 2.3);

            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(order.shipping_country, 0.5, 2.8);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            const addressLines = doc.splitTextToSize(order.shipping_address, 3);
            doc.text(addressLines, 0.5, 3.2);

            // Right Column: QR Code Placeholder (Simplified)
            // In a real app, you'd use a service or a canvas-to-image library to embed the actual QR
            doc.setFillColor(245, 245, 245);
            doc.rect(3.5, 1.2, 2, 2, 'F');
            doc.setFontSize(10);
            doc.text('SCANNEZ POUR DÉTAILS', 3.7, 3.4);

            // Draw a box for the QR code area
            doc.setDrawColor(200, 200, 200);
            doc.rect(3.5, 1.2, 2, 2);

            // Footer
            doc.setDrawColor(200, 200, 200);
            doc.line(0.5, 3.6, 5.5, 3.6);
            doc.setFontSize(8);
            doc.text('EXPÉDIÉ DEPUIS: MISSA SHOP INTERNATIONAL HUB', 0.5, 3.8);

            doc.save(`label_${order.order_number}.pdf`);
            toast.success('Étiquette générée avec succès !');
        } catch (error) {
            console.error('Label generation error:', error);
            toast.error("Échec de la génération de l'étiquette.");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700';
            case 'pending': return 'bg-yellow-100 text-yellow-700';
            case 'shipped': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <AdminLayout>
            <div className="flex flex-col md:row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gestion des Commandes</h1>
                    <p className="text-muted-foreground">Consultez et gérez les commandes clients.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button className="btn-outline py-2 h-11 px-4">
                        <Download className="w-4 h-4" />
                        Exporter CSV
                    </button>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-3xl border border-secondary flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-2xl">
                        <ShoppingBag className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Total Commandes</p>
                        <h3 className="text-2xl font-bold">{orders.length}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-secondary flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-2xl">
                        <Clock className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">En attente</p>
                        <h3 className="text-2xl font-bold">{orders.filter(o => o.status === 'pending').length}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-secondary flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-2xl">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Livrées</p>
                        <h3 className="text-2xl font-bold">{orders.filter(o => o.status === 'delivered').length}</h3>
                    </div>
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-[2rem] border border-secondary overflow-hidden shadow-sm">
                <div className="p-6 border-b border-secondary flex flex-col md:row justify-between items-center gap-4">
                    <div className="relative flex-1 w-full max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            className="w-full pl-10 pr-4 py-2 bg-secondary/30 rounded-xl border-none text-sm outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        <select className="bg-secondary/30 border-none text-sm rounded-xl py-2 px-4 focus:ring-1 focus:ring-primary outline-none">
                            <option value="all">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="paid">Payé</option>
                            <option value="shipped">Expédié</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/10 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                                <th className="px-6 py-4">Commande</th>
                                <th className="px-6 py-4">Client</th>
                                <th className="px-6 py-4">Montant</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Pays</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-secondary">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-secondary/5 transition-colors">
                                    <td className="px-6 py-5">
                                        <p className="font-bold text-sm tracking-tight">{order.order_number}</p>
                                        <p className="text-[10px] text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                                    </td>
                                    <td className="px-6 py-5">
                                        <p className="text-sm font-medium">{order.customer_name}</p>
                                        <p className="text-xs text-muted-foreground">{order.customer_email}</p>
                                    </td>
                                    <td className="px-6 py-5 font-bold text-sm">
                                        {formatPrice(order.total_amount)}
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                                            getStatusColor(order.status)
                                        )}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-sm">{order.shipping_country}</span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => generateLabel(order)}
                                                className="p-2 hover:bg-primary/10 rounded-lg text-primary transition-colors"
                                                title="Générer Étiquette"
                                            >
                                                <Printer className="w-5 h-5" />
                                            </button>
                                            <button className="p-2 hover:bg-secondary rounded-lg transition-colors">
                                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-muted-foreground">
                                        Aucune commande trouvée.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default OrdersPage;
