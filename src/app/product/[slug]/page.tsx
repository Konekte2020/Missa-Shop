'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingBag, Heart, Truck, ShieldCheck, ArrowLeft, Star, ChevronDown, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';
import EmailWall from '@/components/EmailWall';
import Link from 'next/link';
import { SocialProof, LowStockAlert } from '@/components/conversion/UrgencyMetrics';
import CrossSell from '@/components/conversion/CrossSell';
import { supabase } from '@/lib/supabase';

// Helper for Mock Data (matching Catalog)
const MOCK_PRODUCTS = [
    { id: 'lf1', name: 'Ensemble Soie Rose', price: 85, image: 'https://images.unsplash.com/photo-1579344403164-f65582f3c706', slug: 'ensemble-soie-rose', category: 'Lingerie Femme', description: "Découvrez l'élégance pure avec cet ensemble en soie naturelle et dentelle française. Conçu pour allier confort et sensualité.", sizes: ['S', 'M', 'L', 'XL'] },
    { id: 'lf2', name: 'Pyjama Satin Bleu', price: 65, image: 'https://images.unsplash.com/photo-1616431940733-56839a9cbf1c', slug: 'pyjama-satin-bleu', category: 'Lingerie Femme', description: "Le summum du confort pour vos nuits.", sizes: ['M', 'L', 'XL'] },
    { id: 'lh1', name: 'Boxer Microfibre Premium', price: 25, image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68', slug: 'boxer-premium', category: 'Lingerie Homme', description: "Microfibre haute densité pour un maintien parfait.", sizes: ['S', 'M', 'L', 'XL'] },
    { id: 'wf1', name: 'Robe d\'été Fleurie', price: 55, image: 'https://images.unsplash.com/photo-1572804013307-a9a111782243', slug: 'robe-ete-fleurie', category: 'Mode Femme', description: "Liberté et élégance sous le soleil.", sizes: ['S', 'M', 'L'] },
    { id: 'sh1', name: 'Escarpins Midnight', price: 125, image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2', slug: 'escarpins-midnight', category: 'Chaussures', description: "Une démarche assurée et sophistiquée.", sizes: ['37', '38', '39', '40'] },
    { id: 'kd1', name: 'T-shirt Little Hero', price: 25, image: 'https://images.unsplash.com/photo-1519704943920-1844582b7bac', slug: 't-shirt-hero', category: 'Enfants', description: "Le confort pour les petits aventuriers.", sizes: ['2A', '4A', '6A'] },
];

const ProductPage = () => {
    const params = useParams();
    const router = useRouter();
    const { addToCart } = useCart();
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState<any>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .eq('slug', params.slug)
                    .single();

                if (data) {
                    setProduct({
                        ...data,
                        images: data.images?.length > 0 ? data.images : ['https://images.unsplash.com/photo-1579344403164-f65582f3c706'],
                        sizes: data.metadata?.sizes || ['S', 'M', 'L', 'XL'],
                        rating: 4.8,
                        reviews: 24,
                    });
                } else {
                    // Try MOCK data
                    const mock = MOCK_PRODUCTS.find(p => p.slug === params.slug);
                    if (mock) {
                        setProduct({
                            ...mock,
                            images: [mock.image],
                            rating: 4.9,
                            reviews: 32,
                        });
                    }
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        if (params.slug) fetchProduct();
    }, [params.slug]);

    const handleAddToCart = () => {
        if (!selectedSize) {
            toast.error('Veuillez sélectionner une taille.');
            return;
        }
        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: quantity,
            variantId: `${product.id}-${selectedSize}`,
            variantName: `Size: ${selectedSize}`,
        });
        toast.success(`${product.name} ajouté au panier !`);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center font-black animate-pulse text-2xl uppercase tracking-[0.3em]">
            Analyse du produit...
        </div>
    );

    if (!product) return (
        <div className="py-32 text-center max-w-7xl mx-auto px-4">
            <Package className="w-20 h-20 mx-auto mb-8 opacity-10" />
            <h1 className="text-4xl font-black mb-4">Produit non trouvé</h1>
            <p className="text-muted-foreground mb-10 italic">Ce modèle ne semble plus être en stock ou a été déplacé.</p>
            <Link href="/catalog" className="btn-primary px-10 h-14">Retour au Catalogue</Link>
        </div>
    );

    return (
        <EmailWall productId={product.id}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-32">
                <Link href="/catalog" className="inline-flex items-center text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-accent mb-12 group transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-2 transition-transform" />
                    Catalogue complet
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
                    {/* Images Section */}
                    <div className="space-y-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative aspect-[3/4] rounded-[3rem] overflow-hidden bg-white shadow-2xl shadow-black/10"
                        >
                            <Image
                                src={product.images[selectedImage]}
                                alt={product.name}
                                fill
                                className="object-cover"
                                priority
                            />
                        </motion.div>
                        {product.images.length > 1 && (
                            <div className="grid grid-cols-3 gap-6">
                                {product.images.map((img: string, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={cn(
                                            'relative aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all p-1',
                                            selectedImage === idx ? 'border-accent' : 'border-transparent shadow-sm'
                                        )}
                                    >
                                        <Image src={img} alt={`${product.name} ${idx}`} fill className="object-cover rounded-xl" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details Section */}
                    <div className="flex flex-col pt-4">
                        <div className="mb-10">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="px-4 py-1.5 bg-accent/10 text-accent text-[10px] font-black rounded-full uppercase tracking-widest">
                                    {product.category}
                                </span>
                                <div className="flex items-center text-yellow-500 text-xs font-bold">
                                    <Star className="w-4 h-4 fill-current mr-1" />
                                    <span className="text-foreground">{product.rating}</span>
                                    <span className="ml-1 text-muted-foreground">({product.reviews} avis)</span>
                                </div>
                            </div>

                            <SocialProof productId={product.id} />

                            <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 leading-none uppercase">
                                {product.name}
                            </h1>
                            <div className="flex items-baseline gap-4 mb-6">
                                <p className="text-4xl font-black text-accent tracking-tight">
                                    {formatPrice(product.price)}
                                </p>
                                {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                                    <p className="text-xl font-bold text-muted-foreground line-through opacity-50">
                                        {formatPrice(Number(product.compare_at_price))}
                                    </p>
                                )}
                            </div>
                        </div>

                        <LowStockAlert stock={product.stock_quantity || 5} />

                        <div className="bg-secondary/30 p-8 rounded-[2rem] mb-10 border border-secondary/50">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">La Promesse Missa</h3>
                            <p className="text-muted-foreground leading-relaxed italic">
                                {product.description || "Un modèle d'exception conçu avec les matériaux les plus nobles pour sublimer votre silhouette au quotidien."}
                            </p>
                        </div>

                        <div className="mb-10">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em]">Taille Sélectionnée : <span className="text-accent ml-1">{selectedSize || '...'}</span></h3>
                                <button className="text-[10px] uppercase font-bold text-muted-foreground border-b border-muted transition-colors hover:text-accent">Guide des tailles</button>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {product.sizes.map((size: string) => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        className={cn(
                                            'min-w-[64px] h-16 rounded-2xl border-2 flex items-center justify-center font-black transition-all text-sm',
                                            selectedSize === size
                                                ? 'bg-accent border-accent text-white scale-110 shadow-xl shadow-accent/20'
                                                : 'border-secondary hover:border-accent/50 bg-white'
                                        )}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-6 mb-12">
                            <div className="flex items-center border-2 border-secondary rounded-2xl p-1 bg-white h-16">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="w-12 h-12 flex items-center justify-center hover:bg-secondary rounded-xl transition-colors font-black text-xl"
                                >
                                    -
                                </button>
                                <span className="w-14 text-center font-black text-lg">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="w-12 h-12 flex items-center justify-center hover:bg-secondary rounded-xl transition-colors font-black text-xl"
                                >
                                    +
                                </button>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                className="flex-1 btn-primary h-16 shadow-2xl shadow-primary-dark/30 w-full group overflow-hidden relative"
                            >
                                <motion.div
                                    className="flex items-center justify-center gap-3 relative z-10"
                                    whileHover={{ x: 5 }}
                                >
                                    <ShoppingBag className="w-6 h-6" />
                                    ADJOINDRE AU PANIER
                                </motion.div>
                                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            </button>

                            <button className="w-16 h-16 border-2 border-secondary rounded-2xl flex items-center justify-center hover:bg-secondary transition-all hover:scale-110 active:scale-95 bg-white">
                                <Heart className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-10 border-t border-secondary">
                            <div className="flex items-center gap-4 group">
                                <div className="p-4 bg-primary-dark/10 text-primary-dark rounded-2xl group-hover:bg-primary-dark group-hover:text-white transition-colors">
                                    <Truck className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest">Expédition Express</h4>
                                    <p className="text-xs text-muted-foreground">Livré sous 3-5 jours ouvrés.</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 group">
                                <div className="p-4 bg-primary-dark/10 text-primary-dark rounded-2xl group-hover:bg-primary-dark group-hover:text-white transition-colors">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest">Paiement Garanti</h4>
                                    <p className="text-xs text-muted-foreground">Protégé par les plus hauts standards.</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12">
                            <CrossSell currentCategory={product.category} />
                        </div>
                    </div>
                </div>
            </div>
        </EmailWall>
    );
};

// Simple CN helper
function cn(...classes: string[]) {
    return classes.filter(Boolean).join(' ');
}

export default ProductPage;
