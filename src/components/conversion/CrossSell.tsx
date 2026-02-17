'use client';

import React from 'react';
import Image from 'next/image';
import { Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

interface CrossSellProps {
    currentCategory?: string;
    limit?: number;
}

// Mock products for cross-sell based on category logic
const mockCrossSells: Record<string, any[]> = {
    'Lingerie Femme': [
        { id: 'cs1', name: 'Porte-jarretelles Dentelle', price: 25, image: 'https://images.unsplash.com/photo-1616431940733-56839a9cbf1c?q=80&w=200&auto=format' },
        { id: 'cs2', name: 'Bas Résille Premium', price: 15, image: 'https://images.unsplash.com/photo-1616431941215-680072b0c360?q=80&w=200&auto=format' },
    ],
    'Chaussures': [
        { id: 'cs3', name: 'Chaussettes Soie', price: 12, image: 'https://images.unsplash.com/photo-1582966271819-75581335bd51?q=80&w=200&auto=format' },
        { id: 'cs4', name: 'Kit Entretien Cuir', price: 18, image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=200&auto=format' },
    ]
};

const CrossSell = ({ currentCategory, limit = 2 }: CrossSellProps) => {
    const { addToCart } = useCart();
    const suggestions = mockCrossSells[currentCategory || 'Lingerie Femme'] || mockCrossSells['Lingerie Femme'];

    const handleAdd = (item: any) => {
        addToCart({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1,
        });
        toast.success(`${item.name} ajouté !`);
    };

    return (
        <div className="mt-12 py-8 border-t">
            <h3 className="text-xl font-bold mb-6 italic">Complète ton look ✨</h3>
            <div className="grid grid-cols-2 gap-4">
                {suggestions.slice(0, limit).map((item) => (
                    <div key={item.id} className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-secondary hover:shadow-md transition-all group">
                        <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-secondary flex-shrink-0">
                            <Image src={item.image} alt={item.name} fill className="object-cover" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-xs font-bold line-clamp-1">{item.name}</h4>
                            <p className="text-xs text-primary font-bold">{formatPrice(item.price)}</p>
                            <button
                                onClick={() => handleAdd(item)}
                                className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
                            >
                                <Plus className="w-3 h-3" />
                                Ajouter
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CrossSell;
