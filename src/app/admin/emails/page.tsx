'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import {
    Mail,
    Calendar,
    Download,
    Trash2,
    Search,
    UserPlus,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';

interface Lead {
    id: string;
    email: string;
    created_at: string;
}

const EmailsAdmin = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            // Note: Update this with your actual table name for pop-up captures
            const { data, error } = await supabase
                .from('profiles')
                .select('id, email, created_at')
                .not('email', 'is', null)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setLeads(data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteLead = async (id: string) => {
        if (!confirm('Supprimer cet email de la liste ?')) return;
        try {
            const { error } = await supabase.from('profiles').delete().eq('id', id);
            if (error) throw error;
            toast.success('Email supprimé');
            fetchLeads();
        } catch (error) {
            toast.error('Erreur lors de la suppression');
        }
    };

    const filteredLeads = leads.filter(l => l.email.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Emails Capturés</h1>
                    <p className="text-muted-foreground">Liste des prospects capturés via le popup de réduction.</p>
                </div>
                <button className="btn-primary h-12 shadow-lg shadow-primary/20">
                    <Download className="w-5 h-5" />
                    Exporter CSV
                </button>
            </div>

            <div className="bg-white rounded-[2rem] border border-secondary shadow-sm overflow-hidden">
                <div className="p-6 border-b border-secondary">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher un prospect..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-secondary/30 rounded-2xl border-none outline-none focus:ring-1 focus:ring-primary text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/10 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                                <th className="px-6 py-4">Email Prospect</th>
                                <th className="px-6 py-4">Date de Capture</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-secondary">
                            {filteredLeads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-secondary/5 transition-colors group">
                                    <td className="px-6 py-4 font-bold text-sm">
                                        {lead.email}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(lead.created_at).toLocaleDateString('fr-FR')}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-green-600 bg-green-50 px-3 py-1 rounded-full w-fit">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Actif
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => deleteLead(lead.id)}
                                            className="p-2 hover:bg-destructive/10 rounded-xl text-destructive transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default EmailsAdmin;
