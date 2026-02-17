'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatPrice, cn } from '@/lib/utils';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Image as ImageIcon,
    Save,
    X,
    AlertCircle,
    ChevronDown,
    Palette,
    Ruler,
    Hash,
    Type,
    FileText,
    Tag,
    Upload,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Image from 'next/image';

interface Product {
    id: string;
    name: string;
    price: number;
    stock_quantity: number;
    is_active: boolean;
    images: string[];
    created_at: string;
    category_name?: string;
    category_id?: string;
}

const ProductsAdmin = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<{ id: string, name: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Form state
    const [newProduct, setNewProduct] = useState({
        name: '',
        brand: '',
        short_description: '',
        description: '',
        price: '',
        cost_price: '',
        compare_at_price: '',
        stock_quantity: '',
        category_id: '',
        product_code: '',
        image_url: '',
    });

    // Variants state
    const [colors, setColors] = useState<string[]>([]);
    const [currentColor, setCurrentColor] = useState('');
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

    const sizePresets = {
        clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        shoes: Array.from({ length: 11 }, (_, i) => (36 + i).toString()), // 36 to 46
        lingerie: ['75A', '80A', '85B', '90C', '95D']
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        const { data } = await supabase.from('categories').select('*');
        if (data) setCategories(data);
    };

    const fetchProducts = async () => {
        try {
            const { data, error } = await supabase
                .from('products')
                .select(`
                    *,
                    categories(name)
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const mappedData = data?.map(p => ({
                ...p,
                category_name: (p.categories as any)?.name || 'N/A'
            }));

            setProducts(mappedData || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
            const filePath = `product-images/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(filePath);

            setNewProduct({ ...newProduct, image_url: publicUrl });
            toast.success('Image téléchargée avec succès !');
        } catch (error: any) {
            console.error('Upload error:', error);
            toast.error("Erreur de téléchargement. Activez le bucket 'products' dans Supabase.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleCreateProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const { error: productError } = await supabase.from('products').insert([
                {
                    name: newProduct.name,
                    price: parseFloat(newProduct.price),
                    cost_price: parseFloat(newProduct.cost_price),
                    compare_at_price: newProduct.compare_at_price ? parseFloat(newProduct.compare_at_price) : null,
                    stock_quantity: parseInt(newProduct.stock_quantity),
                    category_id: newProduct.category_id || null,
                    images: newProduct.image_url ? [newProduct.image_url] : [],
                    description: `${newProduct.short_description}\n\n${newProduct.description}`,
                    is_active: true,
                    slug: newProduct.name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.random().toString(36).substr(2, 5),
                    metadata: {
                        brand: newProduct.brand,
                        product_code: newProduct.product_code,
                        colors,
                        sizes: selectedSizes
                    }
                }
            ]);

            if (productError) throw productError;

            toast.success('Produit créé avec succès !');
            setIsModalOpen(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            toast.error('Erreur lors de la création du produit.');
        } finally {
            setIsSaving(false);
        }
    };

    const resetForm = () => {
        setNewProduct({ name: '', brand: '', short_description: '', description: '', price: '', cost_price: '', compare_at_price: '', stock_quantity: '', category_id: '', product_code: '', image_url: '' });
        setColors([]);
        setSelectedSizes([]);
    };

    const toggleSize = (size: string) => {
        setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
    };

    const addColor = () => {
        if (currentColor && !colors.includes(currentColor)) {
            setColors([...colors, currentColor]);
            setCurrentColor('');
        }
    };

    const removeColor = (color: string) => {
        setColors(colors.filter(c => c !== color));
    };

    const getOptimalSizes = () => {
        const cat = categories.find(c => c.id === newProduct.category_id)?.name.toLowerCase() || '';
        if (cat.includes('chaussure') || cat.includes('sneaker')) return sizePresets.shoes;
        if (cat.includes('lingerie')) return sizePresets.lingerie;
        return sizePresets.clothing;
    };

    return (
        <AdminLayout>
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter uppercase">Gestion des Stocks</h1>
                    <p className="text-muted-foreground italic">Pilotez votre inventaire et vos variantes produits avec précision.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary h-14 px-8 shadow-2xl shadow-primary-dark/20 rounded-2xl"
                >
                    <Plus className="w-6 h-6" />
                    NOUVEAU PRODUIT
                </button>
            </div>

            <div className="bg-white rounded-[3rem] border border-secondary shadow-xl overflow-hidden">
                <div className="p-8 border-b border-secondary">
                    <div className="relative max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-secondary/30 rounded-2xl border-none outline-none focus:ring-2 focus:ring-accent/20 text-sm font-bold shadow-inner"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-secondary/10 text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black">
                                <th className="px-8 py-6">Produit</th>
                                <th className="px-8 py-6">Catégorie</th>
                                <th className="px-8 py-6">Stock</th>
                                <th className="px-8 py-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-secondary">
                            {products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map((p) => (
                                <tr key={p.id} className="hover:bg-secondary/5 transition-all group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-secondary overflow-hidden relative border border-secondary shadow-sm">
                                                {p.images?.[0] ? (
                                                    <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                                                ) : (
                                                    <ImageIcon className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground opacity-30" />
                                                )}
                                            </div>
                                            <span className="text-sm font-black uppercase tracking-tight">{p.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="px-3 py-1 bg-secondary rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                            {p.category_name}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={cn(
                                            "font-black text-sm",
                                            p.stock_quantity < 5 ? "text-destructive" : "text-foreground"
                                        )}>
                                            {p.stock_quantity} unités
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button className="p-3 hover:bg-primary-dark hover:text-white rounded-2xl transition-all shadow-sm bg-white">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="bg-white rounded-[4rem] p-10 max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                        >
                            <div className="flex justify-between items-center mb-12 sticky top-[-2.5rem] bg-white z-10 py-6 border-b border-secondary">
                                <div>
                                    <h2 className="text-4xl font-black tracking-tighter uppercase">Nouveau Dossier Produit</h2>
                                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest mt-1">Édition Master • Missa Shop Admin</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-4 hover:bg-secondary rounded-3xl transition-colors">
                                    <X className="w-8 h-8" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateProduct} className="space-y-16 pb-12">
                                <section className="space-y-10">
                                    <div className="flex items-center gap-3 text-primary-dark">
                                        <div className="p-3 bg-primary-dark/10 rounded-2xl"><Type className="w-6 h-6" /></div>
                                        <h3 className="font-black uppercase text-sm tracking-[0.3em]">Identité & Tarification</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-secondary/20 p-8 rounded-[3rem] border border-secondary">
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Appellation Commerciale</label>
                                            <input required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full bg-white border-2 border-transparent rounded-[1.5rem] px-6 py-5 outline-none focus:border-accent shadow-sm font-bold" placeholder="Nom du produit..." />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Marque/Ligne</label>
                                            <input value={newProduct.brand} onChange={e => setNewProduct({ ...newProduct, brand: e.target.value })} className="w-full bg-white border-2 border-transparent rounded-[1.5rem] px-6 py-5 outline-none focus:border-accent shadow-sm font-bold" placeholder="Missa Créations" />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Prix de Vente ($)</label>
                                            <input type="number" step="0.01" required value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full bg-white border-2 border-transparent rounded-[1.5rem] px-6 py-5 outline-none focus:border-accent shadow-sm font-black text-accent text-xl" placeholder="0.00" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Prix Barré ($)</label>
                                            <input type="number" step="0.01" value={newProduct.compare_at_price} onChange={e => setNewProduct({ ...newProduct, compare_at_price: e.target.value })} className="w-full bg-white border-2 border-transparent rounded-[1.5rem] px-6 py-5 outline-none focus:border-accent shadow-sm font-bold text-muted-foreground" placeholder="0.00" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Coût Revient ($)</label>
                                            <input type="number" step="0.01" required value={newProduct.cost_price} onChange={e => setNewProduct({ ...newProduct, cost_price: e.target.value })} className="w-full bg-white border-2 border-transparent rounded-[1.5rem] px-6 py-5 outline-none focus:border-accent shadow-sm font-bold" placeholder="0.00" />
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-10">
                                    <div className="flex items-center gap-3 text-primary-dark">
                                        <div className="p-3 bg-primary-dark/10 rounded-2xl"><Tag className="w-6 h-6" /></div>
                                        <h3 className="font-black uppercase text-sm tracking-[0.3em]">Logistique & Détails</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Rayon / Catégorie</label>
                                            <div className="relative">
                                                <select
                                                    required
                                                    value={newProduct.category_id}
                                                    onChange={e => setNewProduct({ ...newProduct, category_id: e.target.value })}
                                                    className="w-full bg-secondary/50 border-none rounded-[1.5rem] px-6 py-5 outline-none focus:ring-2 focus:ring-accent font-bold appearance-none cursor-pointer"
                                                >
                                                    <option value="">Sélectionner le type de produit...</option>
                                                    {/* Grouping categories by prefix if they contain ':' */}
                                                    {(() => {
                                                        const groups: Record<string, typeof categories> = {};
                                                        categories.forEach(c => {
                                                            const part = c.name.split(':')[0];
                                                            if (!groups[part]) groups[part] = [];
                                                            groups[part].push(c);
                                                        });
                                                        return Object.entries(groups).map(([group, catList]) => (
                                                            <optgroup key={group} label={group.toUpperCase()}>
                                                                {catList.map(c => (
                                                                    <option key={c.id} value={c.id}>
                                                                        {c.name.includes(':') ? c.name.split(':')[1].trim() : c.name}
                                                                    </option>
                                                                ))}
                                                            </optgroup>
                                                        ));
                                                    })()}

                                                    {/* If no categories exist, show a helpful message */}
                                                    {categories.length === 0 && (
                                                        <option disabled>Aucune catégorie trouvée - Créez-en une d'abord</option>
                                                    )}
                                                </select>
                                                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Quantité Disponible</label>
                                            <input type="number" required value={newProduct.stock_quantity} onChange={e => setNewProduct({ ...newProduct, stock_quantity: e.target.value })} className="w-full bg-secondary/50 border-none rounded-[1.5rem] px-6 py-5 outline-none focus:ring-2 focus:ring-accent font-black" placeholder="0" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Référence SKU</label>
                                            <input value={newProduct.product_code} onChange={e => setNewProduct({ ...newProduct, product_code: e.target.value })} className="w-full bg-secondary/50 border-none rounded-[1.5rem] px-6 py-5 outline-none focus:ring-2 focus:ring-accent font-mono text-xs" placeholder="MST-2026-X" />
                                        </div>

                                        <div className="col-span-1 md:col-span-3 space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Slogan/Teasing</label>
                                                <input value={newProduct.short_description} onChange={e => setNewProduct({ ...newProduct, short_description: e.target.value })} className="w-full bg-secondary/50 border-none rounded-[1.5rem] px-6 py-5 outline-none focus:ring-2 focus:ring-primary font-bold" placeholder="L'élégance à l'état pur..." />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Spécifications Techniques</label>
                                                <textarea rows={5} value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full bg-secondary/50 border-none rounded-[2rem] px-6 py-5 outline-none focus:ring-2 focus:ring-primary text-sm font-medium leading-relaxed" placeholder="Composition, Origine, Entretien..." />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-10">
                                    <div className="flex items-center gap-3 text-primary-dark">
                                        <div className="p-3 bg-primary-dark/10 rounded-2xl"><ImageIcon className="w-6 h-6" /></div>
                                        <h3 className="font-black uppercase text-sm tracking-[0.3em]">Visuels & Médias</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Importer depuis l'appareil (Mobile/PC)</label>
                                            <div className="relative group aspect-video rounded-[3rem] bg-secondary/30 border-4 border-dashed border-secondary flex flex-col items-center justify-center overflow-hidden transition-all hover:border-primary/50 hover:bg-primary/5">
                                                {newProduct.image_url ? (
                                                    <div className="relative w-full h-full">
                                                        <Image src={newProduct.image_url} alt="Aperçu" fill className="object-cover" />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => setNewProduct({ ...newProduct, image_url: '' })}
                                                                className="bg-white text-destructive px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transform group-hover:scale-110 transition-transform"
                                                            >
                                                                Supprimer l'image
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="text-center p-8">
                                                        {isUploading ? (
                                                            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-4" />
                                                        ) : (
                                                            <Upload className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:text-primary" />
                                                        )}
                                                        <h4 className="font-black uppercase text-xs tracking-widest mb-1">Cliquer pour Importer</h4>
                                                        <p className="text-[10px] text-muted-foreground font-bold">PNG, JPG, HEIC supportés</p>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={handleFileUpload}
                                                            disabled={isUploading}
                                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-6 flex flex-col justify-center">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Ou Lien URL Direct</label>
                                                <input value={newProduct.image_url} onChange={e => setNewProduct({ ...newProduct, image_url: e.target.value })} className="w-full bg-secondary/50 border-none rounded-[1.5rem] px-6 py-5 outline-none focus:ring-2 focus:ring-accent font-bold text-xs" placeholder="https://site.com/photo.jpg" />
                                            </div>
                                            <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10">
                                                <div className="flex items-start gap-4">
                                                    <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-1" />
                                                    <p className="text-[10px] leading-relaxed text-primary/80 font-bold uppercase tracking-wide">
                                                        Conseil : Utilisez des photos en haute résolution sur fond blanc pour un rendu premium dans le catalogue.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <div className="pt-12 border-t border-secondary">
                                    <button
                                        disabled={isSaving || isUploading}
                                        type="submit"
                                        className="w-full h-20 bg-primary-dark text-white rounded-[2.5rem] font-black text-2xl uppercase tracking-[0.3em] shadow-3xl shadow-primary-dark/40 hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4"
                                    >
                                        {isSaving ? 'Synchronisation...' : 'Valider la Fiche Produit'}
                                        <Save className="w-8 h-8" />
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default ProductsAdmin;
