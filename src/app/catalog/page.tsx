'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { Search, Filter, SlidersHorizontal, ChevronDown, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

const categories = ['Tous', 'Lingerie Femme', 'Lingerie Homme', 'Mode Femme', 'Chaussures', 'Enfants'];

const MOCK_PRODUCTS = [
    // Lingerie Femme
    { id: 'lf1', name: 'Ensemble Soie Rose', price: 85, cost_price: 35, image: 'https://images.unsplash.com/photo-1579344403164-f65582f3c706', slug: 'ensemble-soie-rose', category: 'Lingerie Femme', is_trending: true, stock_quantity: 15 },
    { id: 'lf2', name: 'Pyjama Satin Bleu', price: 65, cost_price: 25, image: 'https://images.unsplash.com/photo-1616431940733-56839a9cbf1c', slug: 'pyjama-satin-bleu', category: 'Lingerie Femme', is_trending: false, stock_quantity: 22 },
    { id: 'lf3', name: 'Nuisette Dentelle Noire', price: 45, cost_price: 18, image: 'https://images.unsplash.com/photo-1590736962235-985c7075c742', slug: 'nuisette-dentelle', category: 'Lingerie Femme', is_trending: true, stock_quantity: 8 },
    { id: 'lf4', name: 'Body Sculptant Velvet', price: 55, cost_price: 22, image: 'https://images.unsplash.com/photo-1582533031267-89774620579e?q=80&w=600&auto=format', slug: 'body-velvet', category: 'Lingerie Femme', is_trending: false, stock_quantity: 12 },
    { id: 'lf5', name: 'Soutien-gorge Perle', price: 35, cost_price: 12, image: 'https://images.unsplash.com/photo-1584947470438-e605d8f28d8b?q=80&w=600&auto=format', slug: 'bra-perle', category: 'Lingerie Femme', is_trending: true, stock_quantity: 30 },

    // Lingerie Homme
    { id: 'lh1', name: 'Boxer Microfibre Premium', price: 25, cost_price: 8, image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68', slug: 'boxer-premium', category: 'Lingerie Homme', is_trending: false, stock_quantity: 50 },
    { id: 'lh2', name: 'Peignoir Velours Royal', price: 95, cost_price: 40, image: 'https://images.unsplash.com/photo-1616431575953-ce836589146e', slug: 'peignoir-royal', category: 'Lingerie Homme', is_trending: false, stock_quantity: 10 },
    { id: 'lh3', name: 'Caleçon Coton Egypte', price: 30, cost_price: 10, image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=600&auto=format', slug: 'calecon-coton', category: 'Lingerie Homme', is_trending: true, stock_quantity: 25 },
    { id: 'lh4', name: 'Débardeur Sport Pro', price: 35, cost_price: 12, image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=600&auto=format', slug: 'debardeur-sport', category: 'Lingerie Homme', is_trending: false, stock_quantity: 40 },
    { id: 'lh5', name: 'Pyjama Long Cozy', price: 75, cost_price: 30, image: 'https://images.unsplash.com/photo-1590736704040-e1975e546419?q=80&w=600&auto=format', slug: 'pyjama-cozy', category: 'Lingerie Homme', is_trending: true, stock_quantity: 15 },

    // Mode Femme
    { id: 'wf1', name: 'Robe d\'été Fleurie', price: 55, cost_price: 20, image: 'https://images.unsplash.com/photo-1572804013307-a9a111782243', slug: 'robe-ete-fleurie', category: 'Mode Femme', is_trending: true, stock_quantity: 20 },
    { id: 'wf2', name: 'Top Lace Ivoire', price: 40, cost_price: 15, image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246', slug: 'top-lace-ivoire', category: 'Mode Femme', is_trending: true, stock_quantity: 18 },
    { id: 'wf3', name: 'Jupe Plissée Gold', price: 45, cost_price: 16, image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=600&auto=format', slug: 'jupe-plissee-gold', category: 'Mode Femme', is_trending: false, stock_quantity: 14 },
    { id: 'wf4', name: 'Blazer Business Chic', price: 110, cost_price: 45, image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format', slug: 'blazer-chic', category: 'Mode Femme', is_trending: true, stock_quantity: 5 },
    { id: 'wf5', name: 'Combinaison Midnight', price: 85, cost_price: 32, image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format', slug: 'combi-midnight', category: 'Mode Femme', is_trending: false, stock_quantity: 9 },

    // Chaussures
    { id: 'sh1', name: 'Escarpins Midnight', price: 125, cost_price: 55, image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2', slug: 'escarpins-midnight', category: 'Chaussures', is_trending: false, stock_quantity: 12 },
    { id: 'sh2', name: 'Sneakers Urban Grey', price: 95, cost_price: 40, image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a', slug: 'sneakers-urban-grey', category: 'Chaussures', is_trending: true, stock_quantity: 30 },
    { id: 'sh3', name: 'Bottes Hiver Style', price: 180, cost_price: 80, image: 'https://images.unsplash.com/photo-1629198688000-af1ef482753b', slug: 'bottes-hiver-style', category: 'Chaussures', is_trending: true, stock_quantity: 7 },
    { id: 'sh4', name: 'Sandales d\'Eté Grecques', price: 45, cost_price: 15, image: 'https://images.unsplash.com/photo-1562273103-91bd0bc4675e?q=80&w=600&auto=format', slug: 'sandales-grecques', category: 'Chaussures', is_trending: false, stock_quantity: 50 },
    { id: 'sh5', name: 'Mocassins Cuir Marron', price: 110, cost_price: 48, image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=600&auto=format', slug: 'mocassins-cuir', category: 'Chaussures', is_trending: true, stock_quantity: 15 },

    // Enfants
    { id: 'kd1', name: 'T-shirt Little Hero', price: 25, cost_price: 8, image: 'https://images.unsplash.com/photo-1519704943920-1844582b7bac', slug: 't-shirt-hero', category: 'Enfants', is_trending: true, stock_quantity: 40 },
    { id: 'kd2', name: 'Ensemble Bébé Bio', price: 40, cost_price: 14, image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af', slug: 'ensemble-bebe-bio', category: 'Enfants', is_trending: false, stock_quantity: 25 },
    { id: 'kd3', name: 'Veste à Capuche Ours', price: 55, cost_price: 20, image: 'https://images.unsplash.com/photo-1544126592-807daa2e5682?q=80&w=600&auto=format', slug: 'veste-ours', category: 'Enfants', is_trending: true, stock_quantity: 15 },
    { id: 'kd4', name: 'Chaussures Premier Pas', price: 35, cost_price: 12, image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?q=80&w=600&auto=format', slug: 'shoes-steps', category: 'Enfants', is_trending: false, stock_quantity: 35 },
    { id: 'kd5', name: 'Pyjama Animaux Rigolos', price: 30, cost_price: 10, image: 'https://images.unsplash.com/photo-1528607929212-2636ec440cdd?q=80&w=600&auto=format', slug: 'pyjama-animaux', category: 'Enfants', is_trending: true, stock_quantity: 20 },
];

const CatalogContent = () => {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get('category');
    const initialFilter = searchParams.get('filter');

    const [selectedCategory, setSelectedCategory] = useState('Tous');
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (initialCategory) {
            const exactMatch = categories.find(c => c.toLowerCase() === initialCategory.toLowerCase());
            if (exactMatch) {
                setSelectedCategory(exactMatch);
            } else {
                const partialMatch = categories.find(c => c.toLowerCase().includes(initialCategory.toLowerCase()));
                setSelectedCategory(partialMatch || 'Tous');
            }
        } else {
            setSelectedCategory('Tous');
        }
    }, [initialCategory]);

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, searchQuery, initialFilter]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let dbProducts: any[] = [];
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('is_active', true);

            if (!error && data && data.length > 0) {
                dbProducts = data;
            } else {
                dbProducts = MOCK_PRODUCTS;
            }

            const filtered = dbProducts.filter(p => {
                const matchesCategory = selectedCategory === 'Tous' ||
                    (p.category || p.category_name || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
                    (selectedCategory.toLowerCase() === 'femme' && (p.category || p.category_name || '').toLowerCase().includes('femme'));

                const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesFilter = initialFilter === 'new' ? p.is_trending : true;

                return matchesCategory && matchesSearch && matchesFilter;
            });

            setProducts(filtered);
        } catch (e) {
            console.error(e);
            setProducts(MOCK_PRODUCTS);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
            <div className="mb-12">
                <h1 className="text-5xl font-black tracking-tighter mb-4 uppercase">
                    {initialFilter === 'new' ? 'Nouveautés' : selectedCategory === 'Tous' ? 'La Collection' : selectedCategory}
                </h1>
                <p className="text-lg text-muted-foreground italic">L'excellence et le style sans concession.</p>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16">
                <div className="flex items-center gap-3 overflow-x-auto pb-4 w-full md:w-auto no-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                'whitespace-nowrap px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border',
                                selectedCategory === cat
                                    ? 'bg-primary border-primary text-primary-foreground shadow-xl shadow-primary/20 scale-105'
                                    : 'bg-white border-secondary hover:border-primary/50 text-muted-foreground'
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher un modèle..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-white border border-secondary rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm shadow-sm transition-all"
                        />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="animate-pulse space-y-4">
                            <div className="aspect-[3/4] bg-secondary rounded-[2.5rem]" />
                            <div className="h-4 bg-secondary rounded-full w-2/3" />
                            <div className="h-4 bg-secondary rounded-full w-1/3" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}

            {!loading && products.length === 0 && (
                <div className="py-32 text-center text-muted-foreground bg-white rounded-[4rem] border-2 border-dashed border-secondary">
                    <Package className="w-16 h-16 mx-auto mb-6 opacity-10" />
                    <h3 className="text-2xl font-black tracking-tighter mb-2">Aucun article trouvé</h3>
                    <p className="italic">Désolé, nous n'avons pas d'articles correspondant à votre sélection pour le moment.</p>
                </div>
            )}
        </div>
    );
};

const CatalogPage = () => {
    return (
        <Suspense fallback={<div className="p-20 text-center font-black animate-pulse">CHARGEMENT DU CATALOGUE...</div>}>
            <CatalogContent />
        </Suspense>
    );
};

export default CatalogPage;
