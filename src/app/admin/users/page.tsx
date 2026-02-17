'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import {
    Users,
    Shield,
    ShieldCheck,
    UserPlus,
    MoreVertical,
    Trash2,
    Mail,
    Lock,
    X,
    CheckCircle2,
    Eye,
    EyeOff
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminUser {
    id: string;
    full_name: string;
    role: string;
    email?: string;
}

const UsersAdmin = () => {
    const [admins, setAdmins] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [newAdmin, setNewAdmin] = useState({
        full_name: '',
        userId: '', // This will be the Supabase Auth ID
        role: 'sub-admin'
    });

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .in('role', ['super-admin', 'admin', 'sub-admin'])
                .order('role', { ascending: false });

            if (error) throw error;
            setAdmins(data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSubAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .upsert({
                    id: newAdmin.userId,
                    full_name: newAdmin.full_name,
                    role: newAdmin.role
                });

            if (error) throw error;
            toast.success('Sous-admin créé avec succès !');
            setIsModalOpen(false);
            setNewAdmin({ full_name: '', userId: '', role: 'sub-admin' });
            fetchAdmins();
        } catch (error) {
            toast.error('Erreur : Identifiant utilisateur invalide ou déjà utilisé.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestion des Administrateurs</h1>
                    <p className="text-muted-foreground">Contrôlez les accès et les rôles de votre équipe.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary h-12 shadow-lg shadow-primary/20"
                >
                    <UserPlus className="w-5 h-5" />
                    Créer un Sous-Admin
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {admins.map((admin) => (
                    <div key={admin.id} className="bg-white p-8 rounded-[3rem] border border-secondary shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                        {admin.role === 'sub-admin' && (
                            <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400" />
                        )}
                        <div className="flex justify-between items-start mb-6">
                            <div className={cn(
                                "w-16 h-16 rounded-3xl flex items-center justify-center",
                                admin.role === 'super-admin' ? "bg-primary/10 text-primary" : "bg-yellow-50 text-yellow-600"
                            )}>
                                {admin.role === 'super-admin' ? <ShieldCheck className="w-8 h-8" /> : <Users className="w-8 h-8" />}
                            </div>
                            {admin.role !== 'super-admin' && (
                                <button className="p-2 hover:bg-secondary rounded-full transition-colors opacity-0 group-hover:opacity-100">
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                </button>
                            )}
                        </div>

                        <h3 className="text-xl font-bold mb-1 tracking-tight">{admin.full_name || 'Collaborateur'}</h3>
                        <p className={cn(
                            "text-[10px] font-black uppercase tracking-[0.2em] mb-6 px-3 py-1 rounded-full w-fit",
                            admin.role === 'super-admin' ? "bg-primary text-white" : "bg-yellow-100 text-yellow-700"
                        )}>
                            {admin.role === 'super-admin' ? 'Propriétaire' : 'Accès Restreint'}
                        </p>

                        <div className="space-y-3 pt-6 border-t border-secondary">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Permissions :</p>
                            <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
                                {admin.role === 'super-admin' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                                Gestion des produits
                            </div>
                            <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
                                {admin.role === 'super-admin' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                                Voir les commandes
                            </div>
                            <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
                                {admin.role === 'super-admin' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <X className="w-3.5 h-3.5 text-destructive" />}
                                <span className={admin.role === 'sub-admin' ? 'line-through opacity-50' : ''}>Gestion des paiements</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Création Sous-Admin */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl relative overflow-hidden"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-3xl font-black tracking-tighter">Nouveau Sous-Admin</h2>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-secondary rounded-full">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateSubAdmin} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-1">Nom complet du collaborateur</label>
                                    <input
                                        required
                                        value={newAdmin.full_name}
                                        onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
                                        className="w-full bg-secondary/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-yellow-400"
                                        placeholder="ex: Jean Pierre"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-1">ID Utilisateur Supabase (UUID)</label>
                                    <input
                                        required
                                        value={newAdmin.userId}
                                        onChange={(e) => setNewAdmin({ ...newAdmin, userId: e.target.value })}
                                        className="w-full bg-secondary/50 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-yellow-400 font-mono text-xs"
                                        placeholder="b22dbbef-...."
                                    />
                                    <p className="text-[9px] text-muted-foreground px-1 italic">L'utilisateur doit déjà avoir un compte sur Supabase Auth.</p>
                                </div>

                                <div className="bg-yellow-50 p-6 rounded-3xl border border-yellow-100 mb-6">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-yellow-700 mb-3 flex items-center gap-2">
                                        <EyeOff className="w-3 h-3" /> Accès Restreint
                                    </p>
                                    <ul className="text-[11px] text-yellow-800 space-y-2 font-medium">
                                        <li>• Peut ajouter/modifier des produits</li>
                                        <li>• Peut voir et préparer les commandes</li>
                                        <li>• <strong>Bloqué</strong> : Accès aux réglages financiers</li>
                                        <li>• <strong>Bloqué</strong> : Suppression d'autres admins</li>
                                    </ul>
                                </div>

                                <button
                                    disabled={isSaving}
                                    type="submit"
                                    className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-xl shadow-yellow-400/20 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? 'Création...' : 'Valider le Sous-Admin'}
                                    <UserPlus className="w-5 h-5 ml-2" />
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}

export default UsersAdmin;
