'use client';

import React, { useEffect, useState } from 'react';
import SimpleContentPage from '@/components/SimpleContentPage';
import { supabase } from '@/lib/supabase';

export default function TermsPage() {
    const [content, setContent] = useState('');

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value?.terms_conditions) {
                setContent(data.value.terms_conditions);
            } else {
                setContent(`Bienvenue sur MISSA SHOP. En utilisant notre site, vous acceptez les conditions suivantes :

1. Commandes : Toute commande passée sur le site est ferme et définitive après validation du paiement.
2. Prix : Les prix sont indiqués en USD et adaptés selon votre pays de détection.
3. Paiement : Nous acceptons Stripe, PayPal et MonCash. Les transactions sont sécurisées.`);
            }
        };
        fetchConfig();
    }, []);

    return (
        <SimpleContentPage
            title="Conditions Générales"
            content={content}
        />
    );
}
