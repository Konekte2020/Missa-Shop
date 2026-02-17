'use client';

import { supabase } from '@/lib/supabase';

export function useAnalytics() {
    const trackEvent = (eventName: string, params: any = {}) => {
        // 1. Log to console for dev
        console.log(`[Analytics] ${eventName}`, params);

        // 2. Integration hooks (Placeholders)
        if (typeof window !== 'undefined') {
            // @ts-ignore
            if (window.gtag) window.gtag('event', eventName, params);
            // @ts-ignore
            if (window.fbq) window.fbq('track', eventName, params);
        }
    };

    const trackProductView = async (productId: string) => {
        trackEvent('view_item', { product_id: productId });

        // Update Supabase stats
        try {
            await supabase.rpc('increment_product_view', { prod_id: productId });
        } catch (e) {
            // Function might not exist yet, ignoring
        }
    };

    const updateAbandonment = async (email: string, cart: any) => {
        if (!email || !cart || cart.length === 0) return;

        try {
            const { error } = await supabase
                .from('abandoned_carts')
                .upsert({
                    email,
                    cart_json: cart,
                    status: 'abandoned',
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'email' });

            if (error) console.error('Abandonment sync failed', error);
        } catch (e) {
            console.error(e);
        }
    };

    return { trackEvent, trackProductView, updateAbandonment };
}
