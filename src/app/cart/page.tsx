'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();

    if (cartCount === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-32 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center"
                >
                    <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-8">
                        <ShoppingBag className="w-12 h-12 text-muted-foreground" />
                    </div>
                    <h1 className="text-3xl font-bold mb-4">Votre panier est vide</h1>
                    <p className="text-muted-foreground mb-12 max-w-sm">
                        Il semble que vous n'ayez rien ajouté pour le moment. Découvrez nos dernières tendances !
                    </p>
                    <Link href="/catalog" className="btn-primary">
                        Commencer mon shopping
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-4xl font-bold mb-12">Mon Panier ({cartCount})</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2 space-y-8">
                    <AnimatePresence>
                        {cart.map((item) => (
                            <motion.div
                                key={`${item.id}-${item.variantId}`}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="flex items-center gap-6 p-6 bg-white border rounded-[2rem] shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="relative w-24 h-32 rounded-2xl overflow-hidden bg-secondary flex-shrink-0">
                                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-bold text-lg">{item.name}</h3>
                                            {item.variantName && (
                                                <p className="text-xs text-muted-foreground uppercase tracking-widest">{item.variantName}</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id, item.variantId)}
                                            className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="flex justify-between items-end mt-4">
                                        <div className="flex items-center border rounded-xl p-1 bg-secondary/50">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.variantId, item.quantity - 1)}
                                                className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="w-10 text-center font-bold text-sm">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.variantId, item.quantity + 1)}
                                                className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-secondary/30 rounded-[3rem] p-8 sticky top-32">
                        <h2 className="text-2xl font-bold mb-8">Résumé</h2>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Sous-total</span>
                                <span className="font-bold">{formatPrice(cartTotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Frais de livraison</span>
                                <span className="text-primary-dark font-bold">Gratuit</span>
                            </div>
                            <div className="border-t border-dashed border-border my-6" />
                            <div className="flex justify-between text-xl font-bold">
                                <span>Total</span>
                                <span>{formatPrice(cartTotal)}</span>
                            </div>
                        </div>

                        <Link href="/checkout" className="w-full btn-primary h-14 text-lg">
                            Passer au paiement
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Link>

                        <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest mt-6 leading-relaxed">
                            Taxes incluses • Paiement sécurisé SSL <br />
                            Stripe • PayPal • MonCash
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
