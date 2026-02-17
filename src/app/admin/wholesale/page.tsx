'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import {
    Mail,
    Phone,
    MapPin,
    Building2,
    Package,
    CheckCircle,
    Clock,
    XCircle,
    MoreVertical,
    Search,
    Filter,
    ExternalLink,
    Box
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface WholesaleRequest {
    id: string;
    full_name: string;
    company_name: string;
    email: string;
    phone: string;
    country: string;
    address: string;
    product_types: string;
    estimated_quantity: string;
    message: string;
    status: string;
    created_at: string;
}

// Mock data for demo mode
const MOCK_REQUESTS: WholesaleRequest[] = [
    { id: '1', full_name: 'Jean Dupont', company_name: 'Boutique Luxe Paris', email: 'jean@luxe.fr', phone: '+33 6 12 34 56 78', country: 'France', address: '12 Rue de la Paix, Paris', product_types: 'Lingerie Fine, Ensembles Soie', estimated_quantity: '50-100', message: 'Nous souhaiterions distribuer vos créations dans notre boutique du 1er arrondissement.', status: 'pending', created_at: new Date().toISOString() },
    { id: '2', full_name: 'Sarah Williams', company_name: 'London Fashion Hub', email: 'sarah@fashionhub.uk', phone: '+44 20 7123 4567', country: 'UK', address: '88 Regent St, London', product_types: 'Mode Femme, Accessoires', estimated_quantity: '200+', message: 'Looking for a premium partner for our fall collection.', status: 'contacted', created_at: new Date(Date.now() - 86400000).toISOString() },
];

