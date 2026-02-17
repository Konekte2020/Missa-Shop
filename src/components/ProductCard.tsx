'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

interface Product {
    id: string;
    name: string;
    price: number;
    compare_at_price?: number;
    image: string;
    slug: string;
    category?: string;
    is_trending?: boolean;
}

const ProductCard = ({ product }: { product: any }) => {
    const { addToCart } = useCart();

    const price = Number(product.price);
    const comparePrice = product.compare_at_price ? Number(product.compare_at_price) : null;
    const hasDiscount = comparePrice && comparePrice > price;

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart({
            id: product.id,
            name: product.name,
            price: price,
            image: product.image || (product.images && product.images[0]),
            quantity: 1,
        });
        toast.success(`${product.name} ajouté au panier !`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="group relative"
        >
            <Link href={`/product/${product.slug}`} className="block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[2.5rem] bg-secondary shadow-sm">
                    <Image
                        src={product.image || (product.images && product.images[0])}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <button className="p-2.5 bg-white/90 backdrop-blur-md rounded-2xl text-foreground hover:bg-primary hover:text-white transition-all shadow-sm">
                            <Heart className="w-4 h-4" />
                        </button>
                    </div>

                    {(product.is_trending || product.isTrending) && (
                        <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                            TOP
                        </div>
                    )}

                    {hasDiscount && (
                        <div className="absolute top-14 left-4 bg-black text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                            SALE
                        </div>
                    )}

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

                    <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <button
                            onClick={handleQuickAdd}
                            className="w-full bg-white text-foreground py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-primary hover:text-white transition-all transform hover:scale-[1.02]"
                        >
                            <Plus className="w-4 h-4" />
                            Achat Rapide
                        </button>
                    </div>
                </div>

                <div className="mt-5 space-y-1 px-1">
                    <div className="flex justify-between items-start">
                        <h3 className="text-sm font-bold text-foreground/80 tracking-tight line-clamp-1">{product.name}</h3>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-black text-primary">{formatPrice(price)}</span>
                            {hasDiscount && (
                                <span className="text-[10px] text-muted-foreground line-through font-bold">{formatPrice(comparePrice!)}</span>
                            )}
                        </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">{product.category}</p>
                </div>
            </Link>
        </motion.div>
    );
};

export default ProductCard;
