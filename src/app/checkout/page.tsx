'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCart } from '@/context/CartContext';
import { formatPrice, generateOrderNumber } from '@/lib/utils';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { CreditCard, Truck, ShieldCheck, ArrowRight, Wallet } from 'lucide-react';
import { useIntl } from '@/hooks/useIntl';
import OrderBump from '@/components/conversion/OrderBump';

const checkoutSchema = z.object({
    email: z.string().email('Email invalide'),
    full_name: z.string().min(2, 'Nom complet requis'),
    phone: z.string().min(6, 'Téléphone requis'),
    address: z.string().min(5, 'Adresse requise'),
    city: z.string().min(1, 'Ville requise'),
    country: z.string().min(1, 'Pays requis'),
    zip: z.string().optional(),
    payment_method: z.string().min(1, 'Méthode de paiement requise'),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const countries = [
    { code: 'HT', name: '🇭🇹 Haïti', fee: 10 },
    { code: 'DR', name: '🇩🇴 Rép. Dominicaine', fee: 15 },
    { code: 'CA', name: '🇨🇦 Canada', fee: 25 },
    { code: 'US', name: '🇺🇸 États-Unis', fee: 20 },
    { code: 'MX', name: '🇲🇽 Mexique', fee: 20 },
];

const CheckoutPage = () => {
    const router = useRouter();
    const { cart, cartTotal, clearCart } = useCart();
    const { country: detectedCountry } = useIntl();
    const [loading, setLoading] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countries.find(c => c.code === detectedCountry.code) || countries[0]);

    const { register, handleSubmit, formState: { errors } } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            payment_method: detectedCountry.code === 'HT' ? 'moncash' : 'card',
            country: detectedCountry.code,
        }
    });

    const onSubmit = async (data: CheckoutFormData) => {
        setLoading(true);
        const orderNumber = generateOrderNumber();

        try {
            // 1. Create order in Supabase
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    order_number: orderNumber,
                    customer_email: data.email,
                    customer_name: data.full_name,
                    customer_phone: data.phone,
                    shipping_address: `${data.address}, ${data.city} ${data.zip || ''}`,
                    shipping_country: data.country,
                    total_amount: cartTotal + selectedCountry.fee,
                    shipping_fee: selectedCountry.fee,
                    status: 'pending',
                    payment_method: data.payment_method,
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create order items
            const orderItems = cart.map(item => ({
                order_id: order.id,
                product_id: item.id,
                variant_id: item.variantId,
                quantity: item.quantity,
                unit_price: item.price,
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // 3. Update stock levels
            for (const item of cart) {
                // Determine the table (product or variant)
                if (item.id.includes('bump')) continue; // Skip order bumps for now if they aren't real products

                try {
                    // Start decrementing
                    const { data: currentProd } = await supabase
                        .from('products')
                        .select('stock_quantity')
                        .eq('id', item.id)
                        .single();

                    if (currentProd) {
                        const newStock = Math.max(0, currentProd.stock_quantity - item.quantity);
                        await supabase
                            .from('products')
                            .update({ stock_quantity: newStock })
                            .eq('id', item.id);
                    }
                } catch (e) {
                    console.error('Stock decrement failed for', item.id, e);
                }
            }

            // 4. Success!
            toast.success('Commande passée avec succès !');
            clearCart();
            router.push(`/upsell?order=${orderNumber}`);
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error("Une erreur s'est produite lors de la validation de votre commande.");
        } finally {
            setLoading(false);
        }
    };

    if (cart.length === 0) {
        router.push('/cart');
        return null;
    }

    return (
        <div className="bg-[#fafafa] min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold mb-12">Finaliser ma commande</h1>

                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    {/* Form Side */}
                    <div className="space-y-12">
                        {/* Contact Info */}
                        <section>
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary-dark text-white flex items-center justify-center text-sm">1</span>
                                Informations de contact
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest px-1">Email</label>
                                    <input
                                        {...register('email')}
                                        className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        placeholder="votre@email.com"
                                    />
                                    {errors.email && <p className="text-[10px] text-destructive">{errors.email.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest px-1">Téléphone</label>
                                    <input
                                        {...register('phone')}
                                        className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        placeholder="+509 XXXX XXXX"
                                    />
                                    {errors.phone && <p className="text-[10px] text-destructive">{errors.phone.message}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Shipping Info */}
                        <section>
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary-dark text-white flex items-center justify-center text-sm">2</span>
                                Adresse de livraison
                            </h2>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest px-1">Nom Complet</label>
                                    <input
                                        {...register('full_name')}
                                        className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        placeholder="Nom tel qu'il apparaîtra sur l'étiquette"
                                    />
                                    {errors.full_name && <p className="text-[10px] text-destructive">{errors.full_name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest px-1">Adresse</label>
                                    <input
                                        {...register('address')}
                                        className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        placeholder="Numéro et nom de rue"
                                    />
                                    {errors.address && <p className="text-[10px] text-destructive">{errors.address.message}</p>}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest px-1">Ville</label>
                                        <input
                                            {...register('city')}
                                            className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        />
                                        {errors.city && <p className="text-[10px] text-destructive">{errors.city.message}</p>}
                                    </div>
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest px-1">Pays</label>
                                        <select
                                            {...register('country')}
                                            onChange={(e) => {
                                                const country = countries.find(c => c.code === e.target.value);
                                                if (country) setSelectedCountry(country);
                                            }}
                                            className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        >
                                            {countries.map(c => (
                                                <option key={c.code} value={c.code}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest px-1">Code Postal</label>
                                        <input
                                            {...register('zip')}
                                            className="w-full bg-white border border-border rounded-2xl px-4 py-3 focus:ring-2 focus:ring-accent outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Payment Method */}
                        <section>
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary-dark text-white flex items-center justify-center text-sm">3</span>
                                Paiement
                            </h2>

                            <OrderBump />

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <label className="relative flex items-center p-4 border rounded-2xl cursor-pointer hover:bg-white transition-colors">
                                    <input type="radio" {...register('payment_method')} value="card" className="sr-only peer" />
                                    <div className="peer-checked:border-accent peer-checked:bg-accent/10 absolute inset-0 border-2 border-transparent rounded-2xl transition-all" />
                                    <CreditCard className="w-5 h-5 mr-3 text-muted-foreground" />
                                    <span className="font-bold text-sm">Carte / Stripe</span>
                                </label>
                                <label className="relative flex items-center p-4 border rounded-2xl cursor-pointer hover:bg-white transition-colors">
                                    <input type="radio" {...register('payment_method')} value="paypal" className="sr-only peer" />
                                    <div className="peer-checked:border-accent peer-checked:bg-accent/10 absolute inset-0 border-2 border-transparent rounded-2xl transition-all" />
                                    <Wallet className="w-5 h-5 mr-3 text-muted-foreground" />
                                    <span className="font-bold text-sm">PayPal</span>
                                </label>
                                <label className="relative flex items-center p-4 border rounded-2xl cursor-pointer hover:bg-white transition-colors">
                                    <input type="radio" {...register('payment_method')} value="moncash" className="sr-only peer" />
                                    <div className="peer-checked:border-accent peer-checked:bg-accent/10 absolute inset-0 border-2 border-transparent rounded-2xl transition-all" />
                                    <span className="font-bold text-sm">MonCash</span>
                                </label>
                            </div>
                        </section>
                    </div>

                    {/* Summary Side */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-[3rem] p-8 shadow-sm border border-secondary sticky top-32">
                            <h2 className="text-2xl font-bold mb-8">Votre commande</h2>

                            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
                                {cart.map((item) => (
                                    <div key={`${item.id}-${item.variantId}`} className="flex gap-4">
                                        <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-secondary flex-shrink-0">
                                            <Image src={item.image} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-sm line-clamp-1">{item.name}</h4>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Qté: {item.quantity} • {item.variantName}</p>
                                            <p className="font-bold text-sm mt-1">{formatPrice(item.price * item.quantity)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-4 pt-6 border-t font-medium">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Sous-total</span>
                                    <span>{formatPrice(cartTotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Frais de livraison ({selectedCountry.name})</span>
                                    <span>{formatPrice(selectedCountry.fee)}</span>
                                </div>
                                <div className="border-t border-dashed my-4" />
                                <div className="flex justify-between text-xl font-bold">
                                    <span>Total</span>
                                    <span className="text-accent">{formatPrice(cartTotal + selectedCountry.fee)}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary h-14 mt-10 shadow-lg text-lg"
                            >
                                {loading ? 'Traitement...' : 'Confirmer et Payer'}
                                {!loading && <ArrowRight className="w-5 h-5 ml-2" />}
                            </button>

                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                                    <ShieldCheck className="w-4 h-4 text-green-500" />
                                    Paiement 100% Sécurisé
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                                    <Truck className="w-4 h-4 text-blue-500" />
                                    Suivi de livraison
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutPage;