const WholesaleAdmin = () => {
    const [requests, setRequests] = useState<WholesaleRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<WholesaleRequest | null>(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('wholesale_requests')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.warn('Supabase fetch failed, using mock data:', error);
                setRequests(MOCK_REQUESTS);
            } else if (!data || data.length === 0) {
                setRequests(MOCK_REQUESTS);
            } else {
                setRequests(data);
            }
        } catch (error) {
            console.error('Error in fetchRequests:', error);
            setRequests(MOCK_REQUESTS);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, newStatus: string) => {
        try {
            const { error } = await supabase
                .from('wholesale_requests')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;
            toast.success('Statut mis à jour !');
            fetchRequests();
            if (selectedRequest?.id === id) {
                setSelectedRequest({ ...selectedRequest, status: newStatus });
            }
        } catch (error) {
            toast.error('Erreur lors de la mise à jour.');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'processed': return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'contacted': return <Clock className="w-4 h-4 text-blue-500" />;
            default: return <Clock className="w-4 h-4 text-yellow-500" />;
        }
    };

    return (
        <AdminLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Demandes Wholesale</h1>
                <p className="text-muted-foreground">Gérez les demandes de partenariat et d'achat en gros.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List Side */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            className="w-full pl-10 pr-4 py-3 bg-white rounded-2xl border-none shadow-sm text-sm outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>

                    <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-250px)] pr-2">
                        {requests.map((req) => (
                            <button
                                key={req.id}
                                onClick={() => setSelectedRequest(req)}
                                className={cn(
                                    "w-full text-left p-4 rounded-2xl border transition-all duration-200",
                                    selectedRequest?.id === req.id
                                        ? "bg-primary/5 border-primary shadow-sm"
                                        : "bg-white border-secondary hover:border-primary/50"
                                )}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-sm truncate">{req.company_name}</h3>
                                    <span className="text-[8px] font-bold uppercase tracking-widest bg-secondary px-2 py-0.5 rounded-full">
                                        {req.country}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-3">{req.full_name}</p>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-muted-foreground">
                                        {new Date(req.created_at).toLocaleDateString()}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        {getStatusIcon(req.status)}
                                        <span className="text-[10px] font-bold uppercase">{req.status}</span>
                                    </div>
                                </div>
                            </button>
                        ))}
                        {loading && <div className="text-center py-8">Chargement...</div>}
                    </div>
                </div>

                {/* Detail Side */}
                <div className="lg:col-span-2">
                    <AnimatePresence mode="wait">
                        {selectedRequest ? (
                            <motion.div
                                key={selectedRequest.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-[2rem] border border-secondary shadow-sm overflow-hidden h-full flex flex-col"
                            >
                                <div className="p-8 border-b border-secondary flex justify-between items-center bg-primary/5">
                                    <div>
                                        <h2 className="text-2xl font-bold">{selectedRequest.company_name}</h2>
                                        <p className="text-muted-foreground">Demande reçue le {new Date(selectedRequest.created_at).toLocaleString()}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateStatus(selectedRequest.id, 'contacted')}
                                            className="px-4 py-2 bg-blue-500 text-white text-xs font-bold rounded-xl hover:bg-blue-600 transition-colors"
                                        >
                                            Marquer Contacté
                                        </button>
                                        <button
                                            onClick={() => updateStatus(selectedRequest.id, 'processed')}
                                            className="px-4 py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600 transition-colors"
                                        >
                                            Marquer Traité
                                        </button>
                                    </div>
                                </div>

                                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12 overflow-y-auto">
                                    <div className="space-y-8">
                                        <section>
                                            <h4 className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4">Informations de contact</h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <Building2 className="w-5 h-5 text-primary" />
                                                    <div>
                                                        <p className="text-xs font-bold">Entreprise</p>
                                                        <p className="text-sm">{selectedRequest.company_name}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Mail className="w-5 h-5 text-primary" />
                                                    <div>
                                                        <p className="text-xs font-bold">Email</p>
                                                        <p className="text-sm">{selectedRequest.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Phone className="w-5 h-5 text-primary" />
                                                    <div>
                                                        <p className="text-xs font-bold">Téléphone</p>
                                                        <p className="text-sm">{selectedRequest.phone}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="w-5 h-5 text-primary" />
                                                    <div>
                                                        <p className="text-xs font-bold">Adresse</p>
                                                        <p className="text-sm">{selectedRequest.address}, {selectedRequest.country}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>
                                    </div>

                                    <div className="space-y-8">
                                        <section>
                                            <h4 className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4">Détails du projet</h4>
                                            <div className="space-y-6">
                                                <div className="bg-secondary/30 p-4 rounded-2xl">
                                                    <p className="text-xs font-bold mb-1">Produits souhaités</p>
                                                    <p className="text-sm">{selectedRequest.product_types}</p>
                                                </div>
                                                <div className="bg-secondary/30 p-4 rounded-2xl">
                                                    <p className="text-xs font-bold mb-1">Quantité estimée / mois</p>
                                                    <p className="text-sm uppercase font-bold text-primary">{selectedRequest.estimated_quantity} unités</p>
                                                </div>
                                            </div>
                                        </section>

                                        <section>
                                            <h4 className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4">Message</h4>
                                            <div className="bg-secondary/30 p-6 rounded-2xl italic text-sm leading-relaxed">
                                                "{selectedRequest.message || 'Aucun message.'}"
                                            </div>
                                        </section>
                                    </div>
                                </div>

                                <div className="p-8 border-t border-secondary mt-auto bg-gray-50">
                                    <button className="w-full btn-primary h-12">
                                        Répondre par Email
                                        <ExternalLink className="w-4 h-4 ml-2" />
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-[2rem] border border-dashed border-secondary h-full flex flex-col items-center justify-center text-muted-foreground p-12 text-center">
                                <Box className="w-16 h-16 mb-6 opacity-20" />
                                <h3 className="text-xl font-bold mb-2">Aucune sélection</h3>
                                <p className="text-sm max-w-xs">Sélectionnez une demande dans la liste pour voir les détails complets.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </AdminLayout>
    );
};

export default WholesaleAdmin;
