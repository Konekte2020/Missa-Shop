'use client';

import React, { useState } from 'react';
import { Sparkles, Plus, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { cn } from '@/lib/utils';

const OrderBump = () => {
    const { addToCart, cart } = useCart();
    const [added, setAdded] = useState(false);

    // High margin product configurable by admin
    const bumpProduct = {
        id: 'bump-1',
        name: 'Assurance Livraison Premium (Perte/Vol)',
        price: 4.99,
        description: 'Protégez votre commande contre tout incident durant le transport.',
        image: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?q=80&w=100&auto=format'
    };

    const handleToggle = () => {
        if (!added) {
            addToCart({
                id: bumpProduct.id,
                name: bumpProduct.name,
                price: bumpProduct.price,
                image: bumpProduct.image,
                quantity: 1,
            });
            setAdded(true);
        }
    };

    // Check if already in cart
    const isAlreadyInCart = cart.some(item => item.id === bumpProduct.id);

    if (isAlreadyInCart) return null;

    return (
        <div
            className={cn(
                "my-8 p-6 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer group relative overflow-hidden",
                added ? "bg-green-50 border-green-200" : "bg-primary/5 border-primary/20 hover:border-primary/50"
            )}
            onClick={handleToggle}
        >
            <div className="absolute top-0 right-0 p-3 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-bl-2xl">
                Offre Limitée
            </div>

            <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                    {added ? (
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white">
                            <Check className="w-4 h-4" />
                        </div>
                    ) : (
                        <div className="w-6 h-6 border-2 border-primary rounded-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <Plus className="w-4 h-4" />
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <h4 className="font-bold text-sm tracking-tight">Ajouter l'Assurance Premium</h4>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed pr-8">
                        {bumpProduct.description}
                    </p>
                </div>

                <div className="text-right flex flex-col justify-center h-full">
                    <span className="text-lg font-black text-primary">+{formatPrice(bumpProduct.price)}</span>
                </div>
            </div>
        </div>
    );
};

export default OrderBump;
